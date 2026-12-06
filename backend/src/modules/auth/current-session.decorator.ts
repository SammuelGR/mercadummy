import { createParamDecorator } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest, AuthenticatedSession } from './session.util.js';

/** Injects the session validated by `SessionGuard`. */
export const CurrentSession = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedSession => {
    const { authenticatedSession } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (authenticatedSession === undefined) {
      throw new Error('CurrentSession requires SessionGuard.');
    }
    return authenticatedSession;
  },
);
