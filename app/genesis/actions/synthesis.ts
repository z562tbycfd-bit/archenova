"use server";

import {
  requirePageAuthorization,
} from "../../../lib/auth/authorization";

import {
  SYNTHESIS_CONFIG,
  loadGenesisSynthesisPipeline,
  createScientificSynthesis,
  validateSynthesisIntegrity,
  inspectScientificSynthesis,
  serializeScientificSynthesis,
  type SynthesisPortInput,
  type SynthesisInterfaceInput,
} from "../../../lib/genesis/synthesis";

import {
  getTransformedGeometry,
  type SpatialTransform,
  type SpatialLayout,
} from "../../../lib/genesis/spatial";

import {
  runSimulation,
  validateSimulationIntegrity,
} from "../../../lib/genesis/simulation";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 07.5 — SCIENTIFIC SYNTHESIS ACTIONS

   Authorized computation.
   Source revision integrity.
   Independent reference experiments.
   Portable scientific architecture.

   No automatic persistence.
   No automatic scientific approval.
========================================================== */

export interface SynthesisComponentRequest {
  instanceId: string;
  objectId: string;
  fingerprint: string;
  transform?: SpatialTransform;
  ports?: SynthesisPortInput[];
}

export interface SynthesisRequest {
  spatialFingerprint: string;
  simulationFingerprint: string;
  title: string;
  objective: string;
  components: SynthesisComponentRequest[];
  interfaces?: SynthesisInterfaceInput[];
  automaticInterfaces?: boolean;
  layout?: SpatialLayout;
  spacing?: number;
}

const LAYOUTS: SpatialLayout[] = [
  "linear",
  "radial",
  "grid",
  "layered",
];

const PORT_KINDS = [
  "energy",
  "thermal",
  "material",
  "mechanical",
  "electrical",
  "information",
  "control",
  "field",
  "reference",
];

const QUANTITIES = [
  "power",
  "energy",
  "heat-flow",
  "temperature",
  "mass-flow",
  "concentration",
  "force",
  "displacement",
  "velocity",
  "voltage",
  "current",
  "frequency",
  "signal",
  "reference",
  "unknown",
];

/* ==========================================================
   INPUT VALIDATION
========================================================== */

function assertText(
  value: unknown,
  maximum: number,
  required = true,
): asserts value is string {
  if (
    typeof value !== "string" ||
    value.length > maximum ||
    (required && !value.trim())
  ) {
    throw new Error("Invalid synthesis text.");
  }
}

function assertVector(
  value: unknown,
  minimum: number,
  maximum: number,
): void {
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    value.some(
      (item) =>
        typeof item !== "number" ||
        !Number.isFinite(item) ||
        item < minimum ||
        item > maximum,
    )
  ) {
    throw new Error("Invalid spatial vector.");
  }
}

function assertTransform(
  transform: SpatialTransform,
): void {
  if (!transform || typeof transform !== "object") {
    throw new Error("Invalid transformation.");
  }

  assertVector(transform.translation, -1000, 1000);
  assertVector(transform.rotation, -36000, 36000);
  assertVector(transform.scale, 0.001, 1000);
}

function assertConditions(
  conditions: unknown,
): void {
  if (conditions === undefined) return;

  if (
    !Array.isArray(conditions) ||
    conditions.length > 32
  ) {
    throw new Error("Invalid interface conditions.");
  }

  for (const condition of conditions) {
    assertText(condition, 2000);
  }
}

function validatePort(
  port: SynthesisPortInput,
): void {
  if (!port || typeof port !== "object") {
    throw new Error("Invalid synthesis port.");
  }

  if (port.id !== undefined) {
    assertText(port.id, 256);
  }

  assertText(port.name, 200);
  assertText(port.unit, 64, false);

  if (
    port.direction !== "input" &&
    port.direction !== "output"
  ) {
    throw new Error("Invalid port direction.");
  }

  if (!PORT_KINDS.includes(port.kind)) {
    throw new Error("Invalid port kind.");
  }

  if (!QUANTITIES.includes(port.quantity)) {
    throw new Error("Invalid physical quantity.");
  }

  for (const value of [
    port.nominalValue,
    port.minimum,
    port.maximum,
  ]) {
    if (
      value !== undefined &&
      value !== null &&
      (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        Math.abs(value) > 1e100
      )
    ) {
      throw new Error("Invalid physical reference value.");
    }
  }

  if (port.description !== undefined) {
    assertText(port.description, 4000, false);
  }

  if (
    port.sourceVariableId !== undefined &&
    port.sourceVariableId !== null
  ) {
    assertText(port.sourceVariableId, 256);
  }

  assertConditions(port.requiredConditions);
}

