import {
  Body,
  Controller,
  Delete,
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

import { DireccionesService } from './direcciones.service.js';
import { CreateDireccionDto } from './dto/create-direccion.dto.js';
import { UpdateDireccionDto } from './dto/update-direccion.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest {
  user: {
    usuarioId: number;
    email: string;
    rol: string;
  };
}

@ApiTags('Direcciones')
@ApiBearerAuth()
@Roles('CLIENTE')
@Controller('direcciones')
export class DireccionesController {
  constructor(
    private readonly direccionesService: DireccionesService,
  ) { }

  @Post()
  @ApiOperation({ summary: 'Registrar una dirección' })
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateDireccionDto,
  ) {
    return this.direccionesService.create(
      req.user.usuarioId,
      dto,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Listar direcciones del cliente' })
  findAll(@Req() req: AuthenticatedRequest) {
    return this.direccionesService.findAll(
      req.user.usuarioId,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar una dirección por ID' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.direccionesService.findOne(
      id,
      req.user.usuarioId,
    );
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar una dirección' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateDireccionDto,
  ) {
    return this.direccionesService.update(
      id,
      req.user.usuarioId,
      dto,
    );
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar una dirección' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.direccionesService.remove(
      id,
      req.user.usuarioId,
    );
  }

  @Patch(':id/predeterminada')
  @ApiOperation({ summary: 'Marcar dirección como predeterminada' })
  marcarPredeterminada(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.direccionesService.marcarPredeterminada(
      id,
      req.user.usuarioId,
    );
  }
}
