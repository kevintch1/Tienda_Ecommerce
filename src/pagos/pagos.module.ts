import { Module } from '@nestjs/common';
import { PagosController } from './pagos.controller.js';
import { PagosService } from './pagos.service.js';
import { MockPayController } from './mockpay.controller.js';
import { MockPayService } from './mockpay.service.js';

@Module({
  controllers: [
    PagosController,
    MockPayController,
  ],
  providers: [
    PagosService,
    MockPayService,
  ],
})
export class PagosModule { }