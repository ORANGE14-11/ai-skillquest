package dev.skillquest.api.course;

import dev.skillquest.api.common.ApiException;
import dev.skillquest.api.security.CurrentUser;
import dev.skillquest.api.user.AppUser;
import dev.skillquest.api.user.Role;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;
import static dev.skillquest.api.course.CourseDtos.*;

@Service @Transactional
public class CourseService {
  private final CourseRepository courses;
  private final LessonRepository lessons;
  private final CurrentUser current;

  public CourseService(CourseRepository courses, LessonRepository lessons, CurrentUser current) {
    this.courses = courses; this.lessons = lessons; this.current = current;
  }

  public CourseView view(Course course) {
    return new CourseView(course.getId(), course.getTitle(), course.getTagline(), course.getDescription(), course.getLevel(), course.isPublished(),
      course.getOwner() == null ? "SkillQuest" : course.getOwner().getName(), lessons.countByCourse(course), course.getCreatedAt());
  }
  private static LessonView lessonView(Lesson lesson) {
    return new LessonView(lesson.getId(), lesson.getCourse().getId(), lesson.getModuleId(), lesson.getTitle(), lesson.getType(), lesson.getMinutes(), lesson.getContent(), lesson.getPosition());
  }

  @Transactional(readOnly = true)
  public List<CourseView> listPublished() {
    return courses.findByPublishedTrueOrderByCreatedAtDesc().stream().map(this::view).toList();
  }
  @Transactional(readOnly = true)
  public CourseView get(String id) {
    Course course = courses.findById(id).orElseThrow(() -> ApiException.notFound("Course not found."));
    if (!course.isPublished()) {
      AppUser user = current.require();
      if (course.getOwner() == null || (!course.getOwner().getId().equals(user.getId()) && user.getRole() != Role.PLATFORM_ADMIN))
        throw ApiException.forbidden("This course is not published.");
    }
    return view(course);
  }
  @Transactional(readOnly = true)
  public List<LessonView> lessons(String id) {
    get(id);
    Course course = courses.findById(id).orElseThrow();
    return lessons.findByCourseOrderByPositionAsc(course).stream().map(CourseService::lessonView).toList();
  }
  @Transactional(readOnly = true)
  public List<CourseView> mine() {
    return courses.findByOwnerOrderByCreatedAtDesc(current.require()).stream().map(this::view).toList();
  }

  public CourseView create(CourseRequest request) {
    Course course = new Course();
    course.setId(request.id() == null || request.id().isBlank() ? "course-" + UUID.randomUUID() : request.id());
    if (courses.existsById(course.getId())) throw new ApiException(HttpStatus.CONFLICT, "COURSE_EXISTS", "That course id is already used.");
    apply(course, request);
    course.setOwner(current.require());
    return view(courses.save(course));
  }
  public CourseView update(String id, CourseRequest request) {
    Course course = editable(id); apply(course, request); return view(courses.save(course));
  }
  public void delete(String id) {
    Course course = editable(id);
    if (lessons.countByCourse(course) > 0) throw ApiException.badRequest("Remove lessons before deleting this course.");
    courses.delete(course);
  }
  public LessonView addLesson(String id, LessonRequest request) {
    Course course = editable(id);
    Lesson lesson = new Lesson(); lesson.setCourse(course);
    lesson.setId(request.id() == null || request.id().isBlank() ? "lesson-" + UUID.randomUUID() : request.id());
    if (lessons.existsById(lesson.getId())) throw new ApiException(HttpStatus.CONFLICT, "LESSON_EXISTS", "That lesson id is already used.");
    applyLesson(lesson, request);
    lesson.setPosition(lessons.findByCourseOrderByPositionAsc(course).size());
    return lessonView(lessons.save(lesson));
  }
  public LessonView updateLesson(String courseId, String lessonId, LessonRequest request) {
    editable(courseId);
    Lesson lesson = lessons.findById(lessonId).orElseThrow(() -> ApiException.notFound("Lesson not found."));
    if (!lesson.getCourse().getId().equals(courseId)) throw ApiException.badRequest("Lesson does not belong to this course.");
    applyLesson(lesson, request); return lessonView(lessons.save(lesson));
  }
  public void deleteLesson(String courseId, String lessonId) {
    editable(courseId);
    Lesson lesson = lessons.findById(lessonId).orElseThrow(() -> ApiException.notFound("Lesson not found."));
    if (!lesson.getCourse().getId().equals(courseId)) throw ApiException.badRequest("Lesson does not belong to this course.");
    lessons.delete(lesson);
  }

  private void apply(Course course, CourseRequest request) {
    course.setTitle(request.title().trim()); course.setTagline(request.tagline()); course.setDescription(request.description());
    course.setLevel(request.level()); course.setPublished(request.published());
  }
  private void applyLesson(Lesson lesson, LessonRequest request) {
    lesson.setModuleId(request.moduleId()); lesson.setTitle(request.title().trim()); lesson.setType(request.type());
    lesson.setMinutes(request.minutes()); lesson.setContent(request.content());
  }
  private Course editable(String id) {
    Course course = courses.findById(id).orElseThrow(() -> ApiException.notFound("Course not found."));
    AppUser user = current.require();
    if (course.getOwner() == null || (!course.getOwner().getId().equals(user.getId()) && user.getRole() != Role.PLATFORM_ADMIN))
      throw ApiException.forbidden("Only the course owner can modify it.");
    return course;
  }
}
