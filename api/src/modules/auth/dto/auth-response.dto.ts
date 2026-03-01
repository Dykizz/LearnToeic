import { ApiProperty } from '@nestjs/swagger';
import { JWTPayload } from './jwt-payload.dto.js';

export class UserAuthResponseDto extends JWTPayload {
  @ApiProperty({
    example: 'https://example.com/avatar.jpg',
    description: 'URL của ảnh đại diện người dùng',
  })
  avatarUrl!: string;
}

export class AuthResponseDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'JWT Access Token dùng để truy cập các tài nguyên bảo mật',
  })
  accessToken!: string;

  @ApiProperty({
    description:
      'Thông tin cơ bản của người dùng trích xuất từ JWT hoặc Database',
    type: UserAuthResponseDto,
  })
  user!: JWTPayload;
}
