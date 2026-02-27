import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import kleur from 'kleur';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    const isDev = process.env.NODE_ENV !== 'production';

    // 1. Xử lý các lỗi NestJS chuẩn (HttpException)
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      message = (res as any).message || res;
    }
    // 2. Xử lý các lỗi cụ thể từ Prisma
    else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      const prismaError = exception as Prisma.PrismaClientKnownRequestError;

      status = HttpStatus.BAD_REQUEST; // Mặc định cho lỗi Prisma

      switch (prismaError.code) {
        case 'P2002': {
          // Lỗi trùng Unique (thường là Email)
          status = HttpStatus.CONFLICT;
          const target = (prismaError.meta?.target as string[]) || [
            'không xác định',
          ];
          message = `Dữ liệu đã tồn tại: ${target.join(', ')}`;
          break;
        }
        case 'P2025': {
          // Không tìm thấy record
          status = HttpStatus.NOT_FOUND;
          message = 'Không tìm thấy bản ghi yêu cầu';
          break;
        }
        default:
          message = `Lỗi cơ sở dữ liệu: [${prismaError.code}]`;
          break;
      }
    }
    // 3. Xử lý các lỗi Error thông thường
    else if (exception instanceof Error) {
      message = exception.message;
    }

    // Ghi Log lỗi ra Terminal để debug (Chỉ hiện ở môi trường dev)
    if (isDev) {
      this.logger.error(
        `${kleur.red().bold(`[${request.method}]`)} ${kleur.yellow(request.url)} - ${status}`,
      );
      if (!(exception instanceof HttpException)) {
        console.error(
          kleur.red(
            exception instanceof Error ? exception.stack : (exception as any),
          ),
        );
      }
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      message: Array.isArray(message) ? message.join(', ') : message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
