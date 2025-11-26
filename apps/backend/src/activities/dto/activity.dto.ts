import { Activity } from '@prisma/client';

export class ActivityDto {
  id!: string;
  teamId!: string;
  type!: string;
  description!: string;
  userId!: string;
  metadata!: Record<string, any>;
  createdAt!: string;

  static fromEntity(entity: Activity): ActivityDto {
    const dto = new ActivityDto();
    dto.id = entity.id;
    dto.teamId = entity.teamId;
    dto.type = entity.type;
    dto.description = entity.description;
    dto.userId = entity.userId;
    dto.metadata = entity.metadata as Record<string, any>;
    dto.createdAt = entity.createdAt.toISOString();
    return dto;
  }
}