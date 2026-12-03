import { Inject, Injectable, Logger } from '@nestjs/common';
import type { BeforeApplicationShutdown, OnApplicationBootstrap } from '@nestjs/common';
import { STATES as connectionStates } from 'mongoose';
import type { Connection } from 'mongoose';
import { WORKER_CONFIG } from '../../config/worker.config.js';
import type { WorkerConfig } from '../../config/worker.config.js';
import { isMongoUnavailableError } from '../../infrastructure/mongodb/mongo.errors.js';
import { MONGODB_CONNECTION } from '../../infrastructure/mongodb/mongo.module.js';
import { Prisma, PrismaClient } from '../../infrastructure/postgres/generated/client.js';
import type { PendingOutboxEvent } from '../../read-models/outbox/outbox-event.types.js';
import { OutboxEventsPostgresRepository } from '../../read-models/outbox/outbox-events-postgres.repository.js';
import { ProjectorService } from '../../read-models/projector.service.js';
import { ViewIndexesService } from '../../read-models/view-indexes.service.js';

/** Upper bound for one batch transaction, which includes the MongoDB writes of every event in it. */
const batchTransactionTimeoutMs = 60_000;
const maxLastErrorLength = 2000;

type CycleResult = 'locked' | 'idle' | 'more-pending' | 'had-failures';

/**
 * Consumes `outbox_events` and updates the MongoDB views. The design assumes a single worker process.
 * Each cycle runs in one READ COMMITTED transaction: shared lock, pending batch, project, mark the results.
 */
@Injectable()
export class OutboxPoller implements OnApplicationBootstrap, BeforeApplicationShutdown {
  private readonly logger = new Logger(OutboxPoller.name);
  private stopping = false;
  private indexesCreated = false;
  private searchIndexesSynced = false;
  private nextSearchIndexAttemptAt = 0;
  private running?: Promise<void>;
  private sleepTimer?: ReturnType<typeof setTimeout>;
  private wakeUp?: () => void;

  constructor(
    private readonly prisma: PrismaClient,
    @Inject(MONGODB_CONNECTION) private readonly mongoConnection: Connection,
    private readonly outbox: OutboxEventsPostgresRepository,
    private readonly projector: ProjectorService,
    private readonly viewIndexes: ViewIndexesService,
    @Inject(WORKER_CONFIG) private readonly config: WorkerConfig,
  ) {}

  onApplicationBootstrap(): void {
    this.running = this.run();
  }

  /** Stops polling and waits for the current batch before the database connections close. */
  async beforeApplicationShutdown(): Promise<void> {
    this.stopping = true;
    clearTimeout(this.sleepTimer);
    this.wakeUp?.();
    await this.running;
  }

  private async run(): Promise<void> {
    this.logger.log('Outbox worker started.');

    while (!this.stopping) {
      await this.sleep(await this.runCycleSafely());
    }

    this.logger.log('Outbox worker stopped.');
  }

  /** Runs one cycle and returns how long to wait before the next one. */
  private async runCycleSafely(): Promise<number> {
    // Without MongoDB, skip the cycle instead of spending the attempts of every pending event.
    if (this.mongoConnection.readyState !== connectionStates.connected) {
      return this.config.retryDelayMs;
    }

    await this.syncSearchIndexesSafely();

    try {
      if (!this.indexesCreated) {
        await this.viewIndexes.createIndexes();
        this.indexesCreated = true;
        this.logger.log('MongoDB view indexes are in place.');
      }

      switch (await this.runCycle()) {
        case 'more-pending':
          return 0;
        case 'had-failures':
          return this.config.retryDelayMs;
        case 'locked':
        case 'idle':
          return this.config.pollIntervalMs;
      }
    } catch (error) {
      // The batch transaction was rolled back; events already written to MongoDB are reprocessed safely.
      this.logger.warn(`Outbox cycle failed and will be retried: ${describe(error)}`);
      return this.config.retryDelayMs;
    }
  }

  /**
   * Search indexes only serve `$search`, so a failure here (for example, a MongoDB without `mongot`) is
   * reported and retried after `retryDelayMs`, without stopping the projection of the views. Until the index
   * exists, the catalog search finds nothing; the rest of the catalog is unaffected.
   */
  private async syncSearchIndexesSafely(): Promise<void> {
    if (this.searchIndexesSynced || Date.now() < this.nextSearchIndexAttemptAt) {
      return;
    }

    try {
      const result = await this.viewIndexes.ensureSearchIndexes();
      this.searchIndexesSynced = true;
      this.logger.log(
        result === 'unchanged'
          ? 'MongoDB search indexes are in place.'
          : `MongoDB search index ${result}; mongot builds it in the background.`,
      );
    } catch (error) {
      this.nextSearchIndexAttemptAt = Date.now() + this.config.retryDelayMs;
      this.logger.error(`MongoDB search index sync failed and will be retried: ${describe(error)}`);
    }
  }

  private runCycle(): Promise<CycleResult> {
    return this.prisma.$transaction(
      async (transaction) => {
        if (!(await this.outbox.tryLockShared(transaction))) {
          return 'locked';
        }

        const events = await this.outbox.lockPendingBatch(transaction, this.config.batchSize);
        let failures = 0;
        for (const event of events) {
          if (!(await this.processEvent(transaction, event))) {
            failures++;
          }
        }

        if (events.length > 0) {
          this.logger.log(`Processed ${String(events.length - failures)} of ${String(events.length)} outbox events.`);
        }

        if (failures > 0) {
          return 'had-failures';
        }
        return events.length === this.config.batchSize ? 'more-pending' : 'idle';
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted, timeout: batchTransactionTimeoutMs },
    );
  }

  /**
   * Projects one event and records the result. PostgreSQL errors and MongoDB connection failures propagate
   * and abort the batch; any other error counts as a failed attempt of this event.
   */
  private async processEvent(transaction: Prisma.TransactionClient, event: PendingOutboxEvent): Promise<boolean> {
    const loaded = await this.projector.load(transaction, event.aggregateType, event.aggregateId);

    try {
      await this.projector.apply(loaded);
    } catch (error) {
      if (isMongoUnavailableError(error)) {
        throw error;
      }

      const message = describe(error);
      this.logger.warn(
        `Outbox event ${String(event.id)} (${event.aggregateType} ${event.aggregateId}) failed: ${message}`,
      );
      await this.outbox.markFailed(transaction, event.id, message.slice(0, maxLastErrorLength));
      return false;
    }

    await this.outbox.markProcessed(transaction, event.id);
    return true;
  }

  private sleep(milliseconds: number): Promise<void> {
    if (this.stopping || milliseconds === 0) {
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      this.wakeUp = resolve;
      this.sleepTimer = setTimeout(resolve, milliseconds);
    });
  }
}

function describe(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}
