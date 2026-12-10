import { PartialType } from '@nestjs/mapped-types';
import { CreateProveedorDto } from './create-proveedor.dto.js';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateProveedorDto extends PartialType(CreateProveedorDto) {
    @IsOptional()
    @IsBoolean()
    activo?: boolean;
}