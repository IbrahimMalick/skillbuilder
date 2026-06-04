/**
 * Off Counsel — public API.
 *
 * Attorney-supervised New York matrimonial litigation support agent.
 * This package is the "agent + workflows core": personas, guardrails, the
 * system prompt, all workflows (A–J + auxiliary), the retrieval contract, and
 * the orchestration layer. The Google Drive ingestion + pgvector pipeline plugs
 * in behind the `Retriever` interface.
 */

// Config
export * from "./config/matter.ts";
export * from "./config/persona.ts";
export * from "./config/guardrails.ts";
export * from "./config/knowledge.ts";
export * from "./config/roles.ts";

// Prompts
export * from "./prompts/systemPrompt.ts";
export * from "./prompts/responseFormat.ts";
export * from "./prompts/citation.ts";

// Retrieval contract
export * from "./retrieval/types.ts";
export * from "./retrieval/contract.ts";
export { InMemoryRetriever } from "./retrieval/inMemory.ts";

// Workflows
export * from "./workflows/index.ts";

// Agent
export * from "./agent/client.ts";
export * from "./agent/commands.ts";
export * from "./agent/offCounselAgent.ts";
