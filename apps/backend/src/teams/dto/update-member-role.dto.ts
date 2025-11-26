import { IsEnum } from 'class-validator';
import { TeamRole } from '../types';

export class UpdateMemberRoleDto {
  @IsEnum(TeamRole)
  role!: TeamRole;
}