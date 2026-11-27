package dev.alejandrogv.hotel.Auth.Services;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.UUID;

@Service
public class TokenService {

    public static final Duration REFRESH_TTL = Duration.ofDays(7);
    private static final Duration ACCESS_TTL = Duration.ofMinutes(15);

    private final Algorithm accessAlgorithm;
    private final Algorithm refreshAlgorithm;

    public TokenService(
            @Value("${JWT_ACCESS_KEY}") String accessKey,
            @Value("${JWT_REFRESH_KEY}") String refreshKey) {

        byte[] accessBytes = Base64.getDecoder().decode(accessKey);
        byte[] refreshBytes = Base64.getDecoder().decode(refreshKey);

        if (accessBytes.length < 32 || refreshBytes.length < 32
                || MessageDigest.isEqual(accessBytes, refreshBytes)) {
            throw new IllegalArgumentException(
                    "Configure two distinct JWT keys of at least 32 bytes");
        }

        this.accessAlgorithm = Algorithm.HMAC256(accessBytes);
        this.refreshAlgorithm = Algorithm.HMAC256(refreshBytes);
    }

    public record Tokens(
            String accessToken,
            String refreshToken,
            Instant refreshExpiresAt
    ) {}

    public Tokens Generate(UUID userId, String role) {
        Instant now = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        Instant refreshExpiresAt = now.plus(REFRESH_TTL);

        String accessToken = JWT.create()
                .withIssuer("hotel")
                .withAudience("hotel-api")
                .withSubject(userId.toString())
                .withClaim("role", role)
                .withClaim("token_use", "access")
                .withJWTId(UUID.randomUUID().toString())
                .withIssuedAt(now)
                .withExpiresAt(now.plus(ACCESS_TTL))
                .sign(accessAlgorithm);

        String refreshToken = JWT.create()
                .withIssuer("hotel")
                .withAudience("hotel-refresh")
                .withSubject(userId.toString())
                .withClaim("token_use", "refresh")
                .withJWTId(UUID.randomUUID().toString())
                .withIssuedAt(now)
                .withExpiresAt(refreshExpiresAt)
                .sign(refreshAlgorithm);

        return new Tokens(accessToken, refreshToken, refreshExpiresAt);
    }
}