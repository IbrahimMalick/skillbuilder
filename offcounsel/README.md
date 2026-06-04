# Off Counsel

**Attorney-supervised New York matrimonial litigation support agent.**

Off Counsel helps attorney **Pashan** (Pashan Law) and client **Ibrahim Sajid
Malick** prepare for contentious divorce litigation in **New York Supreme
Court** — case chronology, affidavit responses, motion support, asset-concealment
defense, case-law memos, brief skeletons, contradiction analysis, and more.

> Off Counsel is **not** the attorney of record. **Pashan makes all final legal
> decisions.** Every output is **draft work product for attorney review**, with
> source citations, separated fact categories, and explicit verification flags.

---

## Scope of this package

This repository implements the **agent + workflows core** — the legal-reasoning
brain:

- The Off Counsel **system charter**: persona, tone, attorney-supervision
  guardrails, anti-hallucination rules, factual discipline, legal ethics, and NY
  matrimonial knowledge scope.
- **All workflows** (build spec §11, A–J) plus auxiliary `/exhibits` and
  `/weaknesses`, each a pure builder that produces the exact required output
  structure.
- A **retrieval contract** (`Retriever`) and an **evidence "context pack"** so the
  agent answers strictly from cited record evidence.
- **Citation discipline** matching the spec (file + page/¶, sheet+row, or date).
- An **orchestration layer** that assembles prompts, retrieves evidence, calls
  the model, and reports which sources were actually cited.

