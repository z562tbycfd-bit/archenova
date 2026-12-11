"use server";

import {
  requireServerAuthorization,
} from "../../../lib/auth/authorization";

import {
  loadGenesisSpatialObjects,
  validateSpatialIntegrity,
  type SpatialObject,
} from "../../../lib/genesis/spatial";

import {
  SIMULATION_CONFIG,
  inspectSimulationAvailability,
  createSimulationExperiment,
  createReferenceSimulationNetwork,
  validateExperiment,
  runSimulation,
  analyzeSimulationConvergence,
  validateSimulationIntegrity,
  verifySimulationSpatialRevision,
  createSimulationSnapshot,
  type SimulationModel,
  type SimulationSettings,
  type SimulationNetwork,
  type SimulationAvailability,
  type SimulationExperiment,
  type SimulationExperimentOptions,
  type SimulationResult,
  type SimulationConvergence,
  type SimulationIntegrity,
  type SimulationSnapshot,
} from "../../../lib/genesis/simulation";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 07.4-A
   SCIENTIFIC SIMULATION EXECUTION INTERFACE

   Spatial Construction
     ↓
   Authorized Experiment Definition
     ↓
   Explicit Physical Conditions
     ↓
   Scientific Computation
     ↓
   Observable State Evolution
     ↓
   Numerical Evaluation
     ↓
   Portable Scientific State

   No automatic persistence.
   No external storage requirement.
   No external AI dependency.

   Reality retains veto.
========================================================== */

/* ==========================================================
   EXECUTION POLICY

   Additional request-level safeguards.

   These limits do not replace the
   numerical safeguards of the engine.
========================================================== */

const EXECUTION_POLICY = {
  maximumIdentifierLength: 256,

  maximumFingerprintLength: 128,

  maximumParameterCount: 32,

  maximumParameterNameLength: 64,

  maximumNetworkIdentifierLength: 128,

  maximumRequestCharacters: 262144,

  maximumResponseCharacters: 24000000,

  maximumConvergenceSteps: 10000,

  maximumEstimatedWork: 2000000,
} as const;

/* ==========================================================
   SUPPORTED MODELS
========================================================== */

const SUPPORTED_MODELS:
  readonly SimulationModel[] = [
    "two-body-orbit",

    "damped-oscillator",

    "harmonic-wave",

    "thermal-diffusion",

    "mass-diffusion",

    "rc-circuit",

    "energy-balance",

    "mass-spring-network",
  ];

/* ==========================================================
   ACTION CONTRACTS
========================================================== */

export type SimulationActionErrorCode =
  | "AUTHORIZATION_REQUIRED"
  | "INVALID_REQUEST"
  | "SOURCE_UNAVAILABLE"
  | "SPATIAL_OBJECT_NOT_FOUND"
  | "SPATIAL_REVISION_MISMATCH"
  | "SPATIAL_INTEGRITY_FAILURE"
  | "MODEL_UNAVAILABLE"
  | "EXPERIMENT_REJECTED"
  | "EXECUTION_LIMIT_EXCEEDED"
  | "RESULT_INTEGRITY_FAILURE"
  | "CONVERGENCE_UNAVAILABLE"
  | "EXPORT_REJECTED"
  | "INTERNAL_ERROR";

export interface SimulationActionFailure {
  success: false;

  error: {
    code: SimulationActionErrorCode;

    message: string;
  };
}

export type SimulationActionResponse<T> =
  | {
      success: true;

      data: T;
    }
  | SimulationActionFailure;

/* ==========================================================
   SPATIAL SELECTION
========================================================== */

export interface SimulationSpatialSelection {
  spatialObjectId: string;

  spatialFingerprint: string;
}

/* ==========================================================
   EXPERIMENT REQUEST
========================================================== */

export interface GenesisSimulationRequest
  extends SimulationSpatialSelection {
  model: SimulationModel;

  parameters?: Record<string, number>;

  settings?: Partial<SimulationSettings>;

  network?: SimulationNetwork;
}

/* ==========================================================
   EXECUTION REQUEST
========================================================== */

export interface GenesisSimulationExecutionRequest
  extends GenesisSimulationRequest {
  analyzeConvergence?: boolean;
}

