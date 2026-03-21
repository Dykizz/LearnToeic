import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { IGoogleAuth } from './interfaces/google-auth.interface.js';
import { Role } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { IJwtPayload } from './interfaces/jwt-payload.interface.js';
import crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
  private async generateTokens(payload: IJwtPayload) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_ACCESS_TOKEN_SECRET'),
        expiresIn: this.configService.get<string>(
          'JWT_ACCESS_TOKEN_EXPIRATION',
        ) as any,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_TOKEN_SECRET'),
        expiresIn: this.configService.get<string>(
          'JWT_REFRESH_TOKEN_EXPIRATION',
        ) as any,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  async googleAuth(
    user: IGoogleAuth,
  ): Promise<{ accessToken: string; refreshToken: string; user: IJwtPayload }> {
    const { email, firstName, lastName, picture } = user;
    let existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (!existingUser) {
      existingUser = await this.prisma.user.create({
        data: {
          email,
          fullName: `${firstName} ${lastName || ''}`.trim(),
          avatarUrl: picture,
          googleId: user.googleId,
          role: Role.USER,
        },
      });
    }
    const payload: IJwtPayload = {
      id: existingUser.id,
      fullName: existingUser.fullName!,
      email: existingUser.email,
      role: existingUser.role,
    };
    const { accessToken, refreshToken } = await this.generateTokens(payload);
    const hashedRefreshToken = this.hashToken(refreshToken);
    await this.prisma.user.update({
      where: { id: existingUser.id },
      data: {
        refreshTokens: { push: hashedRefreshToken },
        lastLoginAt: new Date(),
      },
    });

    return { accessToken, refreshToken, user: payload };
  }

  async refreshTokens(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken: string; user: IJwtPayload }> {
    if (!refreshToken) {
      throw new UnauthorizedException('Không tìm thấy refresh token');
    }
    const decoded = await this.jwtService.verifyAsync<IJwtPayload>(
      refreshToken,
      {
        secret: this.configService.get<string>('JWT_REFRESH_TOKEN_SECRET'),
      },
    );

    const payload: IJwtPayload = {
      id: decoded.id,
      fullName: decoded.fullName,
      email: decoded.email,
      role: decoded.role,
    };

    const user = await this.prisma.user.findUnique({
      where: { id: payload.id },
    });

    const hashedRefreshToken = this.hashToken(refreshToken);

    if (!user || !user.refreshTokens.includes(hashedRefreshToken)) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await this.generateTokens(payload);
    const hashedNewRefreshToken = this.hashToken(newRefreshToken);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        refreshTokens: {
          set: user.refreshTokens
            .filter((token) => token !== hashedRefreshToken)
            .concat(hashedNewRefreshToken),
        },
      },
    });

    return { accessToken, refreshToken: newRefreshToken, user: payload };
  }

  async logout(userId: number, refreshToken: string) {
    if (!refreshToken) return;
    const hashedRefreshToken = this.hashToken(refreshToken);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.refreshTokens.includes(hashedRefreshToken)) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const updatedTokens =
      user.refreshTokens.filter((token) => token !== hashedRefreshToken) || [];

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        refreshTokens: {
          set: updatedTokens,
        },
      },
    });
  }
}
