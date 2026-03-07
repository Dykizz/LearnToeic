import {
  BadRequestException,
  Controller,
  Delete,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { UploadService } from './upload.service.js';
import { UploadResult } from './interfaces/storage-provider.interface.js';
import { ResponseMessage } from '../../common/decorators/response-message.decorator.js';
import {
  ALLOWED_AUDIO_TYPES,
  ALLOWED_IMAGE_TYPES,
  MAX_AUDIO_SIZE,
  MAX_IMAGE_SIZE,
} from './config.js';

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
  @ResponseMessage('Upload ảnh thành công')
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UploadResult> {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file');
    }
    return this.uploadService.uploadFile(file, 'learn-toeic');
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
  @ResponseMessage('Upload audio thành công')
  async uploadAudio(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<UploadResult> {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn file');
    }
    return this.uploadService.uploadFile(file, 'learn-toeic/audio');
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
}
