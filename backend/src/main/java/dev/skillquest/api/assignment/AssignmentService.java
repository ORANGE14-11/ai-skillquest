package dev.skillquest.api.assignment;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import dev.skillquest.api.common.ApiException;
import dev.skillquest.api.security.CurrentUser;
import dev.skillquest.api.user.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import static dev.skillquest.api.assignment.AssignmentDtos.*;

@Service @Transactional
public class AssignmentService {
  private final AssignmentRepository assignments;
  private final AssignmentSubmissionRepository submissions;
  private final CurrentUser current;
  private final ObjectMapper json;

  public AssignmentService(AssignmentRepository assignments, AssignmentSubmissionRepository submissions, CurrentUser current, ObjectMapper json) {
    this.assignments = assignments; this.submissions = submissions; this.current = current; this.json = json;
  }
  private AssignmentView view(Assignment assignment) {
    try {
      return new AssignmentView(assignment.getId(), assignment.getClassId(), assignment.getTitle(), assignment.getDescription(),
        json.readValue(assignment.getQuestionIdsJson(), new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {}),
        assignment.getDeadline(), assignment.getTimeLimitMin(), assignment.getTeacher().getName(), assignment.getCreatedAt());
    } catch (JsonProcessingException error) { throw new IllegalStateException("Invalid stored question ids", error); }
  }
  private SubmissionView view(AssignmentSubmission submission) {
    return new SubmissionView(submission.getId(), submission.getAssignment().getId(), submission.getStudent().getId(),
      submission.getStudent().getName(), submission.getAnswersJson(), submission.getScore(), submission.getSubmittedAt());
  }

  @Transactional(readOnly = true)
  public List<AssignmentView> list(String classId) {
    AppUser user = current.require();
    if (user.getRole() == Role.STUDENT) return classId == null ? List.of() : assignments.findByClassIdOrderByCreatedAtDesc(classId).stream().map(this::view).toList();
    return assignments.findByTeacherOrderByCreatedAtDesc(user).stream().map(this::view).toList();
  }
  public AssignmentView create(AssignmentRequest request) {
    Assignment assignment = new Assignment(); assignment.setClassId(request.classId()); assignment.setTitle(request.title().trim()); assignment.setDescription(request.description());
    try { assignment.setQuestionIdsJson(json.writeValueAsString(request.questionIds())); }
    catch (JsonProcessingException error) { throw ApiException.badRequest("Invalid question ids."); }
    assignment.setDeadline(request.deadline()); assignment.setTimeLimitMin(request.timeLimitMin()); assignment.setTeacher(current.require());
    return view(assignments.save(assignment));
  }
  public SubmissionView submit(Long id, SubmissionRequest request) {
    Assignment assignment = assignments.findById(id).orElseThrow(() -> ApiException.notFound("Assignment not found."));
    AppUser student = current.require();
    AssignmentSubmission submission = submissions.findByAssignmentAndStudent(assignment, student).orElseGet(AssignmentSubmission::new);
    submission.setAssignment(assignment); submission.setStudent(student); submission.setAnswersJson(request.answersJson()); submission.setScore(request.score());
    return view(submissions.save(submission));
  }
  @Transactional(readOnly = true)
  public List<SubmissionView> mine() {
    return submissions.findByStudentOrderBySubmittedAtDesc(current.require()).stream().map(this::view).toList();
  }
  @Transactional(readOnly = true)
  public List<SubmissionView> forAssignment(Long id) {
    Assignment assignment = assignments.findById(id).orElseThrow(() -> ApiException.notFound("Assignment not found."));
    AppUser user = current.require();
    if (!assignment.getTeacher().getId().equals(user.getId()) && user.getRole() != Role.PLATFORM_ADMIN)
      throw ApiException.forbidden("Only the assignment teacher can view submissions.");
    return submissions.findByAssignment(assignment).stream().map(this::view).toList();
  }
}
