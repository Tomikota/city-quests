import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../shared/database/database.service';
import type { SafeUser, UserDbRecord } from '../shared/database/models';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { hashPassword, verifyPassword } from './password.util';

export const SESSION_COOKIE = 'quest_session';
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

export interface AuthenticatedRequest extends Request {
  user?: SafeUser;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}

  toSafeUser(user: UserDbRecord): SafeUser {
    const { passwordHash: _passwordHash, ...safeUser } = user;
    return safeUser;
  }

  async register(dto: RegisterDto): Promise<SafeUser> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.databaseService.getUserByEmail(email);

    if (existing) {
      throw new ConflictException(
        'Пользователь с таким email уже зарегистрирован',
      );
    }

    const user: UserDbRecord = {
      id: randomUUID(),
      name: dto.name.trim(),
      email,
      passwordHash: hashPassword(dto.password),
      role: 'user',
      createdAt: new Date().toISOString(),
    };

    const savedUser = await this.databaseService.createUser(user);
    return this.toSafeUser(savedUser);
  }

  async login(dto: LoginDto): Promise<SafeUser> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.databaseService.getUserByEmail(email);

    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    return this.toSafeUser(user);
  }

  startSession(user: SafeUser, response: Response): void {
    const token = this.jwtService.sign({ sub: user.id });
    response.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_DURATION_SECONDS * 1000,
    });
  }

  clearSession(response: Response): void {
    response.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    });
  }

  private readCookie(request: Request, name: string): string | undefined {
    const header = request.headers.cookie;
    if (!header) {
      return undefined;
    }

    for (const part of header.split(';')) {
      const separator = part.indexOf('=');
      if (separator === -1) {
        continue;
      }
      const key = part.slice(0, separator).trim();
      if (key === name) {
        try {
          return decodeURIComponent(part.slice(separator + 1).trim());
        } catch {
          return undefined;
        }
      }
    }
    return undefined;
  }

  private extractToken(request: Request): string | undefined {
    const authorization = request.headers.authorization;
    if (authorization?.startsWith('Bearer ')) {
      return authorization.slice(7).trim();
    }
    return this.readCookie(request, SESSION_COOKIE);
  }

  async getUserFromRequest(request: Request): Promise<SafeUser | null> {
    const token = this.extractToken(request);
    if (!token) {
      return null;
    }

    let payload: { sub?: unknown };
    try {
      payload = this.jwtService.verify<{ sub?: unknown }>(token, {
        algorithms: ['HS256'],
      });
    } catch {
      return null;
    }

    if (typeof payload.sub !== 'string' || !payload.sub) {
      return null;
    }

    const user = await this.databaseService.getUserById(payload.sub);
    return user ? this.toSafeUser(user) : null;
  }

  async requireUser(request: AuthenticatedRequest): Promise<SafeUser> {
    if (request.user) {
      return request.user;
    }
    const user = await this.getUserFromRequest(request);
    if (!user) {
      throw new UnauthorizedException('Войдите в аккаунт');
    }
    request.user = user;
    return user;
  }

  async requireAdmin(request: AuthenticatedRequest): Promise<SafeUser> {
    const user = await this.requireUser(request);
    if (user.role !== 'admin') {
      throw new ForbiddenException('Недостаточно прав');
    }
    return user;
  }
}
