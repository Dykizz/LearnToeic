import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  constructor(private readonly configService: ConfigService) {
    super();
  }

  getAuthenticateOptions(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const redirectFromQuery =
      typeof request.query.redirectTo === 'string'
        ? request.query.redirectTo
        : undefined;

    const encodedRedirect = Buffer.from(
      this.resolveRedirectTarget(redirectFromQuery),
      'utf8',
    ).toString('base64url');

    return {
      state: encodedRedirect,
    };
  }

  private resolveRedirectTarget(raw?: string): string {
    const fallback =
      this.configService.get<string>('CLIENT_URL') ?? 'http://localhost:3000';

    const whitelist =
      this.configService
        .get<string>('CORS_WHITELIST')
        ?.split(',')
        .map((origin) => origin.trim())
        .filter(Boolean) ?? [];

    if (!raw) {
      return fallback;
    }

    try {
      const candidate = new URL(raw).origin;
      if (whitelist.includes(candidate)) {
        return candidate;
      }
      return fallback;
    } catch {
      return fallback;
    }
  }
}
