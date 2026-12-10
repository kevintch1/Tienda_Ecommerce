import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { MetodoPago, TipoEntrega } from '../../../generated/prisma/client.js';

export class CrearPedidoDto {
    @IsEnum(TipoEntrega)
    tipoEntrega: TipoEntrega;

    @IsOptional()
    @IsInt()
    @Min(1)
    direccionId?: number;

    @IsEnum(MetodoPago)
    metodoPago: MetodoPago;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    observacion?: string;
}
