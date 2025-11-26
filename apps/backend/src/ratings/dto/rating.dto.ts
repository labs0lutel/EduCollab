import { Expose, Type } from 'class-transformer';
import { UserDto } from '../../users/dto/user.dto';

export class RatingDto {
  @Expose()
  id!: string;

  @Expose()
  rating!: number;

  @Expose()
  review!: string | null;

  @Expose()
  projectId!: string;

  @Expose()
  @Type(() => UserDto)
  user!: UserDto;

  @Expose()
  createdAt!: string;

  @Expose()
  updatedAt!: string;

  static fromEntity(entity: any): RatingDto {
    const dto = new RatingDto();
    dto.id = entity.id;
    dto.rating = entity.rating;
    dto.review = entity.review;
    dto.projectId = entity.projectId;
    dto.user = UserDto.fromEntity(entity.user);
    dto.createdAt = entity.createdAt.toISOString();
    dto.updatedAt = entity.updatedAt.toISOString();
    return dto;
  }
}