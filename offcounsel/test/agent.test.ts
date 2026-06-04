import { test } from "node:test";
import assert from "node:assert/strict";

import { OffCounselAgent } from "../src/agent/offCounselAgent.ts";
import { InMemoryRetriever } from "../src/retrieval/inMemory.ts";
import type { LlmClient, LlmCompletionRequest } from "../src/agent/client.ts";
import { FIXTURE_CHUNKS } from "../examples/fixtures.ts";

/** A mock LLM that records the last request and returns a canned answer. */
function makeRecordingLlm(answer: string): { llm: LlmClient; last: () => LlmCompletionRequest } {
  let captured: LlmCompletionRequest | undefined;
  return {
    llm: {
      async complete(req) {
        captured = req;
        return answer;
      },
    },
    last: () => {
      if (!captured) throw new Error("LLM was not called");
      return captured;
    },
  };
}

function makeAgent(answer: string) {
  const rec = makeRecordingLlm(answer);
  const agent = new OffCounselAgent({
    llm: rec.llm,
    retriever: new InMemoryRetriever(FIXTURE_CHUNKS),
    role: "attorney",
    topK: 5,
  });
  return { agent, rec };
}

test("run() injects the system charter and an evidence pack", async () => {
  const { agent, rec } = makeAgent("ok");
  await agent.run("/asset-concealment-defense");
  const req = rec.last();
  assert.match(req.system, /You are Off Counsel/);
  assert.match(req.system, /Anti-hallucination/);
  assert.match(req.messages[0]!.content, /RETRIEVED RECORD EVIDENCE/);
  assert.match(req.messages[0]!.content, /Asset Concealment Defense/);
});

test("broad workflows retrieve over the corpus; targeted ones use the query", async () => {
  const { agent } = makeAgent("answer using [S1]");
  const broad = await agent.run("/asset-concealment-defense");
  assert.ok(broad.context.chunks.length > 0);
  assert.equal(broad.workflow?.id, "asset-concealment-defense");

  const targeted = await agent.run("/case-law issue: passport surrender standards");
  assert.equal(targeted.workflow?.id, "case-law");
});

test("citation manifest reports the [S#] tags the answer used", async () => {
  const { agent } = makeAgent("The disclosure at [S1] rebuts the allegation.");
  const result = await agent.run("Find evidence of financial disclosure");
  assert.ok(result.context.chunks.length > 0);
  assert.deepEqual(result.citedSources, ["S1"]);
});

test("missing required workflow inputs produce a warning but still run", async () => {
  const { agent } = makeAgent("ok");
  const result = await agent.run("/respond-affidavit affidavit: Pramilla");
  assert.equal(result.workflow?.id, "respond-affidavit");
  assert.ok(result.warnings.some((w) => w.includes("paragraphs")));
});

test("free-form question uses the standard response format instruction", async () => {
  const { agent, rec } = makeAgent("ok");
  await agent.run("What evidence supports good-faith disclosure?");
  assert.match(rec.last().messages[0]!.content, /Attorney Review Draft structure/);
});

test("a query with no matches yields an empty pack and a refusal instruction", async () => {
  const emptyAgent = new OffCounselAgent({
    llm: { async complete() { return "ok"; } },
    retriever: new InMemoryRetriever([]),
  });
  const result = await emptyAgent.run("anything");
  assert.equal(result.context.chunks.length, 0);
  assert.match(result.context.text, /\(none\)/);
});
