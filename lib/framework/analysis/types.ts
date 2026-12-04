/* ==========================================================
   ARCHENOVA / FRAMEWORK
   STAGE 03 — ANALYSIS DATA ARCHITECTURE
========================================================== */

export const ANALYSIS_SCHEMA_VERSION = 1 as const;

export const ANALYSIS_FORMAT =
  "archenova.framework.analysis" as const;

/* ==========================================================
   SI BASE DIMENSIONS

   L  : Length
   M  : Mass
   T  : Time
   I  : Electric current
   Θ  : Thermodynamic temperature
   N  : Amount of substance
   J  : Luminous intensity
========================================================== */

export type Dimension = readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number
];

export interface PhysicalUnit {
  symbol: string;
  factor: number;
  dimension: Dimension;
}

export interface PhysicalQuantity {
  value: number;
  dimension: Dimension;
}

/* ==========================================================
   ANALYSIS INPUT
========================================================== */

export interface AnalysisVariable {
  id: string;
  symbol: string;
  description: string;
  value: string;
  unit: string;
}

export interface ParameterSweep {
  variable: string;
  minimum: string;
  maximum: string;
  samples: number;
}

export interface AnalysisConstraint {
  minimum: string;
  maximum: string;
}

export interface AnalysisDefinition {
  schemaVersion: typeof ANALYSIS_SCHEMA_VERSION;

  id: string;
  projectId: string;
  modelId: string;

  title: string;
  expression: string;
  outputUnit: string;

  variables: AnalysisVariable[];

  sweep: ParameterSweep;
  constraint: AnalysisConstraint;

  assumptions: string;
  limitations: string;
}

/* ==========================================================
   ANALYSIS OUTPUT
========================================================== */

export interface AnalysisPoint {
  x: number;
  y: number | null;
}

export interface SensitivityResult {
  symbol: string;
  derivative: number | null;
  normalized: number | null;
  inputUnit: string;
}

export type ConstraintStatus =
  | "not-defined"
  | "satisfied"
  | "violated";

export interface AnalysisResult {
  value: number;
  valueSI: number;
  unit: string;
  dimension: Dimension;

  constraintStatus: ConstraintStatus;

  sensitivity: SensitivityResult[];

  sweep: AnalysisPoint[];

  sweepVariable: string;
  sweepUnit: string;

  evaluatedAt: string;
  warnings: string[];
}

/* ==========================================================
   PORTABLE ANALYSIS STATE
========================================================== */

export interface AnalysisPortableState {
  format: typeof ANALYSIS_FORMAT;
  schemaVersion: typeof ANALYSIS_SCHEMA_VERSION;

  exportedAt: string;

  definition: AnalysisDefinition;

  result: AnalysisResult | null;
}