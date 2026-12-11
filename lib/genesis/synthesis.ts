import "server-only";

import { evidenceHash } from "./signal";

import {
  loadGenesisDiscoveries,
  type DiscoveryCollection,
  type ModelFamily,
} from "./discovery";

import {
  createInventionCollection,
  type InventionCollection,
} from "./invention";

import {
  SPATIAL_CONFIG,
  createSpatialCollection,
  createSpatialCompositionLayout,
  composeSpatialObjects,
  validateSpatialIntegrity,
  getTransformedGeometry,
  calculateSpatialBounds,
  distanceBetween,
  type SpatialCollection,
  type SpatialObject,
  type SpatialSource,
  type SpatialTransform,
  type SpatialLayout,
  type SpatialVertex,
  type SpatialEdge,
  type Vector3,
} from "./spatial";

import {
  createSimulationCollection,
  verifySimulationSpatialRevision,
  type SimulationCollection,
  type SimulationExperiment,
} from "./simulation";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 05 — SCIENTIFIC SYNTHESIS

   Signal
     ↓
   Scientific Discovery
     ↓
   Scientific Invention
     ↓
   Scientific Construction
     ↓
   Scientific Simulation
     ↓
   Scientific Synthesis
     ↓
   Founder Selection
     ↓
   Persistent Scientific Architecture

   Composition is not physical integration.
   Compatibility is not feasibility.
   A generated hypothesis is not a discovery.
   Founder selection is not scientific validation.
========================================================== */

/* ==========================================================
   CONFIGURATION
========================================================== */

export const SYNTHESIS_CONFIG = {
  schemaVersion: 1,

  engineVersion: "1.0.0",

  maximumSystems: 24,

  maximumAutomaticCandidates: 96,

  maximumCandidateObjects: 120,

  maximumComponents: 12,

  maximumPorts: 144,

  maximumInterfaces: 96,

  maximumHypotheses: 24,

  maximumTitleLength: 300,

  maximumDescriptionLength: 4000,

  maximumIdentifierLength: 256,

  maximumSnapshotBytes:
    64 * 1024 * 1024,

  defaultLayout:
    "linear" as const,

  defaultSpacing: 3.5,

  epsilon: 1e-9,
} as const;

/* ==========================================================
   SYNTHESIS CLASSIFICATION
========================================================== */

export type SynthesisKind =
  | "structural-composition"
  | "functional-integration"
  | "cross-domain-system"
  | "measurement-architecture"
  | "founder-designed";

export type SynthesisOrigin =
  | "genesis-generated"
  | "founder-configured";

export type SynthesisStatus =
  | "exploratory"
  | "structurally-defined"
  | "functionally-defined"
  | "verification-required";

export type SynthesisInterfaceKind =
  | "energy"
  | "thermal"
  | "material"
  | "mechanical"
  | "electrical"
  | "information"
  | "control"
  | "field"
  | "reference";

export type SynthesisPortDirection =
  | "input"
  | "output";

export type SynthesisCompatibilityStatus =
  | "dimension-compatible"
  | "dimension-incompatible"
  | "semantic-review-required"
  | "direction-incompatible"
  | "interface-incompatible"
  | "unresolved";

export type SynthesisQuantity =
  | "power"
  | "energy"
  | "heat-flow"
  | "temperature"
  | "mass-flow"
  | "concentration"
  | "force"
  | "displacement"
  | "velocity"
  | "voltage"
  | "current"
  | "frequency"
  | "signal"
  | "reference"
  | "unknown";

/* ==========================================================
   SOURCE REVISION
========================================================== */

export interface SynthesisRevision {
  signalFingerprint: string;

  signalUpdatedAt: string | null;

  discoveryFingerprint: string;

  inventionFingerprint: string;

  spatialFingerprint: string;

  simulationFingerprint: string;
}

/* ==========================================================
   SOURCE REFERENCES
========================================================== */

export interface SynthesisSource {
  id: string;

  fingerprint: string;

  title: string;

  kind:
    | "discovery"
    | "invention"
    | "spatial-object";

  signalIds: string[];

  urls: string[];
}

/* ==========================================================
   DIMENSIONAL REPRESENTATION

   Dimension order:

   [Mass, Length, Time,
    Electric Current, Temperature,
    Amount of Substance]

   SI base dimensions.

   Matching dimensions do not imply
   matching physical semantics.
========================================================== */

