import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Patch,
} from '@nestjs/common';
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from '@nestjs/swagger';

import { PagosService } from './pagos.service.js';
import { ActualizarPagoDto } from './dto/actualizar-pago.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Pagos')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('pagos')
export class PagosController {
    constructor(private readonly pagosService: PagosService) { }

    @Get()
    @ApiOperation({ summary: 'Listar pagos' })
    findAll() {
        return this.pagosService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Consultar un pago por ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.pagosService.findOne(id);
    }

    @Patch(':id/confirmar')
    @ApiOperation({ summary: 'Confirmar un pago' })
    confirmar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ActualizarPagoDto,
    ) {
        return this.pagosService.confirmar(id, dto);
    }

    @Patch(':id/rechazar')
    @ApiOperation({ summary: 'Rechazar un pago' })
    rechazar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ActualizarPagoDto,
    ) {
        return this.pagosService.rechazar(id, dto);
    }
}