function validateRequest(
  request: SynthesisRequest,
): void {
  if (!request || typeof request !== "object") {
    throw new Error("Invalid synthesis request.");
  }

  assertText(request.spatialFingerprint, 128);
  assertText(request.simulationFingerprint, 128);
  assertText(request.title, 300);
  assertText(request.objective, 4000);

  if (
    !Array.isArray(request.components) ||
    request.components.length < 2 ||
    request.components.length >
      SYNTHESIS_CONFIG.maximumComponents
  ) {
    throw new Error(
      "Select between two and twelve components.",
    );
  }

  if (
    request.layout !== undefined &&
    !LAYOUTS.includes(request.layout)
  ) {
    throw new Error("Invalid spatial layout.");
  }

  if (
    request.spacing !== undefined &&
    (
      !Number.isFinite(request.spacing) ||
      request.spacing < 0.1 ||
      request.spacing > 100
    )
  ) {
    throw new Error("Invalid component spacing.");
  }

  if (
    request.automaticInterfaces !== undefined &&
    typeof request.automaticInterfaces !== "boolean"
  ) {
    throw new Error("Invalid interface configuration.");
  }

  const ids = new Set<string>();
  let portCount = 0;

  for (const component of request.components) {
    assertText(component.instanceId, 256);
    assertText(component.objectId, 256);
    assertText(component.fingerprint, 128);

    if (ids.has(component.instanceId)) {
      throw new Error("Duplicate component instance.");
    }

    ids.add(component.instanceId);

    if (component.transform !== undefined) {
      assertTransform(component.transform);
    }

    if (component.ports !== undefined) {
      if (!Array.isArray(component.ports)) {
        throw new Error("Invalid port collection.");
      }

      portCount += component.ports.length;

      if (
        portCount > SYNTHESIS_CONFIG.maximumPorts
      ) {
        throw new Error("Port limit exceeded.");
      }

      component.ports.forEach(validatePort);
    }
  }

  if (request.interfaces !== undefined) {
    if (
      !Array.isArray(request.interfaces) ||
      request.interfaces.length >
        SYNTHESIS_CONFIG.maximumInterfaces
    ) {
      throw new Error("Interface limit exceeded.");
    }

    for (const item of request.interfaces) {
      assertText(item.sourceComponentId, 256);
      assertText(item.targetComponentId, 256);
      assertText(item.sourcePortId, 256);
      assertText(item.targetPortId, 256);

      if (
        !ids.has(item.sourceComponentId) ||
        !ids.has(item.targetComponentId) ||
        item.sourceComponentId === item.targetComponentId
      ) {
        throw new Error("Invalid interface endpoints.");
      }

      if (item.name !== undefined) {
        assertText(item.name, 300, false);
      }

      if (item.description !== undefined) {
        assertText(item.description, 4000, false);
      }

      if (
        item.enabled !== undefined &&
        typeof item.enabled !== "boolean"
      ) {
        throw new Error("Invalid interface state.");
      }

      if (
        item.origin !== undefined &&
        item.origin !== "genesis-proposal" &&
        item.origin !== "founder-defined"
      ) {
        throw new Error("Invalid interface origin.");
      }

      assertConditions(item.requiredConditions);
    }
  }
}

/* ==========================================================
   AUTHORITATIVE RECONSTRUCTION

   Client requests contain configuration only.
   Scientific source objects are loaded on the server.
========================================================== */

async function reconstruct(
  request: SynthesisRequest,
) {
  validateRequest(request);

  const pipeline =
    await loadGenesisSynthesisPipeline();

  const { spatial, simulations } = pipeline;

  if (spatial.error || simulations.error) {
    throw new Error(
      "The scientific source pipeline is unavailable.",
    );
  }

  if (
    request.spatialFingerprint !== spatial.fingerprint ||
    request.simulationFingerprint !== simulations.fingerprint
  ) {
    throw new Error(
      "The source revision has changed. Reload Genesis before continuing.",
    );
  }

  const components = request.components.map(
    (component) => {
      const object = spatial.objects.find(
        (item) => item.id === component.objectId,
      );

      if (
        !object ||
        object.fingerprint !== component.fingerprint ||
        !object.capabilities.synthesize
      ) {
        throw new Error(
          "A selected scientific source is unavailable or has changed.",
        );
      }

      return {
        instanceId: component.instanceId,
        object,
        transform: component.transform,
        ports: component.ports?.map((port) => ({
          id: port.id,
          name: port.name,
          direction: port.direction,
          kind: port.kind,
          quantity: port.quantity,
          unit: port.unit,
          nominalValue: port.nominalValue,
          minimum: port.minimum,
          maximum: port.maximum,
          sourceVariableId: port.sourceVariableId,
          description: port.description,
          requiredConditions: port.requiredConditions,
        })),
      };
    },
  );

  const system = createScientificSynthesis(
    {
      title: request.title,
      objective: request.objective,
      kind: "founder-designed",
      origin: "founder-configured",
      components,
      interfaces: request.interfaces?.map((item) => ({
        sourceComponentId: item.sourceComponentId,
        targetComponentId: item.targetComponentId,
        sourcePortId: item.sourcePortId,
        targetPortId: item.targetPortId,
        name: item.name,
        description: item.description,
        requiredConditions: item.requiredConditions,
        enabled: item.enabled,
        origin: item.origin,
      })),
      automaticInterfaces: request.automaticInterfaces,
      layout: request.layout,
      spacing: request.spacing,
    },
    spatial,
    simulations,
  );

  const integrity =
    validateSynthesisIntegrity(system);

  if (!integrity.valid) {
    throw new Error(
      integrity.errors.join("; "),
    );
  }

  return system;
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message.slice(0, 1000)
    : "Scientific synthesis operation failed.";
}