/* ==========================================================
   SOURCE REVISION
========================================================== */

export interface SimulationSourceRevision {
  signalFingerprint: string;

  signalUpdatedAt: string | null;

  spatialCollectionFingerprint: string;

  spatialObjectId: string;

  spatialFingerprint: string;
}

/* ==========================================================
   MODEL INSPECTION RESPONSE
========================================================== */

export interface GenesisSimulationInspection {
  revision: SimulationSourceRevision;

  spatialTitle: string;

  availability: SimulationAvailability;

  experiments: SimulationExperiment[];

  warnings: string[];
}

/* ==========================================================
   EXPERIMENT PREPARATION RESPONSE
========================================================== */

export interface GenesisPreparedExperiment {
  revision: SimulationSourceRevision;

  experiment: SimulationExperiment;

  availability: SimulationAvailability;
}

/* ==========================================================
   EXECUTION RESPONSE
========================================================== */

export interface GenesisSimulationExecution {
  revision: SimulationSourceRevision;

  experiment: SimulationExperiment;

  result: SimulationResult;

  integrity: SimulationIntegrity;

  convergence: SimulationConvergence | null;

  convergenceError: string | null;

  execution: {
    executedAt: string;

    elapsedMilliseconds: number;

    estimatedWork: number;

    convergenceRequested: boolean;

    automaticPersistence: false;
  };
}

/* ==========================================================
   EXPORT RESPONSE
========================================================== */

export interface GenesisSimulationExport {
  filename: string;

  mediaType: "application/json";

  snapshot: SimulationSnapshot;

  serialized: string;

  automaticPersistence: false;
}

/* ==========================================================
   INTERNAL ERROR
========================================================== */

class SimulationActionError extends Error {
  readonly code: SimulationActionErrorCode;

  constructor(
    code: SimulationActionErrorCode,

    message: string,
  ) {
    super(message);

    this.name = "SimulationActionError";

    this.code = code;
  }
}

function reject(
  code: SimulationActionErrorCode,

  message: string,
): never {
  throw new SimulationActionError(
    code,

    message,
  );
}

/* ==========================================================
   RESPONSE UTILITIES
========================================================== */

function success<T>(
  data: T,
): SimulationActionResponse<T> {
  return {
    success: true,

    data,
  };
}

function failure(
  error: unknown,
): SimulationActionFailure {
  if (
    error instanceof SimulationActionError
  ) {
    return {
      success: false,

      error: {
        code: error.code,

        message: error.message,
      },
    };
  }

  return {
    success: false,

    error: {
      code: "INTERNAL_ERROR",

      message:
        "The scientific simulation request could not be completed.",
    },
  };
}

function engineMessage(
  error: unknown,

  fallback: string,
): string {
  return error instanceof Error

    ? error.message.slice(0, 1000)

    : fallback;
}

/* ==========================================================
   AUTHORIZATION

   Every public server action performs
   its own authorization check.
========================================================== */

async function authorize(): Promise<void> {
  try {
    await requireServerAuthorization();
  } catch {
    reject(
      "AUTHORIZATION_REQUIRED",

      "An authorized ArcheNova session is required.",
    );
  }
}

/* ==========================================================
   INPUT VALIDATION
========================================================== */

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  if (
    value === null ||

    typeof value !== "object" ||

    Array.isArray(value)
  ) {
    return false;
  }

  const prototype =
    Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||

    prototype === null
  );
}

function requireRecord(
  value: unknown,

  label: string,
): Record<string, unknown> {
  if (!isRecord(value)) {
    reject(
      "INVALID_REQUEST",

      `Invalid ${label}.`,
    );
  }

  return value;
}

function requireAllowedKeys(
  record: Record<string, unknown>,

  allowed: readonly string[],

  label: string,
): void {
  for (
    const key
    of Object.keys(record)
  ) {
    if (!allowed.includes(key)) {
      reject(
        "INVALID_REQUEST",

        `Unsupported field in ${label}: ${key.slice(0, 100)}`,
      );
    }
  }
}

function requireString(
  value: unknown,

  label: string,

  maximumLength: number,
): string {
  if (
    typeof value !== "string" ||

    value.length === 0 ||

    value.length > maximumLength ||

    value.trim() !== value ||

    value.trim().length === 0
  ) {
    reject(
      "INVALID_REQUEST",

      `Invalid ${label}.`,
    );
  }

  return value;
}

