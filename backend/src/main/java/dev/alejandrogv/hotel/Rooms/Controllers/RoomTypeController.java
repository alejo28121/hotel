package dev.alejandrogv.hotel.Rooms.Controllers;

import dev.alejandrogv.hotel.Rooms.Models.RoomTypeSummary;
import dev.alejandrogv.hotel.Rooms.Repositories.RoomTypeRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import dev.alejandrogv.hotel.Rooms.Models.RoomTypeDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@RestController
@RequestMapping("/api/v1/room-types")
public class RoomTypeController {

    private final RoomTypeRepository roomTypeRepository;

    public RoomTypeController(RoomTypeRepository roomTypeRepository) {
        this.roomTypeRepository = roomTypeRepository;
    }

    @GetMapping
    public List<RoomTypeSummary> findAll() {
        return roomTypeRepository.findPublished();
    }

    @GetMapping("/{slug}")
    public ResponseEntity<RoomTypeDetail> findBySlug(@PathVariable("slug") String slug) {
        return ResponseEntity.of(roomTypeRepository.findPublishedBySlug(slug));
    }
}