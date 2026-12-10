import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Min, Max } from 'class-validator';

export class CerrarAperturaCajaDto {
    @ApiProperty({
        description: 'Monto contado físicamente al cerrar la caja',
        example: 1250.50,
        minimum: 0,
        maximum: 99999999.99,
    })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Max(99999999.99)
    montoReal: number;
}
