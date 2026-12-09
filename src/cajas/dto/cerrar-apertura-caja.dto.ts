import {
    IsNumber,
    Min,
    Max,
} from 'class-validator';

export class CerrarAperturaCajaDto {
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(99999999.99)
    montoReal: number;
}
