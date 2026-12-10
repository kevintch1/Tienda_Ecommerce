import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    ArrayMinSize,
    IsArray,
    IsBoolean,
    IsEnum,
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    Min,
    ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

import { MotivoDevolucion } from '../../../generated/prisma/client.js';
import { CreateDetalleDevolucionDto } from './create-detalle-devolucion.dto.js';

export class CreateDevolucionDto {
    @ApiPropertyOptional({
        description: 'Identificador de la venta relacionada, si corresponde',
        example: 1,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    ventaId?: number;

    @ApiPropertyOptional({
        description: 'Identificador del pedido relacionado, si corresponde',
        example: 2,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    pedidoId?: number;

    @ApiProperty({
        description: 'Motivo de la devolución',
        enum: MotivoDevolucion,
        example: 'PRODUCTO_DEFECTUOSO',
    })
    @IsEnum(MotivoDevolucion)
    motivo: MotivoDevolucion;

    @ApiPropertyOptional({
        description: 'Descripción adicional de la devolución',
        example: 'El producto llegó dañado',
        maxLength: 255,
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    descripcion?: string;

    @ApiPropertyOptional({
        description: 'Indica si los productos devueltos deben reintegrarse al inventario',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    reintegraStock?: boolean;

    @ApiProperty({
        description: 'Productos y cantidades que forman parte de la devolución',
        type: [CreateDetalleDevolucionDto],
        example: [
            {
                detalleVentaId: 1,
                cantidad: 1,
                observacion: 'Producto defectuoso',
            },
        ],
    })
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => CreateDetalleDevolucionDto)
    detalles: CreateDetalleDevolucionDto[];
}
