package dev.skillquest.api;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("test")
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class BackendIntegrationTest {
  @Autowired MockMvc mvc;
  @Autowired ObjectMapper json;

  private String token(String email) throws Exception {
    var response = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("email", email, "password", "demo123")))).andExpect(status().isOk()).andReturn();
    return json.readTree(response.getResponse().getContentAsString()).path("token").asText();
  }
  private String register(String email, String role) throws Exception {
    var response = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("name", email, "email", email, "password", "password123", "goal", "Testing", "role", role)))).andExpect(status().isCreated()).andReturn();
    return json.readTree(response.getResponse().getContentAsString()).path("token").asText();
  }
  private String createCourse(String teacher, String id) throws Exception {
    var response = mvc.perform(post("/api/courses").header("Authorization", "Bearer " + teacher).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("id", id, "title", "Test Course", "tagline", "Integration", "description", "A real integration-test course with persistent lessons.", "level", "Beginner", "published", true))))
      .andExpect(status().isCreated()).andReturn();
    return json.readTree(response.getResponse().getContentAsString()).path("id").asText();
  }

  @Test @Order(1) void healthAndAuthentication() throws Exception {
    mvc.perform(get("/api/health")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ok"));
    String token = token("nur.mita@skillquest.dev");
    assertThat(token.split("\\.")).hasSize(3);
    mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token)).andExpect(status().isOk()).andExpect(jsonPath("$.role").value("STUDENT"));
    mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("email", "nur.mita@skillquest.dev", "password", "wrong-password")))).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/me/enrollments")).andExpect(status().isUnauthorized());
  }

  @Test @Order(2) void roleBasedCourseCrudAndProgress() throws Exception {
    String student = token("nur.mita@skillquest.dev"); String teacher = token("teacher@skillquest.dev");
    mvc.perform(post("/api/courses").header("Authorization", "Bearer " + student).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("title", "Forbidden", "description", "Students cannot create courses", "level", "Beginner", "published", true)))).andExpect(status().isForbidden());
    String course = createCourse(teacher, "integration-course");
    mvc.perform(post("/api/courses/{id}/lessons", course).header("Authorization", "Bearer " + teacher).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("id", "integration-lesson", "moduleId", "m1", "title", "Variables", "type", "text", "minutes", 10, "content", "Variables are named storage for values.")))).andExpect(status().isCreated());
    mvc.perform(get("/api/courses/{id}", course)).andExpect(status().isOk()).andExpect(jsonPath("$.lessonCount").value(1));
    mvc.perform(post("/api/courses/{id}/enroll", course).header("Authorization", "Bearer " + student)).andExpect(status().isOk()).andExpect(jsonPath("$.lastLessonId").value("integration-lesson"));
    mvc.perform(post("/api/lessons/integration-lesson/complete").header("Authorization", "Bearer " + student)).andExpect(status().isOk()).andExpect(jsonPath("$.completedLessons").value(1));
    mvc.perform(post("/api/lessons/integration-lesson/complete").header("Authorization", "Bearer " + student)).andExpect(status().isOk()).andExpect(jsonPath("$.completedLessons").value(1));
    mvc.perform(get("/api/me/enrollments").header("Authorization", "Bearer " + student)).andExpect(status().isOk()).andExpect(jsonPath("$[0].courseId").value("integration-course"));
    mvc.perform(get("/api/teacher/courses").header("Authorization", "Bearer " + teacher)).andExpect(status().isOk()).andExpect(jsonPath("$[?(@.id=='integration-course')]").exists());
    mvc.perform(put("/api/courses/{id}", course).header("Authorization", "Bearer " + student).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("title", "Hacked", "description", "Not allowed by backend", "level", "Beginner", "published", true)))).andExpect(status().isForbidden());
  }

  @Test @Order(3) void assignmentsSubmissionsAndAttemptsPersistSafely() throws Exception {
    String teacher = token("teacher@skillquest.dev"); String student = token("nur.mita@skillquest.dev");
    String other = register("other.student@skillquest.dev", "STUDENT");
    var created = mvc.perform(post("/api/assignments").header("Authorization", "Bearer " + teacher).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("classId", "class-test", "title", "Python homework", "description", "Complete the functions.", "questionIds", java.util.List.of("q1", "q2"), "deadline", "2027-01-01T00:00:00Z", "timeLimitMin", 60))))
      .andExpect(status().isCreated()).andReturn();
    long id = json.readTree(created.getResponse().getContentAsString()).path("id").asLong();
    mvc.perform(post("/api/assignments/{id}/submissions", id).header("Authorization", "Bearer " + student).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("answersJson", "[{\"questionId\":\"q1\",\"answer\":42}]", "score", 90)))).andExpect(status().isOk());
    mvc.perform(get("/api/me/submissions").header("Authorization", "Bearer " + student)).andExpect(status().isOk()).andExpect(jsonPath("$[0].score").value(90));
    mvc.perform(get("/api/me/submissions").header("Authorization", "Bearer " + other)).andExpect(status().isOk()).andExpect(jsonPath("$").isEmpty());
    mvc.perform(get("/api/assignments/{id}/submissions", id).header("Authorization", "Bearer " + other)).andExpect(status().isForbidden());
    mvc.perform(get("/api/assignments/{id}/submissions", id).header("Authorization", "Bearer " + teacher)).andExpect(status().isOk()).andExpect(jsonPath("$[0].studentName").value("NUR MITA"));
    mvc.perform(post("/api/me/exercise-attempts").header("Authorization", "Bearer " + student).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("exerciseId", "sum-list", "code", "def sum_list(nums): return sum(nums)", "passed", true, "testsPassed", 4, "totalTests", 4)))).andExpect(status().isCreated());
    mvc.perform(get("/api/me/exercise-attempts").header("Authorization", "Bearer " + other)).andExpect(status().isOk()).andExpect(jsonPath("$").isEmpty());
    mvc.perform(post("/api/me/quiz-results").header("Authorization", "Bearer " + student).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("courseId", "integration-course", "lessonId", "integration-lesson", "correct", true)))).andExpect(status().isCreated());
    mvc.perform(get("/api/me/quiz-results").header("Authorization", "Bearer " + student)).andExpect(status().isOk()).andExpect(jsonPath("$[0].correct").value(true));
    mvc.perform(get("/api/me/quiz-results").header("Authorization", "Bearer " + other)).andExpect(status().isOk()).andExpect(jsonPath("$").isEmpty());
  }

  @Test @Order(4) void ragIngestionRetrievalAndPermissions() throws Exception {
    String teacher = token("teacher@skillquest.dev"); String student = token("nur.mita@skillquest.dev");
    createCourse(teacher, "rag-course");
    String content = "# Retrieval augmented generation\n\nRetrieval augmented generation combines document retrieval with an LLM. The system splits a document into chunks, embeds each chunk, retrieves relevant chunks with cosine similarity, and sends only those chunks to the language model.\n\n# Citations\n\nA responsible RAG tutor displays source sections so students can verify answers.";
    mvc.perform(post("/api/teacher/courses/rag-course/documents/text").header("Authorization", "Bearer " + teacher).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("title", "RAG Handbook", "content", content)))).andExpect(status().isCreated()).andExpect(jsonPath("$.chunks").value(org.hamcrest.Matchers.greaterThan(0)));
    mvc.perform(post("/api/teacher/courses/rag-course/documents/text").header("Authorization", "Bearer " + student).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("title", "Forbidden", "content", "Students must never upload teacher-only course materials into a knowledge base.")))).andExpect(status().isForbidden());
    mvc.perform(post("/api/ai/rag/ask").header("Authorization", "Bearer " + student).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("question", "How does retrieval augmented generation select relevant chunks?", "courseId", "rag-course", "topK", 2))))
      .andExpect(status().isOk()).andExpect(jsonPath("$.mode").value("RETRIEVAL_ONLY")).andExpect(jsonPath("$.sources[0].documentTitle").value("RAG Handbook"));
    mvc.perform(post("/api/ai/chat").header("Authorization", "Bearer " + student).contentType(MediaType.APPLICATION_JSON)
      .content(json.writeValueAsString(Map.of("question", "Explain Python variables")))).andExpect(status().isServiceUnavailable()).andExpect(jsonPath("$.code").value("AI_NOT_CONFIGURED"));
  }

  @Test @Order(5) void documentExtractionSupportsPdfDocxPptxAndRejectsUnsafeTypes() throws Exception {
    String teacher = token("teacher@skillquest.dev"); createCourse(teacher, "files-course");
    for (String extension : new String[]{"pdf", "docx", "pptx"}) {
      Path file = Path.of("../testdocs/sample." + extension);
      Assumptions.assumeTrue(Files.exists(file));
      MockMultipartFile upload = new MockMultipartFile("file", "sample." + extension, null, Files.readAllBytes(file));
      mvc.perform(multipart("/api/teacher/courses/files-course/documents/upload").file(upload).param("title", "Sample " + extension)
        .header("Authorization", "Bearer " + teacher)).andExpect(status().isCreated()).andExpect(jsonPath("$.chunks").value(org.hamcrest.Matchers.greaterThan(0)));
    }
    MockMultipartFile unsafe = new MockMultipartFile("file", "payload.exe", "application/octet-stream", "not a real document but long enough to test extension rejection".getBytes());
    mvc.perform(multipart("/api/teacher/courses/files-course/documents/upload").file(unsafe).param("title", "Unsafe").header("Authorization", "Bearer " + teacher)).andExpect(status().isUnsupportedMediaType());
  }
}
