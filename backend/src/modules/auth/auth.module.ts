import { Module } from '@nestjs/common';
import { PostgresModule } from '../../infrastructure/postgres/postgres.module.js';
import { RedisModule } from '../../infrastructure/redis/redis.module.js';
import { AuthController } from './controllers/auth.controller.js';
import { LogInUserHandler } from './commands/log-in-user.command.js';
import { LogOutUserHandler } from './commands/log-out-user.command.js';
import { RegisterUserHandler } from './commands/register-user.command.js';
import { GetCurrentUserHandler } from './queries/get-current-user.query.js';
import { SessionsRedisRepository } from './repositories/sessions-redis.repository.js';
import { UsersPostgresRepository } from './repositories/users-postgres.repository.js';
import { SessionGuard } from './session.guard.js';
import { AdminGuard } from './admin.guard.js';

@Module({
  imports: [PostgresModule, RedisModule],
  controllers: [AuthController],
  providers: [
    RegisterUserHandler,
    LogInUserHandler,
    LogOutUserHandler,
    GetCurrentUserHandler,
    UsersPostgresRepository,
    SessionsRedisRepository,
    SessionGuard,
    AdminGuard,
  ],
  // Other modules protect their routes with these guards; SessionGuard depends on the sessions repository.
  exports: [SessionGuard, AdminGuard, SessionsRedisRepository],
})
export class AuthModule {}
