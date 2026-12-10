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
} from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ActualizarPagoDto } from './dto/actualizar-pago.dto.js';

@Injectable()
export class PagosService {
    constructor(private readonly prisma: PrismaService) { }

    async findAll() {
        return this.prisma.pago.findMany({
            include: {
                venta: { select: { id: true, total: true, estado: true } },
                pedido: { select: { id: true, total: true, estado: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: number) {
        const pago = await this.prisma.pago.findUnique({
            where: { id },
            include: {
                venta: true,
                pedido: {
                    include: {
                        detalles: { include: { producto: true } },
                        entrega: true,
                    },
                },
            },
        });

        if (!pago) {
            throw new NotFoundException('Pago no encontrado');
        }

        return pago;
    }

    async confirmar(id: number, dto: ActualizarPagoDto) {
        return this.prisma.$transaction(async (tx) => {
            const pago = await tx.pago.findUnique({
                where: { id },
                include: {
                    pedido: {
                        include: {
                            pagos: true,
                            entrega: true,
                        },
                    },
                },
            });

            if (!pago) {
                throw new NotFoundException('Pago no encontrado');
            }

            if (pago.estado !== EstadoPago.PENDIENTE) {
                throw new BadRequestException(
                    'Solo puedes confirmar pagos pendientes',
                );
            }

            if (
                pago.pedido &&
                (pago.pedido.estado === EstadoPedido.CANCELADO ||
                    pago.pedido.entrega?.estado === EstadoEntrega.CANCELADA)
            ) {
                throw new BadRequestException(
                    'No puedes confirmar el pago de un pedido cancelado',
                );
            }

            const pagoActualizado = await tx.pago.update({
                where: { id },
                data: {
                    estado: EstadoPago.CONFIRMADO,
                    fechaPago: new Date(),
                    referencia: dto.referencia,
                },
            });

            if (pago.pedido) {
                const totalConfirmado = pago.pedido.pagos
                    .filter((item) => item.estado === EstadoPago.CONFIRMADO)
                    .reduce((total, item) => total + Number(item.monto), 0);

                const nuevoTotalConfirmado =
                    totalConfirmado + Number(pago.monto);

                if (nuevoTotalConfirmado >= Number(pago.pedido.total)) {
                    await tx.pedido.update({
                        where: { id: pago.pedido.id },
                        data: { estado: EstadoPedido.CONFIRMADO },
                    });
                }
            }

            return pagoActualizado;
        }, {
            isolationLevel: 'Serializable',
        });
    }

    async rechazar(id: number, dto: ActualizarPagoDto) {
        return this.prisma.$transaction(async (tx) => {
            const pago = await tx.pago.findUnique({
                where: { id },
                include: {
                    pedido: {
                        include: {
                            pagos: true,
                            entrega: true,
                            reservas: {
                                where: { estado: EstadoReserva.ACTIVA },
                            },
                        },
                    },
                },
            });

            if (!pago) {
                throw new NotFoundException('Pago no encontrado');
            }

            if (pago.estado !== EstadoPago.PENDIENTE) {
                throw new BadRequestException(
                    'Solo puedes rechazar pagos pendientes',
                );
            }

            if (pago.pedido) {
                const tienePagosConfirmados = pago.pedido.pagos.some(
                    (item) =>
                        item.id !== id &&
                        item.estado === EstadoPago.CONFIRMADO,
                );

                if (tienePagosConfirmados) {
                    throw new BadRequestException(
                        'El pedido tiene pagos confirmados. Debes gestionar una devolución.',
                    );
                }

                for (const reserva of pago.pedido.reservas) {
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

                await tx.pedido.update({
                    where: { id: pago.pedido.id },
                    data: { estado: EstadoPedido.CANCELADO },
                });

                if (pago.pedido.entrega) {
                    await tx.entrega.update({
                        where: { id: pago.pedido.entrega.id },
                        data: { estado: EstadoEntrega.CANCELADA },
                    });
                }

                await tx.pago.updateMany({
                    where: {
                        pedidoId: pago.pedido.id,
                        id: { not: id },
                        estado: EstadoPago.PENDIENTE,
                    },
                    data: { estado: EstadoPago.ANULADO },
                });
            }

            return tx.pago.update({
                where: { id },
                data: {
                    estado: EstadoPago.RECHAZADO,
                    referencia: dto.referencia,
                },
            });
        }, {
            isolationLevel: 'Serializable',
        });
    }
}