export type SynthesisDimension = [
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface SynthesisUnit {
  symbol: string;

  dimension: SynthesisDimension;

  scale: number;

  offset: number;

  quantity: SynthesisQuantity;
}

/* ==========================================================
   UNIT REGISTRY

   SI conversion:

   SI = value × scale + offset

   Only explicitly supported units
   are eligible for conversion.
========================================================== */

const UNIT_REGISTRY:
  Readonly<Record<string, SynthesisUnit>> = {

  W: {
    symbol: "W",
    dimension: [1, 2, -3, 0, 0, 0],
    scale: 1,
    offset: 0,
    quantity: "power",
  },

  kW: {
    symbol: "kW",
    dimension: [1, 2, -3, 0, 0, 0],
    scale: 1000,
    offset: 0,
    quantity: "power",
  },

  MW: {
    symbol: "MW",
    dimension: [1, 2, -3, 0, 0, 0],
    scale: 1000000,
    offset: 0,
    quantity: "power",
  },

  J: {
    symbol: "J",
    dimension: [1, 2, -2, 0, 0, 0],
    scale: 1,
    offset: 0,
    quantity: "energy",
  },

  kJ: {
    symbol: "kJ",
    dimension: [1, 2, -2, 0, 0, 0],
    scale: 1000,
    offset: 0,
    quantity: "energy",
  },

  K: {
    symbol: "K",
    dimension: [0, 0, 0, 0, 1, 0],
    scale: 1,
    offset: 0,
    quantity: "temperature",
  },

  "°C": {
    symbol: "°C",
    dimension: [0, 0, 0, 0, 1, 0],
    scale: 1,
    offset: 273.15,
    quantity: "temperature",
  },

  "kg/s": {
    symbol: "kg/s",
    dimension: [1, 0, -1, 0, 0, 0],
    scale: 1,
    offset: 0,
    quantity: "mass-flow",
  },

  "g/s": {
    symbol: "g/s",
    dimension: [1, 0, -1, 0, 0, 0],
    scale: 0.001,
    offset: 0,
    quantity: "mass-flow",
  },

  "mol/m³": {
    symbol: "mol/m³",
    dimension: [0, -3, 0, 0, 0, 1],
    scale: 1,
    offset: 0,
    quantity: "concentration",
  },

  N: {
    symbol: "N",
    dimension: [1, 1, -2, 0, 0, 0],
    scale: 1,
    offset: 0,
    quantity: "force",
  },

  kN: {
    symbol: "kN",
    dimension: [1, 1, -2, 0, 0, 0],
    scale: 1000,
    offset: 0,
    quantity: "force",
  },

  m: {
    symbol: "m",
    dimension: [0, 1, 0, 0, 0, 0],
    scale: 1,
    offset: 0,
    quantity: "displacement",
  },

  mm: {
    symbol: "mm",
    dimension: [0, 1, 0, 0, 0, 0],
    scale: 0.001,
    offset: 0,
    quantity: "displacement",
  },

  "m/s": {
    symbol: "m/s",
    dimension: [0, 1, -1, 0, 0, 0],
    scale: 1,
    offset: 0,
    quantity: "velocity",
  },

  V: {
    symbol: "V",
    dimension: [1, 2, -3, -1, 0, 0],
    scale: 1,
    offset: 0,
    quantity: "voltage",
  },

  mV: {
    symbol: "mV",
    dimension: [1, 2, -3, -1, 0, 0],
    scale: 0.001,
    offset: 0,
    quantity: "voltage",
  },

  A: {
    symbol: "A",
    dimension: [0, 0, 0, 1, 0, 0],
    scale: 1,
    offset: 0,
    quantity: "current",
  },

  mA: {
    symbol: "mA",
    dimension: [0, 0, 0, 1, 0, 0],
    scale: 0.001,
    offset: 0,
    quantity: "current",
  },

  Hz: {
    symbol: "Hz",
    dimension: [0, 0, -1, 0, 0, 0],
    scale: 1,
    offset: 0,
    quantity: "frequency",
  },

  kHz: {
    symbol: "kHz",
    dimension: [0, 0, -1, 0, 0, 0],
    scale: 1000,
    offset: 0,
    quantity: "frequency",
  },

  "1": {
    symbol: "1",
    dimension: [0, 0, 0, 0, 0, 0],
    scale: 1,
    offset: 0,
    quantity: "signal",
  },
};

/* ==========================================================
   FUNCTIONAL PORT
========================================================== */

export interface SynthesisPort {
  id: string;

  componentId: string;

  name: string;

  direction: SynthesisPortDirection;

  kind: SynthesisInterfaceKind;

  quantity: SynthesisQuantity;

  unit: string;

  nominalValue: number | null;

  minimum: number | null;

  maximum: number | null;

  sourceVariableId: string | null;

  description: string;

  origin:
    | "reference-template"
    | "founder-defined";

  requiredConditions: string[];

  physicallyValidated: false;
}

/* ==========================================================
   SYSTEM COMPONENT
========================================================== */

export interface SynthesisComponent {
  id: string;

  title: string;

  description: string;

  spatialObjectId: string;

  spatialFingerprint: string;

  modelFamilies: ModelFamily[];

  sources: SynthesisSource[];

  transform: SpatialTransform;

  ports: SynthesisPort[];

  simulationExperiments:
    SimulationExperiment[];

  sourceObject: SpatialObject;

  physicallyValidated: false;
}

/* ==========================================================
   COMPATIBILITY
========================================================== */

export interface SynthesisCompatibility {
  status: SynthesisCompatibilityStatus;

  sameDimension: boolean | null;

  sameQuantity: boolean;

  sameInterfaceKind: boolean;

  directionCompatible: boolean;

  conversionAvailable: boolean;

  conversion: {
    scale: number;

    offset: number;
  } | null;

  convertedNominalValue:
    number | null;

  nominalWithinTargetRange:
    boolean | null;

  requiredConditions: string[];

  physicallyCompatible: false;

  validated: false;
}

/* ==========================================================
   SYSTEM INTERFACE
========================================================== */

export interface SynthesisInterface {
  id: string;

  name: string;

  sourceComponentId: string;

  targetComponentId: string;

  sourcePortId: string;

  targetPortId: string;

  kind: SynthesisInterfaceKind;

  description: string;

  compatibility: SynthesisCompatibility;

  requiredConditions: string[];

  origin:
    | "genesis-proposal"
    | "founder-defined";

  enabled: boolean;

  physicallyConnected: false;

  validated: false;
}

/* ==========================================================
   FUNCTIONAL HYPOTHESIS
========================================================== */

export interface SynthesisHypothesis {
  id: string;

  title: string;

  statement: string;

  mechanism: string;

  expectedCapability: string;

  independentVariables: string[];

  dependentVariables: string[];

  controlledVariables: string[];

  nullHypothesis: string;

  falsificationCondition: string;

  baseline: string;

  measurementRequirements: string[];

  componentIds: string[];

  interfaceIds: string[];

  signalIds: string[];

  tested: false;

  validated: false;
}

/* ==========================================================
   VERIFICATION ARCHITECTURE
========================================================== */

export type SynthesisVerificationKind =
  | "source-verification"
  | "dimensional-analysis"
  | "interface-definition"
  | "physical-model"
  | "conservation-analysis"
  | "numerical-verification"
  | "baseline-comparison"
  | "experimental-validation"
  | "safety-analysis"
  | "founder-review";

export interface SynthesisVerificationStep {
  id: string;

  order: number;

  kind: SynthesisVerificationKind;

  title: string;

  action: string;

  acceptanceCondition: string;

  failureCondition: string;

  completed: false;
}

/* ==========================================================
   TOPOLOGY ANALYSIS
========================================================== */

export interface SynthesisTopology {
  componentCount: number;

  interfaceCount: number;

  enabledInterfaceCount: number;

  admissibleInterfaceCount: number;

  connectedComponentCount: number;

  isolatedComponentIds: string[];

  inputComponentIds: string[];

  outputComponentIds: string[];

  connectedGroups: string[][];

  circularDependencyGroups: string[][];

  hasFunctionalPath: boolean;

  fullyConnected: boolean;

  physicalConnectivityVerified: false;
}

/* ==========================================================
   VISUAL OVERLAP

   Axis-aligned bounding-box analysis.

   AABB overlap is not a collision test.
========================================================== */

export interface SynthesisOverlap {
  firstComponentId: string;

  secondComponentId: string;

  overlappingBounds: boolean;

  overlapSize: Vector3;

  collisionVerified: false;
}

/* ==========================================================
   ASSESSMENT
========================================================== */

export interface SynthesisAssessment {
  sourceTraceability: number;

  structuralConnectivity: number;

  dimensionalCompatibility: number;

  simulationCoverage: number;

  crossDomainDiversity: number;

  explorationPriority: number;

  unresolvedInterfaces: number;

  incompatibleInterfaces: number;

  visualOverlapCount: number;

  blockers: string[];

  noveltyVerified: false;

  feasibilityVerified: false;

  safetyVerified: false;

  publicValueVerified: false;
}

/* ==========================================================
   FOUNDER CONTROL

   A decision record is not authentication.

   The authorized application layer and
   source-controlled archive determine
   whether a decision is authoritative.
========================================================== */

export type FounderSynthesisDecision =
  | "unreviewed"
  | "selected-for-investigation"
  | "revision-requested"
  | "rejected"
  | "selected-for-archive";

export interface SynthesisFounderControl {
  decision: FounderSynthesisDecision;

  rationale: string;

  decidedAt: string | null;

  decisionAuthority: "founder";

  automaticApproval: false;

  automaticPublication: false;

  automaticDeployment: false;
}

/* ==========================================================
   SCIENTIFIC SYNTHESIS
========================================================== */

export interface ScientificSynthesis {
  schemaVersion: 1;

  engineVersion: string;

  id: string;

  fingerprint: string;

  title: string;

  kind: SynthesisKind;

  origin: SynthesisOrigin;

  status: SynthesisStatus;

  objective: string;

  revision: SynthesisRevision;

  sources: SynthesisSource[];

  signalIds: string[];

  modelFamilies: ModelFamily[];

  components: SynthesisComponent[];

  interfaces: SynthesisInterface[];

  spatialObject: SpatialObject;

  topology: SynthesisTopology;

  overlaps: SynthesisOverlap[];

  hypotheses: SynthesisHypothesis[];

  verificationPlan:
    SynthesisVerificationStep[];

  assessment: SynthesisAssessment;

  assumptions: string[];

  limitations: string[];

  unresolvedQuestions: string[];

  simulation: {
    referenceExperiments:
      SimulationExperiment[];

    referenceExperimentCount: number;

    integratedModelAvailable: false;

    coupledSimulationExecutable: false;

    integratedResultAvailable: false;

    sourceCalibrated: false;
  };

  founder: SynthesisFounderControl;

  capabilities: {
    render: boolean;

    transform: boolean;

    reconfigure: boolean;

    inspect: boolean;

    simulateReferenceModels: boolean;

    simulateIntegratedSystem: false;

    archive: boolean;

    deploy: false;
  };

  scientificallyValidated: false;

  engineeringValidated: false;

  deploymentAuthorized: false;
}

/* ==========================================================
   COLLECTION
========================================================== */

export interface SynthesisCollection {
  schemaVersion: 1;

  engineVersion: string;

  fingerprint: string;

  signalFingerprint: string;

  signalUpdatedAt: string | null;

  discoveryFingerprint: string;

  inventionFingerprint: string;

  spatialFingerprint: string;

  simulationFingerprint: string;

  systems: ScientificSynthesis[];

  statistics: {
    candidateObjects: number;

    evaluatedCandidates: number;

    systems: number;

    components: number;

    interfaces: number;

    hypotheses: number;

    referenceExperiments: number;

    rejectedCandidates: number;

    crossDomainSystems: number;
  };

  warnings: string[];

  error: string | null;
}

/* ==========================================================
   CONFIGURATION INPUTS
========================================================== */

export interface SynthesisComponentInput {
  instanceId: string;

  object: SpatialObject;

  transform?: SpatialTransform;

  ports?: SynthesisPortInput[];
}

export interface SynthesisPortInput {
  id?: string;

  name: string;

  direction: SynthesisPortDirection;

  kind: SynthesisInterfaceKind;

  quantity: SynthesisQuantity;

  unit: string;

  nominalValue?: number | null;

  minimum?: number | null;

  maximum?: number | null;

  sourceVariableId?: string | null;

  description?: string;

  requiredConditions?: string[];
}

export interface SynthesisInterfaceInput {
  sourceComponentId: string;

  targetComponentId: string;

  sourcePortId: string;

  targetPortId: string;

  name?: string;

  description?: string;

  requiredConditions?: string[];

  enabled?: boolean;

  origin?:
    | "genesis-proposal"
    | "founder-defined";
}

export interface SynthesisOptions {
  title: string;

  objective: string;

  kind?: SynthesisKind;

  origin?: SynthesisOrigin;

  components: SynthesisComponentInput[];

  interfaces?: SynthesisInterfaceInput[];

  automaticInterfaces?: boolean;

  layout?: SpatialLayout;

  spacing?: number;
}

/* ==========================================================
   COMMON UTILITIES
========================================================== */

function stableId(
  ...parts: string[]
): string {
  return evidenceHash(
    JSON.stringify(parts),
  ).slice(0, 24);
}

function unique<T>(
  values: readonly T[],
): T[] {
  return Array.from(
    new Set(values),
  );
}

function clone<T>(
  value: T,
): T {
  return JSON.parse(
    JSON.stringify(value),
  ) as T;
}

function clamp(
  value: number,

  minimum: number,

  maximum: number,
): number {
  return Math.max(
    minimum,

    Math.min(
      maximum,
      value,
    ),
  );
}

function ratio(
  numerator: number,

  denominator: number,
): number {
  if (denominator <= 0) {
    return 0;
  }

  return clamp(
    numerator / denominator,

    0,

    1,
  );
}

function text(
  value: string,

  maximum: number  =
    SYNTHESIS_CONFIG.maximumDescriptionLength,
): string {
  return value.trim().slice(
    0,
    maximum,
  );
}

function assertIdentifier(
  value: string,
): void {
  if (
    typeof value !== "string" ||

    !value.trim() ||

    value.length >
      SYNTHESIS_CONFIG.maximumIdentifierLength
  ) {
    throw new Error(
      "Invalid synthesis identifier.",
    );
  }
}

function finiteOrNull(
  value: number | null | undefined,
): number | null {
  if (
    value === null ||

    value === undefined
  ) {
    return null;
  }

  if (!Number.isFinite(value)) {
    throw new Error(
      "Non-finite physical reference value.",
    );
  }

  return value;
}

function sameDimensions(
  first: SynthesisDimension,

  second: SynthesisDimension,
): boolean {
  return first.every(
    (value, index) =>
      value === second[index],
  );
}

function sourceKey(
  source: SynthesisSource,
): string {
  return JSON.stringify([
    source.kind,

    source.id,

    source.fingerprint,
  ]);
}

function uniqueSources(
  sources: SynthesisSource[],
): SynthesisSource[] {
  const result =
    new Map<string, SynthesisSource>();

  for (const source of sources) {
    result.set(
      sourceKey(source),

      clone(source),
    );
  }

  return Array.from(
    result.values(),
  );
}

function convertSource(
  source: SpatialSource,
): SynthesisSource {
  return {
    id: source.id,

    fingerprint:
      source.fingerprint,

    title:
      source.title,

    kind:
      source.kind,

    signalIds:
      [...source.signalIds],

    urls:
      [...source.urls],
  };
}

/* ==========================================================
   REVISION INTEGRITY
========================================================== */

export function verifySynthesisRevision(
  spatial: SpatialCollection,

  simulations: SimulationCollection,
): boolean {
  return (
    spatial.fingerprint ===
      simulations.spatialFingerprint &&

    spatial.signalFingerprint ===
      simulations.signalFingerprint
  );
}

function createRevision(
  spatial: SpatialCollection,

  simulations: SimulationCollection,
): SynthesisRevision {
  if (
    !verifySynthesisRevision(
      spatial,
      simulations,
    )
  ) {
    throw new Error(
      "Spatial and Simulation collections do not share the same source revision.",
    );
  }

  return {
    signalFingerprint:
      spatial.signalFingerprint,

    signalUpdatedAt:
      spatial.signalUpdatedAt,

    discoveryFingerprint:
      spatial.discoveryFingerprint,

    inventionFingerprint:
      spatial.inventionFingerprint,

    spatialFingerprint:
      spatial.fingerprint,

    simulationFingerprint:
      simulations.fingerprint,
  };
}

/* ==========================================================
   UNIT ACCESS
========================================================== */

export function getSynthesisUnit(
  unit: string,
): SynthesisUnit | null {
  const symbol =
    unit.trim();

  if (
    !Object.prototype.hasOwnProperty.call(
      UNIT_REGISTRY,

      symbol,
    )
  ) {
    return null;
  }

  return clone(
    UNIT_REGISTRY[symbol],
  );
}

function unitSupportsQuantity(
  unit: SynthesisUnit,

  quantity: SynthesisQuantity,
): boolean {
  if (
    quantity === "heat-flow" &&

    unit.quantity === "power"
  ) {
    return true;
  }

  return unit.quantity === quantity;
}

export function convertSynthesisUnit(
  value: number,

  fromUnit: string,

  toUnit: string,

  quantity: SynthesisQuantity,
): number | null {
  if (!Number.isFinite(value)) {
    return null;
  }

  const source =
    getSynthesisUnit(fromUnit);

  const target =
    getSynthesisUnit(toUnit);

  if (
    !source ||

    !target ||

    !sameDimensions(
      source.dimension,

      target.dimension,
    ) ||

    !unitSupportsQuantity(
      source,

      quantity,
    ) ||

    !unitSupportsQuantity(
      target,

      quantity,
    )
  ) {
    return null;
  }

  const si =
    value * source.scale +
    source.offset;

  const converted =
    (
      si - target.offset
    ) / target.scale;

  return Number.isFinite(converted)
    ? converted
    : null;
}

/* ==========================================================
   PORT CREATION
========================================================== */

export function createSynthesisPort(
  componentId: string,

  input: SynthesisPortInput,

  index = 0,

  origin: SynthesisPort["origin"] =
    "founder-defined",
): SynthesisPort {
  assertIdentifier(componentId);

  const id =
    input.id ||

    stableId(
      "genesis-synthesis-port",

      componentId,

      input.name,

      input.direction,

      String(index),
    );

  assertIdentifier(id);

  const nominalValue =
    finiteOrNull(
      input.nominalValue,
    );

  const minimum =
    finiteOrNull(
      input.minimum,
    );

  const maximum =
    finiteOrNull(
      input.maximum,
    );

  if (
    minimum !== null &&

    maximum !== null &&

    minimum > maximum
  ) {
    throw new Error(
      "Invalid synthesis port range.",
    );
  }

  if (
    nominalValue !== null &&

    (
      (
        minimum !== null &&

        nominalValue < minimum
      ) ||

      (
        maximum !== null &&

        nominalValue > maximum
      )
    )
  ) {
    throw new Error(
      "Nominal value is outside the port range.",
    );
  }

  const name =
    text(
      input.name,

      200,
    );

  if (!name) {
    throw new Error(
      "A synthesis port requires a name.",
    );
  }

  return {
    id,

    componentId,

    name,

    direction:
      input.direction,

    kind:
      input.kind,

    quantity:
      input.quantity,

    unit:
      input.unit.trim(),

    nominalValue,

    minimum,

    maximum,

    sourceVariableId:
      input.sourceVariableId ?? null,

    description:
      text(
        input.description || "",
      ),

    origin,

    requiredConditions:
      unique(
        input.requiredConditions || [],
      ),

    physicallyValidated:
      false,
  };
}

/* ==========================================================
   REFERENCE PORT TEMPLATES

   These are proposed integration ports.

   They are not measured or verified
   interfaces extracted from the source.
========================================================== */

function referencePort(
  name: string,

  direction: SynthesisPortDirection,

  kind: SynthesisInterfaceKind,

  quantity: SynthesisQuantity,

  unit: string,

  conditions: string[],
): SynthesisPortInput {
  return {
    name,

    direction,

    kind,

    quantity,

    unit,

    nominalValue: null,

    minimum: null,

    maximum: null,

    sourceVariableId: null,

    description:
      "Proposed reference integration port requiring a physical interface definition.",

    requiredConditions:
      conditions,
  };
}

function getReferencePortInputs(
  family: ModelFamily,
): SynthesisPortInput[] {
  switch (family) {
    case "aerodynamic-reference":
      return [
        referencePort(
          "Incident Flow Velocity",

          "input",

          "mechanical",

          "velocity",

          "m/s",

          [
            "Define fluid properties and flow conditions.",
            "Establish the applicable aerodynamic regime.",
          ],
        ),

        referencePort(
          "Aerodynamic Force",

          "output",

          "mechanical",

          "force",

          "N",

          [
            "Define force direction and reference area.",
            "Determine the applicable aerodynamic force model.",
            "Establish the physical load transfer path.",
          ],
        ),
      ];

    case "damped-oscillator":
      return [
        referencePort(
          "Applied Mechanical Force",

          "input",

          "mechanical",

          "force",

          "N",

          [
            "Define the force application point.",
            "Establish the mechanical degree of freedom.",
            "Define the forced-response governing equation.",
          ],
        ),

        referencePort(
          "Mechanical Displacement",

          "output",

          "mechanical",

          "displacement",

          "m",

          [
            "Define the displacement coordinate.",
            "Establish allowable displacement limits.",
          ],
        ),

        referencePort(
          "Mechanical Velocity",

          "output",

          "mechanical",

          "velocity",

          "m/s",

          [
            "Define the velocity coordinate.",
          ],
        ),
      ];

    case "thermal-diffusion":
      return [
        referencePort(
          "Thermal Input",

          "input",

          "thermal",

          "heat-flow",

          "W",

          [
            "Define thermal contact and heat-flux boundary conditions.",
            "Establish thermal conductivity and heat capacity.",
            "Extend the diffusion model to the specified heat source.",
          ],
        ),

        referencePort(
          "Temperature Response",

          "output",

          "thermal",

          "temperature",

          "K",

          [
            "Define measurement position and time.",
            "Establish the absolute temperature reference.",
          ],
        ),
      ];

    case "mass-diffusion":
      return [
        referencePort(
          "Material Input",

          "input",

          "material",

          "mass-flow",

          "kg/s",

          [
            "Define the transported species.",
            "Establish mass-flux boundary conditions.",
            "Determine the applicable transport law.",
          ],
        ),

        referencePort(
          "Concentration Response",

          "output",

          "material",

          "concentration",

          "mol/m³",

          [
            "Define the chemical species.",
            "Establish concentration measurement conditions.",
          ],
        ),
      ];

    case "rc-circuit":
      return [
        referencePort(
          "Electrical Excitation",

          "input",

          "electrical",

          "voltage",

          "V",

          [
            "Define electrical reference potential.",
            "Establish source impedance and load conditions.",
          ],
        ),

        referencePort(
          "Electrical Response",

          "output",

          "electrical",

          "voltage",

          "V",

          [
            "Define the measured circuit node.",
            "Establish load impedance.",
          ],
        ),

        referencePort(
          "Circuit Current",

          "output",

          "electrical",

          "current",

          "A",

          [
            "Define the electrical current path.",
          ],
        ),
      ];

    case "harmonic-wave":
      return [
        referencePort(
          "Excitation Frequency",

          "input",

          "field",

          "frequency",

          "Hz",

          [
            "Identify the physical wave type and excitation mechanism.",
          ],
        ),

        referencePort(
          "Wave Frequency",

          "output",

          "field",

          "frequency",

          "Hz",

          [
            "Define the physical medium and dispersion relation.",
          ],
        ),
      ];

    case "energy-balance":
      return [
        referencePort(
          "Energy Input Rate",

          "input",

          "energy",

          "power",

          "W",

          [
            "Define the system boundary.",
            "Identify the energy carrier.",
          ],
        ),

        referencePort(
          "Useful Energy Output Rate",

          "output",

          "energy",

          "power",

          "W",

          [
            "Define the useful energy carrier.",
            "Establish the conversion mechanism.",
          ],
        ),

        referencePort(
          "Candidate Thermal Loss",

          "output",

          "thermal",

          "heat-flow",

          "W",

          [
            "Verify that the relevant energy loss is thermal.",
            "Determine the fraction transferred through the thermal interface.",
            "Close the energy balance.",
          ],
        ),
      ];

    case "biological-reference":
      return [
        referencePort(
          "Candidate Material Transport",

          "input",

          "material",

          "mass-flow",

          "kg/s",

          [
            "Identify the biological compartment and material species.",
            "Establish biological transport and safety constraints.",
          ],
        ),

        referencePort(
          "Candidate Material Release",

          "output",

          "material",

          "mass-flow",

          "kg/s",

          [
            "Verify the biological release mechanism.",
            "Establish the material identity and applicable transport rate.",
          ],
        ),
      ];

    case "network-reference":
      return [
        referencePort(
          "Information Input",

          "input",

          "information",

          "signal",

          "1",

          [
            "Define the signal encoding and protocol.",
            "Define latency and capacity requirements.",
          ],
        ),

        referencePort(
          "Information Output",

          "output",

          "information",

          "signal",

          "1",

          [
            "Define the signal encoding and protocol.",
            "Establish information integrity requirements.",
          ],
        ),
      ];

    default:
      return [];
  }
}

export function createReferenceSynthesisPorts(
  componentId: string,

  object: SpatialObject,
): SynthesisPort[] {
  const inputs =
    object.modelFamilies.flatMap(
      getReferencePortInputs,
    );

  const seen =
    new Set<string>();

  const selected =
    inputs.filter(
      (input) => {
        const key =
          JSON.stringify([
            input.name,

            input.direction,

            input.kind,

            input.quantity,

            input.unit,
          ]);

        if (seen.has(key)) {
          return false;
        }

        seen.add(key);

        return true;
      },
    );

  return selected.map(
    (input, index) =>
      createSynthesisPort(
        componentId,

        input,

        index,

        "reference-template",
      ),
  );
}

/* ==========================================================
   PORT COMPATIBILITY

   A compatible result establishes only
   a limited dimensional and semantic
   relationship between declared ports.
========================================================== */

export function analyzeSynthesisCompatibility(
  source: SynthesisPort,

  target: SynthesisPort,
): SynthesisCompatibility {
  const sourceUnit =
    getSynthesisUnit(
      source.unit,
    );

  const targetUnit =
    getSynthesisUnit(
      target.unit,
    );

  const directionCompatible =
    source.direction === "output" &&

    target.direction === "input";

  const sameQuantity =
    source.quantity ===
      target.quantity &&

    source.quantity !== "unknown" &&

    source.quantity !== "reference";

  const sameInterfaceKind =
    source.kind === target.kind;

  const sameDimension =
    sourceUnit && targetUnit

      ? sameDimensions(
          sourceUnit.dimension,

          targetUnit.dimension,
        )

      : null;

  const unitSemanticsCompatible =
    Boolean(
      sourceUnit &&

      targetUnit &&

      unitSupportsQuantity(
        sourceUnit,

        source.quantity,
      ) &&

      unitSupportsQuantity(
        targetUnit,

        target.quantity,
      ),
    );

  let status:
    SynthesisCompatibilityStatus;

  if (!directionCompatible) {
    status =
      "direction-incompatible";
  } else if (!sameInterfaceKind) {
    status =
      "interface-incompatible";
  } else if (sameDimension === false) {
    status =
      "dimension-incompatible";
  } else if (
    !sourceUnit ||

    !targetUnit
  ) {
    status =
      "unresolved";
  } else if (
    !sameQuantity ||

    !unitSemanticsCompatible
  ) {
    status =
      "semantic-review-required";
  } else {
    status =
      "dimension-compatible";
  }

  const conversionAvailable =
    status === "dimension-compatible" &&

    sourceUnit !== null &&

    targetUnit !== null;

  const conversion =
    conversionAvailable &&
    sourceUnit &&
    targetUnit

      ? {
          scale:
            sourceUnit.scale /
            targetUnit.scale,

          offset:
            (
              sourceUnit.offset -
              targetUnit.offset
            ) /
            targetUnit.scale,
        }

      : null;

  const convertedNominalValue =
    source.nominalValue !== null &&
    conversionAvailable

      ? convertSynthesisUnit(
          source.nominalValue,

          source.unit,

          target.unit,

          source.quantity,
        )

      : null;

  const nominalWithinTargetRange =
    convertedNominalValue === null ||

    (
      target.minimum === null &&

      target.maximum === null
    )

      ? null

      : (
          (
            target.minimum === null ||

            convertedNominalValue >=
              target.minimum
          ) &&

          (
            target.maximum === null ||

            convertedNominalValue <=
              target.maximum
          )
        );

  return {
    status,

    sameDimension,

    sameQuantity,

    sameInterfaceKind,

    directionCompatible,

    conversionAvailable,

    conversion,

    convertedNominalValue,

    nominalWithinTargetRange,

    requiredConditions: unique([
      ...source.requiredConditions,

      ...target.requiredConditions,

      "Verify physical interface geometry and boundary conditions.",

      "Establish operating ranges and applicable conservation laws.",

      "Verify that the source and target quantities describe the same physical interaction.",

      "Determine whether an intermediate transducer or conversion mechanism is required.",
    ]),

    physicallyCompatible: false,

    validated: false,
  };
}

/* ==========================================================
   COMPONENT CONSTRUCTION
========================================================== */

function createComponent(
  input: SynthesisComponentInput,

  transform: SpatialTransform,

  simulations: SimulationCollection,
): SynthesisComponent {
  assertIdentifier(
    input.instanceId,
  );

  const integrity =
    validateSpatialIntegrity(
      input.object,
    );

  if (!integrity.valid) {
    throw new Error(
      `Invalid source object: ${input.object.id}`,
    );
  }

  if (
    !input.object.capabilities.synthesize ||

    input.object.geometry.vertices.length === 0
  ) {
    throw new Error(
      "The source object is not eligible for synthesis.",
    );
  }

  const ports =
    input.ports

      ? input.ports.map(
          (port, index) =>
            createSynthesisPort(
              input.instanceId,

              port,

              index,

              "founder-defined",
            ),
        )

      : createReferenceSynthesisPorts(
          input.instanceId,

          input.object,
        );

  const portIds =
    new Set(
      ports.map(
        (port) => port.id,
      ),
    );

  if (
    portIds.size !== ports.length
  ) {
    throw new Error(
      "Duplicate synthesis port identifiers.",
    );
  }

  const experiments =
    simulations.experiments.filter(
      (experiment) =>
        verifySimulationSpatialRevision(
          input.object,

          experiment,
        ),
    );

  return {
    id:
      input.instanceId,

    title:
      input.object.title,

    description:
      input.object.description,

    spatialObjectId:
      input.object.id,

    spatialFingerprint:
      input.object.fingerprint,

    modelFamilies:
      [...input.object.modelFamilies],

    sources:
      input.object.sources.map(
        convertSource,
      ),

    transform:
      clone(transform),

    ports,

    simulationExperiments:
      clone(experiments),

    sourceObject:
      clone(input.object),

    physicallyValidated:
      false,
  };
}

/* ==========================================================
   INTERFACE CONSTRUCTION
========================================================== */

export function createSynthesisInterface(
  components: SynthesisComponent[],

  input: SynthesisInterfaceInput,
): SynthesisInterface {
  const source =
    components.find(
      (component) =>
        component.id ===
        input.sourceComponentId,
    );

  const target =
    components.find(
      (component) =>
        component.id ===
        input.targetComponentId,
    );

  if (
    !source ||

    !target ||

    source.id === target.id
  ) {
    throw new Error(
      "Invalid synthesis interface endpoints.",
    );
  }

  const sourcePort =
    source.ports.find(
      (port) =>
        port.id === input.sourcePortId,
    );

  const targetPort =
    target.ports.find(
      (port) =>
        port.id === input.targetPortId,
    );

  if (
    !sourcePort ||

    !targetPort
  ) {
    throw new Error(
      "Unresolved synthesis port.",
    );
  }

  const compatibility =
    analyzeSynthesisCompatibility(
      sourcePort,

      targetPort,
    );

  return {
    id:
      stableId(
        "genesis-synthesis-interface",

        source.id,

        sourcePort.id,

        target.id,

        targetPort.id,
      ),

    name:
      text(
        input.name ||

        `${sourcePort.name} → ${targetPort.name}`,

        300,
      ),

    sourceComponentId:
      source.id,

    targetComponentId:
      target.id,

    sourcePortId:
      sourcePort.id,

    targetPortId:
      targetPort.id,

    kind:
      sourcePort.kind,

    description:
      text(
        input.description ||

        "Proposed functional connection between independently defined reference systems.",
      ),

    compatibility,

    requiredConditions: unique([
      ...compatibility.requiredConditions,

      ...(
        input.requiredConditions || []
      ),
    ]),

    origin:
      input.origin ||
      "founder-defined",

    enabled:
      input.enabled ?? true,

    physicallyConnected:
      false,

    validated:
      false,
  };
}

/* ==========================================================
   AUTOMATIC INTERFACE GENERATION

   Automatic generation proposes only
   dimension-compatible port pairs.

   It does not establish a physical
   connection or solve a coupled model.
========================================================== */

export function proposeSynthesisInterfaces(
  components: SynthesisComponent[],
): SynthesisInterface[] {
  const result:
    SynthesisInterface[] = [];

  const occupiedInputs =
    new Set<string>();

  const occupiedOutputs =
    new Set<string>();

  for (const source of components) {
    for (const target of components) {
      if (
        source.id === target.id
      ) {
        continue;
      }

      for (const sourcePort of source.ports) {
        if (
          sourcePort.direction !== "output"
        ) {
          continue;
        }

        const outputKey =
          `${source.id}:${sourcePort.id}`;

        if (
          occupiedOutputs.has(
            outputKey,
          )
        ) {
          continue;
        }

        for (const targetPort of target.ports) {
          if (
            targetPort.direction !== "input"
          ) {
            continue;
          }

          const inputKey =
            `${target.id}:${targetPort.id}`;

          if (
            occupiedInputs.has(
              inputKey,
            )
          ) {
            continue;
          }

          const compatibility =
            analyzeSynthesisCompatibility(
              sourcePort,

              targetPort,
            );

          if (
            compatibility.status !==
              "dimension-compatible" ||

            compatibility.nominalWithinTargetRange ===
              false
          ) {
            continue;
          }

          result.push(
            createSynthesisInterface(
              components,

              {
                sourceComponentId:
                  source.id,

                targetComponentId:
                  target.id,

                sourcePortId:
                  sourcePort.id,

                targetPortId:
                  targetPort.id,

                origin:
                  "genesis-proposal",
              },
            ),
          );

          occupiedInputs.add(
            inputKey,
          );

          occupiedOutputs.add(
            outputKey,
          );

          if (
            result.length >=
            SYNTHESIS_CONFIG.maximumInterfaces
          ) {
            return result;
          }

          break;
        }
      }
    }
  }

  return result;
}

/* ==========================================================
   TOPOLOGY

   Only enabled and dimension-compatible
   interfaces are included in the
   admissible functional graph.

   This is not a verified physical graph.
========================================================== */

function admissibleInterface(
  item: SynthesisInterface,
): boolean {
  return (
    item.enabled &&

    item.compatibility.status ===
      "dimension-compatible" &&

    item.compatibility.nominalWithinTargetRange !==
      false
  );
}

function traverse(
  origin: string,

  adjacency: Map<string, Set<string>>,
): string[] {
  const visited =
    new Set<string>();

  const queue =
    [origin];

  visited.add(origin);

  for (
    let index = 0;
    index < queue.length;
    index++
  ) {
    const current =
      queue[index];

    for (
      const next
      of adjacency.get(current) ||
        []
    ) {
      if (visited.has(next)) {
        continue;
      }

      visited.add(next);

      queue.push(next);
    }
  }

  return Array.from(
    visited,
  );
}

export function analyzeSynthesisTopology(
  components: SynthesisComponent[],

  interfaces: SynthesisInterface[],
): SynthesisTopology {
  const ids =
    components.map(
      (component) =>
        component.id,
    );

  const directed =
    new Map<string, Set<string>>();

  const undirected =
    new Map<string, Set<string>>();

  const incoming =
    new Map<string, number>();

  const outgoing =
    new Map<string, number>();

  for (const id of ids) {
    directed.set(
      id,
      new Set(),
    );

    undirected.set(
      id,
      new Set(),
    );

    incoming.set(
      id,
      0,
    );

    outgoing.set(
      id,
      0,
    );
  }

  const admissible =
    interfaces.filter(
      admissibleInterface,
    );

  for (const item of admissible) {
    if (
      !directed.has(
        item.sourceComponentId,
      ) ||

      !directed.has(
        item.targetComponentId,
      )
    ) {
      throw new Error(
        "Unresolved topology endpoint.",
      );
    }

    directed
      .get(
        item.sourceComponentId,
      )!
      .add(
        item.targetComponentId,
      );

    undirected
      .get(
        item.sourceComponentId,
      )!
      .add(
        item.targetComponentId,
      );

    undirected
      .get(
        item.targetComponentId,
      )!
      .add(
        item.sourceComponentId,
      );

    incoming.set(
      item.targetComponentId,

      (
        incoming.get(
          item.targetComponentId,
        ) || 0
      ) + 1,
    );

    outgoing.set(
      item.sourceComponentId,

      (
        outgoing.get(
          item.sourceComponentId,
        ) || 0
      ) + 1,
    );
  }

  const isolatedComponentIds =
    ids.filter(
      (id) =>
        undirected.get(id)!.size === 0,
    );

  const inputComponentIds =
    ids.filter(
      (id) =>
        incoming.get(id) === 0 &&

        (
          outgoing.get(id) || 0
        ) > 0,
    );

  const outputComponentIds =
    ids.filter(
      (id) =>
        outgoing.get(id) === 0 &&

        (
          incoming.get(id) || 0
        ) > 0,
    );

  const connectedGroups:
    string[][] = [];

  const visited =
    new Set<string>();

  for (const id of ids) {
    if (visited.has(id)) {
      continue;
    }

    const group =
      traverse(
        id,

        undirected,
      );

    group.forEach(
      (item) =>
        visited.add(item),
    );

    connectedGroups.push(
      group,
    );
  }

  /*
   * Strongly connected groups.
   *
   * The component count is deliberately
   * bounded, so mutual reachability
   * provides a simple deterministic
   * implementation.
   */

  const reachability =
    new Map<string, Set<string>>();

  for (const id of ids) {
    reachability.set(
      id,

      new Set(
        traverse(
          id,

          directed,
        ),
      ),
    );
  }

  const circularDependencyGroups:
    string[][] = [];

  const assigned =
    new Set<string>();

  for (const id of ids) {
    if (assigned.has(id)) {
      continue;
    }

    const group =
      ids.filter(
        (other) =>
          reachability
            .get(id)!
            .has(other) &&

          reachability
            .get(other)!
            .has(id),
      );

    group.forEach(
      (item) =>
        assigned.add(item),
    );

    if (group.length > 1) {
      circularDependencyGroups.push(
        group,
      );
    }
  }

  const hasFunctionalPath =
    inputComponentIds.some(
      (id) =>
        outputComponentIds.some(
          (output) =>
            reachability
              .get(id)!
              .has(output),
        ),
    );

  return {
    componentCount:
      components.length,

    interfaceCount:
      interfaces.length,

    enabledInterfaceCount:
      interfaces.filter(
        (item) => item.enabled,
      ).length,

    admissibleInterfaceCount:
      admissible.length,

    connectedComponentCount:
      components.length -
      isolatedComponentIds.length,

    isolatedComponentIds,

    inputComponentIds,

    outputComponentIds,

    connectedGroups,

    circularDependencyGroups,

    hasFunctionalPath,

    fullyConnected:
      components.length > 1 &&

      connectedGroups.length === 1,

    physicalConnectivityVerified:
      false,
  };
}

/* ==========================================================
   SPATIAL INTEGRATION

   Stage 03 composition is reused.

   New interface anchors and edges
   are added without changing the
   original source geometries.
========================================================== */

function componentVertices(
  object: SpatialObject,

  componentId: string,
): SpatialVertex[] {
  return object.geometry.vertices.filter(
    (vertex) =>
      vertex.attributes
        .compositionInstanceId ===
        componentId,
  );
}

function nearestVertex(
  vertices: SpatialVertex[],

  position: Vector3,
): SpatialVertex | null {
  let selected:
    SpatialVertex | null =
      null;

  let minimum =
    Infinity;

  for (const vertex of vertices) {
    const distance =
      distanceBetween(
        vertex.position,

        position,
      );

    if (distance < minimum) {
      minimum = distance;

      selected = vertex;
    }
  }

  return selected;
}

function createIntegratedSpatialObject(
  title: string,

  components: SynthesisComponent[],

  interfaces: SynthesisInterface[],
): SpatialObject {
  const composition =
    composeSpatialObjects({
      title,

      items:
        components.map(
          (component) => ({
            instanceId:
              component.id,

            object:
              component.sourceObject,

            transform:
              component.transform,
          }),
        ),
    });

  const geometry =
    clone(
      composition.geometry,
    );

  const vertexGroups =
    new Map<string, SpatialVertex[]>();

  const centers =
    new Map<string, Vector3>();

  for (const component of components) {
    const vertices =
      componentVertices(
        composition,

        component.id,
      );

    if (vertices.length === 0) {
      throw new Error(
        "Missing composition component geometry.",
      );
    }

    vertexGroups.set(
      component.id,

      vertices,
    );

    centers.set(
      component.id,

      calculateSpatialBounds(
        vertices,
      ).center,
    );
  }

  for (const item of interfaces) {
    if (!item.enabled) {
      continue;
    }

    const sourceVertices =
      vertexGroups.get(
        item.sourceComponentId,
      );

    const targetVertices =
      vertexGroups.get(
        item.targetComponentId,
      );

    const sourceCenter =
      centers.get(
        item.sourceComponentId,
      );

    const targetCenter =
      centers.get(
        item.targetComponentId,
      );

    if (
      !sourceVertices ||

      !targetVertices ||

      !sourceCenter ||

      !targetCenter
    ) {
      throw new Error(
        "Unresolved interface geometry.",
      );
    }

    const sourceAnchor =
      nearestVertex(
        sourceVertices,

        targetCenter,
      );

    const targetAnchor =
      nearestVertex(
        targetVertices,

        sourceCenter,
      );

    if (
      !sourceAnchor ||

      !targetAnchor
    ) {
      throw new Error(
        "Unable to construct interface anchors.",
      );
    }

    const edge:
      SpatialEdge = {
        id:
          stableId(
            composition.id,

            "synthesis-interface",

            item.id,
          ),

        sourceId:
          sourceAnchor.id,

        targetId:
          targetAnchor.id,

        kind:
          "proposed-interface",

        label:
          item.name,

        directed:
          true,

        groupId:
          null,

        sourceReferenceId:
          item.id,

        physicallyVerified:
          false,
      };

    geometry.edges.push(
      edge,
    );
  }

  if (
    geometry.edges.length >
    SPATIAL_CONFIG.maximumEdges
  ) {
    throw new Error(
      "Integrated spatial edge limit exceeded.",
    );
  }

  const {
    fingerprint: _fingerprint,

    ...original
  } = composition;

  const body:
    Omit<SpatialObject, "fingerprint"> = {
      ...original,

      kind:
        "integrated-architecture",

      representation:
        "exploratory-composition",

      description:
        "A scientific synthesis architecture containing independent reference geometries and proposed functional interfaces.",

      geometry,

      bounds:
        calculateSpatialBounds(
          geometry.vertices,
        ),

      limitations: unique([
        ...original.limitations,

        "Interface edges indicate proposed functional relationships.",

        "Interface anchors are selected from visual geometry and do not represent verified attachment points.",

        "Spatial integration does not establish physical coupling.",

        "No coupled governing equation has been solved.",
      ]),
    };

  const object:
    SpatialObject = {
      ...body,

      fingerprint:
        evidenceHash(
          JSON.stringify(body),
        ),
    };

  const integrity =
    validateSpatialIntegrity(
      object,
    );

  if (!integrity.valid) {
    throw new Error(
      integrity.errors.join("; "),
    );
  }

  return object;
}

/* ==========================================================
   VISUAL OVERLAP ANALYSIS
========================================================== */

export function analyzeSynthesisOverlap(
  object: SpatialObject,

  components: SynthesisComponent[],
): SynthesisOverlap[] {
  const geometry =
    getTransformedGeometry(
      object,
    );

  const bounds =
    new Map<
      string,

      ReturnType<
        typeof calculateSpatialBounds
      >
    >();

  for (const component of components) {
    const vertices =
      geometry.vertices.filter(
        (vertex) =>
          vertex.attributes
            .compositionInstanceId ===
            component.id,
      );

    if (vertices.length === 0) {
      throw new Error(
        "Missing geometry for overlap analysis.",
      );
    }

    bounds.set(
      component.id,

      calculateSpatialBounds(
        vertices,
      ),
    );
  }

  const result:
    SynthesisOverlap[] = [];

  for (
    let i = 0;
    i < components.length;
    i++
  ) {
    for (
      let j = i + 1;
      j < components.length;
      j++
    ) {
      const first =
        components[i];

      const second =
        components[j];

      const a =
        bounds.get(first.id)!;

      const b =
        bounds.get(second.id)!;

      const overlapSize:
        Vector3 = [
          0,
          0,
          0,
        ];

      for (
        let axis = 0;
        axis < 3;
        axis++
      ) {
        overlapSize[axis] =
          Math.max(
            0,

            Math.min(
              a.maximum[axis],

              b.maximum[axis],
            ) -

            Math.max(
              a.minimum[axis],

              b.minimum[axis],
            ),
          );
      }

      result.push({
        firstComponentId:
          first.id,

        secondComponentId:
          second.id,

        overlappingBounds:
          overlapSize.every(
            (value) =>
              value >
              SYNTHESIS_CONFIG.epsilon,
          ),

        overlapSize,

        collisionVerified:
          false,
      });
    }
  }

  return result;
}

/* ==========================================================
   CROSS-DOMAIN SYNTHESIS RULES

   Rules define research directions.

   They do not establish original
   inventions or source-specific
   physical feasibility.
========================================================== */

interface SynthesisRule {
  id: string;

  sourceFamily: ModelFamily;

  targetFamily: ModelFamily;

  title: string;

  objective: string;

  mechanism: string;

  expectedCapability: string;

  baseline: string;

  independentVariables: string[];

  dependentVariables: string[];

  controlledVariables: string[];

  nullHypothesis: string;

  falsificationCondition: string;

  measurementRequirements: string[];

  requiresNewCoupledModel: true;
}

const SYNTHESIS_RULES:
  readonly SynthesisRule[] = [

  {
    id:
      "energy-thermal-integration",

    sourceFamily:
      "energy-balance",

    targetFamily:
      "thermal-diffusion",

    title:
      "Energy–Thermal Management Architecture",

    objective:
      "Investigate whether a defined thermal management architecture can redistribute or remove heat generated by an energy conversion system.",

    mechanism:
      "Transfer of a verified thermal fraction of conversion losses into a heat-transport domain through an explicitly defined thermal boundary.",

    expectedCapability:
      "Controlled thermal distribution under a defined energy conversion load.",

    baseline:
      "The same energy conversion system without the proposed thermal management architecture.",

    independentVariables: [
      "Thermal input rate",
      "Thermal conductivity",
      "Thermal boundary configuration",
    ],

    dependentVariables: [
      "Maximum temperature",
      "Temperature gradient",
      "Thermal recovery time",
      "Energy balance residual",
    ],

    controlledVariables: [
      "Energy conversion load",
      "Ambient conditions",
      "Initial temperature",
      "System geometry",
    ],

    nullHypothesis:
      "The proposed thermal architecture provides no reproducible improvement over the baseline under matched operating conditions.",

    falsificationCondition:
      "The proposed architecture fails the predefined temperature or recovery target, or violates the required energy balance tolerance.",

    measurementRequirements: [
      "Measured energy input and output",
      "Verified thermal loss fraction",
      "Spatial temperature measurements",
      "Thermal material properties",
      "Independent energy balance verification",
    ],

    requiresNewCoupledModel:
      true,
  },

  {
    id:
      "aerodynamic-mechanical-integration",

    sourceFamily:
      "aerodynamic-reference",

    targetFamily:
      "damped-oscillator",

    title:
      "Aerodynamic Load–Mechanical Response Architecture",

    objective:
      "Investigate mechanical response and vibration mitigation under a defined aerodynamic load.",

    mechanism:
      "Transfer of a physically defined aerodynamic force into a forced mechanical oscillator through a specified structural load path.",

    expectedCapability:
      "Predictable mechanical response under bounded aerodynamic excitation.",

    baseline:
      "A reference mechanical configuration subjected to the same verified aerodynamic load.",

    independentVariables: [
      "Aerodynamic excitation",
      "Mechanical stiffness",
      "Damping coefficient",
    ],

    dependentVariables: [
      "Peak displacement",
      "Velocity response",
      "Settling time",
      "Mechanical energy dissipation",
    ],

    controlledVariables: [
      "Mass",
      "Force direction",
      "Initial conditions",
      "Structural boundary conditions",
    ],

    nullHypothesis:
      "The proposed configuration does not reduce the predefined mechanical response metric relative to the baseline.",

    falsificationCondition:
      "Measured response exceeds the permitted displacement or load limits, or the coupled model fails independent verification.",

    measurementRequirements: [
      "Verified aerodynamic force history",
      "Mass and stiffness measurements",
      "Damping characterization",
      "Displacement and velocity measurements",
      "Structural load-path verification",
    ],

    requiresNewCoupledModel:
      true,
  },

  {
    id:
      "biological-transport-integration",

    sourceFamily:
      "biological-reference",

    targetFamily:
      "mass-diffusion",

    title:
      "Compartmental Material Transport Architecture",

    objective:
      "Investigate material transport between defined biological reference compartments and a diffusion domain.",

    mechanism:
      "A proposed species-specific material flux across a characterized compartment boundary.",

    expectedCapability:
      "Predictable material concentration distribution under defined transport conditions.",

    baseline:
      "The same transport domain without the proposed compartment interface.",

    independentVariables: [
      "Boundary material flux",
      "Diffusion coefficient",
      "Compartment permeability",
    ],

    dependentVariables: [
      "Concentration distribution",
      "Transport time",
      "Mass balance residual",
    ],

    controlledVariables: [
      "Material identity",
      "Initial concentration",
      "Temperature",
      "Boundary geometry",
    ],

    nullHypothesis:
      "The proposed compartment interface does not produce the predicted transport behavior under matched conditions.",

    falsificationCondition:
      "Observed transport contradicts the predefined model prediction or violates the required mass balance tolerance.",

    measurementRequirements: [
      "Material identity verification",
      "Compartment permeability characterization",
      "Concentration measurements",
      "Independent mass balance",
      "Applicable biological safety review",
    ],

    requiresNewCoupledModel:
      true,
  },

  {
    id:
      "electrical-response-integration",

    sourceFamily:
      "rc-circuit",

    targetFamily:
      "rc-circuit",

    title:
      "Multi-Stage Electrical Response Architecture",

    objective:
      "Investigate the transient response of multiple electrical reference stages under explicitly defined loading conditions.",

    mechanism:
      "Electrical coupling between reference circuit stages through defined nodes, impedance and boundary conditions.",

    expectedCapability:
      "Configurable transient response and signal conditioning.",

    baseline:
      "A single reference electrical stage under matched excitation and loading.",

    independentVariables: [
      "Resistance",
      "Capacitance",
      "Interstage impedance",
    ],

    dependentVariables: [
      "Output voltage",
      "Transient response",
      "Settling time",
      "Energy dissipation",
    ],

    controlledVariables: [
      "Input waveform",
      "Source impedance",
      "Load impedance",
      "Initial capacitor voltage",
    ],

    nullHypothesis:
      "The integrated electrical architecture provides no improvement in the predefined response metric.",

    falsificationCondition:
      "The measured transient response fails the predefined acceptance criteria or contradicts the verified circuit equations.",

    measurementRequirements: [
      "Complete circuit netlist",
      "Resistance and capacitance values",
      "Voltage and current measurements",
      "Loading characterization",
      "Independent circuit verification",
    ],

    requiresNewCoupledModel:
      true,
  },
];

/* ==========================================================
   RULE ACCESS
========================================================== */

function matchingRule(
  source: SynthesisComponent,

  target: SynthesisComponent,
): SynthesisRule | undefined {
  return SYNTHESIS_RULES.find(
    (rule) =>
      source.modelFamilies.includes(
        rule.sourceFamily,
      ) &&

      target.modelFamilies.includes(
        rule.targetFamily,
      ),
  );
}

/* ==========================================================
   HYPOTHESIS GENERATION
========================================================== */

function createSynthesisHypotheses(
  systemId: string,

  objective: string,

  components: SynthesisComponent[],

  interfaces: SynthesisInterface[],
): SynthesisHypothesis[] {
  const result:
    SynthesisHypothesis[] = [];

  const seen =
    new Set<string>();

  for (const item of interfaces) {
    if (!admissibleInterface(item)) {
      continue;
    }

    const source =
      components.find(
        (component) =>
          component.id ===
          item.sourceComponentId,
      );

    const target =
      components.find(
        (component) =>
          component.id ===
          item.targetComponentId,
      );

    if (!source || !target) {
      continue;
    }

    const rule =
      matchingRule(
        source,

        target,
      );

    const key =
      JSON.stringify([
        source.id,

        target.id,

        rule?.id ||
          item.id,
      ]);

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);

    const signalIds =
      unique([
        ...source.sources.flatMap(
          (reference) =>
            reference.signalIds,
        ),

        ...target.sources.flatMap(
          (reference) =>
            reference.signalIds,
        ),
      ]);

    const sourcePort =
      source.ports.find(
        (port) =>
          port.id === item.sourcePortId,
      )!;

    const targetPort =
      target.ports.find(
        (port) =>
          port.id === item.targetPortId,
      )!;

    result.push({
      id:
        stableId(
          systemId,

          "hypothesis",

          key,
        ),

      title:
        rule?.title ||

        "Functional Interface Hypothesis",

      statement:
        rule?.objective ||

        `Investigate whether ${source.title} can provide a physically meaningful input to ${target.title} under explicitly defined interface conditions.`,

      mechanism:
        rule?.mechanism ||

        `Proposed transfer of ${sourcePort.quantity} through the ${item.kind} interface.`,

      expectedCapability:
        rule?.expectedCapability ||

        "A measurable target response associated with the proposed source input.",

      independentVariables:
        rule

          ? [...rule.independentVariables]

          : [sourcePort.name],

      dependentVariables:
        rule

          ? [...rule.dependentVariables]

          : [
              targetPort.name,

              "Target system response",
            ],

      controlledVariables:
        rule

          ? [...rule.controlledVariables]

          : [
              "Initial conditions",

              "Boundary conditions",

              "Operating environment",
            ],

      nullHypothesis:
        rule?.nullHypothesis ||

        "The proposed interface produces no reproducible target response beyond the predefined measurement uncertainty.",

      falsificationCondition:
        rule?.falsificationCondition ||

        "The predicted response is absent under verified interface conditions, or violates the applicable physical constraints.",

      baseline:
        rule?.baseline ||

        "The independently defined target system without the proposed source coupling.",

      measurementRequirements:
        unique([
          ...(
            rule?.measurementRequirements ||
            []
          ),

          "Define a numerical acceptance threshold before testing.",

          "Establish measurement uncertainty.",

          "Independently verify the proposed interface.",
        ]),

      componentIds: [
        source.id,

        target.id,
      ],

      interfaceIds:
        interfaces
          .filter(
            (connection) =>
              admissibleInterface(
                connection,
              ) &&

              connection.sourceComponentId ===
                source.id &&

              connection.targetComponentId ===
                target.id,
          )
          .map(
            (connection) =>
              connection.id,
          ),

      signalIds,

      tested:
        false,

      validated:
        false,
    });

    if (
      result.length >=
      SYNTHESIS_CONFIG.maximumHypotheses
    ) {
      break;
    }
  }

  /*
   * A purely visual composition must
   * not acquire a functional hypothesis
   * without a defined interface.
   */

  if (
    result.length === 0 &&
    objective.trim().length === 0
  ) {
    return [];
  }

  return result;
}

