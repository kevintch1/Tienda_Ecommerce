import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import {
    EstadoCaja,
    EstadoPago,
    EstadoVenta,
    MetodoPago,
    TipoMovimiento,
} from '../../generated/prisma/client.js';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateVentaDto } from './dto/create-venta.dto.js';

@Injectable()
export class VentasService {
    constructor(private readonly prisma: PrismaService) { }

    async create(dto: CreateVentaDto, usuarioId: number) {
        // Evitar productos repetidos en una misma venta.
        const productosIds = dto.detalles.map((detalle) => detalle.productoId);

        if (new Set(productosIds).size !== productosIds.length) {
            throw new BadRequestException(
                'No puedes repetir un producto en los detalles de la venta',
            );
        }

        try {
            return await this.prisma.$transaction(
                async (tx) => {
                    // 1. Verificar que la apertura de caja exista.
                    const apertura = await tx.aperturaCaja.findUnique({
                        where: { id: dto.aperturaCajaId },
                        include: { caja: true },
                    });

                    if (!apertura) {
                        throw new NotFoundException(
                            'La apertura de caja no existe',
                        );
                    }

                    if (apertura.estado !== EstadoCaja.ABIERTA) {
                        throw new BadRequestException(
                            'La caja no está abierta',
                        );
                    }

                    if (!apertura.caja.activa) {
                        throw new BadRequestException(
                            'La caja está inactiva',
                        );
                    }

                    if (apertura.usuarioId !== usuarioId) {
                        throw new ConflictException(
                            'La apertura de caja no pertenece al usuario autenticado',
                        );
                    }

                    // 2. Verificar que el almacén exista y esté activo.
                    const almacen = await tx.almacen.findUnique({
                        where: { id: dto.almacenId },
                    });

                    if (!almacen || !almacen.activo) {
                        throw new NotFoundException(
                            'El almacén no existe o está inactivo',
                        );
                    }

                    // 3. Validar productos, precios y existencias.
                    const detallesVenta: {
                        productoId: number;
                        cantidad: number;
                        precioUnitario: number;
                        descuento: number;
                        subtotal: number;
                    }[] = [];

                    let subtotalCentavos = 0;

                    for (const detalle of dto.detalles) {
                        const producto = await tx.producto.findUnique({
                            where: { id: detalle.productoId },
                        });

                        if (!producto || !producto.activo) {
                            throw new NotFoundException(
                                `El producto ${detalle.productoId} no existe o está inactivo`,
                            );
                        }

                        const inventario = await tx.inventario.findUnique({
                            where: {
                                productoId_almacenId: {
                                    productoId: detalle.productoId,
                                    almacenId: dto.almacenId,
                                },
                            },
                        });

                        if (!inventario) {
                            throw new BadRequestException(
                                `El producto ${producto.nombre} no tiene inventario en este almacén`,
                            );
                        }

                        const disponible =
                            inventario.stockFisico -
                            inventario.stockReservado;

                        if (disponible < detalle.cantidad) {
                            throw new BadRequestException(
                                `Stock insuficiente para ${producto.nombre}. Disponible: ${disponible}`,
                            );
                        }

                        // El precio se obtiene de la base de datos.
                        const precioUnitario = Number(producto.precioVenta);

                        const precioCentavos = Math.round(
                            precioUnitario * 100,
                        );

                        const lineaCentavos =
                            precioCentavos * detalle.cantidad;

                        subtotalCentavos += lineaCentavos;

                        detallesVenta.push({
                            productoId: producto.id,
                            cantidad: detalle.cantidad,
                            precioUnitario,
                            descuento: 0,
                            subtotal: lineaCentavos / 100,
                        });
                    }

                    const subtotal = subtotalCentavos / 100;
                    const total = subtotal;

                    // 4. Registrar la venta y el pago.
                    const venta = await tx.venta.create({
                        data: {
                            usuarioId,
                            almacenId: dto.almacenId,
                            aperturaCajaId: dto.aperturaCajaId,
                            estado: EstadoVenta.COMPLETADA,
                            subtotal,
                            descuento: 0,
                            total,
                            detalles: {
                                create: detallesVenta,
                            },
                            pagos: {
                                create: {
                                    metodo: dto.pago.metodo,
                                    estado: EstadoPago.CONFIRMADO,
                                    monto: total,
                                    referencia: dto.pago.referencia,
                                    fechaPago: new Date(),
                                },
                            },
                        },
                        include: {
                            detalles: {
                                include: { producto: true },
                            },
                            pagos: true,
                        },
                    });

                    // 5. Descontar inventario y registrar movimientos.
                    for (const detalle of detallesVenta) {
                        const inventario = await tx.inventario.findUnique({
                            where: {
                                productoId_almacenId: {
                                    productoId: detalle.productoId,
                                    almacenId: dto.almacenId,
                                },
                            },
                        });

                        if (!inventario) {
                            throw new NotFoundException(
                                'No se encontró el inventario del producto',
                            );
                        }

                        await tx.inventario.update({
                            where: { id: inventario.id },
                            data: {
                                stockFisico: {
                                    decrement: detalle.cantidad,
                                },
                            },
                        });

                        await tx.movimientoInventario.create({
                            data: {
                                inventarioOrigenId: inventario.id,
                                usuarioId,
                                tipo: TipoMovimiento.SALIDA,
                                cantidad: detalle.cantidad,
                                referencia: `VENTA-${venta.id}`,
                                observacion: `Salida por venta ${venta.id}`,
                            },
                        });
                    }

                    // 6. Aumentar el efectivo esperado solamente
                    // cuando el método de pago sea EFECTIVO.
                    if (dto.pago.metodo === MetodoPago.EFECTIVO) {
                        await tx.aperturaCaja.update({
                            where: { id: dto.aperturaCajaId },
                            data: {
                                montoEsperado: {
                                    increment: total,
                                },
                            },
                        });
                    }

                    return venta;
                },
                {
                    isolationLevel: 'Serializable',
                },
            );
        } catch (error) {
            if (
                typeof error === 'object' &&
                error !== null &&
                'code' in error &&
                error.code === 'P2034'
            ) {
                throw new ConflictException(
                    'La operación tuvo un conflicto de inventario. Intenta nuevamente',
                );
            }

            throw error;
        }
    }



