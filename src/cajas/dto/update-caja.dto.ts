import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateCajaDto } from './create-caja.dto.js';

export class UpdateCajaDto extends PartialType(CreateCajaDto) {
    @ApiPropertyOptional({
        description: 'Indica si la caja permanece activa',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    activa?: boolean;
}
