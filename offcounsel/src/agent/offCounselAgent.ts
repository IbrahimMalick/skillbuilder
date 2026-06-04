/**
 * Off Counsel agent orchestration.
 *
 * Ties the pieces together for one turn:
 *   1. Parse the user message into a workflow (if any).
 *   2. Retrieve record evidence (broad fan-out for whole-file workflows, else
 *      targeted to the user's query).
 *   3. Build the system prompt + the user prompt (workflow instruction or the
 *      standard response format) wrapped around the evidence context pack.
 *   4. Call the LLM and report which sources were actually cited.
 *
 * The agent is deterministic up to the LLM call, so the prompt assembly is fully
 * unit-testable with a mock client and a fixture retriever.
 */

import type { MatterContext } from "../config/matter.ts";
import type { Role } from "../config/roles.ts";
import { buildSystemPrompt } from "../prompts/systemPrompt.ts";
import { STANDARD_RESPONSE_INSTRUCTION } from "../prompts/responseFormat.ts";
import {
  type ContextPack,
  type Retriever,
  buildContextPack,
  citedTags,
} from "../retrieval/contract.ts";
import type { DocumentType } from "../retrieval/types.ts";
import type { Workflow, WorkflowInput } from "../workflows/types.ts";
import { validateInput } from "../workflows/types.ts";
import { type LlmClient } from "./client.ts";
import { parseCommand } from "./commands.ts";

export interface OffCounselAgentOptions {
  llm: LlmClient;
  retriever: Retriever;
  matter?: Partial<MatterContext>;
  role?: Role;
  model?: string;
  /** Chunks to retrieve per turn. Default 8. */
  topK?: number;
}

export interface RunOptions {
  /** Override the active role for this turn. */
  role?: Role;
  /** Restrict retrieval to these document types. */
  filterDocumentTypes?: DocumentType[];
  /** Explicit workflow input (merged over anything parsed from the message). */
  input?: WorkflowInput;
}

export interface RunResult {
  /** The model's answer (draft work product). */
  text: string;
  /** Which workflow handled the turn, if any. */
  workflow?: Workflow;
  /** The system prompt sent (useful for audit/debug). */
  systemPrompt: string;
  /** The user prompt sent. */
  userPrompt: string;
  /** The evidence pack assembled for this turn. */
  context: ContextPack;
  /** Source tags ([S#]) the answer actually referenced. */
  citedSources: string[];
  /** Validation warnings (e.g. missing required workflow inputs). */
  warnings: string[];
}

export class OffCounselAgent {
  private readonly llm: LlmClient;
  private readonly retriever: Retriever;
  private readonly matter?: Partial<MatterContext>;
  private readonly role: Role;
  private readonly model?: string;
  private readonly topK: number;

  constructor(opts: OffCounselAgentOptions) {
    this.llm = opts.llm;
    this.retriever = opts.retriever;
    this.matter = opts.matter;
    this.role = opts.role ?? "attorney";
    this.model = opts.model;
    this.topK = opts.topK ?? 8;
  }

  async run(message: string, runOpts: RunOptions = {}): Promise<RunResult> {
    const warnings: string[] = [];
    const parsed = parseCommand(message);
    const workflow = parsed.workflow;
    const input: WorkflowInput = { ...parsed.input, ...runOpts.input };

    // Decide the retrieval query.
    const query =
      workflow && workflow.retrievalScope === "broad"
        ? (workflow.defaultQuery ?? message)
        : parsed.argText || message;

    const chunks = await this.retriever.retrieve({
      query,
      topK: this.topK,
      filterDocumentTypes: runOpts.filterDocumentTypes,
      excludeIrrelevant: true,
    });
    const context = buildContextPack(chunks);

    // Build the task instruction.
    let instruction: string;
    if (workflow) {
      const check = validateInput(workflow, input);
      if (!check.ok) {
        warnings.push(
          `Workflow ${workflow.command} is missing required input(s): ${check.missing.join(", ")}. ` +
            "Proceeding on the available record; ask the user to supply these for a complete answer.",
        );
      }
      instruction = workflow.buildInstruction(input);
    } else {
      instruction = [
        `User request: ${message}`,
        "",
        STANDARD_RESPONSE_INSTRUCTION,
      ].join("\n");
    }

    const systemPrompt = buildSystemPrompt({
      matter: this.matter,
      role: runOpts.role ?? this.role,
    });

    const userPrompt = [
      context.text,
      "",
      "----",
      "",
      instruction,
    ].join("\n");

    const text = await this.llm.complete({
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
      model: this.model,
    });

    return {
      text,
      workflow,
      systemPrompt,
      userPrompt,
      context,
      citedSources: citedTags(text, context),
      warnings,
    };
  }
}
