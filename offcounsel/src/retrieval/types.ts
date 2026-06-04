/**
 * Retrieval contract types.
 *
 * These types define the boundary between the (out-of-scope here) Google Drive
 * ingestion + pgvector pipeline and the agent/workflow core. Any retriever that
 * satisfies the `Retriever` interface (see ./contract.ts) can feed Off Counsel,
 * whether it is backed by pgvector, Chroma, an in-memory mock, or a fixture.
 */

/** Confidence level applied to both facts and legal citations. */
export type Confidence = "high" | "medium" | "low";

/**
 * Provenance of any statement Off Counsel makes. The agent must keep these
 * categories separate at all times (guardrail §3.6 of the build spec).
 */
export type AssertionKind =
  | "verified-fact" // supported by an indexed source document
  | "client-assertion" // stated by Ibrahim, not yet documented
  | "opposing-assertion" // claimed by the opposing party
  | "legal-inference" // reasoning from law applied to facts
  | "strategic-recommendation"; // attorney-facing strategy, not a fact

/** Document classification tags (ingestion Stage 4 metadata). */
export type DocumentType =
  | "court-order"
  | "motion"
  | "affidavit"
  | "exhibit"
  | "financial-document"
  | "email"
  | "text-message"
  | "property-record"
  | "travel-passport-document"
  | "attorney-correspondence"
  | "opposing-party-claim"
  | "client-factual-statement"
  | "legal-authority"
  | "draft-work-product"
  | "unknown";

/** Stable metadata for a single source file in the case Drive. */
export interface SourceDocument {
  fileId: string;
  fileName: string;
  /** Folder path within the authorized Drive, e.g. "Affidavits". */
  folderPath: string;
  documentType: DocumentType[];
  /** ISO 8601 timestamps when known. */
  dateCreated?: string;
  dateModified?: string;
  /** Attorney review flags (set by Pashan in the full app). */
  privileged?: boolean;
  important?: boolean;
  irrelevant?: boolean;
}

/**
 * A pinpoint locator inside a document, used to build a verifiable citation.
 * Only the fields relevant to the document medium are populated.
 */
export interface ChunkLocator {
  page?: number; // PDFs
  paragraph?: number; // affidavits / motions (¶)
  line?: number;
  section?: string; // heading or labelled section
  sheet?: string; // spreadsheet tab
  row?: number; // spreadsheet row
  date?: string; // emails / messages (ISO 8601 or human date)
}

/** A retrieved span of a document with everything needed to cite it. */
export interface DocumentChunk {
  chunkId: string;
  document: SourceDocument;
  /** Extracted text of the span (quote or paraphrase source). */
  text: string;
  locator: ChunkLocator;
  /** Relevance score from the vector store, normalized 0..1 when available. */
  score?: number;
}

/** A query against the document index. */
export interface RetrievalQuery {
  query: string;
  topK?: number;
  /** Restrict to specific document types (e.g. only ["affidavit"]). */
  filterDocumentTypes?: DocumentType[];
  /** Restrict to specific folder paths. */
  filterFolderPaths?: string[];
  /** Exclude documents Pashan marked irrelevant. Defaults to true. */
  excludeIrrelevant?: boolean;
}
