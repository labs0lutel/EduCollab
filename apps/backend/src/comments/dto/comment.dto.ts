import { Expose, Type } from 'class-transformer';
import { UserDto } from '../../users/dto/user.dto';

export class CommentDto {
  @Expose()
  id!: string;

  @Expose()
  content!: string;

  @Expose()
  projectId!: string;

  @Expose()
  @Type(() => UserDto)
  author!: UserDto;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;

  static fromEntity(entity: any): CommentDto {
    const dto = new CommentDto();
    dto.id = entity.id;
    dto.content = entity.content;
    dto.projectId = entity.projectId;
    dto.author = UserDto.fromEntity(entity.author);
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    return dto;
  }
}