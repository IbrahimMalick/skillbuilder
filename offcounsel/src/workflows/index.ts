/**
 * Workflow registry and command routing.
 *
 * Maps every Off Counsel slash command (build spec §19) to its workflow builder.
 */

import type { Workflow } from "./types.ts";
import { intakeWorkflow } from "./intake.ts";
import { affidavitResponseWorkflow } from "./affidavitResponse.ts";
import { motionSupportWorkflow } from "./motionSupport.ts";
import { crossMotionOppositionWorkflow } from "./crossMotionOpposition.ts";
import { assetConcealmentWorkflow } from "./assetConcealment.ts";
import { chronologyWorkflow } from "./chronology.ts";
import { caseLawWorkflow } from "./caseLaw.ts";
import { briefDraftingWorkflow } from "./briefDrafting.ts";
import { contradictionWorkflow } from "./contradiction.ts";
import { attorneyQuestionsWorkflow } from "./attorneyQuestions.ts";
import { exhibitsWorkflow } from "./exhibits.ts";
import { weaknessesWorkflow } from "./weaknesses.ts";

/** All workflows in spec order (A–J, then auxiliary K–L). */
export const WORKFLOWS: Workflow[] = [
  intakeWorkflow, // A
  affidavitResponseWorkflow, // B
  motionSupportWorkflow, // C
  crossMotionOppositionWorkflow, // D
  assetConcealmentWorkflow, // E
  chronologyWorkflow, // F
  caseLawWorkflow, // G
  briefDraftingWorkflow, // H
  contradictionWorkflow, // I
  attorneyQuestionsWorkflow, // J
  exhibitsWorkflow, // K (aux)
  weaknessesWorkflow, // L (aux)
];

const BY_COMMAND = new Map<string, Workflow>(WORKFLOWS.map((w) => [w.command, w]));
const BY_ID = new Map<string, Workflow>(WORKFLOWS.map((w) => [w.id, w]));

/** Look up a workflow by its slash command (e.g. "/timeline"). */
export function getWorkflowByCommand(command: string): Workflow | undefined {
  return BY_COMMAND.get(command);
}

/** Look up a workflow by id (e.g. "timeline"). */
export function getWorkflowById(id: string): Workflow | undefined {
  return BY_ID.get(id);
}

/** All registered slash commands. */
export function listCommands(): string[] {
  return WORKFLOWS.map((w) => w.command);
}

export * from "./types.ts";
export {
  intakeWorkflow,
  affidavitResponseWorkflow,
  motionSupportWorkflow,
  crossMotionOppositionWorkflow,
  assetConcealmentWorkflow,
  chronologyWorkflow,
  caseLawWorkflow,
  briefDraftingWorkflow,
  contradictionWorkflow,
  attorneyQuestionsWorkflow,
  exhibitsWorkflow,
  weaknessesWorkflow,
};
