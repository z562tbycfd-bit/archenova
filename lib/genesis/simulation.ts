import "server-only";

import { evidenceHash } from "./signal";

import {
  loadGenesisSpatialObjects,
  validateSpatialIntegrity,
  type SpatialObject,
  type SpatialCollection,
  type SpatialSource,
  type Vector3,
} from "./spatial";

import type {
  ModelFamily,
} from "./discovery";


/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 04 — SCIENTIFIC SIMULATION

   Signal
     ↓
   Scientific Discovery
     ↓
   Scientific Invention
     ↓
   Scientific Construction
     ↓
   Explicit Physical Model
     ↓
   Computational Experiment
     ↓
   State Evolution
     ↓
   Numerical Diagnostics
     ↓
   Scientific Synthesis

   Representation is not physical reality.
   Numerical convergence is not validation.
   Simulation is not experimental evidence.
========================================================== */


/* ==========================================================
   CONFIGURATION
========================================================== */

export const SIMULATION_CONFIG = {
  schemaVersion: 1,

  engineVersion: "1.0.0",

  maximumSteps: 20000,

  maximumSamples: 600,

  maximumFieldPoints: 256,

  maximumParticles: 32,

  maximumSprings: 128,

  maximumOperations: 2000000,

  maximumExperiments: 300,

  maximumDuration: 1e12,

  maximumMagnitude: 1e100,

  minimumTimeStep: 1e-15,

  gravitationalConstant: 6.67430e-11,

  epsilon: 1e-12,

  defaultTolerance: 1e-3,
} as const;


/* ==========================================================
   SIMULATION TYPES
========================================================== */

export type SimulationModel =
  | "two-body-orbit"
  | "damped-oscillator"
  | "harmonic-wave"
  | "thermal-diffusion"
  | "mass-diffusion"
  | "rc-circuit"
  | "energy-balance"
  | "mass-spring-network";

export type SimulationMethod =
  | "velocity-verlet"
  | "rk4"
  | "analytical";

export type SimulationStatus =
  | "completed"
  | "terminated"
  | "rejected";

export type SimulationParameterOrigin =
  | "reference-assumption"
  | "founder-configuration"
  | "source-reference";

export type SimulationDiagnosticLevel =
  | "information"
  | "warning"
  | "error";


/* ==========================================================
   PARAMETERS
========================================================== */

export interface SimulationParameter {
  id: string;

  name: string;

  symbol: string;

  value: number;

  unit: string;

  origin: SimulationParameterOrigin;

  sourceVariableId: string | null;

  sourceReference: string | null;

  physicallyValidated: false;
}

export interface SimulationSettings {
  duration: number;

  timeStep: number;

  maximumSamples: number;

  tolerance: number;
}


/* ==========================================================
   MASS-SPRING NETWORK

   Physical coordinates are explicitly
   defined in meters.

   Spatial geometry is not automatically
   converted into physical particles.
========================================================== */

export interface SimulationParticle {
  id: string;

  mass: number;

  position: Vector3;

  velocity: Vector3;

  fixed: boolean;

  spatialVertexId: string | null;
}

export interface SimulationSpring {
  id: string;

  sourceId: string;

  targetId: string;

  stiffness: number;

  restLength: number;

  damping: number;
}

export interface SimulationNetwork {
  particles: SimulationParticle[];

  springs: SimulationSpring[];
}


/* ==========================================================
   EXPERIMENT DEFINITION
========================================================== */

export interface SimulationExperiment {
  schemaVersion: 1;

  engineVersion: string;

  id: string;

  fingerprint: string;

  title: string;

  model: SimulationModel;

  method: SimulationMethod;

  spatialObjectId: string;

  spatialFingerprint: string;

  sources: SpatialSource[];

  parameters: SimulationParameter[];

  settings: SimulationSettings;

  network: SimulationNetwork | null;

  equations: string[];

  assumptions: string[];

  limitations: string[];

  sourceCalibrated: false;

  physicallyValidated: false;
}


/* ==========================================================
   SIMULATION OUTPUT
========================================================== */

export interface SimulationPosition {
  id: string;

  position: Vector3;

  velocity: Vector3;

  spatialVertexId: string | null;
}

export interface SimulationFieldPoint {
  position: Vector3;

  value: number;
}

export interface SimulationField {
  quantity: string;

  unit: string;

  points: SimulationFieldPoint[];
}

export interface SimulationSample {
  time: number;

  values: Record<string, number>;

  positions: SimulationPosition[];

  field: SimulationField | null;
}

export interface SimulationDiagnostic {
  level: SimulationDiagnosticLevel;

  code: string;

  message: string;
}

export interface SimulationConservation {
  quantity: string;

  unit: string;

  initialValue: number;

  finalValue: number;

  maximumAbsoluteResidual: number;

  relativeResidual: number | null;

  tolerance: number;

  withinTolerance: boolean | null;
}

export interface SimulationResult {
  schemaVersion: 1;

  engineVersion: string;

  id: string;

  fingerprint: string;

  experimentId: string;

  experimentFingerprint: string;

  spatialObjectId: string;

  spatialFingerprint: string;

  model: SimulationModel;

  method: SimulationMethod;

  status: SimulationStatus;

  sources: SpatialSource[];

  samples: SimulationSample[];

  quantities: Record<string, string>;

  summary: {
    requestedDuration: number;

    simulatedDuration: number;

    requestedTimeStep: number;

    actualTimeStep: number;

    completedSteps: number;

    sampleCount: number;
  };

  conservation: SimulationConservation[];

  diagnostics: SimulationDiagnostic[];

  sourceCalibrated: false;

  experimentallyVerified: false;

  physicallyValidated: false;

  engineeringValidated: false;
}


/* ==========================================================
   MODEL AVAILABILITY
========================================================== */

export interface SimulationAvailability {
  spatialObjectId: string;

  spatialFingerprint: string;

  availableModels: SimulationModel[];

  executableReferenceExperiment: boolean;

  integratedModelAvailable: false;

  blockers: string[];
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

function clone<T>(
  value: T,
): T {
  return JSON.parse(
    JSON.stringify(value),
  ) as T;
}

function unique<T>(
  values: readonly T[],
): T[] {
  return Array.from(
    new Set(values),
  );
}

function assertCondition(
  condition: boolean,

  message: string,
): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function finite(
  value: number,
): boolean {
  return (
    Number.isFinite(value) &&

    Math.abs(value) <=
      SIMULATION_CONFIG.maximumMagnitude
  );
}

function positive(
  value: number,
): boolean {
  return finite(value) && value > 0;
}

function nonnegative(
  value: number,
): boolean {
  return finite(value) && value >= 0;
}

function validVector(
  value: Vector3,
): boolean {
  return (
    Array.isArray(value) &&

    value.length === 3 &&

    value.every(finite)
  );
}

function vector(
  x = 0,

  y = 0,

  z = 0,
): Vector3 {
  return [x, y, z];
}

function add(
  a: Vector3,

  b: Vector3,
): Vector3 {
  return [
    a[0] + b[0],

    a[1] + b[1],

    a[2] + b[2],
  ];
}

function subtract(
  a: Vector3,

  b: Vector3,
): Vector3 {
  return [
    a[0] - b[0],

    a[1] - b[1],

    a[2] - b[2],
  ];
}

function multiply(
  a: Vector3,

  value: number,
): Vector3 {
  return [
    a[0] * value,

    a[1] * value,

    a[2] * value,
  ];
}

function dot(
  a: Vector3,

  b: Vector3,
): number {
  return (
    a[0] * b[0] +

    a[1] * b[1] +

    a[2] * b[2]
  );
}

function cross(
  a: Vector3,

  b: Vector3,
): Vector3 {
  return [
    a[1] * b[2] - a[2] * b[1],

    a[2] * b[0] - a[0] * b[2],

    a[0] * b[1] - a[1] * b[0],
  ];
}

function magnitude(
  a: Vector3,
): number {
  return Math.hypot(
    a[0],

    a[1],

    a[2],
  );
}

function parameterValue(
  experiment: SimulationExperiment,

  symbol: string,
): number {
  const parameter =
    experiment.parameters.find(
      (item) =>
        item.symbol === symbol,
    );

  if (!parameter) {
    throw new Error(
      `Missing simulation parameter: ${symbol}`,
    );
  }

  return parameter.value;
}

function diagnostic(
  level: SimulationDiagnosticLevel,

  code: string,

  message: string,
): SimulationDiagnostic {
  return {
    level,

    code,

    message,
  };
}


/* ==========================================================
   MODEL FAMILY MAPPING

   No unsupported scientific model
   is silently substituted.
========================================================== */

function mapModelFamily(
  family: ModelFamily,
): SimulationModel[] {
  switch (family) {
    case "two-body-orbit":
      return ["two-body-orbit"];

    case "damped-oscillator":
      return ["damped-oscillator"];

    case "harmonic-wave":
      return ["harmonic-wave"];

    case "thermal-diffusion":
      return ["thermal-diffusion"];

    case "mass-diffusion":
      return ["mass-diffusion"];

    case "rc-circuit":
      return ["rc-circuit"];

    case "energy-balance":
      return ["energy-balance"];

    default:
      return [];
  }
}


/* ==========================================================
   SIMULATION AVAILABILITY
========================================================== */

export function inspectSimulationAvailability(
  object: SpatialObject,
): SimulationAvailability {
  const blockers: string[] = [];

  const integrity =
    validateSpatialIntegrity(
      object,
    );

  if (!integrity.valid) {
    return {
      spatialObjectId:
        object.id,

      spatialFingerprint:
        object.fingerprint,

      availableModels: [],

      executableReferenceExperiment:
        false,

      integratedModelAvailable:
        false,

      blockers:
        integrity.errors,
    };
  }

  const signalIds =
    unique(
      object.sources.flatMap(
        (source) =>
          source.signalIds,
      ),
    );

  if (signalIds.length === 0) {
    blockers.push(
      "No traceable Signal source is available.",
    );
  }

  if (
    !object.simulation
      .referenceExperimentCandidate
  ) {
    blockers.push(
      "The spatial object has no established reference experiment candidate.",
    );
  }

  if (
    object.origin ===
    "composition"
  ) {
    blockers.push(
      "A visual composition does not establish a coupled physical model.",
    );
  }

  let models =
    unique(
      object.simulation
        .referenceModelFamilies
        .flatMap(
          mapModelFamily,
        ),
    );

  if (
    object.origin ===
      "discovery" &&

    object.kind ===
      "mechanical-system" &&

    models.includes(
      "damped-oscillator",
    )
  ) {
    models.push(
      "mass-spring-network",
    );
  }

  if (models.length === 0) {
    blockers.push(
      "No supported governing model is available.",
    );
  }

  if (blockers.length > 0) {
    models = [];
  }

  return {
    spatialObjectId:
      object.id,

    spatialFingerprint:
      object.fingerprint,

    availableModels:
      unique(models),

    executableReferenceExperiment:
      models.length > 0,

    integratedModelAvailable:
      false,

    blockers,
  };
}


/* ==========================================================
   MODEL DEFINITION
========================================================== */

interface ParameterDefinition {
  name: string;

  symbol: string;

  value: number;

  unit: string;
}

interface ModelDefinition {
  title: string;

  method: SimulationMethod;

  parameters: ParameterDefinition[];

  duration: number;

  timeStep: number;

  equations: string[];

  assumptions: string[];

