/** Workflow D — Cross-Motion Opposition (spec §11.D, /oppose-cross-motion). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER, numberedOutput } from "./types.ts";

export const crossMotionOppositionWorkflow: Workflow = {
  id: "oppose-cross-motion",
  letter: "D",
  command: "/oppose-cross-motion",
  title: "Cross-Motion Opposition",
  description: "Analyze a cross-motion and prepare opposition strategy.",
  inputs: [
    { name: "crossMotion", description: "Cross-motion identifier (e.g. opposing party's cross-motion).", required: true },
  ],
  retrievalScope: "targeted",
  buildInstruction(input: WorkflowInput): string {
    const cm = String(input.crossMotion ?? "the selected cross-motion");
    return [
      `TASK: Opposition to ${cm}.`,
      numberedOutput("Cross-Motion Opposition", [
        "Summary of cross-motion demands.",
        "Legal and factual defects.",
        "Evidence refuting each claim (cited).",
        "Procedural objections, if any.",
        "Case-law support (with reliability status).",
        "Proposed opposition structure.",
        "Draft factual counterstatement.",
        "Draft legal argument outline.",
        "Questions for Pashan.",
        "Questions for Ibrahim.",
      ]),
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
