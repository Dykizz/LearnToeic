import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { UploadService } from './upload.service.js';
import { ResponseMessage } from '../../common/decorators/response-message.decorator.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import {
  ALLOWED_AUDIO_TYPES,
  ALLOWED_IMAGE_TYPES,
  MAX_AUDIO_SIZE,
  MAX_IMAGE_SIZE,
} from './config.js';
import { MediaType } from '../../generated/prisma/client.js';
import { ConfirmUploadBodyDto } from './dto/upload-request.dto.js';
import {
  ConfirmUploadResponseDto,
  SignatureResultDto,
  UploadResultDto,
} from './dto/upload-response.dto.js';
import { ApiBaseResponse } from '../../common/decorators/api-base-response.decorator.js';

@ApiTags('Upload')
@ApiBearerAuth('access-token')
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('image')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_SIZE },
      fileFilter(_req, file, cb) {
        if (!ALLOWED_IMAGE_TYPES.test(file.mimetype)) {
          return cb(
            new BadRequestException(
              'Chỉ chấp nhận file ảnh: jpeg, png, webp, gif',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  @ApiOperation({
    summary: 'Upload ảnh',
    description: 'Tối đa 5 MB. Định dạng: jpeg, png, webp, gif.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
        folder: {
          type: 'string',
          description: 'Thư mục lưu trữ (tuỳ chọn)',
          example: 'vocabularies',
        },
      },
    },
  })
  @ApiBaseResponse(UploadResultDto, {
    status: 201,
    description: 'Kết quả upload ảnh',
  })
  @ResponseMessage('Upload ảnh thành công')
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser('id') userId: number,
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file');
    }
    return await this.uploadService.uploadFile(file, MediaType.IMAGE, userId);
  }

  @Post('audio')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_AUDIO_SIZE },
      fileFilter(_req, file, cb) {
        if (!ALLOWED_AUDIO_TYPES.test(file.mimetype)) {
          return cb(
            new BadRequestException(
              'Chỉ chấp nhận file âm thanh: mp3, mp4, ogg, wav, webm, aac, m4a',
            ),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  @ApiOperation({
    summary: 'Upload audio',
    description: 'Tối đa 20 MB. Định dạng: mp3, mp4, ogg, wav, webm, aac, m4a.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @ApiBaseResponse(UploadResultDto, {
    status: 201,
    description: 'Kết quả upload ảnh',
  })
  @ResponseMessage('Upload audio thành công')
  async uploadAudio(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser('id') userId: number,
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file');
    }
    return await this.uploadService.uploadFile(file, MediaType.AUDIO, userId);
  }

  @Delete(':publicId')
  @ApiOperation({
    summary: 'Xoá file đã upload',
    description: 'publicId là chuỗi trả về lúc upload, có thể chứa dấu /.',
  })
  @ResponseMessage('Xoá file thành công')
  async deleteFile(@Param('publicId') publicId: string): Promise<void> {
    return this.uploadService.deleteFile(publicId);
  }

  @Get('signature')
  @ApiOperation({
    summary: 'Lấy chữ ký upload',
    description:
      'Trả về signature để FE upload trực tiếp lên Cloudinary (không qua BE). ' +
      'Sau khi upload xong, gọi POST /upload/confirm để lưu record.',
  })
  @ApiQuery({ name: 'folder', required: false, example: 'learn-toeic' })
  @ApiBaseResponse(SignatureResultDto, {
    description: 'Chữ ký upload',
  })
  @ResponseMessage('Lấy chữ ký thành công')
  async getSignature(@Query('folder') folder?: string) {
    return await this.uploadService.getSignature(folder);
  }

  @Post('confirm')
  @ApiOperation({
    summary: 'Xác nhận file đã upload lên Cloudinary',
    description:
      'Lưu record UploadedMedia sau khi FE upload trực tiếp thành công.',
  })
  @ResponseMessage('Xác nhận upload thành công')
  @ApiBaseResponse(ConfirmUploadResponseDto, {
    description: 'Record UploadedMedia vừa tạo',
    status: 201,
  })
  async confirmUpload(
    @Body() body: ConfirmUploadBodyDto,
    @CurrentUser('id') userId: number,
  ) {
    return await this.uploadService.confirmUpload(body, userId);
  }
}
