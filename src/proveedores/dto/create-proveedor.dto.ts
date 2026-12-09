import {
    IsEmail,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

export class CreateProveedorDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(120)
    nombre: string;

    @IsOptional()
    @IsString()
    @MaxLength(30)
    nit?: string;

    @IsOptional()
    @IsString()
    @MaxLength(20)
    telefono?: string;

    @IsOptional()
    @IsEmail()
    @MaxLength(150)
    email?: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    direccion?: string;
}