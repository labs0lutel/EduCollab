import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Milestone } from '@prisma/client';
import { CreateMilestoneDto } from './dto/create-milestone.dto';
import { ProjectsService } from '../projects/projects.service';

@Injectable()
export class MilestonesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly projectsService: ProjectsService
  ) {}

  async findAllByProjectId(projectId: string, userId: string): Promise<any[]> {
    // Check if user has access to the project
    await this.checkProjectAccess(projectId, userId);

    return this.prisma.milestone.findMany({
      where: { projectId },
      include: {
        progressEntries: {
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
        }
      },
      orderBy: { createdAt: 'asc' }
    });
  }

  async findOne(id: string, userId: string): Promise<any> {
    const milestone = await this.prisma.milestone.findUnique({
      where: { id },
      include: {
        progressEntries: {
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
        }
      }
    });

    if (!milestone) {
      throw new NotFoundException('Milestone not found');
    }

    // Check if user has access to the project
    await this.checkProjectAccess(milestone.projectId, userId);

    return milestone;
  }

  async create(projectId: string, userId: string, input: CreateMilestoneDto): Promise<Milestone> {
    // Check if user has access to the project
    await this.checkProjectAccess(projectId, userId);

    // Convert dueDate string to Date if needed
    const data = {
      ...input,
      projectId,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined
    };

    return this.prisma.milestone.create({
      data
    });
  }

  async update(id: string, userId: string, input: Partial<CreateMilestoneDto>): Promise<Milestone> {
    const milestone = await this.findOne(id, userId);

    return this.prisma.milestone.update({
      where: { id },
      data: input
    });
  }

  async remove(id: string, userId: string): Promise<Milestone> {
    const milestone = await this.findOne(id, userId);

    return this.prisma.milestone.delete({
      where: { id }
    });
  }

  private async checkProjectAccess(projectId: string, userId: string): Promise<void> {
    const project = await this.projectsService.findById(projectId);
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const isOwner = project.ownerId === userId;
    const isTeamMember = project.teamId ? await this.projectsService.isUserTeamMember(userId, project.teamId) : false;

    if (!isOwner && !isTeamMember) {
      throw new ForbiddenException('You do not have access to this project');
    }
  }
}