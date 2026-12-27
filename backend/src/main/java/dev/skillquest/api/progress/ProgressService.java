package dev.skillquest.api.progress;

import dev.skillquest.api.common.ApiException;
import dev.skillquest.api.course.*;
import dev.skillquest.api.security.CurrentUser;
import dev.skillquest.api.user.AppUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service @Transactional
public class ProgressService {
  private final EnrollmentRepository enrollments;
  private final LessonProgressRepository progress;
  private final CourseRepository courses;
  private final LessonRepository lessons;
  private final CurrentUser current;

  public ProgressService(EnrollmentRepository enrollments, LessonProgressRepository progress, CourseRepository courses, LessonRepository lessons, CurrentUser current) {
    this.enrollments = enrollments; this.progress = progress; this.courses = courses; this.lessons = lessons; this.current = current;
  }
  public record EnrollmentView(Long id, String courseId, String courseTitle, String lastLessonId, Instant enrolledAt, int completedLessons, long totalLessons) {}

  private EnrollmentView view(Enrollment enrollment) {
    return new EnrollmentView(enrollment.getId(), enrollment.getCourse().getId(), enrollment.getCourse().getTitle(), enrollment.getLastLessonId(),
      enrollment.getEnrolledAt(), progress.findByEnrollment(enrollment).size(), lessons.countByCourse(enrollment.getCourse()));
  }
  public EnrollmentView enroll(String courseId) {
    AppUser student = current.require();
    Course course = courses.findById(courseId).orElseThrow(() -> ApiException.notFound("Course not found."));
    if (!course.isPublished()) throw ApiException.forbidden("This course is not published.");
    Enrollment enrollment = enrollments.findByStudentAndCourse(student, course).orElseGet(() -> {
      Enrollment created = new Enrollment(); created.setStudent(student); created.setCourse(course);
      lessons.findByCourseOrderByPositionAsc(course).stream().findFirst().ifPresent(lesson -> created.setLastLessonId(lesson.getId()));
      return created;
    });
    return view(enrollments.save(enrollment));
  }
  public EnrollmentView complete(String lessonId) {
    AppUser student = current.require();
    Lesson lesson = lessons.findById(lessonId).orElseThrow(() -> ApiException.notFound("Lesson not found."));
    Enrollment enrollment = enrollments.findByStudentAndCourse(student, lesson.getCourse())
      .orElseThrow(() -> ApiException.badRequest("Enroll in the course before completing lessons."));
    if (!progress.existsByEnrollmentAndLessonId(enrollment, lessonId)) {
      LessonProgress completed = new LessonProgress(); completed.setEnrollment(enrollment); completed.setLessonId(lessonId); progress.save(completed);
    }
    List<Lesson> ordered = lessons.findByCourseOrderByPositionAsc(lesson.getCourse());
    var done = progress.findByEnrollment(enrollment).stream().map(LessonProgress::getLessonId).collect(Collectors.toSet());
    ordered.stream().filter(item -> !done.contains(item.getId())).findFirst()
      .ifPresentOrElse(item -> enrollment.setLastLessonId(item.getId()), () -> enrollment.setLastLessonId(lessonId));
    return view(enrollments.save(enrollment));
  }
  @Transactional(readOnly = true)
  public List<EnrollmentView> mine() {
    return enrollments.findByStudentOrderByEnrolledAtDesc(current.require()).stream().map(this::view).toList();
  }
}
