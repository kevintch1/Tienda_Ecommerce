import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';

import { CargosService } from './cargos.service.js';
import { CreateCargoDto } from './dto/create-cargo.dto.js';
import { UpdateCargoDto } from './dto/update-cargo.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Cargos')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('cargos')
export class CargosController {
  constructor(private readonly cargosService: CargosService) { }

  @Post()
  @ApiOperation({ summary: 'Registrar un cargo' })
  create(@Body() createCargoDto: CreateCargoDto) {
    return this.cargosService.create(createCargoDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar cargos' })
  findAll() {
    return this.cargosService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar un cargo por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.cargosService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un cargo' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCargoDto: UpdateCargoDto,
  ) {
    return this.cargosService.update(id, updateCargoDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un cargo' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.cargosService.remove(id);
  }
}
