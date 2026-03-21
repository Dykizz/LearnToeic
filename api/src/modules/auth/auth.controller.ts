import {
  Controller,
  Get,
  Post,
  Query,
  Res,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthGuard } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { IGoogleAuth } from './interfaces/google-auth.interface.js';
import { ResponseMessage } from '../../common/decorators/response-message.decorator.js';
import { SetRefreshTokenInterceptor } from '../../common/interceptors/setRefreshToken.interceptor.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { Cookies } from '../../common/decorators/cookies.decorator.js';
import type { IJwtPayload } from './interfaces/jwt-payload.interface.js';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthResponseDto } from './dto/auth-response.dto.js';
import type { Response } from 'express';
import { setRefreshTokenCookie } from '../../common/helpers/cookie.helper.js';
import { ApiBaseResponse } from '../../common/decorators/api-base-response.decorator.js';
import { GoogleAuthGuard } from './guards/google-auth.guard.js';

@ApiTags('AUTH')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Get('google')
  @ApiOperation({ summary: 'Đăng nhập bằng Google' })
  @UseGuards(GoogleAuthGuard)
  async googleLogin() {}

  @Public()
  @Get('google/callback')
  @ApiOperation({ summary: 'Callback sau khi đăng nhập Google' })
  @UseGuards(AuthGuard('google'))
  async googleCallback(
    @CurrentUser() user: IGoogleAuth,
    @Query('state') state: string | undefined,
    @Res() res: Response,
  ) {
    const result = await this.authService.googleAuth(user);
    setRefreshTokenCookie(res, result.refreshToken, this.configService);
    const clientUrl = this.resolveClientUrlFromState(state);
    const params = new URLSearchParams({
      accessToken: result.accessToken,
      user: JSON.stringify(result.user),
    });
    res.redirect(`${clientUrl}/auth/callback?${params.toString()}`);
  }

  @Public()
  @Post('refresh')
  @ApiOperation({ summary: 'Làm mới token bằng refresh token' })
  @ApiBaseResponse(AuthResponseDto, {
    status: 201,
    description: 'Làm mới token thành công',
  })
  @UseInterceptors(SetRefreshTokenInterceptor)
  @ResponseMessage('Làm mới token thành công')
  async refreshToken(@Cookies('refreshToken') refreshToken: string) {
    return this.authService.refreshTokens(refreshToken);
  }

  @Post('logout')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Đăng xuất người dùng' })
  @ApiBaseResponse(AuthResponseDto, {
    status: 201,
    description: 'Đăng xuất thành công',
  })
  @ResponseMessage('Đăng xuất thành công')
  async logout(
    @CurrentUser() user: IJwtPayload,
    @Cookies('refreshToken') refreshToken: string,
  ) {
    this.authService.logout(user.id, refreshToken);
    return { clearRefreshToken: true };
  }

  private resolveClientUrlFromState(state?: string): string {
    const fallback =
      this.configService.get<string>('CLIENT_URL') ?? 'http://localhost:3000';
    const whitelist =
      this.configService
        .get<string>('CORS_WHITELIST')
        ?.split(',')
        .map((origin) => origin.trim())
        .filter(Boolean) ?? [];

    if (!state) {
      return fallback;
    }

    try {
      const decoded = Buffer.from(state, 'base64url').toString('utf8');
      const origin = new URL(decoded).origin;
      if (whitelist.includes(origin)) {
        return origin;
      }
      return fallback;
    } catch {
      return fallback;
    }
  }
}
