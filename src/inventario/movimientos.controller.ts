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

@Roles('ADMIN')
@Controller('movimientos')
export class MovimientosController {
    constructor(
        private readonly movimientosService: MovimientosService,
    ) { }

    @Post()
    create(
        @Body() createMovimientoDto: CreateMovimientoDto,
        @Req() request: AuthenticatedRequest,
    ) {
        //Lo extraemos de la sesión JWT validada.
        const usuarioId = request.user.usuarioId;

        return this.movimientosService.create(
            createMovimientoDto,
            usuarioId,
        );
    }

    @Get()
    findAll() {
        return this.movimientosService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.movimientosService.findOne(id);
    }
}
