package dev.alejandrogv.hotel.Rooms.Repositories;

import dev.alejandrogv.hotel.Rooms.Models.RoomTypeSummary;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertEquals;

@SpringBootTest
class RoomTypeRepositoryTest {

    @Autowired
    private RoomTypeRepository roomTypeRepository;

    @Test
    void findsPublishedGardenRoomWithItsCoverPhoto() {
        var rooms = roomTypeRepository.findPublished();

        RoomTypeSummary gardenRoom = rooms.stream()
                .filter(room -> room.slug().equals("jardin"))
                .findFirst()
                .orElseThrow(() -> new AssertionError("Published room type 'jardin' was not found"));

        assertEquals(2, gardenRoom.capacity());
        assertEquals(380000, gardenRoom.nightlyRateCop());
        assertEquals("/images/room-jardin.webp", gardenRoom.coverImagePath());
    }
}