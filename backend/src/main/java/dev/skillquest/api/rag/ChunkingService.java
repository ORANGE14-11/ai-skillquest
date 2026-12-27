package dev.skillquest.api.rag;

import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class ChunkingService {
  public record TextChunk(String text, String sourceSection) {}
  /** Paragraph-aware chunks of about 900 characters with a 120-character overlap. */
  public List<TextChunk> chunk(String text) {
    String normalized = text.replace("\r\n", "\n").replace('\r', '\n');
    String[] paragraphs = normalized.split("\\n\\s*\\n");
    List<TextChunk> result = new ArrayList<>();
    StringBuilder current = new StringBuilder();
    String section = "Introduction";
    for (String raw : paragraphs) {
      String p = raw.trim();
      if (p.isEmpty()) continue;
      String heading = p.lines().findFirst().orElse("").trim();
      if (heading.length() > 2 && heading.length() < 120 && (heading.startsWith("#") || heading.matches("[A-Z][^.!?]{2,100}"))) {
        section = heading.replaceFirst("^#+\\s*", "");
      }
      if (current.length() + p.length() + 2 > 900 && current.length() > 0) flush(result, current, section);
      if (p.length() > 1100) {
        for (int start = 0; start < p.length(); start += 780) {
          if (current.length() > 0) flush(result, current, section);
          result.add(new TextChunk(p.substring(start, Math.min(p.length(), start + 900)), section));
        }
      } else {
        if (current.length() > 0) current.append("\n\n");
        current.append(p);
      }
    }
    if (current.length() > 0) flush(result, current, section);
    return result;
  }
  private void flush(List<TextChunk> out, StringBuilder current, String section) {
    String text = current.toString();
    out.add(new TextChunk(text, section));
    String overlap = text.substring(Math.max(0, text.length() - 120));
    current.setLength(0);
    current.append(overlap);
  }
}
