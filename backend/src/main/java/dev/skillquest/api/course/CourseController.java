package dev.skillquest.api.course;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import static dev.skillquest.api.course.CourseDtos.*;

@RestController @RequestMapping("/api/courses")
public class CourseController {
  private final CourseService service;
  public CourseController(CourseService service) { this.service = service; }

  @GetMapping public List<CourseView> list() { return service.listPublished(); }
  @GetMapping("/{id}") public CourseView get(@PathVariable String id) { return service.get(id); }
  @GetMapping("/{id}/lessons") public List<LessonView> lessons(@PathVariable String id) { return service.lessons(id); }

  @PostMapping @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')") @ResponseStatus(HttpStatus.CREATED)
  public CourseView create(@Valid @RequestBody CourseRequest request) { return service.create(request); }
  @PutMapping("/{id}") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')")
  public CourseView update(@PathVariable String id, @Valid @RequestBody CourseRequest request) { return service.update(id, request); }
  @DeleteMapping("/{id}") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')") @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable String id) { service.delete(id); }

  @PostMapping("/{id}/lessons") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')") @ResponseStatus(HttpStatus.CREATED)
  public LessonView addLesson(@PathVariable String id, @Valid @RequestBody LessonRequest request) { return service.addLesson(id, request); }
  @PutMapping("/{courseId}/lessons/{lessonId}") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')")
  public LessonView updateLesson(@PathVariable String courseId, @PathVariable String lessonId, @Valid @RequestBody LessonRequest request) {
    return service.updateLesson(courseId, lessonId, request);
  }
  @DeleteMapping("/{courseId}/lessons/{lessonId}") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')") @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteLesson(@PathVariable String courseId, @PathVariable String lessonId) { service.deleteLesson(courseId, lessonId); }
}
