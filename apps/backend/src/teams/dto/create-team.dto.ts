import { IsNotEmpty, IsOptional, IsString, IsEnum } from 'class-validator';
import { TeamVisibility } from '../types';

export class CreateTeamDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(TeamVisibility)
  @IsOptional()
  visibility?: TeamVisibility;
}