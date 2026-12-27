package dev.skillquest.api.course;

import jakarta.persistence.*;

@Entity @Table(name = "lesson")
public class Lesson {
  @Id private String id;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "course_id", nullable = false) private Course course;
  @Column(name = "module_id", nullable = false) private String moduleId;
  @Column(nullable = false) private String title;
  @Column(nullable = false) private String type;
  @Column(nullable = false) private int minutes;
  @Column(nullable = false, columnDefinition = "TEXT") private String content;
  @Column(name = "position_index", nullable = false) private int position;
  public String getId() { return id; } public void setId(String v) { id = v; }
  public Course getCourse() { return course; } public void setCourse(Course v) { course = v; }
  public String getModuleId() { return moduleId; } public void setModuleId(String v) { moduleId = v; }
  public String getTitle() { return title; } public void setTitle(String v) { title = v; }
  public String getType() { return type; } public void setType(String v) { type = v; }
  public int getMinutes() { return minutes; } public void setMinutes(int v) { minutes = v; }
  public String getContent() { return content; } public void setContent(String v) { content = v; }
  public int getPosition() { return position; } public void setPosition(int v) { position = v; }
}