/* ==========================================================
   VERIFICATION PLAN
========================================================== */

function createVerificationPlan(
  systemId: string,
): SynthesisVerificationStep[] {
  const definitions: {
    kind: SynthesisVerificationKind;

    title: string;

    action: string;

    acceptanceCondition: string;

    failureCondition: string;
  }[] = [

    {
      kind:
        "source-verification",

      title:
        "Primary Evidence Verification",

      action:
        "Review the original scientific sources and establish the boundary between reported evidence and Genesis-generated proposals.",

      acceptanceCondition:
        "Every material scientific claim is traceable to an identified and independently reviewable source.",

      failureCondition:
        "An essential scientific claim cannot be supported by the referenced evidence.",
    },

    {
      kind:
        "dimensional-analysis",

      title:
        "Dimensional and Semantic Analysis",

      action:
        "Verify the units, physical quantities, sign conventions and operating ranges of all proposed interfaces.",

      acceptanceCondition:
        "Every active physical interface has consistent dimensions and an established physical meaning.",

      failureCondition:
        "An unresolved dimensional or semantic inconsistency remains.",
    },

    {
      kind:
        "interface-definition",

      title:
        "Physical Interface Definition",

      action:
        "Specify attachment points, transport mechanisms, boundary conditions, material properties and required conversion mechanisms.",

      acceptanceCondition:
        "Each required physical interaction is explicitly defined.",

      failureCondition:
        "A required interface depends on unspecified or physically unsupported coupling.",
    },

    {
      kind:
        "physical-model",

      title:
        "Coupled Governing Model",

      action:
        "Derive a coupled mathematical model with consistent state variables, parameters and initial and boundary conditions.",

      acceptanceCondition:
        "The integrated system is represented by an explicit and reviewable governing model.",

      failureCondition:
        "The system behavior cannot be determined from the proposed governing equations.",
    },

    {
      kind:
        "conservation-analysis",

      title:
        "Conservation and Constraint Analysis",

      action:
        "Identify and evaluate applicable conservation laws, source terms, losses and physical constraints.",

      acceptanceCondition:
        "Conservation residuals and physical constraints satisfy predefined tolerances.",

      failureCondition:
        "The proposed model violates an applicable conservation law or physical constraint.",
    },

    {
      kind:
        "numerical-verification",

      title:
        "Numerical Verification",

      action:
        "Evaluate solver stability, convergence, sensitivity and numerical error for the coupled governing model.",

      acceptanceCondition:
        "Numerical uncertainty remains within the predefined error budget.",

      failureCondition:
        "The solution is unstable, non-convergent or excessively sensitive to numerical settings.",
    },

    {
      kind:
        "baseline-comparison",

      title:
        "Controlled Baseline Comparison",

      action:
        "Compare the proposed architecture with an independently defined baseline under matched operating conditions.",

      acceptanceCondition:
        "The predefined target metric satisfies the specified improvement and uncertainty criteria.",

      failureCondition:
        "The claimed improvement is absent or cannot be distinguished from uncertainty.",
    },

    {
      kind:
        "experimental-validation",

      title:
        "Independent Experimental Validation",

      action:
        "Evaluate the proposed mechanism through a reproducible and independently reviewable physical experiment.",

      acceptanceCondition:
        "Measured behavior agrees with the predefined acceptance criteria.",

      failureCondition:
        "The proposed mechanism is contradicted by verified observations.",
    },

    {
      kind:
        "safety-analysis",

      title:
        "Safety and Recoverability",

      action:
        "Evaluate failure modes, isolation, reversibility, recovery and applicable safety constraints.",

      acceptanceCondition:
        "Residual risks satisfy explicitly established safety and recovery requirements.",

      failureCondition:
        "Unacceptable risk or irreversible failure remains unresolved.",
    },

    {
      kind:
        "founder-review",

      title:
        "Founder Decision",

      action:
        "Present the evidence, limitations, verification results and remaining uncertainty for founder-controlled selection.",

      acceptanceCondition:
        "The founder explicitly records the intended disposition of the architecture.",

      failureCondition:
        "No authoritative founder decision has been established.",
    },
  ];

  return definitions.map(
    (definition, index) => ({
      ...definition,

      id:
        stableId(
          systemId,

          "verification",

          definition.kind,
        ),

      order:
        index + 1,

      completed:
        false,
    }),
  );
}