**Out of scope here (by design):** the Google Drive OAuth ingestion pipeline,
OCR, Postgres/pgvector storage, and the web dashboard. Those plug in behind the
`Retriever` interface — see [Plugging in the full pipeline](#plugging-in-the-full-pipeline).

## Requirements

- **Node.js ≥ 22.6** (uses native TypeScript type-stripping and the built-in test
  runner — no build step needed to run or test).

## Quick start

```bash
cd offcounsel
npm install            # only @types/node + typescript (dev). SDK is optional.

npm test               # 33 offline tests, no API key required
npm run typecheck      # tsc --noEmit
npm run demo           # offline: prints the exact assembled prompt (mock LLM)

# Run for real against Claude:
ANTHROPIC_API_KEY=sk-... npm run demo -- "/asset-concealment-defense"
```

The demo runs fully offline with a **mock LLM** that echoes the assembled system
charter + evidence pack + workflow instruction, so you can inspect exactly what
Off Counsel would send. Set `ANTHROPIC_API_KEY` to get a real analysis.

## Using the agent in code

```ts
import {
  OffCounselAgent,
  InMemoryRetriever,
  createAnthropicClient,
} from "off-counsel"; // or "./src/index.ts"

const agent = new OffCounselAgent({
  llm: await createAnthropicClient(),     // or any LlmClient (mock in tests)
  retriever: new InMemoryRetriever(chunks), // swap for your pgvector retriever
  role: "attorney",                        // "attorney" | "client"
});

const result = await agent.run("/respond-affidavit affidavit: Pramilla 2025-07-12; paragraphs: 10-25");

console.log(result.text);          // draft work product
console.log(result.citedSources);  // e.g. ["S1","S3"] — sources the answer used
console.log(result.warnings);      // e.g. missing required inputs
```

## Commands (slash workflows)

| Command | Workflow | What it produces |
| --- | --- | --- |
| `/intake` | A | Senior-litigator case intake memo (inventory, parties, motion/order history, top-10 issues). |
| `/respond-affidavit` | B | Paragraph-by-paragraph factual responses, then separate legal strategy. |
| `/motion-support` | C | Motion support memo (standard, evidence table, case-law, draft point headings). |
| `/oppose-cross-motion` | D | Cross-motion opposition strategy and draft counterstatement. |
| `/asset-concealment-defense` | E | Allegation→evidence map, disclosure history, rebuttal facts. |
| `/timeline` | F | Dated litigation chronology table (filterable facets). |
| `/case-law` | G | NY case-law research memo with mandatory verification warning. |
| `/brief-outline` | H | NY Supreme Court matrimonial brief skeleton. |
| `/contradictions` | I | Contradiction/impeachment analysis (neutral phrasing, no "lying"). |
| `/questions-for-client` | J | Grouped questions Pashan should ask Ibrahim. |
| `/exhibits` | aux | Suggested exhibit list/table. |
| `/weaknesses` | aux | Candid risk/weakness assessment. |

Arguments use `key: value; key2: value2`, or bare text binds to the first required
input (e.g. `/case-law burden of proof for asset concealment`). Free-form (non-`/`)
messages use the standard **Attorney Review Draft** response format (spec §22).

## Architecture

```
src/
  config/        matter identity, persona, guardrails, NY knowledge, roles
  prompts/       system-prompt assembly, §22 response format, citation formatting
  retrieval/     Retriever contract, context-pack builder, in-memory fixture retriever
  workflows/     workflows A–J + /exhibits + /weaknesses, registry, command routing
  agent/         LlmClient (+ optional Anthropic adapter), command parser, orchestrator
examples/        fixtures + offline demo
samples/         mock documents + a sample generated memo
test/            33 offline tests (node:test)
```

**RAG discipline.** Every turn retrieves chunks, builds a numbered evidence pack
(`[S1]`, `[S2]`, …) with pinpoint citations, and injects it ahead of the task
instruction. The agent is told to answer **only** from that evidence; if the pack
is empty it must say the fact is not in the indexed record rather than invent one.
`result.citedSources` reports which `[S#]` tags the answer actually used.

## Plugging in the full pipeline

Implement one interface and the entire Drive/pgvector backend becomes available to
every workflow:

```ts
interface Retriever {
  retrieve(query: RetrievalQuery): Promise<DocumentChunk[]>;
}
```

A production retriever would: (1) ingest authorized Google Drive folders via OAuth,
(2) extract text (PDF/DOCX/Docs/Sheets, OCR for scans/images), (3) tag metadata and
chronology, (4) embed chunks into pgvector, and (5) return ranked `DocumentChunk`s
— each carrying a `SourceDocument` and a `ChunkLocator` (page/¶, sheet+row, or
date) so citations stay verifiable. `DocumentChunk`/`ChunkLocator`/`SourceDocument`
in `src/retrieval/types.ts` are the contract.

## Security & ethics notes

- **Secrets:** `ANTHROPIC_API_KEY` (and future Drive/DB secrets) come from env
  vars only; the SDK adapter never logs the key. `.env` is git-ignored.
- **Confidentiality:** all case materials are treated as privileged/sensitive.
- **No outward actions:** the agent never contacts the court, opposing counsel,
  parties, or witnesses, never files, and never sends communications.
- **Anti-hallucination:** mandated refusal language for missing facts and
  unverified law is baked into the system prompt and asserted by the test suite.
- **Attorney supervision:** outputs are labeled draft work product and route final
  judgment to Pashan; case-law memos carry a verbatim verification warning.

## Roadmap (next version)

1. Google Drive OAuth ingestion + folder selection + file inventory.
2. Text extraction (PyMuPDF/pdfplumber-equivalents) + OCR (Tesseract/Cloud Vision).
3. Metadata + chronology extraction; Postgres + pgvector embedding store.
4. Production embedding retriever implementing `Retriever`.
5. Web dashboard (folder picker, document inventory, timeline, chat w/ citations).
6. DOCX / Google Docs / PDF export of work product into an "Off Counsel Outputs"
   folder; exhibit-binder generation; privilege tagging & redaction.
7. Authorized Westlaw/Lexis connector + case-law validity (Shepard/KeyCite) checks.

## Provenance

Built per the "Off Counsel" build specification for Pashan Law. The default matter
context lives in `src/config/matter.ts` and is fully overridable for reuse on other
matters without editing prompt text.
