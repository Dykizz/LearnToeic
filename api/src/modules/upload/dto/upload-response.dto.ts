import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MediaType } from '../../../generated/prisma/client.js';

export class UploadResultDto {
  @ApiProperty({
    example: 'https://res.cloudinary.com/demo/image/upload/v1/sample.jpg',
  })
  url!: string;

  @ApiProperty({ example: 'learn-toeic/images/abc123' })
  publicId!: string;

  @ApiProperty({ example: 'image' })
  resourceType!: string;

  @ApiProperty({ example: 'jpg' })
  format!: string;

  @ApiProperty({ example: 204800 })
  bytes!: number;

  @ApiPropertyOptional({ example: 1280 })
  width?: number;

  @ApiPropertyOptional({ example: 720 })
  height?: number;
}

export class SignatureResultDto {
  @ApiProperty({ example: 'a1b2c3d4e5f6...' })
  signature!: string;

  @ApiProperty({ example: 1709900000 })
  timestamp!: number;

  @ApiProperty({ example: '123456789012345' })
  apiKey!: string;

  @ApiProperty({ example: 'my-cloud' })
  cloudName!: string;

  @ApiProperty({ example: 'learn-toeic/images' })
  folder!: string;

  @ApiProperty({
    description: 'Thời gian sống của signature (giây)',
    example: 3540,
  })
  ttlSeconds!: number;

  @ApiProperty({
    description: 'Unix timestamp (ms) — FE dùng để cache',
    example: 1709903540000,
  })
  expiresAt!: number;
}

export class ConfirmUploadResponseDto {
  @ApiProperty({ example: 42 })
  id: number;

  @ApiProperty({
    example: 'https://res.cloudinary.com/demo/image/upload/v1/sample.jpg',
  })
  url: string;

  @ApiProperty({ example: 'learn-toeic/images/abc123' })
  publicId: string;

  @ApiProperty({ enum: MediaType, example: MediaType.IMAGE })
  mediaType: MediaType;

  @ApiPropertyOptional({ example: 'photo.jpg' })
  originalName: string | null;

  @ApiPropertyOptional({ example: 'image/jpeg' })
  mimeType: string | null;

  @ApiPropertyOptional({ example: 204800 })
  sizeBytes: number | null;

  @ApiProperty({ example: '2026-03-08T00:00:00.000Z' })
  createdAt: Date;

  @ApiPropertyOptional({ example: 1 })
  uploaderId: number | null;

  constructor(data: any) {
    this.id = data.id;
    this.url = data.url;
    this.publicId = data.publicId;
    this.mediaType = data.mediaType;
    this.originalName = data.originalName;
    this.mimeType = data.mimeType;
    this.sizeBytes = data.sizeBytes;
    this.createdAt = data.createdAt;
    this.uploaderId = data.uploaderId;
  }
}
