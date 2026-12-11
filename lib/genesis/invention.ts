import "server-only";

import {
  evidenceHash,
} from "./signal";

import {
  loadGenesisDiscoveries,
  type ScientificDiscovery,
  type DiscoveryCollection,
  type DiscoveryRelationship,
  type DiscoveryStructure,
  type DiscoveryVariable,
  type DiscoveryEvidence,
  type ScientificPrinciple,
  type ModelFamily,
  type StructureKind,
} from "./discovery";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 02 — AUTONOMOUS INVENTION

   Scientific Discovery
     ↓
   Mechanism Analysis
     ↓
   Structural Complementarity
     ↓
   Variable Compatibility
     ↓
   Unresolved Possibilities
     ↓
   Hypothesis Generation
     ↓
   Technical Architecture
     ↓
   Verification Design
     ↓
   Invention Object

   Originality is not established by combination.
   Compatibility is not established by resemblance.
   Possibility is not established by representation.
========================================================== */


/* ==========================================================
   CONFIGURATION
========================================================== */

export const INVENTION_CONFIG = {
  schemaVersion: 1,

  engineVersion: "1.0.0",

  maximumDiscoveries: 200,

  maximumInventions: 100,

  maximumPairCandidates: 400,

  maximumInventionsPerDiscovery: 5,

  maximumSources: 3,

  maximumComponents: 32,

  maximumInterfaces: 48,

  maximumVariables: 48,

  maximumHypotheses: 6,

  maximumQuestions: 16,

  maximumVerificationSteps: 12,

  minimumRelationshipScore: 0.12,

  minimumIntegrationScore: 0.2,
} as const;


/* ==========================================================
   INVENTION TYPES
========================================================== */

export type InventionKind =
  | "parameter-exploration"
  | "mechanism-transfer"
  | "structural-integration"
  | "problem-driven";

export type InventionStatus =
  | "exploratory"
  | "hypothesis-candidate"
  | "architecture-candidate";

export type CompatibilityStatus =
  | "dimension-compatible"
  | "dimension-incompatible"
  | "semantic-review-required"
  | "unknown";

export type InterfaceKind =
  | "energy"
  | "material"
  | "information"
  | "mechanical"
  | "field"
  | "thermal"
  | "biological"
  | "reference"
  | "unresolved";

export type VerificationKind =
  | "source-verification"
  | "mechanism-verification"
  | "dimensional-verification"
  | "structural-verification"
  | "reference-experiment"
  | "comparative-experiment"
  | "integration-experiment"
  | "falsification"
  | "safety-review";

export type ComponentRole =
  | "source"
  | "input"
  | "transformation"
  | "transport"
  | "storage"
  | "control"
  | "output"
  | "measurement"
  | "boundary"
  | "unresolved";

export type MechanismFamily =
  | "transport"
  | "oscillation"
  | "field-interaction"
  | "energy-conversion"
  | "spatial-organization"
  | "state-evolution"
  | "network-organization"
  | "biological-organization"
  | "unresolved";


/* ==========================================================
   INVENTION SOURCE
========================================================== */

export interface InventionSource {
  discoveryId: string;

  discoveryFingerprint: string;

  title: string;

  domain: string;

  phenomenon: string;

  modelFamily: ModelFamily;

  evidence: DiscoveryEvidence[];

  principles: ScientificPrinciple[];
}


/* ==========================================================
   MECHANISM ANALYSIS
========================================================== */

export interface InventionMechanism {
  id: string;

  discoveryId: string;

  family: MechanismFamily;

  modelFamily: ModelFamily;

  name: string;

  equation: string | null;

  assumptions: string[];

  limitations: string[];

  sourceVerified: false;

  applicabilityVerified: false;
}

export interface MechanismCompatibility {
  firstMechanismId: string;

  secondMechanismId: string;

  sharedFamily: boolean;

  sameModelFamily: boolean;

  sharedConcepts: string[];

  potentialTransfer: string;

  requiredConditions: string[];

  score: number;

  equivalent: false;

  validated: false;
}


/* ==========================================================
   DIMENSIONAL ANALYSIS

   SI base dimensions:

   M  = Mass
   L  = Length
   T  = Time
   I  = Electric current
   Θ  = Temperature
   N  = Amount of substance

   This is a bounded unit registry,
   not a general-purpose unit parser.
========================================================== */

export type DimensionVector = [
  number,
  number,
  number,
  number,
  number,
  number,
];

export interface UnitDefinition {
  unit: string;

  dimension: DimensionVector;

  scale: number;

  offset: number;

  semanticClass: string;
}

export interface VariableCompatibility {
  id: string;

  firstDiscoveryId: string;

  secondDiscoveryId: string;

  firstVariableId: string;

  secondVariableId: string;

  firstName: string;

  secondName: string;

  firstUnit: string;

  secondUnit: string;

  status: CompatibilityStatus;

  sameDimension: boolean | null;

  sameSemanticClass: boolean | null;

  conversionAvailable: boolean;

  conversion: {
    scale: number;

    offset: number;
  } | null;

  requirements: string[];

  physicallyCompatible: false;

  validated: false;
}


/* ==========================================================
   TECHNICAL ARCHITECTURE
========================================================== */

export interface InventionComponent {
  id: string;

  discoveryId: string | null;

  sourceStructureId: string | null;

  name: string;

  kind: StructureKind;

  role: ComponentRole;

  description: string;

  origin:
    | "discovery-reference"
    | "genesis-proposal";

  evidenceIds: string[];

  geometryVerified: false;

  physicallyVerified: false;
}

export interface InventionInterface {
  id: string;

  sourceComponentId: string;

  targetComponentId: string;

  kind: InterfaceKind;

  name: string;

  description: string;

  variableCompatibilityIds: string[];

  requiredConditions: string[];

  origin:
    | "discovery-reference"
    | "genesis-proposal";

  compatibilityVerified: false;

  physicallyConnected: false;
}

export interface InventionArchitecture {
  id: string;

  title: string;

  components: InventionComponent[];

  interfaces: InventionInterface[];

  sourceDiscoveryIds: string[];

  systemBoundary: string;

  assumptions: string[];

  limitations: string[];

  geometryVerified: false;

  physicallyRealizable: false;

  validated: false;
}


/* ==========================================================
   INVENTION VARIABLES
========================================================== */

export interface InventionVariable {
  id: string;

  discoveryId: string | null;

  sourceVariableId: string | null;

  name: string;

  symbol: string;

  unit: string;

  role:
    | "input"
    | "state"
    | "output"
    | "parameter"
    | "constraint";

  value: number | null;

  description: string;

  required: boolean;

  origin:
    | "discovery-reference"
    | "genesis-proposal";

  validated: false;
}


/* ==========================================================
   SCIENTIFIC HYPOTHESES
========================================================== */

export interface InventionHypothesis {
  id: string;

  title: string;

  statement: string;

  independentVariables: string[];

  dependentVariables: string[];

  controlledVariables: string[];

  predictedObservation: string;

  nullHypothesis: string;

  falsificationCondition: string;

  verificationRequirements: string[];

  evidenceIds: string[];

  tested: false;

  validated: false;
}


/* ==========================================================
   VERIFICATION DESIGN
========================================================== */

export interface VerificationStep {
  id: string;

  order: number;

  kind: VerificationKind;

  title: string;

  action: string;

  requiredInputs: string[];

  acceptanceCondition: string;

  failureCondition: string;

  completed: false;
}


/* ==========================================================
   INVENTION ASSESSMENT

   These scores are heuristic priorities.

   They are not:
   - probabilities of scientific truth
   - technology readiness levels
   - safety certifications
   - measures of demonstrated novelty
========================================================== */

export interface InventionAssessment {
  mechanismAffinity: number;

  structuralComplementarity: number;

  dimensionalAffinity: number;

  unresolvedOpportunity: number;

  sourceTraceability: number;

  explorationPriority: number;

  noveltyVerified: false;

  feasibilityVerified: false;

  safetyVerified: false;

  publicValueVerified: false;
}


/* ==========================================================
   COMMON INVENTION OBJECT
========================================================== */

export interface ScientificInvention {
  schemaVersion: 1;

  engineVersion: string;

  id: string;

  fingerprint: string;

  title: string;

  kind: InventionKind;

  status: InventionStatus;

  objective: string;

  sources: InventionSource[];

  evidence: DiscoveryEvidence[];

  mechanisms: InventionMechanism[];

  mechanismCompatibility:
    MechanismCompatibility[];

  variableCompatibility:
    VariableCompatibility[];

  architecture: InventionArchitecture;

  variables: InventionVariable[];

  hypotheses: InventionHypothesis[];

  verificationPlan: VerificationStep[];

  unresolvedQuestions: string[];

  assumptions: string[];

  limitations: string[];

  assessment: InventionAssessment;

  capabilities: {
    construct: boolean;

    simulate: boolean;

    synthesize: boolean;

    archive: boolean;
  };

  simulation: {
    referenceModelFamilies: ModelFamily[];

    referenceExperimentCandidate: boolean;

    integratedModelAvailable: false;

    executable: false;

    sourceCalibrated: false;
  };

  originalInventionVerified: false;

  scientificallyValidated: false;

  engineeringValidated: false;
}


/* ==========================================================
   INVENTION COLLECTION
========================================================== */

export interface InventionCollection {
  schemaVersion: 1;

  engineVersion: string;

  fingerprint: string;

  discoveryFingerprint: string;

  signalFingerprint: string;

  signalUpdatedAt: string | null;

  inventions: ScientificInvention[];

  statistics: {
    discoveries: number;

    eligibleDiscoveries: number;

    inventions: number;

    parameterExplorations: number;

    mechanismTransfers: number;

    structuralIntegrations: number;

    problemDrivenInventions: number;

    components: number;

    interfaces: number;

    hypotheses: number;

    variableComparisons: number;

    referenceExperimentCandidates: number;
  };

  error: string | null;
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

function normalize(
  value: string,
): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function clamp01(
  value: number,
): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(
    0,
    Math.min(1, value),
  );
}

function roundScore(
  value: number,
): number {
  return Math.round(
    clamp01(value) * 10000,
  ) / 10000;
}

function normalizeUnit(
  unit: string,
): string {
  return unit
    .normalize("NFKC")
    .replace(/[μµ]/g, "µ")
    .replace(/\s+/g, "");
}

function sameDimension(
  first: DimensionVector,
  second: DimensionVector,
): boolean {
  return first.every(
    (value, index) =>
      value === second[index],
  );
}

function intersection<T>(
  first: readonly T[],
  second: readonly T[],
): T[] {
  const values = new Set(second);

  return unique(
    first.filter(
      (value) => values.has(value),
    ),
  );
}

function uniqueEvidence(
  discoveries: ScientificDiscovery[],
): DiscoveryEvidence[] {
  const evidence =
    new Map<string, DiscoveryEvidence>();

  for (const discovery of discoveries) {
    for (const item of discovery.evidence) {
      evidence.set(
        `${item.signalId}:${item.fingerprint}`,
        item,
      );
    }
  }

  return Array.from(
    evidence.values(),
  );
}


/* ==========================================================
   DIMENSIONAL UNIT REGISTRY
========================================================== */

