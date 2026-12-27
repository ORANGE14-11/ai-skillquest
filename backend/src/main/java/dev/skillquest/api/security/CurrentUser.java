package dev.skillquest.api.security;

import dev.skillquest.api.common.ApiException;
import dev.skillquest.api.user.AppUser;
import dev.skillquest.api.user.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {
  private final UserRepository users;
  public CurrentUser(UserRepository users) { this.users = users; }
  public AppUser require() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) throw new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Authentication is required.");
    return users.findByEmailIgnoreCase(auth.getName()).orElseThrow(() -> new ApiException(org.springframework.http.HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "The account no longer exists."));
  }
}