    async anular(id: number, usuarioId: number) {
        try {
            return await this.prisma.$transaction(
                async (tx) => {
                    // 1. Buscar la venta y sus relaciones.
                    const venta = await tx.venta.findUnique({
                        where: { id },
                        include: {
                            detalles: true,
                            pagos: true,
                            aperturaCaja: true,
                        },
                    });

                    if (!venta) {
                        throw new NotFoundException('La venta no existe');
                    }

                    if (venta.estado === EstadoVenta.ANULADA) {
                        throw new BadRequestException(
                            'La venta ya está anulada',
                        );
                    }

                    // 2. No modificar una caja que ya fue cerrada.
                    if (venta.aperturaCaja.estado !== EstadoCaja.ABIERTA) {
                        throw new ConflictException(
                            'No se puede anular una venta cuya caja ya está cerrada',
                        );
                    }

                    // 3. Devolver los productos al inventario.
                    for (const detalle of venta.detalles) {
                        const inventario = await tx.inventario.findUnique({
                            where: {
                                productoId_almacenId: {
                                    productoId: detalle.productoId,
                                    almacenId: venta.almacenId,
                                },
                            },
                        });

                        if (!inventario) {
                            throw new NotFoundException(
                                `No se encontró el inventario del producto ${detalle.productoId}`,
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

                        // Registrar la devolución al inventario.
                        await tx.movimientoInventario.create({
                            data: {
                                inventarioDestinoId: inventario.id,
                                usuarioId,
                                tipo: TipoMovimiento.ENTRADA,
                                cantidad: detalle.cantidad,
                                referencia: `ANULACION-VENTA-${venta.id}`,
                                observacion: `Entrada por anulación de venta ${venta.id}`,
                            },
                        });
                    }

                    // 4. Anular los pagos confirmados.
                    await tx.pago.updateMany({
                        where: {
                            ventaId: venta.id,
                            estado: EstadoPago.CONFIRMADO,
                        },
                        data: {
                            estado: EstadoPago.ANULADO,
                        },
                    });

                    // 5. Restar del efectivo esperado solo los pagos en efectivo.
                    const efectivoDevuelto = venta.pagos
                        .filter(
                            (pago) =>
                                pago.metodo === MetodoPago.EFECTIVO &&
                                pago.estado === EstadoPago.CONFIRMADO,
                        )
                        .reduce(
                            (total, pago) => total + Number(pago.monto),
                            0,
                        );

                    if (efectivoDevuelto > 0) {
                        await tx.aperturaCaja.update({
                            where: { id: venta.aperturaCajaId },
                            data: {
                                montoEsperado: {
                                    decrement: efectivoDevuelto,
                                },
                            },
                        });
                    }

                    // 6. Cambiar el estado de la venta.
                    return tx.venta.update({
                        where: { id: venta.id },
                        data: {
                            estado: EstadoVenta.ANULADA,
                        },
                        include: {
                            detalles: {
                                include: { producto: true },
                            },
                            pagos: true,
                        },
                    });
                },
                {
                    isolationLevel: 'Serializable',
                },
            );
        } catch (error) {
            if (
                typeof error === 'object' &&
                error !== null &&
                'code' in error &&
                error.code === 'P2034'
            ) {
                throw new ConflictException(
                    'La operación tuvo un conflicto de inventario. Intenta nuevamente',
                );
            }

            throw error;
        }
    }

    async findAll() {
        return this.prisma.venta.findMany({
            orderBy: { id: 'desc' },
            include: {
                usuario: {
                    select: {
                        id: true,
                        email: true,
                    },
                },
                almacen: true,
                aperturaCaja: {
                    include: { caja: true },
                },
                detalles: {
                    include: { producto: true },
                },
                pagos: true,
            },
        });
    }

    async findOne(id: number) {
        const venta = await this.prisma.venta.findUnique({
            where: { id },
            include: {
                usuario: {
                    select: {
                        id: true,
                        email: true,
                    },
                },
                almacen: true,
                aperturaCaja: {
                    include: { caja: true },
                },
                detalles: {
                    include: { producto: true },
                },
                pagos: true,
            },
        });

        if (!venta) {
            throw new NotFoundException('La venta no existe');
        }

        return venta;
    }
}
