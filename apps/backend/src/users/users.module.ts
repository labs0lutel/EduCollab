import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

@Module({
  imports: [PassportModule],
  controllers: [UsersController],
  providers: [UsersService, AccessTokenGuard],
  exports: [UsersService]
})
export class UsersModule {}

