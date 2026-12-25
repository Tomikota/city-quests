import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { DatabaseService } from '../shared/database/database.service';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import type { SafeUser } from '../shared/database/models';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly databaseService: DatabaseService,
  ) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.authService.register(dto);
    this.authService.startSession(user, response);
    return { user };
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const user = await this.authService.login(dto);
    this.authService.startSession(user, response);
    return { user };
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) response: Response) {
    this.authService.clearSession(response);
    return { message: 'Сессия завершена' };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  me(@CurrentUser() user: SafeUser) {
    return { user };
  }

  @Get('check-email')
  async checkEmail(@Query('email') email?: string) {
    if (!email || typeof email !== 'string') {
      return { exists: false };
    }
    const user = await this.databaseService.getUserByEmail(
      email.trim().toLowerCase(),
    );
    return { exists: Boolean(user) };
  }
}
