import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ActiveUserData } from '../types/active-user-data';

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): ActiveUserData => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  }
);

