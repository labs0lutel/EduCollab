import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { EmailService } from '../email/email.service';
import { ActivitiesService } from '../activities/activities.service';
import { Team, TeamMember } from '@prisma/client';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import { TeamRole, MembershipStatus } from './types';

@Injectable()
export class TeamsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
    private readonly activitiesService: ActivitiesService
  ) {}

  async findAll(): Promise<Team[]> {
    return this.prisma.team.findMany({
      include: {
        owner: true,
        members: {
          include: {
            user: true
          }
        }
      }
    });
  }

  async findById(id: string): Promise<Team | null> {
    return this.prisma.team.findUnique({
      where: { id },
      include: {
        owner: true,
        members: {
          include: {
            user: true
          }
        }
      }
    });
  }

  async findByOwnerId(ownerId: string): Promise<Team[]> {
    return this.prisma.team.findMany({
      where: { ownerId },
      include: {
        owner: true,
        members: {
          include: {
            user: true
          }
        }
      }
    });
  }

  async findUserTeams(userId: string): Promise<Team[]> {
    const memberships = await this.prisma.teamMember.findMany({
      where: {
        status: MembershipStatus.ACTIVE,
        OR: [
          { userId },
          { user: { email: (await this.prisma.user.findUnique({ where: { id: userId } }))?.email } }
        ]
      },
      include: {
        team: {
          include: {
            owner: true,
            members: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });

    return memberships.map(m => m.team);
  }

  async create(ownerId: string, input: CreateTeamDto): Promise<Team> {
    const team = await this.prisma.team.create({
      data: {
        ...input,
        ownerId
      },
      include: {
        owner: true,
        members: {
          include: {
            user: true
          }
        }
      }
    });

    // Add owner as a team member
    await this.prisma.teamMember.create({
      data: {
        teamId: team.id,
        userId: ownerId,
        role: TeamRole.OWNER,
        status: MembershipStatus.ACTIVE,
        joinedAt: new Date()
      }
    });

    // Create activity for team creation
    await this.activitiesService.createTeamCreated(team.id, ownerId);

    return team;
  }

  async update(id: string, input: UpdateTeamDto, userId: string): Promise<Team> {
    const team = await this.findById(id);
    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Check if user is owner or admin of the team
    const userMembership = await this.prisma.teamMember.findFirst({
      where: {
        teamId: id,
        userId,
        status: MembershipStatus.ACTIVE
      }
    });

    if (!userMembership) {
      throw new ForbiddenException('You are not a member of this team');
    }

    if (userMembership.role !== TeamRole.OWNER && userMembership.role !== TeamRole.ADMIN) {
      throw new ForbiddenException('You do not have permission to update team settings');
    }

    return this.prisma.team.update({
      where: { id },
      data: input,
      include: {
        owner: true,
        members: {
          include: {
            user: true
          }
        }
      }
    });
  }

  async delete(id: string): Promise<Team> {
    const team = await this.findById(id);
    if (!team) {
      throw new NotFoundException('Team not found');
    }

    return this.prisma.team.delete({
      where: { id }
    });
  }

  async inviteMember(teamId: string, inviterId: string, input: InviteMemberDto): Promise<TeamMember> {
    const team = await this.findById(teamId);
    if (!team) {
      throw new NotFoundException('Team not found');
    }

    // Check if inviter is a member of the team
    const inviterMembership = await this.prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: inviterId,
        status: MembershipStatus.ACTIVE
      }
    });

    if (!inviterMembership) {
      throw new ForbiddenException('You are not a member of this team');
    }

    // Check if user is already invited or member
    const existingMember = await this.prisma.teamMember.findFirst({
      where: {
        teamId,
        OR: [
          { userId: input.email ? undefined : undefined }, // This will be handled differently
          { email: input.email }
        ]
      }
    });

    if (existingMember) {
      throw new BadRequestException('User is already invited or a member of this team');
    }

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { email: input.email }
    });

    const member = await this.prisma.teamMember.create({
      data: {
        teamId,
        userId: user?.id,
        email: input.email,
        role: input.role || TeamRole.MEMBER,
        status: MembershipStatus.INVITED,
        invitedAt: new Date()
      },
      include: {
        user: true,
        team: true
      }
    });

    // Send invitation email
    try {
      const inviter = await this.prisma.user.findUnique({
        where: { id: inviterId }
      });

      if (inviter) {
        const frontendOrigin = this.configService.get<string>('frontendOrigin', 'http://localhost:5173');
        await this.emailService.sendTeamInvitation(
          input.email,
          team.name,
          `${inviter.firstName} ${inviter.lastName}`,
          member.id,
          frontendOrigin
        );
      }
    } catch (error) {
      // Log the error but don't fail the invitation
      console.error('Failed to send invitation email:', error);
    }

    // Create activity for member invitation
    await this.activitiesService.createMemberInvited(teamId, inviterId, input.email);

    return member;
  }

  async acceptInvitation(memberId: string, userId: string): Promise<TeamMember> {
    const membership = await this.prisma.teamMember.findUnique({
      where: { id: memberId }
    });

    if (!membership) {
      throw new NotFoundException('Invitation not found');
    }

    if (membership.userId !== userId && membership.email !== (await this.prisma.user.findUnique({ where: { id: userId } }))?.email) {
      throw new ForbiddenException('You are not authorized to accept this invitation');
    }

    if (membership.status !== MembershipStatus.INVITED) {
      throw new BadRequestException('Invitation is not pending');
    }

    const updatedMember = await this.prisma.teamMember.update({
      where: { id: memberId },
      data: {
        userId,
        status: MembershipStatus.ACTIVE,
        joinedAt: new Date()
      },
      include: {
        user: true,
        team: true
      }
    });

    // Create activity for member join
    await this.activitiesService.createMemberJoined(updatedMember.teamId, userId);

    return updatedMember;
  }

  async rejectInvitation(memberId: string, userId: string): Promise<void> {
    const membership = await this.prisma.teamMember.findUnique({
      where: { id: memberId }
    });

    if (!membership) {
      throw new NotFoundException('Invitation not found');
    }

    if (membership.userId !== userId && membership.email !== (await this.prisma.user.findUnique({ where: { id: userId } }))?.email) {
      throw new ForbiddenException('You are not authorized to reject this invitation');
    }

    if (membership.status !== MembershipStatus.INVITED) {
      throw new BadRequestException('Invitation is not pending');
    }

    await this.prisma.teamMember.delete({
      where: { id: memberId }
    });
  }

  async removeMember(teamId: string, memberId: string, removerId: string): Promise<void> {
    const team = await this.findById(teamId);
    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const membership = await this.prisma.teamMember.findUnique({
      where: { id: memberId }
    });

    if (!membership || membership.teamId !== teamId) {
      throw new NotFoundException('Member not found in this team');
    }

    const removerMembership = await this.prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: removerId,
        status: MembershipStatus.ACTIVE
      }
    });

    if (!removerMembership) {
      throw new ForbiddenException('You are not a member of this team');
    }

    // Only owner or admin can remove members, or users can remove themselves
    if (removerId !== membership.userId &&
        removerMembership.role !== TeamRole.OWNER &&
        removerMembership.role !== TeamRole.ADMIN) {
      throw new ForbiddenException('You do not have permission to remove this member');
    }

    // Cannot remove the owner
    if (membership.role === TeamRole.OWNER) {
      throw new BadRequestException('Cannot remove the team owner');
    }

    await this.prisma.teamMember.delete({
      where: { id: memberId }
    });
  }

  async getTeamMembers(teamId: string): Promise<TeamMember[]> {
    return this.prisma.teamMember.findMany({
      where: { teamId },
      include: {
        user: true
      }
    });
  }

  async updateMemberRole(teamId: string, memberId: string, role: TeamRole, updaterId: string): Promise<TeamMember> {
    const team = await this.findById(teamId);
    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const member = await this.prisma.teamMember.findUnique({
      where: { id: memberId }
    });

    if (!member || member.teamId !== teamId) {
      throw new NotFoundException('Member not found in this team');
    }

    // Check if updater is owner or admin
    const updaterMembership = await this.prisma.teamMember.findFirst({
      where: {
        teamId,
        userId: updaterId,
        status: MembershipStatus.ACTIVE
      }
    });

    if (!updaterMembership) {
      throw new ForbiddenException('You are not a member of this team');
    }

    if (updaterMembership.role !== TeamRole.OWNER && updaterMembership.role !== TeamRole.ADMIN) {
      throw new ForbiddenException('You do not have permission to update member roles');
    }

    // Cannot change owner's role
    if (member.role === TeamRole.OWNER) {
      throw new BadRequestException('Cannot change the team owner\'s role');
    }

    // Only owner can promote to admin or demote admins
    if ((role === TeamRole.ADMIN || member.role === TeamRole.ADMIN) && updaterMembership.role !== TeamRole.OWNER) {
      throw new ForbiddenException('Only the team owner can manage admin roles');
    }

    return this.prisma.teamMember.update({
      where: { id: memberId },
      data: { role },
      include: {
        user: true,
        team: true
      }
    });
  }

  async getPendingInvitations(userId: string): Promise<TeamMember[]> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.teamMember.findMany({
      where: {
        status: MembershipStatus.INVITED,
        OR: [
          { userId },
          { email: user.email }
        ]
      },
      include: {
        user: true,
        team: {
          include: {
            owner: true
          }
        }
      }
    });
  }
}