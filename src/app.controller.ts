
import { Roles } from './auth/decorators/roles.decorator.js';
import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';

@ApiTags('Sistema')
@ApiBearerAuth()
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService,
  ) { }

  @Roles('ADMIN')
  @Get('admin')
  @ApiOperation({ summary: 'Verificar acceso exclusivo de administrador' })
  adminOnly() {
    return {
      message: 'Acceso permitido: administrador',
    };
  }

  @Get('health/database')
  @ApiOperation({ summary: 'Comprobar conexión con PostgreSQL' })
  async checkDatabase() {
    await this.prisma.$queryRaw`SELECT 1`;

    return {
      status: 'OK',
      database: 'PostgreSQL conectado',
      message: 'Prisma ejecutó una consulta correctamente',
    };
  }
}
