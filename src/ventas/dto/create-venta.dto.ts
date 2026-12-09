import {
    IsInt,
    IsPositive,
    IsArray,
    ArrayMinSize,
    ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';
import { CreateDetalleVentaDto } from './create-detalle-venta.dto.js';
import { CreatePagoVentaDto } from './create-pago-venta.dto.js';

export class CreateVentaDto {
    @IsInt()
    @IsPositive()
    aperturaCajaId: number;

    @IsInt()
    @IsPositive()
    almacenId: number;

    @ValidateNested()
    @Type(() => CreatePagoVentaDto)
    pago: CreatePagoVentaDto;

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => CreateDetalleVentaDto)
    detalles: CreateDetalleVentaDto[];
}
