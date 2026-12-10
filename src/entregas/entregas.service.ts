import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import {
    EstadoEntrega,
    EstadoPago,
    EstadoPedido,
    EstadoReserva,
    TipoMovimiento,
} from '../../generated/prisma/client.js';

import { PrismaService } from '../prisma/prisma.service.js';
import { ActualizarEntregaDto } from './dto/actualizar-entrega.dto.js';

@Injectable()
export class EntregasService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll() {
        return this.prisma.entrega.findMany({
            include: {
                pedido: {
                    select: {
                        id: true,
                        usuarioId: true,
                        estado: true,
                        tipoEntrega: true,
                        total: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: number) {
        const entrega = await this.prisma.entrega.findUnique({
            where: { id },
            include: {
                pedido: {
                    include: {
                        detalles: { include: { producto: true } },
                        pagos: true,
                        reservas: true,
                    },
                },
            },
        });

        if (!entrega) {
            throw new NotFoundException('Entrega no encontrada');
        }

        return entrega;
    }

    async actualizar(
        id: number,
        dto: ActualizarEntregaDto,
        usuarioId: number,
    ) {
        return this.prisma.$transaction(
            async (tx) => {
                const entrega = await tx.entrega.findUnique({
                    where: { id },
                    include: {
                        pedido: {
                            include: {
                                pagos: true,
                                reservas: {
                                    where: { estado: EstadoReserva.ACTIVA },
                                },
                            },
                        },
                    },
                });

                if (!entrega) {
                    throw new NotFoundException('Entrega no encontrada');
                }

                if (
                    entrega.estado === EstadoEntrega.CANCELADA ||
                    entrega.estado === EstadoEntrega.ENTREGADA
                ) {
                    throw new BadRequestException(
                        'Esta entrega ya fue finalizada y no puede modificarse',
                    );
                }

                if (entrega.pedido.estado === EstadoPedido.CANCELADO) {
                    throw new BadRequestException(
                        'No puedes modificar la entrega de un pedido cancelado',
                    );
                }

                const nuevoEstado = dto.estado ?? entrega.estado;

                const transicionesPermitidas: Record<
                    EstadoEntrega,
                    EstadoEntrega[]
                > = {
                    [EstadoEntrega.PENDIENTE]: [
                        EstadoEntrega.EN_CAMINO,
                        EstadoEntrega.CANCELADA,
                    ],
                    [EstadoEntrega.EN_CAMINO]: [
                        EstadoEntrega.ENTREGADA,
                        EstadoEntrega.CANCELADA,
                    ],
                    [EstadoEntrega.ENTREGADA]: [],
                    [EstadoEntrega.CANCELADA]: [],
                };

                if (
                    nuevoEstado !== entrega.estado &&
                    !transicionesPermitidas[entrega.estado].includes(nuevoEstado)
                ) {
                    throw new BadRequestException(
                        `No puedes cambiar una entrega de ${entrega.estado} a ${nuevoEstado}`,
                    );
                }

                // Para entregar, el pedido debe estar completamente pagado.
                if (nuevoEstado === EstadoEntrega.ENTREGADA) {
                    const pagos = entrega.pedido.pagos;

                    const totalConfirmado = pagos
                        .filter((pago) => pago.estado === EstadoPago.CONFIRMADO)
                        .reduce((total, pago) => total + Number(pago.monto), 0);

                    const todosConfirmados =
                        pagos.length > 0 &&
                        pagos.every(
                            (pago) => pago.estado === EstadoPago.CONFIRMADO,
                        );

                    if (
                        !todosConfirmados ||
                        totalConfirmado < Number(entrega.pedido.total)
                    ) {
                        throw new BadRequestException(
                            'No puedes entregar el pedido: el pago todavía no está confirmado completamente',
                        );
                    }

                    if (entrega.pedido.reservas.length === 0) {
                        throw new BadRequestException(
                            'El pedido no tiene reservas activas para descontar del inventario',
                        );
                    }

                    // Descontar stock físico y reservado al completar la entrega.
                    for (const reserva of entrega.pedido.reservas) {
                        const inventarioActualizado = await tx.inventario.updateMany({
                            where: {
                                id: reserva.inventarioId,
                                stockFisico: { gte: reserva.cantidad },
                                stockReservado: { gte: reserva.cantidad },
                            },
                            data: {
                                stockFisico: { decrement: reserva.cantidad },
                                stockReservado: { decrement: reserva.cantidad },
                            },
                        });

                        if (inventarioActualizado.count === 0) {
                            throw new BadRequestException(
                                `No hay stock suficiente para completar la reserva ${reserva.id}`,
                            );
                        }

                        await tx.movimientoInventario.create({
                            data: {
                                inventarioOrigenId: reserva.inventarioId,
                                usuarioId,
                                tipo: TipoMovimiento.SALIDA,
                                cantidad: reserva.cantidad,
                                referencia: `PEDIDO-${entrega.pedidoId}`,
                                observacion: `Salida por entrega del pedido ${entrega.pedidoId}`,
                            },
                        });

                        await tx.reservaInventario.update({
                            where: { id: reserva.id },
                            data: { estado: EstadoReserva.CONFIRMADA },
                        });
                    }

                    await tx.pedido.update({
                        where: { id: entrega.pedidoId },
                        data: { estado: EstadoPedido.ENTREGADO },
                    });
                }

                // Cancelar entrega: liberar reservas y anular pagos pendientes.
                if (nuevoEstado === EstadoEntrega.CANCELADA) {
                    const tienePagoConfirmado = entrega.pedido.pagos.some(
                        (pago) => pago.estado === EstadoPago.CONFIRMADO,
                    );

                    if (tienePagoConfirmado) {
                        throw new BadRequestException(
                            'El pedido tiene pagos confirmados. Debes gestionar primero su devolución.',
                        );
                    }

                    for (const reserva of entrega.pedido.reservas) {
                        const inventarioActualizado = await tx.inventario.updateMany({
                            where: {
                                id: reserva.inventarioId,
                                stockReservado: { gte: reserva.cantidad },
                            },
                            data: {
                                stockReservado: { decrement: reserva.cantidad },
                            },
                        });

                        if (inventarioActualizado.count === 0) {
                            throw new BadRequestException(
                                `No se pudo liberar la reserva ${reserva.id}`,
                            );
                        }

                        await tx.reservaInventario.update({
                            where: { id: reserva.id },
                            data: { estado: EstadoReserva.LIBERADA },
                        });
                    }

                    await tx.pago.updateMany({
                        where: {
                            pedidoId: entrega.pedidoId,
                            estado: EstadoPago.PENDIENTE,
                        },
                        data: { estado: EstadoPago.ANULADO },
                    });

                    await tx.pedido.update({
                        where: { id: entrega.pedidoId },
                        data: { estado: EstadoPedido.CANCELADO },
                    });
                }

                return tx.entrega.update({
                    where: { id },
                    data: {
                        estado: nuevoEstado,
                        observacion: dto.observacion,
                        fechaEntrega:
                            nuevoEstado === EstadoEntrega.ENTREGADA
                                ? new Date()
                                : entrega.fechaEntrega,
                    },
                });
            },
            {
                isolationLevel: 'Serializable',
            },
        );
    }
}
