package dev.skillquest.api.progress;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/me/quiz-results") @PreAuthorize("hasRole('STUDENT')")
public class QuizResultController {
  private final QuizResultService service;
  public QuizResultController(QuizResultService service) { this.service = service; }
  @PostMapping @ResponseStatus(HttpStatus.CREATED)
  public QuizResultService.ResultView save(@Valid @RequestBody QuizResultService.ResultRequest request) { return service.save(request); }
  @GetMapping public List<QuizResultService.ResultView> mine() { return service.mine(); }
}
