import {
    IsEnum,
    IsNumber,
    IsOptional,
    IsString,
    IsPositive,
    Max,
    MaxLength,
} from 'class-validator';

import { MetodoPago } from '../../../generated/prisma/client.js';

export class CreatePagoVentaDto {
    @IsEnum(MetodoPago)
    metodo: MetodoPago;

    @IsOptional()
    @IsString()
    @MaxLength(150)
    referencia?: string;
}