/* ==========================================================
   ASSESSMENT

   Scores are exploratory heuristics.

   They are not probabilities of
   scientific truth, feasibility,
   safety or commercial success.
========================================================== */

function assessSynthesis(
  components: SynthesisComponent[],

  interfaces: SynthesisInterface[],

  topology: SynthesisTopology,

  overlaps: SynthesisOverlap[],
): SynthesisAssessment {
  const enabled =
    interfaces.filter(
      (item) => item.enabled,
    );

  const compatible =
    enabled.filter(
      admissibleInterface,
    );

  const sourceTraceability =
    ratio(
      components.filter(
        (component) =>
          component.sources.some(
            (source) =>
              source.signalIds.length > 0 &&

              source.urls.length > 0,
          ),
      ).length,

      components.length,
    );

  const structuralConnectivity =
    ratio(
      topology.connectedComponentCount,

      components.length,
    );

  const dimensionalCompatibility =
    ratio(
      compatible.length,

      enabled.length,
    );

  const simulationCoverage =
    ratio(
      components.filter(
        (component) =>
          component.simulationExperiments.length > 0,
      ).length,

      components.length,
    );

  const families =
    unique(
      components.flatMap(
        (component) =>
          component.modelFamilies,
      ),
    ).filter(
      (family) =>
        family !== "none",
    );

  const crossDomainDiversity =
    clamp(
      Math.max(
        0,

        families.length - 1,
      ) / 4,

      0,

      1,
    );

  const unresolvedInterfaces =
    enabled.filter(
      (item) =>
        item.compatibility.status ===
          "unresolved" ||

        item.compatibility.status ===
          "semantic-review-required",
    ).length;

  const incompatibleInterfaces =
    enabled.filter(
      (item) =>
        item.compatibility.status ===
          "dimension-incompatible" ||

        item.compatibility.status ===
          "direction-incompatible" ||

        item.compatibility.status ===
          "interface-incompatible" ||

        item.compatibility.nominalWithinTargetRange ===
          false,
    ).length;

  const visualOverlapCount =
    overlaps.filter(
      (item) =>
        item.overlappingBounds,
    ).length;

  const blockers: string[] = [
    "Primary scientific evidence requires independent verification.",

    "All proposed physical interfaces require validation.",

    "No coupled governing model has been established.",

    "No integrated physical experiment has been completed.",

    "Founder selection does not constitute scientific or deployment approval.",
  ];

  if (
    topology.isolatedComponentIds.length > 0
  ) {
    blockers.push(
      "The architecture contains components without admissible functional connections.",
    );
  }

  if (
    topology.circularDependencyGroups.length > 0
  ) {
    blockers.push(
      "Circular dependencies require explicit dynamic and stability analysis.",
    );
  }

  if (incompatibleInterfaces > 0) {
    blockers.push(
      "One or more enabled interfaces contain incompatible declarations.",
    );
  }

  if (unresolvedInterfaces > 0) {
    blockers.push(
      "One or more enabled interfaces require dimensional or semantic clarification.",
    );
  }

  if (visualOverlapCount > 0) {
    blockers.push(
      "Visual bounding volumes overlap; physical collision and clearance remain unresolved.",
    );
  }

  if (!topology.hasFunctionalPath) {
    blockers.push(
      "No admissible directed path from a graph input to a graph output has been established.",
    );
  }

  const explorationPriority =
    clamp(
      sourceTraceability * 0.25 +

      structuralConnectivity * 0.20 +

      dimensionalCompatibility * 0.25 +

      simulationCoverage * 0.15 +

      crossDomainDiversity * 0.15 -

      Math.min(
        incompatibleInterfaces * 0.1,

        0.4,
      ),

      0,

      1,
    );

  return {
    sourceTraceability,

    structuralConnectivity,

    dimensionalCompatibility,

    simulationCoverage,

    crossDomainDiversity,

    explorationPriority,

    unresolvedInterfaces,

    incompatibleInterfaces,

    visualOverlapCount,

    blockers:
      unique(blockers),

    noveltyVerified:
      false,

    feasibilityVerified:
      false,

    safetyVerified:
      false,

    publicValueVerified:
      false,
  };
}

