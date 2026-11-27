package dev.alejandrogv.hotel.Config;

import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Objects;

import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

@Configuration
public class JwtConfig {

    @Bean
    public JwtDecoder jwtDecoder(@Value("${JWT_ACCESS_KEY}") String encodedKey) {
        byte[] keyBytes = Base64.getDecoder().decode(encodedKey);
        SecretKeySpec accessKey = new SecretKeySpec(keyBytes, "HmacSHA256");

        NimbusJwtDecoder decoder = NimbusJwtDecoder
                .withSecretKey(accessKey)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();

        var issuerAndTime = JwtValidators.createDefaultWithIssuer("hotel");

        var audience = new JwtClaimValidator<List<String>>(
                "aud", values -> values != null && values.contains("hotel-api"));

        var tokenUse = new JwtClaimValidator<String>(
                "token_use", "access"::equals);

        var expiration = new JwtClaimValidator<Instant>(
                "exp", Objects::nonNull);

        var subject = new JwtClaimValidator<String>(
                "sub", value -> value != null && !value.isBlank());

        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                issuerAndTime, audience, tokenUse, expiration, subject));

        return decoder;
    }
}