
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCategoriaDto } from './dto/create-categoria.dto.js';
import { UpdateCategoriaDto } from './dto/update-categoria.dto.js';

@Injectable()
export class CategoriasService {
  constructor(private readonly prisma: PrismaService) { }

  async create(createCategoriaDto: CreateCategoriaDto) {
    const nombre = createCategoriaDto.nombre.trim();

    if (!nombre) {
      throw new BadRequestException('El nombre de la categoría es obligatorio');
    }

    try {
      return await this.prisma.categoria.create({
        data: {
          ...createCategoriaDto,
          nombre,
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async findAll() {
    return this.prisma.categoria.findMany({
      include: {
        _count: {
          select: { productos: true },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const categoria = await this.prisma.categoria.findUnique({
      where: { id },
      include: {
        _count: {
          select: { productos: true },
        },
      },
    });

    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }

    return categoria;
  }

  async update(id: number, updateCategoriaDto: UpdateCategoriaDto) {
    await this.findOne(id);

    if (Object.keys(updateCategoriaDto).length === 0) {
      throw new BadRequestException('Debes enviar al menos un campo para actualizar');
    }

    const data = { ...updateCategoriaDto };

    if (data.nombre !== undefined) {
      data.nombre = data.nombre.trim();

      if (!data.nombre) {
        throw new BadRequestException('El nombre de la categoría es obligatorio');
      }
    }

    try {
      return await this.prisma.categoria.update({
        where: { id },
        data,
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    const productos = await this.prisma.producto.count({
      where: { categoriaId: id },
    });

    if (productos > 0) {
      throw new BadRequestException(
        'No se puede eliminar esta categoría porque tiene productos asociados',
      );
    }

    return this.prisma.categoria.delete({
      where: { id },
    });
  }

  private handlePrismaError(error: unknown): never {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('Ya existe una categoría con ese nombre');
    }

    throw error;
  }
}
