import { Inject, Injectable } from '@nestjs/common';
import type { IStorageProvider } from './interfaces/storage-provider.interface.js';
import { STORAGE_PROVIDER } from './storage.token.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { MediaType } from '../../generated/prisma/client.js';
import { ConfirmUploadBodyDto } from './dto/upload-request.dto.js';
import {
  ConfirmUploadResponseDto,
  SignatureResultDto,
  UploadResultDto,
} from './dto/upload-response.dto.js';

@Injectable()
export class UploadService {
  constructor(
    @Inject(STORAGE_PROVIDER)
    private readonly storage: IStorageProvider,
    private readonly prisma: PrismaService,
  ) {}

  getSignature(folder?: string): SignatureResultDto {
    return this.storage.generateSignature(folder);
  }

  async confirmUpload(dto: ConfirmUploadBodyDto, uploaderId?: number) {
    const result = await this.prisma.uploadedMedia.create({
      data: {
        uploaderId: uploaderId ?? null,
        mediaType: dto.mediaType,
        url: dto.url,
        publicId: dto.publicId,
        originalName: dto.originalName ?? null,
        mimeType: dto.mimeType ?? null,
        sizeBytes: dto.sizeBytes ?? null,
      },
    });

    return new ConfirmUploadResponseDto(result);
  }

  async uploadFile(
    file: Express.Multer.File,
    mediaType: MediaType,
    uploaderId?: number,
    folder?: string,
  ): Promise<UploadResultDto> {
    const result = await this.storage.upload(file, folder);

    await this.prisma.uploadedMedia.create({
      data: {
        uploaderId: uploaderId ?? null,
        mediaType,
        url: result.url,
        publicId: result.publicId,
        originalName: file.originalname,
        mimeType: file.mimetype,
        sizeBytes: file.size,
      },
    });

    return result;
  }

  deleteFile(publicId: string): Promise<void> {
    return this.storage.delete(publicId);
  }

  getPublicIdFromUrl(url: string): string | null {
    return this.storage.getPublicIdFromUrl(url);
  }
}
