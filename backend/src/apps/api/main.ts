import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { loadEnv } from '../../config/env.util.js';
import { HTTP_CONFIG } from '../../config/http.config.js';
import type { HttpConfig } from '../../config/http.config.js';
import { ApiModule } from './api.module.js';

loadEnv();

const app = await NestFactory.create(ApiModule);
const config = app.get<HttpConfig>(HTTP_CONFIG);
app.enableCors({ origin: config.frontendOrigin, credentials: true });
app.enableShutdownHooks();
await app.listen(config.port);
