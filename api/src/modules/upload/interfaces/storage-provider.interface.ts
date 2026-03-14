import {
  SignatureResultDto,
  UploadResultDto,
} from '../dto/upload-response.dto.js';

export interface IStorageProvider {
  upload(file: Express.Multer.File, folder?: string): Promise<UploadResultDto>;
  delete(publicId: string): Promise<void>;
  getPublicIdFromUrl(url: string): string | null;
  generateSignature(folder?: string): SignatureResultDto;
}
