package dev.skillquest.api.progress;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api")
public class ProgressController {
  private final ProgressService service;
  public ProgressController(ProgressService service) { this.service = service; }

  @PostMapping("/courses/{courseId}/enroll") @PreAuthorize("hasRole('STUDENT')")
  public ProgressService.EnrollmentView enroll(@PathVariable String courseId) { return service.enroll(courseId); }
  @PostMapping("/lessons/{lessonId}/complete") @PreAuthorize("hasRole('STUDENT')")
  public ProgressService.EnrollmentView complete(@PathVariable String lessonId) { return service.complete(lessonId); }
  @GetMapping("/me/enrollments") @PreAuthorize("hasRole('STUDENT')")
  public List<ProgressService.EnrollmentView> mine() { return service.mine(); }
}
