import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import * as ms from 'ms';

@Injectable()
export class SetRefreshTokenInterceptor implements NestInterceptor {
  constructor(private readonly configService: ConfigService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse();

    return next.handle().pipe(
      tap((data) => {
        const refreshToken = data?.refreshToken;
        if (refreshToken) {
          const refreshTokenExpiration = this.configService.get<string>(
            'JWT_REFRESH_TOKEN_EXPIRATION',
          );
          const expirationTime = ms(refreshTokenExpiration as any);
          response.cookie('refreshToken', data.refreshToken, {
            httpOnly: true,
            secure: this.configService.get<string>('NODE_ENV') === 'production',
            sameSite: 'strict',
            path: '/api/v1/auth',
            maxAge: expirationTime,
          });

          if (data.refreshToken) {
            delete data.refreshToken;
          }
        } else {
          response.clearCookie('refreshToken');
          console.log('Không có refreshToken trong dữ liệu trả về');
        }
      }),
    );
  }
}
