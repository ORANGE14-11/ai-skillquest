package dev.skillquest.api.assignment;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import static dev.skillquest.api.assignment.AssignmentDtos.*;

@RestController @RequestMapping("/api")
public class AssignmentController {
  private final AssignmentService service;
  public AssignmentController(AssignmentService service) { this.service = service; }

  @GetMapping("/assignments") public List<AssignmentView> list(@RequestParam(required = false) String classId) { return service.list(classId); }
  @PostMapping("/assignments") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')") @ResponseStatus(HttpStatus.CREATED)
  public AssignmentView create(@Valid @RequestBody AssignmentRequest request) { return service.create(request); }
  @PostMapping("/assignments/{id}/submissions") @PreAuthorize("hasRole('STUDENT')")
  public SubmissionView submit(@PathVariable Long id, @Valid @RequestBody SubmissionRequest request) { return service.submit(id, request); }
  @GetMapping("/me/submissions") @PreAuthorize("hasRole('STUDENT')")
  public List<SubmissionView> mine() { return service.mine(); }
  @GetMapping("/assignments/{id}/submissions") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')")
  public List<SubmissionView> forAssignment(@PathVariable Long id) { return service.forAssignment(id); }
}
