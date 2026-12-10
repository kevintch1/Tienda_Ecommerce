import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Patch,
    Delete,
    ParseIntPipe,
} from '@nestjs/common';
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from '@nestjs/swagger';

import { CajasService } from './cajas.service.js';
import { CreateCajaDto } from './dto/create-caja.dto.js';
import { UpdateCajaDto } from './dto/update-caja.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Cajas')
@ApiBearerAuth()
@Controller('cajas')
@Roles('ADMIN')
export class CajasController {
    constructor(private readonly cajasService: CajasService) { }

    @Post()
    @ApiOperation({ summary: 'Registrar una caja' })
    create(@Body() dto: CreateCajaDto) {
        return this.cajasService.create(dto);
    }

    @Get()
    @ApiOperation({ summary: 'Listar todas las cajas' })
    findAll() {
        return this.cajasService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Consultar una caja por ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.cajasService.findOne(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Actualizar una caja' })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateCajaDto,
    ) {
        return this.cajasService.update(id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Eliminar una caja' })
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.cajasService.remove(id);
    }
}
