import { Role, User } from '@prisma/client';

export class UserDto {
  id!: string;
  email!: string;
  firstName!: string;
  lastName!: string;
  role!: Role;
  createdAt!: string;
  updatedAt!: string;

  static fromEntity(entity: User): UserDto {
    const dto = new UserDto();
    dto.id = entity.id;
    dto.email = entity.email;
    dto.firstName = entity.firstName;
    dto.lastName = entity.lastName;
    dto.role = entity.role;
    dto.createdAt = entity.createdAt.toISOString();
    dto.updatedAt = entity.updatedAt.toISOString();
    return dto;
  }
}