function requireNumber(
  value: unknown,

  label: string,
): number {
  if (
    typeof value !== "number" ||

    !Number.isFinite(value) ||

    Math.abs(value) >
      SIMULATION_CONFIG.maximumMagnitude
  ) {
    reject(
      "INVALID_REQUEST",

      `Invalid numerical value: ${label}.`,
    );
  }

  return Object.is(value, -0)

    ? 0

    : value;
}

function requireBoolean(
  value: unknown,

  label: string,
): boolean {
  if (typeof value !== "boolean") {
    reject(
      "INVALID_REQUEST",

      `Invalid boolean value: ${label}.`,
    );
  }

  return value;
}

function requireVector(
  value: unknown,

  label: string,
): [number, number, number] {
  if (
    !Array.isArray(value) ||

    value.length !== 3
  ) {
    reject(
      "INVALID_REQUEST",

      `Invalid physical vector: ${label}.`,
    );
  }

  return [
    requireNumber(
      value[0],

      `${label}.x`,
    ),

    requireNumber(
      value[1],

      `${label}.y`,
    ),

    requireNumber(
      value[2],

      `${label}.z`,
    ),
  ];
}

function requireRequestSize(
  value: unknown,
): void {
  let serialized: string | undefined;

  try {
    serialized = JSON.stringify(value);
  } catch {
    reject(
      "INVALID_REQUEST",

      "The request is not serializable.",
    );
  }

  if (
    typeof serialized !== "string" ||

    serialized.length >
      EXECUTION_POLICY.maximumRequestCharacters
  ) {
    reject(
      "INVALID_REQUEST",

      "The simulation request exceeds the permitted size.",
    );
  }
}

function requireResponseSize(
  value: unknown,
): void {
  const serialized =
    JSON.stringify(value);

  if (
    typeof serialized !== "string" ||

    serialized.length >
      EXECUTION_POLICY.maximumResponseCharacters
  ) {
    reject(
      "EXECUTION_LIMIT_EXCEEDED",

      "The scientific output exceeds the permitted response size.",
    );
  }
}

/* ==========================================================
   SPATIAL SELECTION VALIDATION
========================================================== */

function parseSpatialSelection(
  value: unknown,
): SimulationSpatialSelection {
  const record =
    requireRecord(
      value,

      "spatial selection",
    );

  return {
    spatialObjectId:
      requireString(
        record.spatialObjectId,

        "spatial object identifier",

        EXECUTION_POLICY.maximumIdentifierLength,
      ),

    spatialFingerprint:
      requireString(
        record.spatialFingerprint,

        "spatial fingerprint",

        EXECUTION_POLICY.maximumFingerprintLength,
      ),
  };
}

/* ==========================================================
   MODEL VALIDATION
========================================================== */

function parseModel(
  value: unknown,
): SimulationModel {
  if (
    typeof value !== "string" ||

    !SUPPORTED_MODELS.includes(
      value as SimulationModel,
    )
  ) {
    reject(
      "INVALID_REQUEST",

      "Unsupported scientific simulation model.",
    );
  }

  return value as SimulationModel;
}

/* ==========================================================
   PHYSICAL PARAMETER VALIDATION
========================================================== */

function parseParameters(
  value: unknown,
): Record<string, number> | undefined {
  if (value === undefined) {
    return undefined;
  }

  const record =
    requireRecord(
      value,

      "physical parameters",
    );

  const entries =
    Object.entries(record);

  if (
    entries.length >
      EXECUTION_POLICY.maximumParameterCount
  ) {
    reject(
      "INVALID_REQUEST",

      "Too many physical parameters.",
    );
  }

  const parameters:
    Record<string, number> =
      Object.create(null);

  for (
    const [symbol, parameterValue]
    of entries
  ) {
    if (
      symbol.length === 0 ||

      symbol.length >
        EXECUTION_POLICY.maximumParameterNameLength ||

      !/^[A-Za-z][A-Za-z0-9_]*$/.test(symbol)
    ) {
      reject(
        "INVALID_REQUEST",

        "Invalid physical parameter symbol.",
      );
    }

    parameters[symbol] =
      requireNumber(
        parameterValue,

        symbol,
      );
  }

  return parameters;
}

