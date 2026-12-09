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

@Controller('aperturas-caja')
@Roles('ADMIN')
export class AperturasCajaController {
    constructor(
        private readonly aperturasCajaService: AperturasCajaService,
    ) { }

    @Post()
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
    findAll() {
        return this.aperturasCajaService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.aperturasCajaService.findOne(id);
    }

    @Patch(':id/cerrar')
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
