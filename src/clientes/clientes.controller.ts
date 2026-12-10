import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';

import { ClientesService } from './clientes.service.js';
import { UpdateClienteDto } from './dto/update-cliente.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Clientes')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('clientes')
export class ClientesController {
  constructor(private readonly clientesService: ClientesService) { }

  @Get()
  @ApiOperation({ summary: 'Listar clientes' })
  findAll() {
    return this.clientesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar un cliente por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clientesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar información de un cliente' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateClienteDto,
  ) {
    return this.clientesService.update(id, dto);
  }

  @Patch(':id/activar')
  @ApiOperation({ summary: 'Activar un cliente' })
  activar(@Param('id', ParseIntPipe) id: number) {
    return this.clientesService.activar(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Desactivar o eliminar un cliente' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.clientesService.remove(id);
  }
}
