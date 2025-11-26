import {
  Controller,
  Get,
  Param,
  UseGuards,
  Query
} from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { ActivityDto } from './dto/activity.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

@Controller('teams/:teamId/activities')
@UseGuards(AccessTokenGuard)
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Get()
  async findByTeamId(
    @Param('teamId') teamId: string,
    @Query('limit') limit?: string
  ): Promise<ActivityDto[]> {
    const activities = await this.activitiesService.findByTeamId(teamId, limit ? parseInt(limit) : undefined);
    return activities.map(ActivityDto.fromEntity);
  }
}