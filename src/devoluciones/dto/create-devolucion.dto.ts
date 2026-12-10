import {
    ArrayMinSize,
    IsArray,
    IsBoolean,
    IsEnum,
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    Min,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import {
    MotivoDevolucion,
} from '../../../generated/prisma/client.js';

import { CreateDetalleDevolucionDto } from './create-detalle-devolucion.dto.js';

export class CreateDevolucionDto {
    @IsOptional()
    @IsInt()
    @Min(1)
    ventaId?: number;

    @IsOptional()
    @IsInt()
    @Min(1)
    pedidoId?: number;

    @IsEnum(MotivoDevolucion)
    motivo: MotivoDevolucion;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    descripcion?: string;

    @IsOptional()
    @IsBoolean()
    reintegraStock?: boolean;

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => CreateDetalleDevolucionDto)
    detalles: CreateDetalleDevolucionDto[];
}
