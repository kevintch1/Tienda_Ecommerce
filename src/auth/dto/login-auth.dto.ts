import {
    IsEmail,
    IsNotEmpty,
    IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginAuthDto {
    @ApiProperty({
        example: 'usuario@correo.com',
        description: 'Correo electrónico registrado.',
    })
    @IsEmail()
    email: string;

    @ApiProperty({
        example: 'Password123',
        description: 'Contraseña de la cuenta.',
    })
    @IsString()
    @IsNotEmpty()
    password: string;
}