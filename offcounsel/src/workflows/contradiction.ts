/** Workflow I — Contradiction and Impeachment Analysis (spec §11.I, /contradictions). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER, numberedOutput } from "./types.ts";
import { IMPEACHMENT_SAFEGUARD } from "../config/guardrails.ts";

export const contradictionWorkflow: Workflow = {
  id: "contradictions",
  letter: "I",
  command: "/contradictions",
  title: "Contradiction & Impeachment Analysis",
  description:
    "Surface inconsistencies across affidavits, emails, prior statements, filings, and financial records.",
  inputs: [
    { name: "focus", description: "Optional focus (party, topic, or document).", required: false },
  ],
  retrievalScope: "broad",
  defaultQuery:
    "inconsistent statements across affidavits, emails, prior filings, and financial records on the same facts",
  buildInstruction(input: WorkflowInput): string {
    const focus = input.focus ? String(input.focus) : undefined;
    return [
      `TASK: Contradiction and impeachment analysis${focus ? ` focused on: ${focus}` : ""}.`,
      IMPEACHMENT_SAFEGUARD,
      "For EACH contradiction, output a block with:",
      numberedOutput("Contradiction Analysis", [
        "Claimed fact (cited).",
        "Later or earlier contradictory statement (cited).",
        "Source document(s) and pinpoint reference.",
        "Why the contradiction matters.",
        "How to use it in motion papers.",
        "Risk of overstatement.",
        "Suggested neutral phrasing.",
      ]),
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
