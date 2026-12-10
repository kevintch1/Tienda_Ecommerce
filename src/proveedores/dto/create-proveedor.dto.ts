import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProveedorDto {
    @ApiProperty({
        description: 'Nombre o razón social del proveedor',
        example: 'Distribuidora Central',
        maxLength: 120,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(120)
    nombre: string;

    @ApiPropertyOptional({
        description: 'Número de identificación tributaria del proveedor',
        example: '1234567890',
        maxLength: 30,
    })
    @IsOptional()
    @IsString()
    @MaxLength(30)
    nit?: string;

    @ApiPropertyOptional({
        description: 'Teléfono de contacto del proveedor',
        example: '70012345',
        maxLength: 20,
    })
    @IsOptional()
    @IsString()
    @MaxLength(20)
    telefono?: string;

    @ApiPropertyOptional({
        description: 'Correo electrónico del proveedor',
        example: 'contacto@distribuidora.com',
        maxLength: 150,
    })
    @IsOptional()
    @IsEmail()
    @MaxLength(150)
    email?: string;

    @ApiPropertyOptional({
        description: 'Dirección física del proveedor',
        example: 'Av. Principal, Montero',
        maxLength: 255,
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    direccion?: string;
}