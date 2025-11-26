import { MilestoneStatus } from './create-milestone.dto';

interface MilestoneEntity {
  id: string;
  projectId: string;
  name: string;
  description: string | null;
  dueDate: Date | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  progressEntries?: any[];
}

export class MilestoneDto {
  id!: string;
  projectId!: string;
  name!: string;
  description!: string | null;
  dueDate!: string | null;
  status!: MilestoneStatus;
  createdAt!: string;
  updatedAt!: string;
  progressEntriesCount?: number;

  static fromEntity(entity: MilestoneEntity): MilestoneDto {
    const dto = new MilestoneDto();
    dto.id = entity.id;
    dto.projectId = entity.projectId;
    dto.name = entity.name;
    dto.description = entity.description;
    dto.dueDate = entity.dueDate ? entity.dueDate.toISOString() : null;
    dto.status = entity.status as MilestoneStatus;
    dto.createdAt = entity.createdAt.toISOString();
    dto.updatedAt = entity.updatedAt.toISOString();
    dto.progressEntriesCount = entity.progressEntries ? entity.progressEntries.length : 0;
    return dto;
  }
}