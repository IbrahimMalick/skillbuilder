/** Workflow A — Full Case Intake (build spec §11.A, command /intake). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER, numberedOutput } from "./types.ts";

export const intakeWorkflow: Workflow = {
  id: "intake",
  letter: "A",
  command: "/intake",
  title: "Full Case Intake Memo",
  description:
    "Review all available documents and produce a senior matrimonial litigator's case intake memo for attorney review.",
  inputs: [],
  retrievalScope: "broad",
  defaultQuery:
    "case overview: parties, court, motions, orders, stipulations, allegations, defenses, financial disclosure, key dates",
  buildInstruction(_input: WorkflowInput): string {
    return [
      "TASK: Full Case Intake.",
      "Act as a senior New York matrimonial litigator preparing an intake memo for Pashan.",
      "Separate verified facts from claims throughout.",
      "",
      numberedOutput("Case Intake Memo", [
        "Master case inventory (documents available, by category).",
        "Document index with citations.",
        "Parties list.",
        "Court information.",
        "Motion history.",
        "Order history.",
        "Key allegations (attributed to their source).",
        "Key defenses.",
        "Missing documents the attorney should obtain.",
        "Initial case timeline.",
        "Top 10 litigation issues, each with the evidence supporting it and its current strength.",
        "High-priority attorney-review items.",
      ]),
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
