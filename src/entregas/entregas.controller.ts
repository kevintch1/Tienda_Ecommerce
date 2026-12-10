import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Req,
} from '@nestjs/common';
import type { Request } from 'express';

import { EntregasService } from './entregas.service.js';
import { ActualizarEntregaDto } from './dto/actualizar-entrega.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest extends Request {
    user: {
        usuarioId: number;
        email: string;
        rol: string;
    };
}

@Roles('ADMIN')
@Controller('entregas')
export class EntregasController {
    constructor(private readonly entregasService: EntregasService) { }

    @Get()
    findAll() {
        return this.entregasService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.entregasService.findOne(id);
    }

    @Patch(':id')
    actualizar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ActualizarEntregaDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.entregasService.actualizar(
            id,
            dto,
            req.user.usuarioId,
        );
    }
}
