
import {
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    MaxLength,
    Min,
} from 'class-validator';

export class CreateProductoDto {
    @IsInt()
    @Min(1)
    categoriaId: number;

    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    sku: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    nombre: string;

    @IsOptional()
    @IsString()
    descripcion?: string | null;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    precioCosto: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    precioVenta: number;
}