/* ==========================================================
   NUMERICAL SETTINGS VALIDATION
========================================================== */

function parseSettings(
  value: unknown,
): Partial<SimulationSettings> | undefined {
  if (value === undefined) {
    return undefined;
  }

  const record =
    requireRecord(
      value,

      "numerical settings",
    );

  requireAllowedKeys(
    record,

    [
      "duration",

      "timeStep",

      "maximumSamples",

      "tolerance",
    ],

    "numerical settings",
  );

  const settings:
    Partial<SimulationSettings> = {};

  if (record.duration !== undefined) {
    settings.duration =
      requireNumber(
        record.duration,

        "duration",
      );
  }

  if (record.timeStep !== undefined) {
    settings.timeStep =
      requireNumber(
        record.timeStep,

        "timeStep",
      );
  }

  if (record.maximumSamples !== undefined) {
    settings.maximumSamples =
      requireNumber(
        record.maximumSamples,

        "maximumSamples",
      );
  }

  if (record.tolerance !== undefined) {
    settings.tolerance =
      requireNumber(
        record.tolerance,

        "tolerance",
      );
  }

  return settings;
}

/* ==========================================================
   EXPLICIT PHYSICAL NETWORK

   Physical positions are expressed
   in meters, not normalized geometry.

   Masses, stiffness and damping must
   be explicitly defined.
========================================================== */

function parseNetwork(
  value: unknown,
): SimulationNetwork | undefined {
  if (value === undefined) {
    return undefined;
  }

  const record =
    requireRecord(
      value,

      "physical network",
    );

  requireAllowedKeys(
    record,

    [
      "particles",

      "springs",
    ],

    "physical network",
  );

  if (
    !Array.isArray(record.particles) ||

    !Array.isArray(record.springs)
  ) {
    reject(
      "INVALID_REQUEST",

      "The physical network requires particle and spring arrays.",
    );
  }

  if (
    record.particles.length < 2 ||

    record.particles.length >
      SIMULATION_CONFIG.maximumParticles ||

    record.springs.length < 1 ||

    record.springs.length >
      SIMULATION_CONFIG.maximumSprings
  ) {
    reject(
      "INVALID_REQUEST",

      "Physical network size is outside the supported range.",
    );
  }

  const particles =
    record.particles.map(
      (item, index) => {
        const particle =
          requireRecord(
            item,

            `particle ${index + 1}`,
          );

        requireAllowedKeys(
          particle,

          [
            "id",

            "mass",

            "position",

            "velocity",

            "fixed",

            "spatialVertexId",
          ],

          "particle",
        );

        return {
          id:
            requireString(
              particle.id,

              "particle identifier",

              EXECUTION_POLICY.maximumNetworkIdentifierLength,
            ),

          mass:
            requireNumber(
              particle.mass,

              "particle mass",
            ),

          position:
            requireVector(
              particle.position,

              "particle position",
            ),

          velocity:
            requireVector(
              particle.velocity,

              "particle velocity",
            ),

          fixed:
            requireBoolean(
              particle.fixed,

              "fixed particle",
            ),

          spatialVertexId:
            particle.spatialVertexId === null

              ? null

              : requireString(
                  particle.spatialVertexId,

                  "spatial vertex identifier",

                  EXECUTION_POLICY.maximumIdentifierLength,
                ),
        };
      },
    );

  const springs =
    record.springs.map(
      (item, index) => {
        const spring =
          requireRecord(
            item,

            `spring ${index + 1}`,
          );

        requireAllowedKeys(
          spring,

          [
            "id",

            "sourceId",

            "targetId",

            "stiffness",

            "restLength",

            "damping",
          ],

          "spring",
        );

        return {
          id:
            requireString(
              spring.id,

              "spring identifier",

              EXECUTION_POLICY.maximumNetworkIdentifierLength,
            ),

          sourceId:
            requireString(
              spring.sourceId,

              "spring source identifier",

              EXECUTION_POLICY.maximumNetworkIdentifierLength,
            ),

          targetId:
            requireString(
              spring.targetId,

              "spring target identifier",

              EXECUTION_POLICY.maximumNetworkIdentifierLength,
            ),

          stiffness:
            requireNumber(
              spring.stiffness,

              "spring stiffness",
            ),

          restLength:
            requireNumber(
              spring.restLength,

              "spring rest length",
            ),

          damping:
            requireNumber(
              spring.damping,

              "spring damping",
            ),
        };
      },
    );

  return {
    particles,

    springs,
  };
}

