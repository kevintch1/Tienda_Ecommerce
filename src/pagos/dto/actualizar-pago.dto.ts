import {
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ActualizarPagoDto {
    @ApiPropertyOptional({
        description: 'Referencia de la transacción o comprobante de pago',
        example: 'QR-2026-00125',
        maxLength: 150,
    })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    referencia?: string;
}