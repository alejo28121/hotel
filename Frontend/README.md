# Casa Bruma · Frontend

Interfaz React y Vite del proyecto de hotel. La marca, las imágenes y las tarifas en COP son datos de muestra. El catálogo se edita en `src/Constants/hotel.js`.

## Desarrollo local

Desde la raíz del repositorio, abre dos terminales PowerShell.

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

```powershell
cd Frontend
npm ci
npm run dev
```

Abre la dirección que indique Vite. En desarrollo, Vite reenvía las llamadas de `/api` a Spring en el puerto 8080. Para cambiar el destino, copia `.env.example` a `.env.local`. Las variables con prefijo `VITE_` son públicas.

## Pantallas

| Ruta | Función |
| --- | --- |
| `/` | Buscar por capacidad, explorar las galerías, seleccionar fechas y descargar la cotización. |
| `/login` | Obtener el CSRF, enviar las credenciales y comprobar el rol con el dashboard de Spring. |
| `/dashboard` | Página en blanco para una sesión de administración válida. El acceso directo sin sesión redirige al login. |

React guarda el access token en memoria. Spring entrega la cookie de refresh al navegador. Hasta que se implemente el endpoint de renovación, recargar el dashboard o dejar vencer el token requiere un nuevo login.

## Reservas públicas

Las fechas sirven para cotizar las noches. El catálogo actual se filtra por capacidad. La confirmación de cupos corresponde al futuro módulo de reservas del backend.

El formulario incluye un adaptador en `src/services/reservations.js`. Cuando exista la ruta, configura su ruta relativa a la API en `VITE_RESERVATION_PATH`. El adaptador enviará `roomId`, `arrival`, `departure`, `guests`, `guestName` y `guestEmail` en JSON, con CSRF y una cabecera `Idempotency-Key`. El servidor deberá comprobar el cupo, calcular la tarifa y devolver un JSON con `reference` para mostrar el comprobante. Un HTTP 409 indica que las fechas se ocuparon.

## Organización

| Carpeta | Contenido |
| --- | --- |
| `src/pages`, `src/dashboard` | Páginas públicas, acceso y panel administrativo. |
| `src/components` | Componentes de hotel, habitaciones, reservas y navegación. |
| `src/services`, `src/hooks` | Contrato HTTP, cotizaciones y estado de sesión. |
| `src/Constants`, `src/styles` | Catálogo, metadatos y estilos por funcionalidad. |
| `public/images` | Fotografías generadas para la maqueta, con tamaños móvil y escritorio. |

## Producción

`npm run build` genera `dist/` con HTML prerenderizado para cada ruta. `npm run preview` permite revisarlo. Se incluyen títulos, descripciones, Open Graph, datos estructurados y directivas por página. Define `VITE_SITE_URL` con el origen HTTPS oficial para habilitar el canonical y el sitemap de la portada. El login y el dashboard se sirven con `noindex`.

En Vercel, el directorio raíz del proyecto es `Frontend`. En producción se necesita un proxy de `/api` al servidor Spring, o una URL de API configurada en `VITE_API_BASE_URL`. Si se usan subdominios, deben pertenecer al mismo sitio para la cookie `SameSite=Strict` y Spring debe permitir el origen concreto del frontend con credenciales y las cabeceras de la API.

`npm run lint` revisa el código y `npm test` comprueba la cotización y el contrato de acceso.
