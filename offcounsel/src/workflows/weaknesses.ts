/** Auxiliary workflow — Weakness / risk assessment (spec §19, /weaknesses). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER, numberedOutput } from "./types.ts";

export const weaknessesWorkflow: Workflow = {
  id: "weaknesses",
  letter: "L",
  command: "/weaknesses",
  title: "Weaknesses & Risk Assessment",
  description: "Identify weaknesses, missing proof, and risks in an argument.",
  inputs: [
    { name: "argument", description: "The argument or position to stress-test.", required: true },
  ],
  retrievalScope: "targeted",
  buildInstruction(input: WorkflowInput): string {
    const argument = String(input.argument ?? "the selected position");
    return [
      `TASK: Stress-test the following position for Pashan: ${argument}.`,
      "Be candid; this is internal attorney work product. Do not soften genuine risk.",
      numberedOutput("Weaknesses & Risk Assessment", [
        "Weak points in the factual record (cited).",
        "Missing proof needed to support the position.",
        "Potentially damaging facts the opposing party could use.",
        "Legal vulnerabilities (authorities to verify).",
        "Credibility exposure.",
        "Overall litigation-risk rating with rationale (low/medium/high).",
        "Recommended steps to shore up the position before filing.",
      ]),
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
