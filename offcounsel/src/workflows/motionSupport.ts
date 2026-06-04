/** Workflow C — Motion Support Memo (spec §11.C, /motion-support). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER, numberedOutput } from "./types.ts";

export const motionSupportWorkflow: Workflow = {
  id: "motion-support",
  letter: "C",
  command: "/motion-support",
  title: "Motion Support Memo",
  description: "Prepare a motion support memo for a selected motion.",
  inputs: [
    { name: "motion", description: "Motion name or number, e.g. 'Motion 15'.", required: true },
  ],
  retrievalScope: "targeted",
  buildInstruction(input: WorkflowInput): string {
    const motion = String(input.motion ?? "the selected motion");
    return [
      `TASK: Motion Support Memo for ${motion}.`,
      numberedOutput("Motion Support Memo", [
        "Procedural background.",
        "Relief requested.",
        "Legal standard (mark authorities for attorney verification).",
        "Key facts (cited).",
        "Evidence table (fact -> source -> pinpoint -> significance).",
        "Case-law support (with reliability status).",
        "Argument outline.",
        "Anticipated opposition.",
        "Reply strategy.",
        "Recommended exhibits.",
        "Draft preliminary statement.",
        "Draft point headings.",
      ]),
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
