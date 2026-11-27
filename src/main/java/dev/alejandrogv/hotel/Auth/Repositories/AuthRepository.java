package dev.alejandrogv.hotel.Auth.Repositories;

import java.util.Optional;
import java.util.UUID;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class AuthRepository {

    private final JdbcClient jdbc;

    public AuthRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public record UserLogin(
            UUID id,
            String passwordHash,
            String role,
            boolean active
    ) {}

    public Optional<UserLogin> SearchByEmail(String email) {
        String sql = """
                SELECT id, password_hash, role, active
                FROM hotel_auth.users
                WHERE email = lower(trim(:email))
                """;

        return jdbc.sql(sql)
                .param("email", email)
                .query((row, columnNumber) -> new UserLogin(
                        row.getObject("id", UUID.class),
                        row.getString("password_hash"),
                        row.getString("role"),
                        row.getBoolean("active")
                ))
                .optional();
    }
}