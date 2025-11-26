import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Activity, ActivityType } from '@prisma/client';

@Injectable()
export class ActivitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async findByTeamId(teamId: string, limit = 50): Promise<Activity[]> {
    return this.prisma.activity.findMany({
      where: { teamId },
      include: {
        user: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit
    });
  }

  async create(teamId: string, type: ActivityType, description: string, userId: string, metadata: Record<string, any> = {}): Promise<Activity> {
    return this.prisma.activity.create({
      data: {
        teamId,
        type,
        description,
        userId,
        metadata
      },
      include: {
        user: true
      }
    });
  }

  async createTeamCreated(teamId: string, userId: string): Promise<Activity> {
    return this.create(teamId, ActivityType.TEAM_CREATED, 'Команда была создана', userId);
  }

  async createMemberJoined(teamId: string, userId: string): Promise<Activity> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const description = user ? `${user.firstName} ${user.lastName} присоединился к команде` : 'Новый участник присоединился к команде';
    return this.create(teamId, ActivityType.MEMBER_JOINED, description, userId);
  }

  async createMemberInvited(teamId: string, inviterId: string, inviteeEmail: string): Promise<Activity> {
    return this.create(teamId, ActivityType.MEMBER_INVITED, `Приглашение отправлено на ${inviteeEmail}`, inviterId);
  }

  async createMessageSent(teamId: string, userId: string): Promise<Activity> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const description = user ? `${user.firstName} ${user.lastName} отправил сообщение` : 'Новое сообщение в чате';
    return this.create(teamId, ActivityType.MESSAGE_SENT, description, userId);
  }

  async createProjectCreated(teamId: string, userId: string, projectName: string): Promise<Activity> {
    return this.create(teamId, ActivityType.PROJECT_CREATED, `Создан проект "${projectName}"`, userId, { projectName });
  }

  async createProjectUpdated(teamId: string, userId: string, projectName: string): Promise<Activity> {
    return this.create(teamId, ActivityType.PROJECT_UPDATED, `Обновлен проект "${projectName}"`, userId, { projectName });
  }

  async createMilestoneCreated(teamId: string, userId: string, milestoneName: string, projectName: string): Promise<Activity> {
    return this.create(teamId, ActivityType.MILESTONE_CREATED, `Создан этап "${milestoneName}" в проекте "${projectName}"`, userId, { milestoneName, projectName });
  }

  async createMilestoneUpdated(teamId: string, userId: string, milestoneName: string, projectName: string): Promise<Activity> {
    return this.create(teamId, ActivityType.MILESTONE_UPDATED, `Обновлен этап "${milestoneName}" в проекте "${projectName}"`, userId, { milestoneName, projectName });
  }

  async createProgressUpdated(teamId: string, userId: string, milestoneName: string, projectName: string, progress: number): Promise<Activity> {
    return this.create(teamId, ActivityType.PROGRESS_UPDATED, `Обновлен прогресс этапа "${milestoneName}" в проекте "${projectName}" (${progress}%)`, userId, { milestoneName, projectName, progress });
  }
}