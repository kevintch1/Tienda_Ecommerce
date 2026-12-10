import {
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePersonalDto {
    @ApiProperty({
        description: 'Identificador del cargo asignado al personal',
        example: 1,
        minimum: 1,
    })
    @IsInt()
    @Min(1)
    cargoId: number;

    @ApiPropertyOptional({
        description: 'Identificador del usuario asociado al personal',
        example: 2,
        nullable: true,
        minimum: 1,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    usuarioId?: number | null;

    @ApiProperty({
        description: 'Nombre del integrante del personal',
        example: 'Carlos',
        maxLength: 100,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    @ApiProperty({
        description: 'Apellido del integrante del personal',
        example: 'Mendoza',
        maxLength: 100,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    apellido: string;

    @ApiPropertyOptional({
        description: 'Número de teléfono de contacto',
        example: '70012345',
        maxLength: 25,
        nullable: true,
    })
    @IsOptional()
    @IsString()
    @MaxLength(25)
    telefono?: string | null;
}