"use server";

import {
  requireServerAuthorization,
} from "../../../lib/auth/authorization";

import {
  SPATIAL_CONFIG,
  loadGenesisSpatialObjects,
  getSpatialObjectById,
  reconfigureSpatialGeometry,
  transformSpatialObject,
  createSpatialTransform,
  createSpatialCompositionLayout,
  composeSpatialObjects,
  validateSpatialIntegrity,
  inspectSpatialObject,
  createSpatialSnapshot,
  getWorldBounds,
  type SpatialCollection,
  type SpatialObject,
  type SpatialTransform,
  type SpatialCompositionItem,
  type SpatialLayout,
  type SpatialInspection,
  type SpatialSnapshot,
  type Vector3,
} from "../../../lib/genesis/spatial";

import {
  evidenceHash,
} from "../../../lib/genesis/signal";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 07.3 — SPATIAL CONSTRUCTION ACTIONS

   Authorized Construction
   Revision Integrity
   Parametric Regeneration
   Spatial Composition
   Portable State

   No automatic persistence.
   No external storage dependency.
========================================================== */

/* ==========================================================
   ACTION CONFIGURATION
========================================================== */

const ACTION_CONFIG = {
  maximumTitleLength: 300,

  maximumIdentifierLength: 128,

  maximumRotation: 360000,

  maximumRequestLength: 128000,

  maximumParameters:
    SPATIAL_CONFIG.maximumParameters,

  maximumComposition:
    SPATIAL_CONFIG.maximumComposition,
} as const;

/* ==========================================================
   ACTION CONTRACT
========================================================== */

export type SpatialActionResult<T> =
  | {
      success: true;

      data: T;
    }
  | {
      success: false;

      error: string;
    };

export interface SpatialCatalogItem {
  id: string;

  fingerprint: string;

  title: string;

  kind: SpatialObject["kind"];

  origin: SpatialObject["origin"];

  representation:
    SpatialObject["representation"];

  description: string;

  modelFamilies:
    SpatialObject["modelFamilies"];

  signalIds: string[];

  vertices: number;

  edges: number;

  faces: number;

  groups: number;

  simulationCandidate: boolean;

  synthesisCandidate: boolean;
}

export interface SpatialCatalog {
  fingerprint: string;

  signalFingerprint: string;

  signalUpdatedAt: string | null;

  items: SpatialCatalogItem[];

  statistics:
    SpatialCollection["statistics"];

  warnings: string[];

  error: string | null;
}

/* ==========================================================
   REPRODUCIBLE CONSTRUCTION RECIPE

   The source object is resolved again
   on the server for every operation.

   Geometry is never accepted directly
   from an untrusted client.
========================================================== */

export interface SpatialConstructionRecipe {
  objectId: string;

  sourceFingerprint: string;

  parameters: Record<string, number>;

  transform: SpatialTransform;
}

export interface SpatialConstructionInstance {
  instanceId: string;

  recipe: SpatialConstructionRecipe;

  placement: SpatialTransform;
}

export interface SpatialCompositionRecipe {
  title: string;

  instances: SpatialConstructionInstance[];
}

export interface SpatialConstructionRequest {
  collectionFingerprint: string;

  recipe: SpatialConstructionRecipe;
}

export interface SpatialCompositionRequest {
  collectionFingerprint: string;

  composition: SpatialCompositionRecipe;
}

export interface SpatialLayoutRequest
  extends SpatialCompositionRequest {
  layout: SpatialLayout;

  spacing: number;
}

/* ==========================================================
   CONSTRUCTION OUTPUT
========================================================== */

export interface SpatialConstructionOutput {
  collectionFingerprint: string;

  signalFingerprint: string;

  object: SpatialObject;

  inspection: SpatialInspection;

  recipe: SpatialConstructionRecipe;
}

export interface SpatialCompositionOutput {
  collectionFingerprint: string;

  signalFingerprint: string;

