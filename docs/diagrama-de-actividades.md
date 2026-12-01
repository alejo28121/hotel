# Diagrama de actividades de Casa Bruma

## Solicitud de una reserva

La actividad empieza cuando el huésped elige un tipo de habitación. El catálogo permite filtrar por capacidad. La disponibilidad para unas fechas concretas se comprueba al enviar la reserva.

```mermaid
flowchart TD
  I((●)) --> A("Elegir habitación, fechas, huéspedes y plan")
  A --> B{"¿Estancia válida?"}
  B -->|No| C("Corregir los datos")
  C --> A
  B -->|Sí| D("Ver el total estimado en COP")
  D --> E{"¿Reserva en línea habilitada?"}
  E -->|No| F("Descargar cotización")
  E -->|Sí| G("Completar nombre y correo")
  G --> H("Enviar solicitud con CSRF y clave de idempotencia")
  H --> J("Procesar la solicitud en el servidor")
  J --> K{"Respuesta"}
  K -->|200| L("Mostrar la referencia del hotel")
  K -->|409| M("Mostrar aviso de disponibilidad")
  K -->|Otro error| N("Mostrar aviso de error")
  M --> A
  N --> O{"¿Reintentar con los mismos datos?"}
  O -->|Sí| H
  O -->|No| Z(((●)))
  F --> Z
  L --> Z
```

## Procesamiento en el servidor

Esta vista desarrolla la actividad «Procesar la solicitud en el servidor» tras validar el formato de la petición. La clave identifica un envío y permite recuperar su referencia si el navegador repite la petición.

```mermaid
flowchart TD
  I((●)) --> A("Consultar la clave de la solicitud")
  A --> B{"¿Existe?"}
  B -->|Sí| C{"¿Coinciden los datos?"}
  C -->|Sí| OK("Devolver la referencia existente · 200")
  C -->|No| CON("Rechazar la reutilización de la clave · 409")
  B -->|No| D{"¿Llegada y duración válidas?"}
  D -->|No| BAD("Rechazar las fechas · 400")
  D -->|Sí| E("Elegir política de tarifa e iniciar intento")
  E --> F("Buscar una habitación disponible")
  F --> G{"¿Hay habitación?"}
  G -->|Sí| H("Calcular el total y solicitar la inserción")
  H --> J{"¿Se guardó?"}
  J -->|Sí| NEW("Devolver la nueva referencia · 200")
  G -->|No| K("Consultar de nuevo la clave")
  J -->|No| K
  K --> L{"¿Otro envío registró la clave?"}
  L -->|Sí| C
  L -->|No| M{"¿Había habitación y quedan intentos?"}
  M -->|Sí| F
  M -->|No| END409("Comunicar conflicto de disponibilidad · 409")
  OK --> Z(((●)))
  CON --> Z
  BAD --> Z
  NEW --> Z
  END409 --> Z
```

El servicio realiza hasta tres intentos de asignación. La tarifa flexible conserva el subtotal y la no reembolsable aplica el 90 % y redondea al peso. El frontend muestra el mismo aviso de disponibilidad para las respuestas 409.

## Consulta en Recepción

```mermaid
flowchart TD
  I((●)) --> A("Abrir Recepción con sesión administrativa")
  A --> B("Solicitar el listado con el token de acceso")
  B --> C{"Resultado de la consulta"}
  C -->|401 o 403| D("Mostrar aviso de acceso")
  C -->|Otro error| E("Mostrar error de carga")
  C -->|200| F("Calcular indicadores y mostrar reservas")
  F --> G{"Acción del administrador"}
  G -->|Buscar o filtrar| H("Aplicar criterios al listado cargado")
  H --> G
  G -->|Actualizar| B
  E -->|Actualizar| B
  G -->|Terminar| Z(((●)))
  D --> Z
```
