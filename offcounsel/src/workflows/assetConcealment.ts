/** Workflow E — Asset Concealment Defense (spec §11.E, /asset-concealment-defense). */
import { type Workflow, type WorkflowInput, WORKFLOW_FOOTER, numberedOutput } from "./types.ts";

export const assetConcealmentWorkflow: Workflow = {
  id: "asset-concealment-defense",
  letter: "E",
  command: "/asset-concealment-defense",
  title: "Asset Concealment Defense",
  description: "Map all asset-concealment allegations against available evidence.",
  inputs: [],
  retrievalScope: "broad",
  defaultQuery:
    "asset concealment allegations, net worth statement, financial disclosure, bank records, hidden assets, stipulations",
  buildInstruction(_input: WorkflowInput): string {
    return [
      "TASK: Asset Concealment Defense.",
      "Be careful not to overstate. Use 'the available documents appear to show...' rather",
      "than unsupported conclusions. For EACH alleged hidden asset, produce a mapped block.",
      numberedOutput("Asset Concealment Defense", [
        "Asset concealment allegation map (overview of each allegation).",
        "Claimed hidden asset.",
        "Source of allegation (cited).",
        "Evidence for the allegation (cited).",
        "Evidence against the allegation (cited).",
        "Disclosure history (what was disclosed, when, cited).",
        "Missing proof.",
        "Credibility analysis (neutral).",
        "Burden-of-proof discussion (NY financial-misconduct standard; mark for verification).",
        "Case-law research (with reliability status).",
        "Draft rebuttal facts.",
        "Recommended exhibits.",
      ]),
      WORKFLOW_FOOTER,
    ].join("\n");
  },
};
