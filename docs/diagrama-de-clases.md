# Diagrama de clases de Casa Bruma

Backend Java de `alejo28121/hotel`, revisión `362b0c8`. Las vistas comparten nombres de clase para seguir el flujo entre módulos. Los 23 archivos Java de producción declaran 31 tipos, incluidos ocho records anidados. El último diagrama recoge las tres clases de prueba.

`+` público · `−` privado · `#` protegido · `~` acceso de paquete. Una flecha continua indica una referencia conservada como atributo y una discontinua indica uso. El triángulo apunta al padre o a la interfaz. En los records se muestran los componentes; cada uno tiene un accesor público con el mismo nombre. Se omiten miembros generados por Java. `StringMap` abrevia `Map<String, String>` y `SummaryList` abrevia `List<ReservationSummary>`.

## Autenticación

```mermaid
classDiagram
direction TB
class AuthController {
  -AuthService authService
  -boolean secureCookie
  +AuthController(AuthService authService, boolean secureCookie)
  +login(LoginRequest request) ResponseEntity~StringMap~
  +csrf(CsrfToken csrfToken) StringMap
}
class LoginRequest {
  <<Record>>
  -String email
  -String password
}
class AuthService {
  -AuthRepository authRepository
  -TokenService tokenService
  -RefreshTokenRepository refreshTokenRepository
  -BCryptPasswordEncoder passwordEncoder
  -String backupHash
  +AuthService(AuthRepository authRepository, TokenService tokenService, RefreshTokenRepository refreshTokenRepository)
  +login(String email, String password) Optional~Tokens~
}
class AuthRepository {
  -JdbcClient jdbc
  +AuthRepository(JdbcClient jdbc)
  +SearchByEmail(String email) Optional~UserLogin~
}
class UserLogin {
  <<Record>>
  -UUID id
  -String passwordHash
  -String role
  -boolean active
}
class RefreshTokenRepository {
  -JdbcClient jdbc
  +RefreshTokenRepository(JdbcClient jdbc)
  +saveRefreshToken(UUID userId, String refreshToken, Instant expiresAt) void
  -hashRefreshToken(String refreshToken) String
}
class TokenService {
  +Duration REFRESH_TTL$
  -Duration ACCESS_TTL$
  -Algorithm accessAlgorithm
  -Algorithm refreshAlgorithm
  +TokenService(String accessKey, String refreshKey)
  +Generate(UUID userId, String role) Tokens
}
class Tokens {
  <<Record>>
  -String accessToken
  -String refreshToken
  -Instant refreshExpiresAt
}
AuthController --> AuthService
AuthController ..> LoginRequest
AuthController ..> Tokens
AuthController ..> TokenService : REFRESH_TTL
AuthService --> AuthRepository
AuthService --> TokenService
AuthService --> RefreshTokenRepository
AuthService ..> UserLogin
AuthService ..> Tokens
AuthRepository ..> UserLogin
TokenService ..> Tokens
```

## Catálogo de habitaciones

```mermaid
classDiagram
direction TB
class RoomTypeController {
  -RoomTypeRepository roomTypeRepository
  +RoomTypeController(RoomTypeRepository roomTypeRepository)
  +findAll() List~RoomTypeSummary~
  +findBySlug(String slug) ResponseEntity~RoomTypeDetail~
}
class RoomTypeRepository {
  -JdbcClient jdbc
  +RoomTypeRepository(JdbcClient jdbc)
  +findPublished() List~RoomTypeSummary~
  +findPublishedBySlug(String slug) Optional~RoomTypeDetail~
}
class RoomTypeSummary {
  <<Record>>
  -UUID id
  -String slug
  -String name
  -String category
  -int capacity
  -BigDecimal areaM2
  -String viewLabel
  -int nightlyRateCop
  -String coverImagePath
}
class RoomTypeDetail {
  <<Record>>
  -UUID id
  -String slug
  -String name
  -String description
  -String category
  -int capacity
  -BigDecimal areaM2
  -String bedDescription
  -String viewLabel
  -int nightlyRateCop
  -List~Photo~ photos
}
class Photo {
  <<Record>>
  -String imagePath
  -String altText
}
RoomTypeController --> RoomTypeRepository
RoomTypeController ..> RoomTypeSummary
RoomTypeController ..> RoomTypeDetail
RoomTypeRepository ..> RoomTypeSummary
RoomTypeRepository ..> RoomTypeDetail
RoomTypeRepository ..> Photo
RoomTypeDetail --> "0..*" Photo : photos
```

## Alta de reservas

```mermaid
classDiagram
direction TB
class ReservationController {
  -ReservationService reservationService
  +ReservationController(ReservationService reservationService)
  +createReservation(UUID requestId, CreateReservationRequest request) ResponseEntity~ReservationResponse~
}
class ReservationService {
  -ZoneId HOTEL_ZONE$
  -int MAX_ATTEMPTS$
  -ReservationRepository repository
  -PricingPolicy flexibleRate
  -PricingPolicy nonRefundableRate
  +ReservationService(ReservationRepository repository)
  +createReservation(UUID requestId, CreateReservationRequest request) UUID
  -findMatchingReference(UUID requestId, CreateReservationRequest request) Optional~UUID~
}
class CreateReservationRequest {
  <<Record>>
  -UUID roomTypeId
  -LocalDate arrival
  -LocalDate departure
  -Integer guests
  -String guestName
  -String guestEmail
  -RatePlan ratePlan
}
class ReservationResponse {
  <<Record>>
  -UUID reference
}
class RatePlan {
  <<Enumeration>>
  FLEXIBLE
  NON_REFUNDABLE
}
ReservationController --> ReservationService
ReservationController ..> CreateReservationRequest
ReservationController ..> ReservationResponse
ReservationService ..> CreateReservationRequest
ReservationService --> ReservationRepository
ReservationService --> PricingPolicy : flexibleRate y nonRefundableRate
CreateReservationRequest --> RatePlan
```

