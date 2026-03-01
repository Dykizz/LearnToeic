import type { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import ms from 'ms';

export function setRefreshTokenCookie(
  res: Response,
  refreshToken: string,
  configService: ConfigService,
) {
  const expiration = configService.get<string>('JWT_REFRESH_TOKEN_EXPIRATION');
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: configService.get<string>('NODE_ENV') === 'production',
    sameSite: 'strict',
    path: '/api/v1/auth/refresh',
    maxAge: ms(expiration as any),
  });
}

export function clearRefreshTokenCookie(res: Response) {
  res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
}