  object: SpatialObject;

  inspection: SpatialInspection;

  composition: SpatialCompositionRecipe;
}

/* ==========================================================
   PORTABLE WORKSPACE

   Includes the generated object and
   independent source construction recipes.

   No automatic archive publication.
========================================================== */

export interface SpatialWorkspaceSnapshot {
  format:
    "archenova.genesis.spatial-workspace";

  schemaVersion: 1;

  engineVersion: string;

  exportedAt: string;

  collectionFingerprint: string;

  signalFingerprint: string;

  fingerprint: string;

  coordinateUnit: "normalized";

  construction:
    SpatialConstructionRecipe | null;

  composition:
    SpatialCompositionRecipe | null;

  sourceObjects: SpatialObject[];

  snapshot: SpatialSnapshot;

  physicallyValidated: false;

  engineeringValidated: false;
}

/* ==========================================================
   VALIDATION UTILITIES
========================================================== */

function assertRecord(
  value: unknown,

  name: string,
): asserts value is Record<string, unknown> {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    throw new Error(
      `Invalid ${name}.`,
    );
  }
}

function assertIdentifier(
  value: unknown,

  name: string,
): asserts value is string {
  if (
    typeof value !== "string" ||

    value.length === 0 ||

    value.length >
      ACTION_CONFIG.maximumIdentifierLength ||

    !/^[a-zA-Z0-9_-]+$/.test(value)
  ) {
    throw new Error(
      `Invalid ${name}.`,
    );
  }
}

function assertFingerprint(
  value: unknown,
): asserts value is string {
  if (
    typeof value !== "string" ||

    !/^[a-f0-9]{64}$/i.test(value)
  ) {
    throw new Error(
      "Invalid revision fingerprint.",
    );
  }
}

function assertVector(
  value: unknown,

  name: string,
): asserts value is Vector3 {
  if (
    !Array.isArray(value) ||

    value.length !== 3 ||

    !value.every(
      (item) =>
        typeof item === "number" &&
        Number.isFinite(item),
    )
  ) {
    throw new Error(
      `Invalid ${name} vector.`,
    );
  }
}

function validateRequestSize(
  value: unknown,
): void {
  const serialized =
    JSON.stringify(value);

  if (
    typeof serialized !== "string" ||

    serialized.length >
      ACTION_CONFIG.maximumRequestLength
  ) {
    throw new Error(
      "Spatial request exceeds the permitted size.",
    );
  }
}

function validateTransform(
  value: unknown,
): SpatialTransform {
  assertRecord(
    value,

    "spatial transformation",
  );

  const translation =
    value.translation;

  const rotation =
    value.rotation;

  const scale =
    value.scale;

  assertVector(
    translation,

    "translation",
  );

  assertVector(
    rotation,

    "rotation",
  );

  assertVector(
    scale,

    "scale",
  );

  if (
    translation.some(
      (item) =>
        Math.abs(item) >
        SPATIAL_CONFIG.maximumCoordinate,
    )
  ) {
    throw new Error(
      "Translation exceeds the coordinate boundary.",
    );
  }

  if (
    rotation.some(
      (item) =>
        Math.abs(item) >
        ACTION_CONFIG.maximumRotation,
    )
  ) {
    throw new Error(
      "Rotation exceeds the permitted range.",
    );
  }

  if (
    scale.some(
      (item) =>
        item <
          SPATIAL_CONFIG.minimumScale ||

        item >
          SPATIAL_CONFIG.maximumScale,
    )
  ) {
    throw new Error(
      "Scale exceeds the permitted range.",
    );
  }

  return {
    translation: [
      ...translation,
    ],

    rotation: [
      ...rotation,
    ],

    scale: [
      ...scale,
    ],
  };
}

/* ==========================================================
   RECIPE VALIDATION
========================================================== */

