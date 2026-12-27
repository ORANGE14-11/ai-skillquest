package dev.skillquest.api.ai;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TutorMessageRepository extends JpaRepository<TutorMessage, Long> {
  List<TutorMessage> findByConversationOrderByCreatedAtAsc(TutorConversation conversation);
}
