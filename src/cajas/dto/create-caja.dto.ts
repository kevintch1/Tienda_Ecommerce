import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsString,
    IsNotEmpty,
    IsOptional,
    MaxLength,
} from 'class-validator';

export class CreateCajaDto {
    @ApiProperty({
        description: 'Nombre identificativo de la caja',
        example: 'Caja principal',
        maxLength: 80,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(80)
    nombre: string;

    @ApiPropertyOptional({
        description: 'Descripción de la caja',
        example: 'Caja principal del área de ventas',
        maxLength: 255,
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    descripcion?: string;
}
