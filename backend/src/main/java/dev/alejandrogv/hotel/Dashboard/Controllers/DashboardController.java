package dev.alejandrogv.hotel.Dashboard.Controllers;

import dev.alejandrogv.hotel.Reservations.Models.ReservationSummary;
import dev.alejandrogv.hotel.Reservations.Repositories.ReservationRepository;
import java.util.List;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final ReservationRepository reservations;

    public DashboardController(ReservationRepository reservations) {
        this.reservations = reservations;
    }

    @GetMapping("/reservations")
    public ResponseEntity<List<ReservationSummary>> listReservations() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(reservations.findAllForDashboard());
    }

    public record DashboardResponse(String userId, String role) {}

    @GetMapping
    public DashboardResponse getDashboard(@AuthenticationPrincipal Jwt jwt) {
        return new DashboardResponse(
                jwt.getSubject(),
                jwt.getClaimAsString("role")
        );
    }
}