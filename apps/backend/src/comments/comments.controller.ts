import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  NotFoundException
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CommentDto } from './dto/comment.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ActiveUserData } from '../common/types/active-user-data';

@Controller('projects/:projectId/comments')
@UseGuards(AccessTokenGuard)
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  async create(
    @Param('projectId') projectId: string,
    @CurrentUser() user: ActiveUserData,
    @Body() createCommentDto: CreateCommentDto
  ): Promise<CommentDto> {
    const comment = await this.commentsService.create(projectId, user.sub, createCommentDto);
    return CommentDto.fromEntity(comment);
  }

  @Get()
  async findByProjectId(@Param('projectId') projectId: string): Promise<CommentDto[]> {
    const comments = await this.commentsService.findByProjectId(projectId);
    return comments.map(CommentDto.fromEntity);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: ActiveUserData
  ): Promise<CommentDto> {
    const comment = await this.commentsService.delete(id, user.sub);
    return CommentDto.fromEntity(comment);
  }
}