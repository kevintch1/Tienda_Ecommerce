import { IsInt, IsPositive } from 'class-validator';
export class AgregarProductoDto {
    @IsInt()
    @IsPositive()
    productoId: number;

    @IsInt()
    @IsPositive()
    cantidad: number;
}

