import {
    Controller,
    Get,
    Post,
    Patch,
    Body,
    Param,
    ParseIntPipe,
    Req,
} from '@nestjs/common';
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from '@nestjs/swagger';

import { AperturasCajaService } from './aperturas-caja.service.js';
import { CreateAperturaCajaDto } from '../dto/create-apertura-caja.dto.js';
import { CerrarAperturaCajaDto } from '../dto/cerrar-apertura-caja.dto.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest {
    user: {
        usuarioId: number;
        email: string;
        rol: string;
    };
}

@ApiTags('Aperturas de caja')
@ApiBearerAuth()
@Controller('aperturas-caja')
@Roles('ADMIN')
export class AperturasCajaController {
    constructor(
        private readonly aperturasCajaService: AperturasCajaService,
    ) { }

    @Post()
    @ApiOperation({ summary: 'Abrir una sesión de caja' })
    create(
        @Body() dto: CreateAperturaCajaDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.aperturasCajaService.create(
            dto,
            req.user.usuarioId,
        );
    }

    @Get()
    @ApiOperation({ summary: 'Listar aperturas de caja' })
    findAll() {
        return this.aperturasCajaService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Consultar una apertura por ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.aperturasCajaService.findOne(id);
    }

    @Patch(':id/cerrar')
    @ApiOperation({ summary: 'Cerrar una sesión de caja' })
    cerrar(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: CerrarAperturaCajaDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.aperturasCajaService.cerrar(
            id,
            dto,
            req.user.usuarioId,
        );
    }
}
