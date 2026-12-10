import { ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsEmail,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class UpdateClienteDto {
    @ApiPropertyOptional({
        description: 'Nombre del cliente',
        example: 'Juan Pérez',
        minLength: 1,
        maxLength: 100,
    })
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(100)
    nombre?: string;

    @ApiPropertyOptional({
        description: 'Correo electrónico del cliente',
        example: 'juan@example.com',
        maxLength: 250,
    })
    @IsOptional()
    @IsEmail()
    @MaxLength(250)
    email?: string;
}