  limitations: string[];
}

function defineParameter(
  name: string,

  symbol: string,

  value: number,

  unit: string,
): ParameterDefinition {
  return {
    name,

    symbol,

    value,

    unit,
  };
}


/* ==========================================================
   PHYSICAL MODEL LIBRARY

   All default values are explicitly
   illustrative reference assumptions.

   No values are claimed to have been
   measured in the original Signal.
========================================================== */

function getModelDefinition(
  model: SimulationModel,
): ModelDefinition {
  switch (model) {
    case "two-body-orbit":
      return {
        title:
          "Newtonian Two-body Reference Experiment",

        method:
          "velocity-verlet",

        parameters: [
          defineParameter(
            "Central Mass",
            "M",
            5.972e24,
            "kg",
          ),

          defineParameter(
            "Orbiting Mass",
            "m",
            1000,
            "kg",
          ),

          defineParameter(
            "Initial Separation",
            "r0",
            7e6,
            "m",
          ),

          defineParameter(
            "Initial Radial Velocity",
            "vr0",
            0,
            "m/s",
          ),

          defineParameter(
            "Initial Tangential Velocity",
            "vt0",
            7546,
            "m/s",
          ),

          defineParameter(
            "Minimum Separation",
            "rMin",
            6.371e6,
            "m",
          ),
        ],

        duration:
          12000,

        timeStep:
          5,

        equations: [
          "μ = G(M + m)",

          "r̈ = −μr / |r|³",

          "ε = |v|²/2 − μ/|r|",

          "h = r × v",
        ],

        assumptions: [
          "Newtonian isolated two-body dynamics.",

          "Motion is represented in relative coordinates.",

          "Default parameters describe an illustrative Earth-scale system.",
        ],

        limitations: [
          "No relativistic correction.",

          "No atmospheric drag or external perturbation.",

          "No source-specific orbital calibration.",
        ],
      };

    case "damped-oscillator":
      return {
        title:
          "Damped Mechanical Oscillation",

        method:
          "rk4",

        parameters: [
          defineParameter(
            "Mass",
            "m",
            1,
            "kg",
          ),

          defineParameter(
            "Stiffness",
            "k",
            10,
            "N/m",
          ),

          defineParameter(
            "Damping",
            "c",
            0.5,
            "N·s/m",
          ),

          defineParameter(
            "Initial Displacement",
            "x0",
            0.2,
            "m",
          ),

          defineParameter(
            "Initial Velocity",
            "v0",
            0,
            "m/s",
          ),
        ],

        duration:
          10,

        timeStep:
          0.01,

        equations: [
          "mẍ + cẋ + kx = 0",

          "E = mv²/2 + kx²/2",

          "dE/dt = −cv²",
        ],

        assumptions: [
          "Linear elastic response.",

          "Linear viscous damping.",

          "Displacement is measured from equilibrium.",
        ],

        limitations: [
          "No material fatigue or nonlinear elasticity.",

          "No external forcing.",
        ],
      };

    case "harmonic-wave":
      return {
        title:
          "Traveling Harmonic Wave",

        method:
          "analytical",

        parameters: [
          defineParameter(
            "Amplitude",
            "A",
            0.1,
            "m",
          ),

          defineParameter(
            "Wavelength",
            "lambda",
            2,
            "m",
          ),

          defineParameter(
            "Wave Speed",
            "v",
            1,
            "m/s",
          ),

          defineParameter(
            "Initial Phase",
            "phi",
            0,
            "rad",
          ),

          defineParameter(
            "Observation Length",
            "L",
            10,
            "m",
          ),

          defineParameter(
            "Field Samples",
            "N",
            100,
            "1",
          ),
        ],

        duration:
          10,

        timeStep:
          0.02,

        equations: [
          "u(x,t) = A sin(kx − ωt + φ)",

          "k = 2π/λ",

          "ω = kv",
        ],

        assumptions: [
          "One-dimensional scalar traveling wave.",

          "Uniform nondispersive medium.",

          "The observation window is not a physical boundary.",
        ],

        limitations: [
          "No reflection or nonlinear interaction.",

          "No medium-specific energy calibration.",
        ],
      };

    case "thermal-diffusion":
      return {
        title:
          "Transient Thermal Diffusion",

        method:
          "analytical",

        parameters: [
          defineParameter(
            "Thermal Diffusivity",
            "alpha",
            1e-5,
            "m²/s",
          ),

          defineParameter(
            "Background Temperature",
            "T0",
            293.15,
            "K",
          ),

          defineParameter(
            "Initial Temperature Excess",
            "dT",
            50,
            "K",
          ),

          defineParameter(
            "Initial Distribution Width",
            "sigma",
            0.02,
            "m",
          ),

          defineParameter(
            "Observation Length",
            "L",
            0.3,
            "m",
          ),

          defineParameter(
            "Field Samples",
            "N",
            100,
            "1",
          ),
        ],

        duration:
          100,

        timeStep:
          0.5,

        equations: [
          "∂T/∂t = α∂²T/∂x²",

          "σ(t)² = σ₀² + 2αt",

          "T(x,t) = T₀ + ΔT₀σ₀/σ(t) exp[−x²/(2σ(t)²)]",
        ],

        assumptions: [
          "One-dimensional infinite homogeneous medium.",

          "Constant thermal diffusivity.",

          "Gaussian initial temperature excess.",
        ],

        limitations: [
          "No convection or radiation.",

          "No finite-domain boundary conditions.",

          "Thermal energy requires additional density and heat-capacity information.",
        ],
      };

    case "mass-diffusion":
      return {
        title:
          "Transient Mass Diffusion",

        method:
          "analytical",

        parameters: [
          defineParameter(
            "Diffusion Coefficient",
            "D",
            1e-5,
            "m²/s",
          ),

          defineParameter(
            "Initial Peak Concentration",
            "C0",
            1,
            "mol/m³",
          ),

          defineParameter(
            "Initial Distribution Width",
            "sigma",
            0.02,
            "m",
          ),

          defineParameter(
            "Observation Length",
            "L",
            0.3,
            "m",
          ),

          defineParameter(
            "Field Samples",
            "N",
            100,
            "1",
          ),
        ],

        duration:
          100,

        timeStep:
          0.5,

        equations: [
          "∂C/∂t = D∂²C/∂x²",

          "σ(t)² = σ₀² + 2Dt",

          "C(x,t) = C₀σ₀/σ(t) exp[−x²/(2σ(t)²)]",
        ],

        assumptions: [
          "One-dimensional infinite homogeneous medium.",

          "Constant diffusion coefficient.",

          "Gaussian initial concentration distribution.",
        ],

        limitations: [
          "No reaction or advection.",

          "No finite-domain boundary conditions.",
        ],
      };

    case "rc-circuit":
      return {
        title:
          "RC Circuit Transient Response",

        method:
          "analytical",

        parameters: [
          defineParameter(
            "Resistance",
            "R",
            1000,
            "Ω",
          ),

          defineParameter(
            "Capacitance",
            "C",
            0.001,
            "F",
          ),

          defineParameter(
            "Source Voltage",
            "Vs",
            5,
            "V",
          ),

          defineParameter(
            "Initial Capacitor Voltage",
            "V0",
            0,
            "V",
          ),
        ],

        duration:
          5,

        timeStep:
          0.01,

        equations: [
          "RC dVc/dt + Vc = Vs",

          "Vc(t) = Vs + (V₀ − Vs)e^(−t/RC)",

          "I = (Vs − Vc)/R",

          "Ec = CVc²/2",
        ],

        assumptions: [
          "Ideal constant-voltage source.",

          "Linear resistor and ideal capacitor.",

          "Series RC reference topology.",
        ],

        limitations: [
          "No parasitic inductance.",

          "No component tolerances or thermal failure model.",
        ],
      };

    case "energy-balance":
      return {
        title:
          "Lumped Energy Balance",

        method:
          "analytical",

        parameters: [
          defineParameter(
            "Input Power",
            "Pin",
            1000,
            "W",
          ),

          defineParameter(
            "Output Power",
            "Pout",
            600,
            "W",
          ),

          defineParameter(
            "Loss Power",
            "Ploss",
            100,
            "W",
          ),

          defineParameter(
            "Initial Stored Energy",
            "E0",
            1000,
            "J",
          ),
        ],

        duration:
          60,

        timeStep:
          0.1,

        equations: [
          "dE/dt = Pin − Pout − Ploss",

          "E(t) = E₀ + (Pin − Pout − Ploss)t",
        ],

        assumptions: [
          "Constant input, output and loss powers.",

          "Single lumped energy-storage state.",
        ],

        limitations: [
          "No storage capacity limit.",

          "No conversion mechanism or thermodynamic feasibility model.",
        ],
      };

    case "mass-spring-network":
      return {
        title:
          "Coupled Mass-Spring Dynamics",

        method:
          "rk4",

        parameters: [],

        duration:
          10,

        timeStep:
          0.005,

        equations: [
          "mᵢr̈ᵢ = ΣⱼFᵢⱼ",

          "Fᵢⱼ = [kᵢⱼ(lᵢⱼ − l₀) + cᵢⱼ(vⱼ − vᵢ)·n]n",

          "E = Σᵢmᵢ|vᵢ|²/2 + Σₑkₑ(lₑ − l₀ₑ)²/2",
        ],

        assumptions: [
          "Explicit lumped point masses.",

          "Axial linear springs and dampers.",

          "Fixed particles represent ideal stationary supports.",
        ],

        limitations: [
          "No collision or contact mechanics.",

          "No bending, fracture or continuum material model.",

          "Spatial adjacency is not automatically interpreted as a spring.",
        ],
      };

    default:
      throw new Error(
        "Unsupported simulation model.",
      );
  }
}


/* ==========================================================
   DEFAULT REFERENCE NETWORK

   Independent physical experiment.

   This network is not reconstructed
   from normalized spatial geometry.
========================================================== */

export function createReferenceSimulationNetwork():
  SimulationNetwork {
  return {
    particles: [
      {
        id: "support",

        mass: 1,

        position: [0, 0, 0],

        velocity: [0, 0, 0],

        fixed: true,

        spatialVertexId: null,
      },

      {
        id: "mass-1",

        mass: 1,

        position: [1.2, 0, 0],

        velocity: [0, 0, 0],

        fixed: false,

        spatialVertexId: null,
      },

      {
        id: "mass-2",

        mass: 1,

        position: [2.2, 0, 0],

        velocity: [0, 0, 0],

        fixed: false,

        spatialVertexId: null,
      },
    ],

    springs: [
      {
        id: "spring-1",

        sourceId: "support",

        targetId: "mass-1",

        stiffness: 10,

        restLength: 1,

        damping: 0.2,
      },

      {
        id: "spring-2",

        sourceId: "mass-1",

        targetId: "mass-2",

        stiffness: 10,

        restLength: 1,

        damping: 0.2,
      },
    ],
  };
}


/* ==========================================================
   SETTINGS VALIDATION
========================================================== */

function validateSettings(
  settings: SimulationSettings,
): void {
  assertCondition(
    positive(settings.duration) &&

    settings.duration <=
      SIMULATION_CONFIG.maximumDuration,

    "Invalid simulation duration.",
  );

  assertCondition(
    positive(settings.timeStep) &&

    settings.timeStep >=
      SIMULATION_CONFIG.minimumTimeStep &&

    settings.timeStep <=
      settings.duration,

    "Invalid simulation time step.",
  );

  assertCondition(
    Math.ceil(
      settings.duration /
      settings.timeStep,
    ) <=
      SIMULATION_CONFIG.maximumSteps,

    "Simulation step limit exceeded.",
  );

  assertCondition(
    Number.isInteger(
      settings.maximumSamples,
    ) &&

    settings.maximumSamples >= 2 &&

    settings.maximumSamples <=
      SIMULATION_CONFIG.maximumSamples,

    "Invalid simulation sample limit.",
  );

  assertCondition(
    positive(settings.tolerance) &&

    settings.tolerance <= 1,

    "Invalid numerical tolerance.",
  );
}


/* ==========================================================
   NETWORK VALIDATION
========================================================== */

function validateNetwork(
  network: SimulationNetwork,
): void {
  assertCondition(
    network.particles.length >= 2 &&

    network.particles.length <=
      SIMULATION_CONFIG.maximumParticles,

    "Invalid particle count.",
  );

  assertCondition(
    network.springs.length >= 1 &&

    network.springs.length <=
      SIMULATION_CONFIG.maximumSprings,

    "Invalid spring count.",
  );

  const particles =
    new Map<
      string,
      SimulationParticle
    >();

  for (
    const particle
    of network.particles
  ) {
    assertCondition(
      Boolean(particle.id.trim()) &&

      !particles.has(particle.id),

      "Duplicate or empty particle identifier.",
    );

    assertCondition(
      positive(particle.mass) &&

      validVector(particle.position) &&

      validVector(particle.velocity),

      `Invalid particle: ${particle.id}`,
    );

    assertCondition(
      !particle.fixed ||

      magnitude(
        particle.velocity,
      ) === 0,

      "Fixed particles must have zero velocity.",
    );

    particles.set(
      particle.id,

      particle,
    );
  }

  assertCondition(
    network.particles.some(
      (particle) =>
        !particle.fixed,
    ),

    "The network has no movable particle.",
  );

  const springIds =
    new Set<string>();

  for (
    const spring
    of network.springs
  ) {
    assertCondition(
      Boolean(spring.id.trim()) &&

      !springIds.has(spring.id),

      "Duplicate or empty spring identifier.",
    );

    springIds.add(
      spring.id,
    );

    const source =
      particles.get(
        spring.sourceId,
      );

    const target =
      particles.get(
        spring.targetId,
      );

    assertCondition(
      Boolean(source && target) &&

      spring.sourceId !==
        spring.targetId,

      "Unresolved spring endpoint.",
    );

    assertCondition(
      positive(spring.stiffness) &&

      positive(spring.restLength) &&

      nonnegative(spring.damping),

      `Invalid spring: ${spring.id}`,
    );

    assertCondition(
      magnitude(
        subtract(
          source!.position,

          target!.position,
        ),
      ) >
        SIMULATION_CONFIG.epsilon,

      "Coincident spring endpoints are unsupported.",
    );
  }
}


/* ==========================================================
   PARAMETER VALIDATION
========================================================== */

function validateModelParameters(
  experiment: SimulationExperiment,
): void {
  const definition =
    getModelDefinition(
      experiment.model,
    );

  assertCondition(
    experiment.method ===
      definition.method,

    "Simulation method mismatch.",
  );

  assertCondition(
    experiment.parameters.length ===
      definition.parameters.length,

    "Unexpected parameter count.",
  );

  const symbols =
    new Set<string>();

  for (
    const parameter
    of experiment.parameters
  ) {
    assertCondition(
      !symbols.has(
        parameter.symbol,
      ),

      "Duplicate simulation parameter.",
    );

    symbols.add(
      parameter.symbol,
    );

    const expected =
      definition.parameters.find(
        (item) =>
          item.symbol ===
          parameter.symbol,
      );

    assertCondition(
      Boolean(expected) &&

      parameter.unit ===
        expected!.unit &&

      finite(parameter.value),

      `Invalid parameter or unit: ${parameter.symbol}`,
    );

    assertCondition(
      parameter.physicallyValidated ===
        false,

      "Unverified parameters cannot be marked as validated.",
    );
  }

  const p = (
    symbol: string,
  ): number =>
    parameterValue(
      experiment,

      symbol,
    );

  function requirePositive(
    ...names: string[]
  ): void {
    for (const name of names) {
      assertCondition(
        positive(p(name)),

        `${name} must be positive.`,
      );
    }
  }

  function requireNonnegative(
    ...names: string[]
  ): void {
    for (const name of names) {
      assertCondition(
        nonnegative(p(name)),

        `${name} must be nonnegative.`,
      );
    }
  }

  function requireFieldSize():
    void {
    assertCondition(
      Number.isInteger(p("N")) &&

      p("N") >= 8 &&

      p("N") <=
        SIMULATION_CONFIG.maximumFieldPoints,

      "Invalid field resolution.",
    );
  }

  switch (experiment.model) {
    case "two-body-orbit":
      requirePositive(
        "M",
        "m",
        "r0",
        "rMin",
      );

      assertCondition(
        p("r0") > p("rMin"),

        "Initial separation must exceed minimum separation.",
      );

      break;

    case "damped-oscillator":
      requirePositive(
        "m",
        "k",
      );

      requireNonnegative("c");

      break;

    case "harmonic-wave":
      requireNonnegative("A");

      requirePositive(
        "lambda",
        "v",
        "L",
      );

      requireFieldSize();

      break;

    case "thermal-diffusion":
      requirePositive(
        "alpha",
        "sigma",
        "L",
      );

      requireNonnegative(
        "T0",
        "dT",
      );

      requireFieldSize();

      break;

    case "mass-diffusion":
      requirePositive(
        "D",
        "sigma",
        "L",
      );

      requireNonnegative("C0");

      requireFieldSize();

      break;

    case "rc-circuit":
      requirePositive(
        "R",
        "C",
      );

      break;

    case "energy-balance":
      requireNonnegative(
        "Pin",
        "Pout",
        "Ploss",
        "E0",
      );

      break;

    case "mass-spring-network":
      assertCondition(
        experiment.network !== null,

        "A physical network definition is required.",
      );

      validateNetwork(
        experiment.network!,
      );

      break;
  }

  if (
    experiment.model !==
    "mass-spring-network"
  ) {
    assertCondition(
      experiment.network === null,

      "Unexpected physical network definition.",
    );
  }
}


/* ==========================================================
   NUMERICAL RESOLUTION

   Conservative resolution checks.

   These are numerical safeguards,
   not mathematical proofs of stability.
========================================================== */

function validateNumericalResolution(
  experiment: SimulationExperiment,
): void {
  const dt =
    experiment.settings.timeStep;

  const p = (
    symbol: string,
  ): number =>
    parameterValue(
      experiment,

      symbol,
    );

  switch (experiment.model) {
    case "two-body-orbit": {
      const mu =
        SIMULATION_CONFIG.gravitationalConstant *
        (p("M") + p("m"));

      const frequency =
        Math.sqrt(
          mu / p("rMin") ** 3,
        );

      assertCondition(
        finite(mu) &&

        finite(frequency) &&

        dt * frequency <= 0.05,

        "Orbital time step is too large for the configured minimum separation.",
      );

      break;
    }

    case "damped-oscillator": {
      const frequency =
        Math.sqrt(
          p("k") / p("m"),
        );

      const dampingRate =
        p("c") / p("m");

      assertCondition(
        dt *
          Math.max(
            frequency,

            dampingRate,
          ) <= 0.1,

        "Oscillator time step is too large.",
      );

      break;
    }

    case "mass-spring-network": {
      const network =
        experiment.network!;

      const stiffness =
        new Map<string, number>();

      const damping =
        new Map<string, number>();

      for (
        const spring
        of network.springs
      ) {
        for (
          const id
          of [
            spring.sourceId,

            spring.targetId,
          ]
        ) {
          stiffness.set(
            id,

            (stiffness.get(id) || 0) +
              spring.stiffness,
          );

          damping.set(
            id,

            (damping.get(id) || 0) +
              spring.damping,
          );
        }
      }

      for (
        const particle
        of network.particles
      ) {
        if (particle.fixed) {
          continue;
        }

        const frequency =
          Math.sqrt(
            2 *
            (
              stiffness.get(
                particle.id,
              ) || 0
            ) /
            particle.mass,
          );

        const dampingRate =
          2 *
          (
            damping.get(
              particle.id,
            ) || 0
          ) /
          particle.mass;

        assertCondition(
          dt *
            Math.max(
              frequency,

              dampingRate,
            ) <= 0.1,

          "Network time step is too large.",
        );
      }

      const operations =
        Math.ceil(
          experiment.settings.duration /
          dt,
        ) *
        network.springs.length *
        4;

      assertCondition(
        operations <=
          SIMULATION_CONFIG.maximumOperations,

        "Network computational budget exceeded.",
      );

      break;
    }

    default:
      break;
  }
}


/* ==========================================================
   EXPERIMENT CREATION
========================================================== */

export interface SimulationExperimentOptions {
  parameters?: Record<string, number>;

