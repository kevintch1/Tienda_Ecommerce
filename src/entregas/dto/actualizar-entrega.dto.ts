import {
    IsEnum,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

import { EstadoEntrega } from '../../../generated/prisma/client.js';

export class ActualizarEntregaDto {
    @IsOptional()
    @IsEnum(EstadoEntrega)
    estado?: EstadoEntrega;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    observacion?: string;
}
