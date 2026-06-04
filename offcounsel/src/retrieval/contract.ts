/**
 * The retriever interface and the "context pack" builder.
 *
 * RAG discipline: the agent answers ONLY from retrieved chunks. The context pack
 * is the single block of record evidence injected into each request. Every chunk
 * is numbered ([S1], [S2], ...) and stamped with a pinpoint citation so the model
 * can reference sources precisely and the orchestration layer can verify which
 * sources were actually used.
 */

import type { DocumentChunk, RetrievalQuery } from "./types.ts";
import { inlineCitation } from "../prompts/citation.ts";

/**
 * Any backend (pgvector, Chroma, in-memory fixture) that can return ranked
 * chunks for a query satisfies Off Counsel's retrieval needs.
 */
export interface Retriever {
  retrieve(query: RetrievalQuery): Promise<DocumentChunk[]>;
}

export interface ContextPack {
  /** Human/model-readable evidence block to inject into the prompt. */
  text: string;
  /** Ordered chunks, where index i corresponds to source tag [S{i+1}]. */
  chunks: DocumentChunk[];
  /** Stable source tags in order, e.g. ["S1", "S2"]. */
  tags: string[];
}

/** The source tag for the i-th chunk (0-based). */
export function sourceTag(index: number): string {
  return `S${index + 1}`;
}

/**
 * Build the evidence block. When no chunks are supplied the pack explicitly
 * states that the index returned nothing — the agent must then refuse to invent
 * facts (anti-hallucination rule, build spec §23).
 */
export function buildContextPack(chunks: DocumentChunk[]): ContextPack {
  const tags = chunks.map((_, i) => sourceTag(i));

  if (chunks.length === 0) {
    return {
      text:
        "RETRIEVED RECORD EVIDENCE: (none)\n" +
        "No indexed documents matched this query. Do not supply facts from " +
        "outside the record. State that the fact is not found in the currently " +
        "indexed documents.",
      chunks,
      tags,
    };
  }

  const blocks = chunks.map((chunk, i) => {
    const scoreNote =
      typeof chunk.score === "number" ? ` (relevance ${chunk.score.toFixed(2)})` : "";
    return [
      `[${sourceTag(i)}] ${inlineCitation(chunk)}${scoreNote}`,
      `Folder: ${chunk.document.folderPath} | Types: ${chunk.document.documentType.join(", ")}`,
      `Text: ${chunk.text.trim()}`,
    ].join("\n");
  });

  const text = [
    "RETRIEVED RECORD EVIDENCE",
    "Cite these and only these as record evidence, using their [S#] tag plus a",
    "pinpoint citation. If something is not supported below, say so.",
    "",
    blocks.join("\n\n"),
  ].join("\n");

  return { text, chunks, tags };
}

/**
 * Detect which source tags a model answer actually relied on. Used by the
 * orchestration layer to report a citation manifest and to flag answers that
 * assert facts without citing the record.
 */
export function citedTags(answer: string, pack: ContextPack): string[] {
  return pack.tags.filter((tag) => new RegExp(`\\[${tag}\\]`).test(answer));
}
