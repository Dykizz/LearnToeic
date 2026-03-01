import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import {
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} from '../helpers/cookie.helper.js';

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
          setRefreshTokenCookie(response, refreshToken, this.configService);
          delete data.refreshToken;
        } else if (data?.clearRefreshToken) {
          clearRefreshTokenCookie(response);
        }
      }),
    );
  }
}
