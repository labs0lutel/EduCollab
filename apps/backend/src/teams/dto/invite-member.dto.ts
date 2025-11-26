import { IsEmail, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { TeamRole } from '../types';

export class InviteMemberDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsEnum(TeamRole)
  @IsOptional()
  role?: TeamRole;
}