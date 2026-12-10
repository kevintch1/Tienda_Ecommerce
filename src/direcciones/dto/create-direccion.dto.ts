
import {
    IsBoolean,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

export class CreateDireccionDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(80)
    nombre: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    direccion: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    ciudad: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    departamento: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    referencia?: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    telefono: string;

    @IsOptional()
    @IsBoolean()
    predeterminada?: boolean;
}
