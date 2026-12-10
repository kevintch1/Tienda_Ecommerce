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
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from '@nestjs/swagger';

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

@ApiTags('Devoluciones')
@ApiBearerAuth()
@Controller('devoluciones')
@Roles('ADMIN')
export class DevolucionesController {
    constructor(
        private readonly devolucionesService: DevolucionesService,
    ) { }

    @Post()
    @ApiOperation({ summary: 'Registrar una devolución' })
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
    @ApiOperation({ summary: 'Listar devoluciones' })
    findAll() {
        return this.devolucionesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Consultar una devolución por ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.devolucionesService.findOne(id);
    }

    @Patch(':id/aprobar')
    @ApiOperation({ summary: 'Aprobar una devolución' })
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
    @ApiOperation({ summary: 'Rechazar una devolución' })
    rechazar(@Param('id', ParseIntPipe) id: number) {
        return this.devolucionesService.rechazar(id);
    }
}
