package dev.alejandrogv.hotel.Reservations.Models;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public record CreateReservationRequest(
        @NotNull UUID roomTypeId,
        @NotNull LocalDate arrival,
        @NotNull LocalDate departure,
        @NotNull @Positive Integer guests,
        @NotBlank @Size(max = 100) String guestName,
        @NotBlank @Email @Size(max = 254) String guestEmail,
        @NotNull RatePlan ratePlan
) {}