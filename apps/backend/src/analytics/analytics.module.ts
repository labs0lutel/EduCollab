import { Module } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

@Module({
  controllers: [AnalyticsController],
  providers: [AnalyticsService, AccessTokenGuard],
  exports: [AnalyticsService]
})
export class AnalyticsModule {}