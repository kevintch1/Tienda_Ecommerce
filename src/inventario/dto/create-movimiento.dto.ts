import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsEnum,
    IsInt,
    IsOptional,
    IsString,
    IsPositive,
    MaxLength,
} from 'class-validator';

import { TipoMovimiento } from '../../../generated/prisma/client.js';

export class CreateMovimientoDto {
    @ApiProperty({
        description: 'Tipo de movimiento de inventario',
        enum: TipoMovimiento,
        example: 'ENTRADA',
    })
    @IsEnum(TipoMovimiento)
    tipo: TipoMovimiento;

    @ApiProperty({
        description: 'Identificador del producto involucrado',
        example: 1,
    })
    @IsInt()
    @IsPositive()
    productoId: number;

    @ApiProperty({
        description: 'Cantidad de unidades del movimiento',
        example: 10,
        minimum: 1,
    })
    @IsInt()
    @IsPositive()
    cantidad: number;

    @ApiPropertyOptional({
        description: 'Almacén de origen, cuando corresponda',
        example: 1,
    })
    @IsOptional()
    @IsInt()
    @IsPositive()
    almacenOrigenId?: number;

    @ApiPropertyOptional({
        description: 'Almacén de destino, cuando corresponda',
        example: 2,
    })
    @IsOptional()
    @IsInt()
    @IsPositive()
    almacenDestinoId?: number;

    @ApiPropertyOptional({
        description: 'Referencia del movimiento',
        example: 'COMPRA-001',
        maxLength: 100,
    })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    referencia?: string;

    @ApiPropertyOptional({
        description: 'Observaciones del movimiento',
        example: 'Ingreso de mercadería al almacén',
        maxLength: 255,
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    observacion?: string;
}
