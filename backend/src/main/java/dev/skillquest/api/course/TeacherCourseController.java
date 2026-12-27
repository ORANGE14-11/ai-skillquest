package dev.skillquest.api.course;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class TeacherCourseController {
  private final CourseService service;
  public TeacherCourseController(CourseService service) { this.service = service; }
  @GetMapping("/api/teacher/courses") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')")
  public List<CourseDtos.CourseView> mine() { return service.mine(); }
}
