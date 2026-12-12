import { Module } from '@nestjs/common';
import { CodesService } from './codes.service.js';
import { CodesController } from './codes.controller.js';

@Module({
  controllers: [CodesController],
  providers: [CodesService],
})
export class CodesModule {}
