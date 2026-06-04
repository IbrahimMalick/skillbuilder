/** Auxiliary workflow — Exhibit list suggestion (spec §19, /exhibits). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER } from "./types.ts";

export const exhibitsWorkflow: Workflow = {
  id: "exhibits",
  letter: "K",
  command: "/exhibits",
  title: "Exhibit List",
  description: "Suggest exhibits for a selected argument or motion.",
  inputs: [
    { name: "argument", description: "The argument or motion the exhibits support.", required: true },
  ],
  retrievalScope: "targeted",
  buildInstruction(input: WorkflowInput): string {
    const argument = String(input.argument ?? "the selected argument");
    return [
      `TASK: Propose an exhibit list for: ${argument}.`,
      "Output a table: Exhibit letter | Document (file + pinpoint, [S#]) | What it proves |",
      "Which fact/point it supports | Authentication note | Redaction needed? | Confidence.",
      "Only list documents actually present in the retrieved record. Flag any exhibit that is",
      "referenced in the file but not itself indexed as 'document not in index — obtain before filing'.",
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
