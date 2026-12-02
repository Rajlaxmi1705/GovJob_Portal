package com.govjobportal.security;

import java.util.Base64;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.govjobportal.model.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

/**
 * Creates and verifies signed JWTs (HMAC-SHA, JJWT 0.12.x API).
 *
 * The secret comes from the JWT_SECRET environment variable (or backend/.env) and must be
 * STANDARD Base64 (characters A-Z a-z 0-9 + / and = padding) that decodes to at least 32 bytes.
 * Generate one with:  openssl rand -base64 64
 *
 * An invalid secret stops the application at startup with a clear message. The secret value
 * itself is never logged.
 */
@Service
public class JwtService {

    /** HS256 needs a key of at least 256 bits = 32 bytes. */
    private static final int MIN_KEY_BYTES = 32;

    private final SecretKey key;
    private final long expirationMs;

    public JwtService(@Value("${app.jwt.secret}") String secret,
                      @Value("${app.jwt.expiration-ms}") long expirationMs) {
        this.key = buildKey(secret);
        this.expirationMs = expirationMs;
    }

    private static SecretKey buildKey(String secret) {
        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("JWT_SECRET is empty. Set it in backend/.env or as an environment variable.");
        }

        byte[] keyBytes;
        try {
            // java.util.Base64.getDecoder() is STRICT: it rejects '_', '-', spaces and any other
            // non-Base64 character. (JJWT's lenient decoder can silently skip some of them.)
            keyBytes = Base64.getDecoder().decode(secret.trim());
        } catch (IllegalArgumentException e) {
            // Do not include the secret or the original message (which may quote it) in the error.
            throw new IllegalStateException("JWT_SECRET is not valid standard Base64 (it may contain '_' or '-', "
                    + "which are Base64URL characters). Generate a new one with: openssl rand -base64 64");
        }

        if (keyBytes.length < MIN_KEY_BYTES) {
            throw new IllegalStateException("JWT_SECRET decodes to only " + keyBytes.length
                    + " bytes; at least " + MIN_KEY_BYTES + " bytes are required. Use: openssl rand -base64 64");
        }

        // Picks HS256 / HS384 / HS512 automatically from the key length (64 bytes -> HS512).
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(User user) {
        Date now = new Date();
        return Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .claim("role", user.getRole().name())
                .issuedAt(now)
                .expiration(new Date(now.getTime() + expirationMs))
                .signWith(key)
                .compact();
    }

    /** Throws a JwtException if the token is tampered with, malformed or expired. */
    public Claims parseToken(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}