/* ==========================================================
   FOUNDER DEFAULT
========================================================== */

function createFounderControl():
  SynthesisFounderControl {
  return {
    decision:
      "unreviewed",

    rationale:
      "",

    decidedAt:
      null,

    decisionAuthority:
      "founder",

    automaticApproval:
      false,

    automaticPublication:
      false,

    automaticDeployment:
      false,
  };
}

/* ==========================================================
   SOURCE MEMBERSHIP

   Source object identity and revision
   must match the loaded spatial
   collection.

   Component transformations are stored
   independently from source geometry.
========================================================== */

function assertSourceMembership(
  object: SpatialObject,

  spatial: SpatialCollection,
): void {
  const source =
    spatial.objects.find(
      (item) =>
        item.id === object.id,
    );

  if (
    !source ||

    source.fingerprint !==
      object.fingerprint
  ) {
    throw new Error(
      "The source spatial object does not belong to the active source revision.",
    );
  }
}

/* ==========================================================
   SYSTEM FINALIZATION
========================================================== */

function finalizeSynthesis(
  body: Omit<
    ScientificSynthesis,

    "fingerprint"
  >,
): ScientificSynthesis {
  const system:
    ScientificSynthesis = {
      ...body,

      fingerprint:
        evidenceHash(
          JSON.stringify(body),
        ),
    };

  const integrity =
    validateSynthesisIntegrity(
      system,
    );

  if (!integrity.valid) {
    throw new Error(
      integrity.errors.join("; "),
    );
  }

  return system;
}

