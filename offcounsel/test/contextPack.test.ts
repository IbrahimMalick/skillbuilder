import { test } from "node:test";
import assert from "node:assert/strict";

import { buildContextPack, citedTags, sourceTag } from "../src/retrieval/contract.ts";
import { FIXTURE_CHUNKS } from "../examples/fixtures.ts";

test("empty pack instructs the agent to refuse invention", () => {
  const pack = buildContextPack([]);
  assert.equal(pack.chunks.length, 0);
  assert.match(pack.text, /\(none\)/);
  assert.match(pack.text, /not found in the currently indexed documents|Do not supply facts/i);
});

test("pack numbers each chunk with an [S#] tag and a pinpoint citation", () => {
  const pack = buildContextPack(FIXTURE_CHUNKS.slice(0, 2));
  assert.equal(pack.tags[0], "S1");
  assert.equal(pack.tags[1], "S2");
  assert.match(pack.text, /\[S1\] `Opposing Affidavit - Pramilla - 2025-07-12.pdf`, p\. 8, ¶ 17/);
  assert.match(pack.text, /\[S2\] `Financial Disclosure Tracker.xlsx`, Sheet: `Disclosure Log`, Row 24/);
});

test("sourceTag is 1-based", () => {
  assert.equal(sourceTag(0), "S1");
  assert.equal(sourceTag(4), "S5");
});

test("citedTags detects only tags actually present in an answer", () => {
  const pack = buildContextPack(FIXTURE_CHUNKS.slice(0, 3));
  const answer = "The disclosure is shown at [S2], contradicting the claim in [S1].";
  assert.deepEqual(citedTags(answer, pack).sort(), ["S1", "S2"]);
});
