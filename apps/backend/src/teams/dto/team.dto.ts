import { Team } from '@prisma/client';

export class TeamDto {
  id!: string;
  name!: string;
  description!: string | null;
  ownerId!: string;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(entity: Team): TeamDto {
    const dto = new TeamDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.description = entity.description;
    dto.ownerId = entity.ownerId;
    dto.createdAt = entity.createdAt.toISOString();
    dto.updatedAt = entity.updatedAt.toISOString();
    return dto;
  }
}