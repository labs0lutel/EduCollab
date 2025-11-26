import { Controller, Get, NotFoundException, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ActiveUserData } from '../common/types/active-user-data';
import { UserDto } from './dto/user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AccessTokenGuard)
  @Get('me')
  async getProfile(@CurrentUser() user: ActiveUserData): Promise<UserDto> {
    const entity = await this.usersService.findById(user.sub);
    if (!entity) {
      throw new NotFoundException('User not found');
    }
    return UserDto.fromEntity(entity);
  }
}

