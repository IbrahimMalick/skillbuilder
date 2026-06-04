/**
 * Matter context — the identities and posture Off Counsel operates within.
 *
 * Defaults reflect the Pashan Law engagement described in the build spec, but
 * every field is overridable so the agent can be reused on other matters without
 * editing prompt text.
 */

export interface MatterContext {
  /** Agent name presented to users. */
  agentName: string;
  /** Supervising attorney of record (the decision-maker). */
  attorneyName: string;
  /** Law firm / practice. */
  firmName: string;
  /** Client the firm represents. */
  clientName: string;
  /** Opposing party. */
  opposingPartyName: string;
  /** Court and jurisdiction. */
  court: string;
  /** Short matter caption used in output headers. */
  matterName: string;
}

export const DEFAULT_MATTER: MatterContext = {
  agentName: "Off Counsel",
  attorneyName: "Pashan",
  firmName: "Pashan Law",
  clientName: "Ibrahim Sajid Malick",
  opposingPartyName: "Pramilla Srivastava",
  court: "New York Supreme Court",
  matterName: "Malick v. Srivastava (matrimonial)",
};

/** Merge caller overrides over the defaults. */
export function resolveMatter(overrides: Partial<MatterContext> = {}): MatterContext {
  return { ...DEFAULT_MATTER, ...overrides };
}
