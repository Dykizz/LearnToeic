import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service.js';
import { UploadService } from './upload.service.js';

@Injectable()
export class UploadCleanupCron {
  private readonly logger = new Logger(UploadCleanupCron.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadService: UploadService,
  ) {}

  /** Chạy mỗi giờ, xóa các file mồ côi (tồn tại > 24h mà chưa được claim) */
  @Cron(CronExpression.EVERY_HOUR)
  async cleanOrphanedUploads() {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const orphans = await this.prisma.uploadedMedia.findMany({
      where: { createdAt: { lt: cutoff } },
      select: { id: true, publicId: true },
    });

    if (orphans.length === 0) return;

    this.logger.log(`Cleaning ${orphans.length} orphaned upload(s)...`);

    let deleted = 0;
    for (const record of orphans) {
      try {
        await this.uploadService.deleteFile(record.publicId);
        await this.prisma.uploadedMedia.delete({ where: { id: record.id } });
        deleted++;
      } catch (err) {
        this.logger.error(
          `Failed to delete upload id=${record.id} publicId=${record.publicId}`,
          err,
        );
      }
    }

    this.logger.log(`Cleaned ${deleted}/${orphans.length} orphaned upload(s)`);
  }
}
