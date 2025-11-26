import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Rating } from '@prisma/client';
import { CreateRatingDto } from './dto/create-rating.dto';

@Injectable()
export class RatingsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByProjectId(projectId: string): Promise<Rating[]> {
    return this.prisma.rating.findMany({
      where: { projectId },
      include: {
        user: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async findByProjectAndUser(projectId: string, userId: string): Promise<Rating | null> {
    return this.prisma.rating.findUnique({
      where: {
        projectId_userId: {
          projectId,
          userId
        }
      },
      include: {
        user: true
      }
    });
  }

  async create(projectId: string, userId: string, input: CreateRatingDto): Promise<Rating> {
    return this.prisma.rating.upsert({
      where: {
        projectId_userId: {
          projectId,
          userId
        }
      },
      update: input,
      create: {
        ...input,
        projectId,
        userId
      },
      include: {
        user: true
      }
    });
  }

  async update(id: string, userId: string, input: CreateRatingDto): Promise<Rating> {
    const rating = await this.prisma.rating.findUnique({
      where: { id }
    });

    if (!rating) {
      throw new NotFoundException('Rating not found');
    }

    if (rating.userId !== userId) {
      throw new ForbiddenException('You can only update your own ratings');
    }

    return this.prisma.rating.update({
      where: { id },
      data: input,
      include: {
        user: true
      }
    });
  }

  async delete(id: string, userId: string): Promise<Rating> {
    const rating = await this.prisma.rating.findUnique({
      where: { id }
    });

    if (!rating) {
      throw new NotFoundException('Rating not found');
    }

    if (rating.userId !== userId) {
      throw new ForbiddenException('You can only delete your own ratings');
    }

    return this.prisma.rating.delete({
      where: { id }
    });
  }

  async getProjectRatingStats(projectId: string): Promise<{ average: number; count: number }> {
    const ratings = await this.prisma.rating.findMany({
      where: { projectId },
      select: { rating: true }
    });

    if (ratings.length === 0) {
      return { average: 0, count: 0 };
    }

    const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
    const average = sum / ratings.length;

    return {
      average: Math.round(average * 10) / 10, // Round to 1 decimal place
      count: ratings.length
    };
  }
}