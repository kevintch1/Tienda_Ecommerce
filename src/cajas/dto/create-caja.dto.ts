import {
    IsString,
    IsNotEmpty,
    IsOptional,
    MaxLength,
} from 'class-validator';

export class CreateCajaDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(80)
    nombre: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    descripcion?: string;
}
