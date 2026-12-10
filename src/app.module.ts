import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Joi from 'joi';

import { createObserveModule } from '@nestjs/observe';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';
import { CargosModule } from './cargos/cargos.module.js';
import { PersonalModule } from './personal/personal.module.js';
import { CategoriasModule } from './categorias/categorias.module.js';
import { ProductosModule } from './productos/productos.module.js';
import { InventarioModule } from './inventario/inventario.module.js';
import { ProveedoresModule } from './proveedores/proveedores.module.js';
import { ComprasModule } from './compras/compras.module.js';
import { VentasModule } from './ventas/ventas.module.js';
import { CajasModule } from './cajas/cajas.module.js';
import { ClientesModule } from './clientes/clientes.module.js';
import { DireccionesModule } from './direcciones/direcciones.module.js';
import { CarritoModule } from './carrito/carrito.module.js';
import { PedidosModule } from './pedidos/pedidos.module.js';
import { EntregasModule } from './entregas/entregas.module.js';
import { PagosModule } from './pagos/pagos.module.js';
import { DevolucionesModule } from './devoluciones/devoluciones.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().min(10).required(),
        PORT: Joi.number().default(3000),
        OBSERVE_APP_KEY: Joi.string().allow('').default('YOUR_APP_KEY'),
        OBSERVE_APP_SECRET: Joi.string().allow('').default('YOUR_APP_SECRET'),
      }),
    }),

    ObserveModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        appKey: configService.get<string>('OBSERVE_APP_KEY'),
        appSecret: configService.get<string>('OBSERVE_APP_SECRET'),
        serviceId: 'tienda_ecommerce',
      }),
    }),

    PrismaModule,
    AuthModule,
    UsuariosModule,
    CargosModule,
    PersonalModule,
    CategoriasModule,
    ProductosModule,
    InventarioModule,
    ProveedoresModule,
    ComprasModule,
    VentasModule,
    CajasModule,
    ClientesModule,
    DireccionesModule,
    CarritoModule,
    PedidosModule,
    EntregasModule,
    PagosModule,
    DevolucionesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
