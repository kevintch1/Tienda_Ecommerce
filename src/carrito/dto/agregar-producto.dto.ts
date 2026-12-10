import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class AgregarProductoDto {
    @ApiProperty({
        description: 'Identificador del producto que se agregará',
        example: 1,
    })
    @IsInt()
    @IsPositive()
    productoId: number;

    @ApiProperty({
        description: 'Cantidad del producto que se agregará',
        example: 2,
        minimum: 1,
    })
    @IsInt()
    @IsPositive()
    cantidad: number;
}
