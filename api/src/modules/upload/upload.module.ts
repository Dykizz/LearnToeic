import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller.js';
import { UploadService } from './upload.service.js';
import { CloudinaryProvider } from './providers/cloudinary.provider.js';
import { STORAGE_PROVIDER } from './storage.token.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { UploadCleanupCron } from './upload-cleanup.cron.js';

@Module({
  imports: [PrismaModule],
  controllers: [UploadController],
  providers: [
    CloudinaryProvider,
    {
      provide: STORAGE_PROVIDER,
      useExisting: CloudinaryProvider,
    },
    UploadService,
    UploadCleanupCron,
  ],
  exports: [UploadService],
})
export class UploadModule {}
