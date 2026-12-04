/* ==========================================================
   ARCHENOVA / FRAMEWORK
   ENGINEERING DATA ARCHITECTURE
========================================================== */

export const ENGINEERING_SCHEMA_VERSION = 1 as const;

export const ENGINEERING_FORMAT =
  "archenova.framework.engineering" as const;

/* ==========================================================
   COMMON IDENTITY
========================================================== */

export interface EngineeringEntity {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

/* ==========================================================
   REQUIREMENTS ENGINEERING
========================================================== */

export interface EngineeringRequirement
  extends EngineeringEntity {
  rationale: string;
  targetValue: string;
  unit: string;
  operatingConditions: string;
  acceptanceCriteria: string;
  constraints: string;
}

/* ==========================================================
   MATHEMATICAL MODELING
========================================================== */

export interface EngineeringModel
  extends EngineeringEntity {
  requirementIds: string[];

  formulation: string;
  variables: string;
  assumptions: string;
  boundaryConditions: string;
  uncertainty: string;
  limitations: string;
  falsificationConditions: string;
  references: string;
}

/* ==========================================================
   SYSTEM ARCHITECTURE
========================================================== */

export interface EngineeringComponent
  extends EngineeringEntity {
  requirementIds: string[];
  modelIds: string[];
  dependencyIds: string[];

  function: string;
  inputs: string;
  outputs: string;
  interfaces: string;
  resources: string;
  operatingEnvelope: string;
  failureModes: string;
  safetyConstraints: string;
  recoveryStrategy: string;
}

/* ==========================================================
   VERIFICATION PLANNING
========================================================== */

export const VERIFICATION_METHODS = [
  "Test",
  "Analysis",
  "Inspection",
  "Demonstration",
  "Independent Replication",
] as const;

export type VerificationMethod =
  (typeof VERIFICATION_METHODS)[number];

export interface EngineeringVerification
  extends EngineeringEntity {
  requirementIds: string[];
  modelIds: string[];
  componentIds: string[];

  method: VerificationMethod;

  procedure: string;
  measurementVariables: string;
  controls: string;
  acceptanceCriteria: string;
  uncertainty: string;
  requiredEvidence: string;
  stopConditions: string;
  independentReview: string;
}

/* ==========================================================
   ENGINEERING PROJECT
========================================================== */

export interface EngineeringProject {
  schemaVersion: typeof ENGINEERING_SCHEMA_VERSION;

  id: string;
  title: string;
  author: string;
  objective: string;
  scope: string;
  governingConstraints: string;

  createdAt: string;
  updatedAt: string;
  version: number;

  requirements: EngineeringRequirement[];
  models: EngineeringModel[];
  components: EngineeringComponent[];
  verifications: EngineeringVerification[];
}

/* ==========================================================
   PORTABLE ENGINEERING STATE
========================================================== */

export interface EngineeringPortableState {
  format: typeof ENGINEERING_FORMAT;
  schemaVersion: typeof ENGINEERING_SCHEMA_VERSION;
  exportedAt: string;
  project: EngineeringProject;
}

/* ==========================================================
   WORKSPACE COLLECTIONS
========================================================== */

export type EngineeringCollection =
  | "requirements"
  | "models"
  | "components"
  | "verifications";

export type EngineeringRecord =
  | EngineeringRequirement
  | EngineeringModel
  | EngineeringComponent
  | EngineeringVerification;

/* ==========================================================
   TRACEABILITY
========================================================== */

export interface RequirementTrace {
  requirementId: string;
  title: string;
  modelCount: number;
  componentCount: number;
  verificationCount: number;

  specificationDocumented: boolean;
  designLinked: boolean;
  verificationLinked: boolean;
  traceabilityComplete: boolean;
}