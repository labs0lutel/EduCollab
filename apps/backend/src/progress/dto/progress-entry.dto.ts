import { ProgressStatus } from './create-progress-entry.dto';

interface ProgressEntryEntity {
  id: string;
  milestoneId: string;
  userId: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  description: string;
  progress: number | null;
  status: string | null;
  createdAt: Date;
}

export class ProgressEntryDto {
  id!: string;
  milestoneId!: string;
  userId!: string;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  description!: string;
  progress!: number | null;
  status!: ProgressStatus | null;
  createdAt!: string;

  static fromEntity(entity: ProgressEntryEntity): ProgressEntryDto {
    const dto = new ProgressEntryDto();
    dto.id = entity.id;
    dto.milestoneId = entity.milestoneId;
    dto.userId = entity.userId;
    dto.user = entity.user;
    dto.description = entity.description;
    dto.progress = entity.progress;
    dto.status = entity.status as ProgressStatus;
    dto.createdAt = entity.createdAt.toISOString();
    return dto;
  }
}