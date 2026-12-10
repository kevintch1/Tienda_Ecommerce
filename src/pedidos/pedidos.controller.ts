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

import { PedidosService } from './pedidos.service.js';
import { CrearPedidoDto } from './dto/crear-pedido.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest {
  user: {
    usuarioId: number;
    email: string;
    rol: string;
  };
}

@Roles('CLIENTE')
@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) { }

  @Post()
  crear(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CrearPedidoDto,
  ) {
    return this.pedidosService.crear(
      req.user.usuarioId,
      dto,
    );
  }

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.pedidosService.findAll(req.user.usuarioId);
  }

  @Get(':id')
  findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.pedidosService.findOne(
      req.user.usuarioId,
      id,
    );
  }

  @Patch(':id/cancelar')
  cancelar(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.pedidosService.cancelar(
      req.user.usuarioId,
      id,
    );
  }
}
