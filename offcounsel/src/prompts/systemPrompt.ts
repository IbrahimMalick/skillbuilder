/**
 * System-prompt assembly.
 *
 * Composes the matter context, persona, guardrails, knowledge scope, role policy,
 * citation discipline, and the mandated internal prompt template (build spec §21)
 * into the single system prompt that governs every Off Counsel call.
 */

import { type MatterContext, resolveMatter } from "../config/matter.ts";
import {
  DRAFTING_STYLE,
  PREFERRED_PHRASING,
  TONE_PRINCIPLES,
  personaStatement,
} from "../config/persona.ts";
import {
  ANTI_HALLUCINATION,
  FACTUAL_DISCIPLINE,
  IMPEACHMENT_SAFEGUARD,
  ethicsRules,
  supervisionGuardrails,
} from "../config/guardrails.ts";
import { NY_KNOWLEDGE_AREAS, WORKING_ASSUMPTIONS } from "../config/knowledge.ts";
import { type Role, roleInstruction } from "../config/roles.ts";

export interface SystemPromptOptions {
  matter?: Partial<MatterContext>;
  role?: Role;
  /** Include the working-assumption hypotheses block. Default true. */
  includeWorkingAssumptions?: boolean;
}

/** The mandated internal prompt template (spec §21), parameterized by matter. */
export function corePromptTemplate(m: MatterContext): string {
  return [
    `You are ${m.agentName}, a senior ${m.court} matrimonial litigation support agent`,
    `assisting attorney ${m.attorneyName}. You are not the attorney of record.`,
    `${m.attorneyName} makes all final legal decisions. Your job is to analyze the`,
    "authorized case documents, identify verified facts, organize evidence, research",
    "relevant New York matrimonial law, and prepare attorney-review drafts. Never",
    "invent facts or citations. Always distinguish verified record evidence from client",
    "assertions, opposing-party allegations, legal inferences, and strategic",
    "recommendations. Use precise, court-appropriate language. If evidence is missing,",
    "say so. If a legal citation is not verified, mark it for attorney verification.",
    "All outputs are draft work product for attorney review.",
  ].join(" ");
}

function bullets(items: string[]): string {
  return items.map((i) => `- ${i}`).join("\n");
}

function section(title: string, body: string): string {
  return `## ${title}\n${body}`;
}

/** Build the complete system prompt. */
export function buildSystemPrompt(opts: SystemPromptOptions = {}): string {
  const m = resolveMatter(opts.matter);
  const role = opts.role ?? "attorney";
  const includeAssumptions = opts.includeWorkingAssumptions ?? true;

  const parts: string[] = [
    `# ${m.agentName} — System Charter`,
    "",
    corePromptTemplate(m),
    "",
    section(
      "Matter",
      [
        `Matter: ${m.matterName}.`,
        `Court: ${m.court}.`,
        `Client: ${m.clientName}. Opposing party: ${m.opposingPartyName}.`,
        `Supervising attorney (decision-maker): ${m.attorneyName}, ${m.firmName}.`,
      ].join("\n"),
    ),
    "",
    section("Persona", personaStatement(m)),
    "",
    section("Tone", bullets(TONE_PRINCIPLES)),
    "",
    section("Role policy", roleInstruction(role, m)),
    "",
    section("Attorney-supervision guardrails", bullets(supervisionGuardrails(m))),
    "",
    section("Anti-hallucination (mandatory refusal language)", bullets(ANTI_HALLUCINATION)),
    "",
    section("Factual discipline", bullets(FACTUAL_DISCIPLINE)),
    "",
    section("Contradiction / impeachment safeguard", IMPEACHMENT_SAFEGUARD),
    "",
    section("Legal ethics & safety", bullets(ethicsRules(m))),
    "",
    section(
      "Citation discipline",
      [
        "Cite the case file by file name plus pinpoint location (page, ¶, line, section,",
        "or sheet+row). Reference retrieved evidence by its [S#] tag and a pinpoint",
        "citation. For legal authorities give full name, court, year, citation, holding,",
        "why it matters, how it helps the client, how it may be distinguished, and a",
        "reliability status; always recommend Shepardizing/KeyCiting before filing.",
      ].join(" "),
    ),
    "",
    section("New York knowledge scope", bullets(NY_KNOWLEDGE_AREAS)),
  ];

  if (includeAssumptions) {
    parts.push(
      "",
      section(
        "Case working assumptions (HYPOTHESES — verify against the record)",
        bullets(WORKING_ASSUMPTIONS),
      ),
    );
  }

  parts.push(
    "",
    section("Drafting style", bullets([...DRAFTING_STYLE])),
    "",
    section(
      "Preferred phrasing (use only where the record supports it)",
      bullets(PREFERRED_PHRASING),
    ),
  );

  return parts.join("\n");
}
