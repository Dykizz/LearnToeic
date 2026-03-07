import { Inject, Injectable } from '@nestjs/common';
import type {
  IStorageProvider,
  UploadResult,
} from './interfaces/storage-provider.interface.js';
import { STORAGE_PROVIDER } from './storage.token.js';

@Injectable()
export class UploadService {
  constructor(
    @Inject(STORAGE_PROVIDER)
    private readonly storage: IStorageProvider,
  ) {}

  uploadFile(
    file: Express.Multer.File,
    folder?: string,
  ): Promise<UploadResult> {
    return this.storage.upload(file, folder);
  }

  deleteFile(publicId: string): Promise<void> {
    return this.storage.delete(publicId);
  }

  getPublicIdFromUrl(url: string): string | null {
    return this.storage.getPublicIdFromUrl(url);
  }
}
