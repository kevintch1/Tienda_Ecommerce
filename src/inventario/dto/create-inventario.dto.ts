import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class CreateInventarioDto {
    @ApiProperty({
        description: 'Identificador del producto',
        example: 1,
    })
    @IsInt()
    @IsPositive()
    productoId: number;

    @ApiProperty({
        description: 'Identificador del almacén',
        example: 1,
    })
    @IsInt()
    @IsPositive()
    almacenId: number;
}
