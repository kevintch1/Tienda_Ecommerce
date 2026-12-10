import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateAlmacenDto } from './dto/create-almacen.dto.js';
import { UpdateAlmacenDto } from './dto/update-almacen.dto.js';

@Injectable()
export class AlmacenesService {
    constructor(private readonly prisma: PrismaService) { }

    async create(createAlmacenDto: CreateAlmacenDto) {
        const nombre = createAlmacenDto.nombre.trim();

        if (!nombre) {
            throw new BadRequestException('El nombre del almacén es obligatorio');
        }

        try {
            return await this.prisma.almacen.create({
                data: {
                    nombre,
                    tipo: createAlmacenDto.tipo,
                    direccion: createAlmacenDto.direccion?.trim() || null,
                },
            });
        } catch (error) {
            if (
                error &&
                typeof error === 'object' &&
                'code' in error &&
                error.code === 'P2002'
            ) {
                throw new ConflictException('El almacén ya existe');
            }

            throw error;
        }
    }

    async findAll() {
        return this.prisma.almacen.findMany({
            include: {
                _count: {
                    select: {
                        inventarios: true,
                        ventas: true,
                        compras: true,
                    },
                },
            },
            orderBy: {
                id: 'asc',
            },
        });
    }

    async findOne(id: number) {
        const almacen = await this.prisma.almacen.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        inventarios: true,
                        ventas: true,
                        compras: true,
                    },
                },
            },
        });

        if (!almacen) {
            throw new NotFoundException('Almacén no encontrado');
        }

        return almacen;
    }

    async update(id: number, updateAlmacenDto: UpdateAlmacenDto) {
        await this.findOne(id);

        if (Object.keys(updateAlmacenDto).length === 0) {
            throw new BadRequestException(
                'Debes enviar al menos un campo para actualizar',
            );
        }

        const data: {
            nombre?: string;
            tipo?: UpdateAlmacenDto['tipo'];
            direccion?: string | null;
            activo?: boolean;
        } = {};

        if (updateAlmacenDto.nombre !== undefined) {
            const nombre = updateAlmacenDto.nombre.trim();

            if (!nombre) {
                throw new BadRequestException(
                    'El nombre del almacén no puede estar vacío',
                );
            }

            data.nombre = nombre;
        }

        if (updateAlmacenDto.tipo !== undefined) {
            data.tipo = updateAlmacenDto.tipo;
        }

        if (updateAlmacenDto.direccion !== undefined) {
            data.direccion = updateAlmacenDto.direccion.trim() || null;
        }

        if (updateAlmacenDto.activo !== undefined) {
            data.activo = updateAlmacenDto.activo;
        }

        try {
            return await this.prisma.almacen.update({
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
                throw new ConflictException('El almacén ya existe');
            }

            throw error;
        }
    }

    async remove(id: number) {
        const almacen = await this.findOne(id);

        if (!almacen.activo) {
            throw new BadRequestException('El almacén ya está desactivado');
        }

        return this.prisma.almacen.update({
            where: { id },
            data: {
                activo: false,
            },
        });
    }
}
