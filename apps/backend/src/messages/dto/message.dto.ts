import { Expose, Type } from 'class-transformer';

export class MessageDto {
  @Expose()
  id!: string;

  @Expose()
  content!: string;

  @Expose()
  teamId!: string;

  @Expose()
  authorId!: string;

  @Expose()
  @Type(() => Date)
  createdAt!: Date;

  @Expose()
  @Type(() => Date)
  updatedAt!: Date;

  @Expose()
  @Type(() => Object)
  author?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };

  static fromEntity(entity: any): MessageDto {
    const dto = new MessageDto();
    dto.id = entity.id;
    dto.content = entity.content;
    dto.teamId = entity.teamId;
    dto.authorId = entity.authorId;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    dto.author = entity.author ? {
      id: entity.author.id,
      firstName: entity.author.firstName,
      lastName: entity.author.lastName,
      email: entity.author.email,
    } : undefined;
    return dto;
  }
}