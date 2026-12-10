import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

import { PersonalService } from './personal.service.js';
import { CreatePersonalDto } from './dto/create-personal.dto.js';
import { UpdatePersonalDto } from './dto/update-personal.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@ApiTags('Personal')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('personal')
export class PersonalController {
  constructor(private readonly personalService: PersonalService) { }

  @Post()
  @ApiOperation({ summary: 'Registrar personal' })
  create(@Body() createPersonalDto: CreatePersonalDto) {
    return this.personalService.create(createPersonalDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar personal' })
  findAll() {
    return this.personalService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener personal por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.personalService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar personal' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePersonalDto: UpdatePersonalDto,
  ) {
    return this.personalService.update(id, updatePersonalDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar personal' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.personalService.remove(id);
  }
}
