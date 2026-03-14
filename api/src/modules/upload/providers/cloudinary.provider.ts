import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  v2 as cloudinary,
  UploadApiResponse,
  UploadApiErrorResponse,
} from 'cloudinary';
import { Readable } from 'stream';
import { IStorageProvider } from '../interfaces/storage-provider.interface.js';
import {
  SignatureResultDto,
  UploadResultDto,
} from '../dto/upload-response.dto.js';

@Injectable()
export class CloudinaryProvider implements IStorageProvider, OnModuleInit {
  private readonly logger = new Logger(CloudinaryProvider.name);
  private apiKey!: string;
  private cloudName!: string;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    this.apiKey = this.config.getOrThrow<string>('CLOUDINARY_API_KEY');
    this.cloudName = this.config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME');
    cloudinary.config({
      cloud_name: this.cloudName,
      api_key: this.apiKey,
      api_secret: this.config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    });
    this.logger.log('Cloudinary configured');
  }

  generateSignature(folder = 'uploads'): SignatureResultDto {
    const ttlSeconds = this.config.get<number>(
      'UPLOAD_SIGNATURE_TTL_SECONDS',
      1800,
    );
    const timestamp = Math.round(Date.now() / 1000);
    const expiresAt = timestamp + ttlSeconds;
    const params = { timestamp, folder };
    const signature = cloudinary.utils.api_sign_request(
      params,
      this.config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
    );
    return {
      signature,
      timestamp,
      apiKey: this.apiKey,
      cloudName: this.cloudName,
      folder,
      ttlSeconds,
      expiresAt: expiresAt * 1000,
    };
  }

  upload(
    file: Express.Multer.File,
    folder = 'uploads',
  ): Promise<UploadResultDto> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'auto' },
        (
          error: UploadApiErrorResponse | undefined,
          result: UploadApiResponse | undefined,
        ) => {
          if (error || !result) {
            return reject(
              error ?? new Error('Cloudinary returned empty result'),
            );
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            resourceType: result.resource_type,
            format: result.format,
            bytes: result.bytes,
            width: result.width,
            height: result.height,
          });
        },
      );

      Readable.from(file.buffer).pipe(uploadStream);
    });
  }

  async delete(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId);
  }

  getPublicIdFromUrl(url: string): string | null {
    try {
      const { pathname } = new URL(url);
      const match = pathname.match(/\/[^/]+\/[^/]+\/upload\/(?:v\d+\/)?(.+)$/);
      if (!match) return null;
      return match[1].replace(/\.[^./]+$/, '');
    } catch {
      return null;
    }
  }
}
