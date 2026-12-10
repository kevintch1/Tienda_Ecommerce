import { ApiProperty } from '@nestjs/swagger';
import {
    IsNotEmpty,
    IsString,
    MaxLength,
} from 'class-validator';

export class CreateCargoDto {
    @ApiProperty({
        description: 'Nombre del cargo del personal',
        example: 'Vendedor',
        maxLength: 80,
    })
    @IsString({ message: 'El nombre debe ser un texto' })
    @IsNotEmpty({ message: 'El nombre del cargo es obligatorio' })
    @MaxLength(80, { message: 'El nombre no puede superar los 80 caracteres' })
    nombre: string;
}
