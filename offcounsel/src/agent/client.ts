/**
 * LLM client abstraction.
 *
 * The agent depends on this small interface, not on any SDK directly, so the
 * test suite and demo run offline with a mock and production uses Claude. The
 * Anthropic SDK is loaded lazily and is an OPTIONAL peer dependency.
 */

export interface LlmMessage {
  role: "user" | "assistant";
  content: string;
}

export interface LlmCompletionRequest {
  system: string;
  messages: LlmMessage[];
  maxTokens?: number;
  temperature?: number;
  model?: string;
}

export interface LlmClient {
  complete(req: LlmCompletionRequest): Promise<string>;
}

export interface AnthropicClientOptions {
  apiKey?: string;
  model?: string;
  maxTokens?: number;
}

/**
 * Create an LlmClient backed by the Anthropic SDK. Imported dynamically so the
 * core package has no hard runtime dependency. Never logs the API key.
 */
export async function createAnthropicClient(
  opts: AnthropicClientOptions = {},
): Promise<LlmClient> {
  const apiKey = opts.apiKey ?? process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Provide apiKey or set the environment variable.",
    );
  }
  const defaultModel = opts.model ?? process.env.OFF_COUNSEL_MODEL ?? "claude-opus-4-8";
  const defaultMaxTokens = opts.maxTokens ?? 4096;

  // Dynamic import keeps the SDK optional. The specifier is intentionally not
  // resolved at typecheck time so the core package can build without the SDK.
  // @ts-ignore optional peer dependency, resolved at runtime when installed
  const mod = (await import("@anthropic-ai/sdk")) as unknown as {
    default: new (args: { apiKey: string }) => AnthropicLike;
  };
  const Anthropic = mod.default;
  const client = new Anthropic({ apiKey });

  return {
    async complete(req: LlmCompletionRequest): Promise<string> {
      const res = await client.messages.create({
        model: req.model ?? defaultModel,
        max_tokens: req.maxTokens ?? defaultMaxTokens,
        temperature: req.temperature ?? 0.2,
        system: req.system,
        messages: req.messages.map((m) => ({ role: m.role, content: m.content })),
      });
      return res.content
        .filter((b): b is { type: "text"; text: string } => b.type === "text")
        .map((b) => b.text)
        .join("");
    },
  };
}

/** Minimal structural type for the part of the SDK we use. */
interface AnthropicLike {
  messages: {
    create(args: {
      model: string;
      max_tokens: number;
      temperature: number;
      system: string;
      messages: { role: "user" | "assistant"; content: string }[];
    }): Promise<{ content: { type: string; text?: string }[] }>;
  };
}
