import {
    IsEmail,
    IsNotEmpty,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';

export class RegisterAuthDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nombre: string;

    @IsEmail()
    @MaxLength(250)
    email: string;

    @IsString()
    @MinLength(8)
    @MaxLength(72)
    password: string;
}