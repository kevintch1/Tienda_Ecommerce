import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import {
    EstadoDevolucion,
    EstadoEntrega,
    EstadoPedido,
    EstadoReserva,
    EstadoVenta,
    TipoMovimiento,
} from '../../generated/prisma/client.js';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDevolucionDto } from './dto/create-devolucion.dto.js';

@Injectable()
export class DevolucionesService {
    constructor(private readonly prisma: PrismaService) { }

    // CREAR UNA SOLICITUD DE DEVOLUCIÓN
    async create(dto: CreateDevolucionDto, usuarioId: number) {
        const tieneVenta = dto.ventaId !== undefined;
        const tienePedido = dto.pedidoId !== undefined;

        if (tieneVenta === tienePedido) {
            throw new BadRequestException(
                'Debes indicar una venta o un pedido, pero no ambos.',
            );
        }

        if (tieneVenta && dto.detalles.some(
            (detalle) =>
                !detalle.detalleVentaId ||
                detalle.detallePedidoId !== undefined,
        )) {
            throw new BadRequestException(
                'Los detalles deben corresponder a la venta indicada.',
            );
        }

        if (tienePedido && dto.detalles.some(
            (detalle) =>
                !detalle.detallePedidoId ||
                detalle.detalleVentaId !== undefined,
        )) {
            throw new BadRequestException(
                'Los detalles deben corresponder al pedido indicado.',
            );
        }

        const ids = dto.detalles.map((detalle) =>
            tieneVenta ? detalle.detalleVentaId! : detalle.detallePedidoId!,
        );

        if (new Set(ids).size !== ids.length) {
            throw new BadRequestException(
                'No puedes repetir un mismo detalle en la devolución.',
            );
        }

        try {
            return await this.prisma.$transaction(
                async (tx) => {
                    if (tieneVenta) {
                        const venta = await tx.venta.findUnique({
                            where: { id: dto.ventaId! },
                        });

                        if (!venta) {
                            throw new NotFoundException('Venta no encontrada.');
                        }

                        if (venta.estado !== EstadoVenta.COMPLETADA) {
                            throw new BadRequestException(
                                'Solo puedes devolver productos de una venta completada.',
                            );
                        }
                    }

                    if (tienePedido) {
                        const pedido = await tx.pedido.findUnique({
                            where: { id: dto.pedidoId! },
                            include: { entrega: true },
                        });

                        if (!pedido) {
                            throw new NotFoundException('Pedido no encontrado.');
                        }

                        if (
                            pedido.estado !== EstadoPedido.ENTREGADO ||
                            pedido.entrega?.estado !== EstadoEntrega.ENTREGADA
                        ) {
                            throw new BadRequestException(
                                'Solo puedes devolver productos de un pedido entregado.',
                            );
                        }
                    }

                    const detallesData = [];

                    for (const detalle of dto.detalles) {
                        let cantidadOriginal: number;
                        let productoId: number;

                        if (tieneVenta) {
                            const original = await tx.detalleVenta.findFirst({
                                where: {
                                    id: detalle.detalleVentaId!,
                                    ventaId: dto.ventaId!,
                                },
                            });

                            if (!original) {
                                throw new BadRequestException(
                                    `El detalle de venta ${detalle.detalleVentaId} no pertenece a esta venta.`,
                                );
                            }

                            cantidadOriginal = original.cantidad;
                            productoId = original.productoId;

                            const anteriores =
                                await tx.detalleDevolucion.aggregate({
                                    where: {
                                        detalleVentaId: original.id,
                                        devolucion: {
                                            is: {
                                                estado: EstadoDevolucion.APROBADA,
                                            },
                                        },
                                    },
                                    _sum: { cantidad: true },
                                });

                            const cantidadDevuelta =
                                anteriores._sum.cantidad ?? 0;

                            if (
                                cantidadDevuelta + detalle.cantidad >
                                cantidadOriginal
                            ) {
                                throw new BadRequestException(
                                    `La cantidad solicitada supera las unidades disponibles para devolver del detalle ${original.id}.`,
                                );
                            }
                        } else {
                            const original = await tx.detallePedido.findFirst({
                                where: {
                                    id: detalle.detallePedidoId!,
                                    pedidoId: dto.pedidoId!,
                                },
                            });

                            if (!original) {
                                throw new BadRequestException(
                                    `El detalle de pedido ${detalle.detallePedidoId} no pertenece a este pedido.`,
                                );
                            }

                            cantidadOriginal = original.cantidad;
                            productoId = original.productoId;

                            const anteriores =
                                await tx.detalleDevolucion.aggregate({
                                    where: {
                                        detallePedidoId: original.id,
                                        devolucion: {
                                            is: {
                                                estado: EstadoDevolucion.APROBADA,
                                            },
                                        },
                                    },
                                    _sum: { cantidad: true },
                                });

                            const cantidadDevuelta =
                                anteriores._sum.cantidad ?? 0;

                            if (
                                cantidadDevuelta + detalle.cantidad >
                                cantidadOriginal
                            ) {
                                throw new BadRequestException(
                                    `La cantidad solicitada supera las unidades disponibles para devolver del detalle ${original.id}.`,
                                );
                            }
                        }

                        if (detalle.cantidad > cantidadOriginal) {
                            throw new BadRequestException(
                                'La cantidad a devolver supera la cantidad comprada.',
                            );
                        }

                        detallesData.push({
                            detalleVentaId: detalle.detalleVentaId ?? null,
                            detallePedidoId: detalle.detallePedidoId ?? null,
                            cantidad: detalle.cantidad,
                            observacion: detalle.observacion,
                        });
                    }

                    return tx.devolucion.create({
                        data: {
                            ventaId: dto.ventaId ?? null,
                            pedidoId: dto.pedidoId ?? null,
                            usuarioId,
                            motivo: dto.motivo,
                            descripcion: dto.descripcion,
                            reintegraStock: dto.reintegraStock ?? false,
                            detalles: {
                                create: detallesData,
                            },
                        },
                        include: {
                            detalles: true,
                            venta: true,
                            pedido: true,
                        },
                    });
                },
                { isolationLevel: 'Serializable' },
            );
        } catch (error) {
            if (this.isSerializationError(error)) {
                throw new ConflictException(
                    'La operación tuvo un conflicto. Intenta nuevamente.',
                );
            }

            throw error;
        }
    }

