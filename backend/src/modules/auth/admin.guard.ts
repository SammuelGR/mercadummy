import { HttpStatus, Injectable } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { ApiException } from '../../infrastructure/http/api.exception.js';
import { UserRole } from '../../infrastructure/postgres/generated/enums.js';
import type { AuthenticatedRequest } from './session.util.js';

/** Requires the `admin` role. Must run after `SessionGuard`: `@UseGuards(SessionGuard, AdminGuard)`. */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { authenticatedSession } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (authenticatedSession === undefined) {
      throw new Error('AdminGuard requires SessionGuard.');
    }

    if (authenticatedSession.session.role !== UserRole.admin) {
      throw new ApiException(HttpStatus.FORBIDDEN, { code: 'FORBIDDEN', message: 'Operation not allowed' });
    }

    return true;
  }
}
