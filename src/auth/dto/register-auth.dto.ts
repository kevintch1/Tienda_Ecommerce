import {
    IsEmail,
    IsNotEmpty,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterAuthDto {
    @ApiProperty({
        example: 'Kevin Troche',
        description: 'Nombre completo del usuario.',
        maxLength: 100,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    @ApiProperty({
        example: 'usuario@correo.com',
        description: 'Correo electrónico del usuario.',
        maxLength: 250,
    })
    @IsEmail()
    @MaxLength(250)
    email: string;

    @ApiProperty({
        example: 'Password123',
        description: 'Contraseña de mínimo 8 y máximo 72 caracteres.',
        minLength: 8,
        maxLength: 72,
    })
    @IsString()
    @MinLength(8)
    @MaxLength(72)
    password: string;
}
