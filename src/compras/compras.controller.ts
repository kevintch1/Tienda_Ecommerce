
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
  Req,
  Patch,
} from '@nestjs/common';
import type { Request } from 'express';

import { ComprasService } from './compras.service.js';
import { CreateCompraDto } from './dto/create-compra.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest extends Request {
  user: {
    usuarioId: number;
    email: string;
    rol: string;
  };
}

@Roles('ADMIN')
@Controller('compras')
export class ComprasController {
  constructor(
    private readonly comprasService: ComprasService,
  ) { }

  @Post()
  create(
    @Body() createCompraDto: CreateCompraDto,
    @Req() request: AuthenticatedRequest,
  ) {
    const usuarioId = request.user.usuarioId;

    return this.comprasService.create(
      createCompraDto,
      usuarioId,
    );
  }

  @Get()
  findAll() {
    return this.comprasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.comprasService.findOne(id);
  }

  @Patch(':id/confirmar')
  confirmar(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.comprasService.confirmar(
      id,
      request.user.usuarioId,
    );
  }

  @Patch(':id/cancelar')
  cancelar(@Param('id', ParseIntPipe) id: number) {
    return this.comprasService.cancelar(id);
  }
}
