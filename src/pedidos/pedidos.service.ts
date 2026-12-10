import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import {
    EstadoPago,
    EstadoPedido,
    EstadoReserva,
    TipoAlmacen,
    TipoEntrega,
} from '../../generated/prisma/client.js';

import { PrismaService } from '../prisma/prisma.service.js';
import { CrearPedidoDto } from './dto/crear-pedido.dto.js';

@Injectable()
export class PedidosService {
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

    async crear(usuarioId: number, dto: CrearPedidoDto) {
        await this.verificarCliente(usuarioId);

        if (
            dto.tipoEntrega === TipoEntrega.DELIVERY &&
            !dto.direccionId
        ) {
            throw new BadRequestException(
                'Debes seleccionar una dirección para el delivery',
            );
        }

        if (
            dto.tipoEntrega === TipoEntrega.RECOJO_EN_TIENDA &&
            dto.direccionId
        ) {
            throw new BadRequestException(
                'No debes enviar una dirección para el recojo en tienda',
            );
        }

        try {
            return await this.prisma.$transaction(
                async (tx) => {
                    const carrito = await tx.carrito.findUnique({
                        where: { usuarioId },
                        include: {
                            detalles: {
                                include: {
                                    producto: true,
                                },
                            },
                        },
                    });

                    if (!carrito || carrito.detalles.length === 0) {
                        throw new BadRequestException(
                            'No puedes crear un pedido con el carrito vacío',
                        );
                    }

                    let direccionDestino: string;
                    let referencia: string | null = null;

                    if (dto.tipoEntrega === TipoEntrega.DELIVERY) {
                        const direccion = await tx.direccion.findFirst({
                            where: {
                                id: dto.direccionId,
                                usuarioId,
                            },
                        });

                        if (!direccion) {
                            throw new NotFoundException(
                                'La dirección no existe o no te pertenece',
                            );
                        }

                        direccionDestino = (
                            `${direccion.direccion}, ${direccion.ciudad}, ` +
                            `${direccion.departamento}`
                        ).slice(0, 255);

                        referencia = direccion.referencia ?? null;
                    } else {
                        const tienda = await tx.almacen.findFirst({
                            where: {
                                activo: true,
                                tipo: TipoAlmacen.TIENDA,
                            },
                            orderBy: { id: 'asc' },
                        });

                        if (!tienda) {
                            throw new BadRequestException(
                                'No existe una tienda activa para el recojo',
                            );
                        }

                        direccionDestino = (
                            `${tienda.nombre} - ${tienda.direccion ?? 'Recojo en tienda'}`
                        ).slice(0, 255);
                    }

                    const detallesPedido = carrito.detalles.map((detalle) => {
                        if (!detalle.producto.activo) {
                            throw new BadRequestException(
                                `El producto ${detalle.producto.nombre} está inactivo`,
                            );
                        }

                        const precio = Number(
                            detalle.producto.precioVenta,
                        );

                        const subtotalCentavos =
                            Math.round(precio * 100) * detalle.cantidad;

                        return {
                            productoId: detalle.productoId,
                            cantidad: detalle.cantidad,
                            precioUnitario: precio.toFixed(2),
                            descuento: '0.00',
                            subtotal: (subtotalCentavos / 100).toFixed(2),
                            subtotalCentavos,
                        };
                    });

                    const totalCentavos = detallesPedido.reduce(
                        (total, detalle) =>
                            total + detalle.subtotalCentavos,
                        0,
                    );

                    const total = (totalCentavos / 100).toFixed(2);

                    const pedido = await tx.pedido.create({
                        data: {
                            usuarioId,
                            tipoEntrega: dto.tipoEntrega,
                            estado: EstadoPedido.PENDIENTE,
                            subtotal: total,
                            descuento: '0.00',
                            total,
                            observacion: dto.observacion,
                            detalles: {
                                create: detallesPedido.map((detalle) => ({
                                    productoId: detalle.productoId,
                                    cantidad: detalle.cantidad,
                                    precioUnitario: detalle.precioUnitario,
                                    descuento: detalle.descuento,
                                    subtotal: detalle.subtotal,
                                })),
                            },
                            entrega: {
                                create: {
                                    direccionDestino,
                                    referencia,
                                },
                            },
                            pagos: {
                                create: {
                                    metodo: dto.metodoPago,
                                    estado: EstadoPago.PENDIENTE,
                                    monto: total,
                                },
                            },
                        },
                    });

                    // Reservar el stock sin descontar el stock físico.
                    for (const detalle of detallesPedido) {
                        const inventarios = await tx.inventario.findMany({
                            where: {
                                productoId: detalle.productoId,
                                almacen: {
                                    activo: true,
                                    ...(dto.tipoEntrega ===
                                        TipoEntrega.RECOJO_EN_TIENDA
                                        ? { tipo: TipoAlmacen.TIENDA }
                                        : {}),
                                },
                            },
                            orderBy: { id: 'asc' },
                        });

                        let cantidadPendiente = detalle.cantidad;

                        for (const inventario of inventarios) {
                            const disponible = Math.max(
                                0,
                                inventario.stockFisico -
                                inventario.stockReservado,
                            );

                            if (disponible === 0) {
                                continue;
                            }

                            const cantidadReservar = Math.min(
                                disponible,
                                cantidadPendiente,
                            );

                            await tx.inventario.update({
                                where: { id: inventario.id },
                                data: {
                                    stockReservado: {
                                        increment: cantidadReservar,
                                    },
                                },
                            });

                            await tx.reservaInventario.create({
                                data: {
                                    inventarioId: inventario.id,
                                    pedidoId: pedido.id,
                                    cantidad: cantidadReservar,
                                    estado: EstadoReserva.ACTIVA,
                                    venceEn: new Date(
                                        Date.now() + 24 * 60 * 60 * 1000,
                                    ),
                                },
                            });

                            cantidadPendiente -= cantidadReservar;

                            if (cantidadPendiente === 0) {
                                break;
                            }
                        }

                        if (cantidadPendiente > 0) {
                            throw new BadRequestException(
                                `Stock insuficiente para el producto ${detalle.productoId}. Faltan ${cantidadPendiente} unidades`,
                            );
                        }
                    }

                    // El carrito se vacía solo si todo salió correctamente.
                    await tx.detalleCarrito.deleteMany({
                        where: {
                            carritoId: carrito.id,
                        },
                    });

                    return tx.pedido.findUnique({
                        where: { id: pedido.id },
                        include: {
                            detalles: {
                                include: {
                                    producto: true,
                                },
                            },
                            entrega: true,
                            pagos: true,
                            reservas: true,
                        },
                    });
                },
                {
                    isolationLevel: 'Serializable',
                },
            );
        } catch (error) {
            if (
                error &&
                typeof error === 'object' &&
                'code' in error &&
                error.code === 'P2034'
            ) {
                throw new ConflictException(
                    'El inventario cambió durante la operación. Intenta crear el pedido nuevamente',
                );
            }

            throw error;
        }
    }

