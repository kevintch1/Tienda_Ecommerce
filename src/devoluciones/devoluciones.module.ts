import { Module } from '@nestjs/common';

import { DevolucionesController } from './devoluciones.controller.js';
import { DevolucionesService } from './devoluciones.service.js';

@Module({
    controllers: [DevolucionesController],
    providers: [DevolucionesService],
})
export class DevolucionesModule { }