    // LISTAR DEVOLUCIONES
    findAll() {
        return this.prisma.devolucion.findMany({
            include: {
                detalles: true,
                venta: true,
                pedido: true,
                usuario: {
                    select: {
                        id: true,
                        nombre: true,
                        email: true,
                    },
                },
            },
            orderBy: { fecha: 'desc' },
        });
    }

    // BUSCAR UNA DEVOLUCIÓN
    async findOne(id: number) {
        const devolucion = await this.prisma.devolucion.findUnique({
            where: { id },
            include: {
                detalles: {
                    include: {
                        detalleVenta: true,
                        detallePedido: true,
                    },
                },
                venta: true,
                pedido: true,
                usuario: {
                    select: {
                        id: true,
                        nombre: true,
                        email: true,
                    },
                },
            },
        });

        if (!devolucion) {
            throw new NotFoundException('Devolución no encontrada.');
        }

        return devolucion;
    }

    // APROBAR UNA DEVOLUCIÓN
    async aprobar(id: number, usuarioId: number) {
        try {
            return await this.prisma.$transaction(
                async (tx) => {
                    const devolucion = await tx.devolucion.findUnique({
                        where: { id },
                        include: {
                            detalles: {
                                include: {
                                    detalleVenta: true,
                                    detallePedido: true,
                                },
                            },
                            venta: true,
                            pedido: {
                                include: {
                                    reservas: {
                                        where: {
                                            estado: EstadoReserva.CONFIRMADA,
                                        },
                                        include: {
                                            inventario: true,
                                        },
                                        orderBy: { id: 'asc' },
                                    },
                                },
                            },
                        },
                    });

                    if (!devolucion) {
                        throw new NotFoundException(
                            'Devolución no encontrada.',
                        );
                    }

                    if (devolucion.estado !== EstadoDevolucion.PENDIENTE) {
                        throw new BadRequestException(
                            'Solo puedes aprobar devoluciones pendientes.',
                        );
                    }

                    // Verificar que el documento original siga siendo válido.
                    if (devolucion.ventaId !== null) {
                        if (
                            !devolucion.venta ||
                            devolucion.venta.estado !== EstadoVenta.COMPLETADA
                        ) {
                            throw new BadRequestException(
                                'La venta ya no está disponible para devolución.',
                            );
                        }
                    }

                    if (devolucion.pedidoId !== null) {
                        const pedido = await tx.pedido.findUnique({
                            where: { id: devolucion.pedidoId },
                            include: { entrega: true },
                        });

                        if (
                            !pedido ||
                            pedido.estado !== EstadoPedido.ENTREGADO ||
                            pedido.entrega?.estado !== EstadoEntrega.ENTREGADA
                        ) {
                            throw new BadRequestException(
                                'El pedido ya no está disponible para devolución.',
                            );
                        }
                    }

                    // Bloquear los detalles originales para evitar
                    // aprobaciones simultáneas que excedan lo comprado.
                    const idsVenta = devolucion.detalles
                        .map((detalle) => detalle.detalleVentaId)
                        .filter((id): id is number => id !== null)
                        .sort((a, b) => a - b);

                    const idsPedido = devolucion.detalles
                        .map((detalle) => detalle.detallePedidoId)
                        .filter((id): id is number => id !== null)
                        .sort((a, b) => a - b);

                    for (const detalleId of idsVenta) {
                        await tx.$queryRaw<Array<{ id: number }>>`
                            SELECT "id"
                            FROM "DetalleVenta"
                            WHERE "id" = ${detalleId}
                            FOR UPDATE
                        `;
                    }

                    for (const detalleId of idsPedido) {
                        await tx.$queryRaw<Array<{ id: number }>>`
                            SELECT "id"
                            FROM "DetallePedido"
                            WHERE "id" = ${detalleId}
                            FOR UPDATE
                        `;
                    }

                    // Volver a comprobar las cantidades después del bloqueo.
                    for (const detalle of devolucion.detalles) {
                        if (detalle.detalleVentaId !== null) {
                            const original = await tx.detalleVenta.findUnique({
                                where: { id: detalle.detalleVentaId },
                            });

                            if (!original) {
                                throw new NotFoundException(
                                    'No se encontró el detalle original de la venta.',
                                );
                            }

                            const anteriores =
                                await tx.detalleDevolucion.aggregate({
                                    where: {
                                        detalleVentaId: original.id,
                                        devolucion: {
                                            is: {
                                                estado: EstadoDevolucion.APROBADA,
                                            },
                                        },
                                    },
                                    _sum: { cantidad: true },
                                });

                            const cantidadDevuelta =
                                anteriores._sum.cantidad ?? 0;

                            if (
                                cantidadDevuelta + detalle.cantidad >
                                original.cantidad
                            ) {
                                throw new BadRequestException(
                                    `No hay suficientes unidades disponibles para aprobar el detalle ${original.id}.`,
                                );
                            }
                        }

                        if (detalle.detallePedidoId !== null) {
                            const original = await tx.detallePedido.findUnique({
                                where: { id: detalle.detallePedidoId },
                            });

                            if (!original) {
                                throw new NotFoundException(
                                    'No se encontró el detalle original del pedido.',
                                );
                            }

                            const anteriores =
                                await tx.detalleDevolucion.aggregate({
                                    where: {
                                        detallePedidoId: original.id,
                                        devolucion: {
                                            is: {
                                                estado: EstadoDevolucion.APROBADA,
                                            },
                                        },
                                    },
                                    _sum: { cantidad: true },
                                });

                            const cantidadDevuelta =
                                anteriores._sum.cantidad ?? 0;

                            if (
                                cantidadDevuelta + detalle.cantidad >
                                original.cantidad
                            ) {
                                throw new BadRequestException(
                                    `No hay suficientes unidades disponibles para aprobar el detalle ${original.id}.`,
                                );
                            }
                        }
                    }

                    // Reintegrar stock si corresponde.
                    if (devolucion.reintegraStock) {
                        for (const detalle of devolucion.detalles) {
                            const productoId =
                                detalle.detalleVenta?.productoId ??
                                detalle.detallePedido?.productoId;

                            if (!productoId) {
                                throw new BadRequestException(
                                    'No se pudo identificar el producto de la devolución.',
                                );
                            }

                            if (devolucion.ventaId !== null) {
                                const inventario =
                                    await tx.inventario.findFirst({
                                        where: {
                                            productoId,
                                            almacenId: devolucion.venta!.almacenId,
                                        },
                                    });

                                if (!inventario) {
                                    throw new NotFoundException(
                                        `No existe inventario para el producto ${productoId} en el almacén de la venta.`,
                                    );
                                }

                                await tx.inventario.update({
                                    where: { id: inventario.id },
                                    data: {
                                        stockFisico: {
                                            increment: detalle.cantidad,
                                        },
                                    },
                                });

                                await tx.movimientoInventario.create({
                                    data: {
                                        inventarioDestinoId: inventario.id,
                                        usuarioId,
                                        tipo: TipoMovimiento.ENTRADA,
                                        cantidad: detalle.cantidad,
                                        referencia: `DEVOLUCION-${id}`,
                                        observacion:
                                            'Reintegro de stock por devolución aprobada.',
                                    },
                                });
                            } else {
                                // Una reserva puede estar repartida entre
                                // varios almacenes. Recuperamos las unidades
                                // de las reservas confirmadas del producto.
                                const reservas =
                                    devolucion.pedido!.reservas.filter(
                                        (reserva) =>
                                            reserva.inventario.productoId ===
                                            productoId,
                                    );

                                let pendiente = detalle.cantidad;

                                for (const reserva of reservas) {
                                    if (pendiente <= 0) break;

                                    const cantidadAReintegrar = Math.min(
                                        pendiente,
                                        reserva.cantidad,
                                    );

                                    await tx.inventario.update({
                                        where: {
                                            id: reserva.inventarioId,
                                        },
                                        data: {
                                            stockFisico: {
                                                increment: cantidadAReintegrar,
                                            },
                                        },
                                    });

                                    await tx.movimientoInventario.create({
                                        data: {
                                            inventarioDestinoId:
                                                reserva.inventarioId,
                                            usuarioId,
                                            tipo: TipoMovimiento.ENTRADA,
                                            cantidad: cantidadAReintegrar,
                                            referencia: `DEVOLUCION-${id}`,
                                            observacion:
                                                'Reintegro de stock por devolución aprobada.',
                                        },
                                    });

                                    pendiente -= cantidadAReintegrar;
                                }

                                if (pendiente > 0) {
                                    throw new BadRequestException(
                                        `No se encontró suficiente inventario de origen confirmado para reintegrar el producto ${productoId}.`,
                                    );
                                }
                            }
                        }
                    }

                    return tx.devolucion.update({
                        where: { id },
                        data: {
                            estado: EstadoDevolucion.APROBADA,
                        },
                        include: {
                            detalles: true,
                            venta: true,
                            pedido: true,
                        },
                    });
                },
                { isolationLevel: 'Serializable' },
            );
        } catch (error) {
            if (this.isSerializationError(error)) {
                throw new ConflictException(
                    'La devolución tuvo un conflicto con otra operación. Intenta nuevamente.',
                );
            }

            throw error;
        }
    }

    // RECHAZAR UNA DEVOLUCIÓN
    async rechazar(id: number) {
        return this.prisma.$transaction(async (tx) => {
            const devolucion = await tx.devolucion.findUnique({
                where: { id },
            });

            if (!devolucion) {
                throw new NotFoundException('Devolución no encontrada.');
            }

            if (devolucion.estado !== EstadoDevolucion.PENDIENTE) {
                throw new BadRequestException(
                    'Solo puedes rechazar devoluciones pendientes.',
                );
            }

            return tx.devolucion.update({
                where: { id },
                data: {
                    estado: EstadoDevolucion.RECHAZADA,
                },
                include: {
                    detalles: true,
                },
            });
        });
    }

    private isSerializationError(error: unknown): boolean {
        return (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 'P2034'
        );
    }
}
