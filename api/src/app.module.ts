import { Module } from '@nestjs/common';

import { AuthModule } from './modules/auth/auth.module.js';
import { PrismaService } from './modules/prisma/prisma.service.js';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './modules/prisma/prisma.module.js';
import { VocabulariesModule } from './modules/vocabularies/vocabularies.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    PrismaModule,
    VocabulariesModule,
  ],

  providers: [PrismaService],
})
export class AppModule {}