function validateRecipe(
  value: unknown,
): SpatialConstructionRecipe {
  assertRecord(
    value,

    "construction recipe",
  );

  assertIdentifier(
    value.objectId,

    "spatial object identifier",
  );

  assertFingerprint(
    value.sourceFingerprint,
  );

  assertRecord(
    value.parameters,

    "geometry parameters",
  );

  const entries =
    Object.entries(
      value.parameters,
    );

  if (
    entries.length >
    ACTION_CONFIG.maximumParameters
  ) {
    throw new Error(
      "Geometry parameter limit exceeded.",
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

      symbol.length > 128 ||

      symbol === "__proto__" ||

      symbol === "constructor" ||

      symbol === "prototype" ||

      typeof parameterValue !== "number" ||

      !Number.isFinite(parameterValue)
    ) {
      throw new Error(
        "Invalid geometry parameter.",
      );
    }

    parameters[symbol] =
      parameterValue;
  }

  return {
    objectId:
      value.objectId,

    sourceFingerprint:
      value.sourceFingerprint,

    parameters: {
      ...parameters,
    },

    transform:
      validateTransform(
        value.transform,
      ),
  };
}

function validateComposition(
  value: unknown,
): SpatialCompositionRecipe {
  assertRecord(
    value,

    "composition",
  );

  if (
    typeof value.title !== "string" ||

    value.title.length >
      ACTION_CONFIG.maximumTitleLength
  ) {
    throw new Error(
      "Invalid composition title.",
    );
  }

  if (
    !Array.isArray(value.instances) ||

    value.instances.length === 0 ||

    value.instances.length >
      ACTION_CONFIG.maximumComposition
  ) {
    throw new Error(
      "Composition requires between 1 and 12 instances.",
    );
  }

  const identifiers =
    new Set<string>();

  const instances:
    SpatialConstructionInstance[] =
      value.instances.map(
        (item) => {
          assertRecord(
            item,

            "composition instance",
          );

          assertIdentifier(
            item.instanceId,

            "composition instance identifier",
          );

          if (
            identifiers.has(
              item.instanceId,
            )
          ) {
            throw new Error(
              "Duplicate composition instance.",
            );
          }

          identifiers.add(
            item.instanceId,
          );

          return {
            instanceId:
              item.instanceId,

            recipe:
              validateRecipe(
                item.recipe,
              ),

            placement:
              validateTransform(
                item.placement,
              ),
          };
        },
      );

  return {
    title:
      value.title.trim() ||

      "Genesis Spatial Composition",

    instances,
  };
}

/* ==========================================================
   SOURCE REVISION
========================================================== */

async function loadCollection(
  expectedFingerprint?: string,
): Promise<SpatialCollection> {
  if (
    expectedFingerprint !== undefined
  ) {
    assertFingerprint(
      expectedFingerprint,
    );
  }

  const collection =
    await loadGenesisSpatialObjects();

  if (
    expectedFingerprint !== undefined &&

    collection.fingerprint !==
      expectedFingerprint
  ) {
    throw new Error(
      "The Signal-derived spatial collection has changed. Refresh the catalog before continuing.",
    );
  }

  return collection;
}

/* ==========================================================
   CONSTRUCTION ENGINE CONNECTION
========================================================== */

