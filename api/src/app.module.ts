import { Module } from '@nestjs/common';

import { AuthModule } from './modules/auth/auth.module.js';
import { PrismaService } from './modules/prisma/prisma.service.js';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './modules/prisma/prisma.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    PrismaModule,
  ],

  providers: [PrismaService],
})
export class AppModule {}
