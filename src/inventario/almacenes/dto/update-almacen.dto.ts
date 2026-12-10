
import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateAlmacenDto } from './create-almacen.dto.js';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateAlmacenDto extends PartialType(CreateAlmacenDto) {
    @ApiPropertyOptional({
        description: 'Indica si el almacén está activo',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    activo?: boolean;
}
