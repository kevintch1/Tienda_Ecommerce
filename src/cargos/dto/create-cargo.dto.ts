import {
    IsNotEmpty,
    IsString,
    MaxLength,
} from 'class-validator';

export class CreateCargoDto {
    @IsString({ message: 'El nombre debe ser un texto' })
    @IsNotEmpty({ message: 'El nombre del cargo es obligatorio' })
    @MaxLength(80, { message: 'El nombre no puede superar los 80 caracteres' })
    nombre: string;
}
