import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDireccionDto } from './dto/create-direccion.dto.js';
import { UpdateDireccionDto } from './dto/update-direccion.dto.js';

@Injectable()
export class DireccionesService {
  constructor(private readonly prisma: PrismaService) { }

  private async verificarCliente(usuarioId: number) {
    const cliente = await this.prisma.usuario.findFirst({
      where: {
        id: usuarioId,
        activo: true,
        rol: {
          nombre: 'CLIENTE',
        },
      },
    });

    if (!cliente) {
      throw new NotFoundException('Cliente no encontrado o inactivo');
    }
  }

  private async buscarDireccion(id: number, usuarioId: number) {
    const direccion = await this.prisma.direccion.findFirst({
      where: {
        id,
        usuarioId,
      },
    });

    if (!direccion) {
      throw new NotFoundException('Dirección no encontrada');
    }

    return direccion;
  }

  async create(usuarioId: number, dto: CreateDireccionDto) {
    await this.verificarCliente(usuarioId);

    return this.prisma.$transaction(async (tx) => {
      if (dto.predeterminada) {
        await tx.direccion.updateMany({
          where: { usuarioId },
          data: { predeterminada: false },
        });
      }

      const tieneDireccion = await tx.direccion.count({
        where: { usuarioId },
      });

      return tx.direccion.create({
        data: {
          ...dto,
          predeterminada: dto.predeterminada ?? tieneDireccion === 0,
          usuarioId,
        },
      });
    });
  }

  async findAll(usuarioId: number) {
    await this.verificarCliente(usuarioId);

    return this.prisma.direccion.findMany({
      where: { usuarioId },
      orderBy: [
        { predeterminada: 'desc' },
        { id: 'asc' },
      ],
    });
  }

  async findOne(id: number, usuarioId: number) {
    await this.verificarCliente(usuarioId);
    return this.buscarDireccion(id, usuarioId);
  }

  async update(
    id: number,
    usuarioId: number,
    dto: UpdateDireccionDto,
  ) {
    await this.verificarCliente(usuarioId);
    await this.buscarDireccion(id, usuarioId);

    if (Object.keys(dto).length === 0) {
      throw new BadRequestException(
        'Debes enviar al menos un campo para actualizar',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.predeterminada === true) {
        await tx.direccion.updateMany({
          where: { usuarioId },
          data: { predeterminada: false },
        });
      }

      return tx.direccion.update({
        where: { id },
        data: dto,
      });
    });
  }

  async remove(id: number, usuarioId: number) {
    await this.verificarCliente(usuarioId);
    const direccion = await this.buscarDireccion(id, usuarioId);

    return this.prisma.$transaction(async (tx) => {
      await tx.direccion.delete({
        where: { id },
      });

      if (direccion.predeterminada) {
        const siguiente = await tx.direccion.findFirst({
          where: { usuarioId },
          orderBy: { id: 'asc' },
        });

        if (siguiente) {
          await tx.direccion.update({
            where: { id: siguiente.id },
            data: { predeterminada: true },
          });
        }
      }

      return {
        message: 'Dirección eliminada correctamente',
      };
    });
  }

  async marcarPredeterminada(id: number, usuarioId: number) {
    await this.verificarCliente(usuarioId);
    await this.buscarDireccion(id, usuarioId);

    return this.prisma.$transaction(async (tx) => {
      await tx.direccion.updateMany({
        where: { usuarioId },
        data: { predeterminada: false },
      });

      return tx.direccion.update({
        where: { id },
        data: { predeterminada: true },
      });
    });
  }
}
