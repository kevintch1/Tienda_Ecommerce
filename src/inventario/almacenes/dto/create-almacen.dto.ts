import {
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

import { TipoAlmacen } from '../../../../generated/prisma/client.js';

export class CreateAlmacenDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    @IsEnum(TipoAlmacen)
    tipo: TipoAlmacen;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    direccion?: string;
}
