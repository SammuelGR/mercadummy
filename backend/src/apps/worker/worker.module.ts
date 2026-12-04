import { Module } from '@nestjs/common';
import { workerConfigProvider } from '../../config/worker.config.js';
import { MongoModule } from '../../infrastructure/mongodb/mongo.module.js';
import { PostgresModule } from '../../infrastructure/postgres/postgres.module.js';
import { ProjectionModule } from '../../read-models/projection.module.js';
import { OutboxPoller } from './outbox-poller.service.js';

/** Root module of the worker process, which has no HTTP server. */
@Module({
  imports: [PostgresModule, MongoModule, ProjectionModule],
  providers: [workerConfigProvider, OutboxPoller],
})
export class WorkerModule {}
