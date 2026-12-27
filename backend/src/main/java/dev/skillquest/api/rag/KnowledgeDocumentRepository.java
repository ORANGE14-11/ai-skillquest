package dev.skillquest.api.rag;

import dev.skillquest.api.user.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface KnowledgeDocumentRepository extends JpaRepository<KnowledgeDocument, Long> {
  List<KnowledgeDocument> findByOwnerOrderByCreatedAtDesc(AppUser owner);
}