const DIMENSION = {
  dimensionless:
    [0, 0, 0, 0, 0, 0],

  mass:
    [1, 0, 0, 0, 0, 0],

  length:
    [0, 1, 0, 0, 0, 0],

  area:
    [0, 2, 0, 0, 0, 0],

  time:
    [0, 0, 1, 0, 0, 0],

  frequency:
    [0, 0, -1, 0, 0, 0],

  velocity:
    [0, 1, -1, 0, 0, 0],

  acceleration:
    [0, 1, -2, 0, 0, 0],

  density:
    [1, -3, 0, 0, 0, 0],

  force:
    [1, 1, -2, 0, 0, 0],

  pressure:
    [1, -1, -2, 0, 0, 0],

  energy:
    [1, 2, -2, 0, 0, 0],

  power:
    [1, 2, -3, 0, 0, 0],

  stiffness:
    [1, 0, -2, 0, 0, 0],

  damping:
    [1, 0, -1, 0, 0, 0],

  diffusivity:
    [0, 2, -1, 0, 0, 0],

  temperature:
    [0, 0, 0, 0, 1, 0],

  concentration:
    [0, -3, 0, 0, 0, 1],

  voltage:
    [1, 2, -3, -1, 0, 0],

  current:
    [0, 0, 0, 1, 0, 0],

  resistance:
    [1, 2, -3, -2, 0, 0],

  capacitance:
    [-1, -2, 4, 2, 0, 0],

  gravitationalParameter:
    [0, 3, -2, 0, 0, 0],
} satisfies Record<
  string,
  DimensionVector
>;

const UNIT_REGISTRY =
  new Map<string, UnitDefinition>();

function registerUnit(
  unit: string,
  dimension: DimensionVector,
  scale: number,
  semanticClass: string,
  offset = 0,
): void {
  UNIT_REGISTRY.set(
    normalizeUnit(unit),
    {
      unit,

      dimension: [
        ...dimension,
      ] as DimensionVector,

      scale,

      offset,

      semanticClass,
    },
  );
}

function registerUnits(
  entries: readonly [
    string,
    number,
  ][],
  dimension: DimensionVector,
  semanticClass: string,
): void {
  for (const [unit, scale] of entries) {
    registerUnit(
      unit,
      dimension,
      scale,
      semanticClass,
    );
  }
}


/* ==========================================================
   MASS
========================================================== */

registerUnits(
  [
    ["kg", 1],
    ["g", 1e-3],
    ["mg", 1e-6],
    ["µg", 1e-9],
  ],
  DIMENSION.mass,
  "mass",
);


/* ==========================================================
   LENGTH / AREA
========================================================== */

registerUnits(
  [
    ["m", 1],
    ["km", 1e3],
    ["cm", 1e-2],
    ["mm", 1e-3],
    ["µm", 1e-6],
    ["nm", 1e-9],
    ["pm", 1e-12],
  ],
  DIMENSION.length,
  "length",
);

registerUnits(
  [
    ["m²", 1],
    ["cm²", 1e-4],
    ["mm²", 1e-6],
  ],
  DIMENSION.area,
  "area",
);


/* ==========================================================
   TIME / FREQUENCY
========================================================== */

registerUnits(
  [
    ["s", 1],
    ["ms", 1e-3],
    ["µs", 1e-6],
    ["ns", 1e-9],
    ["min", 60],
    ["h", 3600],
  ],
  DIMENSION.time,
  "time",
);

registerUnits(
  [
    ["Hz", 1],
    ["kHz", 1e3],
    ["MHz", 1e6],
    ["GHz", 1e9],
    ["THz", 1e12],
  ],
  DIMENSION.frequency,
  "frequency",
);


/* ==========================================================
   MECHANICAL QUANTITIES
========================================================== */

registerUnits(
  [
    ["m/s", 1],
    ["km/s", 1e3],
    ["km/h", 1 / 3.6],
  ],
  DIMENSION.velocity,
  "velocity",
);

registerUnit(
  "m/s²",
  DIMENSION.acceleration,
  1,
  "acceleration",
);

registerUnit(
  "kg/m³",
  DIMENSION.density,
  1,
  "density",
);

registerUnits(
  [
    ["N", 1],
    ["kN", 1e3],
    ["MN", 1e6],
  ],
  DIMENSION.force,
  "force",
);

registerUnits(
  [
    ["Pa", 1],
    ["kPa", 1e3],
    ["MPa", 1e6],
    ["GPa", 1e9],
  ],
  DIMENSION.pressure,
  "pressure",
);

registerUnit(
  "N/m",
  DIMENSION.stiffness,
  1,
  "stiffness",
);

registerUnit(
  "N·s/m",
  DIMENSION.damping,
  1,
  "damping",
);

registerUnit(
  "Ns/m",
  DIMENSION.damping,
  1,
  "damping",
);


/* ==========================================================
   ENERGY / POWER
========================================================== */

registerUnits(
  [
    ["J", 1],
    ["kJ", 1e3],
    ["MJ", 1e6],
    ["GJ", 1e9],
    ["Wh", 3600],
    ["kWh", 3.6e6],
    ["MWh", 3.6e9],
    ["eV", 1.602176634e-19],
    ["meV", 1.602176634e-22],
  ],
  DIMENSION.energy,
  "energy",
);

registerUnits(
  [
    ["W", 1],
    ["mW", 1e-3],
    ["kW", 1e3],
    ["MW", 1e6],
    ["GW", 1e9],
  ],
  DIMENSION.power,
  "power",
);


/* ==========================================================
   THERMAL / TRANSPORT
========================================================== */

registerUnit(
  "K",
  DIMENSION.temperature,
  1,
  "temperature",
);

registerUnit(
  "°C",
  DIMENSION.temperature,
  1,
  "temperature",
  273.15,
);

registerUnit(
  "m²/s",
  DIMENSION.diffusivity,
  1,
  "diffusivity",
);

registerUnit(
  "mol/m³",
  DIMENSION.concentration,
  1,
  "concentration",
);


/* ==========================================================
   ELECTRICAL QUANTITIES
========================================================== */

registerUnits(
  [
    ["V", 1],
    ["mV", 1e-3],
    ["kV", 1e3],
  ],
  DIMENSION.voltage,
  "voltage",
);

registerUnits(
  [
    ["A", 1],
    ["mA", 1e-3],
    ["µA", 1e-6],
  ],
  DIMENSION.current,
  "current",
);

registerUnits(
  [
    ["Ω", 1],
    ["kΩ", 1e3],
    ["MΩ", 1e6],
  ],
  DIMENSION.resistance,
  "resistance",
);

registerUnits(
  [
    ["F", 1],
    ["mF", 1e-3],
    ["µF", 1e-6],
    ["nF", 1e-9],
    ["pF", 1e-12],
  ],
  DIMENSION.capacitance,
  "capacitance",
);


/* ==========================================================
   ANGLES / RATIOS / ORBITAL PARAMETERS

   Angles and ratios are dimensionless
   but are not semantically interchangeable.
========================================================== */

registerUnit(
  "rad",
  DIMENSION.dimensionless,
  1,
  "angle",
);

registerUnit(
  "°",
  DIMENSION.dimensionless,
  Math.PI / 180,
  "angle",
);

registerUnit(
  "1",
  DIMENSION.dimensionless,
  1,
  "dimensionless",
);

registerUnit(
  "%",
  DIMENSION.dimensionless,
  0.01,
  "ratio",
);

registerUnit(
  "m³/s²",
  DIMENSION.gravitationalParameter,
  1,
  "gravitational-parameter",
);


/* ==========================================================
   UNIT ACCESS
========================================================== */

export function getInventionUnit(
  unit: string,
): UnitDefinition | null {
  const definition =
    UNIT_REGISTRY.get(
      normalizeUnit(unit),
    );

  if (!definition) {
    return null;
  }

  return {
    ...definition,

    dimension: [
      ...definition.dimension,
    ] as DimensionVector,
  };
}


/* ==========================================================
   UNIT CONVERSION

   Numerical conversion does not establish
   physical interchangeability.

   Absolute temperature only.
   Temperature differences require a
   separate conversion convention.
========================================================== */

export function convertInventionUnit(
  value: number,
  fromUnit: string,
  toUnit: string,
): number | null {
  if (!Number.isFinite(value)) {
    return null;
  }

  const from =
    getInventionUnit(fromUnit);

  const to =
    getInventionUnit(toUnit);

  if (
    !from ||
    !to ||
    !sameDimension(
      from.dimension,
      to.dimension,
    ) ||
    from.semanticClass !==
      to.semanticClass
  ) {
    return null;
  }

  const canonical =
    value * from.scale +
    from.offset;

  const converted =
    (
      canonical -
      to.offset
    ) / to.scale;

  return Number.isFinite(converted)
    ? converted
    : null;
}


/* ==========================================================
   MECHANISM FAMILY REGISTRY
========================================================== */

const MECHANISM_FAMILIES:
  Record<
    ModelFamily,
    MechanismFamily
  > = {
    "aerodynamic-reference":
      "transport",

    "two-body-orbit":
      "field-interaction",

    "harmonic-wave":
      "oscillation",

    "damped-oscillator":
      "oscillation",

    "thermal-diffusion":
      "transport",

    "mass-diffusion":
      "transport",

    "rc-circuit":
      "state-evolution",

    "crystal-lattice":
      "spatial-organization",

    "quantum-reference":
      "state-evolution",

    "biological-reference":
      "biological-organization",

    "network-reference":
      "network-organization",

    "energy-balance":
      "energy-conversion",

    none:
      "unresolved",
  };


/* ==========================================================
   SOURCE CONSTRUCTION
========================================================== */

function createInventionSource(
  discovery: ScientificDiscovery,
): InventionSource {
  return {
    discoveryId:
      discovery.id,

    discoveryFingerprint:
      discovery.fingerprint,

    title:
      discovery.title,

    domain:
      discovery.domain,

    phenomenon:
      discovery.phenomenon,

    modelFamily:
      discovery.model?.family ||
      "none",

    evidence:
      [...discovery.evidence],

    principles:
      [...discovery.principles],
  };
}


/* ==========================================================
   MECHANISM EXTRACTION
========================================================== */

export function extractInventionMechanism(
  discovery: ScientificDiscovery,
): InventionMechanism {
  const modelFamily =
    discovery.model?.family ||
    "none";

  return {
    id: stableId(
      "invention-mechanism",
      discovery.id,
      modelFamily,
    ),

    discoveryId:
      discovery.id,

    family:
      MECHANISM_FAMILIES[
        modelFamily
      ],

    modelFamily,

    name:
      discovery.principles[0]?.name ||
      discovery.phenomenon,

    equation:
      discovery.model?.equation ||
      null,

    assumptions:
      discovery.model?.assumptions ||
      [],

    limitations:
      discovery.model?.limitations ||
      [],

    sourceVerified: false,

    applicabilityVerified: false,
  };
}


/* ==========================================================
   MECHANISM TRANSFER ANALYSIS
========================================================== */

