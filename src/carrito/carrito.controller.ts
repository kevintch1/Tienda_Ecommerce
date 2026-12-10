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

import { CarritoService } from './carrito.service.js';
import { AgregarProductoDto } from './dto/agregar-producto.dto.js';
import { ActualizarCantidadDto } from './dto/actualizar-cantidad.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest {
    user: {
        usuarioId: number;
        email: string;
        rol: string;
    };
}

@ApiTags('Carrito')
@ApiBearerAuth()
@Roles('CLIENTE')
@Controller('carrito')
export class CarritoController {
    constructor(private readonly carritoService: CarritoService) { }

    @Get()
    @ApiOperation({ summary: 'Consultar el carrito del cliente autenticado' })
    findOne(@Req() req: AuthenticatedRequest) {
        return this.carritoService.findOne(req.user.usuarioId);
    }

    @Post('productos')
    @ApiOperation({ summary: 'Agregar un producto al carrito' })
    agregarProducto(
        @Req() req: AuthenticatedRequest,
        @Body() dto: AgregarProductoDto,
    ) {
        return this.carritoService.agregarProducto(
            req.user.usuarioId,
            dto,
        );
    }

    @Patch('productos/:id')
    @ApiOperation({ summary: 'Actualizar cantidad de un producto del carrito' })
    actualizarCantidad(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
        @Body() dto: ActualizarCantidadDto,
    ) {
        return this.carritoService.actualizarCantidad(
            req.user.usuarioId,
            id,
            dto,
        );
    }

    @Delete('productos/:id')
    @ApiOperation({ summary: 'Eliminar un producto del carrito' })
    eliminarProducto(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.carritoService.eliminarProducto(
            req.user.usuarioId,
            id,
        );
    }

    @Delete()
    @ApiOperation({ summary: 'Vaciar el carrito' })
    vaciarCarrito(@Req() req: AuthenticatedRequest) {
        return this.carritoService.vaciarCarrito(req.user.usuarioId);
    }
}
