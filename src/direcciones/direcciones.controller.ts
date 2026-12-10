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

@Roles('CLIENTE')
@Controller('direcciones')
export class DireccionesController {
  constructor(
    private readonly direccionesService: DireccionesService,
  ) { }

  @Post()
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
  findAll(@Req() req: AuthenticatedRequest) {
    return this.direccionesService.findAll(
      req.user.usuarioId,
    );
  }

  @Get(':id')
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
