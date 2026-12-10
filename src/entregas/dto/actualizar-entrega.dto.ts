import { ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsEnum,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

import { EstadoEntrega } from '../../../generated/prisma/client.js';

export class ActualizarEntregaDto {
    @ApiPropertyOptional({
        description: 'Nuevo estado de la entrega',
        enum: EstadoEntrega,
        example: 'EN_CAMINO',
    })
    @IsOptional()
    @IsEnum(EstadoEntrega)
    estado?: EstadoEntrega;

    @ApiPropertyOptional({
        description: 'Observaciones sobre la entrega',
        example: 'El pedido está en camino al domicilio',
        maxLength: 255,
    })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    observacion?: string;
}
