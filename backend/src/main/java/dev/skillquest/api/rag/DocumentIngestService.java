package dev.skillquest.api.rag;

import com.fasterxml.jackson.databind.ObjectMapper;
import dev.skillquest.api.common.ApiException;
import dev.skillquest.api.course.Course;
import dev.skillquest.api.course.CourseRepository;
import dev.skillquest.api.security.CurrentUser;
import dev.skillquest.api.user.AppUser;
import dev.skillquest.api.user.Role;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;

@Service
public class DocumentIngestService {
  private final KnowledgeDocumentRepository documents; private final DocumentChunkRepository chunks;
  private final CourseRepository courses; private final TextExtractionService extraction; private final ChunkingService chunking;
  private final EmbeddingService embeddings; private final CurrentUser current; private final ObjectMapper json;
  public DocumentIngestService(KnowledgeDocumentRepository documents, DocumentChunkRepository chunks, CourseRepository courses,
      TextExtractionService extraction, ChunkingService chunking, EmbeddingService embeddings, CurrentUser current, ObjectMapper json) {
    this.documents = documents; this.chunks = chunks; this.courses = courses; this.extraction = extraction; this.chunking = chunking; this.embeddings = embeddings; this.current = current; this.json = json;
  }
  public record DocumentView(Long id, String courseId, String title, String sourceName, String contentHash, Instant createdAt, int chunks, String embeddingProvider) {}
  @Transactional public DocumentView ingestText(String courseId, String title, String text) { return save(courseId, title, title + ".txt", extraction.clean(text)); }
  @Transactional public DocumentView ingestFile(String courseId, String title, MultipartFile file) {
    String text = extraction.extract(file); return save(courseId, title, file.getOriginalFilename(), text);
  }
  private DocumentView save(String courseId, String title, String sourceName, String text) {
    AppUser user = current.require(); Course course = courses.findById(courseId).orElseThrow(() -> ApiException.notFound("Course not found."));
    if (course.getOwner() == null || (!course.getOwner().getId().equals(user.getId()) && user.getRole() != Role.PLATFORM_ADMIN)) throw ApiException.forbidden("Only the course owner can add knowledge documents.");
    KnowledgeDocument doc = new KnowledgeDocument(); doc.setCourse(course); doc.setOwner(user); doc.setTitle(title.trim()); doc.setSourceName(sourceName);
    try { doc.setContentHash(HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(java.nio.charset.StandardCharsets.UTF_8)))); }
    catch (Exception e) { throw new IllegalStateException(e); }
    documents.save(doc);
    List<ChunkingService.TextChunk> parts = chunking.chunk(text); int index = 0;
    for (var part : parts) {
      DocumentChunk chunk = new DocumentChunk(); chunk.setDocument(doc); chunk.setChunkIndex(index++); chunk.setText(part.text()); chunk.setSourceSection(part.sourceSection());
      chunk.setTokenCount(part.text().split("\s+").length);
      try { chunk.setEmbeddingJson(json.writeValueAsString(embeddings.embed(part.text()))); } catch (Exception e) { throw new IllegalStateException("Could not store embedding", e); }
      chunks.save(chunk);
    }
    return view(doc, parts.size());
  }
  public DocumentView view(KnowledgeDocument doc, int count) { return new DocumentView(doc.getId(), doc.getCourse().getId(), doc.getTitle(), doc.getSourceName(), doc.getContentHash(), doc.getCreatedAt(), count, embeddings.provider()); }
  @Transactional(readOnly = true) public List<DocumentView> listForTeacher(String courseId) {
    Course c = courses.findById(courseId).orElseThrow(() -> ApiException.notFound("Course not found.")); AppUser u = current.require();
    if (c.getOwner() == null || !c.getOwner().getId().equals(u.getId())) throw ApiException.forbidden("Only the course owner can list its documents.");
    return documents.findByOwnerOrderByCreatedAtDesc(u).stream().filter(d -> d.getCourse().getId().equals(courseId)).map(d -> view(d, chunks.findByDocumentOrderByChunkIndexAsc(d).size())).toList();
  }
}
