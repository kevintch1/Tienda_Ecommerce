import { ApiProperty } from '@nestjs/swagger';
import {
    IsInt,
    IsNumber,
    IsPositive,
    Max,
} from 'class-validator';

export class CreateDetalleCompraDto {
    @ApiProperty({
        description: 'Identificador del producto',
        example: 1,
    })
    @IsInt()
    @IsPositive()
    productoId: number;

    @ApiProperty({
        description: 'Cantidad de unidades compradas',
        example: 10,
        minimum: 1,
    })
    @IsInt()
    @IsPositive()
    cantidad: number;

    @ApiProperty({
        description: 'Precio unitario de compra',
        example: 25.50,
        minimum: 0,
        maximum: 99999999.99,
    })
    @IsNumber({ maxDecimalPlaces: 2 })
    @IsPositive()
    @Max(99999999.99)
    precioUnitario: number;
}
