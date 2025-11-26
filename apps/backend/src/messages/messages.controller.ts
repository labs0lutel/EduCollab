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
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { MessageDto } from './dto/message.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ActiveUserData } from '../common/types/active-user-data';

@Controller('teams/:teamId/messages')
@UseGuards(AccessTokenGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  async create(
    @Param('teamId') teamId: string,
    @CurrentUser() user: ActiveUserData,
    @Body() createMessageDto: CreateMessageDto
  ): Promise<MessageDto> {
    const message = await this.messagesService.create(teamId, user.sub, createMessageDto);
    return MessageDto.fromEntity(message);
  }

  @Get()
  async findAll(
    @Param('teamId') teamId: string,
    @CurrentUser() user: ActiveUserData
  ): Promise<MessageDto[]> {
    const messages = await this.messagesService.findByTeamId(teamId, user.sub);
    return messages.map(MessageDto.fromEntity);
  }

  @Get(':id')
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: ActiveUserData
  ): Promise<MessageDto> {
    const message = await this.messagesService.findOne(id, user.sub);
    if (!message) {
      throw new NotFoundException('Message not found');
    }
    return MessageDto.fromEntity(message);
  }

  @Delete(':id')
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: ActiveUserData
  ): Promise<MessageDto> {
    const message = await this.messagesService.delete(id, user.sub);
    return MessageDto.fromEntity(message);
  }
}