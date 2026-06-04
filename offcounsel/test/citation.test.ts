import { test } from "node:test";
import assert from "node:assert/strict";

import { inlineCitation, citationBlock } from "../src/prompts/citation.ts";
import type { DocumentChunk } from "../src/retrieval/types.ts";

function chunk(partial: Partial<DocumentChunk>): DocumentChunk {
  return {
    chunkId: "c",
    document: {
      fileId: "f",
      fileName: "Doc.pdf",
      folderPath: "Affidavits",
      documentType: ["affidavit"],
    },
    text: "text",
    locator: {},
    ...partial,
  };
}

test("affidavit/PDF citation uses p. and ¶", () => {
  const c = chunk({
    document: {
      fileId: "f",
      fileName: "Opposing Affidavit - Pramilla - 2025-07-12.pdf",
      folderPath: "Affidavits",
      documentType: ["affidavit"],
    },
    locator: { page: 8, paragraph: 17 },
  });
  assert.equal(
    inlineCitation(c),
    "`Opposing Affidavit - Pramilla - 2025-07-12.pdf`, p. 8, ¶ 17",
  );
});

test("spreadsheet citation uses Sheet and Row", () => {
  const c = chunk({
    document: {
      fileId: "f",
      fileName: "Financial Disclosure Tracker.xlsx",
      folderPath: "Financial Disclosures",
      documentType: ["financial-document"],
    },
    locator: { sheet: "Bank Records", row: 24 },
  });
  assert.equal(
    inlineCitation(c),
    "`Financial Disclosure Tracker.xlsx`, Sheet: `Bank Records`, Row 24",
  );
});

test("email citation uses Date when no page/paragraph", () => {
  const c = chunk({
    document: {
      fileId: "f",
      fileName: "Email from Pashan to Ibrahim - 2025-07-28.pdf",
      folderPath: "Attorney Correspondence",
      documentType: ["email"],
    },
    locator: { date: "2025-07-28" },
  });
  assert.equal(
    inlineCitation(c),
    "`Email from Pashan to Ibrahim - 2025-07-28.pdf`, Date: 2025-07-28",
  );
});

test("citationBlock includes source, folder, claim, and confidence", () => {
  const block = citationBlock(chunk({ locator: { page: 3, paragraph: 5 } }), {
    confidence: "high",
    quote: "Example claim.",
  });
  assert.match(block, /^Source: `Doc.pdf`, p\. 3, ¶ 5\./m);
  assert.match(block, /Folder: Affidavits/);
  assert.match(block, /Claim: "Example claim."/);
  assert.match(block, /Confidence: High\./);
});