export function analyzeMechanismCompatibility(
  first: ScientificDiscovery,
  second: ScientificDiscovery,
  relationship?: DiscoveryRelationship,
): MechanismCompatibility {
  const firstMechanism =
    extractInventionMechanism(first);

  const secondMechanism =
    extractInventionMechanism(second);

  const sharedFamily =
    firstMechanism.family !==
      "unresolved" &&

    firstMechanism.family ===
      secondMechanism.family;

  const sameModelFamily =
    firstMechanism.modelFamily !==
      "none" &&

    firstMechanism.modelFamily ===
      secondMechanism.modelFamily;

  const sharedConcepts =
    relationship?.sharedConcepts ||
    intersection(
      first.concepts.map(normalize),
      second.concepts.map(normalize),
    );

  const conceptUnion =
    new Set([
      ...first.concepts.map(normalize),
      ...second.concepts.map(normalize),
    ]).size;

  const lexicalAffinity =
    sharedConcepts.length /
    Math.max(1, conceptUnion);

  const score = roundScore(
    (
      sharedFamily
        ? 0.4
        : 0
    ) +

    (
      sameModelFamily
        ? 0.35
        : 0
    ) +

    lexicalAffinity * 0.25,
  );

  let potentialTransfer =
    "No direct mechanism transfer has been established.";

  if (sameModelFamily) {
    potentialTransfer =
      "Investigate whether the reference models can support a controlled comparison under consistent conditions.";
  } else if (sharedFamily) {
    potentialTransfer =
      `Investigate whether the shared ${firstMechanism.family} family admits a transferable mathematical or structural principle.`;
  }

  return {
    firstMechanismId:
      firstMechanism.id,

    secondMechanismId:
      secondMechanism.id,

    sharedFamily,

    sameModelFamily,

    sharedConcepts:
      sharedConcepts.slice(0, 15),

    potentialTransfer,

    requiredConditions: [
      "Verify the applicability of each governing model.",

      "Identify corresponding state variables and parameters.",

      "Establish compatible initial and boundary conditions.",

      "Identify differences in scale, material properties and physical mechanism.",

      "Demonstrate that the proposed transfer preserves the relevant governing relationships.",
    ],

    score,

    equivalent: false,

    validated: false,
  };
}


/* ==========================================================
   VARIABLE COMPATIBILITY
========================================================== */

export function analyzeVariableCompatibility(
  firstDiscoveryId: string,
  first: DiscoveryVariable,
  secondDiscoveryId: string,
  second: DiscoveryVariable,
): VariableCompatibility {
  const firstUnit =
    getInventionUnit(first.unit);

  const secondUnit =
    getInventionUnit(second.unit);

  const requirements: string[] = [];

  let status:
    CompatibilityStatus =
      "unknown";

  let dimensionalMatch:
    boolean | null = null;

  let semanticMatch:
    boolean | null = null;

  let conversion:
    VariableCompatibility["conversion"] =
      null;

  if (firstUnit && secondUnit) {
    dimensionalMatch =
      sameDimension(
        firstUnit.dimension,
        secondUnit.dimension,
      );

    semanticMatch =
      firstUnit.semanticClass ===
      secondUnit.semanticClass;

    if (!dimensionalMatch) {
      status =
        "dimension-incompatible";

      requirements.push(
        "A physically justified transformation is required before these quantities can be connected.",
      );
    } else if (!semanticMatch) {
      status =
        "semantic-review-required";

      requirements.push(
        "Identical dimensions do not establish identical physical meaning.",
      );
    } else {
      status =
        "dimension-compatible";

      conversion = {
        scale:
          firstUnit.scale /
          secondUnit.scale,

        offset:
          (
            firstUnit.offset -
            secondUnit.offset
          ) / secondUnit.scale,
      };

      requirements.push(
        "Confirm that both variables represent corresponding physical quantities.",
      );
    }
  } else {
    requirements.push(
      "Resolve the unit definitions and dimensional structure.",
    );
  }

  if (
    normalize(first.name) !==
    normalize(second.name)
  ) {
    requirements.push(
      "Variable names differ; semantic equivalence must be established independently.",
    );
  }

  requirements.push(
    "Verify scalar, vector, tensor or operator representation.",

    "Verify measurement conditions, reference frames and applicable scales.",

    "Do not assign source quantities until their physical meaning has been confirmed.",
  );

  return {
    id: stableId(
      "variable-compatibility",
      firstDiscoveryId,
      first.id,
      secondDiscoveryId,
      second.id,
    ),

    firstDiscoveryId,

    secondDiscoveryId,

    firstVariableId:
      first.id,

    secondVariableId:
      second.id,

    firstName:
      first.name,

    secondName:
      second.name,

    firstUnit:
      first.unit,

    secondUnit:
      second.unit,

    status,

    sameDimension:
      dimensionalMatch,

    sameSemanticClass:
      semanticMatch,

    conversionAvailable:
      conversion !== null,

    conversion,

    requirements,

    physicallyCompatible: false,

    validated: false,
  };
}


/* ==========================================================
   VARIABLE FIELD COMPARISON
========================================================== */

function compareDiscoveryVariables(
  first: ScientificDiscovery,
  second: ScientificDiscovery,
): VariableCompatibility[] {
  const comparisons:
    VariableCompatibility[] = [];

  for (const a of first.variables) {
    for (const b of second.variables) {
      const aUnit =
        getInventionUnit(a.unit);

      const bUnit =
        getInventionUnit(b.unit);

      const sameName =
        normalize(a.name) ===
        normalize(b.name);

      const sameSymbol =
        normalize(a.symbol) ===
        normalize(b.symbol);

      const matchingDimensions =
        Boolean(
          aUnit &&
          bUnit &&
          sameDimension(
            aUnit.dimension,
            bUnit.dimension,
          ),
        );

      if (
        !sameName &&
        !sameSymbol &&
        !matchingDimensions
      ) {
        continue;
      }

      comparisons.push(
        analyzeVariableCompatibility(
          first.id,
          a,
          second.id,
          b,
        ),
      );
    }
  }

  comparisons.sort(
    (a, b) => {
      const rank = (
        item: VariableCompatibility,
      ): number => {
        switch (item.status) {
          case "dimension-compatible":
            return 3;

          case "semantic-review-required":
            return 2;

          case "unknown":
            return 1;

          default:
            return 0;
        }
      };

      return (
        rank(b) -
        rank(a) ||

        a.id.localeCompare(b.id)
      );
    },
  );

  return comparisons.slice(
    0,
    INVENTION_CONFIG.maximumVariables,
  );
}


/* ==========================================================
   STRUCTURAL ROLE INFERENCE

   Roles are inferred from reference labels.
   They are not measured physical properties.
========================================================== */

function inferComponentRole(
  structure: DiscoveryStructure,
): ComponentRole {
  const content = normalize(
    `${structure.name} ${structure.role}`,
  );

  if (
    /measurement|observable|sensor/.test(
      content,
    )
  ) {
    return "measurement";
  }

  if (
    /boundary|environment/.test(
      content,
    )
  ) {
    return "boundary";
  }

  if (
    /source|excitation|emitter/.test(
      content,
    )
  ) {
    return "source";
  }

  if (
    /useful output|output energy/.test(
      content,
    )
  ) {
    return "output";
  }

  if (
    /input|supplied/.test(
      content,
    )
  ) {
    return "input";
  }

  if (
    /control|regulation/.test(
      content,
    )
  ) {
    return "control";
  }

  if (
    /stores|storage|capacitive/.test(
      content,
    )
  ) {
    return "storage";
  }

  if (
    /conversion|transforms|interaction/.test(
      content,
    )
  ) {
    return "transformation";
  }

  if (
    /transport|propagation|flow|transmission/.test(
      content,
    )
  ) {
    return "transport";
  }

  return "unresolved";
}


/* ==========================================================
   STRUCTURAL COMPLEMENTARITY
========================================================== */

interface StructuralComplement {
  firstStructureId: string;

  secondStructureId: string;

  firstDiscoveryId: string;

  secondDiscoveryId: string;

  firstRole: ComponentRole;

  secondRole: ComponentRole;

  reason: string;

  score: number;
}

function complementaryRoles(
  first: ComponentRole,
  second: ComponentRole,
): boolean {
  const pairs:
    readonly [
      ComponentRole,
      ComponentRole,
    ][] = [
      ["source", "transport"],

      ["source", "transformation"],

      ["input", "transformation"],

      ["transport", "transformation"],

      ["transformation", "storage"],

      ["transformation", "output"],

      ["output", "measurement"],

      ["storage", "output"],

      ["measurement", "control"],

      ["control", "transformation"],
    ];

  return pairs.some(
    ([a, b]) =>
      first === a &&
      second === b,
  );
}

function findStructuralComplements(
  first: ScientificDiscovery,
  second: ScientificDiscovery,
): StructuralComplement[] {
  const complements:
    StructuralComplement[] = [];

  for (const a of first.structures) {
    for (const b of second.structures) {
      const aRole =
        inferComponentRole(a);

      const bRole =
        inferComponentRole(b);

      if (
        !complementaryRoles(
          aRole,
          bRole,
        )
      ) {
        continue;
      }

      const evidenceSupport =
        (
          a.matchedTerms.length > 0
            ? 0.15
            : 0
        ) +

        (
          b.matchedTerms.length > 0
            ? 0.15
            : 0
        );

      complements.push({
        firstStructureId:
          a.id,

        secondStructureId:
          b.id,

        firstDiscoveryId:
          first.id,

        secondDiscoveryId:
          second.id,

        firstRole:
          aRole,

        secondRole:
          bRole,

        reason:
          `Candidate functional connection from ${a.name} to ${b.name}.`,

        score: roundScore(
          0.4 +
          evidenceSupport,
        ),
      });
    }
  }

  return complements.sort(
    (a, b) =>
      b.score -
      a.score ||

      a.firstStructureId.localeCompare(
        b.firstStructureId,
      ) ||

      a.secondStructureId.localeCompare(
        b.secondStructureId,
      ),
  );
}


/* ==========================================================
   INTEGRATION BRIDGES

   Explicit scientific transfer candidates.

   These are known reference analogies or
   coupling mechanisms, not newly proven laws.
========================================================== */

interface IntegrationBridge {
  id: string;

  first: ModelFamily;

  second: ModelFamily;

  title: string;

  mechanism: string;

  interfaceKind: InterfaceKind;

  objective: string;

  requiredConditions: string[];

  limitations: string[];
}

