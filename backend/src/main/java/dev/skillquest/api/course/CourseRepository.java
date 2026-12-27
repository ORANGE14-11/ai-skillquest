package dev.skillquest.api.course;

import dev.skillquest.api.user.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CourseRepository extends JpaRepository<Course, String> {
  List<Course> findByPublishedTrueOrderByCreatedAtDesc();
  List<Course> findByOwnerOrderByCreatedAtDesc(AppUser owner);
}