/* ==========================================================
   LOAD WORKSPACE
========================================================== */

export async function loadSynthesisWorkspaceAction() {
  await requirePageAuthorization();

  try {
    const pipeline =
      await loadGenesisSynthesisPipeline();

    return {
      ok: true as const,

      collection: {
        fingerprint: pipeline.synthesis.fingerprint,
        statistics: pipeline.synthesis.statistics,
        warnings: pipeline.synthesis.warnings,
        error: pipeline.synthesis.error,

        systems: pipeline.synthesis.systems.map(
          (system) => ({
            id: system.id,
            fingerprint: system.fingerprint,
            title: system.title,
            objective: system.objective,
            kind: system.kind,
            status: system.status,
            modelFamilies: system.modelFamilies,
            explorationPriority:
              system.assessment.explorationPriority,
            componentCount: system.components.length,
            interfaceCount: system.interfaces.length,
          }),
        ),
      },

      revision: {
        spatialFingerprint:
          pipeline.spatial.fingerprint,

        simulationFingerprint:
          pipeline.simulations.fingerprint,
      },

      objects: pipeline.spatial.objects
        .filter(
          (object) =>
            object.capabilities.synthesize &&
            object.geometry.vertices.length > 0,
        )
        .map((object) => ({
          id: object.id,
          fingerprint: object.fingerprint,
          title: object.title,
          kind: object.kind,
          origin: object.origin,
          modelFamilies: object.modelFamilies,
        })),
    };
  } catch (error) {
    return {
      ok: false as const,
      error: errorMessage(error),
    };
  }
}

/* ==========================================================
   LOAD AUTOMATIC SYNTHESIS
========================================================== */

export async function loadSynthesisSystemAction(
  systemId: string,
  fingerprint: string,
) {
  await requirePageAuthorization();

  try {
    assertText(systemId, 256);
    assertText(fingerprint, 128);

    const pipeline =
      await loadGenesisSynthesisPipeline();

    const system =
      pipeline.synthesis.systems.find(
        (item) =>
          item.id === systemId &&
          item.fingerprint === fingerprint,
      );

    if (!system) {
      throw new Error(
        "The synthesis revision is no longer available.",
      );
    }

    const integrity =
      validateSynthesisIntegrity(system);

    if (!integrity.valid) {
      throw new Error(
        integrity.errors.join("; "),
      );
    }

    return {
      ok: true as const,
      system,
      geometry:
        getTransformedGeometry(system.spatialObject),
      inspection:
        inspectScientificSynthesis(system),
    };
  } catch (error) {
    return {
      ok: false as const,
      error: errorMessage(error),
    };
  }
}

/* ==========================================================
   CREATE / RECONFIGURE
========================================================== */

export async function configureSynthesisAction(
  request: SynthesisRequest,
) {
  await requirePageAuthorization();

  try {
    const system =
      await reconstruct(request);

    return {
      ok: true as const,
      system,
      geometry:
        getTransformedGeometry(system.spatialObject),
      inspection:
        inspectScientificSynthesis(system),
    };
  } catch (error) {
    return {
      ok: false as const,
      error: errorMessage(error),
    };
  }
}

/* ==========================================================
   INDEPENDENT REFERENCE COMPUTATION

   Not a coupled synthesis simulation.
========================================================== */

export async function runSynthesisReferenceAction(
  request: SynthesisRequest,
  experimentId: string,
  experimentFingerprint: string,
) {
  await requirePageAuthorization();

  try {
    assertText(experimentId, 256);
    assertText(experimentFingerprint, 128);

    const system =
      await reconstruct(request);

    const experiment =
      system.simulation.referenceExperiments.find(
        (item) =>
          item.id === experimentId &&
          item.fingerprint === experimentFingerprint,
      );

    if (!experiment) {
      throw new Error(
        "The reference experiment does not belong to this architecture.",
      );
    }

    const result = runSimulation(experiment);

    const integrity =
      validateSimulationIntegrity(
        experiment,
        result,
      );

    if (!integrity.valid) {
      throw new Error(
        integrity.errors.join("; "),
      );
    }

    return {
      ok: true as const,
      synthesisFingerprint: system.fingerprint,
      experiment,
      result,
      integratedResult: false as const,
    };
  } catch (error) {
    return {
      ok: false as const,
      error: errorMessage(error),
    };
  }
}

/* ==========================================================
   PORTABLE ARCHITECTURE

   Export only.
   Founder selection and persistent preservation
   remain source-controlled operations.
========================================================== */

export async function exportSynthesisAction(
  request: SynthesisRequest,
) {
  await requirePageAuthorization();

  try {
    const system =
      await reconstruct(request);

    return {
      ok: true as const,
      fingerprint: system.fingerprint,
      filename:
        `genesis-synthesis-${system.id}.json`,
      content:
        serializeScientificSynthesis(system),
    };
  } catch (error) {
    return {
      ok: false as const,
      error: errorMessage(error),
    };
  }
}