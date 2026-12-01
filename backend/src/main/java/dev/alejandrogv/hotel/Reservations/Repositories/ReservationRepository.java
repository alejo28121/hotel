package dev.alejandrogv.hotel.Reservations.Repositories;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import dev.alejandrogv.hotel.Reservations.Models.CreateReservationRequest;

import dev.alejandrogv.hotel.Reservations.Models.ReservationSummary;
import java.util.List;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

@Repository
public class ReservationRepository {

    private final JdbcClient jdbc;

    public ReservationRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public record AvailableRoom(
            UUID roomId,
            String roomNumber,
            int nightlyRateCop
    ) {}
    public record ExistingReservation(
        UUID reference,
        UUID roomTypeId,
        LocalDate arrival,
        LocalDate departure,
        int guests,
        String guestName,
        String guestEmail,
        String ratePlan
    ) {
        public boolean matches(CreateReservationRequest request) {
            return roomTypeId.equals(request.roomTypeId())
                    && arrival.equals(request.arrival())
                    && departure.equals(request.departure())
                    && guests == request.guests()
                    && guestName.equals(request.guestName().strip())
                    && guestEmail.equals(request.guestEmail().strip())
                    && ratePlan.equals(request.ratePlan().name());
        }
    }

    public Optional<AvailableRoom> findAvailableRoom(
            UUID roomTypeId,
            LocalDate arrival,
            LocalDate departure,
            int guests
    ) {
        String sql = """
                SELECT
                    room.id AS room_id,
                    room.room_number,
                    rt.nightly_rate_cop
                FROM hotel_inventory.rooms AS room
                JOIN hotel_inventory.room_types AS rt
                    ON rt.id = room.room_type_id
                WHERE rt.id = :roomTypeId
                  AND rt.is_published = TRUE
                  AND room.is_active = TRUE
                  AND rt.capacity >= :guests
                  AND NOT EXISTS (
                      SELECT 1
                      FROM hotel_inventory.reservations AS reservation
                      WHERE reservation.room_id = room.id
                        AND reservation.status = 'CONFIRMED'
                        AND reservation.arrival < :departure
                        AND reservation.departure > :arrival
                  )
                ORDER BY room.room_number
                LIMIT 1
                """;

        return jdbc.sql(sql)
                .param("roomTypeId", roomTypeId)
                .param("arrival", arrival)
                .param("departure", departure)
                .param("guests", guests)
                .query((row, rowNumber) -> new AvailableRoom(
                        row.getObject("room_id", UUID.class),
                        row.getString("room_number"),
                        row.getInt("nightly_rate_cop")
                ))
                .optional();
    }

    public Optional<UUID> trySaveReservation(
        UUID requestId,
        CreateReservationRequest request,
        AvailableRoom room,
        long totalCop
    ) {
        String sql = """
                INSERT INTO hotel_inventory.reservations (
                    request_id,
                    room_id,
                    guest_name,
                    guest_email,
                    guest_count,
                    arrival,
                    departure,
                    rate_plan,
                    nightly_rate_cop,
                    total_cop
                )
                VALUES (
                    :requestId,
                    :roomId,
                    :guestName,
                    :guestEmail,
                    :guests,
                    :arrival,
                    :departure,
                    :ratePlan,
                    :nightlyRateCop,
                    :totalCop
                )
                ON CONFLICT DO NOTHING
                RETURNING id
                """;

        return jdbc.sql(sql)
                .param("requestId", requestId)
                .param("roomId", room.roomId())
                .param("guestName", request.guestName().strip())
                .param("guestEmail", request.guestEmail().strip())
                .param("guests", request.guests())
                .param("arrival", request.arrival())
                .param("departure", request.departure())
                .param("ratePlan", request.ratePlan().name())
                .param("nightlyRateCop", room.nightlyRateCop())
                .param("totalCop", totalCop)
                .query((row, rowNumber) -> row.getObject("id", UUID.class))
                .optional();
    }

    public Optional<ExistingReservation> findByRequestId(UUID requestId) {
        String sql = """
                SELECT
                    reservation.id AS reference,
                    room.room_type_id,
                    reservation.arrival,
                    reservation.departure,
                    reservation.guest_count,
                    reservation.guest_name,
                    reservation.guest_email,
                    reservation.rate_plan
                FROM hotel_inventory.reservations AS reservation
                JOIN hotel_inventory.rooms AS room
                    ON room.id = reservation.room_id
                WHERE reservation.request_id = :requestId
                """;

        return jdbc.sql(sql)
                .param("requestId", requestId)
                .query((row, rowNumber) -> new ExistingReservation(
                        row.getObject("reference", UUID.class),
                        row.getObject("room_type_id", UUID.class),
                        row.getObject("arrival", LocalDate.class),
                        row.getObject("departure", LocalDate.class),
                        row.getInt("guest_count"),
                        row.getString("guest_name"),
                        row.getString("guest_email"),
                        row.getString("rate_plan")
                ))
                .optional();
        }

    public List<ReservationSummary> findAllForDashboard() {
        String sql = """
                SELECT r.id, r.guest_name, room.room_number, r.arrival,
                       r.departure, r.total_cop, r.status
                FROM hotel_inventory.reservations r
                JOIN hotel_inventory.rooms room ON room.id = r.room_id
                ORDER BY r.created_at DESC, r.id DESC
                """;
        return jdbc.sql(sql).query((row, index) -> new ReservationSummary(
                row.getObject("id", UUID.class), row.getString("guest_name"),
                row.getString("room_number"), row.getObject("arrival", LocalDate.class),
                row.getObject("departure", LocalDate.class), row.getLong("total_cop"),
                row.getString("status"))).list();
    }
}
