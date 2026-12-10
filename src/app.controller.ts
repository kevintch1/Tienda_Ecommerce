import { Roles } from './auth/decorators/roles.decorator.js';
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
import { PrismaService } from './prisma/prisma.service.js';


@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly prisma: PrismaService,
  ) { }

  @Roles('ADMIN')
  @Get('admin')
  adminOnly() {
    return {
      message: 'Acceso permitido: administrador',
    };
  }

  @Get('health/database')
  async checkDatabase() {
    await this.prisma.$queryRaw`SELECT 1`;

    return {
      status: 'OK',
      database: 'PostgreSQL conectado',
      message: 'Prisma ejecutó una consulta correctamente',
    };
  }
}
