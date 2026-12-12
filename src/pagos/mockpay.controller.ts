import {
    Controller,
    Param,
    ParseIntPipe,
    Post,
    Req,
    Body,
    BadRequestException,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiOperation,
    ApiTags,
    ApiBody,
} from '@nestjs/swagger';

import { MockPayService } from './mockpay.service.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';

interface AuthenticatedRequest {
    user: {
        usuarioId: number;
    };
}

interface MockPayWebhookRequest {
    id: string;
    event: 'payment.succeeded' | 'payment.failed';
}

@ApiTags('MockPay')
@ApiBearerAuth()
@Controller('mockpay')
export class MockPayController {
    constructor(
        private readonly mockPayService: MockPayService,
    ) { }

    @Post('pedidos/:pedidoId/checkout')
    @Roles('CLIENTE')
    @ApiOperation({
        summary: 'Crear checkout de MockPay para un pedido',
    })
    crearCheckout(
        @Param('pedidoId', ParseIntPipe) pedidoId: number,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.mockPayService.crearCheckout(
            req.user.usuarioId,
            pedidoId,
        );
    }

    @Post('webhook')
    @Public()
    @ApiOperation({
        summary: 'Recibir notificaciones de MockPay',
    })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                id: {
                    type: 'string',
                    example: '9f7e84b9-0ce8-44ef-940d-dc5af6a35571',
                },
                event: {
                    type: 'string',
                    enum: ['payment.succeeded', 'payment.failed'],
                    example: 'payment.succeeded',
                },
            },
            required: ['id', 'event'],
        },
    })
    async recibirWebhook(
        @Body() body: MockPayWebhookRequest,
    ) {
        if (
            !body.id ||
            !['payment.succeeded', 'payment.failed'].includes(body.event)
        ) {
            throw new BadRequestException(
                'Notificación de MockPay inválida',
            );
        }

        return this.mockPayService.verificarTransaccion(body.id);
    }



}