const INTEGRATION_BRIDGES:
  readonly IntegrationBridge[] = [

  {
    id: "thermal-mass-transport",

    first:
      "thermal-diffusion",

    second:
      "mass-diffusion",

    title:
      "Unified Diffusive Transport Architecture",

    mechanism:
      "Mathematical analogy between constant-coefficient heat diffusion and Fickian mass diffusion.",

    interfaceKind:
      "reference",

    objective:
      "Investigate whether a shared numerical transport framework can represent both diffusion processes without conflating their physical quantities.",

    requiredConditions: [
      "Separate temperature and concentration fields.",

      "Independent thermal and mass diffusivities.",

      "Consistent nondimensionalization.",

      "Defined initial and boundary conditions.",
    ],

    limitations: [
      "Thermal diffusivity is not molecular diffusivity.",

      "Mathematical similarity does not establish physical coupling.",

      "Coupled heat and mass transfer requires additional constitutive equations.",
    ],
  },

  {
    id: "mechanical-electrical-response",

    first:
      "damped-oscillator",

    second:
      "rc-circuit",

    title:
      "Comparative Dissipative Response Architecture",

    mechanism:
      "Comparison of energy storage and dissipation in mechanical and electrical reference systems.",

    interfaceKind:
      "reference",

    objective:
      "Investigate transferable response-analysis methods across mechanical and electrical dissipative systems.",

    requiredConditions: [
      "Define separate governing equations.",

      "Identify the order of each dynamic system.",

      "Establish consistent time normalization.",

      "Compare measurable response characteristics.",
    ],

    limitations: [
      "A general second-order mechanical oscillator is not dynamically equivalent to a first-order RC circuit.",

      "Physical electromechanical coupling requires an explicit transducer model.",
    ],
  },

  {
    id: "aero-mechanical-coupling",

    first:
      "aerodynamic-reference",

    second:
      "damped-oscillator",

    title:
      "Aerodynamic Structural Response Architecture",

    mechanism:
      "Candidate transfer of aerodynamic loading into a structural dynamic model.",

    interfaceKind:
      "mechanical",

    objective:
      "Investigate how aerodynamic force variations influence structural displacement and vibration.",

    requiredConditions: [
      "Time-dependent aerodynamic force.",

      "Effective structural mass.",

      "Structural stiffness and damping.",

      "Load direction and application point.",

      "A justified aerodynamic-structural coupling model.",
    ],

    limitations: [
      "A static lift equation does not establish dynamic loading.",

      "The free oscillator equation requires an explicit forcing term.",

      "Aeroelastic stability requires additional analysis.",
    ],
  },

  {
    id: "wave-periodic-structure",

    first:
      "harmonic-wave",

    second:
      "crystal-lattice",

    title:
      "Periodic Wave Interaction Architecture",

    mechanism:
      "Candidate interaction between wave propagation and periodic material structure.",

    interfaceKind:
      "field",

    objective:
      "Investigate how periodic structural parameters influence wave transmission and scattering.",

    requiredConditions: [
      "Specified physical wave type.",

      "Measured or explicitly hypothetical lattice geometry.",

      "Material-dependent wave properties.",

      "Boundary and excitation conditions.",

      "An appropriate scattering or wave equation.",
    ],

    limitations: [
      "A generic lattice does not establish a photonic or phononic band structure.",

      "Material properties cannot be inferred from periodicity alone.",
    ],
  },

  {
    id: "energy-thermal-coupling",

    first:
      "energy-balance",

    second:
      "thermal-diffusion",

    title:
      "Energy Conversion and Thermal Recovery Architecture",

    mechanism:
      "Candidate connection between conversion losses and thermal transport.",

    interfaceKind:
      "thermal",

    objective:
      "Investigate whether identified thermal losses can be transported, managed or recovered within a consistent energy boundary.",

    requiredConditions: [
      "Verified energy input and output.",

      "Identification of the thermal fraction of losses.",

      "Heat generation rate and spatial distribution.",

      "Thermal conductivity and diffusivity.",

      "Defined environmental boundary conditions.",
    ],

    limitations: [
      "Not all conversion losses are recoverable heat.",

      "Energy conservation does not establish recoverable work.",

      "Thermal recovery must respect temperature gradients and thermodynamic constraints.",
    ],
  },

  {
    id: "biological-mass-transport",

    first:
      "biological-reference",

    second:
      "mass-diffusion",

    title:
      "Biological Transport Investigation Architecture",

    mechanism:
      "Candidate use of diffusion models to investigate transport within biological environments.",

    interfaceKind:
      "biological",

    objective:
      "Investigate whether passive transport can explain a defined component of biological material distribution.",

    requiredConditions: [
      "Identification of the transported species.",

      "Effective diffusion coefficient.",

      "Biological compartment geometry.",

      "Boundary permeability.",

      "Assessment of reaction, advection and active transport.",
    ],

    limitations: [
      "Passive diffusion does not describe all biological transport.",

      "No therapeutic efficacy or biological safety is inferred.",

      "Experimental biological validation is required.",
    ],
  },

  {
    id: "network-physical-state",

    first:
      "network-reference",

    second:
      "rc-circuit",

    title:
      "Distributed Electrical Network Architecture",

    mechanism:
      "Candidate representation of interconnected electrical states using graph topology.",

    interfaceKind:
      "information",

    objective:
      "Investigate whether an explicitly defined network of electrical components admits a reproducible state-space representation.",

    requiredConditions: [
      "Explicit circuit topology.",

      "Electrical node and branch definitions.",

      "Component parameters.",

      "Kirchhoff-consistent connectivity.",

      "Initial electrical states.",
    ],

    limitations: [
      "An abstract graph is not a circuit schematic.",

      "A single RC equation does not define arbitrary electrical networks.",

      "Physical electrical interfaces require independent specification.",
    ],
  },
];

function findIntegrationBridge(
  first: ScientificDiscovery,
  second: ScientificDiscovery,
): IntegrationBridge | undefined {
  const a =
    first.model?.family;

  const b =
    second.model?.family;

  return INTEGRATION_BRIDGES.find(
    (bridge) =>
      (
        bridge.first === a &&
        bridge.second === b
      ) ||

      (
        bridge.first === b &&
        bridge.second === a
      ),
  );
}


/* ==========================================================
   INVENTION CANDIDATE SEED
========================================================== */

interface InventionSeed {
  kind: InventionKind;

  discoveries: ScientificDiscovery[];

  relationship:
    DiscoveryRelationship | null;

  bridge:
    IntegrationBridge | null;

  mechanismCompatibility:
    MechanismCompatibility[];

  variableCompatibility:
    VariableCompatibility[];

  complements:
    StructuralComplement[];

  priority: number;
}


/* ==========================================================
   CANDIDATE ASSESSMENT
========================================================== */

function assessSeed(
  seed: InventionSeed,
): InventionAssessment {
  const mechanismAffinity =
    seed.mechanismCompatibility.length > 0

      ? Math.max(
          ...seed.mechanismCompatibility.map(
            (item) => item.score,
          ),
        )

      : 0;

  const structuralComplementarity =
    seed.complements.length > 0

      ? Math.max(
          ...seed.complements.map(
            (item) => item.score,
          ),
        )

      : 0;

  const compatibleVariables =
    seed.variableCompatibility.filter(
      (item) =>
        item.status ===
        "dimension-compatible",
    ).length;

  const dimensionalAffinity =
    compatibleVariables /
    Math.max(
      1,
      seed.variableCompatibility.length,
    );

  const unresolvedCount =
    seed.discoveries.reduce(
      (total, discovery) =>
        total +
        discovery.unresolvedQuestions.length,
      0,
    );

  const unresolvedOpportunity =
    Math.min(
      1,
      unresolvedCount / 20,
    );

  const evidence =
    uniqueEvidence(
      seed.discoveries,
    );

  const sourceTraceability =
    evidence.filter(
      (item) =>
        Boolean(
          item.url &&
          item.fingerprint,
        ),
    ).length /
    Math.max(
      1,
      evidence.length,
    );

  const bridgeSupport =
    seed.bridge
      ? 0.15
      : 0;

  const explorationPriority =
    roundScore(
      mechanismAffinity * 0.25 +

      structuralComplementarity * 0.2 +

      dimensionalAffinity * 0.15 +

      unresolvedOpportunity * 0.1 +

      sourceTraceability * 0.15 +

      bridgeSupport,
    );

  return {
    mechanismAffinity:
      roundScore(mechanismAffinity),

    structuralComplementarity:
      roundScore(
        structuralComplementarity,
      ),

    dimensionalAffinity:
      roundScore(dimensionalAffinity),

    unresolvedOpportunity:
      roundScore(unresolvedOpportunity),

    sourceTraceability:
      roundScore(sourceTraceability),

    explorationPriority,

    noveltyVerified: false,

    feasibilityVerified: false,

    safetyVerified: false,

    publicValueVerified: false,
  };
}


/* ==========================================================
   PAIRWISE INVENTION GENERATION
========================================================== */

function createPairSeed(
  first: ScientificDiscovery,
  second: ScientificDiscovery,
  relationship:
    DiscoveryRelationship | null,
): InventionSeed | null {
  if (
    first.id === second.id ||
    !first.capabilities.invent ||
    !second.capabilities.invent
  ) {
    return null;
  }

  const bridge =
    findIntegrationBridge(
      first,
      second,
    ) || null;

  if (
    !bridge &&
    (
      !relationship ||
      relationship.relevanceScore <
        INVENTION_CONFIG.minimumRelationshipScore
    )
  ) {
    return null;
  }

  const mechanisms = [
    analyzeMechanismCompatibility(
      first,
      second,
      relationship || undefined,
    ),
  ];

  const variableCompatibility =
    compareDiscoveryVariables(
      first,
      second,
    );

  const complements = [
    ...findStructuralComplements(
      first,
      second,
    ),

    ...findStructuralComplements(
      second,
      first,
    ),
  ].slice(0, 12);

  let kind: InventionKind;

  if (
    relationship?.kind ===
      "parameter-comparison" ||

    relationship?.kind ===
      "same-phenomenon"
  ) {
    kind =
      "parameter-exploration";
  } else if (
    bridge?.interfaceKind ===
      "reference"
  ) {
    kind =
      "mechanism-transfer";
  } else if (bridge) {
    kind =
      "structural-integration";
  } else if (
    mechanisms[0].sharedFamily
  ) {
    kind =
      "mechanism-transfer";
  } else {
    /*
     * Lexical overlap and complementary
     * component roles alone are insufficient
     * to propose physical integration.
     */

    return null;
  }

  const seed: InventionSeed = {
    kind,

    discoveries: [
      first,
      second,
    ],

    relationship,

    bridge,

    mechanismCompatibility:
      mechanisms,

    variableCompatibility,

    complements,

    priority: 0,
  };

  seed.priority =
    assessSeed(seed)
      .explorationPriority;

  if (
    seed.priority <
      INVENTION_CONFIG.minimumIntegrationScore &&

    kind !==
      "parameter-exploration"
  ) {
    return null;
  }

  return seed;
}


/* ==========================================================
   PROBLEM-DRIVEN INVENTION

   Missing knowledge is transformed into
   a structured experimental design problem.
========================================================== */

function createProblemSeed(
  discovery: ScientificDiscovery,
): InventionSeed | null {
  if (
    !discovery.capabilities.invent ||
    !discovery.model ||
    discovery.unresolvedQuestions.length === 0
  ) {
    return null;
  }

  const seed: InventionSeed = {
    kind:
      "problem-driven",

    discoveries: [
      discovery,
    ],

    relationship:
      null,

    bridge:
      null,

    mechanismCompatibility:
      [],

    variableCompatibility:
      [],

    complements:
      [],

    priority: 0,
  };

  seed.priority =
    assessSeed(seed)
      .explorationPriority;

  return seed;
}


/* ==========================================================
   INVENTION TITLES
========================================================== */

function createInventionTitle(
  seed: InventionSeed,
): string {
  const first =
    seed.discoveries[0];

  const second =
    seed.discoveries[1];

  if (seed.bridge) {
    return seed.bridge.title;
  }

  if (
    seed.kind ===
      "parameter-exploration"
  ) {
    return (
      `${first.model?.title || first.phenomenon} ` +
      "— Comparative Parameter Investigation"
    );
  }

  if (
    seed.kind ===
      "mechanism-transfer" &&
    second
  ) {
    return (
      `${first.model?.title || first.phenomenon} × ` +
      `${second.model?.title || second.phenomenon} ` +
      "— Mechanism Transfer"
    );
  }

  return (
    `${first.model?.title || first.phenomenon} ` +
    "— Experimental Discovery Architecture"
  );
}


/* ==========================================================
   INVENTION OBJECTIVE
========================================================== */

