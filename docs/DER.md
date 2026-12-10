# Diagrama Entidad-Relación (DER)

```mermaid
erDiagram
    Rol ||--o{ Usuario : asigna
    Cargo ||--o{ Personal : clasifica
    Usuario o|--o| Personal : vincula
    Categoria ||--o{ Producto : contiene
    Producto ||--o{ Inventario : registra
    Almacen ||--o{ Inventario : almacena
    Inventario o|--o{ MovimientoInventario : origen
    Usuario ||--o{ MovimientoInventario : registra
    Inventario ||--o{ ReservaInventario : reserva
    Pedido ||--o{ ReservaInventario : genera
    Proveedor ||--o{ Compra : suministra
    Usuario ||--o{ Compra : registra
    Almacen ||--o{ Compra : recibe
    Compra ||--o{ DetalleCompra : contiene
    Producto ||--o{ DetalleCompra : incluye
    Caja ||--o{ AperturaCaja : registra
    Usuario ||--o{ AperturaCaja : realiza
    AperturaCaja ||--o{ Venta : permite
    Usuario ||--o{ Venta : registra
    Almacen ||--o{ Venta : descuenta
    Venta ||--o{ DetalleVenta : contiene
    Producto ||--o{ DetalleVenta : incluye
    Usuario ||--o{ Direccion : registra
    Usuario ||--o| Carrito : posee
    Carrito ||--o{ DetalleCarrito : contiene
    Producto ||--o{ DetalleCarrito : incluye
    Usuario ||--o{ Pedido : realiza
    Pedido ||--o{ DetallePedido : contiene
    Producto ||--o{ DetallePedido : incluye
    Pedido ||--o| Entrega : genera
    Venta o|--o{ Pago : recibe
    Pedido o|--o{ Pago : recibe
    Venta o|--o{ Devolucion : origina
    Pedido o|--o{ Devolucion : origina
    Usuario ||--o{ Devolucion : gestiona
    Devolucion ||--o{ DetalleDevolucion : contiene
    DetalleVenta o|--o{ DetalleDevolucion : referencia
    DetallePedido o|--o{ DetalleDevolucion : referencia
    Promocion ||--o{ PromocionProducto : relaciona
    Producto ||--o{ PromocionProducto : participa
    Promocion }o--o{ Venta : aplica
    Promocion }o--o{ Pedido : aplica