function resolveConstruction(
  collection: SpatialCollection,

  recipe: SpatialConstructionRecipe,
): SpatialObject {
  const source =
    getSpatialObjectById(
      collection,

      recipe.objectId,
    );

  if (!source) {
    throw new Error(
      "The source spatial object is unavailable.",
    );
  }

  if (
    source.fingerprint !==
    recipe.sourceFingerprint
  ) {
    throw new Error(
      "The source spatial revision has changed.",
    );
  }

  const sourceIntegrity =
    validateSpatialIntegrity(
      source,
    );

  if (!sourceIntegrity.valid) {
    throw new Error(
      "Source spatial integrity verification failed.",
    );
  }

  for (
    const [symbol, value]
    of Object.entries(
      recipe.parameters,
    )
  ) {
    const parameter =
      source.parameters.find(
        (item) =>
          item.symbol === symbol &&

          item.role === "geometry",
      );

    if (!parameter) {
      throw new Error(
        `Unsupported geometry parameter: ${symbol}`,
      );
    }

    if (
      (
        parameter.minimum !== null &&

        value < parameter.minimum
      ) ||

      (
        parameter.maximum !== null &&

        value > parameter.maximum
      )
    ) {
      throw new Error(
        `${parameter.name} is outside its permitted range.`,
      );
    }

    const integerParameter =
      (
        source.kind ===
          "crystal-lattice" &&

        symbol === "n"
      ) ||

      (
        source.kind ===
          "network-system" &&

        symbol === "N"
      );

    if (
      integerParameter &&

      !Number.isInteger(value)
    ) {
      throw new Error(
        `${parameter.name} requires an integer.`,
      );
    }
  }

  let object = source;

  if (
    Object.keys(
      recipe.parameters,
    ).length > 0
  ) {
    object =
      reconfigureSpatialGeometry(
        object,

        recipe.parameters,
      );
  }

  object =
    transformSpatialObject(
      object,

      recipe.transform,
    );

  const integrity =
    validateSpatialIntegrity(
      object,
    );

  if (!integrity.valid) {
    throw new Error(
      integrity.errors
        .slice(0, 5)
        .join("; "),
    );
  }

  return object;
}

/* ==========================================================
   COMPOSITION ENGINE CONNECTION
========================================================== */

function resolveComposition(
  collection: SpatialCollection,

  composition: SpatialCompositionRecipe,
): SpatialCompositionItem[] {
  const cache =
    new Map<string, SpatialObject>();

  return composition.instances.map(
    (instance) => {
      const key =
        JSON.stringify(
          instance.recipe,
        );

      let object =
        cache.get(key);

      if (!object) {
        object =
          resolveConstruction(
            collection,

            instance.recipe,
          );

        cache.set(
          key,

          object,
        );
      }

      if (
        !object.capabilities.synthesize
      ) {
        throw new Error(
          `${object.title} is unavailable for composition.`,
        );
      }

      return {
        instanceId:
          instance.instanceId,

        object,

        transform:
          instance.placement,
      };
    },
  );
}

function validateCompositionBudget(
  items: SpatialCompositionItem[],
): void {
  let vertices = 0;

  let edges = 0;

  let faces = 0;

  let groups = 0;

  for (const item of items) {
    vertices +=
      item.object.geometry.vertices.length;

    edges +=
      item.object.geometry.edges.length;

    faces +=
      item.object.geometry.faces.length;

    groups +=
      item.object.geometry.groups.length + 1;
  }

  if (
    vertices >
      SPATIAL_CONFIG.maximumVertices ||

    edges >
      SPATIAL_CONFIG.maximumEdges ||

    faces >
      SPATIAL_CONFIG.maximumFaces ||

    groups >
      SPATIAL_CONFIG.maximumGroups
  ) {
    throw new Error(
      "The combined geometry exceeds the spatial engine budget. Reduce the number or complexity of the instances.",
    );
  }
}

function buildComposition(
  collection: SpatialCollection,

  composition: SpatialCompositionRecipe,
): SpatialCompositionOutput {
  const items =
    resolveComposition(
      collection,

      composition,
    );

  validateCompositionBudget(
    items,
  );

  const object =
    composeSpatialObjects({
      title:
        composition.title,

      items,
    });

  return {
    collectionFingerprint:
      collection.fingerprint,

    signalFingerprint:
      collection.signalFingerprint,

    object,

    inspection:
      inspectSpatialObject(
        object,
      ),

    composition,
  };
}

/* ==========================================================
   ERROR BOUNDARY
========================================================== */

