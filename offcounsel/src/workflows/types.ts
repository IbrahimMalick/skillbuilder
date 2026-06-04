/**
 * Workflow contract.
 *
 * Each Off Counsel workflow (build spec §11, Workflows A–J) is a pure builder: it
 * declares the inputs it needs, the slash command that triggers it, and produces
 * the task-specific instruction that defines the exact output structure. Workflows
 * never call the model themselves — the agent orchestration layer does that — so
 * they are trivially testable.
 */

export interface InputSpec {
  name: string;
  description: string;
  required: boolean;
}

export type WorkflowInput = Record<string, string | number | string[] | undefined>;

export interface Workflow {
  /** Stable identifier, e.g. "intake". */
  id: string;
  /** Spec letter A–J, for traceability. */
  letter: string;
  /** Slash command, e.g. "/intake". */
  command: string;
  title: string;
  description: string;
  /** Declared inputs (used for validation and UI hints). */
  inputs: InputSpec[];
  /**
   * Whether the retrieval query that feeds this workflow should fan out broadly
   * over the whole file set (intake, chronology) vs. target the user's query.
   */
  retrievalScope: "broad" | "targeted";
  /** Suggested retrieval query when the workflow runs over the whole record. */
  defaultQuery?: string;
  /** Build the task instruction injected after the evidence context. */
  buildInstruction(input: WorkflowInput): string;
}

/** Render an ordered, numbered output specification. */
export function numberedOutput(title: string, items: string[]): string {
  const lines = items.map((item, i) => `${i + 1}. ${item}`);
  return [`Produce the following, in order, under the heading "${title}":`, ...lines].join("\n");
}

/** Validate provided input against a workflow's declared required inputs. */
export function validateInput(
  workflow: Workflow,
  input: WorkflowInput,
): { ok: boolean; missing: string[] } {
  const missing = workflow.inputs
    .filter((spec) => spec.required)
    .filter((spec) => {
      const v = input[spec.name];
      if (v === undefined) return true;
      if (typeof v === "string") return v.trim() === "";
      if (Array.isArray(v)) return v.length === 0;
      return false;
    })
    .map((spec) => spec.name);
  return { ok: missing.length === 0, missing };
}

/** Standard closing reminder appended to every workflow instruction. */
export const WORKFLOW_FOOTER: string = [
  "",
  "Throughout: cite the record by file name + pinpoint and by [S#] tag; separate",
  "verified facts from client assertions, opposing-party assertions, legal inferences,",
  "and strategy. Mark any legal citation 'Attorney verification required'. Label the",
  "deliverable 'Draft only — for attorney review'. Where the record is silent, say so",
  "rather than inferring.",
].join("\n");
