import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { hash } from 'bcryptjs';
const connectionString = process.env.DATABASE_URL;
const seedPassword = process.env.SEED_PASSWORD;

if (!connectionString) {
  throw new Error('Falta DATABASE_URL en las variables de entorno.');
}

if (!seedPassword || seedPassword.length < 8 || seedPassword.length > 72) {
  throw new Error('SEED_PASSWORD debe tener entre 8 y 72 caracteres.');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Iniciando seed de demostración...');

  // 1. Roles
  const rolAdmin = await prisma.rol.upsert({
    where: { nombre: 'ADMIN' },
    update: {},
    create: { nombre: 'ADMIN' },
  });

  const rolCajero = await prisma.rol.upsert({
    where: { nombre: 'CAJERO' },
    update: {},
    create: { nombre: 'CAJERO' },
  });

  const rolCliente = await prisma.rol.upsert({
    where: { nombre: 'CLIENTE' },
    update: {},
    create: { nombre: 'CLIENTE' },
  });

  // 2. Usuarios
  const passwordHash = await hash(seedPassword as string, 12);
  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@tienda-demo.local' },
    update: {
      nombre: 'Administrador Demo',
      rolId: rolAdmin.id,
      activo: true,
      passwordHash,
    },
    create: {
      nombre: 'Administrador Demo',
      email: 'admin@tienda-demo.local',
      passwordHash,
      rolId: rolAdmin.id,
    },
  });

  const cajero = await prisma.usuario.upsert({
    where: { email: 'cajero@tienda-demo.local' },
    update: {
      nombre: 'Cajero Demo',
      rolId: rolCajero.id,
      activo: true,
      passwordHash,
    },
    create: {
      nombre: 'Cajero Demo',
      email: 'cajero@tienda-demo.local',
      passwordHash,
      rolId: rolCajero.id,
    },
  });

  const cliente = await prisma.usuario.upsert({
    where: { email: 'cliente@tienda-demo.local' },
    update: {
      nombre: 'Cliente Demo',
      rolId: rolCliente.id,
      activo: true,
      passwordHash,
    },
    create: {
      nombre: 'Cliente Demo',
      email: 'cliente@tienda-demo.local',
      passwordHash,
      rolId: rolCliente.id,
    },
  });

  // 3. Categorías
  const electronica = await prisma.categoria.upsert({
    where: { nombre: 'Electrónica Demo' },
    update: { activa: true },
    create: {
      nombre: 'Electrónica Demo',
      descripcion: 'Productos electrónicos de demostración.',
    },
  });

  const accesorios = await prisma.categoria.upsert({
    where: { nombre: 'Accesorios Demo' },
    update: { activa: true },
    create: {
      nombre: 'Accesorios Demo',
      descripcion: 'Accesorios de demostración.',
    },
  });

  // 4. Productos
  const producto1 = await prisma.producto.upsert({
    where: { sku: 'DEMO-PROD-001' },
    update: {
      nombre: 'Teclado Demo',
      categoriaId: electronica.id,
      precioCosto: 15,
      precioVenta: 25,
      activo: true,
    },
    create: {
      sku: 'DEMO-PROD-001',
      nombre: 'Teclado Demo',
      descripcion: 'Teclado para pruebas del sistema.',
      categoriaId: electronica.id,
      precioCosto: 15,
      precioVenta: 25,
    },
  });

  const producto2 = await prisma.producto.upsert({
    where: { sku: 'DEMO-PROD-002' },
    update: {
      nombre: 'Mouse Demo',
      categoriaId: accesorios.id,
      precioCosto: 20,
      precioVenta: 40,
      activo: true,
    },
    create: {
      sku: 'DEMO-PROD-002',
      nombre: 'Mouse Demo',
      descripcion: 'Mouse para pruebas del sistema.',
      categoriaId: accesorios.id,
      precioCosto: 20,
      precioVenta: 40,
    },
  });

  // 5. Almacén
  let almacen = await prisma.almacen.findFirst({
    where: { nombre: 'Tienda Principal Demo', tipo: 'TIENDA' },
  });

  if (!almacen) {
    almacen = await prisma.almacen.create({
      data: {
        nombre: 'Tienda Principal Demo',
        tipo: 'TIENDA',
        direccion: 'Sucursal de demostración',
      },
    });
  }

  // 6. Inventario
  const inventario1 = await prisma.inventario.upsert({
    where: {
      productoId_almacenId: {
        productoId: producto1.id,
        almacenId: almacen.id,
      },
    },
    update: {},
    create: {
      productoId: producto1.id,
      almacenId: almacen.id,
      stockFisico: 100,
      stockReservado: 0,
    },
  });

  const inventario2 = await prisma.inventario.upsert({
    where: {
      productoId_almacenId: {
        productoId: producto2.id,
        almacenId: almacen.id,
      },
    },
    update: {},
    create: {
      productoId: producto2.id,
      almacenId: almacen.id,
      stockFisico: 100,
      stockReservado: 0,
    },
  });

  // 7. Caja y apertura
  const caja = await prisma.caja.upsert({
    where: { nombre: 'Caja Principal Demo' },
    update: { activa: true },
    create: {
      nombre: 'Caja Principal Demo',
      descripcion: 'Caja para pruebas del POS.',
    },
  });

  const fechaApertura = new Date('2026-12-01T08:00:00.000Z');

  let apertura = await prisma.aperturaCaja.findFirst({
    where: {
      cajaId: caja.id,
      usuarioId: cajero.id,
      fechaApertura,
    },
  });

  if (!apertura) {
    apertura = await prisma.aperturaCaja.create({
      data: {
        cajaId: caja.id,
        usuarioId: cajero.id,
        montoInicial: 100,
        montoEsperado: 100,
        estado: 'ABIERTA',
        fechaApertura,
      },
    });
  }

  // 8. Venta POS de demostración
  const fechaVenta = new Date('2026-12-01T12:00:00.000Z');

  let venta = await prisma.venta.findFirst({
    where: {
      usuarioId: cajero.id,
      aperturaCajaId: apertura.id,
      fecha: fechaVenta,
    },
  });

  if (!venta) {
    const totalVenta = 65;

    venta = await prisma.$transaction(async (tx) => {
      const nuevaVenta = await tx.venta.create({
        data: {
          usuarioId: cajero.id,
          almacenId: almacen.id,
          aperturaCajaId: apertura.id,
          estado: 'COMPLETADA',
          subtotal: totalVenta,
          descuento: 0,
          total: totalVenta,
          fecha: fechaVenta,
          detalles: {
            create: [
              {
                productoId: producto1.id,
                cantidad: 1,
                precioUnitario: 25,
                descuento: 0,
                subtotal: 25,
              },
              {
                productoId: producto2.id,
                cantidad: 1,
                precioUnitario: 40,
                descuento: 0,
                subtotal: 40,
              },
            ],
          },
        },
      });

      await tx.pago.create({
        data: {
          ventaId: nuevaVenta.id,
          metodo: 'EFECTIVO',
          estado: 'CONFIRMADO',
          monto: totalVenta,
          referencia: 'SEED-POS-001',
          fechaPago: fechaVenta,
        },
      });

      await tx.inventario.update({
        where: { id: inventario1.id },
        data: { stockFisico: { decrement: 1 } },
      });

      await tx.inventario.update({
        where: { id: inventario2.id },
        data: { stockFisico: { decrement: 1 } },
      });

      await tx.aperturaCaja.update({
        where: { id: apertura.id },
        data: { montoEsperado: { increment: totalVenta } },
      });

      return nuevaVenta;
    });
  }

  // 9. Pedido pendiente con reserva de inventario
  const pedidoPendiente = await crearPedidoDemo({
    observacion: 'SEED-PEDIDO-PENDIENTE',
    estado: 'PENDIENTE',
    tipoEntrega: 'DELIVERY',
    usuarioId: cliente.id,
    productoId: producto2.id,
    inventarioId: inventario2.id,
    cantidad: 2,
    precio: 40,
    reservar: true,
    descontarStock: false,
    fecha: new Date('2026-12-02T10:00:00.000Z'),
  });

  // 10. Pedido en preparación con reserva de inventario
  const pedidoPreparando = await crearPedidoDemo({
    observacion: 'SEED-PEDIDO-PREPARANDO',
    estado: 'PREPARANDO',
    tipoEntrega: 'RECOJO_EN_TIENDA',
    usuarioId: cliente.id,
    productoId: producto1.id,
    inventarioId: inventario1.id,
    cantidad: 1,
    precio: 25,
    reservar: true,
    descontarStock: false,
    fecha: new Date('2026-12-03T10:00:00.000Z'),
  });

  // 11. Pedido entregado y pagado
  const pedidoEntregado = await crearPedidoDemo({
    observacion: 'SEED-PEDIDO-ENTREGADO',
    estado: 'ENTREGADO',
    tipoEntrega: 'DELIVERY',
    usuarioId: cliente.id,
    productoId: producto1.id,
    inventarioId: inventario1.id,
    cantidad: 1,
    precio: 25,
    reservar: false,
    descontarStock: true,
    fecha: new Date('2026-12-04T10:00:00.000Z'),
  });

  const pagoExistente = await prisma.pago.findFirst({
    where: { referencia: 'SEED-PEDIDO-PAGO-001' },
  });

  if (!pagoExistente) {
    await prisma.pago.create({
      data: {
        pedidoId: pedidoEntregado.id,
        metodo: 'QR',
        estado: 'CONFIRMADO',
        monto: 25,
        referencia: 'SEED-PEDIDO-PAGO-001',
        fechaPago: new Date('2026-12-04T10:30:00.000Z'),
      },
    });
  }

  await prisma.entrega.upsert({
    where: { pedidoId: pedidoEntregado.id },
    update: {},
    create: {
      pedidoId: pedidoEntregado.id,
      estado: 'ENTREGADA',
      direccionDestino: 'Dirección de demostración',
      referencia: 'Entrega de prueba',
      fechaEntrega: new Date('2026-12-04T11:00:00.000Z'),
    },
  });

  console.log('Seed completado correctamente.');
  console.log('Usuarios demo:');
  console.log('admin@tienda-demo.local');
  console.log('cajero@tienda-demo.local');
  console.log('cliente@tienda-demo.local');
  console.log('La contraseña es la que configuraste en SEED_PASSWORD.');
  console.log('Pedidos creados:', {
    pendiente: pedidoPendiente.id,
    preparando: pedidoPreparando.id,
    entregado: pedidoEntregado.id,
  });
}

