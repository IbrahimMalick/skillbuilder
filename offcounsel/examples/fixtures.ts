/**
 * A tiny fixture corpus modeling the matter, used by the offline demo and tests.
 * These are MOCK documents — illustrative, not real evidence.
 */

import type { DocumentChunk } from "../src/retrieval/types.ts";

export const FIXTURE_CHUNKS: DocumentChunk[] = [
  {
    chunkId: "aff-pramilla-p8-17",
    document: {
      fileId: "drive-001",
      fileName: "Opposing Affidavit - Pramilla - 2025-07-12.pdf",
      folderPath: "Affidavits",
      documentType: ["affidavit", "opposing-party-claim"],
      dateCreated: "2025-07-12",
    },
    text:
      "17. Upon information and belief, the Defendant Ibrahim Sajid Malick has concealed " +
      "marital assets, including funds transferred out of the joint account, and has failed " +
      "to make full financial disclosure to this Court.",
    locator: { page: 8, paragraph: 17, date: "2025-07-12" },
  },
  {
    chunkId: "nws-ibrahim-row24",
    document: {
      fileId: "drive-002",
      fileName: "Financial Disclosure Tracker.xlsx",
      folderPath: "Financial Disclosures",
      documentType: ["financial-document", "client-factual-statement"],
      dateModified: "2025-06-30",
    },
    text:
      "Statement of Net Worth filed and served; joint account closing balance disclosed; " +
      "April 2018 onward shows declining income and documented household expenses.",
    locator: { sheet: "Disclosure Log", row: 24 },
  },
  {
    chunkId: "email-pashan-2025-07-28",
    document: {
      fileId: "drive-003",
      fileName: "Email from Pashan to Ibrahim - 2025-07-28.pdf",
      folderPath: "Attorney Correspondence",
      documentType: ["email", "attorney-correspondence"],
      dateCreated: "2025-07-28",
    },
    text:
      "Ibrahim — please provide the factual basis and supporting documents showing your " +
      "disclosures and the transfers from the joint account. I will handle the legal argument " +
      "in opposition to the cross-motion.",
    locator: { date: "2025-07-28" },
  },
  {
    chunkId: "order-2024-11-03",
    document: {
      fileId: "drive-004",
      fileName: "So-Ordered Stipulation - 2024-11-03.pdf",
      folderPath: "Court Orders",
      documentType: ["court-order", "exhibit"],
      dateCreated: "2024-11-03",
    },
    text:
      "It is hereby stipulated and so-ordered that each party shall exchange updated Statements " +
      "of Net Worth and supporting documentation within thirty (30) days.",
    locator: { page: 2, paragraph: 3, date: "2024-11-03" },
  },
  {
    chunkId: "bank-transfer-2018-04",
    document: {
      fileId: "drive-005",
      fileName: "Joint Account Statements 2018.pdf",
      folderPath: "Bank Records",
      documentType: ["financial-document", "exhibit"],
      dateCreated: "2018-05-01",
    },
    text:
      "April 2018 statement reflects transfers from the joint account used for documented " +
      "household and mortgage obligations during a period of reduced income.",
    locator: { page: 4, date: "2018-04-30" },
  },
];
