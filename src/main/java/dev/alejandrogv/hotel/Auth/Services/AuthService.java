package dev.alejandrogv.hotel.Auth.Services;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import dev.alejandrogv.hotel.Auth.Repositories.AuthRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthRepository authRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder(12);
    private final String backupHash = passwordEncoder.encode(UUID.randomUUID().toString());

    private final AuthRepository AuthRepository;
    private final TokenService tokenService;
    private final RefreshTokenRepository refreshTokenRepository;

    public AuthService(
            AuthRepository authRepository,
            TokenService tokenService,
            RefreshTokenRepository refreshTokenRepository) {
        this.authRepository = authRepository;
        this.tokenService = tokenService;
        this.refreshTokenRepository = refreshTokenRepository;
    }

    public boolean ValidateCredentials(String email, String password) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            return false;
        }

        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            return false;
        }

        var user = authRepository.SearchByEmail(email);

        String hash = user.isPresent()
                ? user.get().passwordHash()
                : backupHash;

        boolean matches = passwordEncoder.matches(password, hash);

        return matches && user.isPresent() && user.get().active();
    }
}