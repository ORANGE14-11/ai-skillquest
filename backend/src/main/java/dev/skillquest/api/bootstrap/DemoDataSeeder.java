package dev.skillquest.api.bootstrap;

import dev.skillquest.api.course.*;
import dev.skillquest.api.user.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DemoDataSeeder implements CommandLineRunner {
  private final UserRepository users; private final CourseRepository courses; private final LessonRepository lessons; private final PasswordEncoder encoder;
  private final String demoPassword;
  public DemoDataSeeder(UserRepository users, CourseRepository courses, LessonRepository lessons, PasswordEncoder encoder, @Value("${app.demo-password}") String demoPassword) {
    this.users = users; this.courses = courses; this.lessons = lessons; this.encoder = encoder; this.demoPassword = demoPassword;
  }
  @Override @Transactional public void run(String... args) {
    seedUser("NUR MITA", "nur.mita@skillquest.dev", Role.STUDENT, "Master Python and AI");
    seedUser("Prof. LI WEI", "teacher@skillquest.dev", Role.TEACHER, "University teaching");
    seedUser("Platform Admin", "admin@skillquest.dev", Role.PLATFORM_ADMIN, "Platform administration");
    if (!courses.existsById("python-zero")) {
      Course c = new Course(); c.setId("python-zero"); c.setTitle("Python Programming — Complete Course");
      c.setTagline("From zero to job-ready Python"); c.setDescription("A structured university Python course with lessons, quizzes and browser-based practice.");
      c.setLevel("Beginner"); c.setPublished(true); c.setOwner(users.findByEmailIgnoreCase("teacher@skillquest.dev").orElseThrow()); courses.save(c);
      lesson(c, "py-1-1", "py-m1", "What programming actually is", "text", 10, 0,
        "Programming is the craft of giving a computer precise, unambiguous instructions. A program takes input, processes it, and produces output. Learn to think in exact, ordered steps.");
      lesson(c, "py-1-2", "py-m1", "How computers execute instructions", "text", 10, 1,
        "Python source code is translated and executed by an interpreter. CPU, memory, input and output work together to run programs.");
      lesson(c, "py-1-3", "py-m1", "Meet Python: history and why it won", "text", 8, 2,
        "Python emphasizes readable syntax, a large standard library and a broad ecosystem for web, data science, automation and AI.");
    }
  }
  private void seedUser(String name, String email, Role role, String goal) {
    if (users.existsByEmailIgnoreCase(email)) return;
    AppUser u = new AppUser(); u.setName(name); u.setEmail(email); u.setRole(role); u.setGoal(goal); u.setPasswordHash(encoder.encode(demoPassword)); users.save(u);
  }
  private void lesson(Course c, String id, String module, String title, String type, int minutes, int position, String content) {
    if (lessons.existsById(id)) return; Lesson l = new Lesson(); l.setId(id); l.setCourse(c); l.setModuleId(module); l.setTitle(title); l.setType(type); l.setMinutes(minutes); l.setPosition(position); l.setContent(content); lessons.save(l);
  }
}
