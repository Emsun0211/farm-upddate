import { Module } from '@nestjs/common';
import { FarmService } from './farm.service';
import { FarmController } from './farm.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  controllers: [FarmController],
  providers: [FarmService, PrismaService],
  exports: [FarmService],
})
export class FarmModule {}
