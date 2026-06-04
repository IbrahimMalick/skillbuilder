/**
 * A dependency-free, keyword-overlap retriever.
 *
 * This is NOT the production retriever — the real one is backed by pgvector and
 * embeddings (out of scope for this slice). It exists so the agent can run, be
 * demoed, and be tested fully offline against a small fixture corpus while
 * honoring the same `Retriever` contract.
 */

import type { DocumentChunk, RetrievalQuery } from "./types.ts";
import type { Retriever } from "./contract.ts";

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "is", "are",
  "that", "this", "with", "as", "by", "at", "from", "all", "show", "find",
  "what", "which", "any", "his", "her", "their",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

export class InMemoryRetriever implements Retriever {
  private readonly chunks: DocumentChunk[];

  constructor(chunks: DocumentChunk[]) {
    this.chunks = chunks;
  }

  async retrieve(query: RetrievalQuery): Promise<DocumentChunk[]> {
    const excludeIrrelevant = query.excludeIrrelevant ?? true;
    const queryTokens = new Set(tokenize(query.query));

    const candidates = this.chunks.filter((c) => {
      if (excludeIrrelevant && c.document.irrelevant) return false;
      if (
        query.filterDocumentTypes &&
        query.filterDocumentTypes.length > 0 &&
        !c.document.documentType.some((t) => query.filterDocumentTypes!.includes(t))
      ) {
        return false;
      }
      if (
        query.filterFolderPaths &&
        query.filterFolderPaths.length > 0 &&
        !query.filterFolderPaths.includes(c.document.folderPath)
      ) {
        return false;
      }
      return true;
    });

    const scored = candidates.map((chunk) => {
      const tokens = tokenize(chunk.text + " " + chunk.document.fileName);
      let overlap = 0;
      for (const t of tokens) if (queryTokens.has(t)) overlap += 1;
      const score = tokens.length > 0 ? overlap / Math.sqrt(tokens.length) : 0;
      return { chunk: { ...chunk, score }, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const topK = query.topK ?? 8;
    // For broad/whole-record queries with weak keyword overlap, still return the
    // top candidates so workflows like /intake and /timeline see the corpus.
    const positives = scored.filter((s) => s.score > 0);
    const pool = positives.length > 0 ? positives : scored;
    return pool.slice(0, topK).map((s) => s.chunk);
  }
}
