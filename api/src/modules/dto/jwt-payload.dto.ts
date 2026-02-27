import { ApiProperty } from '@nestjs/swagger';
import { IJwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import {
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Role } from '@prisma/client';

export class JWTPayload implements IJwtPayload {
  @ApiProperty({
    example: 1,
    description: 'User ID',
  })
  @IsNumber()
  id!: number;

  @ApiProperty({
    example: 'user@example.com',
    description: 'Email của người dùng',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'Nguyen Van A',
    description: 'Họ và tên của người dùng',
  })
  @IsString()
  fullName!: string;

  @ApiProperty({
    enum: Role,
    description: 'Vai trò của người dùng',
  })
  @IsEnum(Role)
  role!: Role;

  @ApiProperty({
    example: 1704192000,
    description: 'Thời điểm tạo token (issued at)',
  })
  @IsNumber()
  @IsOptional()
  iat?: number;

  @ApiProperty({
    example: 1704278400,
    description: 'Thời điểm hết hạn token (expiration)',
  })
  @IsNumber()
  @IsOptional()
  exp?: number;
}
