/* ==========================================================
   ARCHENOVA / GENESIS

   ORIGINAL CREATION SCHEMA

   Independent
   Portable
   Correctable
   Founder-controlled
========================================================== */

export const GENESIS_SCHEMA_VERSION = 1 as const;

export const GENESIS_DOMAINS = [
  {
    id: "spacetime",
    name: "Spacetime Systems",
  },
  {
    id: "intelligence",
    name: "Cybernetic Intelligence Infrastructure",
  },
  {
    id: "energy",
    name: "Energy Dynamics",
  },
  {
    id: "life",
    name: "BioSystems",
  },
  {
    id: "civilization",
    name: "Civilization Intelligence",
  },
  {
    id: "cross-domain",
    name: "Cross-domain Creation",
  },
] as const;

export type GenesisDomain =
  (typeof GENESIS_DOMAINS)[number]["id"];

export const GENESIS_CREATION_TYPES = [
  "Scientific Hypothesis",
  "Mathematical Model",
  "Technological Invention",
  "Engineering System",
  "Original Principle",
  "Civilizational Architecture",
] as const;

export type GenesisCreationType =
  (typeof GENESIS_CREATION_TYPES)[number];

export const GENESIS_STAGES = [
  "Conception",
  "Hypothesis",
  "Formulation",
  "Experimentation",
  "Validation",
  "Reproducibility",
  "Translation",
] as const;

export type GenesisStage =
  (typeof GENESIS_STAGES)[number];

export interface GenesisContent {
  problem: string;
  existingKnowledge: string;
  fundamentalPrinciple: string;
  originalCreation: string;
  mathematicalFormulation: string;
  alternativeHypotheses: string;
  falsificationConditions: string;
  experimentalDesign: string;
  expectedCapability: string;
  limitations: string;
  civilizationImplications: string;
}

export interface GenesisRecord {
  schemaVersion: typeof GENESIS_SCHEMA_VERSION;

  id: string;

  title: string;

  author: string;

  domain: GenesisDomain;

  creationType: GenesisCreationType;

  stage: GenesisStage;

  status: "draft" | "published" | "archived";

  createdAt: string;

  updatedAt: string;

  version: number;

  content: GenesisContent;

  observatoryReferences: string[];

  evidenceReferences: string[];
}

export interface GenesisPortableState {
  format: "archenova.genesis";
  schemaVersion: typeof GENESIS_SCHEMA_VERSION;
  exportedAt: string;
  records: GenesisRecord[];
}