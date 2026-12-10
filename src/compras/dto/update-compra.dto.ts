import { PartialType } from '@nestjs/swagger';
import { CreateCompraDto } from './create-compra.dto.js';

export class UpdateCompraDto extends PartialType(CreateCompraDto) { }
