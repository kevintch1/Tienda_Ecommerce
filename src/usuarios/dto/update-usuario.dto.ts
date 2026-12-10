import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import {
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class UpdateUsuarioDto {
  @ApiPropertyOptional({
    description: 'Nombre del usuario',
    example: 'Carlos Mendoza',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre?: string;

  @ApiPropertyOptional({
    description: 'Correo electrónico del usuario',
    example: 'carlos@correo.com',
    maxLength: 250,
  })
  @IsOptional()
  @IsEmail()
  @MaxLength(250)
  email?: string;

  @ApiPropertyOptional({
    description: 'Identificador del rol asignado al usuario',
    example: 2,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  rolId?: number;

  @ApiPropertyOptional({
    description: 'Estado de actividad del usuario',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}