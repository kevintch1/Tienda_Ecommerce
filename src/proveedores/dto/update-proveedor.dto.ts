import { PartialType } from '@nestjs/swagger';
import { CreateProveedorDto } from './create-proveedor.dto.js';
import { IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProveedorDto extends PartialType(CreateProveedorDto) {
    @ApiPropertyOptional({
        description: 'Indica si el proveedor está activo',
        example: true,
    })
    @IsOptional()
    @IsBoolean()
    activo?: boolean;
}