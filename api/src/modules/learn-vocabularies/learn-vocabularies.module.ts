import { Module } from '@nestjs/common';
import { LearnVocabulariesService } from './learn-vocabularies.service.js';
import { LearnVocabulariesController } from './learn-vocabularies.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  providers: [LearnVocabulariesService],
  controllers: [LearnVocabulariesController],
})
export class LearnVocabulariesModule {}
