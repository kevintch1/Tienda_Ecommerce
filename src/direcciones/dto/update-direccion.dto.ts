import { ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsBoolean,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

export class UpdateDireccionDto {
    @ApiPropertyOptional({ description: 'Nombre identificativo de la dirección', example: 'Casa', maxLength: 80 })
    @IsOptional()
    @IsString()
    @MaxLength(80)
    nombre?: string;

    @ApiPropertyOptional({ description: 'Dirección completa', example: 'Av. Principal, calle 5', maxLength: 255 })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    direccion?: string;

    @ApiPropertyOptional({ description: 'Ciudad', example: 'Montero', maxLength: 100 })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    ciudad?: string;

    @ApiPropertyOptional({ description: 'Departamento', example: 'Santa Cruz', maxLength: 100 })
    @IsOptional()
    @IsString()
    @MaxLength(100)
    departamento?: string;

    @ApiPropertyOptional({ description: 'Referencia para ubicar la dirección', example: 'Cerca de la plaza principal', maxLength: 255 })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    referencia?: string;

    @ApiPropertyOptional({ description: 'Teléfono de contacto', example: '70012345', maxLength: 20 })
    @IsOptional()
    @IsString()
    @MaxLength(20)
    telefono?: string;

    @ApiPropertyOptional({ description: 'Indica si es la dirección predeterminada', example: true })
    @IsOptional()
    @IsBoolean()
    predeterminada?: boolean;
}
