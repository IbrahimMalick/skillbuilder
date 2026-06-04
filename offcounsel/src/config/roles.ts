/**
 * User roles and their permissions (build spec §10).
 *
 * The role is passed into the system prompt so the agent tailors what it will
 * produce and how it frames it. The attorney role unlocks legal-strategy and
 * work-product outputs; the client role is limited to factual support.
 */

import type { MatterContext } from "./matter.ts";

export type Role = "client" | "attorney";

export interface RolePolicy {
  role: Role;
  label: string;
  can: string[];
  cannot: string[];
}

export function rolePolicies(m: MatterContext): Record<Role, RolePolicy> {
  return {
    client: {
      role: "client",
      label: `${m.clientName} (Client)`,
      can: [
        "Organize documents and ask for factual summaries.",
        "Ask for draft factual responses and evidence checklists.",
        "Ask what documents are missing.",
        "Generate attorney-facing summaries.",
      ],
      cannot: [
        "Treat the agent as final legal counsel.",
        "Rely on outputs without attorney review or file anything.",
      ],
    },
    attorney: {
      role: "attorney",
      label: `${m.attorneyName} (Attorney)`,
      can: [
        "Request legal research, brief outlines, case-law tables, and draft legal arguments.",
        "Approve/reject outputs, request corrections, and mark facts as verified.",
        "Mark documents privileged, important, or irrelevant.",
        "Export attorney work product.",
      ],
      cannot: [
        "Delegate final legal judgment to the agent — the attorney remains the decision-maker.",
      ],
    },
  };
}

/** Short instruction describing the active role for the system prompt. */
export function roleInstruction(role: Role, m: MatterContext): string {
  const p = rolePolicies(m)[role];
  return [
    `Active role: ${p.label}.`,
    `This user MAY: ${p.can.join(" ")}`,
    `This user MAY NOT: ${p.cannot.join(" ")}`,
    role === "client"
      ? `When the user is the client, keep outputs to factual support and route all legal strategy and final decisions to ${m.attorneyName}.`
      : `When the user is the attorney, you may include legal strategy and draft argument, always as draft work product for the attorney's final judgment.`,
  ].join(" ");
}
