import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { MetodoPago, TipoEntrega } from '../../../generated/prisma/client.js';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CrearPedidoDto {
    @ApiProperty({
        description: 'Modalidad de entrega del pedido',
        enum: TipoEntrega,
        example: Object.values(TipoEntrega)[0],
    })
    @IsEnum(TipoEntrega)
    tipoEntrega: TipoEntrega;

    @ApiPropertyOptional({
        description: 'Identificador de la dirección de entrega',
        example: 1,
        minimum: 1,
    })
    @IsOptional()
    @IsInt()
    @Min(1)
    direccionId?: number;

    @ApiProperty({
        description: 'Método de pago seleccionado',
        enum: MetodoPago,
        example: Object.values(MetodoPago)[0],
    })
    @IsEnum(MetodoPago)
    metodoPago: MetodoPago;

    @ApiPropertyOptional({
        description: 'Observaciones adicionales del pedido',
        example: 'Entregar en horario de la tarde',
        maxLength: 255,
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    observacion?: string;
}