package dev.skillquest.api.rag;

import jakarta.persistence.*;

@Entity @Table(name = "document_chunk", uniqueConstraints = @UniqueConstraint(columnNames = {"document_id", "chunk_index"}))
public class DocumentChunk {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "document_id", nullable = false) private KnowledgeDocument document;
  @Column(nullable = false) private int chunkIndex;
  @Column(name = "chunk_text", nullable = false, columnDefinition = "TEXT") private String text;
  private String sourceSection;
  @Column(nullable = false, columnDefinition = "TEXT") private String embeddingJson;
  @Column(nullable = false) private int tokenCount;
  public Long getId() { return id; }
  public KnowledgeDocument getDocument() { return document; } public void setDocument(KnowledgeDocument v) { document = v; }
  public int getChunkIndex() { return chunkIndex; } public void setChunkIndex(int v) { chunkIndex = v; }
  public String getText() { return text; } public void setText(String v) { text = v; }
  public String getSourceSection() { return sourceSection; } public void setSourceSection(String v) { sourceSection = v; }
  public String getEmbeddingJson() { return embeddingJson; } public void setEmbeddingJson(String v) { embeddingJson = v; }
  public int getTokenCount() { return tokenCount; } public void setTokenCount(int v) { tokenCount = v; }
}
