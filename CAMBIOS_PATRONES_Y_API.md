# SmartLogix Frontend conectado al API Gateway

## Qué se cambió

El frontend dejó de depender principalmente de los archivos mock de `src/data` y ahora consume el API Gateway en `http://localhost:8080`.

Rutas usadas por el front:

- Usuarios: `/api/users/**`
- Inventario: `/api/inventory/**`
- Pedidos: `/api/orders/**`
- Envíos: `/api/shipments/**`
- Pagos: `/api/payments/**`

El valor base se puede cambiar con:

```env
VITE_API_BASE_URL=http://localhost:8080
```

## Patrón Singleton aplicado

Archivos principales:

- `src/services/sessionManager.js`
- `src/services/apiClient.js`
- `src/facades/SmartLogixFacade.js`

La clase `SessionManager` centraliza la sesión del usuario, el token JWT y los headers de autorización. Tiene:

- `static instance = null`
- constructor protegido con validación
- `static getInstance()`
- métodos como `saveSession`, `getToken`, `getUser`, `getAuthHeaders` y `clearSession`

Esto evita que cada componente maneje su propio token o su propio usuario. Navbar, Checkout, Pedidos y Admin usan la misma sesión.

## Patrón Fachada aplicado

Archivo principal:

- `src/facades/SmartLogixFacade.js`

La fachada funciona como el “ejecutivo de banco” explicado en clases: la pantalla no llama directamente a todos los servicios. La pantalla llama a la fachada y la fachada decide qué servicio usar.

Ejemplos:

- `loadCatalog()` llama a `inventoryService`.
- `checkoutCart()` coordina carrito, `orderService` y, si corresponde, `paymentService`.
- `loadAdminDashboard()` junta información de `orders-ms` e `inventory-ms`.
- `trackOrder()` intenta obtener pedido desde `orders-ms` y envío desde `shipments-ms`.

## Flujo de compra

Antes:

- Checkout simulaba pago con `Math.random()`.
- No creaba pedido real.

Ahora:

1. El usuario inicia sesión y guarda token con `SessionManager`.
2. El carrito guarda productos localmente.
3. Checkout llama a `SmartLogixFacade.checkoutCart()`.
4. La fachada crea el pedido en `/api/orders`.
5. Si el método es Webpay, intenta registrar pago en `/api/payments`.
6. Si todo sale bien, limpia carrito y redirige a pago exitoso.

## Pantallas conectadas

- Home: carga productos/categorías desde inventario.
- Productos: lista productos desde `/api/inventory`.
- Detalle producto: consulta producto real.
- Login: usa `/api/users/login`.
- Registro: usa `/api/users/register`.
- Checkout: crea pedido real.
- Mis pedidos: usa `/api/orders` o pedidos por usuario.
- Admin Dashboard: junta pedidos + inventario.
- Admin Productos: usa inventario.
- Admin Pedidos: usa orders.
- Stock: usa inventario.
- Envíos: usa shipments.
- Usuarios: usa users.

## Cómo probar

1. Levantar microservicios:
   - users-ms: `8081`
   - orders-ms: `8082`
   - shipments-ms: `8083`
   - payments-ms: `8084`
   - inventory-ms: `8085`

2. Levantar gateway:

```bash
cd smartlogix-api-gateway
mvn spring-boot:run
```

3. Levantar frontend:

```bash
cd smartlogix_frontend_api_patterns
npm install
npm run dev
```

4. Abrir:

```text
http://localhost:5173
```

## Qué decirle al profesor

El Singleton en el front se usa para que toda la aplicación tenga una única fuente de sesión. Si Navbar necesita saber si el usuario está logueado, Checkout necesita el token, o Admin necesita el rol, todos consultan la misma instancia.

La Fachada se usa para que las pantallas no queden acopladas a muchos servicios. Por ejemplo, Checkout no sabe cómo crear un pedido ni cómo intentar registrar el pago. Solo llama a `checkoutCart()`. Esa función actúa como intermediaria y coordina los servicios necesarios.
