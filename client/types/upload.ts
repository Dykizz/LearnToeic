export interface UploadResult {
  url: string;
  publicId: string;
  resourceType: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
}

export interface SignatureResult {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
  ttlSeconds: number;
  expiresAt: number; // Unix ms
}

export type MediaType = "AUDIO" | "IMAGE";

export interface CachedSignature {
  sig: SignatureResult;
}
