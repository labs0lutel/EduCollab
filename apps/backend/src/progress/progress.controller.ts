import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards
} from '@nestjs/common';
import { ProgressService } from './progress.service';
import { CreateProgressEntryDto } from './dto/create-progress-entry.dto';
import { ProgressEntryDto } from './dto/progress-entry.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ActiveUserData } from '../common/types/active-user-data';

@Controller('milestones/:milestoneId/progress')
@UseGuards(AccessTokenGuard)
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post()
  async create(
    @CurrentUser() user: ActiveUserData,
    @Param('milestoneId') milestoneId: string,
    @Body() createProgressEntryDto: CreateProgressEntryDto
  ): Promise<ProgressEntryDto> {
    const progressEntry = await this.progressService.create(milestoneId, user.sub, createProgressEntryDto);
    return ProgressEntryDto.fromEntity(progressEntry);
  }

  @Get()
  async findAll(
    @CurrentUser() user: ActiveUserData,
    @Param('milestoneId') milestoneId: string
  ): Promise<ProgressEntryDto[]> {
    const progressEntries = await this.progressService.findAllByMilestoneId(milestoneId, user.sub);
    return progressEntries.map(ProgressEntryDto.fromEntity);
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: ActiveUserData,
    @Param('id') id: string
  ): Promise<ProgressEntryDto> {
    const progressEntry = await this.progressService.findOne(id, user.sub);
    return ProgressEntryDto.fromEntity(progressEntry);
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: ActiveUserData,
    @Param('id') id: string,
    @Body() updateProgressEntryDto: Partial<CreateProgressEntryDto>
  ): Promise<ProgressEntryDto> {
    const progressEntry = await this.progressService.update(id, user.sub, updateProgressEntryDto);
    return ProgressEntryDto.fromEntity(progressEntry);
  }

  @Delete(':id')
  async remove(
    @CurrentUser() user: ActiveUserData,
    @Param('id') id: string
  ): Promise<ProgressEntryDto> {
    const progressEntry = await this.progressService.remove(id, user.sub);
    return ProgressEntryDto.fromEntity(progressEntry);
  }
}