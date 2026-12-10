
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProveedorDto } from './dto/create-proveedor.dto.js';
import { UpdateProveedorDto } from './dto/update-proveedor.dto.js';

@Injectable()
export class ProveedoresService {
  constructor(private readonly prisma: PrismaService) { }

  async create(dto: CreateProveedorDto) {
    const nombre = dto.nombre.trim();

    if (!nombre) {
      throw new BadRequestException('El nombre del proveedor es obligatorio');
    }

    try {
      return await this.prisma.proveedor.create({
        data: {
          nombre,
          nit: dto.nit?.trim() || null,
          telefono: dto.telefono?.trim() || null,
          email: dto.email?.trim() || null,
          direccion: dto.direccion?.trim() || null,
        },
      });
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Ya existe un proveedor con ese NIT');
      }
      throw error;
    }
  }

  async findAll() {
    return this.prisma.proveedor.findMany({
      include: {
        _count: {
          select: { compras: true },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const proveedor = await this.prisma.proveedor.findUnique({
      where: { id },
      include: {
        _count: {
          select: { compras: true },
        },
      },
    });

    if (!proveedor) {
      throw new NotFoundException('Proveedor no encontrado');
    }

    return proveedor;
  }

  async update(id: number, dto: UpdateProveedorDto) {
    await this.findOne(id);

    if (Object.keys(dto).length === 0) {
      throw new BadRequestException('Debes enviar al menos un campo para actualizar');
    }

    const data: {
      nombre?: string;
      nit?: string | null;
      telefono?: string | null;
      email?: string | null;
      direccion?: string | null;
      activo?: boolean;
    } = {};

    if (dto.nombre !== undefined) {
      const nombre = dto.nombre.trim();

      if (!nombre) {
        throw new BadRequestException('El nombre del proveedor no puede estar vacío');
      }

      data.nombre = nombre;
    }

    if (dto.nit !== undefined) data.nit = dto.nit.trim() || null;
    if (dto.telefono !== undefined) data.telefono = dto.telefono.trim() || null;
    if (dto.email !== undefined) data.email = dto.email.trim() || null;
    if (dto.direccion !== undefined) data.direccion = dto.direccion.trim() || null;
    if (dto.activo !== undefined) data.activo = dto.activo;

    try {
      return await this.prisma.proveedor.update({
        where: { id },
        data,
      });
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Ya existe un proveedor con ese NIT');
      }
      throw error;
    }
  }

  async remove(id: number) {
    const proveedor = await this.findOne(id);

    if (!proveedor.activo) {
      throw new BadRequestException('El proveedor ya está desactivado');
    }

    return this.prisma.proveedor.update({
      where: { id },
      data: { activo: false },
    });
  }
}
