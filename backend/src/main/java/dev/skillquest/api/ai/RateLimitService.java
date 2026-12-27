package dev.skillquest.api.ai;

import dev.skillquest.api.common.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedDeque;

@Service
public class RateLimitService {
  private final int limit;
  private final ConcurrentHashMap<String, ConcurrentLinkedDeque<Long>> requests = new ConcurrentHashMap<>();
  public RateLimitService(@Value("${app.ai.requests-per-minute}") int limit) { this.limit = limit; }
  public void check(Long userId) {
    long now = System.currentTimeMillis(); long cutoff = now - 60_000;
    var queue = requests.computeIfAbsent(String.valueOf(userId), k -> new ConcurrentLinkedDeque<>());
    while (!queue.isEmpty() && queue.peekFirst() < cutoff) queue.pollFirst();
    if (queue.size() >= limit) throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "AI_RATE_LIMIT", "Too many AI requests. Please wait a minute and try again.");
    queue.addLast(now);
  }
}
