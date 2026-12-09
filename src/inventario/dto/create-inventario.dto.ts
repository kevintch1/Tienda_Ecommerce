import {
    IsInt,
    IsPositive,
} from 'class-validator';

export class CreateInventarioDto {
    @IsInt()
    @IsPositive()
    productoId: number;

    @IsInt()
    @IsPositive()
    almacenId: number;
}