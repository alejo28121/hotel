package dev.alejandrogv.hotel.Reservations.Controllers;

import dev.alejandrogv.hotel.Reservations.Models.CreateReservationRequest;
import dev.alejandrogv.hotel.Reservations.Services.ReservationService;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    public record ReservationResponse(UUID reference) {}

    @PostMapping
    public ResponseEntity<ReservationResponse> createReservation(
            @RequestHeader("Idempotency-Key") UUID requestId,
            @Valid @RequestBody CreateReservationRequest request
    ) {
        UUID reference = reservationService.createReservation(requestId, request);

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(new ReservationResponse(reference));
    }
}