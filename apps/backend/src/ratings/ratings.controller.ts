import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
  NotFoundException
} from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { CreateRatingDto } from './dto/create-rating.dto';
import { RatingDto } from './dto/rating.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ActiveUserData } from '../common/types/active-user-data';

@Controller('projects/:projectId/ratings')
@UseGuards(AccessTokenGuard)
export class RatingsController {
  constructor(private readonly ratingsService: RatingsService) {}

  @Post()
  async create(
    @Param('projectId') projectId: string,
    @CurrentUser() user: ActiveUserData,
    @Body() createRatingDto: CreateRatingDto
  ): Promise<RatingDto> {
    const rating = await this.ratingsService.create(projectId, user.sub, createRatingDto);
    return RatingDto.fromEntity(rating);
  }

  @Get()
  async findAll(@Param('projectId') projectId: string): Promise<RatingDto[]> {
    const ratings = await this.ratingsService.findByProjectId(projectId);
    return ratings.map(RatingDto.fromEntity);
  }

  @Get('my')
  async findMyRating(
    @Param('projectId') projectId: string,
    @CurrentUser() user: ActiveUserData
  ): Promise<RatingDto | null> {
    const rating = await this.ratingsService.findByProjectAndUser(projectId, user.sub);
    return rating ? RatingDto.fromEntity(rating) : null;
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @CurrentUser() user: ActiveUserData,
    @Body() updateRatingDto: CreateRatingDto
  ): Promise<RatingDto> {
    const rating = await this.ratingsService.update(id, user.sub, updateRatingDto);
    return RatingDto.fromEntity(rating);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: ActiveUserData
  ): Promise<RatingDto> {
    const rating = await this.ratingsService.delete(id, user.sub);
    return RatingDto.fromEntity(rating);
  }
}