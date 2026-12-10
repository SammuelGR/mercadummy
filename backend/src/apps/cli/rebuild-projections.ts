import 'reflect-metadata';
import process from 'node:process';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { loadEnv } from '../../config/env.util.js';
import { ProjectionRebuildService, rebuildTargets } from '../../read-models/projection-rebuild.service.js';
import type { RebuildTarget } from '../../read-models/projection-rebuild.service.js';
import { RebuildModule } from './rebuild.module.js';

const usage = 'Usage: npm run projections:rebuild [categories|products|orders|all]';

loadEnv();

const targets = parseTargets(process.argv[2] ?? 'all');
if (targets === null) {
  console.error(usage);
  process.exit(1);
}

// Only warnings and errors from Nest; the rebuild prints its own progress.
Logger.overrideLogger(['error', 'warn', 'log']);
const app = await NestFactory.createApplicationContext(RebuildModule);

try {
  await app.get(ProjectionRebuildService).run(targets);
  console.log(`Projection rebuild completed for: ${targets.join(', ')}.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  await app.close();
}

/** `all` rebuilds every collection; a single name rebuilds only that one. */
function parseTargets(argument: string): readonly RebuildTarget[] | null {
  if (argument === 'all') {
    return rebuildTargets;
  }

  const target = rebuildTargets.find((candidate) => candidate === argument);
  return target === undefined ? null : [target];
}
