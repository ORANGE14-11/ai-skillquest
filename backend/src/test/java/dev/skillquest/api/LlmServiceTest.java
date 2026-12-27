package dev.skillquest.api;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import dev.skillquest.api.ai.LlmService;
import org.junit.jupiter.api.Test;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;
import static org.assertj.core.api.Assertions.assertThat;

class LlmServiceTest {
  @Test void sendsRealHttpRequestToConfiguredProviderAndValidatesResponse() throws Exception {
    AtomicReference<String> body = new AtomicReference<>(); AtomicReference<String> auth = new AtomicReference<>();
    HttpServer server = HttpServer.create(new InetSocketAddress(0), 0);
    server.createContext("/v1/chat/completions", exchange -> {
      body.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
      auth.set(exchange.getRequestHeaders().getFirst("Authorization"));
      byte[] response = "{\"choices\":[{\"message\":{\"content\":\"Variables store named values. [SOURCE 1]\"}}]}".getBytes(StandardCharsets.UTF_8);
      exchange.getResponseHeaders().add("Content-Type", "application/json"); exchange.sendResponseHeaders(200, response.length);
      exchange.getResponseBody().write(response); exchange.close();
    });
    server.start();
    try {
      LlmService service = new LlmService(true, "http://localhost:" + server.getAddress().getPort() + "/v1", "test-key-not-a-real-secret", "test-model", 200, 5, new ObjectMapper());
      String answer = service.chat(List.of(Map.of("role", "user", "content", "Explain variables")));
      assertThat(answer).contains("Variables store named values");
      assertThat(auth.get()).isEqualTo("Bearer test-key-not-a-real-secret");
      assertThat(body.get()).contains("test-model").contains("max_tokens").contains("Explain variables");
    } finally { server.stop(0); }
  }
}
