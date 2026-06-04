/** Workflow B — Affidavit Paragraph Response Assistant (spec §11.B, /respond-affidavit). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER, numberedOutput } from "./types.ts";

export const affidavitResponseWorkflow: Workflow = {
  id: "respond-affidavit",
  letter: "B",
  command: "/respond-affidavit",
  title: "Affidavit Paragraph Response",
  description:
    "Generate paragraph-by-paragraph factual responses to a selected affidavit, then separate legal strategy.",
  inputs: [
    { name: "affidavit", description: "Name/identifier of the affidavit to respond to.", required: true },
    { name: "paragraphs", description: "Paragraph range, e.g. '10-25'.", required: true },
  ],
  retrievalScope: "targeted",
  buildInstruction(input: WorkflowInput): string {
    const affidavit = String(input.affidavit ?? "the selected affidavit");
    const paragraphs = String(input.paragraphs ?? "all paragraphs in the record");
    return [
      `TASK: Respond to ${affidavit}, paragraphs ${paragraphs}.`,
      "Produce FACTUAL responses first; present legal strategy separately afterward.",
      "For EACH paragraph, output a block with:",
      numberedOutput("Paragraph Response", [
        "Paragraph number.",
        "Opposing party's claim (quoted/paraphrased with citation).",
        "Disposition: admitted / denied / disputed / partially disputed / requires clarification.",
        "Factual response.",
        "Supporting evidence (cited).",
        "Contradictory evidence (cited).",
        "Suggested exhibits.",
        "Suggested attorney argument (clearly marked as strategy).",
        "Risks or weaknesses.",
        "Questions for Ibrahim.",
        "Final draft response for attorney review.",
      ]),
      "",
      "After all paragraph blocks, add a 'Legal Strategy (separate)' section summarizing themes,",
      "the strongest points, and the weakest points across the responses.",
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
