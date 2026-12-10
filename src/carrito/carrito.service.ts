import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { AgregarProductoDto } from './dto/agregar-producto.dto.js';
import { ActualizarCantidadDto } from './dto/actualizar-cantidad.dto.js';

@Injectable()
export class CarritoService {
    constructor(private readonly prisma: PrismaService) { }

    private async verificarCliente(usuarioId: number) {
        const cliente = await this.prisma.usuario.findFirst({
            where: {
                id: usuarioId,
                activo: true,
                rol: {
                    nombre: 'CLIENTE',
                },
            },
        });

        if (!cliente) {
            throw new NotFoundException('Cliente no encontrado o inactivo');
        }
    }

    private async obtenerOCrearCarrito(usuarioId: number) {
        return this.prisma.carrito.upsert({
            where: { usuarioId },
            update: {},
            create: { usuarioId },
        });
    }

    async findOne(usuarioId: number) {
        await this.verificarCliente(usuarioId);

        const carrito = await this.prisma.carrito.findUnique({
            where: { usuarioId },
            include: {
                detalles: {
                    include: {
                        producto: {
                            select: {
                                id: true,
                                sku: true,
                                nombre: true,
                                precioVenta: true,
                                activo: true,
                            },
                        },
                    },
                },
            },
        });

        if (!carrito) {
            return {
                mensaje: 'El carrito está vacío',
                detalles: [],
                total: 0,
            };
        }

        const detalles = carrito.detalles.map((detalle) => ({
            ...detalle,
            subtotal: Number(detalle.producto.precioVenta) * detalle.cantidad,
        }));

        const total = detalles.reduce(
            (acumulado, detalle) => acumulado + detalle.subtotal,
            0,
        );

        return {
            id: carrito.id,
            usuarioId: carrito.usuarioId,
            detalles,
            total: Number(total.toFixed(2)),
        };
    }

    async agregarProducto(usuarioId: number, dto: AgregarProductoDto) {
        await this.verificarCliente(usuarioId);

        const producto = await this.prisma.producto.findFirst({
            where: {
                id: dto.productoId,
                activo: true,
            },
        });

        if (!producto) {
            throw new NotFoundException('Producto no encontrado o inactivo');
        }

        const carrito = await this.obtenerOCrearCarrito(usuarioId);

        return this.prisma.$transaction(async (tx) => {
            const inventarios = await tx.inventario.findMany({
                where: {
                    productoId: dto.productoId,
                    almacen: {
                        activo: true,
                    },
                },
            });

            const stockDisponible = inventarios.reduce(
                (total, inventario) =>
                    total + inventario.stockFisico - inventario.stockReservado,
                0,
            );

            const detalleExistente = await tx.detalleCarrito.findUnique({
                where: {
                    carritoId_productoId: {
                        carritoId: carrito.id,
                        productoId: dto.productoId,
                    },
                },
            });

            const nuevaCantidad =
                (detalleExistente?.cantidad ?? 0) + dto.cantidad;

            if (nuevaCantidad > stockDisponible) {
                throw new BadRequestException(
                    `Stock insuficiente. Disponible: ${stockDisponible}`,
                );
            }

            return tx.detalleCarrito.upsert({
                where: {
                    carritoId_productoId: {
                        carritoId: carrito.id,
                        productoId: dto.productoId,
                    },
                },
                update: {
                    cantidad: nuevaCantidad,
                },
                create: {
                    carritoId: carrito.id,
                    productoId: dto.productoId,
                    cantidad: dto.cantidad,
                },
                include: {
                    producto: true,
                },
            });
        });
    }

    async actualizarCantidad(
        usuarioId: number,
        detalleId: number,
        dto: ActualizarCantidadDto,
    ) {
        await this.verificarCliente(usuarioId);

        const detalle = await this.prisma.detalleCarrito.findFirst({
            where: {
                id: detalleId,
                carrito: {
                    usuarioId,
                },
            },
            include: {
                producto: true,
            },
        });

        if (!detalle) {
            throw new NotFoundException('Producto no encontrado en el carrito');
        }

        if (!detalle.producto.activo) {
            throw new BadRequestException('El producto está inactivo');
        }

        const inventarios = await this.prisma.inventario.findMany({
            where: {
                productoId: detalle.productoId,
                almacen: {
                    activo: true,
                },
            },
        });

        const stockDisponible = inventarios.reduce(
            (total, inventario) =>
                total + inventario.stockFisico - inventario.stockReservado,
            0,
        );

        if (dto.cantidad > stockDisponible) {
            throw new BadRequestException(
                `Stock insuficiente. Disponible: ${stockDisponible}`,
            );
        }

        return this.prisma.detalleCarrito.update({
            where: { id: detalleId },
            data: {
                cantidad: dto.cantidad,
            },
            include: {
                producto: true,
            },
        });
    }

    async eliminarProducto(usuarioId: number, detalleId: number) {
        await this.verificarCliente(usuarioId);

        const detalle = await this.prisma.detalleCarrito.findFirst({
            where: {
                id: detalleId,
                carrito: {
                    usuarioId,
                },
            },
        });

        if (!detalle) {
            throw new NotFoundException('Producto no encontrado en el carrito');
        }

        await this.prisma.detalleCarrito.delete({
            where: { id: detalleId },
        });

        return {
            mensaje: 'Producto eliminado del carrito correctamente',
        };
    }

    async vaciarCarrito(usuarioId: number) {
        await this.verificarCliente(usuarioId);

        const carrito = await this.prisma.carrito.findUnique({
            where: { usuarioId },
        });

        if (!carrito) {
            return {
                mensaje: 'El carrito ya está vacío',
            };
        }

        await this.prisma.detalleCarrito.deleteMany({
            where: {
                carritoId: carrito.id,
            },
        });

        return {
            mensaje: 'Carrito vaciado correctamente',
        };
    }
}
