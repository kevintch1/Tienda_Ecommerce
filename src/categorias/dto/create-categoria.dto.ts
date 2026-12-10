import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsBoolean,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

export class CreateCategoriaDto {
    @ApiProperty({
        description: 'Nombre de la categoría',
        example: 'Electrónica',
        maxLength: 100,
    })
    @IsString({ message: 'El nombre debe ser un texto' })
    @IsNotEmpty({ message: 'El nombre de la categoría es obligatorio' })
    @MaxLength(100, { message: 'El nombre no puede superar los 100 caracteres' })
    nombre: string;

    @ApiPropertyOptional({
        description: 'Descripción de la categoría',
        example: 'Productos tecnológicos y accesorios',
        maxLength: 255,
        nullable: true,
    })
    @IsOptional()
    @IsString({ message: 'La descripción debe ser un texto' })
    @MaxLength(255, { message: 'La descripción no puede superar los 255 caracteres' })
    descripcion?: string | null;

    @ApiPropertyOptional({
        description: 'Indica si la categoría está activa',
        example: true,
    })
    @IsOptional()
    @IsBoolean({ message: 'El campo activa debe ser verdadero o falso' })
    activa?: boolean;
}
