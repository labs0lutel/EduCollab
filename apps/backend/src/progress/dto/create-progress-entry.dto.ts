import { IsNotEmpty, IsOptional, IsString, IsInt, IsEnum, Min, Max } from 'class-validator';

export enum ProgressStatus {
  STARTED = 'STARTED',
  UPDATED = 'UPDATED',
  COMPLETED = 'COMPLETED'
}

export class CreateProgressEntryDto {
  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsInt()
  @IsOptional()
  @Min(0)
  @Max(100)
  progress?: number;

  @IsEnum(ProgressStatus)
  @IsOptional()
  status?: ProgressStatus;
}