/* ==========================================================
   SCIENTIFIC SYNTHESIS CONSTRUCTION
========================================================== */

export function createScientificSynthesis(
  options: SynthesisOptions,

  spatial: SpatialCollection,

  simulations: SimulationCollection,
): ScientificSynthesis {
  const revision =
    createRevision(
      spatial,

      simulations,
    );

  if (
    options.components.length < 2 ||

    options.components.length >
      SYNTHESIS_CONFIG.maximumComponents
  ) {
    throw new Error(
      "A synthesis requires between two and twelve components.",
    );
  }

  const title =
    text(
      options.title,

      SYNTHESIS_CONFIG.maximumTitleLength,
    ) ||

    "Genesis Scientific Synthesis";

  const objective =
    text(
      options.objective,
    );

  if (!objective) {
    throw new Error(
      "A synthesis requires a defined objective.",
    );
  }

  const instanceIds =
    new Set<string>();

  for (const input of options.components) {
    assertIdentifier(
      input.instanceId,
    );

    if (
      instanceIds.has(
        input.instanceId,
      )
    ) {
      throw new Error(
        "Duplicate synthesis component identifier.",
      );
    }

    instanceIds.add(
      input.instanceId,
    );

    assertSourceMembership(
      input.object,

      spatial,
    );
  }

  const layout =
    createSpatialCompositionLayout(
      options.components.map(
        (input) =>
          input.object,
      ),

      options.layout ||
        SYNTHESIS_CONFIG.defaultLayout,

      options.spacing ??
        SYNTHESIS_CONFIG.defaultSpacing,
    );

  const components =
    options.components.map(
      (input, index) =>
        createComponent(
          input,

          input.transform ||
            layout[index].transform,

          simulations,
        ),
    );

  const portCount =
    components.reduce(
      (total, component) =>
        total +
        component.ports.length,

      0,
    );

  if (
    portCount >
    SYNTHESIS_CONFIG.maximumPorts
  ) {
    throw new Error(
      "Synthesis port limit exceeded.",
    );
  }

  const interfaces =
    options.interfaces

      ? options.interfaces.map(
          (input) =>
            createSynthesisInterface(
              components,

              input,
            ),
        )

      : options.automaticInterfaces !== false

        ? proposeSynthesisInterfaces(
            components,
          )

        : [];

  if (
    interfaces.length >
    SYNTHESIS_CONFIG.maximumInterfaces
  ) {
    throw new Error(
      "Synthesis interface limit exceeded.",
    );
  }

  if (
    new Set(
      interfaces.map(
        (item) => item.id,
      ),
    ).size !== interfaces.length
  ) {
    throw new Error(
      "Duplicate synthesis interfaces.",
    );
  }

  const sources =
    uniqueSources(
      components.flatMap(
        (component) => [
          {
            id:
              component.spatialObjectId,

            fingerprint:
              component.spatialFingerprint,

            title:
              component.title,

            kind:
              "spatial-object" as const,

            signalIds:
              unique(
                component.sources.flatMap(
                  (source) =>
                    source.signalIds,
                ),
              ),

            urls:
              unique(
                component.sources.flatMap(
                  (source) =>
                    source.urls,
                ),
              ),
          },

          ...component.sources,
        ],
      ),
    );

  const signalIds =
    unique(
      sources.flatMap(
        (source) =>
          source.signalIds,
      ),
    );

  if (signalIds.length === 0) {
    throw new Error(
      "Synthesis requires traceability to at least one Signal.",
    );
  }

  const modelFamilies =
    unique(
      components.flatMap(
        (component) =>
          component.modelFamilies,
      ),
    );

  const id =
    stableId(
      "genesis-scientific-synthesis",

      revision.signalFingerprint,

      title,

      JSON.stringify(
        components.map(
          (component) => [
            component.id,

            component.spatialObjectId,

            component.spatialFingerprint,
          ],
        ),
      ),
    );

  const spatialObject =
    createIntegratedSpatialObject(
      title,

      components,

      interfaces,
    );

  const topology =
    analyzeSynthesisTopology(
      components,

      interfaces,
    );

  const overlaps =
    analyzeSynthesisOverlap(
      spatialObject,

      components,
    );

  const hypotheses =
    createSynthesisHypotheses(
      id,

      objective,

      components,

      interfaces,
    );

  const assessment =
    assessSynthesis(
      components,

      interfaces,

      topology,

      overlaps,
    );

  /*
   * Simulation experiments remain
   * independent reference experiments.
   *
   * No simulation result is fabricated.
   * No individual result is promoted
   * into an integrated-system result.
   */

  const experimentMap =
    new Map<
      string,

      SimulationExperiment
    >();

  for (const component of components) {
    for (
      const experiment
      of component.simulationExperiments
    ) {
      experimentMap.set(
        evidenceHash(
          JSON.stringify(
            experiment,
          ),
        ),

        experiment,
      );
    }
  }

  const referenceExperiments =
    Array.from(
      experimentMap.values(),
    );

  const distinctFamilies =
    modelFamilies.filter(
      (family) =>
        family !== "none",
    );

  const kind:
    SynthesisKind =
      options.kind ||

      (
        topology.admissibleInterfaceCount === 0

          ? "structural-composition"

          : distinctFamilies.length > 1

            ? "cross-domain-system"

            : "functional-integration"
      );

  const status:
    SynthesisStatus =
      assessment.incompatibleInterfaces > 0 ||

      assessment.unresolvedInterfaces > 0

        ? "verification-required"

        : topology.hasFunctionalPath

          ? "functionally-defined"

          : "structurally-defined";

  return finalizeSynthesis({
    schemaVersion:
      1,

    engineVersion:
      SYNTHESIS_CONFIG.engineVersion,

    id,

    title,

    kind,

    origin:
      options.origin ||
      "founder-configured",

    status,

    objective,

    revision,

    sources,

    signalIds,

    modelFamilies,

    components,

    interfaces,

    spatialObject,

    topology,

    overlaps,

    hypotheses,

    verificationPlan:
      createVerificationPlan(
        id,
      ),

    assessment,

    assumptions: unique([
      "Each component retains its independent source definition.",

      "Spatial transformations are normalized visual operations.",

      "Reference ports are proposed integration interfaces.",

      "Dimensional compatibility is a necessary but insufficient integration condition.",

      ...components.flatMap(
        (component) =>
          component.sourceObject.assumptions,
      ),
    ]),

    limitations: unique([
      "No new scientific discovery is claimed.",

      "No originality or patentability determination has been performed.",

      "No source-calibrated coupled model has been established.",

      "No integrated simulation result is available.",

      "No physical construction or deployment is authorized.",

      ...components.flatMap(
        (component) =>
          component.sourceObject.limitations,
      ),
    ]),

    unresolvedQuestions: unique([
      "Which proposed interfaces correspond to physically realizable mechanisms?",

      "What governing equations describe the coupled system?",

      "Which conservation laws and operating constraints apply?",

      "What independently measurable capability distinguishes the architecture from its baseline?",

      "What are the acceptable failure, uncertainty and recovery limits?",

      "Which architecture should the founder select for further investigation?",
    ]),

    simulation: {
      referenceExperiments,

      referenceExperimentCount:
        referenceExperiments.length,

      integratedModelAvailable:
        false,

      coupledSimulationExecutable:
        false,

      integratedResultAvailable:
        false,

      sourceCalibrated:
        false,
    },

    founder:
      createFounderControl(),

    capabilities: {
      render:
        true,

      transform:
        true,

      reconfigure:
        true,

      inspect:
        true,

      simulateReferenceModels:
        referenceExperiments.length > 0,

      simulateIntegratedSystem:
        false,

      archive:
        true,

      deploy:
        false,
    },

    scientificallyValidated:
      false,

    engineeringValidated:
      false,

    deploymentAuthorized:
      false,
  });
}

/* ==========================================================
   FOUNDER RECONFIGURATION

   Reconfiguration creates a new
   fingerprint and resets the founder
   decision.

   Previously selected architectures
   are not silently approved after
   modification.
========================================================== */

function portToInput(
  port: SynthesisPort,
): SynthesisPortInput {
  return {
    id:
      port.id,

    name:
      port.name,

    direction:
      port.direction,

    kind:
      port.kind,

    quantity:
      port.quantity,

    unit:
      port.unit,

    nominalValue:
      port.nominalValue,

    minimum:
      port.minimum,

    maximum:
      port.maximum,

    sourceVariableId:
      port.sourceVariableId,

    description:
      port.description,

    requiredConditions:
      [...port.requiredConditions],
  };
}

function interfaceToInput(
  item: SynthesisInterface,
): SynthesisInterfaceInput {
  return {
    sourceComponentId:
      item.sourceComponentId,

    targetComponentId:
      item.targetComponentId,

    sourcePortId:
      item.sourcePortId,

    targetPortId:
      item.targetPortId,

    name:
      item.name,

    description:
      item.description,

    requiredConditions:
      [...item.requiredConditions],

    enabled:
      item.enabled,

    origin:
      item.origin,
  };
}

export interface SynthesisReconfiguration {
  title?: string;

  objective?: string;

  components?: SynthesisComponentInput[];

  interfaces?: SynthesisInterfaceInput[];

  automaticInterfaces?: boolean;

  layout?: SpatialLayout;

  spacing?: number;
}

export function reconfigureScientificSynthesis(
  system: ScientificSynthesis,

  changes: SynthesisReconfiguration,

  spatial: SpatialCollection,

  simulations: SimulationCollection,
): ScientificSynthesis {
  const integrity =
    validateSynthesisIntegrity(
      system,
    );

  if (!integrity.valid) {
    throw new Error(
      "Cannot reconfigure an invalid synthesis.",
    );
  }

  if (
    system.revision.spatialFingerprint !==
      spatial.fingerprint ||

    system.revision.simulationFingerprint !==
      simulations.fingerprint
  ) {
    throw new Error(
      "Reconfiguration requires the original source revision.",
    );
  }

  const relayout =
    changes.layout !== undefined ||

    changes.spacing !== undefined;

  const components =
    changes.components ||

    system.components.map(
      (component): SynthesisComponentInput => ({
        instanceId:
          component.id,

        object:
          component.sourceObject,

        transform:
          relayout

            ? undefined

            : component.transform,

        ports:
          component.ports.map(
            portToInput,
          ),
      }),
    );

  const interfaces =
    changes.interfaces ||

    (
      changes.automaticInterfaces === true

        ? undefined

        : system.interfaces.map(
            interfaceToInput,
          )
    );

  return createScientificSynthesis(
    {
      title:
        changes.title ??
        system.title,

      objective:
        changes.objective ??
        system.objective,

      kind:
        "founder-designed",

      origin:
        "founder-configured",

      components,

      interfaces,

      automaticInterfaces:
        changes.automaticInterfaces,

      layout:
        changes.layout,

      spacing:
        changes.spacing,
    },

    spatial,

    simulations,
  );
}

/* ==========================================================
   COMPONENT TRANSFORMATION
========================================================== */

export function transformSynthesisComponent(
  system: ScientificSynthesis,

  componentId: string,

  transform: SpatialTransform,

  spatial: SpatialCollection,

  simulations: SimulationCollection,
): ScientificSynthesis {
  if (
    !system.components.some(
      (component) =>
        component.id === componentId,
    )
  ) {
    throw new Error(
      "Unknown synthesis component.",
    );
  }

  return reconfigureScientificSynthesis(
    system,

    {
      components:
        system.components.map(
          (component) => ({
            instanceId:
              component.id,

            object:
              component.sourceObject,

            transform:
              component.id === componentId

                ? transform

                : component.transform,

            ports:
              component.ports.map(
                portToInput,
              ),
          }),
        ),
    },

    spatial,

    simulations,
  );
}

/* ==========================================================
   INTERFACE ADDITION
========================================================== */

export function addSynthesisInterface(
  system: ScientificSynthesis,

  input: SynthesisInterfaceInput,

  spatial: SpatialCollection,

  simulations: SimulationCollection,
): ScientificSynthesis {
  return reconfigureScientificSynthesis(
    system,

    {
      interfaces: [
        ...system.interfaces.map(
          interfaceToInput,
        ),

        {
          ...input,

          origin:
            "founder-defined",
        },
      ],
    },

    spatial,

    simulations,
  );
}

/* ==========================================================
   INTERFACE REMOVAL
========================================================== */

export function removeSynthesisInterface(
  system: ScientificSynthesis,

  interfaceId: string,

  spatial: SpatialCollection,

  simulations: SimulationCollection,
): ScientificSynthesis {
  if (
    !system.interfaces.some(
      (item) =>
        item.id === interfaceId,
    )
  ) {
    throw new Error(
      "Unknown synthesis interface.",
    );
  }

  return reconfigureScientificSynthesis(
    system,

    {
      interfaces:
        system.interfaces
          .filter(
            (item) =>
              item.id !== interfaceId,
          )
          .map(
            interfaceToInput,
          ),
    },

    spatial,

    simulations,
  );
}

/* ==========================================================
   FOUNDER DECISION

   This function records a decision.

   It does not authenticate the caller.

   The application layer must enforce
   founder authorization before invoking
   this operation.

   No automatic archive write occurs.
========================================================== */

export function recordFounderSynthesisDecision(
  system: ScientificSynthesis,

  decision: FounderSynthesisDecision,

  rationale: string,
): ScientificSynthesis {
  const integrity =
    validateSynthesisIntegrity(
      system,
    );

  if (!integrity.valid) {
    throw new Error(
      "Cannot record a decision for an invalid synthesis.",
    );
  }

  const permitted:
    FounderSynthesisDecision[] = [
      "unreviewed",

      "selected-for-investigation",

      "revision-requested",

      "rejected",

      "selected-for-archive",
    ];

  if (!permitted.includes(decision)) {
    throw new Error(
      "Invalid founder decision.",
    );
  }

  const reason =
    text(rationale);

  if (
    decision !== "unreviewed" &&

    !reason
  ) {
    throw new Error(
      "A founder decision requires a rationale.",
    );
  }

  const {
    fingerprint: _fingerprint,

    ...body
  } = system;

  return finalizeSynthesis({
    ...clone(body),

    founder: {
      decision,

      rationale:
        decision === "unreviewed"

          ? ""

          : reason,

      decidedAt:
        decision === "unreviewed"

          ? null

          : new Date().toISOString(),

      decisionAuthority:
        "founder",

      automaticApproval:
        false,

      automaticPublication:
        false,

      automaticDeployment:
        false,
    },
  });
}

