import {
  BadRequestException,
  Injectable,
  UnauthorizedException
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { randomBytes } from 'node:crypto';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { AuthTokens } from './types/auth-tokens.type';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { parseDurationToMs } from '../common/utils/duration';
import { User } from '@prisma/client';

@Injectable()
export class AuthService {
  private readonly refreshTokenTtlMs: number;

  constructor(
    private readonly usersService: UsersService,
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService
  ) {
    const refreshTtl = this.configService.get<string>('jwt.refreshTokenTtl', '7d');
    this.refreshTokenTtlMs = parseDurationToMs(refreshTtl);
  }

  async register(dto: RegisterDto): Promise<AuthTokens> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existing = await this.usersService.findByEmail(normalizedEmail);
    if (existing) {
      throw new BadRequestException('Email already registered');
    }

    const passwordHash = await argon2.hash(dto.password);
    const user = await this.usersService.create({
      email: normalizedEmail,
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: dto.role
    });

    return this.issueTokens(user);
  }

  async login(dto: LoginDto): Promise<AuthTokens> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const user = await this.usersService.findByEmail(normalizedEmail);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordValid = await argon2.verify(user.passwordHash, dto.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.issueTokens(user);
  }

  async refreshTokens(dto: RefreshTokenDto): Promise<AuthTokens> {
    const [userId, token] = dto.refreshToken.split('.');
    if (!userId || !token) {
      throw new UnauthorizedException('Malformed refresh token');
    }

    const stored = await this.prisma.refreshToken.findUnique({ where: { userId } });
    if (!stored) {
      throw new UnauthorizedException('Refresh token not found');
    }
    if (stored.revokedAt) {
      throw new UnauthorizedException('Refresh token revoked');
    }
    if (stored.expiresAt.getTime() < Date.now()) {
      await this.prisma.refreshToken.update({
        where: { userId },
        data: { revokedAt: new Date() }
      });
      throw new UnauthorizedException('Refresh token expired');
    }

    const tokenMatches = await argon2.verify(stored.tokenHash, token);
    if (!tokenMatches) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return this.issueTokens(user);
  }

  async revokeRefreshToken(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }

  private async issueTokens(user: User): Promise<AuthTokens> {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role
    };

    const secret = this.configService.get<string>('jwt.secret', 'change-me');
    const expiresIn = this.configService.get<string>('jwt.accessTokenTtl', '15m');

    const accessToken = await this.jwtService.signAsync(payload, {
      secret,
      expiresIn
    });

    const refreshToken = await this.createRefreshToken(user.id);

    await this.prisma.refreshToken.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        tokenHash: refreshToken.tokenHash,
        expiresAt: refreshToken.expiresAt
      },
      update: {
        tokenHash: refreshToken.tokenHash,
        expiresAt: refreshToken.expiresAt,
        revokedAt: null
      }
    });

    return {
      accessToken,
      refreshToken: refreshToken.token
    };
  }

  private async createRefreshToken(userId: string): Promise<{
    token: string;
    tokenHash: string;
    expiresAt: Date;
  }> {
    const randomToken = randomBytes(48).toString('hex');
    const tokenHash = await argon2.hash(randomToken);
    const token = `${userId}.${randomToken}`;
    const expiresAt = new Date(Date.now() + this.refreshTokenTtlMs);

    return {
      token,
      tokenHash,
      expiresAt
    };
  }
}

