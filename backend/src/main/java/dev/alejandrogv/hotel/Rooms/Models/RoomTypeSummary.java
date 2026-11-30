package dev.alejandrogv.hotel.Rooms.Models;
import java.math.BigDecimal;

import java.util.UUID;

public record RoomTypeSummary(
        UUID id,
        String slug,
        String name,
        String category,
        int capacity,
        BigDecimal areaM2,
        String viewLabel,
        int nightlyRateCop,
        String coverImagePath
) {}