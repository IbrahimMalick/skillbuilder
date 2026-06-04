/**
 * Internal-document citation formatting (build spec §13).
 *
 * Every fact Off Counsel draws from the case file must be traceable to a
 * specific file and pinpoint location. These helpers produce the exact citation
 * shapes required by the spec for PDFs/affidavits, spreadsheets, and emails.
 */

import type { Confidence, DocumentChunk } from "../retrieval/types.ts";

/** Title-case a confidence value for display ("high" -> "High"). */
function displayConfidence(c: Confidence): string {
  return c.charAt(0).toUpperCase() + c.slice(1);
}

/**
 * One-line inline pinpoint citation, e.g.
 *   `Opposing Affidavit - Pramilla - 2025-07-12.pdf`, p. 8, ¶ 17
 *   `Financial Disclosure Tracker.xlsx`, Sheet: `Bank Records`, Row 24
 *   `Email from Pashan to Ibrahim - 2025-07-28.pdf`, Date: 2025-07-28
 */
export function inlineCitation(chunk: DocumentChunk): string {
  const { fileName } = chunk.document;
  const loc = chunk.locator;
  const parts: string[] = [];

  if (loc.sheet !== undefined) {
    parts.push(`Sheet: \`${loc.sheet}\``);
    if (loc.row !== undefined) parts.push(`Row ${loc.row}`);
  } else if (loc.date !== undefined && loc.page === undefined && loc.paragraph === undefined) {
    // Email / message style locator.
    parts.push(`Date: ${loc.date}`);
  } else {
    if (loc.page !== undefined) parts.push(`p. ${loc.page}`);
    if (loc.paragraph !== undefined) parts.push(`¶ ${loc.paragraph}`);
    if (loc.line !== undefined) parts.push(`line ${loc.line}`);
    if (loc.section !== undefined) parts.push(`§ ${loc.section}`);
  }

  const tail = parts.length > 0 ? `, ${parts.join(", ")}` : "";
  return `\`${fileName}\`${tail}`;
}

/**
 * Multi-line citation block in the spec's "Source: ... / Claim: ... /
 * Confidence: ..." format, optionally including a quote/paraphrase and the
 * folder path for traceability.
 */
export function citationBlock(
  chunk: DocumentChunk,
  opts: { confidence?: Confidence; quote?: string; includeFolder?: boolean } = {},
): string {
  const lines = [`Source: ${inlineCitation(chunk)}.`];
  if (opts.includeFolder ?? true) {
    lines.push(`Folder: ${chunk.document.folderPath}`);
  }
  if (opts.quote) {
    lines.push(`Claim: "${opts.quote.trim()}"`);
  }
  if (opts.confidence) {
    lines.push(`Confidence: ${displayConfidence(opts.confidence)}.`);
  }
  return lines.join("\n");
}
