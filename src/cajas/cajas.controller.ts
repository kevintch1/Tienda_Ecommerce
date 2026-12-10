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

import { CajasService } from './cajas.service.js';
import { CreateCajaDto } from './dto/create-caja.dto.js';
import { UpdateCajaDto } from './dto/update-caja.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller('cajas')
@Roles('ADMIN')
export class CajasController {
    constructor(private readonly cajasService: CajasService) { }

    @Post()
    create(@Body() dto: CreateCajaDto) {
        return this.cajasService.create(dto);
    }

    @Get()
    findAll() {
        return this.cajasService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.cajasService.findOne(id);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateCajaDto,
    ) {
        return this.cajasService.update(id, dto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.cajasService.remove(id);
    }
}
