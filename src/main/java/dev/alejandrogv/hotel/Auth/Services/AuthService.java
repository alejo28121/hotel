package dev.alejandrogv.hotel.Auth.Services;

import java.nio.charset.StandardCharsets;
import java.util.Optional;
import java.util.UUID;

import dev.alejandrogv.hotel.Auth.Repositories.AuthRepository;
import dev.alejandrogv.hotel.Auth.Repositories.RefreshTokenRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthRepository authRepository;
    private final TokenService tokenService;
    private final RefreshTokenRepository refreshTokenRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder(12);
    private final String backupHash = passwordEncoder.encode(UUID.randomUUID().toString());

    public AuthService(
            AuthRepository authRepository,
            TokenService tokenService,
            RefreshTokenRepository refreshTokenRepository) {
        this.authRepository = authRepository;
        this.tokenService = tokenService;
        this.refreshTokenRepository = refreshTokenRepository;
    }

    public Optional<TokenService.Tokens> login(String email, String password) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            return Optional.empty();
        }

        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            return Optional.empty();
        }

        var user = authRepository.SearchByEmail(email);

        String passwordHash = user.isPresent()
                ? user.get().passwordHash()
                : backupHash;

        boolean passwordMatches = passwordEncoder.matches(password, passwordHash);

        if (!passwordMatches || user.isEmpty()) {
            return Optional.empty();
        }

        var employee = user.get();

        if (!employee.active()) {
            return Optional.empty();
        }

        var tokens = tokenService.Generate(employee.id(), employee.role());

        refreshTokenRepository.saveRefreshToken(
                employee.id(),
                tokens.refreshToken(),
                tokens.refreshExpiresAt()
        );

        return Optional.of(tokens);
    }
}