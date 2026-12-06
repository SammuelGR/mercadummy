import { HttpStatus, Injectable } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { ApiException } from '../../infrastructure/http/api.exception.js';
import { SessionsRedisRepository } from './repositories/sessions-redis.repository.js';
import { readSessionId } from './session.util.js';
import type { AuthenticatedRequest } from './session.util.js';

/** Requires a valid session in Redis. A Redis failure propagates as 503, never as a missing session. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly sessions: SessionsRedisRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const sessionId = readSessionId(request);
    const session = sessionId === undefined ? null : await this.sessions.find(sessionId);

    if (sessionId === undefined || session === null) {
      throw new ApiException(HttpStatus.UNAUTHORIZED, { code: 'UNAUTHENTICATED', message: 'Authentication required' });
    }

    request.authenticatedSession = { sessionId, session };
    return true;
  }
}
