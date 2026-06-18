# SmartLogix Frontend

Frontend de SmartLogix construido con React 18, Vite, Zustand y Axios. Consume los microservicios a traves del API Gateway en `http://localhost:8080`.

## Requisitos

- Node.js 18 o superior.
- npm.
- API Gateway y microservicios levantados para probar el flujo integrado.

## Instalacion

```powershell
npm ci
Copy-Item .env.example .env
```

La variable principal es:

```text
VITE_API_BASE_URL=http://localhost:8080
```

## Ejecucion

```powershell
npm run dev
```

Vite mostrara la URL local, normalmente `http://localhost:5173`.

## Pruebas unitarias

Ejecutar una vez:

```powershell
npm test
```

Modo continuo:

```powershell
npm run test:watch
```

Generar cobertura:

```powershell
npm run test:coverage
```

El comando falla si lineas, funciones, sentencias o ramas quedan bajo 60 %. Los reportes se generan en:

```text
coverage/index.html
coverage/coverage-summary.json
```

Resultado verificado el 17-06-2026:

| Metrica | Cobertura |
| --- | ---: |
| Lineas | 99,26 % |
| Funciones | 100 % |
| Sentencias | 98,94 % |
| Ramas | 91,46 % |

La medicion unitaria cubre la logica del frontend ubicada en `src/services`, `src/store`, `src/utils` y `src/facades`. Los flujos visuales completos deben complementarse con pruebas de componentes o end-to-end.

## Build de produccion

```powershell
npm run build
npm run preview
```

La salida se genera en `dist/`.

## Patrones relevantes

- **Facade:** `SmartLogixFacade` entrega un punto de acceso unico para la UI.
- **Singleton:** `ApiClient`, `SessionManager` y `SmartLogixFacade` mantienen una sola instancia.
- **Adapter/Normalizer:** los servicios transforman contratos backend a modelos consistentes para la UI.
- **Store:** Zustand centraliza autenticacion y carrito.

## Estructura de pruebas

Las suites estan en `src/test/` y siguen Arrange, Act, Assert:

- `apiClient.test.js`
- `facade.test.js`
- `normalizers.test.js`
- `services.test.js`
- `sessionManager.test.js`
- `stores.test.js`
- `validators-utils.test.js`
