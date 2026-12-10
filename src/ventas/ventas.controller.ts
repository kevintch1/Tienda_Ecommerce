import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    ParseIntPipe,
    Req,
    Patch,
} from '@nestjs/common';

import { VentasService } from './ventas.service.js';
import { CreateVentaDto } from './dto/create-venta.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest {
    user: {
        usuarioId: number;
        email: string;
        rol: string;
    };
}

@Controller('ventas')
@Roles('ADMIN')
export class VentasController {
    constructor(private readonly ventasService: VentasService) { }

    @Post()
    create(
        @Body() dto: CreateVentaDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.ventasService.create(
            dto,
            req.user.usuarioId,
        );
    }

    @Get()
    findAll() {
        return this.ventasService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.ventasService.findOne(id);
    }

    @Patch(':id/anular')
    anular(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.ventasService.anular(
            id,
            req.user.usuarioId,
        );
    }
}
