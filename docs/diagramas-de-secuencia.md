# Diagramas de secuencia de Casa Bruma

## Enviar una reserva desde la web

```mermaid
sequenceDiagram
  actor H as Huésped
  participant UI as Formulario React
  participant A as API de autenticación
  participant C as ReservationController
  participant S as ReservationService
  H->>UI: Enviar estancia, contacto y plan
  UI->>A: GET /api/v1/auth/csrf
  A-->>UI: Datos para el encabezado CSRF
  UI->>C: POST /api/v1/reservations con CSRF e Idempotency-Key
  C->>S: createReservation(requestId, request)
  alt Reserva guardada o reintento idéntico ya guardado
    S-->>C: UUID de la reserva
    C-->>UI: 200 con reference
    UI-->>H: Mostrar referencia
  else Conflicto de disponibilidad o clave
    S-->>C: ResponseStatusException (409)
    Note over C,UI: Spring genera la respuesta HTTP de error
    C-->>UI: 409
    UI-->>H: Mostrar aviso de disponibilidad
  end
```

## Asignar habitación y calcular la tarifa

La secuencia amplía la llamada a ReservationService para una solicitud nueva con fechas válidas y cupo. El repositorio accede a PostgreSQL mediante JdbcClient.

```mermaid
sequenceDiagram
  participant S as ReservationService
  participant R as ReservationRepository
  participant P as PricingPolicy
  participant DB as PostgreSQL
  S->>R: findByRequestId(requestId)
  R->>DB: Buscar reserva por request_id
  DB-->>R: Sin coincidencias
  R-->>S: Optional.empty()
  S->>S: Validar fechas, contar noches y elegir política
  S->>R: findAvailableRoom(tipo, llegada, salida, huéspedes)
  R->>DB: Buscar habitación activa con capacidad y sin solapamientos
  DB-->>R: Habitación y tarifa por noche
  R-->>S: AvailableRoom
  S->>P: calculateTotal(nightlyRateCop, nights)
  P->>P: applyRatePlan(subtotal) según la clase concreta
  P-->>S: Total en COP
  S->>R: trySaveReservation(requestId, request, room, totalCop)
  R->>DB: INSERT con ON CONFLICT DO NOTHING y RETURNING id
  DB-->>R: Identificador asignado
  R-->>S: Referencia guardada
```

Si la primera búsqueda encuentra una solicitud idéntica, el servicio devuelve su referencia de inmediato. Si falla la inserción o ya no hay cupo, el servicio vuelve a consultar la clave antes de decidir si corresponde reintentar o comunicar un conflicto. El [diagrama de actividades](./diagrama-de-actividades.md) detalla esas decisiones.

## Consultar reservas como administrador

Al iniciar sesión, React recibe el token de acceso y consulta la identidad en `GET /api/v1/dashboard`. Con el rol ADMIN, la pantalla de Recepción carga el listado. Esta secuencia se repite al pulsar **Actualizar**.

```mermaid
sequenceDiagram
  participant UI as Recepción en React
  participant F as Spring Security
  participant C as DashboardController
  participant R as ReservationRepository
  participant DB as PostgreSQL
  UI->>F: GET /api/v1/dashboard/reservations con Bearer
  alt Token válido y rol ADMIN
    F->>C: listReservations()
    C->>R: findAllForDashboard()
    R->>DB: Consultar reservas y números de habitación
    DB-->>R: Filas ordenadas por creación
    R-->>C: Lista de ReservationSummary
    C-->>UI: 200 con listado
    UI->>UI: Actualizar tabla, indicadores y próximas llegadas
  else Acceso denegado
    F-->>UI: 401 o 403
    UI->>UI: Mostrar aviso de acceso
  end
```
