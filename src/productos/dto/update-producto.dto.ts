import { PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateProductoDto } from './create-producto.dto.js';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProductoDto extends PartialType(CreateProductoDto) {
    @ApiPropertyOptional({
        description: 'Indica si el producto está activo',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    activo?: boolean;
}