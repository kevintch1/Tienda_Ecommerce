import { ApiProperty } from '@nestjs/swagger';
import {
    IsInt,
    IsPositive,
    IsNumber,
    Min,
    Max,
} from 'class-validator';

export class CreateAperturaCajaDto {
    @ApiProperty({
        description: 'Identificador de la caja que se abrirá',
        example: 1,
    })
    @IsInt()
    @IsPositive()
    cajaId: number;

    @ApiProperty({
        description: 'Monto inicial disponible en caja',
        example: 500,
        minimum: 0,
        maximum: 99999999.99,
    })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(99999999.99)
    montoInicial: number;
}
