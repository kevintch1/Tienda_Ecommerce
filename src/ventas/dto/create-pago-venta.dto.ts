import {
    IsEnum,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

import { MetodoPago } from '../../../generated/prisma/client.js';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePagoVentaDto {
    @ApiProperty({
        description: 'Método de pago utilizado en la venta',
        enum: MetodoPago,
        example: Object.values(MetodoPago)[0],
    })
    @IsEnum(MetodoPago)
    metodo: MetodoPago;

    @ApiPropertyOptional({
        description: 'Referencia de la transacción o comprobante',
        example: 'QR-VENTA-001',
        maxLength: 150,
    })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    referencia?: string;
}