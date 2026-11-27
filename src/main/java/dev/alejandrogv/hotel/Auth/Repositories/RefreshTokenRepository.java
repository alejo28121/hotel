package dev.alejandrogv.hotel.Auth.Repositories;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class RefreshTokenRepository {

    private final JdbcClient jdbc;

    public RefreshTokenRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public void saveRefreshToken(UUID userId, String refreshToken, Instant expiresAt) {
        String sql = """
                INSERT INTO hotel_auth.refresh_tokens (
                    user_id,
                    token_hash,
                    expires_at
                )
                VALUES (:userId, :tokenHash, :expiresAt)
                """;

        jdbc.sql(sql)
                .param("userId", userId)
                .param("tokenHash", hashRefreshToken(refreshToken))
                .param("expiresAt", Timestamp.from(expiresAt))
                .update();
    }

    private String hashRefreshToken(String refreshToken) {
        try {
            MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
            byte[] tokenBytes = refreshToken.getBytes(StandardCharsets.UTF_8);
            byte[] hashBytes = sha256.digest(tokenBytes);
            return HexFormat.of().formatHex(hashBytes);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 is unavailable", exception);
        }
    }
}