/* ==========================================================
   COMPLETE REQUEST VALIDATION
========================================================== */

function parseSimulationRequest(
  value: unknown,
): GenesisSimulationExecutionRequest {
  requireRequestSize(value);

  const record =
    requireRecord(
      value,

      "simulation request",
    );

  requireAllowedKeys(
    record,

    [
      "spatialObjectId",

      "spatialFingerprint",

      "model",

      "parameters",

      "settings",

      "network",

      "analyzeConvergence",
    ],

    "simulation request",
  );

  const selection =
    parseSpatialSelection(record);

  const model =
    parseModel(record.model);

  const network =
    parseNetwork(record.network);

  if (
    network !== undefined &&

    model !== "mass-spring-network"
  ) {
    reject(
      "INVALID_REQUEST",

      "An explicit physical network is supported only by the mass-spring model.",
    );
  }

  return {
    ...selection,

    model,

    parameters:
      parseParameters(record.parameters),

    settings:
      parseSettings(record.settings),

    network,

    analyzeConvergence:
      record.analyzeConvergence === undefined

        ? false

        : requireBoolean(
            record.analyzeConvergence,

            "convergence analysis",
          ),
  };
}

/* ==========================================================
   AUTHORITATIVE SPATIAL RESOLUTION

   Resolve the scientific object
   from the current server collection.

   Client-provided geometry is never
   accepted as authoritative.
========================================================== */

interface ResolvedSpatialObject {
  object: SpatialObject;

  revision: SimulationSourceRevision;

  availability: SimulationAvailability;
}

async function resolveSpatialObject(
  selection: SimulationSpatialSelection,
): Promise<ResolvedSpatialObject> {
  let collection:
    Awaited<
      ReturnType<
        typeof loadGenesisSpatialObjects
      >
    >;

  try {
    collection =
      await loadGenesisSpatialObjects();
  } catch {
    reject(
      "SOURCE_UNAVAILABLE",

      "The current scientific structure collection could not be loaded.",
    );
  }

  if (collection.error) {
    reject(
      "SOURCE_UNAVAILABLE",

      "The current Signal-derived spatial collection is unavailable.",
    );
  }

  const object =
    collection.objects.find(
      (item) =>
        item.id ===
          selection.spatialObjectId,
    );

  if (!object) {
    reject(
      "SPATIAL_OBJECT_NOT_FOUND",

      "The selected scientific structure is not available in the current collection.",
    );
  }

  if (
    object.fingerprint !==
      selection.spatialFingerprint
  ) {
    reject(
      "SPATIAL_REVISION_MISMATCH",

      "The scientific structure revision has changed. Reload the structure before starting a new experiment.",
    );
  }

  const integrity =
    validateSpatialIntegrity(object);

  if (!integrity.valid) {
    reject(
      "SPATIAL_INTEGRITY_FAILURE",

      integrity.errors
        .join("; ")
        .slice(0, 1000),
    );
  }

  const availability =
    inspectSimulationAvailability(object);

  return {
    object,

    revision: {
      signalFingerprint:
        collection.signalFingerprint,

      signalUpdatedAt:
        collection.signalUpdatedAt,

      spatialCollectionFingerprint:
        collection.fingerprint,

      spatialObjectId:
        object.id,

      spatialFingerprint:
        object.fingerprint,
    },

    availability,
  };
}

/* ==========================================================
   EXPERIMENT CONSTRUCTION
========================================================== */

