import { Body, Controller, ForbiddenException, Get, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginUserDto } from './dto/login-user.dto.js';
import { CurrentUser, Public, SignInService } from '@nestjs/authentication';
import { CreateUserDto } from './dto/create-user.dto.js';
import { Role, User } from '../users/entities/user.entity.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly signInService: SignInService,
  ) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() body: LoginUserDto) {
    const user = await this.authService.verify(body);
    const { session } = await this.signInService.signIn(user.id, { method: 'password' });
    
    return { mfaRequired: session.mfa === 'pending' };
  }

  @Post('create')
  @HttpCode(200)
  async create(@CurrentUser() currentUser: User, @Body() dto: CreateUserDto) {
    if (currentUser && currentUser.role !== Role.ADMIN) {
      throw new ForbiddenException();
    }

    return this.authService.create(dto);
  }

  @Post('logout')
  @HttpCode(204)
  async logout() {
    if (!(await this.signInService.signOut())) throw new UnauthorizedException();
  }

  @Get('me')
  @HttpCode(200)
  async me(@CurrentUser() me: User) {
    return await me;
  }
}
