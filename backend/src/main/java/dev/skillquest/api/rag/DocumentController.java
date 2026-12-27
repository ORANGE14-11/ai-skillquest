package dev.skillquest.api.rag;

import dev.skillquest.api.security.CurrentUser;
import dev.skillquest.api.user.AppUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
public class DocumentController {
  private final DocumentIngestService ingestion; private final KnowledgeDocumentRepository documents; private final DocumentChunkRepository chunks; private final CurrentUser current;
  public DocumentController(DocumentIngestService ingestion, KnowledgeDocumentRepository documents, DocumentChunkRepository chunks, CurrentUser current) {
    this.ingestion = ingestion; this.documents = documents; this.chunks = chunks; this.current = current;
  }
  public record TextDocumentRequest(@NotBlank @Size(max = 200) String title, @NotBlank @Size(max = 200000) String content) {}
  @PostMapping("/api/teacher/courses/{courseId}/documents/text") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')") @ResponseStatus(HttpStatus.CREATED)
  public DocumentIngestService.DocumentView text(@PathVariable String courseId, @Valid @RequestBody TextDocumentRequest r) { return ingestion.ingestText(courseId, r.title(), r.content()); }
  @PostMapping("/api/teacher/courses/{courseId}/documents/upload") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')") @ResponseStatus(HttpStatus.CREATED)
  public DocumentIngestService.DocumentView upload(@PathVariable String courseId, @RequestParam String title, @RequestParam MultipartFile file) { return ingestion.ingestFile(courseId, title, file); }
  @GetMapping("/api/teacher/courses/{courseId}/documents") @PreAuthorize("hasAnyRole('TEACHER','INSTITUTION_ADMIN','PLATFORM_ADMIN')")
  public List<DocumentIngestService.DocumentView> list(@PathVariable String courseId) { return ingestion.listForTeacher(courseId); }
}
