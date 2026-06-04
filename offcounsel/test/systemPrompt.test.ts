import { test } from "node:test";
import assert from "node:assert/strict";

import { buildSystemPrompt, corePromptTemplate } from "../src/prompts/systemPrompt.ts";
import { resolveMatter } from "../src/config/matter.ts";

test("core template matches the mandated spec language (§21)", () => {
  const t = corePromptTemplate(resolveMatter());
  assert.match(t, /You are Off Counsel/);
  assert.match(t, /not the attorney of record/);
  assert.match(t, /Never invent facts or citations/);
  assert.match(t, /draft work product for attorney review/);
});

test("system prompt carries matter identities and guardrails", () => {
  const p = buildSystemPrompt({ role: "attorney" });
  for (const needle of [
    "Pashan", // attorney
    "Ibrahim Sajid Malick", // client
    "Pramilla Srivastava", // opposing party
    "New York Supreme Court", // court
    "Anti-hallucination",
    "Factual discipline",
    "Citation discipline",
    "Legal ethics",
  ]) {
    assert.ok(p.includes(needle), `expected system prompt to include "${needle}"`);
  }
});

test("anti-hallucination refusal language is present verbatim", () => {
  const p = buildSystemPrompt();
  assert.match(p, /I do not yet have verified authority for that proposition/);
  assert.match(p, /I do not find that fact in the currently indexed documents/);
});

test("role policy differs between client and attorney", () => {
  const attorney = buildSystemPrompt({ role: "attorney" });
  const client = buildSystemPrompt({ role: "client" });
  assert.match(attorney, /you may include legal strategy/i);
  assert.match(client, /route all legal strategy and final decisions to Pashan/i);
});

test("matter overrides flow into the prompt", () => {
  const p = buildSystemPrompt({ matter: { attorneyName: "Counsel X" } });
  assert.match(p, /Counsel X makes all final legal decisions/);
});
