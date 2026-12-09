import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProductoDto } from './dto/create-producto.dto.js';
import { UpdateProductoDto } from './dto/update-producto.dto.js';

@Injectable()
export class ProductosService {
  constructor(private readonly prisma: PrismaService) { }

  async create(createProductoDto: CreateProductoDto) {
    const sku = createProductoDto.sku.trim();
    const nombre = createProductoDto.nombre.trim();

    if (!sku || !nombre) {
      throw new BadRequestException('El SKU y nombre del producto son obligatorios');
    }

    if (createProductoDto.precioVenta < createProductoDto.precioCosto) {
      throw new BadRequestException(
        'El precio de venta no puede ser menor al precio de costo',
      );
    }

    const categoria = await this.prisma.categoria.findUnique({
      where: { id: createProductoDto.categoriaId },
    });

    if (!categoria) {
      throw new NotFoundException('La categoría indicada no existe');
    }

    try {
      return await this.prisma.producto.create({
        data: {
          ...createProductoDto,
          sku,
          nombre,
        },
        include: {
          categoria: {
            select: { id: true, nombre: true },
          },
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async findAll() {
    return this.prisma.producto.findMany({
      include: {
        categoria: {
          select: { id: true, nombre: true },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const producto = await this.prisma.producto.findUnique({
      where: { id },
      include: {
        categoria: {
          select: { id: true, nombre: true },
        },
      },
    });

    if (!producto) {
      throw new NotFoundException('Producto no encontrado');
    }

    return producto;
  }

  async update(id: number, updateProductoDto: UpdateProductoDto) {
    await this.findOne(id);

    if (Object.keys(updateProductoDto).length === 0) {
      throw new BadRequestException('Debes enviar al menos un campo para actualizar');
    }

    if (updateProductoDto.categoriaId !== undefined) {
      const categoria = await this.prisma.categoria.findUnique({
        where: { id: updateProductoDto.categoriaId },
      });

      if (!categoria) {
        throw new NotFoundException('La categoría indicada no existe');
      }
    }

    const data = { ...updateProductoDto };

    if (data.sku !== undefined) {
      data.sku = data.sku.trim();
      if (!data.sku) {
        throw new BadRequestException('El SKU no puede estar vacío');
      }
    }

    if (data.nombre !== undefined) {
      data.nombre = data.nombre.trim();
      if (!data.nombre) {
        throw new BadRequestException('El nombre no puede estar vacío');
      }
    }

    const productoActual = await this.prisma.producto.findUniqueOrThrow({
      where: { id },
    });

    const precioCosto = data.precioCosto ?? Number(productoActual.precioCosto);
    const precioVenta = data.precioVenta ?? Number(productoActual.precioVenta);

    if (precioVenta < precioCosto) {
      throw new BadRequestException(
        'El precio de venta no puede ser menor al precio de costo',
      );
    }

    try {
      return await this.prisma.producto.update({
        where: { id },
        data,
        include: {
          categoria: {
            select: { id: true, nombre: true },
          },
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.producto.update({
      where: { id },
      data: { activo: false },
      select: {
        id: true,
        sku: true,
        nombre: true,
        activo: true,
      },
    });
  }

  private handlePrismaError(error: unknown): never {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Ya existe un producto con ese SKU');
    }

    throw error;
  }
}
