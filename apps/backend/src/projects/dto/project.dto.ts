import { ProjectStatus } from './create-project.dto';

interface ProjectEntity {
  id: string;
  name: string;
  description: string | null;
  status: string;
  tags: any;
  ownerId: string;
  teamId: string | null;
  team?: {
    id: string;
    name: string;
  } | null;
  createdAt: Date;
  updatedAt: Date;
  averageRating?: number;
  ratingsCount?: number;
}

export class ProjectDto {
  id!: string;
  name!: string;
  description!: string | null;
  status!: ProjectStatus;
  tags!: string[];
  ownerId!: string;
  teamId!: string | null;
  team!: { id: string; name: string } | null;
  createdAt!: string;
  updatedAt!: string;
  averageRating!: number;
  ratingsCount!: number;

  static fromEntity(entity: ProjectEntity): ProjectDto {
    const dto = new ProjectDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.description = entity.description;
    dto.status = entity.status as ProjectStatus;
    dto.tags = Array.isArray(entity.tags) ? entity.tags : (typeof entity.tags === 'string' ? (entity.tags ? JSON.parse(entity.tags) : []) : []);
    dto.ownerId = entity.ownerId;
    dto.teamId = entity.teamId;
    dto.team = entity.team || null;
    dto.createdAt = entity.createdAt.toISOString();
    dto.updatedAt = entity.updatedAt.toISOString();
    dto.averageRating = entity.averageRating || 0;
    dto.ratingsCount = entity.ratingsCount || 0;
    return dto;
  }
}