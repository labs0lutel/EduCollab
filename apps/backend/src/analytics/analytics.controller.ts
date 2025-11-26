import { Controller, Get, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticsDto } from './dto/analytics.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

@Controller('analytics')
@UseGuards(AccessTokenGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('statistics')
  async getPlatformStatistics(): Promise<AnalyticsDto> {
    return this.analyticsService.getPlatformStatistics();
  }
}