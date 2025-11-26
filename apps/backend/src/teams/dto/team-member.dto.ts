import { TeamMember } from '@prisma/client';
import { TeamRole, MembershipStatus } from '../types';

export class TeamMemberDto {
  id!: string;
  teamId!: string;
  userId!: string | null;
  email!: string | null;
  role!: TeamRole;
  status!: MembershipStatus;
  invitedAt!: string | null;
  joinedAt!: string | null;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(entity: TeamMember): TeamMemberDto {
    const dto = new TeamMemberDto();
    dto.id = entity.id;
    dto.teamId = entity.teamId;
    dto.userId = entity.userId;
    dto.email = entity.email;
    dto.role = entity.role as TeamRole;
    dto.status = entity.status as MembershipStatus;
    dto.invitedAt = entity.invitedAt?.toISOString() || null;
    dto.joinedAt = entity.joinedAt?.toISOString() || null;
    dto.createdAt = entity.createdAt.toISOString();
    dto.updatedAt = entity.updatedAt.toISOString();
    return dto;
  }
}