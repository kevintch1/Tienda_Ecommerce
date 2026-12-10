
import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Req,
} from '@nestjs/common';

import { DevolucionesService } from './devoluciones.service.js';
import { CreateDevolucionDto } from './dto/create-devolucion.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest {
    user: {
        usuarioId: number;
        email: string;
        rol: string;
    };
}

@Controller('devoluciones')
@Roles('ADMIN')
export class DevolucionesController {
    constructor(
        private readonly devolucionesService: DevolucionesService,
    ) { }

    @Post()
    create(
        @Body() dto: CreateDevolucionDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.devolucionesService.create(
            dto,
            req.user.usuarioId,
        );
    }

    @Get()
    findAll() {
        return this.devolucionesService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.devolucionesService.findOne(id);
    }

    @Patch(':id/aprobar')
    aprobar(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.devolucionesService.aprobar(
            id,
            req.user.usuarioId,
        );
    }

    @Patch(':id/rechazar')
    rechazar(@Param('id', ParseIntPipe) id: number) {
        return this.devolucionesService.rechazar(id);
    }
}