function createObjective(
  seed: InventionSeed,
): string {
  if (seed.bridge) {
    return seed.bridge.objective;
  }

  if (
    seed.kind ===
      "parameter-exploration"
  ) {
    return (
      "Determine whether reported parameter differences " +
      "produce reproducible changes in a shared scientific " +
      "phenomenon under controlled conditions."
    );
  }

  if (
    seed.kind ===
      "mechanism-transfer"
  ) {
    return (
      "Determine whether a mathematical or structural " +
      "principle can be transferred between the selected " +
      "scientific systems without violating their " +
      "governing assumptions."
    );
  }

  return (
    "Transform unresolved scientific parameters and " +
    "structural questions into a measurable, reproducible " +
    "experimental investigation."
  );
}


/* ==========================================================
   COMPONENT GENERATION
========================================================== */

function createComponents(
  inventionId: string,
  discoveries: ScientificDiscovery[],
): InventionComponent[] {
  const components:
    InventionComponent[] = [];

  for (const discovery of discoveries) {
    for (const structure of discovery.structures) {
      if (
        components.length >=
        INVENTION_CONFIG.maximumComponents
      ) {
        break;
      }

      components.push({
        id: stableId(
          inventionId,
          "component",
          discovery.id,
          structure.id,
        ),

        discoveryId:
          discovery.id,

        sourceStructureId:
          structure.id,

        name:
          structure.name,

        kind:
          structure.kind,

        role:
          inferComponentRole(
            structure,
          ),

        description:
          structure.role,

        origin:
          "discovery-reference",

        evidenceIds:
          [...structure.evidenceIds],

        geometryVerified: false,

        physicallyVerified: false,
      });
    }
  }

  return components;
}


/* ==========================================================
   PROPOSED FUNCTIONAL COMPONENT
========================================================== */

function createProposedComponent(
  inventionId: string,
  key: string,
  name: string,
  role: ComponentRole,
  description: string,
): InventionComponent {
  return {
    id: stableId(
      inventionId,
      "proposed-component",
      key,
    ),

    discoveryId:
      null,

    sourceStructureId:
      null,

    name,

    kind:
      "functional",

    role,

    description,

    origin:
      "genesis-proposal",

    evidenceIds:
      [],

    geometryVerified: false,

    physicallyVerified: false,
  };
}


/* ==========================================================
   INTERFACE GENERATION
========================================================== */

function createInterface(
  inventionId: string,
  source: InventionComponent,
  target: InventionComponent,
  kind: InterfaceKind,
  name: string,
  description: string,
  origin:
    InventionInterface["origin"],
  requiredConditions: string[],
  variableCompatibilityIds:
    string[] = [],
): InventionInterface {
  return {
    id: stableId(
      inventionId,
      "interface",
      source.id,
      target.id,
      kind,
      name,
    ),

    sourceComponentId:
      source.id,

    targetComponentId:
      target.id,

    kind,

    name,

    description,

    variableCompatibilityIds,

    requiredConditions,

    origin,

    compatibilityVerified: false,

    physicallyConnected: false,
  };
}


/* ==========================================================
   ARCHITECTURE GENERATION

   Original reference connections are retained.

   Cross-system integration is introduced only
   as an explicit unverified interface proposal.
========================================================== */

function createArchitecture(
  inventionId: string,
  title: string,
  seed: InventionSeed,
): InventionArchitecture {
  const components =
    createComponents(
      inventionId,
      seed.discoveries,
    );

  const interfaces:
    InventionInterface[] = [];

  /*
   * Preserve existing discovery topology.
   */

  for (const discovery of seed.discoveries) {
    for (const connection of discovery.connections) {
      const source =
        components.find(
          (component) =>
            component.discoveryId ===
              discovery.id &&

            component.sourceStructureId ===
              connection.sourceId,
        );

      const target =
        components.find(
          (component) =>
            component.discoveryId ===
              discovery.id &&

            component.sourceStructureId ===
              connection.targetId,
        );

      if (!source || !target) {
        continue;
      }

      interfaces.push(
        createInterface(
          inventionId,

          source,

          target,

          "reference",

          connection.relationship,

          "Reference relationship inherited from Scientific Discovery.",

          "discovery-reference",

          [
            "Verify the corresponding physical or functional relationship in the original source.",
          ],
        ),
      );
    }
  }

  /*
   * Add a comparison or integration boundary.
   */

  const bridgeComponent =
    createProposedComponent(
      inventionId,

      "integration-boundary",

      seed.kind ===
        "parameter-exploration"

        ? "Controlled Comparison Environment"

        : seed.kind ===
            "mechanism-transfer"

          ? "Mechanism Mapping Environment"

          : seed.kind ===
              "structural-integration"

            ? "Candidate Coupling Interface"

            : "Experimental Characterization Environment",

      "transformation",

      seed.bridge?.mechanism ||

      "Defines the conditions required to compare, characterize or investigate the source systems.",
    );

  if (
    components.length <
    INVENTION_CONFIG.maximumComponents
  ) {
    components.push(
      bridgeComponent,
    );
  }

  const bridgeExists =
    components.some(
      (component) =>
        component.id ===
        bridgeComponent.id,
    );

  /*
   * Each source system is connected to the
   * proposed investigation boundary.
   *
   * These are logical investigation links,
   * not verified physical connections.
   */

  if (bridgeExists) {
    for (const discovery of seed.discoveries) {
      const sourceComponents =
        components.filter(
          (component) =>
            component.discoveryId ===
            discovery.id,
        );

      const representative =
        sourceComponents.find(
          (component) =>
            component.role ===
              "output" ||

            component.role ===
              "measurement",
        ) ||

        sourceComponents[0];

      if (!representative) {
        continue;
      }

      interfaces.push(
        createInterface(
          inventionId,

          representative,

          bridgeComponent,

          "reference",

          "Investigation Boundary",

          "Logical association between the source system and the proposed investigation environment.",

          "genesis-proposal",

          seed.bridge
            ? [...seed.bridge.requiredConditions]
            : [
                "Define measurable input and output quantities.",
                "Establish the system boundary.",
              ],
        ),
      );
    }
  }

  /*
   * Add a measurement layer.
   */

  const measurement =
    createProposedComponent(
      inventionId,

      "measurement",

      "Measurement and Verification",

      "measurement",

      "Collects defined observables for hypothesis testing and independent comparison.",
    );

  if (
    components.length <
    INVENTION_CONFIG.maximumComponents
  ) {
    components.push(measurement);

    if (bridgeExists) {
      interfaces.push(
        createInterface(
          inventionId,

          bridgeComponent,

          measurement,

          "information",

          "Verification Output",

          "Candidate pathway for reporting experimental observations.",

          "genesis-proposal",

          [
            "Specify measurable observables.",

            "Define measurement uncertainty.",

            "Define an independent acceptance criterion.",
          ],
        ),
      );
    }
  }

  /*
   * Add a physical-coupling proposal only
   * when an explicit integration bridge exists.
   *
   * The proposal remains unresolved until
   * ports, variables and coupling laws are known.
   */

  if (
    seed.kind ===
      "structural-integration" &&

    seed.bridge &&

    bridgeExists
  ) {
    const coupling =
      createProposedComponent(
        inventionId,

        "physical-coupling",

        "Unresolved Physical Coupling",

        "boundary",

        seed.bridge.mechanism,
      );

    if (
      components.length <
      INVENTION_CONFIG.maximumComponents
    ) {
      components.push(coupling);

      interfaces.push(
        createInterface(
          inventionId,

          bridgeComponent,

          coupling,

          seed.bridge.interfaceKind,

          "Proposed Coupling Specification",

          "Defines a coupling mechanism that must be independently formulated and verified.",

          "genesis-proposal",

          [
            ...seed.bridge.requiredConditions,

            "Identify explicit physical ports.",

            "Establish conservation and constitutive relationships.",
          ],
        ),
      );
    }
  }

  return {
    id: stableId(
      inventionId,
      "architecture",
    ),

    title,

    components,

    interfaces:
      interfaces.slice(
        0,
        INVENTION_CONFIG.maximumInterfaces,
      ),

    sourceDiscoveryIds:
      seed.discoveries.map(
        (discovery) =>
          discovery.id,
      ),

    systemBoundary:
      "The architecture includes source reference systems and explicitly proposed investigation components. External operating conditions remain unresolved.",

    assumptions: unique([
      ...seed.discoveries.flatMap(
        (discovery) =>
          discovery.model?.assumptions ||
          [],
      ),

      "Source-specific models remain independently defined.",

      "Proposed interfaces are not established physical connections.",
    ]),

    limitations: unique([
      ...(
        seed.bridge?.limitations ||
        []
      ),

      "No verified geometry or manufacturing specification is available.",

      "Functional organization does not establish physical realizability.",

      "Cross-system coupling equations require independent formulation.",
    ]),

    geometryVerified: false,

    physicallyRealizable: false,

    validated: false,
  };
}


/* ==========================================================
   INVENTION VARIABLE GENERATION
========================================================== */

function createInventionVariables(
  inventionId: string,
  seed: InventionSeed,
): InventionVariable[] {
  const variables:
    InventionVariable[] = [];

  for (const discovery of seed.discoveries) {
    const required =
      new Set(
        discovery.model?.requiredVariables ||
        [],
      );

    for (const variable of discovery.variables) {
      if (
        variables.length >=
        INVENTION_CONFIG.maximumVariables
      ) {
        break;
      }

      variables.push({
        id: stableId(
          inventionId,
          "variable",
          discovery.id,
          variable.id,
        ),

        discoveryId:
          discovery.id,

        sourceVariableId:
          variable.id,

        name:
          variable.name,

        symbol:
          variable.symbol,

        unit:
          variable.unit,

        role:
          variable.role,

        value:
          null,

        description:
          variable.description,

        required:
          required.has(
            variable.id,
          ),

        origin:
          "discovery-reference",

        validated: false,
      });
    }
  }

  /*
   * Explicit experimental duration.
   */

  if (
    variables.length <
    INVENTION_CONFIG.maximumVariables
  ) {
    variables.push({
      id: stableId(
        inventionId,
        "experiment-duration",
      ),

      discoveryId:
        null,

      sourceVariableId:
        null,

      name:
        "Observation Duration",

      symbol:
        "t_obs",

      unit:
        "s",

      role:
        "constraint",

      value:
        null,

      description:
        "Duration required to observe the selected experimental response.",

      required:
        true,

      origin:
        "genesis-proposal",

      validated: false,
    });
  }

  return variables;
}


/* ==========================================================
   HYPOTHESIS GENERATION

   Hypotheses must remain distinguishable
   from observations and verified predictions.
========================================================== */

