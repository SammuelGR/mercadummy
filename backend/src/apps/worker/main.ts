import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { loadEnv } from '../../config/env.util.js';
import { WorkerModule } from './worker.module.js';

loadEnv();

// An application context without an HTTP server: the worker only polls the outbox.
const app = await NestFactory.createApplicationContext(WorkerModule);
app.enableShutdownHooks();
