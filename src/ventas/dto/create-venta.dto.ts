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
import { ApiProperty } from '@nestjs/swagger';

export class CreateVentaDto {
    @ApiProperty({
        description: 'Identificador de la apertura de caja activa',
        example: 1,
        minimum: 1,
    })
    @IsInt()
    @IsPositive()
    aperturaCajaId: number;

    @ApiProperty({
        description: 'Identificador del almacén donde se realiza la venta',
        example: 1,
        minimum: 1,
    })
    @IsInt()
    @IsPositive()
    almacenId: number;

    @ApiProperty({
        description: 'Información del pago de la venta',
        type: CreatePagoVentaDto,
    })
    @ValidateNested()
    @Type(() => CreatePagoVentaDto)
    pago: CreatePagoVentaDto;

    @ApiProperty({
        description: 'Productos y cantidades incluidos en la venta',
        type: [CreateDetalleVentaDto],
        example: [
            { productoId: 1, cantidad: 2 },
        ],
    })
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => CreateDetalleVentaDto)
    detalles: CreateDetalleVentaDto[];
}