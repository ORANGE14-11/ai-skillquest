package dev.skillquest.api.ai;

import dev.skillquest.api.common.ApiException;
import dev.skillquest.api.rag.RagService;
import dev.skillquest.api.security.CurrentUser;
import dev.skillquest.api.user.AppUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController @RequestMapping("/api/ai") @Transactional
public class AiController {
  private final LlmService llm; private final RateLimitService limits; private final CurrentUser current;
  private final TutorConversationRepository conversations; private final TutorMessageRepository messages; private final RagService rag;
  public AiController(LlmService llm, RateLimitService limits, CurrentUser current, TutorConversationRepository conversations, TutorMessageRepository messages, RagService rag) {
    this.llm = llm; this.limits = limits; this.current = current; this.conversations = conversations; this.messages = messages; this.rag = rag;
  }
  public record ChatRequest(Long conversationId, @NotBlank @Size(max = 4000) String question) {}
  public record RagRequest(@NotBlank @Size(max = 4000) String question, @Size(max = 80) String courseId, @Min(1) @Max(8) Integer topK) {}
  public record ChatResponse(Long conversationId, String answer, String mode) {}
  public record ConversationView(Long id, String title, java.time.Instant createdAt) {}
  public record MessageView(Long id, String role, String content, java.time.Instant createdAt) {}
  @GetMapping("/status") public Map<String, Object> status() { return Map.of("liveAiConfigured", llm.isConfigured(), "ragEnabled", true, "embeddingProvider", llm.isConfigured() ? "REMOTE_API" : "LOCAL_HASHED_NGRAM"); }
  @PostMapping("/chat") public ChatResponse chat(@Valid @RequestBody ChatRequest req) {
    AppUser user = current.require(); limits.check(user.getId());
    TutorConversation conversation = req.conversationId() == null ? null : conversations.findById(req.conversationId()).orElseThrow(() -> ApiException.notFound("Conversation not found."));
    if (conversation != null && !conversation.getOwner().getId().equals(user.getId())) throw ApiException.forbidden("This conversation belongs to another user.");
    if (conversation == null) { conversation = new TutorConversation(); conversation.setOwner(user); conversation.setTitle(req.question().substring(0, Math.min(80, req.question().length()))); conversations.save(conversation); }
    TutorMessage userMessage = new TutorMessage(); userMessage.setConversation(conversation); userMessage.setRole("USER"); userMessage.setContent(req.question()); messages.save(userMessage);
    String answer = llm.chat(List.of(Map.of("role", "system", "content", LlmService.TUTOR_SYSTEM_PROMPT), Map.of("role", "user", "content", req.question())));
    TutorMessage aiMessage = new TutorMessage(); aiMessage.setConversation(conversation); aiMessage.setRole("AI"); aiMessage.setContent(answer); messages.save(aiMessage);
    return new ChatResponse(conversation.getId(), answer, "AI_LIVE");
  }
  @PostMapping("/rag/ask") public RagService.RagResponse ask(@Valid @RequestBody RagRequest req) {
    AppUser user = current.require(); limits.check(user.getId()); return rag.ask(req.question().trim(), req.courseId(), req.topK() == null ? 4 : req.topK());
  }
  @GetMapping("/conversations") public List<ConversationView> conversations() { return conversations.findByOwnerOrderByCreatedAtDesc(current.require()).stream().map(c -> new ConversationView(c.getId(), c.getTitle(), c.getCreatedAt())).toList(); }
  @GetMapping("/conversations/{id}/messages") public List<MessageView> messages(@PathVariable Long id) {
    TutorConversation c = conversations.findById(id).orElseThrow(() -> ApiException.notFound("Conversation not found."));
    if (!c.getOwner().getId().equals(current.require().getId())) throw ApiException.forbidden("This conversation belongs to another user.");
    return messages.findByConversationOrderByCreatedAtAsc(c).stream().map(m -> new MessageView(m.getId(), m.getRole(), m.getContent(), m.getCreatedAt())).toList();
  }
}
