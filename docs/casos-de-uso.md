# Casos de uso de Casa Bruma

![Diagrama UML con los actores Huésped y Administrador](./casos-de-uso.svg)

El huésped utiliza el sitio público. El administrador entra a Recepción con una cuenta activa con rol ADMIN. El límite del sistema abarca tanto la aplicación React como la API Java. La base de datos forma parte de la implementación.

| Actor | Objetivo | Resultado observable |
|---|---|---|
| Huésped | Consultar el catálogo | Ve los tipos publicados y puede acotar la lista según la capacidad requerida. |
| Huésped | Ver el detalle y las fotos | Examina la descripción, las características, la tarifa y la galería. |
| Huésped | Cotizar una estancia | Elige fechas, número de huéspedes y plan. La página muestra el total estimado en COP. |
| Huésped | Descargar la cotización | Cuando la aplicación está configurada en modo cotización, descarga la estimación. La disponibilidad queda pendiente. |
| Huésped | Reservar una habitación | Introduce los datos de contacto y envía la solicitud. Si hay cupo, recibe una referencia. |
| Administrador | Iniciar sesión | Una cuenta autorizada puede entrar a Recepción. |
| Administrador | Consultar reservas | Ve huésped, referencia, habitación, llegada, salida, total y estado. Puede actualizar el listado. |
| Administrador | Buscar o filtrar reservas | Localiza registros por huésped, habitación o referencia, y puede combinar la búsqueda con un estado. |
| Administrador | Consultar indicadores de recepción | Revisa las llegadas y el valor de las reservas confirmadas. |

## Flujo de la reserva

1. El huésped elige un tipo de habitación e indica llegada, salida, ocupación y plan de tarifa.
2. La interfaz muestra una estimación. El huésped introduce nombre y correo y envía la solicitud.
3. El servidor valida las fechas y busca una habitación con capacidad y disponibilidad para esa estancia.
4. Con el precio de la habitación y el número de noches, el servidor calcula el total según el plan, guarda la reserva y devuelve la referencia.

Si la habitación se agota entre la consulta del catálogo y el envío, la API responde con un conflicto y el huésped puede elegir otras fechas. Si se reintenta una solicitud ya guardada con la misma clave y los mismos datos, se recupera su referencia.

## Lectura del diagrama

Cotizar y reservar incluyen el cálculo del total. Reservar también incluye comprobar la disponibilidad. Descargar la cotización extiende la cotización cuando está habilitado ese modo de operación. Buscar o filtrar extiende la consulta de reservas cuando el administrador desea acotar los resultados. Una sesión administrativa válida es precondición para consultar reservas e indicadores.