function failure(
  error: unknown,
): {
  success: false;

  error: string;
} {
  return {
    success: false,

    error:
      error instanceof Error

        ? error.message.slice(0, 1200)

        : "Spatial construction failed.",
  };
}

/* ==========================================================
   ACTION 01 — LOAD CATALOG
========================================================== */

export async function loadSpatialCatalogAction():
  Promise<SpatialActionResult<SpatialCatalog>> {
  await requireServerAuthorization();

  try {
    const collection =
      await loadCollection();

    return {
      success: true,

      data: {
        fingerprint:
          collection.fingerprint,

        signalFingerprint:
          collection.signalFingerprint,

        signalUpdatedAt:
          collection.signalUpdatedAt,

        statistics:
          collection.statistics,

        warnings:
          collection.warnings.slice(0, 50),

        error:
          collection.error,

        items:
          collection.objects.map(
            (object) => ({
              id:
                object.id,

              fingerprint:
                object.fingerprint,

              title:
                object.title,

              kind:
                object.kind,

              origin:
                object.origin,

              representation:
                object.representation,

              description:
                object.description,

              modelFamilies:
                object.modelFamilies,

              signalIds:
                Array.from(
                  new Set(
                    object.sources.flatMap(
                      (source) =>
                        source.signalIds,
                    ),
                  ),
                ),

              vertices:
                object.geometry.vertices.length,

              edges:
                object.geometry.edges.length,

              faces:
                object.geometry.faces.length,

              groups:
                object.geometry.groups.length,

              simulationCandidate:
                object.simulation
                  .referenceExperimentCandidate,

              synthesisCandidate:
                object.capabilities.synthesize,
            }),
          ),
      },
    };
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACTION 02 — OPEN SOURCE OBJECT
========================================================== */

export async function openSpatialObjectAction(
  collectionFingerprint: string,

  objectId: string,

  sourceFingerprint: string,
): Promise<
  SpatialActionResult<
    SpatialConstructionOutput
  >
> {
  await requireServerAuthorization();

  try {
    assertIdentifier(
      objectId,

      "spatial object identifier",
    );

    assertFingerprint(
      sourceFingerprint,
    );

    const collection =
      await loadCollection(
        collectionFingerprint,
      );

    const source =
      getSpatialObjectById(
        collection,

        objectId,
      );

    if (
      !source ||

      source.fingerprint !==
        sourceFingerprint
    ) {
      throw new Error(
        "The requested spatial revision is unavailable.",
      );
    }

    const recipe:
      SpatialConstructionRecipe = {
        objectId,

        sourceFingerprint,

        parameters: {},

        transform:
          source.transform ||
          createSpatialTransform(),
      };

    const object =
      resolveConstruction(
        collection,

        recipe,
      );

    return {
      success: true,

      data: {
        collectionFingerprint:
          collection.fingerprint,

        signalFingerprint:
          collection.signalFingerprint,

        object,

        inspection:
          inspectSpatialObject(
            object,
          ),

        recipe,
      },
    };
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACTION 03 — RECONFIGURE AND TRANSFORM
========================================================== */

export async function constructSpatialObjectAction(
  request: SpatialConstructionRequest,
): Promise<
  SpatialActionResult<
    SpatialConstructionOutput
  >
> {
  await requireServerAuthorization();

  try {
    validateRequestSize(
      request,
    );

    assertRecord(
      request,

      "construction request",
    );

    assertFingerprint(
      request.collectionFingerprint,
    );

    const recipe =
      validateRecipe(
        request.recipe,
      );

    const collection =
      await loadCollection(
        request.collectionFingerprint,
      );

    const object =
      resolveConstruction(
        collection,

        recipe,
      );

    return {
      success: true,

      data: {
        collectionFingerprint:
          collection.fingerprint,

        signalFingerprint:
          collection.signalFingerprint,

        object,

        inspection:
          inspectSpatialObject(
            object,
          ),

        recipe,
      },
    };
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACTION 04 — COMPOSE OBJECTS
========================================================== */

export async function composeSpatialWorkspaceAction(
  request: SpatialCompositionRequest,
): Promise<
  SpatialActionResult<
    SpatialCompositionOutput
  >
> {
  await requireServerAuthorization();

  try {
    validateRequestSize(
      request,
    );

    assertRecord(
      request,

      "composition request",
    );

    assertFingerprint(
      request.collectionFingerprint,
    );

    const composition =
      validateComposition(
        request.composition,
      );

    const collection =
      await loadCollection(
        request.collectionFingerprint,
      );

    return {
      success: true,

      data:
        buildComposition(
          collection,

          composition,
        ),
    };
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACTION 05 — AUTOMATIC LAYOUT
========================================================== */

export async function layoutSpatialWorkspaceAction(
  request: SpatialLayoutRequest,
): Promise<
  SpatialActionResult<
    SpatialCompositionOutput
  >
> {
  await requireServerAuthorization();

  try {
    validateRequestSize(
      request,
    );

    assertRecord(
      request,

      "layout request",
    );

    assertFingerprint(
      request.collectionFingerprint,
    );

    const layouts:
      SpatialLayout[] = [
        "linear",

        "radial",

        "grid",

        "layered",
      ];

    if (
      !layouts.includes(
        request.layout,
      )
    ) {
      throw new Error(
        "Unsupported spatial layout.",
      );
    }

    if (
      !Number.isFinite(
        request.spacing,
      ) ||

      request.spacing < 0.5 ||

      request.spacing > 100
    ) {
      throw new Error(
        "Layout spacing must be between 0.5 and 100.",
      );
    }

    const composition =
      validateComposition(
        request.composition,
      );

    const collection =
      await loadCollection(
        request.collectionFingerprint,
      );

    const items =
      resolveComposition(
        collection,

        composition,
      );

    const layout =
      createSpatialCompositionLayout(
        items.map(
          (item) =>
            item.object,
        ),

        request.layout,

        request.spacing,
      );

    const next:
      SpatialCompositionRecipe = {
        ...composition,

        instances:
          composition.instances.map(
            (instance, index) => ({
              ...instance,

              placement:
                layout[index].transform,
            }),
          ),
      };

    return {
      success: true,

      data:
        buildComposition(
          collection,

          next,
        ),
    };
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACTION 06 — PORTABLE EXPORT

   Exports only explicitly selected state.
   Does not write to the server filesystem.
========================================================== */

export async function exportSpatialWorkspaceAction(
  request: {
    collectionFingerprint: string;

    construction:
      SpatialConstructionRecipe | null;

    composition:
      SpatialCompositionRecipe | null;
  },
): Promise<
  SpatialActionResult<
    SpatialWorkspaceSnapshot
  >
> {
  await requireServerAuthorization();

  try {
    validateRequestSize(
      request,
    );

    assertRecord(
      request,

      "export request",
    );

    assertFingerprint(
      request.collectionFingerprint,
    );

    const collection =
      await loadCollection(
        request.collectionFingerprint,
      );

    const hasConstruction =
      request.construction !== null;

    const hasComposition =
      request.composition !== null;

    if (
      hasConstruction === hasComposition
    ) {
      throw new Error(
        "Select exactly one construction or composition.",
      );
    }

    let construction:
      SpatialConstructionRecipe | null =
        null;

    let composition:
      SpatialCompositionRecipe | null =
        null;

    let object: SpatialObject;

    let sourceObjects:
      SpatialObject[] = [];

    if (hasComposition) {
      composition =
        validateComposition(
          request.composition,
        );

      const items =
        resolveComposition(
          collection,

          composition,
        );

      validateCompositionBudget(
        items,
      );

      object =
        composeSpatialObjects({
          title:
            composition.title,

          items,
        });

      const sources =
        new Map<string, SpatialObject>();

      for (const item of items) {
        sources.set(
          item.object.fingerprint,

          item.object,
        );
      }

      sourceObjects =
        Array.from(
          sources.values(),
        );
    } else {
      construction =
        validateRecipe(
          request.construction,
        );

      object =
        resolveConstruction(
          collection,

          construction,
        );

      sourceObjects = [
        object,
      ];
    }

    const snapshot =
      createSpatialSnapshot(
        object,
      );

    const body:
      Omit<
        SpatialWorkspaceSnapshot,
        "fingerprint"
      > = {
        format:
          "archenova.genesis.spatial-workspace",

        schemaVersion: 1,

        engineVersion:
          SPATIAL_CONFIG.engineVersion,

        exportedAt:
          new Date().toISOString(),

        collectionFingerprint:
          collection.fingerprint,

        signalFingerprint:
          collection.signalFingerprint,

        coordinateUnit:
          "normalized",

        construction,

        composition,

        sourceObjects,

        snapshot,

        physicallyValidated:
          false,

        engineeringValidated:
          false,
      };

    return {
      success: true,

      data: {
        ...body,

        fingerprint:
          evidenceHash(
            JSON.stringify(body),
          ),
      },
    };
  } catch (error) {
    return failure(error);
  }
}

/* ==========================================================
   ACTION 07 — CAPABILITY TRANSFER

   Produces revision-aware handoff information.

   This action does not run a simulation
   or establish physical compatibility.
========================================================== */

export async function prepareSpatialTransferAction(
  request: SpatialConstructionRequest,

  destination:
    | "simulation"
    | "synthesis",
): Promise<
  SpatialActionResult<{
    destination:
      | "simulation"
      | "synthesis";

    objectId: string;

    objectFingerprint: string;

    sourceFingerprint: string;

    collectionFingerprint: string;

    recipe: SpatialConstructionRecipe;

    modelFamilies:
      SpatialObject["modelFamilies"];

    signalIds: string[];

    normalizedBounds:
      ReturnType<typeof getWorldBounds>;

    referenceExperimentCandidate: boolean;

    integratedModelAvailable: false;

    physicallyValidated: false;
  }>
> {
  await requireServerAuthorization();

  try {
    validateRequestSize(
      request,
    );

    assertRecord(
      request,

      "transfer request",
    );

    assertFingerprint(
      request.collectionFingerprint,
    );

    if (
      destination !== "simulation" &&

      destination !== "synthesis"
    ) {
      throw new Error(
        "Unsupported transfer destination.",
      );
    }

    const recipe =
      validateRecipe(
        request.recipe,
      );

    const collection =
      await loadCollection(
        request.collectionFingerprint,
      );

    const object =
      resolveConstruction(
        collection,

        recipe,
      );

    if (
      destination === "simulation" &&

      !object.simulation
        .referenceExperimentCandidate
    ) {
      throw new Error(
        "No reference experiment candidate is available for this object.",
      );
    }

    if (
      destination === "synthesis" &&

      !object.capabilities.synthesize
    ) {
      throw new Error(
        "This object is unavailable for synthesis.",
      );
    }

    return {
      success: true,

      data: {
        destination,

        objectId:
          object.id,

        objectFingerprint:
          object.fingerprint,

        sourceFingerprint:
          recipe.sourceFingerprint,

        collectionFingerprint:
          collection.fingerprint,

        recipe,

        modelFamilies:
          object.modelFamilies,

        signalIds:
          Array.from(
            new Set(
              object.sources.flatMap(
                (source) =>
                  source.signalIds,
              ),
            ),
          ),

        normalizedBounds:
          getWorldBounds(
            object,
          ),

        referenceExperimentCandidate:
          object.simulation
            .referenceExperimentCandidate,

        integratedModelAvailable:
          false,

        physicallyValidated:
          false,
      },
    };
  } catch (error) {
    return failure(error);
  }
}