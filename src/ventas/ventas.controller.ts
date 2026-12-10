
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
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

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

@ApiTags('Ventas')
@ApiBearerAuth()
@Controller('ventas')
@Roles('ADMIN')
export class VentasController {
    constructor(private readonly ventasService: VentasService) { }

    @Post()
    @ApiOperation({ summary: 'Registrar venta' })
    create(
        @Body() dto: CreateVentaDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.ventasService.create(dto, req.user.usuarioId);
    }

    @Get()
    @ApiOperation({ summary: 'Listar ventas' })
    findAll() {
        return this.ventasService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Obtener venta por ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.ventasService.findOne(id);
    }

    @Patch(':id/anular')
    @ApiOperation({ summary: 'Anular venta' })
    anular(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.ventasService.anular(id, req.user.usuarioId);
    }
}
