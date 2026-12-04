import {
  GENESIS_SCHEMA_VERSION,
  type GenesisContent,
  type GenesisRecord,
  type GenesisPortableState,
} from "./types";

/* ==========================================================
   ARCHENOVA / GENESIS

   ORIGINAL KNOWLEDGE REPOSITORY

   Only intentionally public records belong here.

   Private drafts must remain outside
   the public application source.
========================================================== */

export const GENESIS_RECORDS:
  readonly GenesisRecord[] = [];

/* ==========================================================
   EMPTY CREATION CONTENT
========================================================== */

export function createGenesisContent(): GenesisContent {
  return {
    problem: "",
    existingKnowledge: "",
    fundamentalPrinciple: "",
    originalCreation: "",
    mathematicalFormulation: "",
    alternativeHypotheses: "",
    falsificationConditions: "",
    experimentalDesign: "",
    expectedCapability: "",
    limitations: "",
    civilizationImplications: "",
  };
}

/* ==========================================================
   CREATE ORIGINAL RECORD
========================================================== */

export function createGenesisRecord(): GenesisRecord {
  const now = new Date().toISOString();

  return {
    schemaVersion: GENESIS_SCHEMA_VERSION,

    id: `AN-GEN-${globalThis.crypto.randomUUID()}`,

    title: "",

    author: "Founder, ArcheNova",

    domain: "cross-domain",

    creationType: "Scientific Hypothesis",

    stage: "Conception",

    status: "draft",

    createdAt: now,

    updatedAt: now,

    version: 1,

    content: createGenesisContent(),

    observatoryReferences: [],

    evidenceReferences: [],
  };
}

/* ==========================================================
   PUBLIC RECORDS
========================================================== */

export function getPublishedGenesisRecords():
  GenesisRecord[] {
  return GENESIS_RECORDS
    .filter((record) => record.status === "published")
    .slice()
    .sort(
      (a, b) =>
        Date.parse(b.updatedAt) -
        Date.parse(a.updatedAt),
    );
}

/* ==========================================================
   PORTABLE STATE
========================================================== */

export function createGenesisPortableState(
  records: GenesisRecord[],
): GenesisPortableState {
  return {
    format: "archenova.genesis",

    schemaVersion: GENESIS_SCHEMA_VERSION,

    exportedAt: new Date().toISOString(),

    records,
  };
}

/* ==========================================================
   CREATION COMPLETENESS

   This measures documentation coverage.

   It does NOT measure:
   - Scientific truth
   - Originality
   - Experimental validity
   - Technological feasibility
========================================================== */

export function getGenesisCompleteness(
  record: GenesisRecord,
): number {
  const fields = [
    record.title,
    ...Object.values(record.content),
  ];

  const completed = fields.filter(
    (value) => value.trim().length > 0,
  ).length;

  return Math.round(
    (completed / fields.length) * 100,
  );
}