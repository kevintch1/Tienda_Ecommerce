import { Module } from '@nestjs/common';
import { CajasController } from './cajas.controller.js';
import { CajasService } from './cajas.service.js';
import { AperturasCajaController } from './aperturas-caja/aperturas-caja.controller.js';
import { AperturasCajaService } from './aperturas-caja/aperturas-caja.service.js';

@Module({
  controllers: [CajasController, AperturasCajaController],
  providers: [CajasService, AperturasCajaService]
})
export class CajasModule {}