## Disponibilidad y recepción

```mermaid
classDiagram
direction TB
class ReservationRepository {
  -JdbcClient jdbc
  +ReservationRepository(JdbcClient jdbc)
  +findAvailableRoom(UUID roomTypeId, LocalDate arrival, LocalDate departure, int guests) Optional~AvailableRoom~
  +trySaveReservation(UUID requestId, CreateReservationRequest request, AvailableRoom room, long totalCop) Optional~UUID~
  +findByRequestId(UUID requestId) Optional~ExistingReservation~
  +findAllForDashboard() List~ReservationSummary~
}
class AvailableRoom {
  <<Record>>
  -UUID roomId
  -String roomNumber
  -int nightlyRateCop
}
class ExistingReservation {
  <<Record>>
  -UUID reference
  -UUID roomTypeId
  -LocalDate arrival
  -LocalDate departure
  -int guests
  -String guestName
  -String guestEmail
  -String ratePlan
  +matches(CreateReservationRequest request) boolean
}
class ReservationSummary {
  <<Record>>
  -UUID reference
  -String guestName
  -String roomNumber
  -LocalDate arrival
  -LocalDate departure
  -long totalCop
  -String status
}
class DashboardController {
  -ReservationRepository reservations
  +DashboardController(ReservationRepository reservations)
  +listReservations() ResponseEntity~SummaryList~
  +getDashboard(Jwt jwt) DashboardResponse
}
class DashboardResponse {
  <<Record>>
  -String userId
  -String role
}
DashboardController --> ReservationRepository
DashboardController ..> DashboardResponse
DashboardController ..> ReservationSummary
ReservationRepository ..> ReservationSummary
ReservationRepository ..> AvailableRoom
ReservationRepository ..> ExistingReservation
ReservationRepository ..> CreateReservationRequest
ExistingReservation ..> CreateReservationRequest : matches
ReservationService ..> AvailableRoom
ReservationService ..> ExistingReservation
```

## Cálculo de tarifas

```mermaid
classDiagram
direction TB
class PricingPolicy {
  <<Interface>>
  +calculateTotal(int nightlyRateCop, int nights) long
}
class RoomRate {
  <<Abstract>>
  +calculateTotal(int nightlyRateCop, int nights) long
  #applyRatePlan(long subtotal) long*
}
class FlexibleRate {
  #applyRatePlan(long subtotal) long
}
class NonRefundableRate {
  -BigDecimal PAYABLE_FRACTION$
  #applyRatePlan(long subtotal) long
}
PricingPolicy <|.. RoomRate
RoomRate <|-- FlexibleRate
RoomRate <|-- NonRefundableRate
ReservationService --> PricingPolicy
ReservationService ..> FlexibleRate : crea
ReservationService ..> NonRefundableRate : crea
```

## Arranque y configuración

```mermaid
classDiagram
direction TB
class BackendApplication {
  +main(String[] args) void$
}
class JwtConfig {
  +jwtDecoder(String encodedKey) JwtDecoder
}
class SecurityConfig {
  +securityFilterChain(HttpSecurity http) SecurityFilterChain
}
BackendApplication ..> SpringApplication : run
JwtConfig ..> JwtDecoder : configura
SecurityConfig ..> SecurityFilterChain : configura
```

## Pruebas

```mermaid
classDiagram
direction TB
class BackendApplicationTests {
  -AuthRepository authRepository
  ~consultaLaTablaDeUsuarios() void
}
class RoomTypeRepositoryTest {
  -RoomTypeRepository roomTypeRepository
  ~findsPublishedGardenRoomWithItsCoverPhoto() void
}
class PricingPolicyTest {
  ~flexibleRateChargesFullPrice() void
  ~nonRefundableRateAppliesTenPercentDiscount() void
  ~nonRefundableRateRoundsHalfAPesoUp() void
  ~rejectsNonPositivePriceOrNights() void
}
BackendApplicationTests --> AuthRepository
RoomTypeRepositoryTest --> RoomTypeRepository
RoomTypeRepositoryTest ..> RoomTypeSummary
PricingPolicyTest ..> PricingPolicy
PricingPolicyTest ..> FlexibleRate
PricingPolicyTest ..> NonRefundableRate
```

Los tipos anidados son `AuthController.LoginRequest`, `AuthRepository.UserLogin`, `TokenService.Tokens`, `RoomTypeDetail.Photo`, `ReservationController.ReservationResponse`, `ReservationRepository.AvailableRoom`, `ReservationRepository.ExistingReservation` y `DashboardController.DashboardResponse`.