/* ==========================================================
   AUTOMATIC CANDIDATE GENERATION
========================================================== */

interface AutomaticCandidate {
  id: string;

  source: SpatialObject;

  target: SpatialObject;

  rule: SynthesisRule;
}

function discoveryIds(
  object: SpatialObject,
): string[] {
  return unique(
    object.sources
      .filter(
        (source) =>
          source.kind === "discovery",
      )
      .map(
        (source) =>
          source.id,
      ),
  );
}

function shareDiscovery(
  first: SpatialObject,

  second: SpatialObject,
): boolean {
  const firstIds =
    new Set(
      discoveryIds(first),
    );

  return discoveryIds(second).some(
    (id) =>
      firstIds.has(id),
  );
}

function hasSignalTraceability(
  object: SpatialObject,
): boolean {
  return object.sources.some(
    (source) =>
      source.signalIds.length > 0,
  );
}

function createAutomaticCandidates(
  objects: SpatialObject[],
): AutomaticCandidate[] {
  const result:
    AutomaticCandidate[] = [];

  const seen =
    new Set<string>();

  const perRuleLimit =
    Math.max(
      1,

      Math.floor(
        SYNTHESIS_CONFIG.maximumAutomaticCandidates /
        SYNTHESIS_RULES.length,
      ),
    );

  for (const rule of SYNTHESIS_RULES) {
    const sources =
      objects.filter(
        (object) =>
          object.modelFamilies.includes(
            rule.sourceFamily,
          ),
      );

    const targets =
      objects.filter(
        (object) =>
          object.modelFamilies.includes(
            rule.targetFamily,
          ),
      );

    let count = 0;

    for (const source of sources) {
      if (count >= perRuleLimit) {
        break;
      }

      for (const target of targets) {
        if (count >= perRuleLimit) {
          break;
        }

        if (
          source.id === target.id ||

          shareDiscovery(
            source,

            target,
          )
        ) {
          continue;
        }

        const pair =
          rule.sourceFamily ===
            rule.targetFamily

            ? [
                source.id,

                target.id,
              ].sort()

            : [
                source.id,

                target.id,
              ];

        const id =
          stableId(
            "genesis-synthesis-candidate",

            rule.id,

            ...pair,
          );

        if (seen.has(id)) {
          continue;
        }

        seen.add(id);

        result.push({
          id,

          source,

          target,

          rule,
        });

        count++;

        if (
          result.length >=
          SYNTHESIS_CONFIG.maximumAutomaticCandidates
        ) {
          return result;
        }
      }
    }
  }

  return result;
}

/* ==========================================================
   COLLECTION GENERATION
========================================================== */

export function createSynthesisCollection(
  spatial: SpatialCollection,

  simulations: SimulationCollection =
    createSimulationCollection(
      spatial,
    ),
): SynthesisCollection {
  const revision =
    createRevision(
      spatial,

      simulations,
    );

  const objects =
    spatial.objects
      .filter(
        (object) =>
          object.capabilities.synthesize &&

          object.capabilities.render &&

          object.origin !== "composition" &&

          hasSignalTraceability(
            object,
          ),
      )
      .slice(
        0,

        SYNTHESIS_CONFIG.maximumCandidateObjects,
      );

  const candidates =
    createAutomaticCandidates(
      objects,
    );

  const systems:
    ScientificSynthesis[] = [];

  const warnings: string[] = [
    ...spatial.warnings,

    ...simulations.warnings,
  ];

  let rejectedCandidates = 0;

  let evaluatedCandidates = 0;

  const perRuleCounts =
    new Map<string, number>();

  const maximumPerRule =
    Math.max(
      1,

      Math.ceil(
        SYNTHESIS_CONFIG.maximumSystems /
        SYNTHESIS_RULES.length,
      ),
    );

  for (const candidate of candidates) {
    if (
      systems.length >=
      SYNTHESIS_CONFIG.maximumSystems
    ) {
      break;
    }

    if (
      (
        perRuleCounts.get(
          candidate.rule.id,
        ) || 0
      ) >= maximumPerRule
    ) {
      continue;
    }

    evaluatedCandidates++;

    try {
      const sourceId =
        stableId(
          candidate.id,

          "source",
        );

      const targetId =
        stableId(
          candidate.id,

          "target",
        );

      const system =
        createScientificSynthesis(
          {
            title:
              `${candidate.rule.title} — ${candidate.source.title} / ${candidate.target.title}`,

            objective:
              candidate.rule.objective,

            origin:
              "genesis-generated",

            components: [
              {
                instanceId:
                  sourceId,

                object:
                  candidate.source,
              },

              {
                instanceId:
                  targetId,

                object:
                  candidate.target,
              },
            ],

            automaticInterfaces:
              true,

            layout:
              "linear",

            spacing:
              SYNTHESIS_CONFIG.defaultSpacing,
          },

          spatial,

          simulations,
        );

      /*
       * Automatic functional synthesis
       * requires at least one admissible
       * source-to-target interface.
       */

      const expectedConnection =
        system.interfaces.some(
          (item) =>
            item.sourceComponentId ===
              sourceId &&

            item.targetComponentId ===
              targetId &&

            admissibleInterface(
              item,
            ),
        );

      if (!expectedConnection) {
        rejectedCandidates++;

        warnings.push(
          `${candidate.id}: No admissible proposed interface for the selected synthesis rule.`,
        );

        continue;
      }

      systems.push(
        system,
      );

      perRuleCounts.set(
        candidate.rule.id,

        (
          perRuleCounts.get(
            candidate.rule.id,
          ) || 0
        ) + 1,
      );
    } catch (error) {
      rejectedCandidates++;

      warnings.push(
        `${candidate.id}: ${
          error instanceof Error

            ? error.message

            : "Scientific synthesis failed."
        }`,
      );
    }
  }

  systems.sort(
    (first, second) =>
      second.assessment.explorationPriority -

      first.assessment.explorationPriority ||

      first.id.localeCompare(
        second.id,
      ),
  );

  if (systems.length === 0) {
    warnings.push(
      "No admissible automatic synthesis candidate was generated from the current source revision.",
    );
  }

  const fingerprint =
    evidenceHash(
      JSON.stringify({
        engineVersion:
          SYNTHESIS_CONFIG.engineVersion,

        revision,

        systems:
          systems.map(
            (system) => [
              system.id,

              system.fingerprint,
            ],
          ),
      }),
    );

  return {
    schemaVersion:
      1,

    engineVersion:
      SYNTHESIS_CONFIG.engineVersion,

    fingerprint,

    ...revision,

    systems,

    statistics: {
      candidateObjects:
        objects.length,

      evaluatedCandidates,

      systems:
        systems.length,

      components:
        systems.reduce(
          (total, system) =>
            total +
            system.components.length,

          0,
        ),

      interfaces:
        systems.reduce(
          (total, system) =>
            total +
            system.interfaces.length,

          0,
        ),

      hypotheses:
        systems.reduce(
          (total, system) =>
            total +
            system.hypotheses.length,

          0,
        ),

      referenceExperiments:
        systems.reduce(
          (total, system) =>
            total +
            system.simulation.referenceExperimentCount,

          0,
        ),

      rejectedCandidates,

      crossDomainSystems:
        systems.filter(
          (system) =>
            system.kind ===
            "cross-domain-system",
        ).length,
    },

    warnings:
      unique(warnings),

    error:
      spatial.error ||
      simulations.error,
  };
}

/* ==========================================================
   COMPLETE GENESIS PIPELINE

   Load Discovery once.

   Every subsequent collection derives
   from the same source revision.
========================================================== */

export interface GenesisSynthesisPipeline {
  discoveries: DiscoveryCollection;

  inventions: InventionCollection;

  spatial: SpatialCollection;

  simulations: SimulationCollection;

  synthesis: SynthesisCollection;
}

export async function loadGenesisSynthesisPipeline():
  Promise<GenesisSynthesisPipeline> {
  const discoveries =
    await loadGenesisDiscoveries();

  const inventions =
    createInventionCollection(
      discoveries,
    );

  const spatial =
    createSpatialCollection(
      discoveries,

      inventions,
    );

  const simulations =
    createSimulationCollection(
      spatial,
    );

  const synthesis =
    createSynthesisCollection(
      spatial,

      simulations,
    );

  return {
    discoveries,

    inventions,

    spatial,

    simulations,

    synthesis,
  };
}

export async function loadGenesisSyntheses():
  Promise<SynthesisCollection> {
  const pipeline =
    await loadGenesisSynthesisPipeline();

  return pipeline.synthesis;
}

/* ==========================================================
   COLLECTION ACCESS
========================================================== */

export function getSynthesisById(
  collection: SynthesisCollection,

  id: string,
): ScientificSynthesis | undefined {
  return collection.systems.find(
    (system) =>
      system.id === id,
  );
}

export function getSynthesesByKind(
  collection: SynthesisCollection,

  kind: SynthesisKind,
): ScientificSynthesis[] {
  return collection.systems.filter(
    (system) =>
      system.kind === kind,
  );
}

export function getSynthesesBySignal(
  collection: SynthesisCollection,

  signalId: string,
): ScientificSynthesis[] {
  return collection.systems.filter(
    (system) =>
      system.signalIds.includes(
        signalId,
      ),
  );
}

export function getSynthesesByDiscovery(
  collection: SynthesisCollection,

  discoveryId: string,
): ScientificSynthesis[] {
  return collection.systems.filter(
    (system) =>
      system.sources.some(
        (source) =>
          source.kind === "discovery" &&

          source.id === discoveryId,
      ),
  );
}

export function getSynthesesByInvention(
  collection: SynthesisCollection,

  inventionId: string,
): ScientificSynthesis[] {
  return collection.systems.filter(
    (system) =>
      system.sources.some(
        (source) =>
          source.kind === "invention" &&

          source.id === inventionId,
      ),
  );
}

export function getSynthesesBySpatialObject(
  collection: SynthesisCollection,

  spatialObjectId: string,
): ScientificSynthesis[] {
  return collection.systems.filter(
    (system) =>
      system.components.some(
        (component) =>
          component.spatialObjectId ===
          spatialObjectId,
      ),
  );
}

export function getSynthesesByFounderDecision(
  collection: SynthesisCollection,

  decision: FounderSynthesisDecision,
): ScientificSynthesis[] {
  return collection.systems.filter(
    (system) =>
      system.founder.decision ===
      decision,
  );
}

/* ==========================================================
   SEARCH
========================================================== */

export function searchSyntheses(
  collection: SynthesisCollection,

  query: string,
): ScientificSynthesis[] {
  const terms =
    unique(
      query
        .slice(0, 500)
        .normalize("NFKC")
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    ).slice(0, 10);

  if (terms.length === 0) {
    return collection.systems;
  }

  return collection.systems.filter(
    (system) => {
      const content = [
        system.title,

        system.objective,

        system.kind,

        system.status,

        ...system.modelFamilies,

        ...system.sources.map(
          (source) =>
            source.title,
        ),

        ...system.components.map(
          (component) =>
            component.title,
        ),

        ...system.interfaces.map(
          (item) =>
            item.name,
        ),

        ...system.hypotheses.map(
          (hypothesis) =>
            hypothesis.expectedCapability,
        ),
      ]
        .join(" ")
        .normalize("NFKC")
        .toLowerCase();

      return terms.every(
        (term) =>
          content.includes(term),
      );
    },
  );
}

/* ==========================================================
   SYSTEM INSPECTION
========================================================== */

export interface SynthesisInspection {
  systemId: string;

  fingerprint: string;

  title: string;

  kind: SynthesisKind;

  status: SynthesisStatus;

  sourceCount: number;

  signalCount: number;

  componentCount: number;

  portCount: number;

  interfaceCount: number;

  admissibleInterfaceCount: number;

  unresolvedInterfaceCount: number;

  incompatibleInterfaceCount: number;

  isolatedComponentCount: number;

  circularDependencyCount: number;

  hypothesisCount: number;

  verificationStepCount: number;

  referenceExperimentCount: number;

  visualOverlapCount: number;

  explorationPriority: number;

  founderDecision: FounderSynthesisDecision;

  integratedModelAvailable: false;

  scientificallyValidated: false;

  engineeringValidated: false;

  blockers: string[];
}

export function inspectScientificSynthesis(
  system: ScientificSynthesis,
): SynthesisInspection {
  return {
    systemId:
      system.id,

    fingerprint:
      system.fingerprint,

    title:
      system.title,

    kind:
      system.kind,

    status:
      system.status,

    sourceCount:
      system.sources.length,

    signalCount:
      system.signalIds.length,

    componentCount:
      system.components.length,

    portCount:
      system.components.reduce(
        (total, component) =>
          total +
          component.ports.length,

        0,
      ),

    interfaceCount:
      system.interfaces.length,

    admissibleInterfaceCount:
      system.topology.admissibleInterfaceCount,

    unresolvedInterfaceCount:
      system.assessment.unresolvedInterfaces,

    incompatibleInterfaceCount:
      system.assessment.incompatibleInterfaces,

    isolatedComponentCount:
      system.topology.isolatedComponentIds.length,

    circularDependencyCount:
      system.topology.circularDependencyGroups.length,

    hypothesisCount:
      system.hypotheses.length,

    verificationStepCount:
      system.verificationPlan.length,

    referenceExperimentCount:
      system.simulation.referenceExperimentCount,

    visualOverlapCount:
      system.assessment.visualOverlapCount,

    explorationPriority:
      system.assessment.explorationPriority,

    founderDecision:
      system.founder.decision,

    integratedModelAvailable:
      false,

    scientificallyValidated:
      false,

    engineeringValidated:
      false,

    blockers:
      [...system.assessment.blockers],
  };
}

/* ==========================================================
   SYNTHESIS INTEGRITY

   Internal consistency verification.

   Not physical validation.
   Not authentication.
   Not a complete untrusted JSON parser.
========================================================== */

