/**
 * Parse a user message into an optional workflow command plus its argument text.
 *
 * Supported forms:
 *   "/timeline"
 *   "/timeline filter: court orders"
 *   "/respond-affidavit affidavit: Pramilla 2025-07-12; paragraphs: 10-25"
 *   "Find every document showing Ibrahim disclosed his finances"  (no command)
 */

import { type Workflow, type WorkflowInput } from "../workflows/types.ts";
import { getWorkflowByCommand } from "../workflows/index.ts";

export interface ParsedCommand {
  workflow?: Workflow;
  /** Raw text after the command (or the whole message when no command). */
  argText: string;
  /** Parsed "key: value" pairs from the argument text. */
  input: WorkflowInput;
}

/** Parse "key: value; key2: value2" segments into an input object. */
export function parseKeyValues(text: string): WorkflowInput {
  const input: WorkflowInput = {};
  for (const segment of text.split(/[;\n]+/)) {
    const idx = segment.indexOf(":");
    if (idx === -1) continue;
    const key = segment.slice(0, idx).trim();
    const value = segment.slice(idx + 1).trim();
    if (key && value) input[key] = value;
  }
  return input;
}

export function parseCommand(message: string): ParsedCommand {
  const trimmed = message.trim();
  const match = /^(\/[a-z-]+)\b\s*([\s\S]*)$/.exec(trimmed);
  if (!match) {
    return { argText: trimmed, input: {} };
  }
  const command = match[1] ?? "";
  const argText = (match[2] ?? "").trim();
  const workflow = getWorkflowByCommand(command);
  const input = parseKeyValues(argText);
  // If the workflow has a single required input and the user gave bare text
  // (no "key:"), bind that text to the first required input for convenience.
  if (workflow && Object.keys(input).length === 0 && argText) {
    const firstRequired = workflow.inputs.find((i) => i.required);
    if (firstRequired) input[firstRequired.name] = argText;
  }
  return { workflow, argText, input };
}