    async findAll(usuarioId: number) {
        await this.verificarCliente(usuarioId);

        return this.prisma.pedido.findMany({
            where: { usuarioId },
            include: {
                detalles: {
                    include: {
                        producto: true,
                    },
                },
                entrega: true,
                pagos: true,
                reservas: true,
            },
            orderBy: {
                fecha: 'desc',
            },
        });
    }

    async findOne(usuarioId: number, pedidoId: number) {
        await this.verificarCliente(usuarioId);

        const pedido = await this.prisma.pedido.findFirst({
            where: {
                id: pedidoId,
                usuarioId,
            },
            include: {
                detalles: {
                    include: {
                        producto: true,
                    },
                },
                entrega: true,
                pagos: true,
                reservas: true,
            },
        });

        if (!pedido) {
            throw new NotFoundException('Pedido no encontrado');
        }

        return pedido;
    }

    async cancelar(usuarioId: number, pedidoId: number) {
        await this.verificarCliente(usuarioId);

        try {
            return await this.prisma.$transaction(
                async (tx) => {
                    const pedido = await tx.pedido.findFirst({
                        where: {
                            id: pedidoId,
                            usuarioId,
                        },
                        include: {
                            reservas: true,
                        },
                    });

                    if (!pedido) {
                        throw new NotFoundException(
                            'Pedido no encontrado',
                        );
                    }

                    if (pedido.estado !== EstadoPedido.PENDIENTE) {
                        throw new BadRequestException(
                            'Solo puedes cancelar pedidos pendientes',
                        );
                    }

                    for (const reserva of pedido.reservas) {
                        if (reserva.estado !== EstadoReserva.ACTIVA) {
                            continue;
                        }

                        const resultado = await tx.inventario.updateMany({
                            where: {
                                id: reserva.inventarioId,
                                stockReservado: {
                                    gte: reserva.cantidad,
                                },
                            },
                            data: {
                                stockReservado: {
                                    decrement: reserva.cantidad,
                                },
                            },
                        });

                        if (resultado.count === 0) {
                            throw new ConflictException(
                                'No se pudo liberar una reserva de inventario',
                            );
                        }

                        await tx.reservaInventario.update({
                            where: { id: reserva.id },
                            data: {
                                estado: EstadoReserva.LIBERADA,
                            },
                        });
                    }

                    await tx.pago.updateMany({
                        where: {
                            pedidoId,
                            estado: EstadoPago.PENDIENTE,
                        },
                        data: {
                            estado: EstadoPago.ANULADO,
                        },
                    });

                    return tx.pedido.update({
                        where: { id: pedidoId },
                        data: {
                            estado: EstadoPedido.CANCELADO,
                            entrega: {
                                update: {
                                    estado: 'CANCELADA',
                                },
                            },
                        },
                        include: {
                            detalles: true,
                            entrega: true,
                            pagos: true,
                            reservas: true,
                        },
                    });
                },
                {
                    isolationLevel: 'Serializable',
                },
            );
        } catch (error) {
            if (
                error &&
                typeof error === 'object' &&
                'code' in error &&
                error.code === 'P2034'
            ) {
                throw new ConflictException(
                    'El inventario cambió durante la operación. Intenta nuevamente',
                );
            }

            throw error;
        }
    }
}
