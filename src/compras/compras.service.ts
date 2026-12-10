import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCompraDto } from './dto/create-compra.dto.js';

@Injectable()
export class ComprasService {
  constructor(private readonly prisma: PrismaService) { }

  async create(dto: CreateCompraDto, usuarioId: number) {
    const { proveedorId, almacenId, observacion, detalles } = dto;

    // Evitar productos repetidos en una misma compra.
    const productosIds = detalles.map((detalle) => detalle.productoId);

    if (new Set(productosIds).size !== productosIds.length) {
      throw new BadRequestException(
        'No puedes repetir un producto en los detalles de la compra',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const proveedor = await tx.proveedor.findUnique({
        where: { id: proveedorId },
      });

      if (!proveedor) {
        throw new NotFoundException('Proveedor no encontrado');
      }

      if (!proveedor.activo) {
        throw new BadRequestException('El proveedor está inactivo');
      }

      const almacen = await tx.almacen.findUnique({
        where: { id: almacenId },
      });

      if (!almacen) {
        throw new NotFoundException('Almacén no encontrado');
      }

      if (!almacen.activo) {
        throw new BadRequestException('El almacén está inactivo');
      }

      // Comprobar que todos los productos existan y estén activos.
      const productos = await tx.producto.findMany({
        where: {
          id: { in: productosIds },
        },
        select: {
          id: true,
          activo: true,
        },
      });

      if (productos.length !== productosIds.length) {
        throw new NotFoundException(
          'Uno o más productos no existen',
        );
      }

      const productoInactivo = productos.find(
        (producto) => !producto.activo,
      );

      if (productoInactivo) {
        throw new BadRequestException(
          `El producto ${productoInactivo.id} está inactivo`,
        );
      }

      // Calcular importes en el backend.
      const detallesCalculados = detalles.map((detalle) => {
        const subtotal =
          detalle.cantidad * detalle.precioUnitario;

        return {
          productoId: detalle.productoId,
          cantidad: detalle.cantidad,
          precioUnitario: detalle.precioUnitario,
          subtotal: Number(subtotal.toFixed(2)),
        };
      });

      const total = detallesCalculados.reduce(
        (acumulado, detalle) => acumulado + detalle.subtotal,
        0,
      );

      // Registrar la compra pendiente y sus detalles.
      return tx.compra.create({
        data: {
          proveedorId,
          usuarioId,
          almacenId,
          observacion: observacion?.trim() || null,
          estado: 'PENDIENTE',
          total: Number(total.toFixed(2)),
          detalles: {
            create: detallesCalculados,
          },
        },
        include: {
          proveedor: true,
          almacen: true,
          usuario: {
            select: {
              id: true,
              email: true,
            },
          },
          detalles: {
            include: {
              producto: true,
            },
          },
        },
      });
    });
  }

  async findAll() {
    return this.prisma.compra.findMany({
      include: {
        proveedor: true,
        almacen: true,
        usuario: {
          select: {
            id: true,
            email: true,
          },
        },
        detalles: {
          include: {
            producto: true,
          },
        },
      },
      orderBy: {
        id: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const compra = await this.prisma.compra.findUnique({
      where: { id },
      include: {
        proveedor: true,
        almacen: true,
        usuario: {
          select: {
            id: true,
            email: true,
          },
        },
        detalles: {
          include: {
            producto: true,
          },
        },
      },
    });

    if (!compra) {
      throw new NotFoundException('Compra no encontrada');
    }

    return compra;
  }


  async confirmar(id: number, usuarioId: number) {
    return this.prisma.$transaction(
      async (tx) => {
        const compra = await tx.compra.findUnique({
          where: { id },
          include: {
            detalles: {
              include: {
                producto: true,
              },
            },
            almacen: true,
          },
        });

        if (!compra) {
          throw new NotFoundException('Compra no encontrada');
        }

        if (compra.estado !== 'PENDIENTE') {
          throw new BadRequestException(
            'Solo se pueden confirmar compras pendientes',
          );
        }

        if (!compra.almacen.activo) {
          throw new BadRequestException(
            'El almacén de la compra está inactivo',
          );
        }

        for (const detalle of compra.detalles) {
          if (!detalle.producto.activo) {
            throw new BadRequestException(
              `El producto ${detalle.producto.nombre} está inactivo`,
            );
          }

          const inventario = await tx.inventario.upsert({
            where: {
              productoId_almacenId: {
                productoId: detalle.productoId,
                almacenId: compra.almacenId,
              },
            },
            update: {},
            create: {
              productoId: detalle.productoId,
              almacenId: compra.almacenId,
              stockFisico: 0,
              stockReservado: 0,
            },
          });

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
              tipo: 'ENTRADA',
              cantidad: detalle.cantidad,
              inventarioDestinoId: inventario.id,
              usuarioId,
              referencia: `COMPRA-${compra.id}`,
              observacion: `Recepción de compra ${compra.id}`,
            },
          });
        }

        return tx.compra.update({
          where: { id },
          data: {
            estado: 'RECIBIDA',
          },
          include: {
            proveedor: true,
            almacen: true,
            detalles: {
              include: {
                producto: true,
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

  async cancelar(id: number) {
    const compra = await this.findOne(id);

    if (compra.estado !== 'PENDIENTE') {
      throw new BadRequestException(
        'Solo se pueden cancelar compras pendientes',
      );
    }

    return this.prisma.compra.update({
      where: { id },
      data: {
        estado: 'CANCELADA',
      },
      include: {
        proveedor: true,
        almacen: true,
        detalles: {
          include: {
            producto: true,
          },
        },
      },
    });
  }

}
