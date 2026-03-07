import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller.js';
import { UploadService } from './upload.service.js';
import { CloudinaryProvider } from './providers/cloudinary.provider.js';
import { STORAGE_PROVIDER } from './storage.token.js';

/**
 * To migrate to a different cloud provider:
 *  1. Create a new class implementing IStorageProvider (e.g. S3Provider)
 *  2. Replace CloudinaryProvider below with the new class
 *  3. No other file needs to change
 */
@Module({
  controllers: [UploadController],
  providers: [
    CloudinaryProvider,
    {
      provide: STORAGE_PROVIDER,
      useExisting: CloudinaryProvider,
    },
    UploadService,
  ],
  exports: [UploadService],
})
export class UploadModule {}
