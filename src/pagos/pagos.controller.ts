import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Patch,
} from '@nestjs/common';
import { PagosService } from './pagos.service.js';
import { ActualizarPagoDto } from './dto/actualizar-pago.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Roles('ADMIN')
@Controller('pagos')
export class PagosController {
    constructor(private readonly pagosService: PagosService) { }

    @Get()
    findAll() {
        return this.pagosService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.pagosService.findOne(id);
    }

    @Patch(':id/confirmar')
    confirmar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ActualizarPagoDto,
    ) {
        return this.pagosService.confirmar(id, dto);
    }

    @Patch(':id/rechazar')
    rechazar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ActualizarPagoDto,
    ) {
        return this.pagosService.rechazar(id, dto);
    }
}
