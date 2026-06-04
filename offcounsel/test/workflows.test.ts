import { test } from "node:test";
import assert from "node:assert/strict";

import {
  WORKFLOWS,
  getWorkflowByCommand,
  getWorkflowById,
  listCommands,
  validateInput,
} from "../src/workflows/index.ts";
import { CASE_LAW_WARNING } from "../src/workflows/caseLaw.ts";

test("all ten spec workflows (A–J) plus auxiliaries are registered", () => {
  const letters = WORKFLOWS.map((w) => w.letter);
  for (const l of ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"]) {
    assert.ok(letters.includes(l), `missing workflow ${l}`);
  }
  // Spec §19 commands.
  const cmds = listCommands();
  for (const c of [
    "/intake",
    "/timeline",
    "/respond-affidavit",
    "/motion-support",
    "/oppose-cross-motion",
    "/asset-concealment-defense",
    "/case-law",
    "/brief-outline",
    "/exhibits",
    "/questions-for-client",
    "/weaknesses",
  ]) {
    assert.ok(cmds.includes(c), `missing command ${c}`);
  }
});

test("commands and ids resolve to unique workflows", () => {
  assert.equal(getWorkflowByCommand("/timeline")?.id, "timeline");
  assert.equal(getWorkflowById("respond-affidavit")?.command, "/respond-affidavit");
  const ids = new Set(WORKFLOWS.map((w) => w.id));
  assert.equal(ids.size, WORKFLOWS.length, "workflow ids must be unique");
});

test("intake instruction lists the required intake outputs", () => {
  const intake = getWorkflowByCommand("/intake")!;
  const text = intake.buildInstruction({});
  assert.match(text, /Master case inventory/);
  assert.match(text, /Top 10 litigation issues/);
  assert.match(text, /attorney review/i);
});

test("affidavit-response instruction includes per-paragraph disposition options", () => {
  const wf = getWorkflowByCommand("/respond-affidavit")!;
  const text = wf.buildInstruction({ affidavit: "Pramilla 2025-07-12", paragraphs: "10-25" });
  assert.match(text, /paragraphs 10-25/);
  assert.match(text, /admitted \/ denied \/ disputed \/ partially disputed \/ requires clarification/);
  assert.match(text, /FACTUAL responses first/);
});

test("case-law workflow carries the mandatory verification warning", () => {
  const wf = getWorkflowByCommand("/case-law")!;
  const text = wf.buildInstruction({ issue: "asset concealment burden of proof" });
  assert.ok(text.includes(CASE_LAW_WARNING));
  assert.match(text, /NEVER fabricate authority/);
  assert.match(text, /reliability status/);
});

test("contradiction workflow forbids accusations of lying", () => {
  const wf = getWorkflowByCommand("/contradictions")!;
  const text = wf.buildInstruction({});
  assert.match(text, /Do not accuse anyone of lying/);
  assert.match(text, /inconsistent with|contradicted by|not supported by the record/);
});

test("validateInput reports missing required inputs", () => {
  const wf = getWorkflowByCommand("/respond-affidavit")!;
  const bad = validateInput(wf, { affidavit: "X" });
  assert.equal(bad.ok, false);
  assert.deepEqual(bad.missing, ["paragraphs"]);
  const good = validateInput(wf, { affidavit: "X", paragraphs: "1-5" });
  assert.equal(good.ok, true);
});

test("every workflow instruction ends with the citation/attorney-review footer", () => {
  for (const wf of WORKFLOWS) {
    const text = wf.buildInstruction({});
    assert.match(text, /Draft only — for attorney review/, `footer missing in ${wf.command}`);
  }
});
