import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    ParseIntPipe,
    Req,
} from '@nestjs/common';
import type { Request } from 'express';
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from '@nestjs/swagger';

import { MovimientosService } from './movimientos.service.js';
import { CreateMovimientoDto } from './dto/create-movimiento.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest extends Request {
    user: {
        usuarioId: number;
        email: string;
        rol: string;
    };
}

@ApiTags('Movimientos de inventario')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('movimientos')
export class MovimientosController {
    constructor(
        private readonly movimientosService: MovimientosService,
    ) { }

    @Post()
    @ApiOperation({ summary: 'Registrar un movimiento de inventario' })
    create(
        @Body() createMovimientoDto: CreateMovimientoDto,
        @Req() request: AuthenticatedRequest,
    ) {
        // Lo extraemos de la sesión JWT validada.
        const usuarioId = request.user.usuarioId;

        return this.movimientosService.create(
            createMovimientoDto,
            usuarioId,
        );
    }

    @Get()
    @ApiOperation({ summary: 'Listar movimientos de inventario' })
    findAll() {
        return this.movimientosService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Consultar un movimiento por ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.movimientosService.findOne(id);
    }
}
