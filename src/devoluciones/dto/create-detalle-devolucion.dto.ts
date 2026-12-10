import {
    IsInt,
    IsOptional,
    IsString,
    MaxLength,
    Min,
} from 'class-validator';

export class CreateDetalleDevolucionDto {
    @IsOptional()
    @IsInt()
    @Min(1)
    detalleVentaId?: number;

    @IsOptional()
    @IsInt()
    @Min(1)
    detallePedidoId?: number;

    @IsInt()
    @Min(1)
    cantidad: number;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    observacion?: string;
}
