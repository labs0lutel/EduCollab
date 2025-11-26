import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  NotFoundException
} from '@nestjs/common';
import { MilestonesService } from './milestones.service';
import { CreateMilestoneDto } from './dto/create-milestone.dto';
import { MilestoneDto } from './dto/milestone.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ActiveUserData } from '../common/types/active-user-data';

@Controller('projects/:projectId/milestones')
@UseGuards(AccessTokenGuard)
export class MilestonesController {
  constructor(private readonly milestonesService: MilestonesService) {}

  @Post()
  async create(
    @CurrentUser() user: ActiveUserData,
    @Param('projectId') projectId: string,
    @Body() createMilestoneDto: CreateMilestoneDto
  ): Promise<MilestoneDto> {
    const milestone = await this.milestonesService.create(projectId, user.sub, createMilestoneDto);
    return MilestoneDto.fromEntity(milestone);
  }

  @Get()
  async findAll(
    @CurrentUser() user: ActiveUserData,
    @Param('projectId') projectId: string
  ): Promise<MilestoneDto[]> {
    const milestones = await this.milestonesService.findAllByProjectId(projectId, user.sub);
    return milestones.map(MilestoneDto.fromEntity);
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: ActiveUserData,
    @Param('id') id: string
  ): Promise<MilestoneDto> {
    const milestone = await this.milestonesService.findOne(id, user.sub);
    return MilestoneDto.fromEntity(milestone);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: ActiveUserData,
    @Param('id') id: string,
    @Body() updateMilestoneDto: Partial<CreateMilestoneDto>
  ): Promise<MilestoneDto> {
    const milestone = await this.milestonesService.update(id, user.sub, updateMilestoneDto);
    return MilestoneDto.fromEntity(milestone);
  }

  @Delete(':id')
  async remove(
    @CurrentUser() user: ActiveUserData,
    @Param('id') id: string
  ): Promise<MilestoneDto> {
    const milestone = await this.milestonesService.remove(id, user.sub);
    return MilestoneDto.fromEntity(milestone);
  }
}