package dev.skillquest.api.auth;

import dev.skillquest.api.common.ApiException;
import dev.skillquest.api.security.CurrentUser;
import dev.skillquest.api.security.JwtService;
import dev.skillquest.api.user.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.Map;

@RestController @RequestMapping("/api/auth")
public class AuthController {
  private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt; private final CurrentUser current;
  public AuthController(UserRepository users, PasswordEncoder encoder, JwtService jwt, CurrentUser current) { this.users = users; this.encoder = encoder; this.jwt = jwt; this.current = current; }
  public record LoginRequest(@Email @NotBlank String email, @NotBlank @Size(max = 72) String password) {}
  public record RegisterRequest(@NotBlank @Size(max = 120) String name, @Email @NotBlank String email,
    @NotBlank @Size(min = 8, max = 72) String password, @Size(max = 500) String goal, Role role) {}
  public record UserView(Long id, String name, String email, Role role, String goal, Instant createdAt) {}
  public record AuthResponse(String token, Instant expiresAt, UserView user) {}
  private static UserView view(AppUser u) { return new UserView(u.getId(), u.getName(), u.getEmail(), u.getRole(), u.getGoal(), u.getCreatedAt()); }
  @PostMapping("/login") public AuthResponse login(@Valid @RequestBody LoginRequest req) {
    AppUser user = users.findByEmailIgnoreCase(req.email().trim()).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Email or password is incorrect."));
    if (!encoder.matches(req.password(), user.getPasswordHash())) throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Email or password is incorrect.");
    return new AuthResponse(jwt.issue(user), jwt.expirationFromNow(), view(user));
  }
  @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED) public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
    if (users.existsByEmailIgnoreCase(req.email().trim())) throw new ApiException(HttpStatus.CONFLICT, "EMAIL_EXISTS", "An account with that email already exists.");
    AppUser u = new AppUser(); u.setName(req.name().trim()); u.setEmail(req.email().trim().toLowerCase()); u.setPasswordHash(encoder.encode(req.password()));
    u.setGoal(req.goal()); u.setRole(req.role() == Role.TEACHER ? Role.TEACHER : Role.STUDENT); users.save(u);
    return new AuthResponse(jwt.issue(u), jwt.expirationFromNow(), view(u));
  }
  @GetMapping("/me") public UserView me() { return view(current.require()); }
  @PostMapping("/logout") public Map<String, String> logout() { return Map.of("message", "Logged out. Discard the bearer token on the client."); }
}