function prepareExperiment(
  resolved: ResolvedSpatialObject,

  request: GenesisSimulationRequest,
): SimulationExperiment {
  if (
    !resolved.availability
      .availableModels
      .includes(request.model)
  ) {
    reject(
      "MODEL_UNAVAILABLE",

      resolved.availability.blockers.length > 0

        ? resolved.availability.blockers
            .join("; ")
            .slice(0, 1000)

        : "The selected model is not supported by this scientific structure.",
    );
  }

  const options:
    SimulationExperimentOptions = {};

  if (request.parameters !== undefined) {
    options.parameters =
      request.parameters;
  }

  if (request.settings !== undefined) {
    options.settings =
      request.settings;
  }

  if (request.network !== undefined) {
    options.network =
      request.network;
  }

  let experiment:
    SimulationExperiment;

  try {
    experiment =
      createSimulationExperiment(
        resolved.object,

        request.model,

        options,
      );

    validateExperiment(experiment);
  } catch (error) {
    reject(
      "EXPERIMENT_REJECTED",

      engineMessage(
        error,

        "The physical experiment definition is invalid.",
      ),
    );
  }

  if (
    !verifySimulationSpatialRevision(
      resolved.object,

      experiment,
    )
  ) {
    reject(
      "SPATIAL_REVISION_MISMATCH",

      "The experiment does not match the authoritative scientific structure.",
    );
  }

  return experiment;
}

/* ==========================================================
   COMPUTATIONAL WORK ESTIMATION

   Approximate workload indicators.

   Not execution-time guarantees.
========================================================== */

function estimateExperimentWork(
  experiment: SimulationExperiment,
): number {
  const steps =
    Math.ceil(
      experiment.settings.duration /

      experiment.settings.timeStep,
    );

  if (
    experiment.model ===
      "mass-spring-network"
  ) {
    const particles =
      experiment.network?.particles.length ?? 0;

    const springs =
      experiment.network?.springs.length ?? 0;

    return (
      (steps + 1) *

      (
        particles * 5 +

        springs * 5
      )
    );
  }

  if (
    experiment.model === "harmonic-wave" ||

    experiment.model === "thermal-diffusion" ||

    experiment.model === "mass-diffusion"
  ) {
    const fieldPoints =
      experiment.parameters.find(
        (parameter) =>
          parameter.symbol === "N",
      )?.value ?? 0;

    return (
      Math.min(
        steps + 1,

        experiment.settings.maximumSamples,
      ) *

      Math.max(
        1,

        fieldPoints,
      )
    );
  }

  return experiment.method === "analytical"

    ? Math.min(
        steps + 1,

        experiment.settings.maximumSamples,
      )

    : (steps + 1) * 5;
}

function requireExecutionBudget(
  experiment: SimulationExperiment,
): number {
  const work =
    estimateExperimentWork(experiment);

  if (
    !Number.isFinite(work) ||

    work >
      EXECUTION_POLICY.maximumEstimatedWork
  ) {
    reject(
      "EXECUTION_LIMIT_EXCEEDED",

      "The experiment exceeds the request-level computational budget. Reduce its duration, resolution or network complexity.",
    );
  }

  return work;
}

/* ==========================================================
   CONVERGENCE EXECUTION

   Existing engine compares final
   scalar quantities at two time steps.

   Analytical solutions are excluded.
========================================================== */

function executeConvergence(
  experiment: SimulationExperiment,

  result: SimulationResult,

  baselineWork: number,
): SimulationConvergence {
  if (
    experiment.method === "analytical"
  ) {
    reject(
      "CONVERGENCE_UNAVAILABLE",

      "Time-step convergence analysis is not applicable to this analytical solution.",
    );
  }

  if (result.status !== "completed") {
    reject(
      "CONVERGENCE_UNAVAILABLE",

      "The baseline experiment must complete before a convergence comparison.",
    );
  }

  const steps =
    Math.ceil(
      experiment.settings.duration /

      experiment.settings.timeStep,
    );

  if (
    steps >
      EXECUTION_POLICY.maximumConvergenceSteps ||

    Math.ceil(
      experiment.settings.duration /

      (experiment.settings.timeStep / 2),
    ) >
      SIMULATION_CONFIG.maximumSteps ||

    experiment.settings.timeStep / 2 <
      SIMULATION_CONFIG.minimumTimeStep ||

    baselineWork * 4 >
      EXECUTION_POLICY.maximumEstimatedWork
  ) {
    reject(
      "CONVERGENCE_UNAVAILABLE",

      "The refined experiment would exceed the permitted convergence budget.",
    );
  }

  let convergence:
    SimulationConvergence;

  try {
    convergence =
      analyzeSimulationConvergence(
        experiment,
      );
  } catch (error) {
    reject(
      "CONVERGENCE_UNAVAILABLE",

      engineMessage(
        error,

        "The refined experiment could not be evaluated.",
      ),
    );
  }

  if (
    convergence.baselineFingerprint !==
      result.fingerprint
  ) {
    reject(
      "RESULT_INTEGRITY_FAILURE",

      "The convergence baseline does not match the original numerical result.",
    );
  }

  for (
    const metric
    of convergence.metrics
  ) {
    if (
      !Number.isFinite(metric.baseline) ||

      !Number.isFinite(metric.refined) ||

      !Number.isFinite(metric.absoluteDifference) ||

      (
        metric.relativeDifference !== null &&

        !Number.isFinite(metric.relativeDifference)
      )
    ) {
      reject(
        "RESULT_INTEGRITY_FAILURE",

        "The convergence analysis contains a non-finite numerical diagnostic.",
      );
    }
  }

  return convergence;
}

