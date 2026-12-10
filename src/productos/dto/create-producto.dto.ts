import {
    IsInt,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    MaxLength,
    Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProductoDto {
    @ApiProperty({
        description: 'Identificador de la categoría del producto',
        example: 1,
        minimum: 1,
    })
    @IsInt()
    @Min(1)
    categoriaId: number;

    @ApiProperty({
        description: 'Código SKU único del producto',
        example: 'PROD-001',
        maxLength: 50,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    sku: string;

    @ApiProperty({
        description: 'Nombre del producto',
        example: 'Teclado mecánico',
        maxLength: 150,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    nombre: string;

    @ApiPropertyOptional({
        description: 'Descripción del producto',
        example: 'Teclado mecánico con conexión USB',
        nullable: true,
    })
    @IsOptional()
    @IsString()
    descripcion?: string | null;

    @ApiProperty({
        description: 'Precio de costo del producto',
        example: 120.50,
        minimum: 0,
    })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    precioCosto: number;

    @ApiProperty({
        description: 'Precio de venta del producto',
        example: 180.00,
        minimum: 0,
    })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    precioVenta: number;
}