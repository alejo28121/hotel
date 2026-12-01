package dev.alejandrogv.hotel.Reservations.Services;

import dev.alejandrogv.hotel.Reservations.Models.CreateReservationRequest;
import dev.alejandrogv.hotel.Reservations.Pricing.FlexibleRate;
import dev.alejandrogv.hotel.Reservations.Pricing.NonRefundableRate;
import dev.alejandrogv.hotel.Reservations.Pricing.PricingPolicy;
import dev.alejandrogv.hotel.Reservations.Repositories.ReservationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.UUID;

@Service
public class ReservationService {

    private static final ZoneId HOTEL_ZONE = ZoneId.of("America/Bogota");
    private static final int MAX_ATTEMPTS = 3;

    private final ReservationRepository repository;
    private final PricingPolicy flexibleRate = new FlexibleRate();
    private final PricingPolicy nonRefundableRate = new NonRefundableRate();

    public ReservationService(ReservationRepository repository) {
        this.repository = repository;
    }

    public UUID createReservation(UUID requestId, CreateReservationRequest request) {
        var previous = findMatchingReference(requestId, request);
        if (previous.isPresent()) {
            return previous.get();
        }

        if (request.arrival().isBefore(LocalDate.now(HOTEL_ZONE))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Arrival cannot be in the past"
            );
        }

        long nights = ChronoUnit.DAYS.between(request.arrival(), request.departure());
        if (nights < 1 || nights > Integer.MAX_VALUE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid stay length"
            );
        }

        PricingPolicy policy = switch (request.ratePlan()) {
            case FLEXIBLE -> flexibleRate;
            case NON_REFUNDABLE -> nonRefundableRate;
        };

        for (int attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
            var available = repository.findAvailableRoom(
                    request.roomTypeId(), request.arrival(),
                    request.departure(), request.guests()
            );

            if (available.isPresent()) {
                var room = available.get();
                long totalCop = policy.calculateTotal(room.nightlyRateCop(), (int) nights);
                var reference = repository.trySaveReservation(requestId, request, room, totalCop);

                if (reference.isPresent()) {
                    return reference.get();
                }
            }

            // A concurrent retry may already have saved this request.
            previous = findMatchingReference(requestId, request);
            if (previous.isPresent()) {
                return previous.get();
            }

            if (available.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "No room available for this stay"
                );
            }
        }

        throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Availability changed. Please try again"
        );
    }

    private Optional<UUID> findMatchingReference(
            UUID requestId, CreateReservationRequest request
    ) {
        return repository.findByRequestId(requestId).map(existing -> {
            if (!existing.matches(request)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Idempotency key already used for a different request"
                );
            }
            return existing.reference();
        });
    }
}