import { Module } from '@nestjs/common';
import { EntregasController } from './entregas.controller.js';
import { EntregasService } from './entregas.service.js';

@Module({
  controllers: [EntregasController],
  providers: [EntregasService]
})
export class EntregasModule { }
