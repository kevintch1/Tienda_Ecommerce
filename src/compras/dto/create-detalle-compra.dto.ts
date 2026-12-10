import {
    IsInt,
    IsNumber,
    IsPositive,
    Max,
} from 'class-validator';

export class CreateDetalleCompraDto {
    @IsInt()
    @IsPositive()
    productoId: number;

    @IsInt()
    @IsPositive()
    cantidad: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @IsPositive()
    @Max(99999999.99)
    precioUnitario: number;
}