package dev.skillquest.api.rag;

import dev.skillquest.api.common.ApiException;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.sl.extractor.SlideShowExtractor;
import org.apache.poi.sl.usermodel.SlideShowFactory;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;

@Service
public class TextExtractionService {
  private static final Set<String> ALLOWED = Set.of("txt", "md", "pdf", "docx", "pptx");

  public String extract(MultipartFile file) {
    if (file.isEmpty()) throw ApiException.badRequest("The uploaded file is empty.");
    String name = file.getOriginalFilename() == null ? "upload" : file.getOriginalFilename();
    String extension = name.contains(".") ? name.substring(name.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT) : "";
    if (!ALLOWED.contains(extension)) throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_FILE", "Supported formats: TXT, MD, PDF, DOCX and PPTX.");
    try {
      byte[] bytes = file.getBytes();
      String text = switch (extension) {
        case "txt", "md" -> new String(bytes, StandardCharsets.UTF_8);
        case "pdf" -> {
          try (PDDocument doc = Loader.loadPDF(bytes)) { yield new PDFTextStripper().getText(doc); }
        }
        case "docx" -> {
          try (XWPFDocument doc = new XWPFDocument(new ByteArrayInputStream(bytes)); XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) { yield extractor.getText(); }
        }
        case "pptx" -> {
          try (var slideshow = SlideShowFactory.create(new ByteArrayInputStream(bytes)); var extractor = new SlideShowExtractor<>(slideshow)) { yield extractor.getText(); }
        }
        default -> throw new IllegalStateException("Unsupported extension");
      };
      return clean(text);
    } catch (ApiException e) { throw e; }
    catch (Exception e) { throw ApiException.badRequest("Could not extract text. Ensure the file is a valid, unencrypted document."); }
  }

  public String clean(String input) {
    if (input == null) return "";
    String cleaned = input.replace("\u0000", "").replaceAll("[\\p{Cntrl}&&[^\\r\\n\\t]]", "").trim();
    if (cleaned.length() > 200_000) cleaned = cleaned.substring(0, 200_000);
    if (cleaned.length() < 40) throw ApiException.badRequest("The document does not contain enough readable text (minimum 40 characters).");
    return cleaned;
  }
}
