import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { MediaType } from '../../../generated/prisma/client.js';

export class ConfirmUploadBodyDto {
  @ApiProperty({ example: 'https://res.cloudinary.com/...' })
  @IsString()
  url!: string;

  @ApiProperty({ example: 'learn-toeic/abc123' })
  @IsString()
  publicId!: string;

  @ApiProperty({ enum: MediaType })
  @IsEnum(MediaType)
  mediaType!: MediaType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  originalName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  mimeType?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  sizeBytes?: number;
}
