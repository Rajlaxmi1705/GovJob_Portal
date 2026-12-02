package com.govjobportal.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.Arrays;
import java.util.Base64;

import org.junit.jupiter.api.Test;

import com.govjobportal.model.Role;
import com.govjobportal.model.User;

class JwtServiceTest {

    @Test
    void rejectsBase64UrlSecretWithClearError() {
        byte[] keyBytes = new byte[32];
        Arrays.fill(keyBytes, (byte) 0xff);
        String secret = Base64.getUrlEncoder().withoutPadding().encodeToString(keyBytes);

        assertThatThrownBy(() -> new JwtService(secret, 60_000))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("standard Base64")
                .hasMessageNotContaining(secret);
    }

    @Test
    void rejectsStandardBase64SecretThatIsTooShort() {
        String secret = Base64.getEncoder().encodeToString(new byte[31]);

        assertThatThrownBy(() -> new JwtService(secret, 60_000))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("at least 32 bytes");
    }

    @Test
    void generatesAndParsesHs256TokenWithAValidStandardBase64Secret() {
        String secret = Base64.getEncoder().encodeToString(new byte[32]);
        JwtService jwtService = new JwtService(secret, 60_000);
        User user = new User();
        user.setId(42L);
        user.setRole(Role.CANDIDATE);

        String token = jwtService.generateToken(user);

        assertThat(jwtService.parseToken(token).getSubject()).isEqualTo("42");
        assertThat(jwtService.parseToken(token).get("role", String.class)).isEqualTo("CANDIDATE");
    }
}
