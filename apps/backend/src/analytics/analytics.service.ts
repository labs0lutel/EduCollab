import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AnalyticsDto } from './dto/analytics.dto';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPlatformStatistics(): Promise<AnalyticsDto> {
    const [totalUsers, totalProjects, totalTeams, roleDistribution] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.project.count(),
      this.prisma.team.count(),
      this.getRoleDistribution()
    ]);

    return {
      totalUsers,
      totalProjects,
      totalTeams,
      roleDistribution
    };
  }

  private async getRoleDistribution(): Promise<AnalyticsDto['roleDistribution']> {
    const roles = await this.prisma.user.groupBy({
      by: ['role'],
      _count: {
        role: true
      }
    });

    const distribution = {
      STUDENT: 0,
      MENTOR: 0,
      TEACHER: 0,
      ADMIN: 0
    };

    roles.forEach(roleGroup => {
      distribution[roleGroup.role] = roleGroup._count.role;
    });

    return distribution;
  }
}