package dev.skillquest.api.rag;

import dev.skillquest.api.ai.LlmService;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class EmbeddingService {
  private static final int LOCAL_DIMENSIONS = 256;
  private final LlmService llm;
  public EmbeddingService(LlmService llm) { this.llm = llm; }
  public String provider() { return llm.isConfigured() ? "REMOTE_API" : "LOCAL_HASHED_NGRAM"; }
  public List<Double> embed(String text) {
    if (llm.isConfigured()) return llm.embed(text);
    // Genuine deterministic local retrieval fallback: normalized hashed word unigram+bigram vectors.
    // It is lexical (not a neural semantic model) and is labeled as such in API/docs.
    double[] vector = new double[LOCAL_DIMENSIONS];
    String[] words = text.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9\\p{IsHan}]+", " ").trim().split("\\s+");
    for (int i = 0; i < words.length; i++) {
      if (!words[i].isBlank()) add(vector, words[i], 1.0);
      if (i + 1 < words.length) add(vector, words[i] + "_" + words[i + 1], 1.6);
    }
    double norm = 0;
    for (double v : vector) norm += v * v;
    norm = Math.sqrt(norm);
    List<Double> result = new ArrayList<>(LOCAL_DIMENSIONS);
    for (double v : vector) result.add(norm == 0 ? 0 : v / norm);
    return result;
  }
  private void add(double[] vector, String term, double weight) {
    int index = (term.hashCode() & 0x7fffffff) % vector.length;
    vector[index] += (term.hashCode() < 0 ? -weight : weight);
  }
  public double cosine(List<Double> a, List<Double> b) {
    if (a.size() != b.size() || a.isEmpty()) return 0;
    double dot = 0, na = 0, nb = 0;
    for (int i = 0; i < a.size(); i++) {
      dot += a.get(i) * b.get(i); na += a.get(i) * a.get(i); nb += b.get(i) * b.get(i);
    }
    return na == 0 || nb == 0 ? 0 : dot / (Math.sqrt(na) * Math.sqrt(nb));
  }
}