export interface SynthesisIntegrity {
  valid: boolean;

  errors: string[];
}

export function validateSynthesisIntegrity(
  system: ScientificSynthesis,
): SynthesisIntegrity {
  const errors: string[] = [];

  if (
    system.schemaVersion !==
    SYNTHESIS_CONFIG.schemaVersion
  ) {
    errors.push(
      "Unsupported synthesis schema.",
    );
  }

  if (
    system.components.length < 2 ||

    system.components.length >
      SYNTHESIS_CONFIG.maximumComponents
  ) {
    errors.push(
      "Invalid component count.",
    );
  }

  if (
    system.interfaces.length >
    SYNTHESIS_CONFIG.maximumInterfaces
  ) {
    errors.push(
      "Interface limit exceeded.",
    );
  }

  if (
    system.hypotheses.length >
    SYNTHESIS_CONFIG.maximumHypotheses
  ) {
    errors.push(
      "Hypothesis limit exceeded.",
    );
  }

  const components =
    new Map(
      system.components.map(
        (component) => [
          component.id,

          component,
        ],
      ),
    );

  if (
    components.size !==
    system.components.length
  ) {
    errors.push(
      "Duplicate component identifiers.",
    );
  }

  const interfaceIds =
    new Set(
      system.interfaces.map(
        (item) =>
          item.id,
      ),
    );

  if (
    interfaceIds.size !==
    system.interfaces.length
  ) {
    errors.push(
      "Duplicate interface identifiers.",
    );
  }

  let portCount = 0;

  for (const component of system.components) {
    portCount +=
      component.ports.length;

    if (
      component.spatialObjectId !==
        component.sourceObject.id ||

      component.spatialFingerprint !==
        component.sourceObject.fingerprint
    ) {
      errors.push(
        `Source revision mismatch: ${component.id}`,
      );
    }

    const integrity =
      validateSpatialIntegrity(
        component.sourceObject,
      );

    if (!integrity.valid) {
      errors.push(
        `Invalid component geometry: ${component.id}`,
      );
    }

    const portIds =
      new Set(
        component.ports.map(
          (port) => port.id,
        ),
      );

    if (
      portIds.size !==
      component.ports.length
    ) {
      errors.push(
        `Duplicate component ports: ${component.id}`,
      );
    }

    for (const port of component.ports) {
      if (
        port.componentId !==
        component.id
      ) {
        errors.push(
          `Port ownership mismatch: ${port.id}`,
        );
      }

      if (
        port.direction !== "input" &&

        port.direction !== "output"
      ) {
        errors.push(
          `Invalid port direction: ${port.id}`,
        );
      }

      const values = [
        port.nominalValue,

        port.minimum,

        port.maximum,
      ];

      if (
        values.some(
          (value) =>
            value !== null &&

            !Number.isFinite(value),
        )
      ) {
        errors.push(
          `Invalid port value: ${port.id}`,
        );
      }

      if (
        port.minimum !== null &&

        port.maximum !== null &&

        port.minimum > port.maximum
      ) {
        errors.push(
          `Invalid port range: ${port.id}`,
        );
      }

      if (
        port.nominalValue !== null &&

        (
          (
            port.minimum !== null &&

            port.nominalValue <
              port.minimum
          ) ||

          (
            port.maximum !== null &&

            port.nominalValue >
              port.maximum
          )
        )
      ) {
        errors.push(
          `Nominal port value outside range: ${port.id}`,
        );
      }

      if (
        port.physicallyValidated !== false
      ) {
        errors.push(
          "Unsupported physical validation claim.",
        );
      }
    }

    for (
      const experiment
      of component.simulationExperiments
    ) {
      if (
        !verifySimulationSpatialRevision(
          component.sourceObject,

          experiment,
        )
      ) {
        errors.push(
          `Simulation revision mismatch: ${component.id}`,
        );
      }
    }

    if (
      component.physicallyValidated !== false
    ) {
      errors.push(
        "Unsupported component validation claim.",
      );
    }
  }

  if (
    portCount >
    SYNTHESIS_CONFIG.maximumPorts
  ) {
    errors.push(
      "Port limit exceeded.",
    );
  }

  for (const item of system.interfaces) {
    const source =
      components.get(
        item.sourceComponentId,
      );

    const target =
      components.get(
        item.targetComponentId,
      );

    if (
      !source ||

      !target ||

      source.id === target.id
    ) {
      errors.push(
        `Invalid interface endpoints: ${item.id}`,
      );

      continue;
    }

    const sourcePort =
      source.ports.find(
        (port) =>
          port.id === item.sourcePortId,
      );

    const targetPort =
      target.ports.find(
        (port) =>
          port.id === item.targetPortId,
      );

    if (
      !sourcePort ||

      !targetPort
    ) {
      errors.push(
        `Unresolved interface ports: ${item.id}`,
      );

      continue;
    }

    const expected =
      analyzeSynthesisCompatibility(
        sourcePort,

        targetPort,
      );

    if (
      JSON.stringify(expected) !==

      JSON.stringify(
        item.compatibility,
      )
    ) {
      errors.push(
        `Interface compatibility mismatch: ${item.id}`,
      );
    }

    if (
      item.physicallyConnected !== false ||

      item.validated !== false
    ) {
      errors.push(
        "Unsupported interface validation claim.",
      );
    }
  }

  const spatialIntegrity =
    validateSpatialIntegrity(
      system.spatialObject,
    );

  if (!spatialIntegrity.valid) {
    errors.push(
      ...spatialIntegrity.errors,
    );
  }

  for (const item of system.interfaces) {
    const edges =
      system.spatialObject.geometry.edges.filter(
        (edge) =>
          edge.kind ===
            "proposed-interface" &&

          edge.sourceReferenceId ===
            item.id,
      );

    if (
      item.enabled &&

      edges.length !== 1
    ) {
      errors.push(
        `Missing or duplicate interface geometry: ${item.id}`,
      );
    }

    if (
      !item.enabled &&

      edges.length !== 0
    ) {
      errors.push(
        `Disabled interface remains in geometry: ${item.id}`,
      );
    }
  }

  for (const hypothesis of system.hypotheses) {
    if (
      hypothesis.componentIds.some(
        (id) =>
          !components.has(id),
      ) ||

      hypothesis.interfaceIds.some(
        (id) =>
          !interfaceIds.has(id),
      )
    ) {
      errors.push(
        `Unresolved hypothesis reference: ${hypothesis.id}`,
      );
    }

    if (
      hypothesis.tested !== false ||

      hypothesis.validated !== false
    ) {
      errors.push(
        "Unsupported hypothesis validation claim.",
      );
    }
  }

  try {
    const expectedTopology =
      analyzeSynthesisTopology(
        system.components,

        system.interfaces,
      );

    if (
      JSON.stringify(
        expectedTopology,
      ) !==

      JSON.stringify(
        system.topology,
      )
    ) {
      errors.push(
        "Synthesis topology mismatch.",
      );
    }

    const expectedOverlaps =
      analyzeSynthesisOverlap(
        system.spatialObject,

        system.components,
      );

    if (
      JSON.stringify(
        expectedOverlaps,
      ) !==

      JSON.stringify(
        system.overlaps,
      )
    ) {
      errors.push(
        "Synthesis overlap mismatch.",
      );
    }

    const expectedAssessment =
      assessSynthesis(
        system.components,

        system.interfaces,

        expectedTopology,

        expectedOverlaps,
      );

    if (
      JSON.stringify(
        expectedAssessment,
      ) !==

      JSON.stringify(
        system.assessment,
      )
    ) {
      errors.push(
        "Synthesis assessment mismatch.",
      );
    }
  } catch {
    errors.push(
      "Unable to verify synthesis topology.",
    );
  }

  const expectedSignals =
    unique(
      system.sources.flatMap(
        (source) =>
          source.signalIds,
      ),
    ).sort();

  const actualSignals =
    [...system.signalIds].sort();

  if (
    actualSignals.length === 0 ||

    JSON.stringify(expectedSignals) !==

    JSON.stringify(actualSignals)
  ) {
    errors.push(
      "Signal traceability mismatch.",
    );
  }

  if (
    system.simulation.referenceExperimentCount !==
    system.simulation.referenceExperiments.length
  ) {
    errors.push(
      "Simulation experiment count mismatch.",
    );
  }

  const expectedExperiments =
    new Set(
      system.components.flatMap(
        (component) =>
          component.simulationExperiments.map(
            (experiment) =>
              evidenceHash(
                JSON.stringify(experiment),
              ),
          ),
      ),
    );

  const actualExperiments =
    new Set(
      system.simulation.referenceExperiments.map(
        (experiment) =>
          evidenceHash(
            JSON.stringify(experiment),
          ),
      ),
    );

  if (
    expectedExperiments.size !==
      actualExperiments.size ||

    actualExperiments.size !==
      system.simulation.referenceExperiments.length ||

    Array.from(
      expectedExperiments,
    ).some(
      (fingerprint) =>
        !actualExperiments.has(
          fingerprint,
        ),
    )
  ) {
    errors.push(
      "Reference experiment provenance mismatch.",
    );
  }

  if (
    system.scientificallyValidated !== false ||

    system.engineeringValidated !== false ||

    system.deploymentAuthorized !== false ||

    system.simulation.integratedModelAvailable !== false ||

    system.simulation.coupledSimulationExecutable !== false ||

    system.simulation.integratedResultAvailable !== false ||

    system.simulation.sourceCalibrated !== false ||

    system.capabilities.simulateIntegratedSystem !== false ||

    system.capabilities.deploy !== false ||

    system.founder.automaticApproval !== false ||

    system.founder.automaticPublication !== false ||

    system.founder.automaticDeployment !== false
  ) {
    errors.push(
      "Unsupported validation or authorization claim.",
    );
  }

  if (
    system.verificationPlan.some(
      (step) =>
        step.completed !== false,
    )
  ) {
    errors.push(
      "Unsupported verification completion claim.",
    );
  }

  const {
    fingerprint,

    ...body
  } = system;

  if (
    fingerprint !==

    evidenceHash(
      JSON.stringify(body),
    )
  ) {
    errors.push(
      "Synthesis fingerprint mismatch.",
    );
  }

  return {
    valid:
      errors.length === 0,

    errors:
      unique(errors),
  };
}

/* ==========================================================
   PORTABLE SNAPSHOT

   Complete architecture preservation.

   Includes:
   - Source revision
   - Source geometries
   - Component definitions
   - Functional ports
   - Proposed interfaces
   - Reference experiments
   - Hypotheses
   - Verification plan
   - Founder decision

   No filesystem write.
   No database.
   No cloud storage.
========================================================== */

export interface SynthesisSnapshot {
  format:
    "archenova.genesis.synthesis";

  schemaVersion: 1;

  engineVersion: string;

  exportedAt: string;

  fingerprint: string;

  system: ScientificSynthesis;
}

export function createSynthesisSnapshot(
  system: ScientificSynthesis,
): SynthesisSnapshot {
  const integrity =
    validateSynthesisIntegrity(
      system,
    );

  if (!integrity.valid) {
    throw new Error(
      `Invalid synthesis: ${integrity.errors.join("; ")}`,
    );
  }

  const portableSystem =
    clone(system);

  const serialized =
    JSON.stringify(
      portableSystem,
    );

  if (
    Buffer.byteLength(
      serialized,

      "utf8",
    ) >
    SYNTHESIS_CONFIG.maximumSnapshotBytes
  ) {
    throw new Error(
      "Synthesis snapshot exceeds the permitted size.",
    );
  }

  return {
    format:
      "archenova.genesis.synthesis",

    schemaVersion:
      1,

    engineVersion:
      SYNTHESIS_CONFIG.engineVersion,

    exportedAt:
      new Date().toISOString(),

    fingerprint:
      evidenceHash(
        serialized,
      ),

    system:
      portableSystem,
  };
}

export function serializeScientificSynthesis(
  system: ScientificSynthesis,
): string {
  const serialized =
    JSON.stringify(
      createSynthesisSnapshot(
        system,
      ),

      null,

      2,
    );

  if (
    Buffer.byteLength(
      serialized,

      "utf8",
    ) >
    SYNTHESIS_CONFIG.maximumSnapshotBytes
  ) {
    throw new Error(
      "Serialized synthesis exceeds the permitted size.",
    );
  }

  return serialized;
}

/* ==========================================================
   FOUNDER ARCHIVE READINESS

   Selection is a prerequisite for the
   future Founder Archive operation.

   It does not itself write a file or
   establish scientific validation.
========================================================== */

export interface SynthesisArchiveReadiness {
  systemId: string;

  fingerprint: string;

  integrityValid: boolean;

  founderSelected: boolean;

  portable: boolean;

  eligibleForArchive: boolean;

  scientificallyValidated: false;

  blockers: string[];
}

export function inspectSynthesisArchiveReadiness(
  system: ScientificSynthesis,
): SynthesisArchiveReadiness {
  const integrity =
    validateSynthesisIntegrity(
      system,
    );

  const founderSelected =
    system.founder.decision ===
      "selected-for-archive" &&

    system.founder.decidedAt !== null &&

    system.founder.rationale.trim().length > 0;

  let portable = false;

  const blockers =
    [...integrity.errors];

  if (integrity.valid) {
    try {
      serializeScientificSynthesis(
        system,
      );

      portable = true;
    } catch (error) {
      blockers.push(
        error instanceof Error

          ? error.message

          : "Portable snapshot generation failed.",
      );
    }
  }

  if (!founderSelected) {
    blockers.push(
      "The architecture has not been explicitly selected for archive by the founder.",
    );
  }

  return {
    systemId:
      system.id,

    fingerprint:
      system.fingerprint,

    integrityValid:
      integrity.valid,

    founderSelected,

    portable,

    eligibleForArchive:
      integrity.valid &&

      founderSelected &&

      portable,

    scientificallyValidated:
      false,

    blockers:
      unique(blockers),
  };
}

/* ==========================================================
   END OF STAGE 05

   Scientific knowledge
     ↓
   Functional architecture
     ↓
   Proposed integrated capability
     ↓
   Independent verification
     ↓
   Founder-controlled preservation

   Reality retains veto.
========================================================== */