/* ==========================================================
   INTERNAL EXECUTION PIPELINE
========================================================== */

async function executeExperiment(
  request: GenesisSimulationExecutionRequest,
): Promise<GenesisSimulationExecution> {
  const resolved =
    await resolveSpatialObject(request);

  const experiment =
    prepareExperiment(
      resolved,

      request,
    );

  const estimatedWork =
    requireExecutionBudget(experiment);

  const startedAt =
    Date.now();

  let result:
    SimulationResult;

  try {
    result =
      runSimulation(experiment);
  } catch (error) {
    reject(
      "EXPERIMENT_REJECTED",

      engineMessage(
        error,

        "The scientific computation could not be started.",
      ),
    );
  }

  const integrity =
    validateSimulationIntegrity(
      experiment,

      result,
    );

  if (!integrity.valid) {
    reject(
      "RESULT_INTEGRITY_FAILURE",

      integrity.errors
        .join("; ")
        .slice(0, 1000),
    );
  }

  let convergence:
    SimulationConvergence | null = null;

  let convergenceError:
    string | null = null;

  if (request.analyzeConvergence) {
    try {
      convergence =
        executeConvergence(
          experiment,

          result,

          estimatedWork,
        );
    } catch (error) {
      convergenceError =
        error instanceof SimulationActionError

          ? error.message

          : "Convergence analysis could not be completed.";
    }
  }

  const execution:
    GenesisSimulationExecution = {
      revision:
        resolved.revision,

      experiment,

      result,

      integrity,

      convergence,

      convergenceError,

      execution: {
        executedAt:
          new Date().toISOString(),

        elapsedMilliseconds:
          Math.max(
            0,

            Date.now() - startedAt,
          ),

        estimatedWork,

        convergenceRequested:
          request.analyzeConvergence === true,

        automaticPersistence:
          false,
      },
    };

  requireResponseSize(execution);

  return execution;
}

/* ==========================================================
   ACTION 01

   INSPECT AVAILABLE SCIENTIFIC MODELS
========================================================== */

export async function inspectGenesisSimulationAction(
  input: SimulationSpatialSelection,
): Promise<
  SimulationActionResponse<
    GenesisSimulationInspection
  >
