import { Controller, Get, HttpCode } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CurrentUser } from '@nestjs/authentication';
import { User } from './entities/user.entity.js';
import { toUser } from './mappers/user.mapper.js';

@Controller('users')
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get('me')
  @HttpCode(200)
  async me(@CurrentUser() me: User) {
    return await toUser(me);
  }
}
