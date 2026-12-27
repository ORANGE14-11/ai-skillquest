package dev.skillquest.api.ai;

import dev.skillquest.api.user.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TutorConversationRepository extends JpaRepository<TutorConversation, Long> {
  List<TutorConversation> findByOwnerOrderByCreatedAtDesc(AppUser owner);
}
