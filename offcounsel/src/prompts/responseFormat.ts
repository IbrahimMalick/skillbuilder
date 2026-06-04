/**
 * The required response format for legal/factual analysis (build spec §22).
 *
 * Most workflows render their own structured output, but any free-form legal or
 * factual question must use this skeleton so attorney review is consistent.
 */

export const RESPONSE_FORMAT_SECTIONS: string[] = [
  "Question Presented",
  "Short Answer",
  "Relevant Documents Reviewed",
  "Verified Facts",
  "Disputed or Unverified Claims",
  "Analysis",
  "Supporting Evidence",
  "Potential Weaknesses",
  "Recommended Next Steps for Pashan",
  "Questions for Ibrahim",
  "Attorney Verification Required",
];

/** The markdown skeleton, titled as a draft for attorney review. */
export const STANDARD_RESPONSE_FORMAT: string = [
  "# Attorney Review Draft",
  "",
  ...RESPONSE_FORMAT_SECTIONS.flatMap((s) => [`## ${s}`, ""]),
].join("\n");

/** Instruction injected when a workflow uses the standard format. */
export const STANDARD_RESPONSE_INSTRUCTION: string = [
  "Format your answer using the standard Attorney Review Draft structure with these",
  `sections in order: ${RESPONSE_FORMAT_SECTIONS.join("; ")}.`,
  "Under 'Verified Facts' list only facts supported by the retrieved record evidence,",
  "each with a pinpoint citation. Under 'Disputed or Unverified Claims' list anything",
  "asserted but not yet documented. Leave a section's content explicit rather than empty",
  '(e.g. write "None identified in the indexed record.").',
].join(" ");