> {
  try {
    await authorize();

    requireRequestSize(input);

    const record =
      requireRecord(
        input,

        "spatial selection",
      );

    requireAllowedKeys(
      record,

      [
        "spatialObjectId",

        "spatialFingerprint",
      ],

      "spatial selection",
    );

    const selection =
      parseSpatialSelection(record);

    const resolved =
      await resolveSpatialObject(
        selection,
      );

    const experiments:
      SimulationExperiment[] = [];

    const warnings:
      string[] = [];

    for (
      const model
      of resolved.availability.availableModels
    ) {
      try {
        experiments.push(
          createSimulationExperiment(
            resolved.object,

            model,
          ),
        );
      } catch (error) {
        warnings.push(
          `${model}: ${
            engineMessage(
              error,

              "Reference experiment creation failed.",
            )
          }`,
        );
      }
    }

    return success({
      revision:
        resolved.revision,

      spatialTitle:
        resolved.object.title,

      availability:
        resolved.availability,

      experiments,

      warnings,
    });
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACTION 02

   PREPARE SCIENTIFIC EXPERIMENT

   Does not execute numerical
   computation.
========================================================== */

export async function prepareGenesisSimulationAction(
  input: GenesisSimulationRequest,
): Promise<
  SimulationActionResponse<
    GenesisPreparedExperiment
  >
> {
  try {
    await authorize();

    const request =
      parseSimulationRequest(input);

    const resolved =
      await resolveSpatialObject(
        request,
      );

    const experiment =
      prepareExperiment(
        resolved,

        request,
      );

    requireExecutionBudget(experiment);

    return success({
      revision:
        resolved.revision,

      experiment,

      availability:
        resolved.availability,
    });
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACTION 03

   EXECUTE SCIENTIFIC SIMULATION

   Real numerical computation using
   the existing scientific engine.
========================================================== */

export async function runGenesisSimulationAction(
  input: GenesisSimulationExecutionRequest,
): Promise<
  SimulationActionResponse<
    GenesisSimulationExecution
  >
> {
  try {
    await authorize();

    const request =
      parseSimulationRequest(input);

    const execution =
      await executeExperiment(request);

    return success(execution);
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACTION 04

   CREATE REFERENCE PHYSICAL NETWORK

   Explicit SI physical definition.

   Not reconstructed automatically
   from normalized spatial geometry.
========================================================== */

export async function getGenesisReferenceNetworkAction():
  Promise<
    SimulationActionResponse<
      SimulationNetwork
    >
  > {
  try {
    await authorize();

    return success(
      createReferenceSimulationNetwork(),
    );
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACTION 05

   EXPORT PORTABLE SCIENTIFIC STATE

   Recompute from authoritative inputs.

   No arbitrary client-supplied
   result is accepted for preservation.

   No filesystem write.
   No database write.
   No automatic Founder Archive entry.
========================================================== */

export async function exportGenesisSimulationAction(
  input: GenesisSimulationRequest,

  expectedExperimentFingerprint: string,

  expectedResultFingerprint: string,
): Promise<
  SimulationActionResponse<
    GenesisSimulationExport
  >
> {
  try {
    await authorize();

    const expectedExperiment =
      requireString(
        expectedExperimentFingerprint,

        "experiment fingerprint",

        EXECUTION_POLICY.maximumFingerprintLength,
      );

    const expectedResult =
      requireString(
        expectedResultFingerprint,

        "result fingerprint",

        EXECUTION_POLICY.maximumFingerprintLength,
      );

    const request =
      parseSimulationRequest(input);

    const execution =
      await executeExperiment({
        ...request,

        analyzeConvergence:
          false,
      });

    if (
      execution.experiment.fingerprint !==
        expectedExperiment ||

      execution.result.fingerprint !==
        expectedResult
    ) {
      reject(
        "EXPORT_REJECTED",

        "The reconstructed experiment or result differs from the selected numerical state. Run the experiment again before exporting.",
      );
    }

    if (
      execution.result.status === "rejected"
    ) {
      reject(
        "EXPORT_REJECTED",

        "The experiment contains no accepted numerical state.",
      );
    }

    let snapshot:
      SimulationSnapshot;

    try {
      snapshot =
        createSimulationSnapshot(
          execution.experiment,

          execution.result,
        );
    } catch (error) {
      reject(
        "EXPORT_REJECTED",

        engineMessage(
          error,

          "The portable simulation snapshot could not be created.",
        ),
      );
    }

    const serialized =
      JSON.stringify(
        snapshot,

        null,

        2,
      );

    const output:
      GenesisSimulationExport = {
        filename:
          `genesis-simulation-${execution.experiment.model}-${snapshot.fingerprint.slice(0, 16)}.json`,

        mediaType:
          "application/json",

        snapshot,

        serialized,

        automaticPersistence:
          false,
      };

    requireResponseSize(output);

    return success(output);
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   END OF STAGE 07.4-A

   Scientific Structure
     ↓
   Explicit Physical Experiment
     ↓
   Authorized Computation
     ↓
   Observable Numerical State
     ↓
   Correctable Scientific Knowledge

   Founder sovereignty is preserved.

   Reality retains veto.
========================================================== */