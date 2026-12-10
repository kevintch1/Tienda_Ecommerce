import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    Min,
} from 'class-validator';

export class CreateDetalleDevolucionDto {
    @ApiPropertyOptional({
        description: 'Identificador del detalle de venta relacionado',
        example: 1,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    detalleVentaId?: number;

    @ApiPropertyOptional({
        description: 'Identificador del detalle de pedido relacionado',
        example: 2,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    detallePedidoId?: number;

    @ApiProperty({
        description: 'Cantidad de unidades que se devuelven',
        example: 1,
        minimum: 1,
    })
    @IsInt()
    @Min(1)
    cantidad: number;

    @ApiPropertyOptional({
        description: 'Observación sobre el producto devuelto',
        example: 'Producto con defecto de fábrica',
        maxLength: 255,
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    observacion?: string;
}
