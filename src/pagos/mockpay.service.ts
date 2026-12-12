import {
    BadGatewayException,
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    EstadoPago,
    EstadoPedido,
    MetodoPago,
} from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PagosService } from './pagos.service.js';

interface MockPayResponse {
    id_transaccion: string;
    checkout_url: string;
}

interface MockPayTransaction {
    id: string;
    amount: number;
    currency: string;
    status: 'SUCCEEDED' | 'FAILED' | 'PENDING';
    metadata: {
        order_id: string;
    };
}

interface MockPayWebhook {
    id: string;
    event: 'payment.succeeded' | 'payment.failed';
}

@Injectable()
export class MockPayService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly configService: ConfigService,
        private readonly pagosService: PagosService,
    ) { }

    async crearCheckout(usuarioId: number, pedidoId: number) {
        const pedido = await this.prisma.pedido.findFirst({
            where: {
                id: pedidoId,
                usuarioId,
            },
            include: {
                pagos: {
                    where: {
                        estado: EstadoPago.PENDIENTE,
                    },
                },
            },
        });

        if (!pedido) {
            throw new NotFoundException('Pedido no encontrado');
        }

        if (pedido.estado !== EstadoPedido.PENDIENTE) {
            throw new BadRequestException(
                'El pedido no está pendiente de pago',
            );
        }

        const pago = pedido.pagos[0];

        if (!pago) {
            throw new BadRequestException(
                'El pedido no tiene un pago pendiente',
            );
        }

        if (pago.referencia) {
            throw new BadRequestException(
                'Este pago ya tiene una transacción asociada',
            );
        }

        const apiUrl = this.configService
            .getOrThrow<string>('MOCKPAY_API_URL')
            .replace(/\/+$/, '');

        const secretKey =
            this.configService.getOrThrow<string>('MOCKPAY_SECRET_KEY');

        const currency =
            this.configService.get<string>('MOCKPAY_CURRENCY') ?? 'USD';

        const amount = Number(pago.monto);

        if (!Number.isFinite(amount) || amount <= 0) {
            throw new BadRequestException('El monto del pago no es válido');
        }

        let response: Response;

        try {
            response = await fetch(`${apiUrl}/payments`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${secretKey}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    amount,
                    currency,
                    metadata: {
                        order_id: String(pedido.id),
                    },
                }),
            });
        } catch {
            throw new BadGatewayException(
                'No fue posible conectar con MockPay',
            );
        }

        if (!response.ok) {
            throw new BadGatewayException(
                'MockPay no pudo crear el checkout',
            );
        }

        let resultado: MockPayResponse;

        try {
            resultado = (await response.json()) as MockPayResponse;
        } catch {
            throw new BadGatewayException(
                'MockPay devolvió una respuesta inválida',
            );
        }

        if (
            !resultado.id_transaccion ||
            !resultado.checkout_url
        ) {
            throw new BadGatewayException(
                'La respuesta de MockPay está incompleta',
            );
        }

        await this.prisma.pago.update({
            where: {
                id: pago.id,
            },
            data: {
                metodo: MetodoPago.TARJETA,
                referencia: resultado.id_transaccion,
            },
        });

        return {
            mensaje: 'Checkout creado correctamente',
            pedidoId: pedido.id,
            pagoId: pago.id,
            monto: amount,
            moneda: currency,
            idTransaccion: resultado.id_transaccion,
            checkoutUrl: resultado.checkout_url,
        };
    }

    async verificarTransaccion(transaccionId: string) {
        const apiUrl = this.configService
            .getOrThrow<string>('MOCKPAY_API_URL')
            .replace(/\/+$/, '');

        const secretKey =
            this.configService.getOrThrow<string>('MOCKPAY_SECRET_KEY');

        let response: Response;

        try {
            response = await fetch(
                `${apiUrl}/payments/${encodeURIComponent(transaccionId)}`,
                {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${secretKey}`,
                    },
                },
            );
        } catch {
            throw new BadGatewayException(
                'No fue posible verificar la transacción en MockPay',
            );
        }

        if (!response.ok) {
            throw new BadGatewayException(
                'MockPay no pudo verificar la transacción',
            );
        }

        const transaccion =
            (await response.json()) as MockPayTransaction;

        if (transaccion.id !== transaccionId) {
            throw new BadRequestException(
                'El ID de la transacción no coincide',
            );
        }

        const pago = await this.prisma.pago.findFirst({
            where: {
                referencia: transaccionId,
            },
            include: {
                pedido: true,
            },
        });

        if (!pago || !pago.pedido) {
            throw new NotFoundException(
                'No se encontró el pago asociado a la transacción',
            );
        }

        if (
            transaccion.metadata?.order_id !== String(pago.pedido.id) ||
            Number(transaccion.amount) !== Number(pago.monto) ||
            transaccion.currency !== this.configService.get<string>(
                'MOCKPAY_CURRENCY',
                'USD',
            )
        ) {
            throw new BadRequestException(
                'Los datos de la transacción no coinciden con el pedido',
            );
        }

        if (pago.estado !== EstadoPago.PENDIENTE) {
            return {
                mensaje: 'Esta notificación ya fue procesada',
                estadoPago: pago.estado,
            };
        }

        if (
            transaccion.status === 'SUCCEEDED'
        ) {
            return this.pagosService.confirmar(pago.id, {
                referencia: transaccionId,
            });
        }

        if (transaccion.status === 'FAILED') {
            return this.pagosService.rechazar(pago.id, {
                referencia: transaccionId,
            });
        }

        throw new BadRequestException(
            'La transacción todavía no tiene un resultado definitivo',
        );
    }
}