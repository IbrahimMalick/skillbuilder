/**
 * Offline-capable demo of the Off Counsel agent.
 *
 *   node --experimental-strip-types examples/demo.ts                # mock LLM
 *   ANTHROPIC_API_KEY=sk-... node --experimental-strip-types examples/demo.ts   # real
 *
 * With no API key it uses a mock LLM that echoes the assembled prompt so you can
 * inspect exactly what Off Counsel would send to the model — system charter,
 * evidence pack, and workflow instruction — without any network call.
 */

import { OffCounselAgent } from "../src/agent/offCounselAgent.ts";
import { InMemoryRetriever } from "../src/retrieval/inMemory.ts";
import { createAnthropicClient, type LlmClient } from "../src/agent/client.ts";
import { FIXTURE_CHUNKS } from "./fixtures.ts";

async function makeLlm(): Promise<{ llm: LlmClient; live: boolean }> {
  if (process.env.ANTHROPIC_API_KEY) {
    return { llm: await createAnthropicClient(), live: true };
  }
  const mock: LlmClient = {
    async complete(req) {
      return [
        "## [MOCK LLM — no ANTHROPIC_API_KEY set]",
        "Below is the exact prompt Off Counsel assembled. Set ANTHROPIC_API_KEY to run for real.",
        "",
        "=== SYSTEM ===",
        req.system,
        "",
        "=== USER ===",
        req.messages.map((m) => m.content).join("\n"),
      ].join("\n");
    },
  };
  return { llm: mock, live: false };
}

async function main(): Promise<void> {
  const { llm, live } = await makeLlm();
  const agent = new OffCounselAgent({
    llm,
    retriever: new InMemoryRetriever(FIXTURE_CHUNKS),
    role: "attorney",
    topK: 5,
  });

  const message =
    process.argv.slice(2).join(" ") ||
    "/asset-concealment-defense";

  console.log(`\n>>> Running Off Counsel (${live ? "LIVE" : "MOCK"}): ${message}\n`);
  const result = await agent.run(message);

  if (result.warnings.length) {
    console.log("Warnings:\n" + result.warnings.map((w) => "  - " + w).join("\n") + "\n");
  }
  console.log(result.text);
  console.log("\n--- citation manifest ---");
  console.log("Workflow:", result.workflow?.command ?? "(free-form)");
  console.log("Evidence chunks in context:", result.context.chunks.length);
  console.log("Sources cited by answer:", result.citedSources.join(", ") || "(none)");
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
