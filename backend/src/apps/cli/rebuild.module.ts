import { Module } from '@nestjs/common';
import { ProjectionModule } from '../../read-models/projection.module.js';

/** Composition root of the projection rebuild script: it reuses the providers of the worker. */
@Module({ imports: [ProjectionModule] })
export class RebuildModule {}
