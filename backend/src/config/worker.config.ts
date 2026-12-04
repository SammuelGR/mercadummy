import type { FactoryProvider } from '@nestjs/common';
import { readInteger } from './env.util.js';

export interface WorkerConfig {
  /** Wait after a cycle that found no more pending events, or while a rebuild holds the lock. */
  pollIntervalMs: number;
  /** Wait after a failed cycle, so a short outage does not exhaust the attempts of the pending events. */
  retryDelayMs: number;
  /** Events locked and processed per transaction. */
  batchSize: number;
}

export const WORKER_CONFIG = Symbol('WORKER_CONFIG');

export const workerConfigProvider: FactoryProvider<WorkerConfig> = {
  provide: WORKER_CONFIG,
  useFactory: () => ({
    pollIntervalMs: readInteger('WORKER_POLL_INTERVAL_MS', 1000, 10, 60_000),
    retryDelayMs: readInteger('WORKER_RETRY_DELAY_MS', 5000, 10, 300_000),
    batchSize: readInteger('WORKER_BATCH_SIZE', 50, 1, 500),
  }),
};
