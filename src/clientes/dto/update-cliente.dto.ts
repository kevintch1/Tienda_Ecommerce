
import {
    IsEmail,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class UpdateClienteDto {
    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(100)
    nombre?: string;

    @IsOptional()
    @IsEmail()
    @MaxLength(250)
    email?: string;
}
