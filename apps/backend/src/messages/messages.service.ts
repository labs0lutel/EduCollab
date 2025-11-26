import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ActivitiesService } from '../activities/activities.service';
import { Message } from '@prisma/client';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly activitiesService: ActivitiesService
  ) {}

  async findByTeamId(teamId: string, userId: string): Promise<Message[]> {
    // Check if user is a member of the team
    const membership = await this.prisma.teamMember.findFirst({
      where: {
        teamId,
        userId,
        status: 'ACTIVE'
      }
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this team');
    }

    return this.prisma.message.findMany({
      where: { teamId },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'asc' }
    });
  }

  async create(teamId: string, authorId: string, input: CreateMessageDto): Promise<Message> {
    // Check if user is a member of the team
    const membership = await this.prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: authorId,
        status: 'ACTIVE'
      }
    });

    if (!membership) {
      throw new ForbiddenException('You are not a member of this team');
    }

    // Check if team exists
    const team = await this.prisma.team.findUnique({
      where: { id: teamId }
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const message = await this.prisma.message.create({
      data: {
        ...input,
        teamId,
        authorId
      },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    // Create activity for message sent
    await this.activitiesService.createMessageSent(teamId, authorId);

    return message;
  }

  async findOne(id: string, userId: string): Promise<Message | null> {
    const message = await this.prisma.message.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        team: true
      }
    });

    if (!message) {
      return null;
    }

    // Check if user is a member of the team
    const membership = await this.prisma.teamMember.findFirst({
      where: {
        teamId: message.teamId,
        userId,
        status: 'ACTIVE'
      }
    });

    if (!membership) {
      throw new ForbiddenException('You are not authorized to view this message');
    }

    return message;
  }

  async delete(id: string, userId: string): Promise<Message> {
    const message = await this.findOne(id, userId);

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    // Only allow author to delete their own messages
    if (message.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own messages');
    }

    return this.prisma.message.delete({
      where: { id }
    });
  }
}