  settings?: Partial<SimulationSettings>;

  network?: SimulationNetwork;
}

export function createSimulationExperiment(
  object: SpatialObject,

  model: SimulationModel,

  options:
    SimulationExperimentOptions = {},
): SimulationExperiment {
  const availability =
    inspectSimulationAvailability(
      object,
    );

  assertCondition(
    availability.availableModels.includes(
      model,
    ),

    "The selected model is not supported by this spatial object.",
  );

  const definition =
    getModelDefinition(model);

  const overrides =
    options.parameters || {};

  for (
    const symbol
    of Object.keys(overrides)
  ) {
    assertCondition(
      definition.parameters.some(
        (item) =>
          item.symbol === symbol,
      ),

      `Unsupported parameter: ${symbol}`,
    );
  }

  assertCondition(
    !options.network ||

    model ===
      "mass-spring-network",

    "A network is supported only by the mass-spring model.",
  );

  const id = stableId(
    "genesis-simulation",

    object.id,

    model,
  );

  const parameters:
    SimulationParameter[] =
      definition.parameters.map(
        (item) => {
          const overridden =
            Object.prototype
              .hasOwnProperty.call(
                overrides,

                item.symbol,
              );

          return {
            id: stableId(
              id,

              item.symbol,
            ),

            name:
              item.name,

            symbol:
              item.symbol,

            value:
              overridden

                ? overrides[item.symbol]

                : item.value,

            unit:
              item.unit,

            origin:
              overridden

                ? "founder-configuration"

                : "reference-assumption",

            sourceVariableId:
              null,

            sourceReference:
              null,

            physicallyValidated:
              false,
          };
        },
      );

  const network =
    model === "mass-spring-network"

      ? clone(
          options.network ||
          createReferenceSimulationNetwork(),
        )

      : null;

  if (network) {
    const vertexIds =
      new Set(
        object.geometry.vertices.map(
          (vertex) =>
            vertex.id,
        ),
      );

    for (
      const particle
      of network.particles
    ) {
      assertCondition(
        particle.spatialVertexId === null ||

        vertexIds.has(
          particle.spatialVertexId,
        ),

        "Unknown spatial vertex mapping.",
      );
    }
  }

  const body: Omit<
    SimulationExperiment,
    "fingerprint"
  > = {
    schemaVersion: 1,

    engineVersion:
      SIMULATION_CONFIG.engineVersion,

    id,

    title:
      definition.title,

    model,

    method:
      definition.method,

    spatialObjectId:
      object.id,

    spatialFingerprint:
      object.fingerprint,

    sources:
      clone(object.sources),

    parameters,

    settings: {
      duration:
        options.settings?.duration ??
        definition.duration,

      timeStep:
        options.settings?.timeStep ??
        definition.timeStep,

      maximumSamples:
        options.settings?.maximumSamples ??
        300,

      tolerance:
        options.settings?.tolerance ??
        SIMULATION_CONFIG.defaultTolerance,
    },

    network,

    equations:
      [...definition.equations],

    assumptions: [
      ...definition.assumptions,

      "Physical parameters are independent of normalized geometry.",

      "Unspecified parameters use explicit reference assumptions.",
    ],

    limitations: [
      ...definition.limitations,

      "The experiment is not calibrated to the original research measurements.",

      "The Signal establishes model relevance, not physical parameter validity.",

      "Numerical results do not establish scientific or engineering validation.",

      ...(
        object.origin === "invention"

          ? [
              "This is an independent reference experiment, not a simulation of the complete invention.",
            ]

          : []
      ),
    ],

    sourceCalibrated:
      false,

    physicallyValidated:
      false,
  };

  const experiment:
    SimulationExperiment = {
      ...body,

      fingerprint:
        evidenceHash(
          JSON.stringify(body),
        ),
    };

  validateExperiment(
    experiment,
  );

  return experiment;
}


/* ==========================================================
   EXPERIMENT INTEGRITY
========================================================== */

export function validateExperiment(
  experiment: SimulationExperiment,
): void {
  assertCondition(
    experiment.schemaVersion === 1 &&

    experiment.engineVersion ===
      SIMULATION_CONFIG.engineVersion,

    "Unsupported simulation experiment version.",
  );

  assertCondition(
    experiment.sourceCalibrated === false &&

    experiment.physicallyValidated === false,

    "Unsupported scientific validation claim.",
  );

  assertCondition(
    experiment.sources.some(
      (source) =>
        source.signalIds.length > 0,
    ),

    "The experiment has no Signal provenance.",
  );

  const {
    fingerprint,

    ...body
  } = experiment;

  assertCondition(
    fingerprint ===
      evidenceHash(
        JSON.stringify(body),
      ),

    "Experiment fingerprint mismatch.",
  );

  validateSettings(
    experiment.settings,
  );

  validateModelParameters(
    experiment,
  );

  validateNumericalResolution(
    experiment,
  );
}


/* ==========================================================
   EXPERIMENT RECONFIGURATION
========================================================== */

export function reconfigureSimulationExperiment(
  experiment: SimulationExperiment,

  values: Record<string, number>,

  settings:
    Partial<SimulationSettings> = {},
): SimulationExperiment {
  validateExperiment(
    experiment,
  );

  for (
    const symbol
    of Object.keys(values)
  ) {
    assertCondition(
      experiment.parameters.some(
        (parameter) =>
          parameter.symbol === symbol,
      ),

      `Unsupported parameter: ${symbol}`,
    );
  }

  const {
    fingerprint: _fingerprint,

    ...previous
  } = clone(experiment);

  const body: Omit<
    SimulationExperiment,
    "fingerprint"
  > = {
    ...previous,

    parameters:
      previous.parameters.map(
        (parameter) => {
          if (
            !Object.prototype
              .hasOwnProperty.call(
                values,

                parameter.symbol,
              )
          ) {
            return parameter;
          }

          return {
            ...parameter,

            value:
              values[parameter.symbol],

            origin:
              "founder-configuration",

            sourceVariableId:
              null,

            sourceReference:
              null,

            physicallyValidated:
              false,
          };
        },
      ),

    settings: {
      ...previous.settings,

      ...settings,
    },
  };

  const result:
    SimulationExperiment = {
      ...body,

      fingerprint:
        evidenceHash(
          JSON.stringify(body),
        ),
    };

  validateExperiment(result);

  return result;
}


/* ==========================================================
   NUMERICAL INTEGRATION

   Classical fourth-order Runge-Kutta.

   yₙ₊₁ = yₙ + h(k₁ + 2k₂ + 2k₃ + k₄)/6
========================================================== */

export function integrateRK4(
  state: number[],

  time: number,

  step: number,

  derivative: (
    time: number,

    state: number[],
  ) => number[],
): number[] {
  function evaluate(
    t: number,

    y: number[],
  ): number[] {
    const result =
      derivative(t, y);

    assertCondition(
      result.length ===
        state.length &&

      result.every(finite),

      "Invalid numerical derivative.",
    );

    return result;
  }

  const k1 =
    evaluate(
      time,

      state,
    );

  const k2 =
    evaluate(
      time + step / 2,

      state.map(
        (value, index) =>
          value +
          step * k1[index] / 2,
      ),
    );

  const k3 =
    evaluate(
      time + step / 2,

      state.map(
        (value, index) =>
          value +
          step * k2[index] / 2,
      ),
    );

  const k4 =
    evaluate(
      time + step,

      state.map(
        (value, index) =>
          value +
          step * k3[index],
      ),
    );

  const result =
    state.map(
      (value, index) =>
        value +

        step / 6 *
        (
          k1[index] +

          2 * k2[index] +

          2 * k3[index] +

          k4[index]
        ),
    );

  assertCondition(
    result.every(finite),

    "Numerical integration diverged.",
  );

  return result;
}


/* ==========================================================
   SIMULATION EXECUTION CONTEXT
========================================================== */

interface ConservationTracker {
  quantity: string;

