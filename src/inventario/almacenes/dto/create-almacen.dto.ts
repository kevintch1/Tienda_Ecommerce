import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

import { TipoAlmacen } from '../../../../generated/prisma/client.js';

export class CreateAlmacenDto {
    @ApiProperty({
        description: 'Nombre del almacén',
        example: 'Almacén principal',
        maxLength: 100,
    })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    @ApiProperty({
        description: 'Tipo de almacén',
        enum: TipoAlmacen,
        example: 'PRINCIPAL',
    })
    @IsEnum(TipoAlmacen)
    tipo: TipoAlmacen;

    @ApiPropertyOptional({
        description: 'Dirección física del almacén',
        example: 'Zona central, Montero',
        maxLength: 255,
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    direccion?: string;
}
