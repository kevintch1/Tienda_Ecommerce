
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCargoDto } from './dto/create-cargo.dto.js';
import { UpdateCargoDto } from './dto/update-cargo.dto.js';

@Injectable()
export class CargosService {
  constructor(private readonly prisma: PrismaService) { }

  // Crear un cargo
  async create(createCargoDto: CreateCargoDto) {
    const nombre = createCargoDto.nombre.trim();

    if (!nombre) {
      throw new BadRequestException('El nombre del cargo es obligatorio');
    }

    try {
      return await this.prisma.cargo.create({
        data: { nombre },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  // Listar todos los cargos
  async findAll() {
    return this.prisma.cargo.findMany({
      include: {
        _count: {
          select: { personal: true },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  // Buscar un cargo por ID
  async findOne(id: number) {
    const cargo = await this.prisma.cargo.findUnique({
      where: { id },
      include: {
        _count: {
          select: { personal: true },
        },
      },
    });

    if (!cargo) {
      throw new NotFoundException('Cargo no encontrado');
    }

    return cargo;
  }

  // Actualizar un cargo
  async update(id: number, updateCargoDto: UpdateCargoDto) {
    await this.findOne(id);

    const data: { nombre?: string } = {};

    if (updateCargoDto.nombre !== undefined) {
      const nombre = updateCargoDto.nombre.trim();

      if (!nombre) {
        throw new BadRequestException('El nombre del cargo es obligatorio');
      }

      data.nombre = nombre;
    }

    try {
      return await this.prisma.cargo.update({
        where: { id },
        data,
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  // Eliminar un cargo
  async remove(id: number) {
    await this.findOne(id);

    const personalAsignado = await this.prisma.personal.count({
      where: { cargoId: id },
    });

    if (personalAsignado > 0) {
      throw new BadRequestException(
        'No se puede eliminar este cargo porque tiene personal asignado',
      );
    }

    return this.prisma.cargo.delete({
      where: { id },
    });
  }

  // Controlar nombres duplicados
  private handlePrismaError(error: unknown): never {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Ya existe un cargo con ese nombre');
    }

    throw error;
  }
}