  unit: string;

  initialValue: number;

  finalValue: number;

  maximumAbsoluteResidual: number;

  scale: number;
}

interface ExecutionContext {
  experiment: SimulationExperiment;

  steps: number;

  dt: number;

  stride: number;

  samples: SimulationSample[];

  diagnostics: SimulationDiagnostic[];

  quantities: Record<string, string>;

  trackers: Map<
    string,
    ConservationTracker
  >;

  completedSteps: number;

  simulatedDuration: number;

  terminated: boolean;
}

function createExecutionContext(
  experiment: SimulationExperiment,
): ExecutionContext {
  const steps =
    Math.ceil(
      experiment.settings.duration /
      experiment.settings.timeStep,
    );

  const dt =
    experiment.settings.duration /
    steps;

  const stride =
    Math.max(
      1,

      Math.ceil(
        steps /
        (
          experiment.settings.maximumSamples -
          1
        ),
      ),
    );

  return {
    experiment,

    steps,

    dt,

    stride,

    samples: [],

    diagnostics: [],

    quantities: {},

    trackers:
      new Map(),

    completedSteps: 0,

    simulatedDuration: 0,

    terminated: false,
  };
}

function terminate(
  context: ExecutionContext,

  code: string,

  message: string,
): void {
  context.terminated = true;

  context.diagnostics.push(
    diagnostic(
      "warning",

      code,

      message,
    ),
  );
}

function validateSample(
  sample: SimulationSample,
): void {
  assertCondition(
    finite(sample.time) &&

    Object.values(
      sample.values,
    ).every(finite),

    "Non-finite simulation sample.",
  );

  for (
    const item
    of sample.positions
  ) {
    assertCondition(
      validVector(item.position) &&

      validVector(item.velocity),

      "Invalid physical state.",
    );
  }

  if (sample.field) {
    assertCondition(
      sample.field.points.length <=
        SIMULATION_CONFIG.maximumFieldPoints,

      "Field sample limit exceeded.",
    );

    for (
      const point
      of sample.field.points
    ) {
      assertCondition(
        validVector(point.position) &&

        finite(point.value),

        "Invalid field state.",
      );
    }
  }
}

function recordSample(
  context: ExecutionContext,

  index: number,

  sample: SimulationSample,

  force = false,
): void {
  validateSample(sample);

  context.completedSteps =
    index;

  context.simulatedDuration =
    sample.time;

  if (
    force ||

    index === 0 ||

    index === context.steps ||

    index % context.stride === 0
  ) {
    const previous =
      context.samples[
        context.samples.length - 1
      ];

    if (
      previous &&
      previous.time === sample.time
    ) {
      context.samples[
        context.samples.length - 1
      ] = sample;

      return;
    }

    if (
      context.samples.length >=
      context.experiment.settings.maximumSamples
    ) {
      context.samples[
        context.samples.length - 1
      ] = sample;
    } else {
      context.samples.push(
        sample,
      );
    }
  }
}

function trackConservation(
  context: ExecutionContext,

  quantity: string,

  unit: string,

  value: number,

  referenceScale: number,
): void {
  assertCondition(
    finite(value) &&

    nonnegative(referenceScale),

    "Invalid conservation quantity.",
  );

  const existing =
    context.trackers.get(
      quantity,
    );

  if (!existing) {
    context.trackers.set(
      quantity,

      {
        quantity,

        unit,

        initialValue:
          value,

        finalValue:
          value,

        maximumAbsoluteResidual:
          0,

        scale:
          referenceScale,
      },
    );

    return;
  }

  existing.finalValue =
    value;

  existing.maximumAbsoluteResidual =
    Math.max(
      existing.maximumAbsoluteResidual,

      Math.abs(
        value -
        existing.initialValue,
      ),
    );
}

function createSample(
  time: number,

  values:
    Record<string, number>,

  positions:
    SimulationPosition[] = [],

  field:
    SimulationField | null = null,
): SimulationSample {
  return {
    time,

    values,

    positions,

    field,
  };
}


/* ==========================================================
   01 — NEWTONIAN TWO-BODY DYNAMICS

   Relative-coordinate formulation.

   Both physical body positions are
   reconstructed around the barycenter.

   Velocity Verlet integration.
========================================================== */

function simulateOrbit(
  context: ExecutionContext,
): void {
  const p = (
    symbol: string,
  ) =>
    parameterValue(
      context.experiment,

      symbol,
    );

  const M = p("M");

  const m = p("m");

  const totalMass =
    M + m;

  const mu =
    SIMULATION_CONFIG.gravitationalConstant *
    totalMass;

  const reducedMass =
    M / totalMass * m;

  const minimumRadius =
    p("rMin");

  let position: Vector3 = [
    p("r0"),

    0,

    0,
  ];

  let velocity: Vector3 = [
    p("vr0"),

    p("vt0"),

    0,
  ];

  function acceleration(
    r: Vector3,
  ): Vector3 {
    const radius =
      magnitude(r);

    assertCondition(
      radius > minimumRadius,

      "Orbital minimum separation reached.",
    );

    return multiply(
      r,

      -mu / radius ** 3,
    );
  }

  context.quantities = {
    separation:
      "m",

    relativeSpeed:
      "m/s",

    specificEnergy:
      "J/kg",

    totalEnergy:
      "J",

    specificAngularMomentum:
      "m²/s",

    angularMomentum:
      "kg·m²/s",
  };

  const initialEnergyScale =
    dot(velocity, velocity) / 2 +
    mu / magnitude(position);

  const initialAngularScale =
    magnitude(position) *
    magnitude(velocity);

  for (
    let i = 0;
    i <= context.steps;
    i++
  ) {
    const time =
      i * context.dt;

    const radius =
      magnitude(position);

    const speed =
      magnitude(velocity);

    const specificEnergy =
      speed ** 2 / 2 -
      mu / radius;

    const angular =
      magnitude(
        cross(
          position,

          velocity,
        ),
      );

    trackConservation(
      context,

      "Specific orbital energy",

      "J/kg",

      specificEnergy,

      initialEnergyScale,
    );

    trackConservation(
      context,

      "Specific angular momentum",

      "m²/s",

      angular,

      initialAngularScale,
    );

    const sample =
      createSample(
        time,

        {
          separation:
            radius,

          relativeSpeed:
            speed,

          specificEnergy,

          totalEnergy:
            reducedMass *
            specificEnergy,

          specificAngularMomentum:
            angular,

          angularMomentum:
            reducedMass *
            angular,
        },

        [
          {
            id:
              "central-body",

            position:
              multiply(
                position,

                -m / totalMass,
              ),

            velocity:
              multiply(
                velocity,

                -m / totalMass,
              ),

            spatialVertexId:
              null,
          },

          {
            id:
              "orbiting-body",

            position:
              multiply(
                position,

                M / totalMass,
              ),

            velocity:
              multiply(
                velocity,

                M / totalMass,
              ),

            spatialVertexId:
              null,
          },
        ],
      );

    recordSample(
      context,

      i,

      sample,
    );

    if (
      i === context.steps
    ) {
      break;
    }

    const a0 =
      acceleration(position);

    const nextPosition =
      add(
        position,

        add(
          multiply(
            velocity,

            context.dt,
          ),

          multiply(
            a0,

            0.5 *
            context.dt ** 2,
          ),
        ),
      );

    /*
     * Check the step segment against
     * the minimum permitted separation.
     *
     * This is a conservative discrete
     * guard, not exact collision timing.
     */

    const segment =
      subtract(
        nextPosition,

        position,
      );

    const segmentSquared =
      dot(
        segment,

        segment,
      );

    const closestFraction =
      segmentSquared > 0

        ? Math.max(
            0,

            Math.min(
              1,

              -dot(
                position,

                segment,
              ) /
              segmentSquared,
            ),
          )

        : 0;

    const closest =
      add(
        position,

        multiply(
          segment,

          closestFraction,
        ),
      );

    if (
      magnitude(closest) <=
      minimumRadius
    ) {
      recordSample(
        context,

        i,

        sample,

        true,
      );

      terminate(
        context,

        "MINIMUM_SEPARATION",

        "The next integration step intersects the configured minimum separation. The last accepted state is retained.",
      );

      break;
    }

    const a1 =
      acceleration(
        nextPosition,
      );

    velocity =
      add(
        velocity,

        multiply(
          add(a0, a1),

          context.dt / 2,
        ),
      );

    position =
      nextPosition;

    assertCondition(
      validVector(position) &&

      validVector(velocity),

      "Orbital integration diverged.",
    );
  }
}


/* ==========================================================
   02 — DAMPED OSCILLATOR

   State:
   y = [x, v, dissipatedEnergy]

   Energy balance:
   Emechanical + Edissipated = constant
========================================================== */

function simulateOscillator(
  context: ExecutionContext,
): void {
  const p = (
    symbol: string,
  ) =>
    parameterValue(
      context.experiment,

      symbol,
    );

  const m = p("m");

  const k = p("k");

  const c = p("c");

  let state = [
    p("x0"),

    p("v0"),

    0,
  ];

  const initialEnergy =
    0.5 * m * state[1] ** 2 +
    0.5 * k * state[0] ** 2;

  const naturalFrequency =
    Math.sqrt(k / m) /
    (2 * Math.PI);

  const dampingRatio =
    c /
    (2 * Math.sqrt(m * k));

  context.quantities = {
    displacement:
      "m",

    velocity:
      "m/s",

    acceleration:
      "m/s²",

    kineticEnergy:
      "J",

    potentialEnergy:
      "J",

    mechanicalEnergy:
      "J",

    dissipatedEnergy:
      "J",

    totalEnergy:
      "J",

    naturalFrequency:
      "Hz",

    dampingRatio:
      "1",
  };

  for (
    let i = 0;
    i <= context.steps;
    i++
  ) {
    const time =
      i * context.dt;

    const [x, v, loss] =
      state;

    const kinetic =
      0.5 * m * v ** 2;

    const potential =
      0.5 * k * x ** 2;

    const total =
      kinetic +
      potential +
      loss;

    trackConservation(
      context,

      "Mechanical and dissipated energy",

      "J",

      total,

      initialEnergy,
    );

    recordSample(
      context,

      i,

      createSample(
        time,

        {
          displacement:
            x,

          velocity:
            v,

          acceleration:
            (-k * x - c * v) / m,

          kineticEnergy:
            kinetic,

          potentialEnergy:
            potential,

          mechanicalEnergy:
            kinetic + potential,

          dissipatedEnergy:
            loss,

          totalEnergy:
            total,

          naturalFrequency,

          dampingRatio,
        },

        [
          {
            id:
              "moving-mass",

            position:
              [0, x, 0],

            velocity:
              [0, v, 0],

            spatialVertexId:
              null,
          },
        ],
      ),
    );

    if (
      i === context.steps
    ) {
      break;
    }

    state =
      integrateRK4(
        state,

        time,

        context.dt,

        (_time, y) => [
          y[1],

          (
            -k * y[0] -
            c * y[1]
          ) / m,

          c * y[1] ** 2,
        ],
      );
  }
}


/* ==========================================================
   FIELD UTILITIES
========================================================== */

function createField(
  quantity: string,

  unit: string,

  length: number,

  count: number,

  evaluate: (
    x: number,
  ) => number,
): SimulationField {
  const points:
    SimulationFieldPoint[] = [];

  for (
    let i = 0;
    i < count;
    i++
  ) {
    const x =
      (
        i / (count - 1) -
        0.5
      ) * length;

    points.push({
      position:
        [x, 0, 0],

      value:
        evaluate(x),
    });
  }

  return {
    quantity,

    unit,

    points,
  };
}

function fieldIntegral(
  field: SimulationField,

  background = 0,
): number {
  let integral = 0;

  for (
    let i = 1;
    i < field.points.length;
    i++
  ) {
    const a =
      field.points[i - 1];

    const b =
      field.points[i];

    const dx =
      b.position[0] -
      a.position[0];

    integral +=
      (
        a.value +
        b.value -
        2 * background
      ) *
      dx / 2;
  }

  return integral;
}

function analyticalIndices(
  context: ExecutionContext,
): number[] {
  const indices: number[] = [];

  for (
    let i = 0;
    i <= context.steps;
    i += context.stride
  ) {
    indices.push(i);
  }

  if (
    indices[indices.length - 1] !==
    context.steps
  ) {
    indices.push(
      context.steps,
    );
  }

  return indices;
}


/* ==========================================================
   03 — HARMONIC WAVE
========================================================== */

function simulateWave(
  context: ExecutionContext,
): void {
  const p = (
    symbol: string,
  ) =>
    parameterValue(
      context.experiment,

      symbol,
    );

  const amplitude =
    p("A");

  const wavelength =
    p("lambda");

  const speed =
    p("v");

  const phase =
    p("phi");

  const length =
    p("L");

  const count =
    p("N");

  const k =
    2 * Math.PI /
    wavelength;

  const omega =
    k * speed;

  const frequency =
    speed / wavelength;

  const dx =
    length /
    (count - 1);

  if (
    dx >
    wavelength / 10
  ) {
    context.diagnostics.push(
      diagnostic(
        "warning",

        "SPATIAL_RESOLUTION",

        "The wave field has fewer than ten spatial intervals per wavelength.",
      ),
    );
  }

  if (
    context.dt *
      context.stride *
      frequency >
    0.1
  ) {
    context.diagnostics.push(
      diagnostic(
        "warning",

        "TEMPORAL_RESOLUTION",

        "The recorded wave samples may undersample the oscillation.",
      ),
    );
  }

  context.quantities = {
    amplitude:
      "m",

    wavelength:
      "m",

    waveSpeed:
      "m/s",

    frequency:
      "Hz",

    angularFrequency:
      "rad/s",

    phase:
      "rad",

    centerDisplacement:
      "m",
  };

  for (
    const i
    of analyticalIndices(context)
  ) {
    const time =
      i * context.dt;

    const currentPhase =
      phase -
      omega * time;

    const field =
      createField(
        "Displacement",

        "m",

        length,

        count,

        (x) =>
          amplitude *
          Math.sin(
            k * x +
            currentPhase,
          ),
      );

    recordSample(
      context,

      i,

      createSample(
        time,

        {
          amplitude,

          wavelength,

          waveSpeed:
            speed,

          frequency,

          angularFrequency:
            omega,

          phase:
            currentPhase,

          centerDisplacement:
            amplitude *
            Math.sin(
              currentPhase,
            ),
        },

        [],

        field,
      ),
    );
  }
}


/* ==========================================================
   04 / 05 — THERMAL AND MASS DIFFUSION

   Exact infinite-domain Gaussian
   reference solutions.

   The displayed finite observation
   window is not a closed system.
========================================================== */

function simulateDiffusion(
  context: ExecutionContext,

  thermal: boolean,
): void {
  const p = (
    symbol: string,
  ) =>
    parameterValue(
      context.experiment,

      symbol,
    );

  const coefficient =
    thermal

      ? p("alpha")

      : p("D");

  const background =
    thermal

      ? p("T0")

      : 0;

  const initialPeak =
    thermal

      ? p("dT")

      : p("C0");

  const sigma0 =
    p("sigma");

  const length =
    p("L");

  const count =
    p("N");

  const integralUnit =
    thermal

      ? "K·m"

      : "mol/m²";

  const fieldUnit =
    thermal

      ? "K"

      : "mol/m³";

  const infiniteIntegral =
    initialPeak *
    sigma0 *
    Math.sqrt(
      2 * Math.PI,
    );

  context.quantities = {
    diffusionCoefficient:
      "m²/s",

    distributionWidth:
      "m",

    peakValue:
      fieldUnit,

    peakExcess:
      fieldUnit,

    infiniteDomainIntegral:
      integralUnit,

    observationWindowIntegral:
      integralUnit,
  };

  if (
    length / (count - 1) >
    sigma0 / 4
  ) {
    context.diagnostics.push(
      diagnostic(
        "warning",

        "FIELD_RESOLUTION",

        "The initial Gaussian profile may be spatially undersampled.",
      ),
    );
  }

  for (
    const i
    of analyticalIndices(context)
  ) {
    const time =
      i * context.dt;

    const sigma =
      Math.sqrt(
        sigma0 ** 2 +
        2 * coefficient * time,
      );

    const peak =
      initialPeak *
      sigma0 / sigma;

    const field =
      createField(
        thermal

          ? "Temperature"

          : "Concentration",

        fieldUnit,

        length,

        count,

        (x) =>
          background +

          peak *
          Math.exp(
            -(x ** 2) /
            (
              2 *
              sigma ** 2
            ),
          ),
      );

    const exactIntegral =
      peak *
      sigma *
      Math.sqrt(
        2 * Math.PI,
      );

    trackConservation(
      context,

      thermal

        ? "Integrated temperature excess"

        : "Integrated concentration per unit transverse area",

      integralUnit,

      exactIntegral,

      infiniteIntegral,
    );

    recordSample(
      context,

      i,

      createSample(
        time,

        {
          diffusionCoefficient:
            coefficient,

          distributionWidth:
            sigma,

          peakValue:
            background + peak,

          peakExcess:
            peak,

          infiniteDomainIntegral:
            exactIntegral,

          observationWindowIntegral:
            fieldIntegral(
              field,

              background,
            ),
        },

        [],

        field,
      ),
    );
  }

  context.diagnostics.push(
    diagnostic(
      "information",

      "OPEN_OBSERVATION_WINDOW",

      "The finite displayed window may lose integrated quantity through its boundaries. The analytical conservation identity applies to the infinite domain.",
    ),
  );
}


/* ==========================================================
   06 — RC CIRCUIT

   Electrical energy balance:

   Ecapacitor(t) + Eresistor(t)
     = Ecapacitor(0) + Esource(t)
========================================================== */

function simulateRC(
  context: ExecutionContext,
): void {
  const p = (
    symbol: string,
  ) =>
    parameterValue(
      context.experiment,

      symbol,
    );

  const R = p("R");

  const C = p("C");

  const Vs = p("Vs");

  const V0 = p("V0");

  const tau =
    R * C;

  assertCondition(
    positive(tau),

    "Invalid RC time constant.",
  );

  const difference =
    Vs - V0;

  const initialEnergy =
    0.5 * C * V0 ** 2;

  const energyScale =
    initialEnergy +
    C * difference ** 2 +
    Math.abs(
      C * Vs * difference,
    );

  context.quantities = {
    capacitorVoltage:
      "V",

    current:
      "A",

    charge:
      "C",

    timeConstant:
      "s",

    capacitorEnergy:
      "J",

    resistorEnergy:
      "J",

    sourceEnergy:
      "J",

    resistorPower:
      "W",

    sourcePower:
      "W",

    energyBalance:
      "J",
  };

  for (
    const i
    of analyticalIndices(context)
  ) {
    const time =
      i * context.dt;

    const decay =
      Math.exp(
        -time / tau,
      );

    const oneMinusDecay =
      -Math.expm1(
        -time / tau,
      );

    const voltage =
      V0 +
      difference *
      oneMinusDecay;

    const current =
      difference /
      R *
      decay;

    const capacitorEnergy =
      0.5 *
      C *
      voltage ** 2;

    const resistorEnergy =
      0.5 *
      C *
      difference ** 2 *
      (
        -Math.expm1(
          -2 * time / tau,
        )
      );

    const sourceEnergy =
      Vs *
      C *
      difference *
      oneMinusDecay;

    const balance =
      capacitorEnergy +
      resistorEnergy -
      sourceEnergy;

    trackConservation(
      context,

      "Electrical energy balance",

      "J",

      balance,

      energyScale,
    );

    recordSample(
      context,

      i,

      createSample(
        time,

        {
          capacitorVoltage:
            voltage,

          current,

          charge:
            C * voltage,

          timeConstant:
            tau,

          capacitorEnergy,

          resistorEnergy,

          sourceEnergy,

          resistorPower:
            R * current ** 2,

          sourcePower:
            Vs * current,

          energyBalance:
            balance,
        },
      ),
    );
  }
}


/* ==========================================================
   07 — ENERGY BALANCE

   Stop at depletion rather than
   generating negative stored energy.
========================================================== */

function simulateEnergyBalance(
  context: ExecutionContext,
): void {
  const p = (
    symbol: string,
  ) =>
    parameterValue(
      context.experiment,

      symbol,
    );

  const input =
    p("Pin");

  const output =
    p("Pout");

  const loss =
    p("Ploss");

  const initial =
    p("E0");

  const net =
    input -
    output -
    loss;

  const depletionTime =
    net < 0

      ? initial / -net

      : Infinity;

  context.quantities = {
    inputPower:
      "W",

    outputPower:
      "W",

    lossPower:
      "W",

    netPower:
      "W",

    storedEnergy:
      "J",

    cumulativeInput:
      "J",

    cumulativeOutput:
      "J",

    cumulativeLoss:
      "J",

    energyBalance:
      "J",
  };

  for (
    const i
    of analyticalIndices(context)
  ) {
    const requestedTime =
      i * context.dt;

    const time =
      Math.min(
        requestedTime,

        depletionTime,
      );

    const depleted =
      depletionTime <
        context.experiment.settings.duration &&

      requestedTime >=
        depletionTime;

    const stored =
      Math.max(
        0,

        initial +
        net * time,
      );

    const cumulativeInput =
      input * time;

    const cumulativeOutput =
      output * time;

    const cumulativeLoss =
      loss * time;

    const balance =
      stored +
      cumulativeOutput +
      cumulativeLoss -
      cumulativeInput;

    trackConservation(
      context,

      "System energy balance",

      "J",

      balance,

      initial +
      (
        input +
        output +
        loss
      ) *
      context.experiment.settings.duration,
    );

    recordSample(
      context,

      depleted

        ? Math.floor(
            time / context.dt,
          )

        : i,

      createSample(
        time,

        {
          inputPower:
            input,

          outputPower:
            output,

          lossPower:
            loss,

          netPower:
            net,

          storedEnergy:
            stored,

          cumulativeInput,

          cumulativeOutput,

          cumulativeLoss,

          energyBalance:
            balance,
        },
      ),

      depleted,
    );

    if (depleted) {
      terminate(
        context,

        "ENERGY_DEPLETED",

        "Stored energy reached zero. The constant-power model cannot continue without a revised operating condition.",
      );

      break;
    }
  }
}


/* ==========================================================
   08 — MASS-SPRING NETWORK

   State per particle:

   [x, y, z, vx, vy, vz]

   Final state element:

   cumulative dissipated energy
========================================================== */

function simulateMassSpringNetwork(
  context: ExecutionContext,
): void {
  const network =
    context.experiment.network!;

  const particles =
    network.particles;

  const count =
    particles.length;

  const lossIndex =
    count * 6;

  const particleIndices =
    new Map(
      particles.map(
        (particle, index) => [
          particle.id,

          index,
        ],
      ),
    );

  const springs =
    network.springs.map(
      (spring) => ({
        ...spring,

        sourceIndex:
          particleIndices.get(
            spring.sourceId,
          )!,

        targetIndex:
          particleIndices.get(
            spring.targetId,
          )!,
      }),
    );

  let state =
    particles.flatMap(
      (particle) => [
        ...particle.position,

        ...particle.velocity,
      ],
    );

  state.push(0);

  function getPosition(
    y: number[],

    index: number,
  ): Vector3 {
    return [
      y[index * 6],

      y[index * 6 + 1],

      y[index * 6 + 2],
    ];
  }

  function getVelocity(
    y: number[],

    index: number,
  ): Vector3 {
    return [
      y[index * 6 + 3],

      y[index * 6 + 4],

      y[index * 6 + 5],
    ];
  }

  function evaluateNetwork(
    y: number[],
  ): {
    forces: Vector3[];

    potentialEnergy: number;

    dissipatedPower: number;
  } {
    const forces: Vector3[] =
      particles.map(
        () => vector(),
      );

    let potentialEnergy = 0;

    let dissipatedPower = 0;

    for (const spring of springs) {
      const a =
        spring.sourceIndex;

      const b =
        spring.targetIndex;

      const difference =
        subtract(
          getPosition(y, b),

          getPosition(y, a),
        );

      const length =
        magnitude(
          difference,
        );

      assertCondition(
        length >
          SIMULATION_CONFIG.epsilon,

        "Spring direction became singular.",
      );

      const direction =
        multiply(
          difference,

          1 / length,
        );

      const extension =
        length -
        spring.restLength;

      const relativeVelocity =
        subtract(
          getVelocity(y, b),

          getVelocity(y, a),
        );

      const axialVelocity =
        dot(
          relativeVelocity,

          direction,
        );

      const force =
        multiply(
          direction,

          spring.stiffness *
            extension +

          spring.damping *
            axialVelocity,
        );

      forces[a] =
        add(
          forces[a],

          force,
        );

      forces[b] =
        subtract(
          forces[b],

          force,
        );

      potentialEnergy +=
        0.5 *
        spring.stiffness *
        extension ** 2;

      dissipatedPower +=
        spring.damping *
        axialVelocity ** 2;
    }

    return {
      forces,

      potentialEnergy,

      dissipatedPower,
    };
  }

  function kineticEnergy(
    y: number[],
  ): number {
    return particles.reduce(
      (
        total,

        particle,

        index,
      ) => {
        const velocity =
          getVelocity(
            y,

            index,
          );

        return (
          total +

          0.5 *
          particle.mass *
          dot(
            velocity,

            velocity,
          )
        );
      },

      0,
    );
  }

  function derivative(
    _time: number,

    y: number[],
  ): number[] {
    const evaluation =
      evaluateNetwork(y);

    const result =
      new Array<number>(
        y.length,
      ).fill(0);

    for (
      let i = 0;
      i < count;
      i++
    ) {
      if (
        particles[i].fixed
      ) {
        continue;
      }

      const velocity =
        getVelocity(
          y,

          i,
        );

      const acceleration =
        multiply(
          evaluation.forces[i],

          1 / particles[i].mass,
        );

      for (
        let axis = 0;
        axis < 3;
        axis++
      ) {
        result[
          i * 6 + axis
        ] =
          velocity[axis];

        result[
          i * 6 + 3 + axis
        ] =
          acceleration[axis];
      }
    }

    result[lossIndex] =
      evaluation.dissipatedPower;

    return result;
  }

  const initialEnergy =
    kineticEnergy(state) +

    evaluateNetwork(state)
      .potentialEnergy;

  context.quantities = {
    kineticEnergy:
      "J",

    potentialEnergy:
      "J",

    mechanicalEnergy:
      "J",

    dissipatedEnergy:
      "J",

    totalEnergy:
      "J",

    dissipatedPower:
      "W",

    maximumDisplacement:
      "m",

    maximumSpeed:
      "m/s",
  };

  for (
    let i = 0;
    i <= context.steps;
    i++
  ) {
    const time =
      i * context.dt;

    const evaluation =
      evaluateNetwork(
        state,
      );

    const kinetic =
      kineticEnergy(
        state,
      );

    const potential =
      evaluation.potentialEnergy;

    const dissipated =
      state[lossIndex];

    const total =
      kinetic +
      potential +
      dissipated;

    const positions:
      SimulationPosition[] =
        particles.map(
          (particle, index) => ({
            id:
              particle.id,

            position:
              getPosition(
                state,

                index,
              ),

            velocity:
              getVelocity(
                state,

                index,
              ),

            spatialVertexId:
              particle.spatialVertexId,
          }),
        );

    const maximumDisplacement =
      Math.max(
        0,

        ...positions.map(
          (item, index) =>
            magnitude(
              subtract(
                item.position,

                particles[index]
                  .position,
              ),
            ),
        ),
      );

    const maximumSpeed =
      Math.max(
        0,

        ...positions.map(
          (item) =>
            magnitude(
              item.velocity,
            ),
        ),
      );

    trackConservation(
      context,

      "Network mechanical and dissipated energy",

      "J",

      total,

      initialEnergy,
    );

    recordSample(
      context,

      i,

      createSample(
        time,

        {
          kineticEnergy:
            kinetic,

          potentialEnergy:
            potential,

          mechanicalEnergy:
            kinetic + potential,

          dissipatedEnergy:
            dissipated,

          totalEnergy:
            total,

          dissipatedPower:
            evaluation.dissipatedPower,

          maximumDisplacement,

          maximumSpeed,
        },

        positions,
      ),
    );

    if (
      i === context.steps
    ) {
      break;
    }

    state =
      integrateRK4(
        state,

        time,

        context.dt,

        derivative,
      );
  }
}


/* ==========================================================
   CONSERVATION DIAGNOSTICS

   Residuals are normalized by a
   characteristic physical scale.

   Zero-scale experiments do not
   receive an artificial relative score.
========================================================== */

function finalizeConservation(
  context: ExecutionContext,
): SimulationConservation[] {
  const tolerance =
    context.experiment.settings.tolerance;

  return Array.from(
    context.trackers.values(),
  ).map(
    (tracker) => {
      const relative =
        tracker.scale > 0

          ? tracker.maximumAbsoluteResidual /
            tracker.scale

          : null;

      const withinTolerance =
        relative === null

          ? null

          : relative <= tolerance;

      if (
        withinTolerance === false
      ) {
        context.diagnostics.push(
          diagnostic(
            "warning",

            "CONSERVATION_RESIDUAL",

            `${tracker.quantity} exceeded the configured numerical tolerance.`,
          ),
        );
      }

      return {
        quantity:
          tracker.quantity,

        unit:
          tracker.unit,

        initialValue:
          tracker.initialValue,

        finalValue:
          tracker.finalValue,

        maximumAbsoluteResidual:
          tracker.maximumAbsoluteResidual,

        relativeResidual:
          relative,

        tolerance,

        withinTolerance,
      };
    },
  );
}


/* ==========================================================
   MAIN SIMULATION ENGINE
========================================================== */

export function runSimulation(
  experiment: SimulationExperiment,
): SimulationResult {
  validateExperiment(
    experiment,
  );

  const context =
    createExecutionContext(
      experiment,
    );

  context.diagnostics.push(
    diagnostic(
      "information",

      "REFERENCE_EXPERIMENT",

      "This experiment uses an explicitly defined reference model and unvalidated physical parameters.",
    ),
  );

  if (
    experiment.method ===
    "analytical"
  ) {
    context.diagnostics.push(
      diagnostic(
        "information",

        "ANALYTICAL_SAMPLING",

        "Time steps define an observation grid rather than numerical integration increments.",
      ),
    );
  }

  try {
    switch (experiment.model) {
      case "two-body-orbit":
        simulateOrbit(
          context,
        );

        break;

      case "damped-oscillator":
        simulateOscillator(
          context,
        );

        break;

      case "harmonic-wave":
        simulateWave(
          context,
        );

        break;

      case "thermal-diffusion":
        simulateDiffusion(
          context,

          true,
        );

        break;

      case "mass-diffusion":
        simulateDiffusion(
          context,

          false,
        );

        break;

      case "rc-circuit":
        simulateRC(
          context,
        );

        break;

      case "energy-balance":
        simulateEnergyBalance(
          context,
        );

        break;

      case "mass-spring-network":
        simulateMassSpringNetwork(
          context,
        );

        break;
    }
  } catch (error) {
    context.terminated = true;

    context.diagnostics.push(
      diagnostic(
        "error",

        "COMPUTATION_FAILURE",

        error instanceof Error

          ? error.message

          : "Simulation failed.",
      ),
    );
  }

  /*
   * On unexpected termination,
   * report only the last retained sample.
   */

  const lastSample =
    context.samples[
      context.samples.length - 1
    ];

  const conservation =
    finalizeConservation(
      context,
    );

  const status: SimulationStatus =
    context.samples.length === 0

      ? "rejected"

      : context.terminated

        ? "terminated"

        : "completed";

  const body: Omit<
    SimulationResult,
    "fingerprint"
  > = {
    schemaVersion: 1,

    engineVersion:
      SIMULATION_CONFIG.engineVersion,

    id: stableId(
      "genesis-simulation-result",

      experiment.fingerprint,
    ),

    experimentId:
      experiment.id,

    experimentFingerprint:
      experiment.fingerprint,

    spatialObjectId:
      experiment.spatialObjectId,

    spatialFingerprint:
      experiment.spatialFingerprint,

    model:
      experiment.model,

    method:
      experiment.method,

    status,

    sources:
      clone(experiment.sources),

    samples:
      context.samples,

    quantities:
      context.quantities,

    summary: {
      requestedDuration:
        experiment.settings.duration,

      simulatedDuration:
        lastSample?.time ?? 0,

      requestedTimeStep:
        experiment.settings.timeStep,

      actualTimeStep:
        context.dt,

      completedSteps:
        status === "completed"

          ? context.steps

          : Math.floor(
              (lastSample?.time ?? 0) /
              context.dt +
              1e-9,
            ),

      sampleCount:
        context.samples.length,
    },

    conservation,

    diagnostics:
      context.diagnostics,

    sourceCalibrated:
      false,

    experimentallyVerified:
      false,

    physicallyValidated:
      false,

    engineeringValidated:
      false,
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
   SIMULATION CONVERGENCE STUDY

   Compare a baseline calculation
   against a refined time step.

   Only final scalar quantities are
   compared in this initial implementation.
========================================================== */

export interface SimulationConvergenceMetric {
  quantity: string;

  unit: string;

  baseline: number;

  refined: number;

  absoluteDifference: number;

  relativeDifference: number | null;

  withinTolerance: boolean | null;
}

export interface SimulationConvergence {
  experimentId: string;

  baselineFingerprint: string;

  refinedFingerprint: string;

  baselineTimeStep: number;

  refinedTimeStep: number;

  comparable: boolean;

  metrics: SimulationConvergenceMetric[];

  diagnostics: SimulationDiagnostic[];
}

export function analyzeSimulationConvergence(
  experiment: SimulationExperiment,
): SimulationConvergence {
  validateExperiment(
    experiment,
  );

  assertCondition(
    experiment.method !==
      "analytical",

    "Time-step convergence analysis applies to numerical integration models.",
  );

  const refinedExperiment =
    reconfigureSimulationExperiment(
      experiment,

      {},

      {
        timeStep:
          experiment.settings.timeStep / 2,
      },
    );

  const baseline =
    runSimulation(
      experiment,
    );

  const refined =
    runSimulation(
      refinedExperiment,
    );

  const a =
    baseline.samples[
      baseline.samples.length - 1
    ];

  const b =
    refined.samples[
      refined.samples.length - 1
    ];

  const comparable =
    Boolean(a && b) &&

    baseline.status ===
      "completed" &&

    refined.status ===
      "completed" &&

    Math.abs(
      a.time -
      b.time,
    ) <=
      Math.max(
        1e-12,

        experiment.settings.duration *
          1e-12,
      );

  const metrics:
    SimulationConvergenceMetric[] = [];

  const diagnostics:
    SimulationDiagnostic[] = [];

  if (comparable) {
    for (
      const quantity
      of Object.keys(a.values)
    ) {
      if (
        !Object.prototype
          .hasOwnProperty.call(
            b.values,

            quantity,
          )
      ) {
        continue;
      }

      const baselineValue =
        a.values[quantity];

      const refinedValue =
        b.values[quantity];

      const difference =
        Math.abs(
          baselineValue -
          refinedValue,
        );

      const scale =
        Math.max(
          Math.abs(
            baselineValue,
          ),

          Math.abs(
            refinedValue,
          ),
        );

      const relative =
        scale > 0

          ? difference / scale

          : null;

      metrics.push({
        quantity,

        unit:
          baseline.quantities[
            quantity
          ] || "1",

        baseline:
          baselineValue,

        refined:
          refinedValue,

        absoluteDifference:
          difference,

        relativeDifference:
          relative,

        withinTolerance:
          relative === null

            ? null

            : relative <=
              experiment.settings.tolerance,
      });
    }
  } else {
    diagnostics.push(
      diagnostic(
        "warning",

        "NONCOMPARABLE_RESULTS",

        "Both experiments must complete at the same physical time before final-state comparison.",
      ),
    );
  }

  diagnostics.push(
    diagnostic(
      "information",

      "CONVERGENCE_LIMITATION",

      "Agreement between two time steps is a numerical consistency indicator, not proof of convergence or physical validity.",
    ),
  );

  return {
    experimentId:
      experiment.id,

    baselineFingerprint:
      baseline.fingerprint,

    refinedFingerprint:
      refined.fingerprint,

    baselineTimeStep:
      baseline.summary.actualTimeStep,

    refinedTimeStep:
      refined.summary.actualTimeStep,

    comparable,

    metrics,

    diagnostics,
  };
}


/* ==========================================================
   SIMULATION TRAJECTORY

   Physical coordinates remain in SI.

   Normalization is performed only
   for presentation purposes.
========================================================== */

export interface SimulationTrajectoryPoint {
  time: number;

  position: Vector3;

  velocity: Vector3;
}

export function getSimulationTrajectory(
  result: SimulationResult,

  particleId: string,
): SimulationTrajectoryPoint[] {
  const trajectory:
    SimulationTrajectoryPoint[] = [];

  for (
    const sample
    of result.samples
  ) {
    const particle =
      sample.positions.find(
        (item) =>
          item.id === particleId,
      );

    if (!particle) {
      continue;
    }

    trajectory.push({
      time:
        sample.time,

      position:
        [...particle.position] as Vector3,

      velocity:
        [...particle.velocity] as Vector3,
    });
  }

  return trajectory;
}

export interface SimulationDisplayTrajectory {
  particleId: string;

  physicalUnit: "m";

  displayUnit: "normalized";

  metersPerDisplayUnit: number;

  physicalCenter: Vector3;

  points: {
    time: number;

    position: Vector3;
  }[];
}

export function createSimulationDisplayTrajectory(
  result: SimulationResult,

  particleId: string,

  displayRadius = 2,
): SimulationDisplayTrajectory {
  assertCondition(
    positive(displayRadius),

    "Invalid display radius.",
  );

  const trajectory =
    getSimulationTrajectory(
      result,

      particleId,
    );

  assertCondition(
    trajectory.length > 0,

    "No trajectory is available.",
  );

  const minimum: Vector3 = [
    Infinity,

    Infinity,

    Infinity,
  ];

  const maximum: Vector3 = [
    -Infinity,

    -Infinity,

    -Infinity,
  ];

  for (
    const item
    of trajectory
  ) {
    for (
      let axis = 0;
      axis < 3;
      axis++
    ) {
      minimum[axis] =
        Math.min(
          minimum[axis],

          item.position[axis],
        );

      maximum[axis] =
        Math.max(
          maximum[axis],

          item.position[axis],
        );
    }
  }

  const center =
    multiply(
      add(
        minimum,

        maximum,
      ),

      0.5,
    );

  const radius =
    Math.max(
      0,

      ...trajectory.map(
        (item) =>
          magnitude(
            subtract(
              item.position,

              center,
            ),
          ),
      ),
    );

  const metersPerDisplayUnit =
    radius > 0

      ? radius / displayRadius

      : 1;

  assertCondition(
    positive(
      metersPerDisplayUnit,
    ),

    "Invalid trajectory normalization.",
  );

  return {
    particleId,

    physicalUnit:
      "m",

    displayUnit:
      "normalized",

    metersPerDisplayUnit,

    physicalCenter:
      center,

    points:
      trajectory.map(
        (item) => ({
          time:
            item.time,

          position:
            multiply(
              subtract(
                item.position,

                center,
              ),

              1 /
              metersPerDisplayUnit,
            ),
        }),
      ),
  };
}


/* ==========================================================
   TIME SERIES
========================================================== */

export interface SimulationTimeSeriesPoint {
  time: number;

  value: number;
}

export function getSimulationTimeSeries(
  result: SimulationResult,

  quantity: string,
): SimulationTimeSeriesPoint[] {
  return result.samples
    .filter(
      (sample) =>
        Object.prototype
          .hasOwnProperty.call(
            sample.values,

            quantity,
          ),
    )
    .map(
      (sample) => ({
        time:
          sample.time,

        value:
          sample.values[quantity],
      }),
    );
}


/* ==========================================================
   SAMPLE ACCESS
========================================================== */

export function getSimulationSampleAtTime(
  result: SimulationResult,

  time: number,
): SimulationSample | undefined {
  assertCondition(
    finite(time),

    "Invalid requested simulation time.",
  );

  if (
    result.samples.length === 0
  ) {
    return undefined;
  }

  let nearest =
    result.samples[0];

  for (
    const sample
    of result.samples
  ) {
    if (
      Math.abs(
        sample.time - time,
      ) <

      Math.abs(
        nearest.time - time,
      )
    ) {
      nearest = sample;
    }
  }

  return clone(nearest);
}


/* ==========================================================
   RESULT INTEGRITY

   Verify identity, provenance,
   temporal ordering and finite values.

   Not scientific validation.
========================================================== */

export interface SimulationIntegrity {
  valid: boolean;

  errors: string[];
}

export function validateSimulationIntegrity(
  experiment: SimulationExperiment,

  result: SimulationResult,
): SimulationIntegrity {
  const errors: string[] = [];

  try {
    validateExperiment(
      experiment,
    );
  } catch (error) {
    errors.push(
      error instanceof Error

        ? error.message

        : "Invalid experiment.",
    );
  }

  if (
    result.schemaVersion !== 1 ||

    result.engineVersion !==
      SIMULATION_CONFIG.engineVersion
  ) {
    errors.push(
      "Unsupported simulation result version.",
    );
  }

  if (
    result.experimentId !==
      experiment.id ||

    result.experimentFingerprint !==
      experiment.fingerprint ||

    result.spatialObjectId !==
      experiment.spatialObjectId ||

    result.spatialFingerprint !==
      experiment.spatialFingerprint ||

    result.model !==
      experiment.model ||

    result.method !==
      experiment.method
  ) {
    errors.push(
      "Experiment and result identity mismatch.",
    );
  }

  if (
    JSON.stringify(
      result.sources,
    ) !==

    JSON.stringify(
      experiment.sources,
    )
  ) {
    errors.push(
      "Simulation provenance mismatch.",
    );
  }

  if (
    result.samples.length >
      experiment.settings.maximumSamples ||

    result.summary.sampleCount !==
      result.samples.length
  ) {
    errors.push(
      "Invalid simulation sample count.",
    );
  }

  if (
    result.sourceCalibrated !== false ||

    result.experimentallyVerified !== false ||

    result.physicallyValidated !== false ||

    result.engineeringValidated !== false
  ) {
    errors.push(
      "Unsupported validation claim.",
    );
  }

  let previousTime =
    -Infinity;

  for (
    const sample
    of result.samples
  ) {
    try {
      validateSample(
        sample,
      );
    } catch {
      errors.push(
        "Invalid simulation sample.",
      );
    }

    if (
      sample.time <= previousTime ||

      sample.time < 0 ||

      sample.time >
        experiment.settings.duration +
        Math.max(
          1e-12,

          experiment.settings.duration *
            1e-12,
        )
    ) {
      errors.push(
        "Invalid simulation time sequence.",
      );
    }

    previousTime =
      sample.time;
  }

  const lastSample =
    result.samples[
      result.samples.length - 1
    ];

  if (
    result.summary.simulatedDuration !==
      (lastSample?.time ?? 0)
  ) {
    errors.push(
      "Simulation duration mismatch.",
    );
  }

  if (
    result.status === "completed" &&

    (
      !lastSample ||

      Math.abs(
        lastSample.time -
        experiment.settings.duration,
      ) >
        Math.max(
          1e-12,

          experiment.settings.duration *
            1e-12,
        )
    )
  ) {
    errors.push(
      "Incomplete result marked as completed.",
    );
  }

  if (
    result.status === "rejected" &&

    result.samples.length > 0
  ) {
    errors.push(
      "Rejected result contains accepted samples.",
    );
  }

  for (
    const item
    of result.conservation
  ) {
    if (
      !finite(item.initialValue) ||

      !finite(item.finalValue) ||

      !nonnegative(
        item.maximumAbsoluteResidual,
      ) ||

      (
        item.relativeResidual !== null &&

        !nonnegative(
          item.relativeResidual,
        )
      )
    ) {
      errors.push(
        "Invalid conservation diagnostic.",
      );
    }
  }

  const {
    fingerprint,

    ...body
  } = result;

  if (
    fingerprint !==
      evidenceHash(
        JSON.stringify(body),
      )
  ) {
    errors.push(
      "Simulation result fingerprint mismatch.",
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
   SPATIAL REVISION VERIFICATION
========================================================== */

export function verifySimulationSpatialRevision(
  object: SpatialObject,

  experiment: SimulationExperiment,
): boolean {
  const integrity =
    validateSpatialIntegrity(
      object,
    );

  return (
    integrity.valid &&

    object.id ===
      experiment.spatialObjectId &&

    object.fingerprint ===
      experiment.spatialFingerprint &&

    JSON.stringify(
      object.sources,
    ) ===

    JSON.stringify(
      experiment.sources,
    )
  );
}


/* ==========================================================
   SIMULATION COLLECTION

   Generate experiment definitions
   from the current Signal revision.

   Numerical execution is performed
   on demand rather than automatically
   executing every available model.
========================================================== */

export interface SimulationCollection {
  schemaVersion: 1;

  engineVersion: string;

  fingerprint: string;

  signalFingerprint: string;

  signalUpdatedAt: string | null;

  spatialFingerprint: string;

  experiments: SimulationExperiment[];

  availability: SimulationAvailability[];

  statistics: {
    spatialObjects: number;

    simulationCandidates: number;

    experiments: number;

    supportedModels: number;

    rejectedExperiments: number;
  };

  warnings: string[];

  error: string | null;
}

export function createSimulationCollection(
  spatial: SpatialCollection,
): SimulationCollection {
  const experiments:
    SimulationExperiment[] = [];

  const availability:
    SimulationAvailability[] = [];

  const warnings: string[] = [];

  let rejectedExperiments = 0;

  for (
    const object
    of spatial.objects
  ) {
    const inspection =
      inspectSimulationAvailability(
        object,
      );

    availability.push(
      inspection,
    );

    for (
      const model
      of inspection.availableModels
    ) {
      if (
        experiments.length >=
        SIMULATION_CONFIG.maximumExperiments
      ) {
        rejectedExperiments++;

        continue;
      }

      try {
        experiments.push(
          createSimulationExperiment(
            object,

            model,
          ),
        );
      } catch (error) {
        rejectedExperiments++;

        warnings.push(
          `${object.id} / ${model}: ${
            error instanceof Error

              ? error.message

              : "Experiment creation failed."
          }`,
        );
      }
    }
  }

  const fingerprint =
    evidenceHash(
      JSON.stringify({
        engineVersion:
          SIMULATION_CONFIG.engineVersion,

        signalFingerprint:
          spatial.signalFingerprint,

        spatialFingerprint:
          spatial.fingerprint,

        experiments:
          experiments.map(
            (experiment) => [
              experiment.id,

              experiment.fingerprint,
            ],
          ),
      }),
    );

  return {
    schemaVersion: 1,

    engineVersion:
      SIMULATION_CONFIG.engineVersion,

    fingerprint,

    signalFingerprint:
      spatial.signalFingerprint,

    signalUpdatedAt:
      spatial.signalUpdatedAt,

    spatialFingerprint:
      spatial.fingerprint,

    experiments,

    availability,

    statistics: {
      spatialObjects:
        spatial.objects.length,

      simulationCandidates:
        availability.filter(
          (item) =>
            item.executableReferenceExperiment,
        ).length,

      experiments:
        experiments.length,

      supportedModels:
        unique(
          experiments.map(
            (experiment) =>
              experiment.model,
          ),
        ).length,

      rejectedExperiments,
    },

    warnings:
      unique(warnings),

    error:
      spatial.error,
  };
}


/* ==========================================================
   SERVER-SIDE LOADER

   Preserve the common Signal revision
   across Discovery, Invention,
   Construction and Simulation.
========================================================== */

export async function loadGenesisSimulations():
  Promise<SimulationCollection> {
  const spatial =
    await loadGenesisSpatialObjects();

  return createSimulationCollection(
    spatial,
  );
}


/* ==========================================================
   COLLECTION ACCESS
========================================================== */

export function getSimulationExperimentById(
  collection: SimulationCollection,

  id: string,
): SimulationExperiment | undefined {
  return collection.experiments.find(
    (experiment) =>
      experiment.id === id,
  );
}

export function getSimulationExperimentsByObject(
  collection: SimulationCollection,

  objectId: string,
): SimulationExperiment[] {
  return collection.experiments.filter(
    (experiment) =>
      experiment.spatialObjectId ===
      objectId,
  );
}

export function getSimulationExperimentsByModel(
  collection: SimulationCollection,

  model: SimulationModel,
): SimulationExperiment[] {
  return collection.experiments.filter(
    (experiment) =>
      experiment.model === model,
  );
}

export function getSimulationExperimentsBySignal(
  collection: SimulationCollection,

  signalId: string,
): SimulationExperiment[] {
  return collection.experiments.filter(
    (experiment) =>
      experiment.sources.some(
        (source) =>
          source.signalIds.includes(
            signalId,
          ),
      ),
  );
}


/* ==========================================================
   SIMULATION SEARCH
========================================================== */

export function searchSimulationExperiments(
  collection: SimulationCollection,

  query: string,
): SimulationExperiment[] {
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
    return collection.experiments;
  }

  return collection.experiments.filter(
    (experiment) => {
      const content = [
        experiment.title,

        experiment.model,

        experiment.method,

        ...experiment.equations,

        ...experiment.sources.map(
          (source) =>
            source.title,
        ),

        ...experiment.parameters.map(
          (parameter) =>
            parameter.name,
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
   PORTABLE SIMULATION SNAPSHOT

   Founder-controlled selection.

   No automatic filesystem writes.
   No database.
   No external storage requirement.
========================================================== */

export interface SimulationSnapshot {
  format:
    "archenova.genesis.simulation";

  schemaVersion: 1;

  engineVersion: string;

  exportedAt: string;

  fingerprint: string;

  experiment: SimulationExperiment;

  result: SimulationResult;
}

export function createSimulationSnapshot(
  experiment: SimulationExperiment,

  result: SimulationResult,
): SimulationSnapshot {
  const integrity =
    validateSimulationIntegrity(
      experiment,

      result,
    );

  assertCondition(
    integrity.valid,

    `Invalid simulation snapshot: ${
      integrity.errors.join("; ")
    }`,
  );

  const portableExperiment =
    clone(experiment);

  const portableResult =
    clone(result);

  return {
    format:
      "archenova.genesis.simulation",

    schemaVersion: 1,

    engineVersion:
      SIMULATION_CONFIG.engineVersion,

    exportedAt:
      new Date().toISOString(),

    fingerprint:
      evidenceHash(
        JSON.stringify({
          experiment:
            portableExperiment,

          result:
            portableResult,
        }),
      ),

    experiment:
      portableExperiment,

    result:
      portableResult,
  };
}

export function serializeSimulation(
  experiment: SimulationExperiment,

  result: SimulationResult,
): string {
  return JSON.stringify(
    createSimulationSnapshot(
      experiment,

      result,
    ),

    null,

    2,
  );
}


/* ==========================================================
   END OF STAGE 04

   Scientific knowledge
     ↓
   Explicit physical structure
     ↓
   Reproducible computational experiment
     ↓
   Observable state evolution
     ↓
   Numerical diagnostics
     ↓
   Correctable scientific synthesis

   Reality retains veto.
========================================================== */