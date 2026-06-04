/** Workflow J — Attorney Questions Generator (spec §11.J, /questions-for-client). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER } from "./types.ts";

/** Groupings for the questions Pashan should ask Ibrahim. */
export const QUESTION_GROUPS: string[] = [
  "Facts needing confirmation",
  "Missing documents",
  "Weak points",
  "Potential damaging facts",
  "Legal strategy questions",
  "Settlement leverage",
  "Court presentation issues",
];

export const attorneyQuestionsWorkflow: Workflow = {
  id: "questions-for-client",
  letter: "J",
  command: "/questions-for-client",
  title: "Attorney Questions Generator",
  description: "Generate questions Pashan should ask Ibrahim before finalizing papers.",
  inputs: [
    { name: "subject", description: "Motion, affidavit, or legal issue in focus.", required: false },
  ],
  retrievalScope: "targeted",
  buildInstruction(input: WorkflowInput): string {
    const subject = input.subject ? String(input.subject) : "the current motion practice";
    return [
      `TASK: Generate questions Pashan should ask Ibrahim before finalizing papers on ${subject}.`,
      `Group the questions under these headings: ${QUESTION_GROUPS.join("; ")}.`,
      "Tie each question to the record where possible (cite the document that raises it).",
      "Prioritize questions that would change the strength of an argument or expose risk.",
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
