import { PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateCajaDto } from './create-caja.dto.js';

export class UpdateCajaDto extends PartialType(CreateCajaDto) {
    @IsOptional()
    @IsBoolean()
    activa?: boolean;
}
