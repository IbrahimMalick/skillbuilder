import { test } from "node:test";
import assert from "node:assert/strict";

import { parseCommand, parseKeyValues } from "../src/agent/commands.ts";

test("parses a bare command", () => {
  const p = parseCommand("/intake");
  assert.equal(p.workflow?.id, "intake");
  assert.equal(p.argText, "");
});

test("parses key:value arguments", () => {
  const p = parseCommand("/respond-affidavit affidavit: Pramilla 2025-07-12; paragraphs: 10-25");
  assert.equal(p.workflow?.id, "respond-affidavit");
  assert.equal(p.input.affidavit, "Pramilla 2025-07-12");
  assert.equal(p.input.paragraphs, "10-25");
});

test("binds bare argument text to the first required input", () => {
  const p = parseCommand("/case-law asset concealment burden of proof");
  assert.equal(p.workflow?.id, "case-law");
  assert.equal(p.input.issue, "asset concealment burden of proof");
});

test("non-command messages return no workflow", () => {
  const p = parseCommand("Find every document showing Ibrahim disclosed his finances");
  assert.equal(p.workflow, undefined);
  assert.match(p.argText, /disclosed his finances/);
});

test("unknown slash command yields no workflow but keeps argText", () => {
  const p = parseCommand("/does-not-exist hello");
  assert.equal(p.workflow, undefined);
});

test("parseKeyValues splits on semicolons and newlines", () => {
  const kv = parseKeyValues("a: 1; b: two\n c: three");
  assert.deepEqual(kv, { a: "1", b: "two", c: "three" });
});
