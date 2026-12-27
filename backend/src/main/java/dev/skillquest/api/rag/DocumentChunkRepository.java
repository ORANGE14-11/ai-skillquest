package dev.skillquest.api.rag;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface DocumentChunkRepository extends JpaRepository<DocumentChunk, Long> {
  List<DocumentChunk> findByDocumentOrderByChunkIndexAsc(KnowledgeDocument document);
  @Query("select c from DocumentChunk c join fetch c.document d join fetch d.course where d.course.id in :courseIds")
  List<DocumentChunk> findForCourses(@Param("courseIds") List<String> courseIds);
}
