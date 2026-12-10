import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsBoolean,
    IsNotEmpty,
    IsOptional,
    IsString,
    MaxLength,
} from 'class-validator';

export class CreateDireccionDto {
    @ApiProperty({ description: 'Nombre identificativo de la dirección', example: 'Casa', maxLength: 80 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(80)
    nombre: string;

    @ApiProperty({ description: 'Dirección completa del cliente', example: 'Av. Principal, calle 5', maxLength: 255 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    direccion: string;

    @ApiProperty({ description: 'Ciudad', example: 'Montero', maxLength: 100 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    ciudad: string;

    @ApiProperty({ description: 'Departamento', example: 'Santa Cruz', maxLength: 100 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    departamento: string;

    @ApiPropertyOptional({ description: 'Referencia para ubicar la dirección', example: 'Cerca de la plaza principal', maxLength: 255 })
    @IsOptional()
    @IsString()
    @MaxLength(255)
    referencia?: string;

    @ApiProperty({ description: 'Teléfono de contacto', example: '70012345', maxLength: 20 })
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    telefono: string;

    @ApiPropertyOptional({ description: 'Indica si es la dirección predeterminada', example: true })
    @IsOptional()
    @IsBoolean()
    predeterminada?: boolean;
}
