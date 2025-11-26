import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProgressEntry } from '@prisma/client';
import { CreateProgressEntryDto } from './dto/create-progress-entry.dto';
import { MilestonesService } from '../milestones/milestones.service';

@Injectable()
export class ProgressService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly milestonesService: MilestonesService
  ) {}

  async findAllByMilestoneId(milestoneId: string, userId: string): Promise<any[]> {
    // Check if user has access to the milestone (via project)
    await this.checkMilestoneAccess(milestoneId, userId);

    return this.prisma.progressEntry.findMany({
      where: { milestoneId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async findOne(id: string, userId: string): Promise<any> {
    const progressEntry = await this.prisma.progressEntry.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (!progressEntry) {
      throw new NotFoundException('Progress entry not found');
    }

    // Check if user has access to the milestone
    await this.checkMilestoneAccess(progressEntry.milestoneId, userId);

    return progressEntry;
  }

  async create(milestoneId: string, userId: string, input: CreateProgressEntryDto): Promise<any> {
    // Check if user has access to the milestone
    await this.checkMilestoneAccess(milestoneId, userId);

    return this.prisma.progressEntry.create({
      data: {
        ...input,
        milestoneId,
        userId
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });
  }

  async update(id: string, userId: string, input: Partial<CreateProgressEntryDto>): Promise<any> {
    const progressEntry = await this.findOne(id, userId);

    return this.prisma.progressEntry.update({
      where: { id },
      data: input,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });
  }

  async remove(id: string, userId: string): Promise<ProgressEntry> {
    const progressEntry = await this.findOne(id, userId);

    return this.prisma.progressEntry.delete({
      where: { id }
    });
  }

  private async checkMilestoneAccess(milestoneId: string, userId: string): Promise<void> {
    // Get the milestone to find the project
    const milestone = await this.prisma.milestone.findUnique({
      where: { id: milestoneId },
      select: { projectId: true }
    });

    if (!milestone) {
      throw new NotFoundException('Milestone not found');
    }

    // Use the milestones service to check project access
    await this.milestonesService['checkProjectAccess'](milestone.projectId, userId);
  }
}