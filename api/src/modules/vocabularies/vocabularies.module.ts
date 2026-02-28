import { Module } from '@nestjs/common';
import { VocabulariesService } from './vocabularies.service.js';
import { VocabulariesController } from './vocabularies.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  providers: [VocabulariesService],
  controllers: [VocabulariesController],
})
export class VocabulariesModule {}
