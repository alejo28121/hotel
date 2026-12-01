package dev.alejandrogv.hotel.Reservations.Models;

import java.time.LocalDate;
import java.util.UUID;

public record ReservationSummary(UUID reference, String guestName, String roomNumber,
        LocalDate arrival, LocalDate departure, long totalCop, String status) {}
