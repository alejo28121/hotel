package dev.alejandrogv.hotel.Rooms.Repositories;

import dev.alejandrogv.hotel.Rooms.Models.RoomTypeSummary;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import dev.alejandrogv.hotel.Rooms.Models.RoomTypeDetail;
import java.util.ArrayList;
import java.util.Optional;

import java.util.List;
import java.util.UUID;

@Repository
public class RoomTypeRepository {

    private final JdbcClient jdbc;

    public RoomTypeRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<RoomTypeSummary> findPublished() {
        String sql = """
                SELECT
                    rt.id,
                    rt.slug,
                    rt.name,
                    rt.category,
                    rt.capacity,
                    rt.area_m2,
                    rt.view_label,
                    rt.nightly_rate_cop,
                    (
                        SELECT photo.image_path
                        FROM hotel_inventory.room_type_photos AS photo
                        WHERE photo.room_type_id = rt.id
                        ORDER BY photo.sort_order
                        LIMIT 1
                    ) AS cover_image_path
                FROM hotel_inventory.room_types AS rt
                WHERE rt.is_published = TRUE
                ORDER BY rt.name, rt.id
                """;

        return jdbc.sql(sql)
                .query((row, rowNumber) -> new RoomTypeSummary(
                        row.getObject("id", UUID.class),
                        row.getString("slug"),
                        row.getString("name"),
                        row.getString("category"),
                        row.getInt("capacity"),
                        row.getBigDecimal("area_m2"),
                        row.getString("view_label"),
                        row.getInt("nightly_rate_cop"),
                        row.getString("cover_image_path")
                ))
                .list();
    }
    public Optional<RoomTypeDetail> findPublishedBySlug(String slug) {
        String sql = """
                SELECT
                    rt.id, rt.slug, rt.name, rt.description, rt.category,
                    rt.capacity, rt.area_m2, rt.bed_description,
                    rt.view_label, rt.nightly_rate_cop,
                    photo.image_path, photo.alt_text
                FROM hotel_inventory.room_types AS rt
                LEFT JOIN hotel_inventory.room_type_photos AS photo
                    ON photo.room_type_id = rt.id
                WHERE rt.slug = :slug
                AND rt.is_published = TRUE
                ORDER BY photo.sort_order
                """;

        return jdbc.sql(sql)
                .param("slug", slug)
                .query(rows -> {
                    if (!rows.next()) {
                        return Optional.empty();
                    }

                    var id = rows.getObject("id", UUID.class);
                    var roomSlug = rows.getString("slug");
                    var name = rows.getString("name");
                    var description = rows.getString("description");
                    var category = rows.getString("category");
                    int capacity = rows.getInt("capacity");
                    var area = rows.getBigDecimal("area_m2");
                    var bed = rows.getString("bed_description");
                    var view = rows.getString("view_label");
                    int rate = rows.getInt("nightly_rate_cop");

                    var photos = new ArrayList<RoomTypeDetail.Photo>();
                    do {
                        var imagePath = rows.getString("image_path");
                        if (imagePath != null) {
                            photos.add(new RoomTypeDetail.Photo(
                                    imagePath,
                                    rows.getString("alt_text")
                            ));
                        }
                    } while (rows.next());

                    return Optional.of(new RoomTypeDetail(
                            id, roomSlug, name, description, category,
                            capacity, area, bed, view, rate, List.copyOf(photos)
                    ));
                });
    }
}