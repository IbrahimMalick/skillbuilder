/** Workflow H — Brief Drafting Assistant (spec §11.H, /brief-outline). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER, numberedOutput } from "./types.ts";

export const briefDraftingWorkflow: Workflow = {
  id: "brief-outline",
  letter: "H",
  command: "/brief-outline",
  title: "Brief Drafting Assistant",
  description: "Prepare a New York Supreme Court matrimonial brief outline/skeleton.",
  inputs: [
    { name: "motionType", description: "Motion type (e.g. opposition, cross-motion).", required: true },
    { name: "relief", description: "Desired relief.", required: false },
  ],
  retrievalScope: "targeted",
  buildInstruction(input: WorkflowInput): string {
    const motionType = String(input.motionType ?? "the motion");
    const relief = input.relief ? String(input.relief) : "the relief requested";
    return [
      `TASK: Draft a ${motionType} brief skeleton for New York Supreme Court matrimonial practice (relief: ${relief}).`,
      "Writing must suit NY Supreme Court matrimonial motion practice: clear point headings,",
      "fact-specific argument, controlled tone, strong chronology, lead with strongest facts.",
      numberedOutput("Brief Skeleton", [
        "Caption placeholder.",
        "Preliminary statement.",
        "Procedural history.",
        "Statement of facts (cited to the record).",
        "Legal standard (authorities marked for verification).",
        "Argument headings (point headings).",
        "Draft argument sections.",
        "Conclusion.",
        "Exhibit list.",
        "Table of authorities (each entry marked for verification).",
        "Issues requiring attorney review.",
      ]),
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
