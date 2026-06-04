/** Workflow G — Case Law Research Memo (spec §11.G, /case-law). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER, numberedOutput } from "./types.ts";

/** Mandatory warning that must appear on every case-law memo (spec §11.G). */
export const CASE_LAW_WARNING =
  "Attorney must verify all citations, procedural posture, and current validity before filing.";

export const caseLawWorkflow: Workflow = {
  id: "case-law",
  letter: "G",
  command: "/case-law",
  title: "Case Law Research Memo",
  description: "Research New York law on a selected issue and prepare a case-law memo.",
  inputs: [
    { name: "issue", description: "The legal issue / question presented.", required: true },
    { name: "use", description: "Desired use (e.g. opposition brief, motion).", required: false },
  ],
  retrievalScope: "targeted",
  buildInstruction(input: WorkflowInput): string {
    const issue = String(input.issue ?? "the selected legal issue");
    const use = input.use ? String(input.use) : "attorney review";
    return [
      `TASK: New York case-law research memo on: ${issue} (intended use: ${use}).`,
      "Jurisdiction is New York unless stated otherwise. NEVER fabricate authority. If you",
      "cannot verify a case from the connected sources, do not cite it — instead provide",
      "research queries and a memo structure and say verification is required.",
      "For every case actually cited, give: full name; court; year; citation; key holding;",
      "why it matters; how it helps Ibrahim; how opposing counsel may distinguish it; and a",
      "reliability status (Verified / Needs attorney verification / Possibly outdated /",
      "Negative treatment unknown), with a link or source reference when available.",
      numberedOutput("Case-Law Research Memo", [
        "Question presented.",
        "Short answer.",
        "Governing law (DRL/CPLR/court rules as applicable).",
        "Key cases.",
        "Favorable authorities.",
        "Unfavorable authorities.",
        "Distinguishing the unfavorable cases.",
        "Application to Ibrahim's facts (cited to the record).",
        "Suggested brief language.",
        "Verification checklist for Pashan.",
      ]),
      "",
      `WARNING (include verbatim): ${CASE_LAW_WARNING}`,
      "Always recommend Shepardizing/KeyCiting through attorney-approved tools before filing.",
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
