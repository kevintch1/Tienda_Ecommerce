import {
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

export class ActualizarPagoDto {
    @IsOptional()
    @IsString()
    @MaxLength(150)
    referencia?: string;
}

