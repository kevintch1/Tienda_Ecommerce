
import {
    IsBoolean,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

export class UpdateDireccionDto {
    @IsOptional()
    @IsString()
    @MaxLength(80)
    nombre?: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    direccion?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    ciudad?: string;

    @IsOptional()
    @IsString()
    @MaxLength(100)
    departamento?: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    referencia?: string;

    @IsOptional()
    @IsString()
    @MaxLength(20)
    telefono?: string;

    @IsOptional()
    @IsBoolean()
    predeterminada?: boolean;
}
