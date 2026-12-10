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
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from '@nestjs/swagger';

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

@ApiTags('Entregas')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('entregas')
export class EntregasController {
    constructor(private readonly entregasService: EntregasService) { }

    @Get()
    @ApiOperation({ summary: 'Listar entregas' })
    findAll() {
        return this.entregasService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Consultar una entrega por ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.entregasService.findOne(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Actualizar el estado de una entrega' })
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
