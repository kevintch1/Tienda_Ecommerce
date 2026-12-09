
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateInventarioDto } from './dto/create-inventario.dto.js';
import { UpdateInventarioDto } from './dto/update-inventario.dto.js';

@Injectable()
export class InventarioService {
  constructor(private readonly prisma: PrismaService) { }

  async create(createInventarioDto: CreateInventarioDto) {
    const { productoId, almacenId } = createInventarioDto;

    const [producto, almacen] = await Promise.all([
      this.prisma.producto.findUnique({
        where: { id: productoId },
      }),
      this.prisma.almacen.findUnique({
        where: { id: almacenId },
      }),
    ]);

    if (!producto) {
      throw new NotFoundException('El producto no existe');
    }

    if (!producto.activo) {
      throw new BadRequestException('El producto está inactivo');
    }

    if (!almacen) {
      throw new NotFoundException('El almacén no existe');
    }

    if (!almacen.activo) {
      throw new BadRequestException('El almacén está inactivo');
    }

    try {
      return await this.prisma.inventario.create({
        data: {
          productoId,
          almacenId,
          stockFisico: 0,
          stockReservado: 0,
        },
        include: {
          producto: {
            select: {
              id: true,
              sku: true,
              nombre: true,
            },
          },
          almacen: true,
        },
      });
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Este producto ya tiene inventario registrado en ese almacén',
        );
      }

      throw error;
    }
  }

  async findAll() {
    return this.prisma.inventario.findMany({
      include: {
        producto: {
          select: {
            id: true,
            sku: true,
            nombre: true,
            precioVenta: true,
          },
        },
        almacen: true,
      },
      orderBy: {
        id: 'asc',
      },
    });
  }

  async findOne(id: number) {
    const inventario = await this.prisma.inventario.findUnique({
      where: { id },
      include: {
        producto: true,
        almacen: true,
        movimientosOrigen: true,
        movimientosDestino: true,
        reservas: true,
      },
    });

    if (!inventario) {
      throw new NotFoundException('Inventario no encontrado');
    }

    return inventario;
  }

  async update(id: number, updateInventarioDto: UpdateInventarioDto) {
    const inventario = await this.prisma.inventario.findUnique({
      where: { id },
    });

    if (!inventario) {
      throw new NotFoundException('Inventario no encontrado');
    }

    if (Object.keys(updateInventarioDto).length === 0) {
      throw new BadRequestException(
        'Debes enviar al menos un campo para actualizar',
      );
    }

    if (
      updateInventarioDto.productoId !== undefined ||
      updateInventarioDto.almacenId !== undefined
    ) {
      throw new BadRequestException(
        'No se permite cambiar el producto o almacén de un inventario',
      );
    }



    throw new BadRequestException(
      'No hay campos editables en este inventario. Utiliza los movimientos para modificar existencias',
    );
  }

  async remove(id: number) {
    const inventario = await this.prisma.inventario.findUnique({
      where: { id },
    });

    if (!inventario) {
      throw new NotFoundException('Inventario no encontrado');
    }

    if (inventario.stockFisico > 0 || inventario.stockReservado > 0) {
      throw new BadRequestException(
        'No se puede eliminar un inventario que tiene existencias o reservas',
      );
    }

    const movimientos = await this.prisma.movimientoInventario.count({
      where: {
        OR: [
          { inventarioOrigenId: id },
          { inventarioDestinoId: id },
        ],
      },
    });

    if (movimientos > 0) {
      throw new BadRequestException(
        'No se puede eliminar un inventario que tiene movimientos registrados',
      );
    }

    return this.prisma.inventario.delete({
      where: { id },
    });
  }
}
