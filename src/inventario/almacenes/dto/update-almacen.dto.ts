import { PartialType } from '@nestjs/mapped-types';
import { CreateAlmacenDto } from './create-almacen.dto.js';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateAlmacenDto extends PartialType(CreateAlmacenDto) {
    @IsOptional()
    @IsBoolean()
    activo?: boolean;
}
