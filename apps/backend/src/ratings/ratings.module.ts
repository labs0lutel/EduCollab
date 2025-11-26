import { Module } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { RatingsController } from './ratings.controller';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

@Module({
  controllers: [RatingsController],
  providers: [RatingsService, AccessTokenGuard],
  exports: [RatingsService]
})
export class RatingsModule {}