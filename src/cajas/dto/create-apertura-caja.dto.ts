import {
    IsInt,
    IsPositive,
    IsNumber,
    Min,
    Max,
} from 'class-validator';

export class CreateAperturaCajaDto {
    @IsInt()
    @IsPositive()
    cajaId: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(99999999.99)
    montoInicial: number;
}