function createHypotheses(
  inventionId: string,
  seed: InventionSeed,
  variables: InventionVariable[],
): InventionHypothesis[] {
  const evidenceIds =
    unique(
      uniqueEvidence(
        seed.discoveries,
      ).map(
        (item) =>
          item.signalId,
      ),
    );

  const inputs =
    variables.filter(
      (variable) =>
        variable.role ===
        "input",
    );

  const outputs =
    variables.filter(
      (variable) =>
        variable.role ===
          "output" ||

        variable.role ===
          "state",
    );

  const controls =
    variables.filter(
      (variable) =>
        variable.role ===
          "parameter" ||

        variable.role ===
          "constraint",
    );

  const hypotheses:
    InventionHypothesis[] = [];

  /*
   * Controlled parameter comparison.
   */

  if (
    seed.kind ===
    "parameter-exploration"
  ) {
    const comparisons =
      seed.relationship?.comparison ||
      [];

    const parameterNames =
      unique(
        comparisons.map(
          (item) =>
            item.variable,
        ),
      );

    const selectedInputs =
      parameterNames.length > 0

        ? variables.filter(
            (variable) =>
              parameterNames.includes(
                variable.name,
              ),
          )

        : inputs;

    const selectedIds =
      new Set(
        selectedInputs.map(
          (variable) =>
            variable.id,
        ),
      );

    hypotheses.push({
      id: stableId(
        inventionId,
        "hypothesis",
        "parameter-comparison",
      ),

      title:
        "Controlled Parameter Response",

      statement:
        parameterNames.length > 0

          ? `Under comparable experimental conditions, variation in ${parameterNames.join(", ")} may produce a measurable change in the selected system response.`

          : "Under controlled conditions, variation of a defined independent parameter may produce a measurable change in the selected system response.",

      independentVariables:
        selectedInputs.map(
          (variable) =>
            variable.id,
        ),

      dependentVariables:
        outputs
          .filter(
            (variable) =>
              !selectedIds.has(
                variable.id,
              ),
          )
          .map(
            (variable) =>
              variable.id,
          ),

      controlledVariables:
        controls
          .filter(
            (variable) =>
              !selectedIds.has(
                variable.id,
              ),
          )
          .map(
            (variable) =>
              variable.id,
          ),

      predictedObservation:
        "A reproducible response difference associated with the controlled parameter variation.",

      nullHypothesis:
        "No reproducible response difference is established beyond the defined measurement uncertainty.",

      falsificationCondition:
        "The proposed response difference is not reproduced under adequately controlled and sufficiently sensitive measurements.",

      verificationRequirements: [
        "Verify that the compared sources use compatible parameter definitions.",

        "Define the response observable.",

        "Predefine a minimum meaningful effect and measurement uncertainty.",

        "Control confounding variables.",

        "Repeat the comparison independently.",
      ],

      evidenceIds,

      tested: false,

      validated: false,
    });
  }


  /*
   * Explicit mechanism transfer.
   */

  if (
    seed.kind ===
    "mechanism-transfer"
  ) {
    hypotheses.push({
      id: stableId(
        inventionId,
        "hypothesis",
        "mechanism-transfer",
      ),

      title:
        "Transferable Mechanism Hypothesis",

      statement:
        seed.bridge?.mechanism ||

        "A shared mathematical or structural principle may support a transferable representation between the selected reference systems.",

      independentVariables:
        inputs.map(
          (variable) =>
            variable.id,
        ),

      dependentVariables:
        outputs.map(
          (variable) =>
            variable.id,
        ),

      controlledVariables:
        controls.map(
          (variable) =>
            variable.id,
        ),

      predictedObservation:
        "A defined correspondence between independently normalized system responses within a specified applicability domain.",

      nullHypothesis:
        "The proposed mapping does not preserve the selected governing relationships or predictive behavior.",

      falsificationCondition:
        "The mapped model fails a predefined predictive comparison after differences in physical assumptions and scaling have been accounted for.",

      verificationRequirements: [
        "Specify the mathematical mapping.",

        "Identify dimensionless parameters.",

        "Define corresponding observables.",

        "Specify a quantitative prediction-error threshold.",

        "Test against independent reference data.",
      ],

      evidenceIds,

      tested: false,

      validated: false,
    });
  }


  /*
   * Structural integration.
   */

  if (
    seed.kind ===
    "structural-integration"
  ) {
    hypotheses.push({
      id: stableId(
        inventionId,
        "hypothesis",
        "structural-integration",
      ),

      title:
        "Coupled System Hypothesis",

      statement:
        seed.bridge?.objective ||

        "An explicitly defined physical coupling may allow the selected systems to produce a measurable combined response.",

      independentVariables:
        inputs.map(
          (variable) =>
            variable.id,
        ),

      dependentVariables:
        outputs.map(
          (variable) =>
            variable.id,
        ),

      controlledVariables:
        controls.map(
          (variable) =>
            variable.id,
        ),

      predictedObservation:
        "A measurable coupled response consistent with the specified interface laws and system constraints.",

      nullHypothesis:
        "The proposed coupling produces no reproducible effect beyond independently modeled source-system behavior.",

      falsificationCondition:
        "The coupled response contradicts the specified coupling law, violates a governing constraint or fails independent reproduction.",

      verificationRequirements: [
        "Define the physical interface.",

        "Formulate the coupled governing equations.",

        "Verify dimensional and conservation consistency.",

        "Specify baseline uncoupled behavior.",

        "Compare predicted and measured coupled responses.",

        "Evaluate failure modes and operating limits.",
      ],

      evidenceIds,

      tested: false,

      validated: false,
    });
  }


  /*
   * Problem-driven characterization.
   */

  if (
    seed.kind ===
    "problem-driven"
  ) {
    hypotheses.push({
      id: stableId(
        inventionId,
        "hypothesis",
        "reference-applicability",
      ),

      title:
        "Reference Model Applicability",

      statement:
        "The selected scientific reference model may reproduce a defined observable when the missing physical parameters and boundary conditions are independently established.",

      independentVariables:
        inputs.map(
          (variable) =>
            variable.id,
        ),

      dependentVariables:
        outputs.map(
          (variable) =>
            variable.id,
        ),

      controlledVariables:
        controls.map(
          (variable) =>
            variable.id,
        ),

      predictedObservation:
        "Agreement between a calibrated model prediction and independent observations within a predefined error tolerance.",

      nullHypothesis:
        "The reference model does not reproduce the selected observable within the required applicability domain.",

      falsificationCondition:
        "Independent observations remain inconsistent with the model after parameter uncertainty and measurement uncertainty are accounted for.",

      verificationRequirements: [
        "Determine missing parameters.",

        "Define the observable and measurement method.",

        "Separate calibration data from validation data.",

        "Define a quantitative acceptance threshold.",

        "Evaluate alternative scientific models.",
      ],

      evidenceIds,

      tested: false,

      validated: false,
    });
  }

  return hypotheses.slice(
    0,
    INVENTION_CONFIG.maximumHypotheses,
  );
}


/* ==========================================================
   VERIFICATION PLAN
========================================================== */

function createVerificationPlan(
  inventionId: string,
  seed: InventionSeed,
): VerificationStep[] {
  const steps:
    VerificationStep[] = [];

  function add(
    kind: VerificationKind,
    title: string,
    action: string,
    requiredInputs: string[],
    acceptanceCondition: string,
    failureCondition: string,
  ): void {
    steps.push({
      id: stableId(
        inventionId,
        "verification",
        kind,
        String(steps.length + 1),
      ),

      order:
        steps.length + 1,

      kind,

      title,

      action,

      requiredInputs,

      acceptanceCondition,

      failureCondition,

      completed: false,
    });
  }

  add(
    "source-verification",

    "Original Source Verification",

    "Inspect the original scientific sources and distinguish demonstrated findings from Genesis-generated reference knowledge.",

    [
      "Original source documents",
      "Experimental or computational methods",
      "Reported observations",
    ],

    "Every material scientific claim is traceable to a source or explicitly marked as a hypothesis.",

    "A necessary claim cannot be supported or is inconsistent with the original source.",
  );

  add(
    "mechanism-verification",

    "Mechanism Applicability",

    "Evaluate the governing assumptions and applicability domain of each reference model.",

    [
      "Governing equations",
      "Physical assumptions",
      "Operating conditions",
    ],

    "Each selected model has a justified applicability domain.",

    "A governing assumption is violated without an appropriate alternative model.",
  );

  add(
    "dimensional-verification",

    "Variable and Unit Verification",

    "Establish the physical meaning, units and mathematical representation of all required variables.",

    [
      "Variable definitions",
      "Measurement units",
      "Parameter values",
      "Reference frames",
    ],

    "All governing relationships are dimensionally consistent and required parameters are resolved.",

    "A necessary variable remains undefined, incompatible or unsupported.",
  );

  add(
    "structural-verification",

    "Architecture Verification",

    "Inspect component boundaries, proposed interfaces and required physical connections.",

    [
      "Component definitions",
      "Interface specifications",
      "Geometry or functional topology",
    ],

    "All required connections have explicit, consistent definitions.",

    "A necessary interface cannot be physically or functionally justified.",
  );

  if (
    seed.kind ===
    "parameter-exploration"
  ) {
    add(
      "comparative-experiment",

      "Controlled Comparison",

      "Vary the selected independent parameter while maintaining justified control conditions.",

      [
        "Independent variable",
        "Response observable",
        "Control conditions",
        "Measurement uncertainty",
      ],

      "The predefined response criterion is evaluated with reproducible observations.",

      "The comparison cannot distinguish the proposed effect from uncertainty or confounding factors.",
    );
  } else if (
    seed.kind ===
    "structural-integration"
  ) {
    add(
      "integration-experiment",

      "Coupled System Experiment",

      "Formulate and test the proposed physical coupling against an uncoupled baseline.",

      [
        "Coupling equations",
        "Interface parameters",
        "Baseline measurements",
        "Operating limits",
      ],

      "The coupled response satisfies predefined physical and predictive criteria.",

      "The proposed coupling violates a physical constraint or fails the predefined response criteria.",
    );
  } else {
    add(
      "reference-experiment",

      "Reference Model Experiment",

      "Construct a reproducible reference experiment with explicitly defined parameters and observables.",

      [
        "Executable reference model",
        "Initial conditions",
        "Boundary conditions",
        "Independent validation data",
      ],

      "The reference model satisfies a predefined predictive criterion.",

      "The reference model fails independent validation within its stated applicability domain.",
    );
  }

  add(
    "falsification",

    "Independent Falsification",

    "Test alternative explanations and attempt to invalidate the proposed hypothesis.",

    [
      "Explicit null hypothesis",
      "Independent observations",
      "Predefined rejection criterion",
    ],

    "The result and remaining uncertainty are independently documented.",

    "The hypothesis is contradicted or the experiment cannot distinguish competing explanations.",
  );

  add(
    "safety-review",

    "Safety and Correctability Review",

    "Evaluate failure propagation, hazardous conditions, reversibility and the ability to interrupt or correct the proposed system.",

    [
      "Operating envelope",
      "Failure modes",
      "Hazard assessment",
      "Recovery requirements",
    ],

    "The proposed next experiment has justified operating limits and correction procedures.",

    "Uncontrolled hazards or irreversible consequences remain unresolved.",
  );

  return steps.slice(
    0,
    INVENTION_CONFIG.maximumVerificationSteps,
  );
}


/* ==========================================================
   UNRESOLVED QUESTIONS
========================================================== */

function createUnresolvedQuestions(
  seed: InventionSeed,
): string[] {
  const questions = [
    "What physical mechanism is actually supported by the original sources?",

    "Which proposed relationships remain reference analogies rather than demonstrated causal connections?",

    "What observable would distinguish the proposed hypothesis from competing explanations?",

    "What existing research or prior art already addresses this architecture?",
  ];

  if (
    seed.kind ===
    "structural-integration"
  ) {
    questions.push(
      "What physical ports, coupling equations and conservation relationships are required?",
    );
  }

  if (
    seed.kind ===
    "mechanism-transfer"
  ) {
    questions.push(
      "Which mathematical invariants or normalized relationships remain valid across the source systems?",
    );
  }

  if (
    seed.kind ===
    "parameter-exploration"
  ) {
    questions.push(
      "Are the reported parameter definitions and experimental conditions directly comparable?",
    );
  }

  return unique([
    ...questions,

    ...seed.discoveries.flatMap(
      (discovery) =>
        discovery.unresolvedQuestions,
    ),
  ]).slice(
    0,
    INVENTION_CONFIG.maximumQuestions,
  );
}


