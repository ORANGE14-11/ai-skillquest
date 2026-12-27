package dev.skillquest.api.security;

import dev.skillquest.api.user.AppUser;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;

@Service
public class JwtService {
  private final SecretKey key;
  private final long expirationMinutes;
  public JwtService(@Value("${app.jwt.secret}") String secret, @Value("${app.jwt.expiration-minutes}") long expirationMinutes) {
    if (secret == null || secret.length() < 32) {
      byte[] random = new byte[48]; new SecureRandom().nextBytes(random);
      secret = Base64.getEncoder().encodeToString(random);
      org.slf4j.LoggerFactory.getLogger(getClass()).warn("JWT_SECRET is missing or too short; generated an ephemeral development secret. Tokens will expire at restart.");
    }
    this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    this.expirationMinutes = expirationMinutes;
  }
  public String issue(AppUser user) {
    Instant now = Instant.now();
    return Jwts.builder().subject(user.getEmail()).claim("uid", user.getId()).claim("role", user.getRole().name())
      .issuedAt(Date.from(now)).expiration(Date.from(now.plusSeconds(expirationMinutes * 60))).signWith(key).compact();
  }
  public Claims parse(String token) { return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload(); }
  public Instant expirationFromNow() { return Instant.now().plusSeconds(expirationMinutes * 60); }
}
