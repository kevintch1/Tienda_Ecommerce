
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePersonalDto } from './dto/create-personal.dto.js';
import { UpdatePersonalDto } from './dto/update-personal.dto.js';

@Injectable()
export class PersonalService {
  constructor(private readonly prisma: PrismaService) { }

  // Crear personal
  async create(createPersonalDto: CreatePersonalDto) {
    const nombre = createPersonalDto.nombre.trim();
    const apellido = createPersonalDto.apellido.trim();

    if (!nombre || !apellido) {
      throw new BadRequestException(
        'El nombre y apellido son obligatorios',
      );
    }

    // Comprobar que exista el cargo
    const cargo = await this.prisma.cargo.findUnique({
      where: { id: createPersonalDto.cargoId },
    });

    if (!cargo) {
      throw new NotFoundException('El cargo indicado no existe');
    }

    // Comprobar que exista el usuario, si fue proporcionado
    if (createPersonalDto.usuarioId != null) {
      const usuario = await this.prisma.usuario.findUnique({
        where: { id: createPersonalDto.usuarioId },
      });

      if (!usuario) {
        throw new NotFoundException('El usuario indicado no existe');
      }
    }

    try {
      return await this.prisma.personal.create({
        data: {
          ...createPersonalDto,
          nombre,
          apellido,
        },
        include: {
          cargo: {
            select: { id: true, nombre: true },
          },
          usuario: {
            select: {
              id: true,
              nombre: true,
              email: true,
              activo: true,
            },
          },
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  // Listar personal
  async findAll() {
    return this.prisma.personal.findMany({
      include: {
        cargo: {
          select: { id: true, nombre: true },
        },
        usuario: {
          select: {
            id: true,
            nombre: true,
            email: true,
            activo: true,
          },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  // Buscar personal por ID
  async findOne(id: number) {
    const personal = await this.prisma.personal.findUnique({
      where: { id },
      include: {
        cargo: {
          select: { id: true, nombre: true },
        },
        usuario: {
          select: {
            id: true,
            nombre: true,
            email: true,
            activo: true,
          },
        },
      },
    });

    if (!personal) {
      throw new NotFoundException('Registro de personal no encontrado');
    }

    return personal;
  }

  // Actualizar personal
  async update(id: number, updatePersonalDto: UpdatePersonalDto) {
    await this.findOne(id);

    if (Object.keys(updatePersonalDto).length === 0) {
      throw new BadRequestException(
        'Debes enviar al menos un campo para actualizar',
      );
    }

    if (updatePersonalDto.cargoId !== undefined) {
      const cargo = await this.prisma.cargo.findUnique({
        where: { id: updatePersonalDto.cargoId },
      });

      if (!cargo) {
        throw new NotFoundException('El cargo indicado no existe');
      }
    }

    if (updatePersonalDto.usuarioId != null) {
      const usuario = await this.prisma.usuario.findUnique({
        where: { id: updatePersonalDto.usuarioId },
      });

      if (!usuario) {
        throw new NotFoundException('El usuario indicado no existe');
      }
    }

    const data = { ...updatePersonalDto };

    if (data.nombre !== undefined) {
      data.nombre = data.nombre.trim();

      if (!data.nombre) {
        throw new BadRequestException('El nombre no puede estar vacío');
      }
    }

    if (data.apellido !== undefined) {
      data.apellido = data.apellido.trim();

      if (!data.apellido) {
        throw new BadRequestException('El apellido no puede estar vacío');
      }
    }

    try {
      return await this.prisma.personal.update({
        where: { id },
        data,
        include: {
          cargo: {
            select: { id: true, nombre: true },
          },
          usuario: {
            select: {
              id: true,
              nombre: true,
              email: true,
              activo: true,
            },
          },
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  // Desactivar personal (eliminación lógica)
  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.personal.update({
      where: { id },
      data: { activo: false },
      select: {
        id: true,
        nombre: true,
        apellido: true,
        activo: true,
      },
    });
  }

  // Controlar errores de Prisma
  private handlePrismaError(error: unknown): never {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(
        'El usuario ya está asignado a otro registro de personal',
      );
    }

    throw error;
  }
}
