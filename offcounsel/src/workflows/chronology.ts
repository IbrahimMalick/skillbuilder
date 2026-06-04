/** Workflow F — Chronology Builder (spec §11.F, /timeline). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER } from "./types.ts";

/** Filter facets the chronology must support. */
export const CHRONOLOGY_FILTERS: string[] = [
  "Financial disclosure",
  "Court orders",
  "Motions",
  "Property",
  "Communications",
  "Passport/travel",
  "Payments",
  "Allegations",
  "Attorney correspondence",
  "Opposing-party conduct",
];

export const chronologyWorkflow: Workflow = {
  id: "timeline",
  letter: "F",
  command: "/timeline",
  title: "Litigation Chronology",
  description: "Build a dated chronology from all available documents.",
  inputs: [
    { name: "filter", description: `Optional facet to filter by: ${CHRONOLOGY_FILTERS.join(", ")}.`, required: false },
  ],
  retrievalScope: "broad",
  defaultQuery:
    "all dated events: filings, orders, stipulations, appearances, payments, communications, disclosures, disputed facts",
  buildInstruction(input: WorkflowInput): string {
    const filter = input.filter ? String(input.filter) : undefined;
    const lines = [
      "TASK: Build a master litigation chronology as a table.",
      filter ? `Filter to the facet: ${filter}.` : `Tag each row with a facet from: ${CHRONOLOGY_FILTERS.join(", ")}.`,
      "Columns, in order: Date | Event | Source document (file + pinpoint, [S#]) | Page/¶ reference |",
      "Legal significance | Related issue | Confidence (high/medium/low) | Follow-up needed.",
      "Sort ascending by date. Do not invent missing dates — mark unknown dates as 'undated' and",
      "place them in a separate 'Undated / sequence-only' section.",
      WORKFLOW_FOOTER,
    ];
    return lines.join("\n");
  },
};
