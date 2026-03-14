import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { AuthModule } from './modules/auth/auth.module.js';
import { PrismaService } from './modules/prisma/prisma.service.js';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './modules/prisma/prisma.module.js';
import { VocabulariesModule } from './modules/vocabularies/vocabularies.module.js';
import { LearnVocabulariesModule } from './modules/learn-vocabularies/learn-vocabularies.module.js';
import { UploadModule } from './modules/upload/upload.module.js';
import { TestsModule } from './modules/tests/tests.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    PrismaModule,
    VocabulariesModule,
    LearnVocabulariesModule,
    UploadModule,
    TestsModule,
  ],

  providers: [PrismaService],
})
export class AppModule {}
