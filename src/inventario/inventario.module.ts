
import { Module } from '@nestjs/common';

import { InventarioService } from './inventario.service.js';
import { InventarioController } from './inventario.controller.js';

import { AlmacenesService } from './almacenes/almacenes.service.js';
import { AlmacenesController } from './almacenes/almacenes.controller.js';

import { MovimientosService } from './movimientos.service.js';
import { MovimientosController } from './movimientos.controller.js';

@Module({
  controllers: [
    InventarioController,
    AlmacenesController,
    MovimientosController,
  ],
  providers: [
    InventarioService,
    AlmacenesService,
    MovimientosService,
  ],
})
export class InventarioModule { }
