import {
    IsInt,
    IsPositive,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDetalleVentaDto {
    @ApiProperty({
        description: 'Identificador del producto vendido',
        example: 1,
        minimum: 1,
    })
    @IsInt()
    @IsPositive()
    productoId: number;

    @ApiProperty({
        description: 'Cantidad de unidades del producto',
        example: 2,
        minimum: 1,
    })
    @IsInt()
    @IsPositive()
    cantidad: number;
}