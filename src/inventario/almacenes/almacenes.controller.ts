
import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    ParseIntPipe,
    Delete,
} from '@nestjs/common';

import { AlmacenesService } from './almacenes.service.js';
import { CreateAlmacenDto } from './dto/create-almacen.dto.js';
import { UpdateAlmacenDto } from './dto/update-almacen.dto.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';

@Roles('ADMIN')
@Controller('almacenes')
export class AlmacenesController {
    constructor(private readonly almacenesService: AlmacenesService) { }

    @Post()
    create(@Body() createAlmacenDto: CreateAlmacenDto) {
        return this.almacenesService.create(createAlmacenDto);
    }

    @Get()
    findAll() {
        return this.almacenesService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.almacenesService.findOne(id);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateAlmacenDto: UpdateAlmacenDto,
    ) {
        return this.almacenesService.update(id, updateAlmacenDto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.almacenesService.remove(id);
    }
}
