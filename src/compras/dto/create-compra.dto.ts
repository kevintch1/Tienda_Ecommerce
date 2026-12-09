import {
    IsInt,
    IsOptional,
    IsString,
    IsNotEmpty,
    MaxLength,
    IsArray,
    ArrayMinSize,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { CreateDetalleCompraDto } from './create-detalle-compra.dto.js';

export class CreateCompraDto {
    @IsInt()
    proveedorId: number;

    @IsInt()
    almacenId: number;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    observacion?: string;

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => CreateDetalleCompraDto)
    detalles: CreateDetalleCompraDto[];
}