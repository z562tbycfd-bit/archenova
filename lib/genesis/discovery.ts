import "server-only";

import {
  evidenceHash,
  loadGenesisSignals,
  type GenesisSignal,
  type SignalCollection,
  type ScientificDomain,
  type ScientificPhenomenon,
  type SignalQuantity,
} from "./signal";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 01 — SCIENTIFIC DISCOVERY

   Signal
     ↓
   Evidence
     ↓
   Phenomenon
     ↓
   Structure
     ↓
   Variables
     ↓
   Scientific Principles
     ↓
   Relationships
     ↓
   Discovery Object

   Evidence is never equivalent to interpretation.
   A scientific candidate is never equivalent to validation.
========================================================== */


/* ==========================================================
   CONFIGURATION
========================================================== */

export const DISCOVERY_CONFIG = {
  schemaVersion: 1,
  engineVersion: "1.0.0",

  maximumDiscoveries: 200,
  maximumRelationships: 300,
  maximumRelationshipsPerDiscovery: 8,

  maximumConcepts: 30,
  maximumStructures: 24,
  maximumVariables: 24,

  minimumSharedConcepts: 2,
  minimumRelationshipScore: 0.12,
} as const;


/* ==========================================================
   DISCOVERY TYPES
========================================================== */

export type DiscoveryStatus =
  | "unresolved"
  | "observed"
  | "model-candidate";

export type KnowledgeOrigin =
  | "signal-excerpt"
  | "scientific-reference"
  | "genesis-inference";

export type StructureKind =
  | "spatial"
  | "mechanical"
  | "field"
  | "material"
  | "biological"
  | "network"
  | "functional"
  | "unresolved";

export type ModelFamily =
  | "aerodynamic-reference"
  | "two-body-orbit"
  | "harmonic-wave"
  | "damped-oscillator"
  | "thermal-diffusion"
  | "mass-diffusion"
  | "rc-circuit"
  | "crystal-lattice"
  | "quantum-reference"
  | "biological-reference"
  | "network-reference"
  | "energy-balance"
  | "none";

export type RelationshipKind =
  | "same-phenomenon"
  | "parameter-comparison"
  | "shared-mechanism-candidate"
  | "cross-domain-candidate";

export type VariableStatus =
  | "unresolved"
  | "source-candidate";

export type VariableRole =
  | "input"
  | "state"
  | "output"
  | "parameter"
  | "constraint";


/* ==========================================================
   EVIDENCE REFERENCES
========================================================== */

export interface DiscoveryEvidence {
  signalId: string;

  originalId: string;

  title: string;

  publisher: string;

  url: string;

  publishedAt: string | null;

  updatedAt: string | null;

  summary: string;

  observation: string;

  fingerprint: string;

  sourceVerified: false;
}


/* ==========================================================
   SCIENTIFIC STRUCTURE
========================================================== */

export interface DiscoveryStructure {
  id: string;

  name: string;

  kind: StructureKind;

  role: string;

  origin: KnowledgeOrigin;

  matchedTerms: string[];

  evidenceIds: string[];

  geometryVerified: false;
}

export interface StructuralConnection {
  id: string;

  sourceId: string;

  targetId: string;

  relationship: string;

  origin: KnowledgeOrigin;

  evidenceIds: string[];

  physicallyVerified: false;
}


/* ==========================================================
   SCIENTIFIC VARIABLES
========================================================== */

export interface DiscoveryVariable {
  id: string;

  name: string;

  symbol: string;

  unit: string;

  role: VariableRole;

  description: string;

  value: number | null;

  origin: KnowledgeOrigin;

  status: VariableStatus;

  quantityCandidates: SignalQuantity[];

  evidenceIds: string[];

  validated: false;
}


/* ==========================================================
   SCIENTIFIC PRINCIPLES
========================================================== */

export interface ScientificPrinciple {
  id: string;

  name: string;

  equation: string | null;

  description: string;

  assumptions: string[];

  limitations: string[];

  origin: "scientific-reference";

  applicabilityVerified: false;
}


/* ==========================================================
   MODEL CANDIDATE
========================================================== */

export interface DiscoveryModel {
  family: ModelFamily;

  title: string;

  equation: string | null;

  requiredVariables: string[];

  missingVariables: string[];

  assumptions: string[];

  limitations: string[];

  referenceExperimentAvailable: boolean;

  sourceCalibrated: false;

  executable: false;

  validated: false;
}


/* ==========================================================
   SCIENTIFIC RELATIONSHIPS
========================================================== */

export interface DiscoveryRelationship {
  id: string;

  sourceDiscoveryId: string;

  targetDiscoveryId: string;

  kind: RelationshipKind;

  sharedConcepts: string[];

  sharedPhenomena: ScientificPhenomenon[];

  sharedVariables: string[];

  relevanceScore: number;

  comparison: {
    variable: string;

    firstCandidates: SignalQuantity[];

    secondCandidates: SignalQuantity[];

    unitsConfirmed: boolean;

    comparisonVerified: false;
  }[];

  hypothesis: string;

  verificationRequirements: string[];

  evidenceIds: string[];

  origin: "genesis-inference";

  validated: false;
}


/* ==========================================================
   COMMON DISCOVERY OBJECT

   Shared by:

   Invent
   Construct
   Simulate
   Synthesize
   Archive
========================================================== */

export interface ScientificDiscovery {
  schemaVersion: 1;

  engineVersion: string;

  id: string;

  fingerprint: string;

  title: string;

  domain: ScientificDomain;

  phenomenon: ScientificPhenomenon;

  secondaryPhenomena: ScientificPhenomenon[];

  status: DiscoveryStatus;

  evidence: DiscoveryEvidence[];

  concepts: string[];

  structures: DiscoveryStructure[];

  connections: StructuralConnection[];

  variables: DiscoveryVariable[];

  quantities: SignalQuantity[];

  principles: ScientificPrinciple[];

  model: DiscoveryModel | null;

  relationships: DiscoveryRelationship[];

  capabilities: {
    discover: boolean;

    invent: boolean;

    construct: boolean;

    simulate: boolean;

    synthesize: boolean;

    archive: boolean;
  };

  unresolvedQuestions: string[];

  limitations: string[];

  sourceVerified: false;

  scientificallyValidated: false;
}


/* ==========================================================
   DISCOVERY COLLECTION
========================================================== */

export interface DiscoveryCollection {
  schemaVersion: 1;

  engineVersion: string;

  fingerprint: string;

  signalFingerprint: string;

  signalUpdatedAt: string | null;

  discoveries: ScientificDiscovery[];

  relationships: DiscoveryRelationship[];

  statistics: {
    signals: number;

    discoveries: number;

    unresolved: number;

    modelCandidates: number;

    structures: number;

    variables: number;

    quantities: number;

    relationships: number;

    crossDomainRelationships: number;

    referenceExperimentCandidates: number;
  };

  error: string | null;
}


/* ==========================================================
   INTERNAL SCIENTIFIC REFERENCE TYPES
========================================================== */

interface StructureReference {
  key: string;

  name: string;

  kind: StructureKind;

  role: string;

  terms: readonly string[];
}

interface ConnectionReference {
  source: string;

  target: string;

  relationship: string;
}

interface VariableReference {
  key: string;

  name: string;

  symbol: string;

  unit: string;

  role: VariableRole;

  description: string;

  terms: readonly string[];

  acceptedUnits: readonly string[];

  required: boolean;
}

interface PhenomenonReference {
  title: string;

  family: ModelFamily;

  equation: string | null;

  principle: string;

  description: string;

  structures: readonly StructureReference[];

  connections: readonly ConnectionReference[];

  variables: readonly VariableReference[];

  assumptions: readonly string[];

  limitations: readonly string[];

