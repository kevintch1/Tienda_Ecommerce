import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import {
    EstadoCaja,
    Prisma,
} from '../../../generated/prisma/client.js';

import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateAperturaCajaDto } from '../dto/create-apertura-caja.dto.js';
import { CerrarAperturaCajaDto } from '../dto/cerrar-apertura-caja.dto.js';

@Injectable()
export class AperturasCajaService {
    constructor(private readonly prisma: PrismaService) { }

    async create(dto: CreateAperturaCajaDto, usuarioId: number) {
        return this.prisma.$transaction(async (tx) => {
            const caja = await tx.caja.findUnique({
                where: { id: dto.cajaId },
            });

            if (!caja || !caja.activa) {
                throw new NotFoundException(
                    'La caja no existe o está inactiva',
                );
            }

            const aperturaExistente = await tx.aperturaCaja.findFirst({
                where: {
                    cajaId: dto.cajaId,
                    estado: EstadoCaja.ABIERTA,
                },
            });

            if (aperturaExistente) {
                throw new ConflictException(
                    'Esta caja ya tiene una apertura activa',
                );
            }

            const apertura = await tx.aperturaCaja.create({
                data: {
                    cajaId: dto.cajaId,
                    usuarioId,
                    montoInicial: dto.montoInicial,
                    montoEsperado: dto.montoInicial,
                    estado: EstadoCaja.ABIERTA,
                },
                include: {
                    caja: true,
                },
            });

            return apertura;
        });
    }

    findAll() {
        return this.prisma.aperturaCaja.findMany({
            orderBy: { id: 'desc' },
            include: {
                caja: true,
                usuario: {
                    select: {
                        id: true,
                        email: true,
                    },
                },
            },
        });
    }

    async findOne(id: number) {
        const apertura = await this.prisma.aperturaCaja.findUnique({
            where: { id },
            include: {
                caja: true,
                usuario: {
                    select: {
                        id: true,
                        email: true,
                    },
                },
                ventas: {
                    orderBy: { id: 'desc' },
                },
            },
        });

        if (!apertura) {
            throw new NotFoundException(
                'La apertura de caja no existe',
            );
        }

        return apertura;
    }

    async cerrar(
        id: number,
        dto: CerrarAperturaCajaDto,
        usuarioId: number,
    ) {
        return this.prisma.$transaction(async (tx) => {
            const apertura = await tx.aperturaCaja.findUnique({
                where: { id },
            });

            if (!apertura) {
                throw new NotFoundException(
                    'La apertura de caja no existe',
                );
            }

            if (apertura.usuarioId !== usuarioId) {
                throw new ConflictException(
                    'Esta apertura no pertenece al usuario autenticado',
                );
            }

            if (apertura.estado !== EstadoCaja.ABIERTA) {
                throw new BadRequestException(
                    'Esta caja ya está cerrada',
                );
            }

            const montoReal = new Prisma.Decimal(dto.montoReal);
            const montoEsperado = new Prisma.Decimal(
                apertura.montoEsperado,
            );

            const diferencia = montoReal.minus(montoEsperado);

            return tx.aperturaCaja.update({
                where: { id },
                data: {
                    montoReal,
                    diferencia,
                    estado: EstadoCaja.CERRADA,
                    fechaCierre: new Date(),
                },
                include: {
                    caja: true,
                },
            });
        });
    }
}
