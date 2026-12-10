# Tienda Ecommerce — API POS

API REST para un sistema híbrido de **Punto de Venta (POS) y Ecommerce**, desarrollado con NestJS, TypeScript, PostgreSQL y Prisma ORM.

El sistema centraliza la gestión de usuarios, productos, inventario, ventas presenciales y pedidos en línea, manteniendo la consistencia de las operaciones comerciales.

## Tecnologías

- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT y Passport
- Swagger / OpenAPI
- RxJS
- NestJS Config y Joi
- NestJS Observe

## Requisitos previos

- Node.js
- pnpm
- PostgreSQL

## Instalación

```bash
pnpm install
```

## Variables de entorno

Crea un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`.

Configura las variables necesarias:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
JWT_SECRET="TU_SECRETO"
PORT=3000
OBSERVE_APP_KEY="YOUR_APP_KEY"
OBSERVE_APP_SECRET="YOUR_APP_SECRET"
```

No compartas ni subas el archivo `.env` con credenciales reales.

## Base de datos

Validar el esquema de Prisma:

```bash
pnpm exec prisma validate
```

Generar el cliente:

```bash
pnpm exec prisma generate
```

Aplicar migraciones:

```bash
pnpm exec prisma migrate deploy
```

## Ejecución

```bash
# Desarrollo
pnpm run start:dev

# Compilación
pnpm run build

# Producción
pnpm run start:prod
```

## Documentación Swagger

Con el servidor en ejecución, acceder a:

`http://localhost:3000/api/docs`

Swagger permite consultar los endpoints, revisar los DTOs y probar las operaciones de la API. Para endpoints protegidos, utilizar el botón Authorize e introducir el token JWT obtenido mediante el inicio de sesión.

## Módulos del sistema

La API organiza sus funcionalidades en módulos:

- **Autenticación y usuarios:** registro, inicio de sesión, JWT y control de roles.
- **Personal y cargos:** administración del personal.
- **Categorías y productos:** gestión del catálogo comercial.
- **Almacenes e inventario:** existencias y movimientos de stock.
- **Proveedores y compras:** abastecimiento de productos.
- **Clientes y direcciones:** información de clientes.
- **Carrito y pedidos:** operaciones del Ecommerce.
- **Ventas y cajas:** operaciones del POS y control de caja.
- **Pagos y entregas:** gestión de pagos y seguimiento de entregas.
- **Devoluciones:** registro y procesamiento de devoluciones.

## Pipeline de procesamiento de solicitudes en NestJS

El procesamiento de una petición sigue un flujo organizado por las responsabilidades de cada componente.

Ejemplo: `POST /ventas`.

1. **JwtAuthGuard:** verifica que el usuario presente un token JWT válido.
2. **RolesGuard:** comprueba que el rol del usuario tenga permiso para registrar ventas.
3. **LoggingInterceptor:** registra el inicio de la petición y comienza a medir su duración.
4. **ValidationPipe:** valida el cuerpo de la solicitud mediante el DTO correspondiente, transforma los datos y rechaza propiedades no permitidas.
5. **VentasController:** recibe la solicitud y delega la operación al servicio.
6. **VentasService:** ejecuta las reglas de negocio, valida las condiciones de la venta y coordina las operaciones necesarias.
7. **Prisma:** consulta y modifica los datos de la base de datos, utilizando transacciones cuando corresponde.
8. **LoggingInterceptor:** registra el resultado y el tiempo de ejecución cuando la operación termina correctamente.
9. **PrismaExceptionFilter:** transforma las excepciones en respuestas HTTP controladas cuando ocurre un error.

### Manejo de errores

El filtro global `PrismaExceptionFilter` permite responder de forma controlada ante errores conocidos de Prisma:

- `P2002`: conflicto por valor único duplicado.
- `P2025`: registro no encontrado.
- `P2003`: conflicto relacionado con una clave foránea.

Los errores HTTP de NestJS también conservan su código de estado.

### LoggingInterceptor

El interceptor global registra:

- Método HTTP.
- Ruta solicitada.
- Inicio de la petición.
- Tiempo de ejecución.
- Finalización o error.

Utiliza `tap()` de RxJS para observar el flujo sin modificar el contenido de la respuesta.

## Validación y seguridad

- Autenticación mediante JWT.
- Autorización mediante roles.
- Validación global de DTOs.
- Rechazo de propiedades no permitidas.
- Configuración centralizada con `ConfigService`.
- Validación de variables de entorno mediante Joi.
- Manejo global de excepciones.

## Verificación

```bash
pnpm exec prisma validate
pnpm run build
```

## Observabilidad

El proyecto utiliza NestJS Observe para instrumentación y seguimiento de solicitudes, permitiendo relacionar registros con sus trazas mediante Trace ID.

## Licencia

Proyecto académico y de desarrollo de un sistema híbrido POS y Ecommerce.