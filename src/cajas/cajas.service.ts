import {
    ConflictException,
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';

import { EstadoCaja } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCajaDto } from './dto/create-caja.dto.js';
import { UpdateCajaDto } from './dto/update-caja.dto.js';

@Injectable()
export class CajasService {
    constructor(private readonly prisma: PrismaService) { }

    async create(dto: CreateCajaDto) {
        try {
            return await this.prisma.caja.create({
                data: {
                    nombre: dto.nombre.trim(),
                    descripcion: dto.descripcion?.trim(),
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
                    'Ya existe una caja con ese nombre',
                );
            }
            throw error;
        }
    }

    findAll() {
        return this.prisma.caja.findMany({
            orderBy: { id: 'asc' },
            include: {
                _count: {
                    select: { aperturas: true },
                },
            },
        });
    }

    async findOne(id: number) {
        const caja = await this.prisma.caja.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { aperturas: true },
                },
            },
        });

        if (!caja) {
            throw new NotFoundException('La caja no existe');
        }

        return caja;
    }

    async update(id: number, dto: UpdateCajaDto) {
        await this.findOne(id);

        if (Object.keys(dto).length === 0) {
            throw new BadRequestException(
                'Debes enviar al menos un campo para actualizar',
            );
        }

        if (dto.nombre !== undefined && !dto.nombre.trim()) {
            throw new BadRequestException(
                'El nombre de la caja no puede estar vacío',
            );
        }

        if (dto.activa === false) {
            const aperturaAbierta =
                await this.prisma.aperturaCaja.findFirst({
                    where: {
                        cajaId: id,
                        estado: EstadoCaja.ABIERTA,
                    },
                });

            if (aperturaAbierta) {
                throw new ConflictException(
                    'No puedes desactivar una caja que tiene una apertura activa',
                );
            }
        }

        try {
            return await this.prisma.caja.update({
                where: { id },
                data: {
                    ...(dto.nombre !== undefined && {
                        nombre: dto.nombre.trim(),
                    }),
                    ...(dto.descripcion !== undefined && {
                        descripcion: dto.descripcion.trim(),
                    }),
                    ...(dto.activa !== undefined && {
                        activa: dto.activa,
                    }),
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
                    'Ya existe una caja con ese nombre',
                );
            }
            throw error;
        }
    }

    async remove(id: number) {
        const caja = await this.findOne(id);

        if (!caja.activa) {
            throw new BadRequestException('La caja ya está inactiva');
        }

        const aperturaAbierta =
            await this.prisma.aperturaCaja.findFirst({
                where: {
                    cajaId: id,
                    estado: EstadoCaja.ABIERTA,
                },
            });

        if (aperturaAbierta) {
            throw new ConflictException(
                'No puedes desactivar una caja que tiene una apertura activa',
            );
        }

        return this.prisma.caja.update({
            where: { id },
            data: { activa: false },
        });
    }
}
