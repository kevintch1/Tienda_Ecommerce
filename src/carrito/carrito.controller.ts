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

@Roles('CLIENTE')
@Controller('carrito')
export class CarritoController {
    constructor(private readonly carritoService: CarritoService) { }

    @Get()
    findOne(@Req() req: AuthenticatedRequest) {
        return this.carritoService.findOne(req.user.usuarioId);
    }

    @Post('productos')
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
    vaciarCarrito(@Req() req: AuthenticatedRequest) {
        return this.carritoService.vaciarCarrito(req.user.usuarioId);
    }
}
