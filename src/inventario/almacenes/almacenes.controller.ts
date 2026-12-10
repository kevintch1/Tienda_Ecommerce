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
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from '@nestjs/swagger';

import { AlmacenesService } from './almacenes.service.js';
import { CreateAlmacenDto } from './dto/create-almacen.dto.js';
import { UpdateAlmacenDto } from './dto/update-almacen.dto.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';

@ApiTags('Almacenes')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('almacenes')
export class AlmacenesController {
    constructor(private readonly almacenesService: AlmacenesService) { }

    @Post()
    @ApiOperation({ summary: 'Registrar un almacén' })
    create(@Body() createAlmacenDto: CreateAlmacenDto) {
        return this.almacenesService.create(createAlmacenDto);
    }

    @Get()
    @ApiOperation({ summary: 'Listar almacenes' })
    findAll() {
        return this.almacenesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Consultar un almacén por ID' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.almacenesService.findOne(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Actualizar un almacén' })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateAlmacenDto: UpdateAlmacenDto,
    ) {
        return this.almacenesService.update(id, updateAlmacenDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Eliminar un almacén' })
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.almacenesService.remove(id);
    }
}
