import {
    IsEnum,
    IsInt,
    IsOptional,
    IsString,
    IsPositive,
    MaxLength,
} from 'class-validator';

import { TipoMovimiento } from '../../../generated/prisma/client.js';

export class CreateMovimientoDto {
    @IsEnum(TipoMovimiento)
    tipo: TipoMovimiento;

    @IsInt()
    @IsPositive()
    productoId: number;

    @IsInt()
    @IsPositive()
    cantidad: number;

    @IsOptional()
    @IsInt()
    @IsPositive()
    almacenOrigenId?: number;

    @IsOptional()
    @IsInt()
    @IsPositive()
    almacenDestinoId?: number;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    referencia?: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    observacion?: string;
}
