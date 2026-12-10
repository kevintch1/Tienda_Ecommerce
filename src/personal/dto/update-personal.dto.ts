import { PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreatePersonalDto } from './create-personal.dto.js';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePersonalDto extends PartialType(CreatePersonalDto) {
    @ApiPropertyOptional({
        description: 'Indica si el integrante del personal está activo',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    activo?: boolean;
}