/* ==========================================================
   INVENTION OBJECT CONSTRUCTION
========================================================== */

function createScientificInvention(
  seed: InventionSeed,
): ScientificInvention {
  const sourceIds =
    seed.discoveries.map(
      (discovery) =>
        discovery.id,
    ).sort();

  const id = stableId(
    "genesis-invention",

    seed.kind,

    seed.bridge?.id ||
      "reference",

    ...sourceIds,
  );

  const title =
    createInventionTitle(seed);

  const sources =
    seed.discoveries.map(
      createInventionSource,
    );

  const evidence =
    uniqueEvidence(
      seed.discoveries,
    );

  const mechanisms =
    seed.discoveries.map(
      extractInventionMechanism,
    );

  const architecture =
    createArchitecture(
      id,
      title,
      seed,
    );

  const variables =
    createInventionVariables(
      id,
      seed,
    );

  const hypotheses =
    createHypotheses(
      id,
      seed,
      variables,
    );

  const verificationPlan =
    createVerificationPlan(
      id,
      seed,
    );

  const assessment =
    assessSeed(seed);

  const referenceModelFamilies =
    unique(
      seed.discoveries.map(
        (discovery) =>
          discovery.model?.family ||
          "none",
      ).filter(
        (family) =>
          family !== "none",
      ),
    );

  const referenceExperimentCandidate =
    seed.discoveries.some(
      (discovery) =>
        discovery.capabilities.simulate &&
        discovery.model
          ?.referenceExperimentAvailable,
    );

  const status: InventionStatus =
    seed.kind ===
      "structural-integration"

      ? "architecture-candidate"

      : hypotheses.length > 0

        ? "hypothesis-candidate"

        : "exploratory";

  const body:
    Omit<
      ScientificInvention,
      "fingerprint"
    > = {
    schemaVersion: 1,

    engineVersion:
      INVENTION_CONFIG.engineVersion,

    id,

    title,

    kind:
      seed.kind,

    status,

    objective:
      createObjective(seed),

    sources,

    evidence,

    mechanisms,

    mechanismCompatibility:
      seed.mechanismCompatibility,

    variableCompatibility:
      seed.variableCompatibility,

    architecture,

    variables,

    hypotheses,

    verificationPlan,

    unresolvedQuestions:
      createUnresolvedQuestions(
        seed,
      ),

    assumptions: unique([
      ...architecture.assumptions,

      "All generated hypotheses remain unverified.",

      "Reference models are not automatically applicable to the source systems.",
    ]),

    limitations: unique([
      ...architecture.limitations,

      "The invention engine uses bounded scientific reference rules.",

      "No independent literature or patent novelty search has been performed.",

      "Dimensional compatibility does not establish physical compatibility.",

      "No source quantity is automatically promoted into a validated parameter.",

      "No integrated governing model has been established.",

      "No engineering feasibility or safety certification is implied.",
    ]),

    assessment,

    capabilities: {
      construct:
        architecture.components.length > 0,

      simulate:
        referenceExperimentCandidate,

      synthesize:
        architecture.components.length > 1,

      archive:
        true,
    },

    simulation: {
      referenceModelFamilies,

      referenceExperimentCandidate,

      integratedModelAvailable: false,

      executable: false,

      sourceCalibrated: false,
    },

    originalInventionVerified: false,

    scientificallyValidated: false,

    engineeringValidated: false,
  };

  return {
    ...body,

    fingerprint:
      evidenceHash(
        JSON.stringify(body),
      ),
  };
}


/* ==========================================================
   PAIR CANDIDATE SELECTION
========================================================== */

function pairKey(
  firstId: string,
  secondId: string,
): string {
  return JSON.stringify(
    [
      firstId,
      secondId,
    ].sort(),
  );
}

function generatePairSeeds(
  collection: DiscoveryCollection,
  discoveries: ScientificDiscovery[],
): InventionSeed[] {
  const discoveryMap =
    new Map(
      discoveries.map(
        (discovery) => [
          discovery.id,
          discovery,
        ],
      ),
    );

  const relationships =
    new Map<
      string,
      DiscoveryRelationship
    >();

  for (const relationship of collection.relationships) {
    relationships.set(
      pairKey(
        relationship.sourceDiscoveryId,
        relationship.targetDiscoveryId,
      ),

      relationship,
    );
  }

  const candidates =
    new Map<
      string,
      {
        first: ScientificDiscovery;

        second: ScientificDiscovery;

        relationship:
          DiscoveryRelationship | null;

        priority: number;
      }
    >();

  /*
   * Existing scientific relationships.
   */

  for (const relationship of collection.relationships) {
    const first =
      discoveryMap.get(
        relationship.sourceDiscoveryId,
      );

    const second =
      discoveryMap.get(
        relationship.targetDiscoveryId,
      );

    if (!first || !second) {
      continue;
    }

    candidates.set(
      pairKey(first.id, second.id),

      {
        first,

        second,

        relationship,

        priority:
          relationship.relevanceScore,
      },
    );
  }

  /*
   * Explicit cross-model scientific bridges.
   *
   * These may reveal candidates that have
   * limited lexical overlap.
   */

  for (
    let i = 0;
    i < discoveries.length;
    i++
  ) {
    for (
      let j = i + 1;
      j < discoveries.length;
      j++
    ) {
      const first =
        discoveries[i];

      const second =
        discoveries[j];

      const bridge =
        findIntegrationBridge(
          first,
          second,
        );

      if (!bridge) {
        continue;
      }

      const key =
        pairKey(
          first.id,
          second.id,
        );

      const existing =
        candidates.get(key);

      const relationship =
        relationships.get(key) ||
        null;

      candidates.set(
        key,

        {
          first,

          second,

          relationship,

          priority:
            Math.max(
              existing?.priority || 0,

              0.5 +
                (
                  relationship
                    ?.relevanceScore ||
                  0
                ) * 0.5,
            ),
        },
      );
    }
  }

  /*
   * Limit expensive compatibility analysis
   * to a bounded candidate field.
   */

  const selected =
    Array.from(
      candidates.values(),
    )
      .sort(
        (a, b) =>
          b.priority -
          a.priority ||

          pairKey(
            a.first.id,
            a.second.id,
          ).localeCompare(
            pairKey(
              b.first.id,
              b.second.id,
            ),
          ),
      )
      .slice(
        0,
        INVENTION_CONFIG.maximumPairCandidates,
      );

  const seeds:
    InventionSeed[] = [];

  for (const candidate of selected) {
    const seed =
      createPairSeed(
        candidate.first,
        candidate.second,
        candidate.relationship,
      );

    if (seed) {
      seeds.push(seed);
    }
  }

  return seeds;
}


/* ==========================================================
   INVENTION DIVERSITY CONTROL
========================================================== */

function selectInventionSeeds(
  seeds: InventionSeed[],
): InventionSeed[] {
  const sorted =
    [...seeds].sort(
      (a, b) =>
        b.priority -
        a.priority ||

        a.kind.localeCompare(b.kind) ||

        a.discoveries
          .map(
            (item) => item.id,
          )
          .sort()
          .join(":")
          .localeCompare(
            b.discoveries
              .map(
                (item) => item.id,
              )
              .sort()
              .join(":"),
          ),
    );

  const selected:
    InventionSeed[] = [];

  const counts =
    new Map<string, number>();

  const signatures =
    new Set<string>();

  const kinds:
    InventionKind[] = [
      "parameter-exploration",

      "mechanism-transfer",

      "structural-integration",

      "problem-driven",
    ];

  function add(
    seed: InventionSeed,
  ): boolean {
    if (
      selected.length >=
      INVENTION_CONFIG.maximumInventions
    ) {
      return false;
    }

    const signature =
      JSON.stringify([
        seed.kind,

        seed.bridge?.id ||
          "reference",

        ...seed.discoveries.map(
          (discovery) =>
            discovery.id,
        ).sort(),
      ]);

    if (
      signatures.has(signature)
    ) {
      return false;
    }

    if (
      seed.discoveries.some(
        (discovery) =>
          (
            counts.get(
              discovery.id,
            ) || 0
          ) >=
          INVENTION_CONFIG.maximumInventionsPerDiscovery,
      )
    ) {
      return false;
    }

    selected.push(seed);

    signatures.add(signature);

    for (const discovery of seed.discoveries) {
      counts.set(
        discovery.id,

        (
          counts.get(
            discovery.id,
          ) || 0
        ) + 1,
      );
    }

    return true;
  }

  /*
   * Preserve diversity where valid
   * candidates exist.
   */

  for (const kind of kinds) {
    const candidates =
      sorted.filter(
        (seed) =>
          seed.kind === kind,
      );

    for (const candidate of candidates) {
      if (add(candidate)) {
        break;
      }
    }
  }

  /*
   * Fill the remaining field by
   * exploration priority.
   */

  for (const seed of sorted) {
    if (
      selected.length >=
      INVENTION_CONFIG.maximumInventions
    ) {
      break;
    }

    add(seed);
  }

  return selected;
}


/* ==========================================================
   INVENTION COLLECTION GENERATION
========================================================== */

export function createInventionCollection(
  collection: DiscoveryCollection,
): InventionCollection {
  const discoveries =
    collection.discoveries
      .filter(
        (discovery) =>
          discovery.capabilities.invent &&
          discovery.model !== null,
      )
      .slice(
        0,
        INVENTION_CONFIG.maximumDiscoveries,
      );

  const pairSeeds =
    generatePairSeeds(
      collection,
      discoveries,
    );

  const problemSeeds =
    discoveries
      .map(
        createProblemSeed,
      )
      .filter(
        (
          seed,
        ): seed is InventionSeed =>
          seed !== null,
      );

  const selected =
    selectInventionSeeds([
      ...pairSeeds,
      ...problemSeeds,
    ]);

  const inventions =
    selected
      .map(
        createScientificInvention,
      )
      .sort(
        (a, b) =>
          b.assessment.explorationPriority -
          a.assessment.explorationPriority ||

          a.id.localeCompare(b.id),
      );

  const fingerprint =
    evidenceHash(
      JSON.stringify({
        engineVersion:
          INVENTION_CONFIG.engineVersion,

        discoveryFingerprint:
          collection.fingerprint,

        inventions:
          inventions.map(
            (invention) => [
              invention.id,
              invention.fingerprint,
            ],
          ),
      }),
    );

  return {
    schemaVersion: 1,

    engineVersion:
      INVENTION_CONFIG.engineVersion,

    fingerprint,

    discoveryFingerprint:
      collection.fingerprint,

    signalFingerprint:
      collection.signalFingerprint,

    signalUpdatedAt:
      collection.signalUpdatedAt,

    inventions,

    statistics: {
      discoveries:
        collection.discoveries.length,

      eligibleDiscoveries:
        discoveries.length,

      inventions:
        inventions.length,

      parameterExplorations:
        inventions.filter(
          (item) =>
            item.kind ===
            "parameter-exploration",
        ).length,

      mechanismTransfers:
        inventions.filter(
          (item) =>
            item.kind ===
            "mechanism-transfer",
        ).length,

      structuralIntegrations:
        inventions.filter(
          (item) =>
            item.kind ===
            "structural-integration",
        ).length,

      problemDrivenInventions:
        inventions.filter(
          (item) =>
            item.kind ===
            "problem-driven",
        ).length,

      components:
        inventions.reduce(
          (total, item) =>
            total +
            item.architecture.components.length,
          0,
        ),

      interfaces:
        inventions.reduce(
          (total, item) =>
            total +
            item.architecture.interfaces.length,
          0,
        ),

      hypotheses:
        inventions.reduce(
          (total, item) =>
            total +
            item.hypotheses.length,
          0,
        ),

      variableComparisons:
        inventions.reduce(
          (total, item) =>
            total +
            item.variableCompatibility.length,
          0,
        ),

      referenceExperimentCandidates:
        inventions.filter(
          (item) =>
            item.simulation
              .referenceExperimentCandidate,
        ).length,
    },

    error:
      collection.error,
  };
}


