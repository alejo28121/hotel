package dev.alejandrogv.hotel.Rooms.Models;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record RoomTypeDetail(
        UUID id,
        String slug,
        String name,
        String description,
        String category,
        int capacity,
        BigDecimal areaM2,
        String bedDescription,
        String viewLabel,
        int nightlyRateCop,
        List<Photo> photos
) {
    public record Photo(String imagePath, String altText) {}
}