async function crearPedidoDemo(datos: {
  observacion: string;
  estado: 'PENDIENTE' | 'PREPARANDO' | 'ENTREGADO';
  tipoEntrega: 'DELIVERY' | 'RECOJO_EN_TIENDA';
  usuarioId: number;
  productoId: number;
  inventarioId: number;
  cantidad: number;
  precio: number;
  reservar: boolean;
  descontarStock: boolean;
  fecha: Date;
}) {
  const existente = await prisma.pedido.findFirst({
    where: { observacion: datos.observacion },
  });

  if (existente) return existente;

  const total = datos.cantidad * datos.precio;

  return prisma.$transaction(async (tx) => {
    const pedido = await tx.pedido.create({
      data: {
        usuarioId: datos.usuarioId,
        canalOrigen: 'WEB',
        tipoEntrega: datos.tipoEntrega,
        estado: datos.estado,
        subtotal: total,
        descuento: 0,
        total,
        fecha: datos.fecha,
        observacion: datos.observacion,
        detalles: {
          create: {
            productoId: datos.productoId,
            cantidad: datos.cantidad,
            precioUnitario: datos.precio,
            descuento: 0,
            subtotal: total,
          },
        },
      },
    });

    if (datos.reservar) {
      await tx.reservaInventario.create({
        data: {
          inventarioId: datos.inventarioId,
          pedidoId: pedido.id,
          cantidad: datos.cantidad,
          estado: 'ACTIVA',
          venceEn: new Date(datos.fecha.getTime() + 24 * 60 * 60 * 1000),
        },
      });

      await tx.inventario.update({
        where: { id: datos.inventarioId },
        data: { stockReservado: { increment: datos.cantidad } },
      });
    }

    if (datos.descontarStock) {
      await tx.inventario.update({
        where: { id: datos.inventarioId },
        data: { stockFisico: { decrement: datos.cantidad } },
      });
    }

    return pedido;
  });
}

main()
  .catch((error) => {
    console.error('Error ejecutando seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