/* ==========================================================
   SERVER-SIDE LOADER
========================================================== */

export async function loadGenesisInventions():
  Promise<InventionCollection> {
  const discoveries =
    await loadGenesisDiscoveries();

  return createInventionCollection(
    discoveries,
  );
}


/* ==========================================================
   INVENTION ACCESS
========================================================== */

export function getInventionById(
  collection: InventionCollection,
  id: string,
): ScientificInvention | undefined {
  return collection.inventions.find(
    (invention) =>
      invention.id === id,
  );
}

export function getInventionsByKind(
  collection: InventionCollection,
  kind: InventionKind,
): ScientificInvention[] {
  return collection.inventions.filter(
    (invention) =>
      invention.kind === kind,
  );
}

export function getInventionsByDiscovery(
  collection: InventionCollection,
  discoveryId: string,
): ScientificInvention[] {
  return collection.inventions.filter(
    (invention) =>
      invention.sources.some(
        (source) =>
          source.discoveryId ===
          discoveryId,
      ),
  );
}

export function getInventionsBySignal(
  collection: InventionCollection,
  signalId: string,
): ScientificInvention[] {
  return collection.inventions.filter(
    (invention) =>
      invention.evidence.some(
        (evidence) =>
          evidence.signalId ===
          signalId,
      ),
  );
}

export function getInventionsForOperation(
  collection: InventionCollection,
  operation:
    keyof ScientificInvention["capabilities"],
): ScientificInvention[] {
  return collection.inventions.filter(
    (invention) =>
      invention.capabilities[operation],
  );
}


/* ==========================================================
   INVENTION SEARCH
========================================================== */

export function searchInventions(
  collection: InventionCollection,
  query: string,
): ScientificInvention[] {
  const terms =
    unique(
      normalize(
        query.slice(0, 500),
      )
        .split(/\s+/)
        .filter(Boolean),
    ).slice(0, 10);

  if (terms.length === 0) {
    return collection.inventions;
  }

  return collection.inventions
    .map((invention) => {
      const title =
        normalize(
          invention.title,
        );

      const content =
        normalize([
          invention.title,

          invention.kind,

          invention.objective,

          ...invention.sources.map(
            (source) =>
              `${source.title} ${source.domain} ${source.phenomenon}`,
          ),

          ...invention.mechanisms.map(
            (mechanism) =>
              mechanism.name,
          ),

          ...invention.architecture.components.map(
            (component) =>
              component.name,
          ),

          ...invention.hypotheses.map(
            (hypothesis) =>
              hypothesis.statement,
          ),
        ].join(" "));

      const matched =
        terms.filter(
          (term) =>
            content.includes(term),
        );

      const score =
        matched.length +

        terms.filter(
          (term) =>
            title.includes(term),
        ).length * 2;

      return {
        invention,

        score,

        matched:
          matched.length,
      };
    })
    .filter(
      (item) =>
        item.matched ===
        terms.length,
    )
    .sort(
      (a, b) =>
        b.score -
        a.score ||

        b.invention.assessment
          .explorationPriority -

        a.invention.assessment
          .explorationPriority,
    )
    .map(
      (item) =>
        item.invention,
    );
}


/* ==========================================================
   INVENTION READINESS
========================================================== */

export interface InventionReadiness {
  inventionId: string;

  sourceCount: number;

  componentCount: number;

  interfaceCount: number;

  hypothesisCount: number;

  requiredVariables: number;

  unresolvedVariables: number;

  compatibleDimensions: number;

  incompatibleDimensions: number;

  unresolvedInterfaces: number;

  verificationSteps: number;

  completedVerificationSteps: number;

  referenceExperimentCandidate: boolean;

  integratedModelAvailable: false;

  scientificallyValidated: false;

  engineeringValidated: false;

  blockers: string[];
}

export function inspectInventionReadiness(
  invention: ScientificInvention,
): InventionReadiness {
  const required =
    invention.variables.filter(
      (variable) =>
        variable.required,
    );

  const unresolved =
    required.filter(
      (variable) =>
        variable.value === null ||
        !variable.validated,
    );

  const unresolvedInterfaces =
    invention.architecture.interfaces.filter(
      (item) =>
        !item.compatibilityVerified,
    ).length;

  const incompatibleDimensions =
    invention.variableCompatibility.filter(
      (item) =>
        item.status ===
        "dimension-incompatible",
    ).length;

  const blockers: string[] = [];

  if (unresolved.length > 0) {
    blockers.push(
      `${unresolved.length} required variables remain unresolved.`,
    );
  }

  if (unresolvedInterfaces > 0) {
    blockers.push(
      `${unresolvedInterfaces} interface definitions require verification.`,
    );
  }

  if (incompatibleDimensions > 0) {
    blockers.push(
      `${incompatibleDimensions} candidate variable comparisons have incompatible dimensions.`,
    );
  }

  if (
    invention.hypotheses.some(
      (hypothesis) =>
        hypothesis.independentVariables.length === 0 ||
        hypothesis.dependentVariables.length === 0,
    )
  ) {
    blockers.push(
      "One or more hypotheses require explicit independent and dependent variables.",
    );
  }

  blockers.push(
    "Original source verification remains incomplete.",

    "Quantitative experimental acceptance criteria remain unresolved.",

    "Independent novelty and prior-art assessment remain incomplete.",

    "No integrated executable model has been established.",

    "Engineering feasibility and safety remain unverified.",
  );

  return {
    inventionId:
      invention.id,

    sourceCount:
      invention.sources.length,

    componentCount:
      invention.architecture.components.length,

    interfaceCount:
      invention.architecture.interfaces.length,

    hypothesisCount:
      invention.hypotheses.length,

    requiredVariables:
      required.length,

    unresolvedVariables:
      unresolved.length,

    compatibleDimensions:
      invention.variableCompatibility.filter(
        (item) =>
          item.status ===
          "dimension-compatible",
      ).length,

    incompatibleDimensions,

    unresolvedInterfaces,

    verificationSteps:
      invention.verificationPlan.length,

    completedVerificationSteps:
      invention.verificationPlan.filter(
        (step) =>
          step.completed,
      ).length,

    referenceExperimentCandidate:
      invention.simulation
        .referenceExperimentCandidate,

    integratedModelAvailable: false,

    scientificallyValidated: false,

    engineeringValidated: false,

    blockers,
  };
}


/* ==========================================================
   ARCHITECTURE INTEGRITY

   Checks internal data consistency only.

   This does not verify scientific truth,
   physical feasibility or authenticity.
========================================================== */

export interface InventionIntegrity {
  valid: boolean;

  errors: string[];
}

export function validateInventionIntegrity(
  invention: ScientificInvention,
): InventionIntegrity {
  const errors: string[] = [];

  const components =
    invention.architecture.components;

  const componentIds =
    new Set(
      components.map(
        (item) =>
          item.id,
      ),
    );

  const variableIds =
    new Set(
      invention.variables.map(
        (item) =>
          item.id,
      ),
    );

  const compatibilityIds =
    new Set(
      invention.variableCompatibility.map(
        (item) =>
          item.id,
      ),
    );

  const sourceIds =
    new Set(
      invention.sources.map(
        (item) =>
          item.discoveryId,
      ),
    );

  const interfaceIds =
    new Set<string>();

  if (
    componentIds.size !==
    components.length
  ) {
    errors.push(
      "Duplicate component identifiers.",
    );
  }

  if (
    variableIds.size !==
    invention.variables.length
  ) {
    errors.push(
      "Duplicate variable identifiers.",
    );
  }

  for (const component of components) {
    if (
      component.discoveryId !== null &&
      !sourceIds.has(
        component.discoveryId,
      )
    ) {
      errors.push(
        `Unknown component source: ${component.id}`,
      );
    }
  }

  for (
    const connection
    of invention.architecture.interfaces
  ) {
    if (
      interfaceIds.has(
        connection.id,
      )
    ) {
      errors.push(
        `Duplicate interface: ${connection.id}`,
      );
    }

    interfaceIds.add(
      connection.id,
    );

    if (
      !componentIds.has(
        connection.sourceComponentId,
      ) ||

      !componentIds.has(
        connection.targetComponentId,
      )
    ) {
      errors.push(
        `Unresolved interface endpoint: ${connection.id}`,
      );
    }

    for (
      const compatibilityId
      of connection.variableCompatibilityIds
    ) {
      if (
        !compatibilityIds.has(
          compatibilityId,
        )
      ) {
        errors.push(
          `Unknown compatibility reference: ${compatibilityId}`,
        );
      }
    }
  }

  for (const hypothesis of invention.hypotheses) {
    const references = [
      ...hypothesis.independentVariables,

      ...hypothesis.dependentVariables,

      ...hypothesis.controlledVariables,
    ];

    for (const variableId of references) {
      if (
        !variableIds.has(
          variableId,
        )
      ) {
        errors.push(
          `Unknown hypothesis variable: ${variableId}`,
        );
      }
    }
  }

  const {
    fingerprint,
    ...body
  } = invention;

  const expectedFingerprint =
    evidenceHash(
      JSON.stringify(body),
    );

  if (
    fingerprint !==
    expectedFingerprint
  ) {
    errors.push(
      "Invention fingerprint mismatch.",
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
   PORTABLE INVENTION SNAPSHOT

   Founder-controlled archival selection.

   No automatic filesystem writes.
   No mandatory database.
   No external storage dependency.
========================================================== */

export interface InventionSnapshot {
  format:
    "archenova.genesis.invention";

  schemaVersion: 1;

  engineVersion: string;

  exportedAt: string;

  fingerprint: string;

  invention: ScientificInvention;
}

export function createInventionSnapshot(
  invention: ScientificInvention,
): InventionSnapshot {
  const integrity =
    validateInventionIntegrity(
      invention,
    );

  if (!integrity.valid) {
    throw new Error(
      `Invalid invention object: ${integrity.errors.join("; ")}`,
    );
  }

  const portableInvention =
    JSON.parse(
      JSON.stringify(invention),
    ) as ScientificInvention;

  return {
    format:
      "archenova.genesis.invention",

    schemaVersion: 1,

    engineVersion:
      INVENTION_CONFIG.engineVersion,

    exportedAt:
      new Date().toISOString(),

    fingerprint:
      evidenceHash(
        JSON.stringify(
          portableInvention,
        ),
      ),

    invention:
      portableInvention,
  };
}

export function serializeInvention(
  invention: ScientificInvention,
): string {
  return JSON.stringify(
    createInventionSnapshot(
      invention,
    ),

    null,

    2,
  );
}