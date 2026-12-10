import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    IsArray,
    ArrayMinSize,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { CreateDetalleCompraDto } from './create-detalle-compra.dto.js';

export class CreateCompraDto {
    @ApiProperty({
        description: 'Identificador del proveedor',
        example: 1,
    })
    @IsInt()
    proveedorId: number;

    @ApiProperty({
        description: 'Identificador del almacén que recibirá los productos',
        example: 1,
    })
    @IsInt()
    almacenId: number;

    @ApiPropertyOptional({
        description: 'Observaciones de la compra',
        example: 'Reposición de mercadería',
        maxLength: 255,
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    observacion?: string;

    @ApiProperty({
        description: 'Lista de productos incluidos en la compra',
        type: [CreateDetalleCompraDto],
        example: [
            {
                productoId: 1,
                cantidad: 10,
                precioUnitario: 25.50,
            },
        ],
    })
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => CreateDetalleCompraDto)
    detalles: CreateDetalleCompraDto[];
}
