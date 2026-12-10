import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateClienteDto } from './dto/update-cliente.dto.js';

@Injectable()
export class ClientesService {
  constructor(private readonly prisma: PrismaService) { }

  private async obtenerRolCliente() {
    const rol = await this.prisma.rol.findUnique({
      where: { nombre: 'CLIENTE' },
    });

    if (!rol) {
      throw new NotFoundException('No existe el rol CLIENTE');
    }

    return rol;
  }

  async findAll() {
    const rol = await this.obtenerRolCliente();

    return this.prisma.usuario.findMany({
      where: {
        rolId: rol.id,
      },
      select: {
        id: true,
        nombre: true,
        email: true,
        activo: true,
        rol: {
          select: {
            id: true,
            nombre: true,
          },
        },
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        id: 'asc',
      },
    });
  }

  async findOne(id: number) {
    const rol = await this.obtenerRolCliente();

    const cliente = await this.prisma.usuario.findFirst({
      where: {
        id,
        rolId: rol.id,
      },
      select: {
        id: true,
        nombre: true,
        email: true,
        activo: true,
        rol: {
          select: {
            id: true,
            nombre: true,
          },
        },
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado');
    }

    return cliente;
  }

  async update(id: number, dto: UpdateClienteDto) {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException(
        'Debes enviar al menos un campo para actualizar',
      );
    }

    await this.findOne(id);

    try {
      return await this.prisma.usuario.update({
        where: { id },
        data: dto,
        select: {
          id: true,
          nombre: true,
          email: true,
          activo: true,
          rol: {
            select: {
              id: true,
              nombre: true,
            },
          },
          createdAt: true,
          updatedAt: true,
        },
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'El correo electronico ya esta registrado',
        );
      }

      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.usuario.update({
      where: { id },
      data: { activo: false },
      select: {
        id: true,
        nombre: true,
        email: true,
        activo: true,
      },
    });
  }

  async activar(id: number) {
    await this.findOne(id);

    return this.prisma.usuario.update({
      where: { id },
      data: { activo: true },
      select: {
        id: true,
        nombre: true,
        email: true,
        activo: true,
        rol: {
          select: {
            id: true,
            nombre: true,
          },
        },
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}
