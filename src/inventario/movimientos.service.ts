import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateMovimientoDto } from './dto/create-movimiento.dto.js';
import { TipoMovimiento } from '../../generated/prisma/client.js';

@Injectable()
export class MovimientosService {
    constructor(private readonly prisma: PrismaService) { }

    async create(dto: CreateMovimientoDto, usuarioId: number) {
        const {
            tipo,
            productoId,
            cantidad,
            almacenOrigenId,
            almacenDestinoId,
            referencia,
            observacion,
        } = dto;

        const requiereOrigen =
            tipo === TipoMovimiento.SALIDA ||
            tipo === TipoMovimiento.TRANSFERENCIA ||
            tipo === TipoMovimiento.AJUSTE_SALIDA;

        const requiereDestino =
            tipo === TipoMovimiento.ENTRADA ||
            tipo === TipoMovimiento.TRANSFERENCIA ||
            tipo === TipoMovimiento.AJUSTE_ENTRADA;

        if (requiereOrigen && !almacenOrigenId) {
            throw new BadRequestException(
                'Debes indicar el almacén de origen',
            );
        }

        if (requiereDestino && !almacenDestinoId) {
            throw new BadRequestException(
                'Debes indicar el almacén de destino',
            );
        }

        if (!requiereOrigen && almacenOrigenId !== undefined) {
            throw new BadRequestException(
                'Este movimiento no necesita almacén de origen',
            );
        }

        if (!requiereDestino && almacenDestinoId !== undefined) {
            throw new BadRequestException(
                'Este movimiento no necesita almacén de destino',
            );
        }

        if (
            tipo === TipoMovimiento.TRANSFERENCIA &&
            almacenOrigenId === almacenDestinoId
        ) {
            throw new BadRequestException(
                'El almacén de origen y destino deben ser diferentes',
            );
        }

        return this.prisma.$transaction(
            async (tx) => {
                const producto = await tx.producto.findUnique({
                    where: { id: productoId },
                });

                if (!producto) {
                    throw new NotFoundException('Producto no encontrado');
                }

                if (!producto.activo) {
                    throw new BadRequestException('El producto está inactivo');
                }

                if (almacenOrigenId !== undefined) {
                    const origen = await tx.almacen.findUnique({
                        where: { id: almacenOrigenId },
                    });

                    if (!origen) {
                        throw new NotFoundException(
                            'Almacén de origen no encontrado',
                        );
                    }

                    if (!origen.activo) {
                        throw new BadRequestException(
                            'El almacén de origen está inactivo',
                        );
                    }
                }

                if (almacenDestinoId !== undefined) {
                    const destino = await tx.almacen.findUnique({
                        where: { id: almacenDestinoId },
                    });

                    if (!destino) {
                        throw new NotFoundException(
                            'Almacén de destino no encontrado',
                        );
                    }

                    if (!destino.activo) {
                        throw new BadRequestException(
                            'El almacén de destino está inactivo',
                        );
                    }
                }

                let inventarioOrigenId: number | null = null;
                let inventarioDestinoId: number | null = null;

                // Buscar inventario de origen cuando corresponda.
                if (almacenOrigenId !== undefined) {
                    const inventarioOrigen = await tx.inventario.findUnique({
                        where: {
                            productoId_almacenId: {
                                productoId,
                                almacenId: almacenOrigenId,
                            },
                        },
                    });

                    if (!inventarioOrigen) {
                        throw new NotFoundException(
                            'No existe inventario para este producto en el almacén de origen',
                        );
                    }

                    const stockDisponible =
                        inventarioOrigen.stockFisico -
                        inventarioOrigen.stockReservado;

                    if (stockDisponible < cantidad) {
                        throw new BadRequestException(
                            `Stock insuficiente. Disponible: ${stockDisponible}`,
                        );
                    }

                    inventarioOrigenId = inventarioOrigen.id;

                    await tx.inventario.update({
                        where: { id: inventarioOrigen.id },
                        data: {
                            stockFisico: {
                                decrement: cantidad,
                            },
                        },
                    });
                }

                // Buscar o crear inventario de destino cuando corresponda.
                if (almacenDestinoId !== undefined) {
                    const inventarioDestino = await tx.inventario.upsert({
                        where: {
                            productoId_almacenId: {
                                productoId,
                                almacenId: almacenDestinoId,
                            },
                        },
                        update: {},
                        create: {
                            productoId,
                            almacenId: almacenDestinoId,
                            stockFisico: 0,
                            stockReservado: 0,
                        },
                    });

                    inventarioDestinoId = inventarioDestino.id;

                    await tx.inventario.update({
                        where: { id: inventarioDestino.id },
                        data: {
                            stockFisico: {
                                increment: cantidad,
                            },
                        },
                    });
                }

                // Registrar el movimiento y el usuario autenticado.
                return tx.movimientoInventario.create({
                    data: {
                        tipo,
                        cantidad,
                        inventarioOrigenId,
                        inventarioDestinoId,
                        usuarioId,
                        referencia: referencia?.trim() || null,
                        observacion: observacion?.trim() || null,
                    },
                    include: {
                        inventarioOrigen: {
                            include: {
                                producto: true,
                                almacen: true,
                            },
                        },
                        inventarioDestino: {
                            include: {
                                producto: true,
                                almacen: true,
                            },
                        },
                        usuario: {
                            select: {
                                id: true,
                                email: true,
                            },
                        },
                    },
                });
            },
            {
                isolationLevel: 'Serializable',
            },
        );
    }

    async findAll() {
        return this.prisma.movimientoInventario.findMany({
            include: {
                inventarioOrigen: {
                    include: {
                        producto: true,
                        almacen: true,
                    },
                },
                inventarioDestino: {
                    include: {
                        producto: true,
                        almacen: true,
                    },
                },
                usuario: {
                    select: {
                        id: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                id: 'desc',
            },
        });
    }

    async findOne(id: number) {
        const movimiento =
            await this.prisma.movimientoInventario.findUnique({
                where: { id },
                include: {
                    inventarioOrigen: {
                        include: {
                            producto: true,
                            almacen: true,
                        },
                    },
                    inventarioDestino: {
                        include: {
                            producto: true,
                            almacen: true,
                        },
                    },
                    usuario: {
                        select: {
                            id: true,
                            email: true,
                        },
                    },
                },
            });

        if (!movimiento) {
            throw new NotFoundException('Movimiento no encontrado');
        }

        return movimiento;
    }
}
