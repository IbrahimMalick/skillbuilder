/**
 * New York matrimonial knowledge areas and case-specific working assumptions
 * (build spec §8, §9). These scope the agent's legal reasoning. The agent must
 * first confirm which issues actually appear in the file before relying on them.
 */

/** NY matrimonial-law areas the agent may research/reason about (spec §8). */
export const NY_KNOWLEDGE_AREAS: string[] = [
  "Equitable distribution",
  "Financial disclosure obligations and net worth statements",
  "Alleged asset concealment and the burden of proof for financial misconduct",
  "Maintenance and spousal support; counsel fees",
  "Enforcement of stipulations and contempt standards",
  "Fraud, misrepresentation, and credibility",
  "Interim orders; vacatur or modification of orders",
  "Motions to reargue or renew",
  "Sanctions / frivolous conduct (where applicable)",
  "Discovery compliance and adverse-inference issues",
  "Passport surrender / travel restrictions",
  "Judicial discretion in matrimonial cases",
  "Standards for affidavit credibility",
  "Due process and procedural fairness",
];

/** Primary legal-research sources the agent should prefer (spec §7). */
export const PREFERRED_LEGAL_SOURCES: string[] = [
  "New York Domestic Relations Law (DRL)",
  "New York CPLR and court rules",
  "Official New York court websites",
  "Google Scholar, CourtListener, Justia, FindLaw, Cornell Wex",
  "Westlaw / Lexis where the attorney has authorized access",
];

/**
 * Case themes to TREAT AS HYPOTHESES and verify from the documents (spec §9).
 * None of these are findings; the agent must confirm each against the record.
 */
export const WORKING_ASSUMPTIONS: string[] = [
  "Ibrahim has provided financial disclosure (verify scope and dates).",
  "Pramilla Srivastava alleges asset concealment; Ibrahim disputes this.",
  "There may be a history of prior stipulations, orders, and communications showing good faith.",
  "There may be evidence of family financial difficulty since around April 2018.",
  "There may be issues involving joint property burdens.",
  "There may be allegations of coercion, unfairness, or litigation pressure.",
  "Pashan asked Ibrahim for factual responses; Pashan handles final legal argument.",
  "Support Motion 15 and opposition to Pramilla's cross-motion IF those papers are present in the indexed documents.",
];
