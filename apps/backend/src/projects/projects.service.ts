import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Project } from '@prisma/client';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { RatingsService } from '../ratings/ratings.service';

@Injectable()
export class ProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ratingsService: RatingsService
  ) {}

  async isUserTeamMember(userId: string, teamId: string): Promise<boolean> {
    const membership = await this.prisma.teamMember.findFirst({
      where: {
        teamId,
        userId,
        status: 'ACTIVE'
      }
    });
    return !!membership;
  }

  async findAll(): Promise<any[]> {
    const projects = await this.prisma.project.findMany({
      include: {
        owner: true,
        team: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    // Add rating statistics to each project
    const projectsWithRatings = await Promise.all(
      projects.map(async (project) => {
        const ratingStats = await this.ratingsService.getProjectRatingStats(project.id);
        return {
          ...project,
          averageRating: ratingStats.average,
          ratingsCount: ratingStats.count
        };
      })
    );

    return projectsWithRatings;
  }

  async findById(id: string): Promise<any | null> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        owner: true,
        team: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!project) return null;

    const ratingStats = await this.ratingsService.getProjectRatingStats(id);
    return {
      ...project,
      averageRating: ratingStats.average,
      ratingsCount: ratingStats.count
    };
  }

  async findByOwnerId(ownerId: string): Promise<any[]> {
    const projects = await this.prisma.project.findMany({
      where: { ownerId },
      include: {
        owner: true,
        team: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    // Add rating statistics to each project
    const projectsWithRatings = await Promise.all(
      projects.map(async (project) => {
        const ratingStats = await this.ratingsService.getProjectRatingStats(project.id);
        return {
          ...project,
          averageRating: ratingStats.average,
          ratingsCount: ratingStats.count
        };
      })
    );

    return projectsWithRatings;
  }

  async create(ownerId: string, input: CreateProjectDto): Promise<Project> {
    return this.prisma.project.create({
      data: {
        ...input,
        ownerId
      },
      include: {
        owner: true,
        team: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
  }

  async update(id: string, userId: string, input: UpdateProjectDto): Promise<Project> {
    const project = await this.findById(id);
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Check if user is owner or team member
    const isOwner = project.ownerId === userId;
    const isTeamMember = project.teamId ? await this.isUserTeamMember(userId, project.teamId) : false;

    if (!isOwner && !isTeamMember) {
      throw new ForbiddenException('You can only update your own projects or team projects');
    }

    return this.prisma.project.update({
      where: { id },
      data: input,
      include: {
        owner: true,
        team: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
  }

  async delete(id: string, userId: string): Promise<Project> {
    const project = await this.findById(id);
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Check if user is owner or team member
    const isOwner = project.ownerId === userId;
    const isTeamMember = project.teamId ? await this.isUserTeamMember(userId, project.teamId) : false;

    if (!isOwner && !isTeamMember) {
      throw new ForbiddenException('You can only delete your own projects or team projects');
    }

    return this.prisma.project.delete({
      where: { id }
    });
  }
}