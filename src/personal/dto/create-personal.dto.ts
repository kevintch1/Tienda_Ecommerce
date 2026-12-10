import {
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
    Min,
} from 'class-validator';

export class CreatePersonalDto {
    @IsInt()
    @Min(1)
    cargoId: number;

    @IsOptional()
    @IsInt()
    @Min(1)
    usuarioId?: number | null;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    apellido: string;

    @IsOptional()
    @IsString()
    @MaxLength(25)
    telefono?: string | null;
}