  referenceExperimentAvailable: boolean;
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

function escapeRegExp(
  value: string,
): string {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
}

function containsTerm(
  content: string,
  term: string,
): boolean {
  const normalizedTerm =
    normalize(term);

  if (!normalizedTerm) {
    return false;
  }

  const expression = new RegExp(
    `(?:^|[^a-z0-9])${escapeRegExp(normalizedTerm)}(?:$|[^a-z0-9])`,
    "i",
  );

  return expression.test(
    normalize(content),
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

function normalizeUnit(
  unit: string,
): string {
  return unit
    .normalize("NFKC")
    .replace(/μ/g, "µ")
    .replace(/\s+/g, "");
}


/* ==========================================================
   SCIENTIFIC REFERENCE LIBRARY

   These references are introduced by Genesis.

   They are not claims that the corresponding
   Signal has demonstrated the reference model.
========================================================== */

const REFERENCES:
  Partial<
    Record<
      ScientificPhenomenon,
      PhenomenonReference
    >
  > = {

  /* ========================================================
     AERODYNAMICS
  ======================================================== */

  aerodynamics: {
    title: "Aerodynamic System",

    family: "aerodynamic-reference",

    equation: "L = ½ρv²SCₗ",

    principle: "Aerodynamic Lift",

    description:
      "Reference relationship between fluid density, flow velocity, reference area, lift coefficient and aerodynamic lift.",

    structures: [
      {
        key: "body",
        name: "Aerodynamic Body",
        kind: "spatial",
        role: "Body interacting with fluid flow.",
        terms: [
          "airfoil",
          "wing",
          "canard",
          "aircraft",
        ],
      },
      {
        key: "flow",
        name: "Flow Field",
        kind: "field",
        role: "Fluid velocity distribution.",
        terms: [
          "computed flows",
          "velocity distribution",
          "airflow",
          "fluid flow",
        ],
      },
      {
        key: "pressure",
        name: "Pressure Field",
        kind: "field",
        role: "Pressure distribution around the body.",
        terms: [
          "pressure distribution",
          "pressure field",
          "pressure coefficient",
        ],
      },
      {
        key: "force",
        name: "Aerodynamic Force",
        kind: "functional",
        role: "Integrated aerodynamic loading.",
        terms: [
          "lift",
          "drag",
          "aerodynamic force",
        ],
      },
    ],

    connections: [
      {
        source: "flow",
        target: "body",
        relationship: "fluid-structure interaction",
      },
      {
        source: "body",
        target: "pressure",
        relationship: "boundary-conditioned pressure",
      },
      {
        source: "pressure",
        target: "force",
        relationship: "surface pressure contribution",
      },
    ],

    variables: [
      {
        key: "angle",
        name: "Reported Angle",
        symbol: "α",
        unit: "°",
        role: "input",
        description:
          "Reported angular condition; angle definition and unit require confirmation.",
        terms: [
          "angle",
          "angle of attack",
        ],
        acceptedUnits: ["°"],
        required: false,
      },
      {
        key: "density",
        name: "Fluid Density",
        symbol: "ρ",
        unit: "kg/m³",
        role: "parameter",
        description:
          "Density of the surrounding fluid.",
        terms: [
          "density",
          "fluid density",
          "air density",
        ],
        acceptedUnits: [
          "kg/m³",
          "kg/m3",
        ],
        required: true,
      },
      {
        key: "velocity",
        name: "Flow Velocity",
        symbol: "v",
        unit: "m/s",
        role: "input",
        description:
          "Reference flow velocity.",
        terms: [
          "velocity",
          "flow velocity",
          "airspeed",
        ],
        acceptedUnits: ["m/s"],
        required: true,
      },
      {
        key: "area",
        name: "Reference Area",
        symbol: "S",
        unit: "m²",
        role: "parameter",
        description:
          "Reference area used to define the lift coefficient.",
        terms: [
          "wing area",
          "reference area",
        ],
        acceptedUnits: [
          "m²",
          "m2",
        ],
        required: true,
      },
      {
        key: "lift-coefficient",
        name: "Lift Coefficient",
        symbol: "Cₗ",
        unit: "1",
        role: "parameter",
        description:
          "Dimensionless coefficient requiring aerodynamic data or a justified model.",
        terms: [
          "lift coefficient",
        ],
        acceptedUnits: ["1"],
        required: true,
      },
      {
        key: "lift",
        name: "Lift",
        symbol: "L",
        unit: "N",
        role: "output",
        description:
          "Aerodynamic lift force.",
        terms: [
          "lift force",
          "aerodynamic lift",
        ],
        acceptedUnits: ["N"],
        required: false,
      },
    ],

    assumptions: [
      "A consistent reference area and velocity are defined.",
      "The lift coefficient corresponds to the operating condition.",
      "Fluid properties are specified.",
    ],

    limitations: [
      "The lift equation does not reconstruct a CFD flow field.",
      "Angle alone does not determine lift or pressure distribution.",
      "Actual geometry, Reynolds number and Mach number may be required.",
    ],

    referenceExperimentAvailable: true,
  },


  /* ========================================================
     ORBITAL DYNAMICS
  ======================================================== */

  "orbital-dynamics": {
    title: "Orbital System",

    family: "two-body-orbit",

    equation: "r̈ = −μr / |r|³",

    principle: "Newtonian Gravitation",

    description:
      "Reference acceleration of a body under a central Newtonian gravitational field.",

    structures: [
      {
        key: "central-body",
        name: "Central Body",
        kind: "spatial",
        role: "Source of the central gravitational field.",
        terms: [
          "planet",
          "star",
          "central body",
          "earth",
        ],
      },
      {
        key: "orbiting-body",
        name: "Orbiting Body",
        kind: "spatial",
        role: "Body moving within the gravitational field.",
        terms: [
          "satellite",
          "spacecraft",
          "orbiting body",
        ],
      },
      {
        key: "gravity",
        name: "Gravitational Field",
        kind: "field",
        role: "Central gravitational interaction.",
        terms: [
          "gravity",
          "gravitational",
          "gravitation",
        ],
      },
      {
        key: "trajectory",
        name: "Trajectory",
        kind: "spatial",
        role: "Time-dependent orbital position.",
        terms: [
          "orbit",
          "orbits",
          "trajectory",
          "orbital dynamics",
        ],
      },
    ],

    connections: [
      {
        source: "central-body",
        target: "gravity",
        relationship: "gravitational source",
      },
      {
        source: "gravity",
        target: "orbiting-body",
        relationship: "gravitational acceleration",
      },
      {
        source: "orbiting-body",
        target: "trajectory",
        relationship: "time-dependent motion",
      },
    ],

    variables: [
      {
        key: "gravitational-parameter",
        name: "Gravitational Parameter",
        symbol: "μ",
        unit: "m³/s²",
        role: "parameter",
        description:
          "Gravitational parameter of the two-body system.",
        terms: [
          "gravitational parameter",
        ],
        acceptedUnits: [
          "m³/s²",
          "m3/s2",
        ],
        required: true,
      },
      {
        key: "initial-position",
        name: "Initial Position Vector",
        symbol: "r₀",
        unit: "m",
        role: "state",
        description:
          "Three-dimensional initial relative position.",
        terms: [
          "initial position",
          "orbital radius",
        ],
        acceptedUnits: [
          "m",
          "km",
        ],
        required: true,
      },
      {
        key: "initial-velocity",
        name: "Initial Velocity Vector",
        symbol: "v₀",
        unit: "m/s",
        role: "state",
        description:
          "Three-dimensional initial relative velocity.",
        terms: [
          "initial velocity",
          "orbital velocity",
        ],
        acceptedUnits: [
          "m/s",
          "km/s",
        ],
        required: true,
      },
    ],

    assumptions: [
      "Newtonian gravitational regime.",
      "Two-body approximation.",
      "Initial position and velocity vectors are known.",
    ],

    limitations: [
      "Scalar radius and speed do not uniquely specify an orbit.",
      "Third-body perturbations and relativistic effects are excluded.",
    ],

    referenceExperimentAvailable: true,
  },


  /* ========================================================
     WAVE PROPAGATION
  ======================================================== */

  "wave-propagation": {
    title: "Wave Propagation System",

    family: "harmonic-wave",

    equation: "u(x,t) = A sin(kx − ωt + φ)",

    principle: "Harmonic Wave Propagation",

    description:
      "Reference representation of a monochromatic traveling wave.",

    structures: [
      {
        key: "source",
        name: "Wave Source",
        kind: "functional",
        role: "Origin of excitation.",
        terms: [
          "wave source",
          "excitation",
          "emitter",
        ],
      },
      {
        key: "medium",
        name: "Propagation Domain",
        kind: "spatial",
        role: "Domain through which the wave propagates.",
        terms: [
          "medium",
          "waveguide",
          "optical fiber",
          "photonic",
        ],
      },
      {
        key: "wave",
        name: "Wave Field",
        kind: "field",
        role: "Spatially and temporally varying field.",
        terms: [
          "wave propagation",
          "wavefront",
          "interference",
          "diffraction",
        ],
      },
    ],

    connections: [
      {
        source: "source",
        target: "wave",
        relationship: "excitation",
      },
      {
        source: "medium",
        target: "wave",
        relationship: "propagation conditions",
      },
    ],

    variables: [
      {
        key: "amplitude",
        name: "Amplitude",
        symbol: "A",
        unit: "model-dependent",
        role: "parameter",
        description:
          "Amplitude with units determined by the physical field.",
        terms: ["amplitude"],
        acceptedUnits: [],
        required: true,
      },
      {
        key: "wavelength",
        name: "Wavelength",
        symbol: "λ",
        unit: "m",
        role: "parameter",
        description:
          "Spatial period of the wave.",
        terms: ["wavelength"],
        acceptedUnits: [
          "m",
          "mm",
          "µm",
          "nm",
        ],
        required: true,
      },
      {
        key: "frequency",
        name: "Frequency",
        symbol: "f",
        unit: "Hz",
        role: "parameter",
        description:
          "Temporal frequency of the wave.",
        terms: ["frequency"],
        acceptedUnits: [
          "Hz",
          "kHz",
          "MHz",
          "GHz",
        ],
        required: true,
      },
      {
        key: "phase",
        name: "Initial Phase",
        symbol: "φ",
        unit: "rad",
        role: "parameter",
        description:
          "Initial phase offset.",
        terms: [
          "initial phase",
          "phase offset",
        ],
        acceptedUnits: ["rad"],
        required: true,
      },
    ],

    assumptions: [
      "Single-frequency traveling wave.",
      "A homogeneous propagation domain.",
      "k = 2π/λ and ω = 2πf.",
    ],

    limitations: [
      "Dispersion, nonlinearities and boundary reflections are excluded.",
      "The physical meaning of amplitude must be established.",
    ],

    referenceExperimentAvailable: true,
  },


  /* ========================================================
     MECHANICAL OSCILLATION
  ======================================================== */

  "mechanical-oscillation": {
    title: "Mechanical Oscillation System",

    family: "damped-oscillator",

    equation: "mẍ + cẋ + kx = 0",

    principle: "Linear Mechanical Dynamics",

    description:
      "Reference free-response model of a damped single-degree-of-freedom oscillator.",

    structures: [
      {
        key: "mass",
        name: "Inertial Body",
        kind: "mechanical",
        role: "Stores kinetic energy.",
        terms: [
          "mass",
          "inertia",
          "oscillator",
        ],
      },
      {
        key: "spring",
        name: "Restoring Element",
        kind: "mechanical",
        role: "Provides linear restoring force.",
        terms: [
          "spring",
          "stiffness",
          "spring constant",
        ],
      },
      {
        key: "damper",
        name: "Dissipative Element",
        kind: "mechanical",
        role: "Dissipates mechanical energy.",
        terms: [
          "damping",
          "damper",
        ],
      },
    ],

    connections: [
      {
        source: "spring",
        target: "mass",
        relationship: "restoring force",
      },
      {
        source: "damper",
        target: "mass",
        relationship: "velocity-dependent resistance",
      },
    ],

    variables: [
      {
        key: "mass",
        name: "Mass",
        symbol: "m",
        unit: "kg",
        role: "parameter",
        description:
          "Effective oscillating mass.",
        terms: ["mass"],
        acceptedUnits: [
          "kg",
          "g",
          "mg",
        ],
        required: true,
      },
      {
        key: "stiffness",
        name: "Stiffness",
        symbol: "k",
        unit: "N/m",
        role: "parameter",
        description:
          "Linear restoring coefficient.",
        terms: [
          "stiffness",
          "spring constant",
        ],
        acceptedUnits: ["N/m"],
        required: true,
      },
      {
        key: "damping",
        name: "Damping Coefficient",
        symbol: "c",
        unit: "N·s/m",
        role: "parameter",
        description:
          "Linear viscous damping coefficient.",
        terms: [
          "damping coefficient",
          "viscous damping",
        ],
        acceptedUnits: [
          "N·s/m",
          "Ns/m",
        ],
        required: true,
      },
      {
        key: "initial-displacement",
        name: "Initial Displacement",
        symbol: "x₀",
        unit: "m",
        role: "state",
        description:
          "Initial displacement from equilibrium.",
        terms: [
          "initial displacement",
        ],
        acceptedUnits: [
          "m",
          "cm",
          "mm",
        ],
        required: true,
      },
      {
        key: "initial-velocity",
        name: "Initial Velocity",
        symbol: "v₀",
        unit: "m/s",
        role: "state",
        description:
          "Initial mechanical velocity.",
        terms: [
          "initial velocity",
        ],
        acceptedUnits: ["m/s"],
        required: true,
      },
    ],

    assumptions: [
      "Single mechanical degree of freedom.",
      "Linear restoring force.",
      "Linear viscous damping.",
      "No external forcing.",
    ],

    limitations: [
      "Nonlinear resonance and structural coupling are excluded.",
      "Signal-specific boundary conditions remain unresolved.",
    ],

    referenceExperimentAvailable: true,
  },


  /* ========================================================
     THERMAL TRANSPORT
  ======================================================== */

  "thermal-transport": {
    title: "Thermal Transport System",

    family: "thermal-diffusion",

    equation: "∂T/∂t = α∇²T",

    principle: "Heat Diffusion",

    description:
      "Reference heat equation for a homogeneous material with constant thermal diffusivity and no internal heat generation.",

    structures: [
      {
        key: "material",
        name: "Thermal Medium",
        kind: "material",
        role: "Material through which heat is transported.",
        terms: [
          "material",
          "thermal conductivity",
          "heat conduction",
        ],
      },
      {
        key: "temperature",
        name: "Temperature Field",
        kind: "field",
        role: "Spatial temperature distribution.",
        terms: [
          "temperature",
          "temperature gradient",
        ],
      },
      {
        key: "boundary",
        name: "Thermal Boundary",
        kind: "spatial",
        role: "Thermal boundary conditions.",
        terms: [
          "boundary condition",
          "heat flux",
          "heat transfer",
        ],
      },
    ],

    connections: [
      {
        source: "material",
        target: "temperature",
        relationship: "thermal transport properties",
      },
      {
        source: "boundary",
        target: "temperature",
        relationship: "boundary conditions",
      },
    ],

    variables: [
      {
        key: "diffusivity",
        name: "Thermal Diffusivity",
        symbol: "α",
        unit: "m²/s",
        role: "parameter",
        description:
          "Thermal diffusivity of the medium.",
        terms: [
          "thermal diffusivity",
        ],
        acceptedUnits: [
          "m²/s",
          "m2/s",
        ],
        required: true,
      },
      {
        key: "temperature",
        name: "Temperature",
        symbol: "T",
        unit: "K",
        role: "state",
        description:
          "Temperature field requiring initial and boundary conditions.",
        terms: [
          "temperature",
          "initial temperature",
        ],
        acceptedUnits: [
          "K",
          "°C",
        ],
        required: true,
      },
      {
        key: "length",
        name: "Characteristic Length",
        symbol: "L",
        unit: "m",
        role: "parameter",
        description:
          "Characteristic transport-domain length.",
        terms: [
          "length",
          "thickness",
        ],
        acceptedUnits: [
          "m",
          "cm",
          "mm",
          "µm",
        ],
        required: true,
      },
    ],

    assumptions: [
      "Homogeneous isotropic medium.",
      "Constant thermal diffusivity.",
      "No internal heat generation.",
      "Defined initial and boundary conditions.",
    ],

    limitations: [
      "Convection and radiation are not included.",
      "Phase transitions require a different model.",
    ],

    referenceExperimentAvailable: true,
  },


  /* ========================================================
     MASS DIFFUSION
  ======================================================== */

  diffusion: {
    title: "Diffusion System",

    family: "mass-diffusion",

    equation: "∂C/∂t = D∇²C",

    principle: "Fickian Diffusion",

    description:
      "Reference diffusion equation for constant diffusivity without reaction or advection.",

    structures: [
      {
        key: "medium",
        name: "Diffusion Medium",
        kind: "material",
        role: "Transport domain.",
        terms: [
          "medium",
          "molecular transport",
          "mass transport",
        ],
      },
      {
        key: "concentration",
        name: "Concentration Field",
        kind: "field",
        role: "Spatial concentration distribution.",
        terms: [
          "concentration",
          "concentration gradient",
        ],
      },
      {
        key: "flux",
        name: "Diffusive Flux",
        kind: "functional",
        role: "Transport driven by concentration gradients.",
        terms: [
          "diffusion",
          "particle diffusion",
          "fick",
        ],
      },
    ],

    connections: [
      {
        source: "concentration",
        target: "flux",
        relationship: "gradient-driven transport",
      },
      {
        source: "medium",
        target: "flux",
        relationship: "transport properties",
      },
    ],

    variables: [
      {
        key: "diffusivity",
        name: "Diffusion Coefficient",
        symbol: "D",
        unit: "m²/s",
        role: "parameter",
        description:
          "Effective diffusion coefficient.",
        terms: [
          "diffusion coefficient",
          "diffusivity",
        ],
        acceptedUnits: [
          "m²/s",
          "m2/s",
        ],
        required: true,
      },
      {
        key: "concentration",
        name: "Concentration",
        symbol: "C",
        unit: "mol/m³",
        role: "state",
        description:
          "Reference molar concentration field.",
        terms: [
          "concentration",
        ],
        acceptedUnits: [
          "mol/m³",
          "mol/m3",
        ],
        required: true,
      },
      {
        key: "length",
        name: "Transport Length",
        symbol: "L",
        unit: "m",
        role: "parameter",
        description:
          "Characteristic diffusion distance.",
        terms: [
          "distance",
          "length",
          "thickness",
        ],
        acceptedUnits: [
          "m",
          "mm",
          "µm",
          "nm",
        ],
        required: true,
      },
    ],

    assumptions: [
      "Constant diffusion coefficient.",
      "No bulk advection.",
      "No chemical reaction.",
      "Specified initial and boundary conditions.",
    ],

    limitations: [
      "Anomalous diffusion requires a different governing model.",
      "Biological transport may involve active mechanisms.",
    ],

    referenceExperimentAvailable: true,
  },


  /* ========================================================
     ELECTRICAL CIRCUITS
  ======================================================== */

  "electrical-circuit": {
    title: "Electrical Circuit System",

    family: "rc-circuit",

    equation: "RC dV꜀/dt + V꜀ = Vᵢₙ",

    principle: "Kirchhoff Circuit Dynamics",

    description:
      "Reference voltage dynamics of a series resistor-capacitor circuit.",

    structures: [
      {
        key: "source",
        name: "Electrical Source",
        kind: "functional",
        role: "Provides electrical excitation.",
        terms: [
          "voltage source",
          "input voltage",
        ],
      },
      {
        key: "resistor",
        name: "Resistive Element",
        kind: "functional",
        role: "Dissipates electrical energy.",
        terms: [
          "resistor",
          "resistance",
        ],
      },
      {
        key: "capacitor",
        name: "Capacitive Element",
        kind: "functional",
        role: "Stores electrical energy.",
        terms: [
          "capacitor",
          "capacitance",
        ],
      },
    ],

    connections: [
      {
        source: "source",
        target: "resistor",
        relationship: "reference series connection",
      },
      {
        source: "resistor",
        target: "capacitor",
        relationship: "reference series connection",
      },
    ],

    variables: [
      {
        key: "resistance",
        name: "Resistance",
        symbol: "R",
        unit: "Ω",
        role: "parameter",
        description:
          "Electrical resistance.",
        terms: [
          "resistance",
          "resistor",
        ],
        acceptedUnits: ["Ω"],
        required: true,
      },
      {
        key: "capacitance",
        name: "Capacitance",
        symbol: "C",
        unit: "F",
        role: "parameter",
        description:
          "Electrical capacitance.",
        terms: [
          "capacitance",
          "capacitor",
        ],
        acceptedUnits: [
          "F",
          "µF",
          "nF",
          "pF",
        ],
        required: true,
      },
      {
        key: "input-voltage",
        name: "Input Voltage",
        symbol: "Vᵢₙ",
        unit: "V",
        role: "input",
        description:
          "Applied source voltage.",
        terms: [
          "input voltage",
          "source voltage",
        ],
        acceptedUnits: [
          "V",
          "mV",
          "kV",
        ],
        required: true,
      },
      {
        key: "initial-voltage",
        name: "Initial Capacitor Voltage",
        symbol: "V꜀(0)",
        unit: "V",
        role: "state",
        description:
          "Initial voltage across the capacitor.",
        terms: [
          "initial voltage",
          "initial capacitor voltage",
        ],
        acceptedUnits: [
          "V",
          "mV",
        ],
        required: true,
      },
    ],

    assumptions: [
      "Ideal linear resistor and capacitor.",
      "Series RC topology.",
      "Lumped-element approximation.",
    ],

    limitations: [
      "The source circuit may not have an RC topology.",
      "Inductive, nonlinear and distributed effects are excluded.",
    ],

    referenceExperimentAvailable: true,
  },


  /* ========================================================
     CRYSTAL STRUCTURE
  ======================================================== */

  "crystal-structure": {
    title: "Crystalline Structure",

    family: "crystal-lattice",

    equation: "r = n₁a₁ + n₂a₂ + n₃a₃ + dⱼ",

    principle: "Periodic Lattice Representation",

    description:
      "Reference representation of a periodic crystal lattice and its basis.",

    structures: [
      {
        key: "lattice",
        name: "Lattice",
        kind: "material",
        role: "Periodic translational structure.",
        terms: [
          "lattice",
          "crystal",
          "crystalline",
          "superlattice",
        ],
      },
      {
        key: "basis",
        name: "Atomic Basis",
        kind: "material",
        role: "Atomic or molecular basis associated with lattice points.",
        terms: [
          "atomic structure",
          "atomic basis",
          "atoms",
        ],
      },
      {
        key: "cell",
        name: "Unit Cell",
        kind: "spatial",
        role: "Repeating crystallographic cell.",
        terms: [
          "unit cell",
          "crystal structure",
        ],
      },
    ],

    connections: [
      {
        source: "lattice",
        target: "cell",
        relationship: "periodic translation",
      },
      {
        source: "cell",
        target: "basis",
        relationship: "basis placement",
      },
    ],

    variables: [
      {
        key: "lattice-vectors",
        name: "Lattice Vectors",
        symbol: "a₁,a₂,a₃",
        unit: "m",
        role: "parameter",
        description:
          "Three lattice translation vectors.",
        terms: [
          "lattice constant",
          "lattice parameter",
          "lattice vector",
        ],
        acceptedUnits: [
          "m",
          "nm",
          "pm",
        ],
        required: true,
      },
      {
        key: "basis-positions",
        name: "Basis Positions",
        symbol: "dⱼ",
        unit: "m",
        role: "parameter",
        description:
          "Atomic basis coordinates.",
        terms: [
          "atomic position",
          "basis position",
        ],
        acceptedUnits: [
          "m",
          "nm",
          "pm",
        ],
        required: true,
      },
    ],

    assumptions: [
      "Periodic translational symmetry.",
      "Specified lattice vectors and atomic basis.",
    ],

    limitations: [
      "A generic lattice does not reconstruct an actual material.",
      "Incommensurate and aperiodic structures require additional treatment.",
      "No material properties follow from geometry alone.",
    ],

    referenceExperimentAvailable: false,
  },


  /* ========================================================
     QUANTUM SYSTEMS
  ======================================================== */

  "quantum-system": {
    title: "Quantum System",

    family: "quantum-reference",

    equation: "iℏ ∂|ψ⟩/∂t = Ĥ|ψ⟩",

    principle: "Quantum State Evolution",

    description:
      "Reference unitary evolution of a closed quantum system.",

    structures: [
      {
        key: "state",
        name: "Quantum State",
        kind: "functional",
        role: "Representation of the quantum state.",
        terms: [
          "quantum state",
          "qubit",
          "superposition",
        ],
      },
      {
        key: "interaction",
        name: "Interaction Hamiltonian",
        kind: "functional",
        role: "Generator of unitary dynamics.",
        terms: [
          "hamiltonian",
          "interaction",
        ],
      },
      {
        key: "measurement",
        name: "Measurement",
        kind: "functional",
        role: "Measurement process requiring a specified observable.",
        terms: [
          "measurement",
          "observable",
        ],
      },
    ],

    connections: [
      {
        source: "interaction",
        target: "state",
        relationship: "reference unitary evolution",
      },
      {
        source: "state",
        target: "measurement",
        relationship: "measurement statistics",
      },
    ],

    variables: [
      {
        key: "hamiltonian",
        name: "Hamiltonian",
        symbol: "Ĥ",
        unit: "J",
        role: "parameter",
        description:
          "System-specific Hamiltonian operator.",
        terms: [
          "hamiltonian",
          "energy level",
        ],
        acceptedUnits: [
          "J",
          "eV",
          "meV",
        ],
        required: true,
      },
      {
        key: "initial-state",
        name: "Initial Quantum State",
        symbol: "|ψ₀⟩",
        unit: "1",
        role: "state",
        description:
          "Normalized initial quantum state.",
        terms: [
          "initial state",
          "quantum state",
        ],
        acceptedUnits: [],
        required: true,
      },
    ],

    assumptions: [
      "Closed quantum system.",
      "Specified Hilbert space.",
      "Specified Hamiltonian and initial state.",
    ],

    limitations: [
      "A quantum state is not an ordinary spatial object.",
      "Open-system dynamics require additional modeling.",
      "A scalar energy does not determine a Hamiltonian.",
    ],

    referenceExperimentAvailable: false,
  },


  /* ========================================================
     BIOLOGICAL SYSTEMS
  ======================================================== */

  "biological-system": {
    title: "Biological System",

    family: "biological-reference",

    equation: null,

    principle: "Biological Organization",

    description:
      "Reference organization of biological entities and their interactions.",

    structures: [
      {
        key: "entity",
        name: "Biological Entity",
        kind: "biological",
        role: "Biological entity requiring specific identification.",
        terms: [
          "protein",
          "proteins",
          "gene",
          "cellular",
          "neuron",
          "tissue",
        ],
      },
      {
        key: "interaction",
        name: "Biological Interaction",
        kind: "functional",
        role: "Candidate molecular or cellular interaction.",
        terms: [
          "interaction",
          "signaling",
          "metabolism",
          "immune response",
        ],
      },
      {
        key: "environment",
        name: "Biological Environment",
        kind: "biological",
        role: "Environmental conditions affecting biological function.",
        terms: [
          "environment",
          "cell membrane",
          "tissue",
        ],
      },
    ],

    connections: [
      {
        source: "environment",
        target: "entity",
        relationship: "environmental conditions",
      },
      {
        source: "entity",
        target: "interaction",
        relationship: "candidate biological interaction",
      },
    ],

    variables: [
      {
        key: "concentration",
        name: "Concentration",
        symbol: "C",
        unit: "mol/m³",
        role: "state",
        description:
          "Concentration of an identified biological species.",
        terms: [
          "concentration",
        ],
        acceptedUnits: [
          "mol/m³",
          "mol/m3",
        ],
        required: true,
      },
    ],

    assumptions: [
      "Biological entities must be identified individually.",
      "Interactions require experimental evidence.",
    ],

    limitations: [
      "No universal biological equation is assigned.",
      "Protein structures require structural data.",
      "No clinical or biological efficacy is inferred.",
    ],

    referenceExperimentAvailable: false,
  },


  /* ========================================================
     NETWORK SYSTEMS
  ======================================================== */

  "network-system": {
    title: "Network System",

    family: "network-reference",

    equation: "G = (V,E)",

    principle: "Graph Representation",

    description:
      "Reference representation of a system through nodes and relationships.",

    structures: [
      {
        key: "nodes",
        name: "Network Nodes",
        kind: "network",
        role: "System entities.",
        terms: [
          "network nodes",
          "nodes",
          "distributed system",
        ],
      },
      {
        key: "edges",
        name: "Network Connections",
        kind: "network",
        role: "Relationships between system entities.",
        terms: [
          "network topology",
          "communication network",
          "graph theory",
        ],
      },
      {
        key: "flow",
        name: "Information Flow",
        kind: "functional",
        role: "Candidate information-transfer process.",
        terms: [
          "information flow",
          "network propagation",
        ],
      },
    ],

    connections: [
      {
        source: "nodes",
        target: "edges",
        relationship: "topological association",
      },
      {
        source: "edges",
        target: "flow",
        relationship: "candidate transmission pathway",
      },
    ],

    variables: [
      {
        key: "node-count",
        name: "Node Count",
        symbol: "|V|",
        unit: "1",
        role: "parameter",
        description:
          "Number of identified network nodes.",
        terms: [
          "node count",
          "number of nodes",
        ],
        acceptedUnits: ["1"],
        required: true,
      },
      {
        key: "edge-count",
        name: "Edge Count",
        symbol: "|E|",
        unit: "1",
        role: "parameter",
        description:
          "Number of identified network connections.",
        terms: [
          "edge count",
          "number of edges",
        ],
        acceptedUnits: ["1"],
        required: true,
      },
    ],

    assumptions: [
      "Nodes and edges have explicit definitions.",
      "Topology is known or explicitly hypothetical.",
    ],

    limitations: [
      "Graph topology alone does not define network dynamics.",
      "Node and edge counts do not uniquely determine topology.",
    ],

    referenceExperimentAvailable: false,
  },


  /* ========================================================
     ENERGY CONVERSION
  ======================================================== */

  "energy-conversion": {
    title: "Energy Conversion System",

    family: "energy-balance",

    equation: "η = Eᵤₛₑfᵤₗ / Eᵢₙ",

    principle: "Energy Conversion Efficiency",

    description:
      "Reference ratio of useful energy output to input energy over a consistently defined system boundary.",

    structures: [
      {
        key: "input",
        name: "Energy Input",
        kind: "functional",
        role: "Energy supplied to the system.",
        terms: [
          "energy input",
          "input power",
          "energy storage",
        ],
      },
      {
        key: "conversion",
        name: "Conversion Process",
        kind: "functional",
        role: "Transforms energy between forms.",
        terms: [
          "energy conversion",
          "fuel cell",
          "electrolysis",
          "photovoltaic",
          "battery",
        ],
      },
      {
        key: "output",
        name: "Useful Output",
        kind: "functional",
        role: "Useful energy delivered by the system.",
        terms: [
          "energy output",
          "output power",
        ],
      },
      {
        key: "loss",
        name: "Energy Loss Pathway",
        kind: "functional",
        role: "Energy not counted as useful output.",
        terms: [
          "energy loss",
          "heat loss",
          "dissipation",
        ],
      },
    ],

    connections: [
      {
        source: "input",
        target: "conversion",
        relationship: "energy input",
      },
      {
        source: "conversion",
        target: "output",
        relationship: "useful energy output",
      },
      {
        source: "conversion",
        target: "loss",
        relationship: "non-useful energy transfer",
      },
    ],

    variables: [
      {
        key: "input-energy",
        name: "Input Energy",
        symbol: "Eᵢₙ",
        unit: "J",
        role: "input",
        description:
          "Energy supplied within the defined boundary and interval.",
        terms: [
          "input energy",
          "energy input",
        ],
        acceptedUnits: [
          "J",
          "kJ",
          "MJ",
          "kWh",
          "MWh",
        ],
        required: true,
      },
      {
        key: "output-energy",
        name: "Useful Output Energy",
        symbol: "Eₒᵤₜ",
        unit: "J",
        role: "output",
        description:
          "Useful energy delivered during the same interval.",
        terms: [
          "output energy",
          "energy output",
          "useful energy",
        ],
        acceptedUnits: [
          "J",
          "kJ",
          "MJ",
          "kWh",
          "MWh",
        ],
        required: true,
      },
      {
        key: "efficiency",
        name: "Efficiency",
        symbol: "η",
        unit: "1",
        role: "output",
        description:
          "Ratio of useful output energy to input energy.",
        terms: [
          "efficiency",
          "conversion efficiency",
        ],
        acceptedUnits: [
          "%",
          "1",
        ],
        required: false,
      },
    ],

    assumptions: [
      "Consistent system boundary.",
      "Consistent observation interval.",
      "Input and output energy use compatible definitions.",
    ],

    limitations: [
      "Stored energy changes must be included where relevant.",
      "Energy efficiency does not establish economic feasibility.",
      "The equation is not a complete dynamic model.",
    ],

    referenceExperimentAvailable: false,
  },
};


/* ==========================================================
   EVIDENCE EXTRACTION
========================================================== */

function createEvidence(
  signal: GenesisSignal,
): DiscoveryEvidence {
  return {
    signalId: signal.id,

    originalId: signal.originalId,

    title: signal.title,

    publisher:
      signal.provenance.publisher,

    url:
      signal.provenance.originalUrl,

    publishedAt:
      signal.provenance.publishedAt,

    updatedAt:
      signal.provenance.updatedAt,

    summary:
      signal.evidence.summary,

    observation:
      signal.evidence.observation,

    fingerprint:
      signal.evidence.fingerprint,

    sourceVerified: false,
  };
}


/* ==========================================================
   STRUCTURE EXTRACTION

   A term mentioned in a Signal is not proof
   of the corresponding physical geometry.

   Unmentioned reference structures remain
   explicitly marked as scientific references.
========================================================== */

function extractStructures(
  signal: GenesisSignal,
  reference: PhenomenonReference,
  discoveryId: string,
): DiscoveryStructure[] {
  return reference.structures
    .slice(
      0,
      DISCOVERY_CONFIG.maximumStructures,
    )
    .map((structure) => {
      const matchedTerms =
        structure.terms.filter(
          (term) =>
            containsTerm(
              signal.evidence.content,
              term,
            ),
        );

      const origin: KnowledgeOrigin =
        matchedTerms.length > 0
          ? "signal-excerpt"
          : "scientific-reference";

      return {
        id: stableId(
          discoveryId,
          "structure",
          structure.key,
        ),

        name: structure.name,

        kind: structure.kind,

        role: structure.role,

        origin,

        matchedTerms: [
          ...matchedTerms,
        ],

        evidenceIds:
          matchedTerms.length > 0
            ? [signal.id]
            : [],

        geometryVerified: false,
      };
    });
}


/* ==========================================================
   STRUCTURAL RELATIONSHIPS
========================================================== */

function extractConnections(
  signal: GenesisSignal,
  reference: PhenomenonReference,
  discoveryId: string,
  structures: DiscoveryStructure[],
): StructuralConnection[] {
  const existingIds = new Set(
    structures.map(
      (structure) => structure.id,
    ),
  );

  const connections:
    StructuralConnection[] = [];

  for (
    const connection
    of reference.connections
  ) {
    const sourceId = stableId(
      discoveryId,
      "structure",
      connection.source,
    );

    const targetId = stableId(
      discoveryId,
      "structure",
      connection.target,
    );

    if (
      !existingIds.has(sourceId) ||
      !existingIds.has(targetId)
    ) {
      continue;
    }

    connections.push({
      id: stableId(
        discoveryId,
        "connection",
        sourceId,
        targetId,
        connection.relationship,
      ),

      sourceId,

      targetId,

      relationship:
        connection.relationship,

      origin: "scientific-reference",

      evidenceIds: [signal.id],

      physicallyVerified: false,
    });
  }

  return connections;
}


/* ==========================================================
   VARIABLE CANDIDATE EXTRACTION

   A nearby number and scientific term
   indicate a possible association only.

   No automatic parameter assignment.
   No silent unit conversion.
========================================================== */

function findQuantityCandidates(
  signal: GenesisSignal,
  variable: VariableReference,
): SignalQuantity[] {
  const acceptedUnits =
    variable.acceptedUnits.map(
      normalizeUnit,
    );

  return signal.quantities.filter(
    (quantity) => {
      const contextMatches =
        variable.terms.some(
          (term) =>
            containsTerm(
              quantity.context,
              term,
            ),
        );

      if (!contextMatches) {
        return false;
      }

      /*
       * Unknown units remain unresolved.
       * They may be inspected but not assigned.
       */

      if (quantity.unit === null) {
        return true;
      }

      if (acceptedUnits.length === 0) {
        return true;
      }

      return acceptedUnits.includes(
        normalizeUnit(quantity.unit),
      );
    },
  ).slice(0, 10);
}

function extractVariables(
  signal: GenesisSignal,
  reference: PhenomenonReference,
  discoveryId: string,
): DiscoveryVariable[] {
  return reference.variables
    .slice(
      0,
      DISCOVERY_CONFIG.maximumVariables,
    )
    .map((variable) => {
      const quantityCandidates =
        findQuantityCandidates(
          signal,
          variable,
        );

      return {
        id: stableId(
          discoveryId,
          "variable",
          variable.key,
        ),

        name: variable.name,

        symbol: variable.symbol,

        unit: variable.unit,

        role: variable.role,

        description:
          variable.description,

        /*
         * Never promote extracted quantities
         * directly into simulation parameters.
         */

        value: null,

        origin:
          quantityCandidates.length > 0
            ? "signal-excerpt"
            : "scientific-reference",

        status:
          quantityCandidates.length > 0
            ? "source-candidate"
            : "unresolved",

        quantityCandidates,

        evidenceIds:
          quantityCandidates.length > 0
            ? [signal.id]
            : [],

        validated: false,
      };
    });
}


/* ==========================================================
   SCIENTIFIC PRINCIPLE EXTRACTION
========================================================== */

function createPrinciples(
  reference: PhenomenonReference,
  discoveryId: string,
): ScientificPrinciple[] {
  return [
    {
      id: stableId(
        discoveryId,
        "principle",
        reference.principle,
      ),

      name: reference.principle,

      equation: reference.equation,

      description:
        reference.description,

      assumptions: [
        ...reference.assumptions,
      ],

      limitations: [
        ...reference.limitations,
      ],

      origin: "scientific-reference",

      applicabilityVerified: false,
    },
  ];
}


/* ==========================================================
   MODEL CANDIDATE GENERATION
========================================================== */

function createModel(
  reference: PhenomenonReference,
  variables: DiscoveryVariable[],
  discoveryId: string,
): DiscoveryModel {
  const requiredVariables =
    reference.variables
      .filter(
        (variable) => variable.required,
      )
      .map(
        (variable) =>
          stableId(
            discoveryId,
            "variable",
            variable.key,
          ),
      );

  const missingVariables =
    requiredVariables.filter(
      (id) => {
        const variable =
          variables.find(
            (item) => item.id === id,
          );

        return (
          !variable ||
          variable.value === null ||
          !variable.validated
        );
      },
    );

  return {
    family: reference.family,

    title: reference.title,

    equation: reference.equation,

    requiredVariables,

    missingVariables,

    assumptions: [
      ...reference.assumptions,
    ],

    limitations: [
      ...reference.limitations,
    ],

    referenceExperimentAvailable:
      reference.referenceExperimentAvailable,

    sourceCalibrated: false,

    executable: false,

    validated: false,
  };
}


/* ==========================================================
   UNRESOLVED SCIENTIFIC QUESTIONS
========================================================== */

function createQuestions(
  signal: GenesisSignal,
  reference:
    PhenomenonReference | undefined,
  variables: DiscoveryVariable[],
): string[] {
  const questions: string[] = [];

  if (!reference) {
    questions.push(
      "Which scientific phenomenon, if any, can be established from the original source?",
    );

    questions.push(
      "Does the original source contain a reproducible scientific mechanism?",
    );

    return questions;
  }

  questions.push(
    `Does ${reference.principle} apply to the system described by the Signal?`,
  );

  questions.push(
    "Which structural elements are explicitly demonstrated by the original source?",
  );

  for (const variable of variables) {
    if (
      variable.quantityCandidates.length === 0
    ) {
      questions.push(
        `Determine ${variable.name} (${variable.symbol}) and its valid measurement conditions.`,
      );
    } else {
      questions.push(
        `Verify the source quantities associated with ${variable.name} (${variable.symbol}), including units and physical meaning.`,
      );
    }
  }

  questions.push(
    "Establish initial conditions, boundary conditions and a falsifiable verification criterion.",
  );

  if (
    signal.interpretation.uncertainty
  ) {
    questions.push(
      "Resolve the uncertainty identified in the existing Signal assessment.",
    );
  }

  return unique(questions);
}


/* ==========================================================
   DISCOVERY GENERATION

   One normalized Signal produces one
   evidence-linked Scientific Discovery.

   Identity remains stable across updates.
   Fingerprint changes with source evidence
   or discovery engine revision.
========================================================== */

export function createScientificDiscovery(
  signal: GenesisSignal,
): ScientificDiscovery {
  const id = stableId(
    "genesis-discovery",
    signal.id,
  );

  const eligible =
    signal.eligibility.construct;

  const reference =
    eligible
      ? REFERENCES[signal.phenomenon]
      : undefined;

  const structures =
    reference
      ? extractStructures(
          signal,
          reference,
          id,
        )
      : [];

  const connections =
    reference
      ? extractConnections(
          signal,
          reference,
          id,
          structures,
        )
      : [];

  const variables =
    reference
      ? extractVariables(
          signal,
          reference,
          id,
        )
      : [];

  const principles =
    reference
      ? createPrinciples(
          reference,
          id,
        )
      : [];

  const model =
    reference
      ? createModel(
          reference,
          variables,
          id,
        )
      : null;

  const status: DiscoveryStatus =
    model
      ? "model-candidate"
      : signal.eligibility.discover
        ? "observed"
        : "unresolved";

  const fingerprint = evidenceHash(
    JSON.stringify({
      engineVersion:
        DISCOVERY_CONFIG.engineVersion,

      signalFingerprint:
        signal.evidence.fingerprint,

      phenomenon:
        signal.phenomenon,

      structures,

      connections,

      variables,

      principles,

      model,
    }),
  );

  return {
    schemaVersion: 1,

    engineVersion:
      DISCOVERY_CONFIG.engineVersion,

    id,

    fingerprint,

    title: signal.title,

    domain: signal.domain,

    phenomenon:
      signal.phenomenon,

    secondaryPhenomena:
      unique(
        signal.phenomenonMatches
          .map(
            (match) => match.phenomenon,
          )
          .filter(
            (phenomenon) =>
              phenomenon !== signal.phenomenon,
          ),
      ),

    status,

    evidence: [
      createEvidence(signal),
    ],

    concepts:
      signal.concepts.slice(
        0,
        DISCOVERY_CONFIG.maximumConcepts,
      ),

    structures,

    connections,

    variables,

    quantities: [
      ...signal.quantities,
    ],

    principles,

    model,

    relationships: [],

    capabilities: {
      discover:
        signal.eligibility.discover,

      invent:
        signal.eligibility.invent &&
        Boolean(reference),

      construct:
        Boolean(reference) &&
        structures.length > 0,

      simulate:
        Boolean(
          model?.referenceExperimentAvailable,
        ) &&
        signal.eligibility.simulate,

      synthesize:
        signal.eligibility.synthesize &&
        structures.length > 0,

      archive:
        signal.eligibility.archive,
    },

    unresolvedQuestions:
      createQuestions(
        signal,
        reference,
        variables,
      ),

    limitations: unique([
      ...signal.limitations,

      ...(reference
        ? reference.limitations
        : [
            "No scientific reference model has been assigned.",
          ]),

      "Reference structures are not measured geometries.",

      "Source-linked quantities require semantic and dimensional verification.",

      "No original scientific discovery or physical compatibility has been independently established.",
    ]),

    sourceVerified: false,

    scientificallyValidated: false,
  };
}


/* ==========================================================
   SCIENTIFIC CONCEPT RELEVANCE

   Common generic words are excluded from
   cross-Signal scientific relationships.
========================================================== */

const GENERIC_CONCEPTS = new Set([
  "system",
  "systems",
  "method",
  "methods",
  "model",
  "models",
  "research",
  "study",
  "studies",
  "results",
  "process",
  "processes",
  "analysis",
  "advanced",
  "technology",
  "development",
  "performance",
  "application",
  "applications",
  "scientific",
  "different",
  "potential",
  "approach",
  "approaches",
  "important",
  "conditions",
  "computed",
  "reported",
  "information",
  "based",
  "using",
  "guide",
  "beginner",
]);

function relevantConcepts(
  discovery: ScientificDiscovery,
): string[] {
  return unique(
    discovery.concepts
      .map(normalize)
      .filter(
        (concept) =>
          concept.length >= 4 &&
          !GENERIC_CONCEPTS.has(concept),
      ),
  );
}


/* ==========================================================
   PARAMETER COMPARISON CANDIDATES

   Compare quantities only as candidates.

   Identical units do not establish identical
   physical meaning or experimental conditions.
========================================================== */

function compareVariables(
  first: ScientificDiscovery,
  second: ScientificDiscovery,
): DiscoveryRelationship["comparison"] {
  const comparisons:
    DiscoveryRelationship["comparison"] = [];

  for (const firstVariable of first.variables) {
    const secondVariable =
      second.variables.find(
        (variable) =>
          variable.name === firstVariable.name &&
          variable.unit === firstVariable.unit,
      );

    if (!secondVariable) {
      continue;
    }

    if (
      firstVariable.quantityCandidates.length === 0 ||
      secondVariable.quantityCandidates.length === 0
    ) {
      continue;
    }

    const firstCandidates =
      firstVariable.quantityCandidates;

    const secondCandidates =
      secondVariable.quantityCandidates;

    const firstValues = unique(
      firstCandidates.map(
        (quantity) =>
          `${quantity.value}:${quantity.unit || "unknown"}`,
      ),
    ).sort();

    const secondValues = unique(
      secondCandidates.map(
        (quantity) =>
          `${quantity.value}:${quantity.unit || "unknown"}`,
      ),
    ).sort();

    if (
      JSON.stringify(firstValues) ===
      JSON.stringify(secondValues)
    ) {
      continue;
    }

    const allCandidates = [
      ...firstCandidates,
      ...secondCandidates,
    ];

    const units = unique(
      allCandidates.map(
        (quantity) =>
          quantity.unit === null
            ? null
            : normalizeUnit(quantity.unit),
      ),
    );

    const unitsConfirmed =
      units.length === 1 &&
      units[0] !== null;

    comparisons.push({
      variable: firstVariable.name,

      firstCandidates: [
        ...firstCandidates,
      ],

      secondCandidates: [
        ...secondCandidates,
      ],

      unitsConfirmed,

      comparisonVerified: false,
    });
  }

  return comparisons;
}


/* ==========================================================
   RELATIONSHIP HYPOTHESES
========================================================== */

function relationshipHypothesis(
  kind: RelationshipKind,
  first: ScientificDiscovery,
  second: ScientificDiscovery,
  concepts: string[],
): string {
  const shared =
    concepts.slice(0, 4).join(", ");

  switch (kind) {
    case "parameter-comparison":
      return (
        "Investigate whether the reported " +
        "parameter differences correspond to " +
        "comparable changes in the same " +
        "scientific phenomenon."
      );

    case "same-phenomenon":
      return (
        `Investigate whether these Signals ` +
        `describe comparable instances of ` +
        `${first.phenomenon}.`
      );

    case "shared-mechanism-candidate":
      return (
        "Investigate whether the shared " +
        "phenomenon classifications indicate " +
        "a transferable physical mechanism."
      );

    case "cross-domain-candidate":
      return (
        `Investigate whether ${first.domain} ` +
        `and ${second.domain} contain ` +
        `compatible mechanisms associated ` +
        `with ${shared || "their shared concepts"}.`
      );
  }
}


/* ==========================================================
   RELATIONSHIP GENERATION
========================================================== */

export function createDiscoveryRelationship(
  first: ScientificDiscovery,
  second: ScientificDiscovery,
): DiscoveryRelationship | null {
  if (
    first.id === second.id ||
    !first.capabilities.invent ||
    !second.capabilities.invent
  ) {
    return null;
  }

  const firstConcepts =
    relevantConcepts(first);

  const secondConcepts =
    relevantConcepts(second);

  const sharedConcepts =
    intersection(
      firstConcepts,
      secondConcepts,
    );

  const sharedPhenomena =
    intersection(
      [
        first.phenomenon,
        ...first.secondaryPhenomena,
      ],
      [
        second.phenomenon,
        ...second.secondaryPhenomena,
      ],
    ).filter(
      (phenomenon) =>
        phenomenon !== "unresolved",
    );

  const sharedVariables =
    intersection(
      first.variables.map(
        (variable) => variable.name,
      ),
      second.variables.map(
        (variable) => variable.name,
      ),
    );

  const samePhenomenon =
    first.phenomenon ===
      second.phenomenon &&
    first.phenomenon !== "unresolved";

  const crossDomain =
    first.domain !== second.domain;

  const unionSize =
    new Set([
      ...firstConcepts,
      ...secondConcepts,
    ]).size;

  const lexicalSimilarity =
    sharedConcepts.length /
    Math.max(1, unionSize);

  const relevanceScore =
    Math.min(
      1,

      lexicalSimilarity * 0.65 +

      (
        samePhenomenon
          ? 0.25
          : sharedPhenomena.length > 0
            ? 0.15
            : 0
      ) +

      Math.min(
        0.1,
        sharedVariables.length * 0.025,
      ),
    );

  if (
    !samePhenomenon &&
    sharedConcepts.length <
      DISCOVERY_CONFIG.minimumSharedConcepts
  ) {
    return null;
  }

  if (
    relevanceScore <
    DISCOVERY_CONFIG.minimumRelationshipScore
  ) {
    return null;
  }

  const comparison =
    samePhenomenon
      ? compareVariables(first, second)
      : [];

  let kind: RelationshipKind;

  if (
    samePhenomenon &&
    comparison.length > 0
  ) {
    kind = "parameter-comparison";
  } else if (samePhenomenon) {
    kind = "same-phenomenon";
  } else if (
    sharedPhenomena.length > 0
  ) {
    kind = "shared-mechanism-candidate";
  } else if (crossDomain) {
    kind = "cross-domain-candidate";
  } else {
    return null;
  }

  const evidenceIds = unique([
    ...first.evidence.map(
      (item) => item.signalId,
    ),

    ...second.evidence.map(
      (item) => item.signalId,
    ),
  ]);

  const orderedIds = [
    first.id,
    second.id,
  ].sort();

  return {
    id: stableId(
      "genesis-relationship",
      ...orderedIds,
      kind,
    ),

    sourceDiscoveryId: first.id,

    targetDiscoveryId: second.id,

    kind,

    sharedConcepts:
      sharedConcepts.slice(0, 15),

    sharedPhenomena,

    sharedVariables,

    relevanceScore:
      Math.round(
        relevanceScore * 10000,
      ) / 10000,

    comparison,

    hypothesis:
      relationshipHypothesis(
        kind,
        first,
        second,
        sharedConcepts,
      ),

    verificationRequirements: [
      "Inspect both original sources.",

      "Establish whether the physical mechanisms are equivalent or compatible.",

      "Verify parameter definitions, units and measurement conditions.",

      "Identify confounding variables and incompatible assumptions.",

      "Define a falsifiable comparison or integration experiment.",
    ],

    evidenceIds,

    origin: "genesis-inference",

    validated: false,
  };
}


/* ==========================================================
   RELATIONSHIP FIELD

   Bounded pairwise analysis.

   Maximum relationship count and
   per-discovery limits prevent uncontrolled
   graph expansion.
========================================================== */

export function discoverRelationships(
  discoveries: ScientificDiscovery[],
): DiscoveryRelationship[] {
  const candidates =
    discoveries.filter(
      (discovery) =>
        discovery.capabilities.invent,
    );

  const relationships:
    DiscoveryRelationship[] = [];

  for (
    let i = 0;
    i < candidates.length;
    i++
  ) {
    for (
      let j = i + 1;
      j < candidates.length;
      j++
    ) {
      const relationship =
        createDiscoveryRelationship(
          candidates[i],
          candidates[j],
        );

      if (relationship) {
        relationships.push(
          relationship,
        );
      }
    }
  }

  relationships.sort(
    (a, b) =>
      b.relevanceScore -
      a.relevanceScore ||

      a.id.localeCompare(b.id),
  );

  const selected:
    DiscoveryRelationship[] = [];

  const counts =
    new Map<string, number>();

  for (const relationship of relationships) {
    if (
      selected.length >=
      DISCOVERY_CONFIG.maximumRelationships
    ) {
      break;
    }

    const sourceCount =
      counts.get(
        relationship.sourceDiscoveryId,
      ) || 0;

    const targetCount =
      counts.get(
        relationship.targetDiscoveryId,
      ) || 0;

    if (
      sourceCount >=
        DISCOVERY_CONFIG.maximumRelationshipsPerDiscovery ||

      targetCount >=
        DISCOVERY_CONFIG.maximumRelationshipsPerDiscovery
    ) {
      continue;
    }

    selected.push(
      relationship,
    );

    counts.set(
      relationship.sourceDiscoveryId,
      sourceCount + 1,
    );

    counts.set(
      relationship.targetDiscoveryId,
      targetCount + 1,
    );
  }

  return selected;
}


/* ==========================================================
   DISCOVERY COLLECTION GENERATION
========================================================== */

export function createDiscoveryCollection(
  collection: SignalCollection,
): DiscoveryCollection {
  const baseDiscoveries =
    collection.signals
      .slice(
        0,
        DISCOVERY_CONFIG.maximumDiscoveries,
      )
      .map(
        createScientificDiscovery,
      );

  const relationships =
    discoverRelationships(
      baseDiscoveries,
    );

  const relationshipMap =
    new Map<
      string,
      DiscoveryRelationship[]
    >();

  for (const relationship of relationships) {
    for (
      const id of [
        relationship.sourceDiscoveryId,
        relationship.targetDiscoveryId,
      ]
    ) {
      const existing =
        relationshipMap.get(id) || [];

      existing.push(
        relationship,
      );

      relationshipMap.set(
        id,
        existing,
      );
    }
  }

  const discoveries =
    baseDiscoveries.map(
      (discovery) => ({
        ...discovery,

        relationships:
          relationshipMap.get(
            discovery.id,
          ) || [],
      }),
    );

  const discoveryMap =
    new Map(
      discoveries.map(
        (discovery) => [
          discovery.id,
          discovery,
        ],
      ),
    );

  const crossDomainRelationships =
    relationships.filter(
      (relationship) => {
        const first =
          discoveryMap.get(
            relationship.sourceDiscoveryId,
          );

        const second =
          discoveryMap.get(
            relationship.targetDiscoveryId,
          );

        return Boolean(
          first &&
          second &&
          first.domain !== second.domain,
        );
      },
    ).length;

  const fingerprint =
    evidenceHash(
      JSON.stringify({
        engineVersion:
          DISCOVERY_CONFIG.engineVersion,

        signalFingerprint:
          collection.fingerprint,

        discoveries:
          discoveries.map(
            (discovery) => [
              discovery.id,
              discovery.fingerprint,
            ],
          ),

        relationships,
      }),
    );

  return {
    schemaVersion: 1,

    engineVersion:
      DISCOVERY_CONFIG.engineVersion,

    fingerprint,

    signalFingerprint:
      collection.fingerprint,

    signalUpdatedAt:
      collection.updatedAt,

    discoveries,

    relationships,

    statistics: {
      signals:
        collection.signals.length,

      discoveries:
        discoveries.length,

      unresolved:
        discoveries.filter(
          (discovery) =>
            discovery.phenomenon ===
            "unresolved",
        ).length,

      modelCandidates:
        discoveries.filter(
          (discovery) =>
            discovery.model !== null,
        ).length,

      structures:
        discoveries.reduce(
          (total, discovery) =>
            total +
            discovery.structures.length,
          0,
        ),

      variables:
        discoveries.reduce(
          (total, discovery) =>
            total +
            discovery.variables.length,
          0,
        ),

      quantities:
        discoveries.reduce(
          (total, discovery) =>
            total +
            discovery.quantities.length,
          0,
        ),

      relationships:
        relationships.length,

      crossDomainRelationships,

      referenceExperimentCandidates:
        discoveries.filter(
          (discovery) =>
            discovery.capabilities.simulate,
        ).length,
    },

    error: collection.error,
  };
}


/* ==========================================================
   SERVER-SIDE DISCOVERY LOADER

   Current Signal data is loaded whenever
   the discovery environment is requested.

   No mandatory external storage.
   No mandatory external AI service.
========================================================== */

export async function loadGenesisDiscoveries():
  Promise<DiscoveryCollection> {
  const signals =
    await loadGenesisSignals();

  return createDiscoveryCollection(
    signals,
  );
}


/* ==========================================================
   DISCOVERY ACCESS
========================================================== */

export function getDiscoveryById(
  collection: DiscoveryCollection,
  id: string,
): ScientificDiscovery | undefined {
  return collection.discoveries.find(
    (discovery) =>
      discovery.id === id,
  );
}

export function getDiscoveryBySignalId(
  collection: DiscoveryCollection,
  signalId: string,
): ScientificDiscovery | undefined {
  return collection.discoveries.find(
    (discovery) =>
      discovery.evidence.some(
        (evidence) =>
          evidence.signalId === signalId,
      ),
  );
}

export function getDiscoveriesByDomain(
  collection: DiscoveryCollection,
  domain: ScientificDomain,
): ScientificDiscovery[] {
  return collection.discoveries.filter(
    (discovery) =>
      discovery.domain === domain,
  );
}

export function getDiscoveriesByPhenomenon(
  collection: DiscoveryCollection,
  phenomenon: ScientificPhenomenon,
): ScientificDiscovery[] {
  return collection.discoveries.filter(
    (discovery) =>
      discovery.phenomenon === phenomenon,
  );
}

export function getDiscoveriesForOperation(
  collection: DiscoveryCollection,
  operation:
    keyof ScientificDiscovery["capabilities"],
): ScientificDiscovery[] {
  return collection.discoveries.filter(
    (discovery) =>
      discovery.capabilities[operation],
  );
}

export function getDiscoveryRelationships(
  collection: DiscoveryCollection,
  discoveryId: string,
): DiscoveryRelationship[] {
  return collection.relationships.filter(
    (relationship) =>
      relationship.sourceDiscoveryId ===
        discoveryId ||

      relationship.targetDiscoveryId ===
        discoveryId,
  );
}


/* ==========================================================
   DISCOVERY SEARCH
========================================================== */

export function searchDiscoveries(
  collection: DiscoveryCollection,
  query: string,
): ScientificDiscovery[] {
  const terms = unique(
    normalize(
      query.slice(0, 500),
    )
      .split(/\s+/)
      .filter(Boolean),
  ).slice(0, 10);

  if (terms.length === 0) {
    return collection.discoveries;
  }

  return collection.discoveries
    .map((discovery) => {
      const title =
        normalize(discovery.title);

      const content = normalize([
        discovery.title,

        discovery.domain,

        discovery.phenomenon,

        ...discovery.concepts,

        ...discovery.structures.map(
          (structure) => structure.name,
        ),

        ...discovery.variables.map(
          (variable) => variable.name,
        ),

        ...discovery.principles.map(
          (principle) => principle.name,
        ),

        ...discovery.evidence.map(
          (evidence) =>
            `${evidence.publisher} ${evidence.summary} ${evidence.observation}`,
        ),
      ].join(" "));

      const matched =
        terms.filter(
          (term) => content.includes(term),
        );

      const score =
        matched.length +

        terms.filter(
          (term) => title.includes(term),
        ).length * 2;

      return {
        discovery,
        score,
        matched: matched.length,
      };
    })
    .filter(
      (item) =>
        item.matched === terms.length,
    )
    .sort(
      (a, b) =>
        b.score - a.score ||

        a.discovery.id.localeCompare(
          b.discovery.id,
        ),
    )
    .map(
      (item) => item.discovery,
    );
}


/* ==========================================================
   PORTABLE DISCOVERY SNAPSHOT

   Intended for founder-controlled archival
   selection through VS Code.

   This function creates a portable string.
   It does not write to the filesystem.
========================================================== */

export interface DiscoverySnapshot {
  format: "archenova.genesis.discovery";

  schemaVersion: 1;

  engineVersion: string;

  exportedAt: string;

  fingerprint: string;

  discovery: ScientificDiscovery;
}

export function createDiscoverySnapshot(
  discovery: ScientificDiscovery,
): DiscoverySnapshot {
  const portableDiscovery =
    JSON.parse(
      JSON.stringify(discovery),
    ) as ScientificDiscovery;

  return {
    format:
      "archenova.genesis.discovery",

    schemaVersion: 1,

    engineVersion:
      DISCOVERY_CONFIG.engineVersion,

    exportedAt:
      new Date().toISOString(),

    fingerprint:
      evidenceHash(
        JSON.stringify(
          portableDiscovery,
        ),
      ),

    discovery:
      portableDiscovery,
  };
}

export function serializeDiscovery(
  discovery: ScientificDiscovery,
): string {
  return JSON.stringify(
    createDiscoverySnapshot(
      discovery,
    ),
    null,
    2,
  );
}


/* ==========================================================
   MODEL READINESS INSPECTION
========================================================== */

export interface DiscoveryReadiness {
  discoveryId: string;

  hasSource: boolean;

  hasStructure: boolean;

  hasReferencePrinciple: boolean;

  hasModelCandidate: boolean;

  requiredVariables: number;

  unresolvedVariables: number;

  sourceQuantityCandidates: number;

  referenceExperimentCandidate: boolean;

  sourceCalibrated: false;

  executable: false;

  validated: false;

  blockers: string[];
}

export function inspectDiscoveryReadiness(
  discovery: ScientificDiscovery,
): DiscoveryReadiness {
  const blockers: string[] = [];

  const hasSource =
    discovery.evidence.some(
      (evidence) =>
        Boolean(evidence.url),
    );

  const hasStructure =
    discovery.structures.length > 0;

  const hasReferencePrinciple =
    discovery.principles.length > 0;

  const model =
    discovery.model;

  if (!hasSource) {
    blockers.push(
      "Original source is unavailable.",
    );
  }

  if (!hasStructure) {
    blockers.push(
      "No supported scientific structure.",
    );
  }

  if (!model) {
    blockers.push(
      "No supported model candidate.",
    );
  }

  if (
    model &&
    model.missingVariables.length > 0
  ) {
    blockers.push(
      `${model.missingVariables.length} required variables remain unresolved.`,
    );
  }

  blockers.push(
    "Independent source verification is incomplete.",
  );

  blockers.push(
    "Model applicability and experimental validation are incomplete.",
  );

  return {
    discoveryId: discovery.id,

    hasSource,

    hasStructure,

    hasReferencePrinciple,

    hasModelCandidate:
      Boolean(model),

    requiredVariables:
      model?.requiredVariables.length || 0,

    unresolvedVariables:
      model?.missingVariables.length || 0,

    sourceQuantityCandidates:
      discovery.variables.reduce(
        (total, variable) =>
          total +
          variable.quantityCandidates.length,
        0,
      ),

    referenceExperimentCandidate:
      discovery.capabilities.simulate,

    sourceCalibrated: false,

    executable: false,

    validated: false,

    blockers,
  };
}