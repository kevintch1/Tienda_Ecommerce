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
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
} from '@nestjs/swagger';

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

@ApiTags('Pedidos')
@ApiBearerAuth()
@Roles('CLIENTE')
@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) { }

  @Post()
  @ApiOperation({ summary: 'Crear un pedido' })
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
  @ApiOperation({ summary: 'Listar pedidos del cliente' })
  findAll(@Req() req: AuthenticatedRequest) {
    return this.pedidosService.findAll(req.user.usuarioId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar un pedido por ID' })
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
  @ApiOperation({ summary: 'Cancelar un pedido' })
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
