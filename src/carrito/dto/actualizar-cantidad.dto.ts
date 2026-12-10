import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class ActualizarCantidadDto {
    @ApiProperty({
        description: 'Nueva cantidad del producto en el carrito',
        example: 3,
        minimum: 1,
    })
    @IsInt()
    @IsPositive()
    cantidad: number;
}
