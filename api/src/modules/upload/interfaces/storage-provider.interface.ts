export interface UploadResult {
  url: string;
  publicId: string;
  resourceType: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
}

export interface IStorageProvider {
  /**
   * Upload a file and return its metadata.
   * @param file  Multer file object
   * @param folder  Optional destination folder / prefix on the cloud
   */
  upload(file: Express.Multer.File, folder?: string): Promise<UploadResult>;

  /**
   * Delete a previously uploaded file by its publicId.
   */
  delete(publicId: string): Promise<void>;

  /**
   * Extract the publicId from a full cloud URL.
   * Returns null if the URL is not recognised.
   */
  getPublicIdFromUrl(url: string): string | null;
}
