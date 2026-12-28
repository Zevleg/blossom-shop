package com.blossom.shop.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.blossom.shop.user.Role;
import com.blossom.shop.user.User;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidationException;
import org.springframework.test.util.ReflectionTestUtils;

class JwtServiceTest {

    private static final Instant NOW = Instant.parse("2030-01-01T10:00:00Z");

    private final JwtProperties properties =
            new JwtProperties("0123456789abcdef0123456789abcdef", "test-issuer", Duration.ofHours(1));
    private final SecurityConfig config = new SecurityConfig();
    private final JwtDecoder decoder = config.jwtDecoder(properties);

    @Test
    void issuedTokenCarriesIdentityRolesAndExpiry() {
        JwtService service = serviceAt(NOW);

        JwtService.IssuedToken issued = service.issue(user());
        Jwt jwt = decodeAt(issued.value());

        assertThat(jwt.getSubject()).isEqualTo("7");
        assertThat(jwt.getClaimAsString("iss")).isEqualTo("test-issuer");
        assertThat(jwt.<String>getClaim("email")).isEqualTo("ana@example.com");
        assertThat(jwt.getClaimAsStringList(JwtService.ROLES_CLAIM)).containsExactly("ADMIN");
        assertThat(issued.expiresAt()).isEqualTo(NOW.plus(Duration.ofHours(1)));
    }

    @Test
    void expiredTokenIsRejected() {
        String token = serviceAt(Instant.parse("2000-01-01T00:00:00Z")).issue(user()).value();

        assertThatThrownBy(() -> decoder.decode(token)).isInstanceOf(JwtValidationException.class);
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        JwtProperties other = new JwtProperties("ffffffffffffffffffffffffffffffff", "test-issuer", Duration.ofHours(1));
        JwtService foreign = new JwtService(config.jwtEncoder(other), other, Clock.systemUTC());
        String token = foreign.issue(user()).value();

        assertThatThrownBy(() -> decoder.decode(token)).isInstanceOf(RuntimeException.class);
    }

    @Test
    void tokenFromAnotherIssuerIsRejected() {
        JwtProperties other = new JwtProperties(properties.secret(), "someone-else", Duration.ofHours(1));
        JwtService foreign = new JwtService(config.jwtEncoder(other), other, Clock.systemUTC());
        String token = foreign.issue(user()).value();

        assertThatThrownBy(() -> decoder.decode(token)).isInstanceOf(JwtValidationException.class);
    }

    private JwtService serviceAt(Instant instant) {
        return new JwtService(config.jwtEncoder(properties), properties, Clock.fixed(instant, ZoneOffset.UTC));
    }

    private Jwt decodeAt(String token) {
        return decoder.decode(token);
    }

    private static User user() {
        User user = new User("Ana", "ana@example.com", "hash", Role.ADMIN);
        ReflectionTestUtils.setField(user, "id", 7L);
        return user;
    }
}
