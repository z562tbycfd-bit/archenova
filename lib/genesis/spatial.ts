import "server-only";

import { evidenceHash } from "./signal";

import {
  loadGenesisDiscoveries,
  type ScientificDiscovery,
  type DiscoveryCollection,
  type ModelFamily,
} from "./discovery";

import {
  createInventionCollection,
  type ScientificInvention,
  type InventionCollection,
} from "./invention";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 03 — SCIENTIFIC CONSTRUCTION

   Scientific Discovery
     +
   Scientific Invention
     ↓
   Spatial Representation
     ↓
   Geometry / Topology / Attributes
     ↓
   Transformation / Projection
     ↓
   Computational Experimentation
     ↓
   Scientific Synthesis

   Representation is not physical realization.
   Geometry is not evidence.
   Visualization is not verification.
========================================================== */


/* ==========================================================
   CONFIGURATION
========================================================== */

export const SPATIAL_CONFIG = {
  schemaVersion: 1,

  engineVersion: "1.0.0",

  maximumDiscoveries: 200,

  maximumInventions: 100,

  maximumObjects: 300,

  maximumVertices: 12000,

  maximumEdges: 24000,

  maximumFaces: 16000,

  maximumGroups: 256,

  maximumParameters: 64,

  maximumComposition: 12,

  maximumCoordinate: 1000000,

  minimumScale: 0.001,

  maximumScale: 1000,

  defaultViewportWidth: 800,

  defaultViewportHeight: 600,

  defaultPadding: 48,

  epsilon: 1e-9,
} as const;


/* ==========================================================
   MATHEMATICAL TYPES
========================================================== */

export type Vector2 = [
  number,
  number,
];

export type Vector3 = [
  number,
  number,
  number,
];

export type Matrix4 = [
  number, number, number, number,
  number, number, number, number,
  number, number, number, number,
  number, number, number, number,
];

export type SpatialKind =
  | "crystal-lattice"
  | "orbital-system"
  | "wave-surface"
  | "aerodynamic-system"
  | "mechanical-system"
  | "thermal-field"
  | "diffusion-field"
  | "electrical-system"
  | "quantum-reference"
  | "biological-system"
  | "network-system"
  | "energy-system"
  | "functional-architecture"
  | "integrated-architecture"
  | "composite";

export type SpatialOrigin =
  | "discovery"
  | "invention"
  | "composition";

export type SpatialRepresentation =
  | "reference-geometry"
  | "mathematical-illustration"
  | "functional-topology"
  | "exploratory-composition";

export type SpatialPrimitive =
  | "point"
  | "line"
  | "surface"
  | "volume"
  | "component"
  | "field"
  | "trajectory"
  | "boundary";

export type SpatialEdgeKind =
  | "structural"
  | "trajectory"
  | "field"
  | "functional"
  | "reference"
  | "proposed-interface";

export type SpatialCoordinateSystem =
  "cartesian-right-handed";

export type SpatialUnit =
  "normalized";


/* ==========================================================
   GEOMETRY
========================================================== */

export interface SpatialVertex {
  id: string;

  position: Vector3;

  primitive: SpatialPrimitive;

  label: string | null;

  groupId: string | null;

  sourceId: string | null;

  attributes: Record<
    string,
    string | number | boolean | null
  >;
}

export interface SpatialEdge {
  id: string;

  sourceId: string;

  targetId: string;

  kind: SpatialEdgeKind;

  label: string | null;

  directed: boolean;

  groupId: string | null;

  sourceReferenceId: string | null;

  physicallyVerified: false;
}

export interface SpatialFace {
  id: string;

  vertexIds: [
    string,
    string,
    string,
  ];

  groupId: string | null;

  normal: Vector3;

  attributes: Record<
    string,
    string | number | boolean | null
  >;
}

export interface SpatialGroup {
  id: string;

  name: string;

  primitive: SpatialPrimitive;

  sourceId: string | null;

  parentId: string | null;

  description: string;
}

export interface SpatialGeometry {
  vertices: SpatialVertex[];

  edges: SpatialEdge[];

  faces: SpatialFace[];

  groups: SpatialGroup[];
}


/* ==========================================================
   SOURCE TRACEABILITY
========================================================== */

export interface SpatialSource {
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
   SPATIAL PARAMETERS

   Geometry parameters are not automatically
   promoted into physical model parameters.
========================================================== */

export interface SpatialParameter {
  id: string;

  name: string;

  symbol: string;

  value: number | null;

  unit: string;

  minimum: number | null;

  maximum: number | null;

  role:
    | "geometry"
    | "physical-reference"
    | "visualization";

  origin:
    | "illustrative-default"
    | "source-reference"
    | "user-configuration";

  sourceVariableId: string | null;

  physicallyValidated: false;
}


/* ==========================================================
   BOUNDING VOLUME
========================================================== */

export interface SpatialBounds {
  minimum: Vector3;

  maximum: Vector3;

  center: Vector3;

  size: Vector3;

  radius: number;
}


/* ==========================================================
   TRANSFORMATION
========================================================== */

export interface SpatialTransform {
  translation: Vector3;

  rotation: Vector3;

  scale: Vector3;
}


/* ==========================================================
   RENDERING
========================================================== */

export interface SpatialCamera {
  rotation: Vector3;

  zoom: number;

  target: Vector3 | null;

  projection:
    | "orthographic"
    | "perspective";

  distance: number;

  fieldOfView: number;
}

export interface SpatialViewport {
  width: number;

  height: number;

  padding: number;
}

export interface ProjectedVertex {
  id: string;

  x: number;

  y: number;

  depth: number;

  visible: boolean;

  primitive: SpatialPrimitive;

  label: string | null;

  groupId: string | null;
}

export interface ProjectedEdge {
  id: string;

  source: Vector2;

  target: Vector2;

  depth: number;

  kind: SpatialEdgeKind;

  label: string | null;

  directed: boolean;

  groupId: string | null;
}

export interface ProjectedFace {
  id: string;

  points: [
    Vector2,
    Vector2,
    Vector2,
  ];

  depth: number;

  groupId: string | null;
}

export interface SpatialProjection {
  objectId: string;

  viewport: SpatialViewport;

  vertices: ProjectedVertex[];

  edges: ProjectedEdge[];

  faces: ProjectedFace[];
}


/* ==========================================================
   COMMON SPATIAL OBJECT
========================================================== */

export interface SpatialObject {
  schemaVersion: 1;

  engineVersion: string;

  id: string;

  fingerprint: string;

  title: string;

  kind: SpatialKind;

  origin: SpatialOrigin;

  representation: SpatialRepresentation;

  description: string;

  coordinateSystem:
    SpatialCoordinateSystem;

  coordinateUnit: SpatialUnit;

  sources: SpatialSource[];

  modelFamilies: ModelFamily[];

  geometry: SpatialGeometry;

  parameters: SpatialParameter[];

  bounds: SpatialBounds;

  transform: SpatialTransform;

  transformationMatrix: Matrix4;

  assumptions: string[];

  limitations: string[];

  capabilities: {
    render: boolean;

    transform: boolean;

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

  geometryVerified: false;

  physicallyValidated: false;

  engineeringValidated: false;
}


/* ==========================================================
   COLLECTION
========================================================== */

export interface SpatialCollection {
  schemaVersion: 1;

  engineVersion: string;

  fingerprint: string;

  discoveryFingerprint: string;

  inventionFingerprint: string;

  signalFingerprint: string;

  signalUpdatedAt: string | null;

  objects: SpatialObject[];

  statistics: {
    discoveries: number;

    inventions: number;

    objects: number;

    discoveryObjects: number;

    inventionObjects: number;

    vertices: number;

    edges: number;

    faces: number;

    groups: number;

    simulationCandidates: number;

    rejectedObjects: number;
  };

  warnings: string[];

  error: string | null;
}


/* ==========================================================
   COMMON UTILITIES
========================================================== */

const TAU = Math.PI * 2;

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

function clamp(
  value: number,
  minimum: number,
  maximum: number,
): number {
  return Math.max(
    minimum,
    Math.min(maximum, value),
  );
}

function finite(
  value: number,
  fallback: number,
): number {
  return Number.isFinite(value)
    ? value
    : fallback;
}

function radians(
  degrees: number,
): number {
  return degrees * Math.PI / 180;
}

function round(
  value: number,
): number {
  return Math.round(
    value * 1e9,
  ) / 1e9;
}

function vector(
  x = 0,
  y = 0,
  z = 0,
): Vector3 {
  return [x, y, z];
}

function isFiniteVector(
  value: Vector3,
): boolean {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every(Number.isFinite)
  );
}

function cloneGeometry(
  geometry: SpatialGeometry,
): SpatialGeometry {
  return {
    vertices:
      geometry.vertices.map(
        (item) => ({
          ...item,

          position: [
            ...item.position,
          ] as Vector3,

          attributes: {
            ...item.attributes,
          },
        }),
      ),

    edges:
      geometry.edges.map(
        (item) => ({
          ...item,
        }),
      ),

    faces:
      geometry.faces.map(
        (item) => ({
          ...item,

          vertexIds: [
            ...item.vertexIds,
          ] as SpatialFace["vertexIds"],

          normal: [
            ...item.normal,
          ] as Vector3,

          attributes: {
            ...item.attributes,
          },
        }),
      ),

    groups:
      geometry.groups.map(
        (item) => ({
          ...item,
        }),
      ),
  };
}


/* ==========================================================
   VECTOR OPERATIONS
========================================================== */

export function addVectors(
  a: Vector3,
  b: Vector3,
): Vector3 {
  return [
    a[0] + b[0],
    a[1] + b[1],
    a[2] + b[2],
  ];
}

export function subtractVectors(
  a: Vector3,
  b: Vector3,
): Vector3 {
  return [
    a[0] - b[0],
    a[1] - b[1],
    a[2] - b[2],
  ];
}

export function scaleVector(
  value: Vector3,
  scale: number,
): Vector3 {
  return [
    value[0] * scale,
    value[1] * scale,
    value[2] * scale,
  ];
}

export function dotProduct(
  a: Vector3,
  b: Vector3,
): number {
  return (
    a[0] * b[0] +
    a[1] * b[1] +
    a[2] * b[2]
  );
}

export function crossProduct(
  a: Vector3,
  b: Vector3,
): Vector3 {
  return [
    a[1] * b[2] - a[2] * b[1],

    a[2] * b[0] - a[0] * b[2],

    a[0] * b[1] - a[1] * b[0],
  ];
}

export function vectorLength(
  value: Vector3,
): number {
  return Math.hypot(
    value[0],
    value[1],
    value[2],
  );
}

export function normalizeVector(
  value: Vector3,
): Vector3 {
  const length =
    vectorLength(value);

  if (
    length <
    SPATIAL_CONFIG.epsilon
  ) {
    return [0, 0, 0];
  }

  return scaleVector(
    value,
    1 / length,
  );
}

export function distanceBetween(
  a: Vector3,
  b: Vector3,
): number {
  return vectorLength(
    subtractVectors(a, b),
  );
}


/* ==========================================================
   MATRIX OPERATIONS

   Row-major storage.
   Column-vector multiplication.

   M = T × Rz × Ry × Rx × S

   Rotation angles are expressed in degrees.
========================================================== */

export function identityMatrix():
  Matrix4 {
  return [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ];
}

export function multiplyMatrices(
  a: Matrix4,
  b: Matrix4,
): Matrix4 {
  const result =
    new Array<number>(16).fill(0);

  for (
    let row = 0;
    row < 4;
    row++
  ) {
    for (
      let column = 0;
      column < 4;
      column++
    ) {
      for (
        let k = 0;
        k < 4;
        k++
      ) {
        result[row * 4 + column] +=
          a[row * 4 + k] *
          b[k * 4 + column];
      }
    }
  }

  return result as Matrix4;
}

export function translationMatrix(
  value: Vector3,
): Matrix4 {
  return [
    1, 0, 0, value[0],
    0, 1, 0, value[1],
    0, 0, 1, value[2],
    0, 0, 0, 1,
  ];
}

export function scalingMatrix(
  value: Vector3,
): Matrix4 {
  return [
    value[0], 0, 0, 0,
    0, value[1], 0, 0,
    0, 0, value[2], 0,
    0, 0, 0, 1,
  ];
}

export function rotationMatrixX(
  degrees: number,
): Matrix4 {
  const angle = radians(degrees);

  const c = Math.cos(angle);

  const s = Math.sin(angle);

  return [
    1, 0, 0, 0,
    0, c, -s, 0,
    0, s, c, 0,
    0, 0, 0, 1,
  ];
}

export function rotationMatrixY(
  degrees: number,
): Matrix4 {
  const angle = radians(degrees);

  const c = Math.cos(angle);

  const s = Math.sin(angle);

  return [
    c, 0, s, 0,
    0, 1, 0, 0,
    -s, 0, c, 0,
    0, 0, 0, 1,
  ];
}

export function rotationMatrixZ(
  degrees: number,
): Matrix4 {
  const angle = radians(degrees);

  const c = Math.cos(angle);

  const s = Math.sin(angle);

  return [
    c, -s, 0, 0,
    s, c, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ];
}

export function transformPoint(
  point: Vector3,
  matrix: Matrix4,
): Vector3 {
  const [x, y, z] = point;

  return [
    matrix[0] * x +
      matrix[1] * y +
      matrix[2] * z +
      matrix[3],

    matrix[4] * x +
      matrix[5] * y +
      matrix[6] * z +
      matrix[7],

    matrix[8] * x +
      matrix[9] * y +
      matrix[10] * z +
      matrix[11],
  ];
}

export function createSpatialTransform():
  SpatialTransform {
  return {
    translation: [0, 0, 0],

    rotation: [0, 0, 0],

    scale: [1, 1, 1],
  };
}

function validateTransform(
  transform: SpatialTransform,
): void {
  if (
    !isFiniteVector(
      transform.translation,
    ) ||

    !isFiniteVector(
      transform.rotation,
    ) ||

    !isFiniteVector(
      transform.scale,
    )
  ) {
    throw new Error(
      "Invalid spatial transformation.",
    );
  }

  if (
    transform.scale.some(
      (value) =>
        value <
          SPATIAL_CONFIG.minimumScale ||

        value >
          SPATIAL_CONFIG.maximumScale,
    )
  ) {
    throw new Error(
      "Spatial scale is outside the permitted range.",
    );
  }

  if (
    transform.translation.some(
      (value) =>
        Math.abs(value) >
        SPATIAL_CONFIG.maximumCoordinate,
    )
  ) {
    throw new Error(
      "Spatial translation exceeds the permitted range.",
    );
  }
}

export function createTransformationMatrix(
  transform: SpatialTransform,
): Matrix4 {
  validateTransform(transform);

  const translation =
    translationMatrix(
      transform.translation,
    );

  const rx =
    rotationMatrixX(
      transform.rotation[0],
    );

  const ry =
    rotationMatrixY(
      transform.rotation[1],
    );

  const rz =
    rotationMatrixZ(
      transform.rotation[2],
    );

  const scale =
    scalingMatrix(
      transform.scale,
    );

  return multiplyMatrices(
    translation,

    multiplyMatrices(
      rz,

      multiplyMatrices(
        ry,

        multiplyMatrices(
          rx,
          scale,
        ),
      ),
    ),
  );
}


/* ==========================================================
   BOUNDING VOLUME
========================================================== */

export function calculateSpatialBounds(
  vertices: readonly SpatialVertex[],
): SpatialBounds {
  if (vertices.length === 0) {
    return {
      minimum: [0, 0, 0],

      maximum: [0, 0, 0],

      center: [0, 0, 0],

      size: [0, 0, 0],

      radius: 0,
    };
  }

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

  for (const vertex of vertices) {
    for (
      let axis = 0;
      axis < 3;
      axis++
    ) {
      minimum[axis] = Math.min(
        minimum[axis],
        vertex.position[axis],
      );

      maximum[axis] = Math.max(
        maximum[axis],
        vertex.position[axis],
      );
    }
  }

  const center =
    scaleVector(
      addVectors(
        minimum,
        maximum,
      ),
      0.5,
    );

  const size =
    subtractVectors(
      maximum,
      minimum,
    );

  let radius = 0;

  for (const vertex of vertices) {
    radius = Math.max(
      radius,

      distanceBetween(
        center,
        vertex.position,
      ),
    );
  }

  return {
    minimum,

    maximum,

    center,

    size,

    radius,
  };
}


/* ==========================================================
   GEOMETRY BUILDER
========================================================== */

class GeometryBuilder {
  private readonly namespace: string;

  private readonly vertices:
    SpatialVertex[] = [];

  private readonly edges:
    SpatialEdge[] = [];

  private readonly faces:
    SpatialFace[] = [];

  private readonly groups:
    SpatialGroup[] = [];

  private readonly vertexMap =
    new Map<string, SpatialVertex>();

  private readonly groupIds =
    new Set<string>();

  constructor(namespace: string) {
    this.namespace = namespace;
  }

  addGroup(
    name: string,

    primitive: SpatialPrimitive,

    description = "",

    sourceId: string | null = null,

    parentId: string | null = null,
  ): string {
    if (
      this.groups.length >=
      SPATIAL_CONFIG.maximumGroups
    ) {
      throw new Error(
        "Spatial group limit exceeded.",
      );
    }

    if (
      parentId !== null &&
      !this.groupIds.has(parentId)
    ) {
      throw new Error(
        "Unknown parent group.",
      );
    }

    const id = stableId(
      this.namespace,

      "group",

      String(this.groups.length),
    );

    this.groups.push({
      id,

      name,

      primitive,

      sourceId,

      parentId,

      description,
    });

    this.groupIds.add(id);

    return id;
  }

  addVertex(
    position: Vector3,

    primitive: SpatialPrimitive =
      "point",

    groupId: string | null = null,

    label: string | null = null,

    sourceId: string | null = null,

    attributes:
      SpatialVertex["attributes"] = {},
  ): string {
    if (
      this.vertices.length >=
      SPATIAL_CONFIG.maximumVertices
    ) {
      throw new Error(
        "Spatial vertex limit exceeded.",
      );
    }

    if (
      !isFiniteVector(position) ||

      position.some(
        (value) =>
          Math.abs(value) >
          SPATIAL_CONFIG.maximumCoordinate,
      )
    ) {
      throw new Error(
        "Invalid vertex coordinates.",
      );
    }

    if (
      groupId !== null &&
      !this.groupIds.has(groupId)
    ) {
      throw new Error(
        "Unknown vertex group.",
      );
    }

    const id = stableId(
      this.namespace,

      "vertex",

      String(this.vertices.length),
    );

    const vertex: SpatialVertex = {
      id,

      position: [
        ...position,
      ] as Vector3,

      primitive,

      label,

      groupId,

      sourceId,

      attributes: {
        ...attributes,
      },
    };

    this.vertices.push(vertex);

    this.vertexMap.set(
      id,
      vertex,
    );

    return id;
  }

  addEdge(
    sourceId: string,

    targetId: string,

    kind: SpatialEdgeKind =
      "structural",

    groupId: string | null = null,

    label: string | null = null,

    directed = false,

    sourceReferenceId:
      string | null = null,
  ): string {
    if (
      this.edges.length >=
      SPATIAL_CONFIG.maximumEdges
    ) {
      throw new Error(
        "Spatial edge limit exceeded.",
      );
    }

    if (
      !this.vertexMap.has(sourceId) ||

      !this.vertexMap.has(targetId)
    ) {
      throw new Error(
        "Unresolved spatial edge endpoint.",
      );
    }

    if (
      groupId !== null &&
      !this.groupIds.has(groupId)
    ) {
      throw new Error(
        "Unknown edge group.",
      );
    }

    const id = stableId(
      this.namespace,

      "edge",

      String(this.edges.length),
    );

    this.edges.push({
      id,

      sourceId,

      targetId,

      kind,

      label,

      directed,

      groupId,

      sourceReferenceId,

      physicallyVerified: false,
    });

    return id;
  }

  addFace(
    vertexIds:
      SpatialFace["vertexIds"],

    groupId: string | null = null,

    attributes:
      SpatialFace["attributes"] = {},
  ): string {
    if (
      this.faces.length >=
      SPATIAL_CONFIG.maximumFaces
    ) {
      throw new Error(
        "Spatial face limit exceeded.",
      );
    }

    if (
      groupId !== null &&
      !this.groupIds.has(groupId)
    ) {
      throw new Error(
        "Unknown face group.",
      );
    }

    const a =
      this.vertexMap.get(
        vertexIds[0],
      );

    const b =
      this.vertexMap.get(
        vertexIds[1],
      );

    const c =
      this.vertexMap.get(
        vertexIds[2],
      );

    if (!a || !b || !c) {
      throw new Error(
        "Unresolved spatial face.",
      );
    }

    const normal =
      normalizeVector(
        crossProduct(
          subtractVectors(
            b.position,
            a.position,
          ),

          subtractVectors(
            c.position,
            a.position,
          ),
        ),
      );

    if (
      vectorLength(normal) <
      SPATIAL_CONFIG.epsilon
    ) {
      throw new Error(
        "Degenerate spatial face.",
      );
    }

    const id = stableId(
      this.namespace,

      "face",

      String(this.faces.length),
    );

    this.faces.push({
      id,

      vertexIds: [
        ...vertexIds,
      ],

      groupId,

      normal,

      attributes: {
        ...attributes,
      },
    });

    return id;
  }

  build(): SpatialGeometry {
    return cloneGeometry({
      vertices: this.vertices,

      edges: this.edges,

      faces: this.faces,

      groups: this.groups,
    });
  }
}


/* ==========================================================
   GEOMETRIC PRIMITIVES
========================================================== */

function addPolyline(
  builder: GeometryBuilder,

  points: Vector3[],

  groupId: string,

  kind: SpatialEdgeKind =
    "structural",

  closed = false,
): string[] {
  const ids = points.map(
    (position) =>
      builder.addVertex(
        position,

        "line",

        groupId,
      ),
  );

  for (
    let i = 1;
    i < ids.length;
    i++
  ) {
    builder.addEdge(
      ids[i - 1],

      ids[i],

      kind,

      groupId,
    );
  }

  if (
    closed &&
    ids.length > 2
  ) {
    builder.addEdge(
      ids[ids.length - 1],

      ids[0],

      kind,

      groupId,
    );
  }

  return ids;
}

function addBox(
  builder: GeometryBuilder,

  center: Vector3,

  size: Vector3,

  groupId: string,

  sourceId: string | null = null,
): string[] {
  const [cx, cy, cz] = center;

  const [sx, sy, sz] =
    scaleVector(size, 0.5);

  const positions: Vector3[] = [
    [cx - sx, cy - sy, cz - sz],

    [cx + sx, cy - sy, cz - sz],

    [cx + sx, cy + sy, cz - sz],

    [cx - sx, cy + sy, cz - sz],

    [cx - sx, cy - sy, cz + sz],

    [cx + sx, cy - sy, cz + sz],

    [cx + sx, cy + sy, cz + sz],

    [cx - sx, cy + sy, cz + sz],
  ];

  const ids = positions.map(
    (position) =>
      builder.addVertex(
        position,

        "component",

        groupId,

        null,

        sourceId,
      ),
  );

  const edges: [number, number][] = [
    [0, 1], [1, 2],

    [2, 3], [3, 0],

    [4, 5], [5, 6],

    [6, 7], [7, 4],

    [0, 4], [1, 5],

    [2, 6], [3, 7],
  ];

  for (const [a, b] of edges) {
    builder.addEdge(
      ids[a],

      ids[b],

      "structural",

      groupId,
    );
  }

  const triangles:
    [number, number, number][] = [
      [0, 2, 1], [0, 3, 2],

      [4, 5, 6], [4, 6, 7],

      [0, 1, 5], [0, 5, 4],

      [3, 7, 6], [3, 6, 2],

      [0, 4, 7], [0, 7, 3],

      [1, 2, 6], [1, 6, 5],
    ];

  for (
    const [a, b, c]
    of triangles
  ) {
    builder.addFace(
      [
        ids[a],
        ids[b],
        ids[c],
      ],

      groupId,
    );
  }

  return ids;
}

function addCircle(
  builder: GeometryBuilder,

  center: Vector3,

  radius: number,

  groupId: string,

  segments = 64,

  tilt = 0,

  kind: SpatialEdgeKind =
    "structural",
): string[] {
  const points: Vector3[] = [];

  const angle =
    radians(tilt);

  for (
    let i = 0;
    i < segments;
    i++
  ) {
    const theta =
      i / segments * TAU;

    const x =
      radius * Math.cos(theta);

    const y =
      radius * Math.sin(theta);

    points.push([
      center[0] + x,

      center[1] +
        y * Math.cos(angle),

      center[2] +
        y * Math.sin(angle),
    ]);
  }

  return addPolyline(
    builder,

    points,

    groupId,

    kind,

    true,
  );
}

function addSphere(
  builder: GeometryBuilder,

  center: Vector3,

  radius: number,

  groupId: string,

  latitudeSegments = 12,

  longitudeSegments = 24,
): void {
  const top =
    builder.addVertex(
      [
        center[0],

        center[1] + radius,

        center[2],
      ],

      "surface",

      groupId,
    );

  const bottom =
    builder.addVertex(
      [
        center[0],

        center[1] - radius,

        center[2],
      ],

      "surface",

      groupId,
    );

  const rings: string[][] = [];

  for (
    let latitude = 1;
    latitude < latitudeSegments;
    latitude++
  ) {
    const phi =
      latitude /
      latitudeSegments *
      Math.PI;

    const ring: string[] = [];

    for (
      let longitude = 0;
      longitude < longitudeSegments;
      longitude++
    ) {
      const theta =
        longitude /
        longitudeSegments *
        TAU;

      ring.push(
        builder.addVertex(
          [
            center[0] +
              radius *
              Math.sin(phi) *
              Math.cos(theta),

            center[1] +
              radius *
              Math.cos(phi),

            center[2] +
              radius *
              Math.sin(phi) *
              Math.sin(theta),
          ],

          "surface",

          groupId,
        ),
      );
    }

    rings.push(ring);
  }

  for (
    let r = 0;
    r < rings.length;
    r++
  ) {
    for (
      let j = 0;
      j < longitudeSegments;
      j++
    ) {
      const next =
        (j + 1) %
        longitudeSegments;

      builder.addEdge(
        rings[r][j],

        rings[r][next],

        "structural",

        groupId,
      );

      if (r === 0) {
        builder.addEdge(
          top,

          rings[r][j],

          "structural",

          groupId,
        );

        builder.addFace(
          [
            top,

            rings[r][next],

            rings[r][j],
          ],

          groupId,
        );
      }

      if (
        r <
        rings.length - 1
      ) {
        builder.addEdge(
          rings[r][j],

          rings[r + 1][j],

          "structural",

          groupId,
        );

        builder.addFace(
          [
            rings[r][j],

            rings[r][next],

            rings[r + 1][j],
          ],

          groupId,
        );

        builder.addFace(
          [
            rings[r][next],

            rings[r + 1][next],

            rings[r + 1][j],
          ],

          groupId,
        );
      }

      if (
        r ===
        rings.length - 1
      ) {
        builder.addEdge(
          rings[r][j],

          bottom,

          "structural",

          groupId,
        );

        builder.addFace(
          [
            rings[r][j],

            rings[r][next],

            bottom,
          ],

          groupId,
        );
      }
    }
  }
}


/* ==========================================================
   GEOMETRY PARAMETER
========================================================== */

function geometryParameter(
  namespace: string,

  name: string,

  symbol: string,

  value: number,

  minimum: number,

  maximum: number,

  unit = "1",
): SpatialParameter {
  return {
    id: stableId(
      namespace,

      "parameter",

      symbol,
    ),

    name,

    symbol,

    value,

    unit,

    minimum,

    maximum,

    role: "geometry",

    origin:
      "illustrative-default",

    sourceVariableId: null,

    physicallyValidated: false,
  };
}


/* ==========================================================
   GENERATION RESULT
========================================================== */

interface GeometryResult {
  kind: SpatialKind;

  representation:
    SpatialRepresentation;

  description: string;

  geometry: SpatialGeometry;

  parameters: SpatialParameter[];

  assumptions: string[];

  limitations: string[];
}


/* ==========================================================
   01 — CRYSTAL LATTICE

   Illustrative simple cubic geometry.

   This is not a reconstructed crystal
   structure from diffraction measurements.
========================================================== */

function createCrystalGeometry(
  namespace: string,

  count = 4,

  spacing = 0.8,
): GeometryResult {
  count = Math.round(
    clamp(
      finite(count, 4),
      2,
      10,
    ),
  );

  spacing = clamp(
    finite(spacing, 0.8),
    0.1,
    5,
  );

  const builder =
    new GeometryBuilder(namespace);

  const group =
    builder.addGroup(
      "Periodic Lattice",

      "volume",

      "Illustrative simple cubic reference lattice.",
    );

  const ids =
    new Map<string, string>();

  const offset =
    (count - 1) *
    spacing / 2;

  function key(
    x: number,

    y: number,

    z: number,
  ): string {
    return `${x}:${y}:${z}`;
  }

  for (
    let x = 0;
    x < count;
    x++
  ) {
    for (
      let y = 0;
      y < count;
      y++
    ) {
      for (
        let z = 0;
        z < count;
        z++
      ) {
        ids.set(
          key(x, y, z),

          builder.addVertex(
            [
              x * spacing - offset,

              y * spacing - offset,

              z * spacing - offset,
            ],

            "point",

            group,

            null,

            null,

            {
              latticeX: x,

              latticeY: y,

              latticeZ: z,

              atomicIdentityVerified: false,
            },
          ),
        );
      }
    }
  }

  for (
    let x = 0;
    x < count;
    x++
  ) {
    for (
      let y = 0;
      y < count;
      y++
    ) {
      for (
        let z = 0;
        z < count;
        z++
      ) {
        const source =
          ids.get(
            key(x, y, z),
          )!;

        const neighbors:
          Vector3[] = [
            [x + 1, y, z],

            [x, y + 1, z],

            [x, y, z + 1],
          ];

        for (
          const [nx, ny, nz]
          of neighbors
        ) {
          const target =
            ids.get(
              key(nx, ny, nz),
            );

          if (target) {
            builder.addEdge(
              source,

              target,

              "structural",

              group,
            );
          }
        }
      }
    }
  }

  return {
    kind:
      "crystal-lattice",

    representation:
      "reference-geometry",

    description:
      "A configurable three-dimensional periodic reference lattice.",

    geometry:
      builder.build(),

    parameters: [
      geometryParameter(
        namespace,

        "Sites per Axis",

        "n",

        count,

        2,

        10,
      ),

      geometryParameter(
        namespace,

        "Normalized Lattice Spacing",

        "a",

        spacing,

        0.1,

        5,
      ),
    ],

    assumptions: [
      "Simple cubic periodic geometry.",

      "Uniform normalized lattice spacing.",
    ],

    limitations: [
      "Atomic species and bonding are unresolved.",

      "No experimentally measured lattice constants are assigned.",

      "Edges represent reference adjacency, not chemical bonds.",
    ],
  };
}


/* ==========================================================
   02 — ORBITAL SYSTEM

   r(θ) = a(1 - e²) / (1 + e cos θ)

   The central body is located at a focus.
   This is a geometric trajectory,
   not a time-integrated orbital solution.
========================================================== */

function createOrbitalGeometry(
  namespace: string,

  semiMajorAxis = 2.4,

  eccentricity = 0.3,

  inclination = 25,
): GeometryResult {
  semiMajorAxis = clamp(
    finite(semiMajorAxis, 2.4),

    0.5,

    10,
  );

  eccentricity = clamp(
    finite(eccentricity, 0.3),

    0,

    0.9,
  );

  inclination = clamp(
    finite(inclination, 25),

    -180,

    180,
  );

  const builder =
    new GeometryBuilder(namespace);

  const centralGroup =
    builder.addGroup(
      "Central Body",

      "volume",

      "Reference central body located at the orbital focus.",
    );

  addSphere(
    builder,

    [0, 0, 0],

    0.25,

    centralGroup,

    10,

    20,
  );

  const orbitGroup =
    builder.addGroup(
      "Orbital Trajectory",

      "trajectory",

      "Illustrative elliptical trajectory.",
    );

  const points: Vector3[] = [];

  const rotation =
    rotationMatrixX(
      inclination,
    );

  for (
    let i = 0;
    i < 160;
    i++
  ) {
    const theta =
      i / 160 * TAU;

    const radius =
      semiMajorAxis *
      (
        1 -
        eccentricity *
        eccentricity
      ) /
      (
        1 +
        eccentricity *
        Math.cos(theta)
      );

    points.push(
      transformPoint(
        [
          radius *
            Math.cos(theta),

          radius *
            Math.sin(theta),

          0,
        ],

        rotation,
      ),
    );
  }

  addPolyline(
    builder,

    points,

    orbitGroup,

    "trajectory",

    true,
  );

  const bodyGroup =
    builder.addGroup(
      "Orbiting Body",

      "volume",

      "Illustrative position along the trajectory.",
    );

  addSphere(
    builder,

    points[24],

    0.12,

    bodyGroup,

    8,

    16,
  );

  return {
    kind:
      "orbital-system",

    representation:
      "mathematical-illustration",

    description:
      "A focus-centered elliptical orbital reference geometry.",

    geometry:
      builder.build(),

    parameters: [
      geometryParameter(
        namespace,

        "Normalized Semi-major Axis",

        "a",

        semiMajorAxis,

        0.5,

        10,
      ),

      geometryParameter(
        namespace,

        "Eccentricity",

        "e",

        eccentricity,

        0,

        0.9,
      ),

      geometryParameter(
        namespace,

        "Inclination",

        "i",

        inclination,

        -180,

        180,

        "°",
      ),
    ],

    assumptions: [
      "Elliptical conic-section geometry.",

      "The central body is located at one focus.",
    ],

    limitations: [
      "No physical mass or gravitational parameter is assigned.",

      "Angular samples are not equal-time samples.",

      "No orbital stability or trajectory prediction is implied.",
    ],
  };
}


/* ==========================================================
   REGULAR SURFACE MESH
========================================================== */

function addSurfaceMesh(
  builder: GeometryBuilder,

  groupId: string,

  resolution: number,

  extent: number,

  evaluate: (
    x: number,
    y: number,
  ) => number,

  attributes: (
    x: number,
    y: number,
    z: number,
  ) => SpatialVertex["attributes"],
): void {
  const rows: string[][] = [];

  for (
    let i = 0;
    i <= resolution;
    i++
  ) {
    const row: string[] = [];

    for (
      let j = 0;
      j <= resolution;
      j++
    ) {
      const x =
        (
          j / resolution -
          0.5
        ) * extent;

      const y =
        (
          i / resolution -
          0.5
        ) * extent;

      const z =
        evaluate(x, y);

      row.push(
        builder.addVertex(
          [x, y, z],

          "surface",

          groupId,

          null,

          null,

          attributes(x, y, z),
        ),
      );
    }

    rows.push(row);
  }

  for (
    let i = 0;
    i <= resolution;
    i++
  ) {
    for (
      let j = 0;
      j <= resolution;
      j++
    ) {
      if (j < resolution) {
        builder.addEdge(
          rows[i][j],

          rows[i][j + 1],

          "field",

          groupId,
        );
      }

      if (i < resolution) {
        builder.addEdge(
          rows[i][j],

          rows[i + 1][j],

          "field",

          groupId,
        );
      }

      if (
        i < resolution &&
        j < resolution
      ) {
        builder.addFace(
          [
            rows[i][j],

            rows[i][j + 1],

            rows[i + 1][j],
          ],

          groupId,
        );

        builder.addFace(
          [
            rows[i][j + 1],

            rows[i + 1][j + 1],

            rows[i + 1][j],
          ],

          groupId,
        );
      }
    }
  }
}


/* ==========================================================
   03 — WAVE SURFACE

   z(x,y) = A sin(kx + φ)

   A normalized instantaneous scalar surface.
========================================================== */

function createWaveGeometry(
  namespace: string,

  amplitude = 0.55,

  wavelength = 1.5,

  phase = 0,
): GeometryResult {
  amplitude = clamp(
    finite(amplitude, 0.55),

    0.01,

    3,
  );

  wavelength = clamp(
    finite(wavelength, 1.5),

    0.2,

    8,
  );

  phase = clamp(
    finite(phase, 0),

    -360,

    360,
  );

  const builder =
    new GeometryBuilder(namespace);

  const group =
    builder.addGroup(
      "Harmonic Wave Surface",

      "field",

      "Normalized scalar harmonic-wave illustration.",
    );

  const k =
    TAU / wavelength;

  addSurfaceMesh(
    builder,

    group,

    36,

    5,

    (x) =>
      amplitude *
      Math.sin(
        k * x +
        radians(phase),
      ),

    (_x, _y, z) => ({
      scalarValue: z,

      physicalAmplitudeVerified: false,
    }),
  );

  return {
    kind:
      "wave-surface",

    representation:
      "mathematical-illustration",

    description:
      "A sampled harmonic-wave surface with configurable geometric amplitude, wavelength and phase.",

    geometry:
      builder.build(),

    parameters: [
      geometryParameter(
        namespace,

        "Normalized Amplitude",

        "A",

        amplitude,

        0.01,

        3,
      ),

      geometryParameter(
        namespace,

        "Normalized Wavelength",

        "λ",

        wavelength,

        0.2,

        8,
      ),

      geometryParameter(
        namespace,

        "Phase",

        "φ",

        phase,

        -360,

        360,

        "°",
      ),
    ],

    assumptions: [
      "Single scalar harmonic mode.",

      "Instantaneous normalized representation.",
    ],

    limitations: [
      "The physical wave type is not established by geometry.",

      "No frequency, propagation velocity or medium is assigned.",

      "No time evolution is calculated.",
    ],
  };
}


/* ==========================================================
   04 — AERODYNAMIC SYSTEM

   Symmetric NACA-style thickness reference.

   Streamlines are illustrative curves,
   not CFD results.
========================================================== */

function createAerodynamicGeometry(
  namespace: string,

  angle = 5,

  thickness = 0.12,

  span = 3,
): GeometryResult {
  angle = clamp(
    finite(angle, 5),

    -30,

    30,
  );

  thickness = clamp(
    finite(thickness, 0.12),

    0.04,

    0.3,
  );

  span = clamp(
    finite(span, 3),

    0.5,

    8,
  );

  const builder =
    new GeometryBuilder(namespace);

  const wingGroup =
    builder.addGroup(
      "Reference Wing",

      "surface",

      "Symmetric airfoil reference geometry.",
    );

  const sectionCount = 8;

  const chordSamples = 40;

  const upper: string[][] = [];

  const lower: string[][] = [];

  const rotation =
    rotationMatrixZ(angle);

  for (
    let section = 0;
    section <= sectionCount;
    section++
  ) {
    const z =
      (
        section / sectionCount -
        0.5
      ) * span;

    const upperRow: string[] = [];

    const lowerRow: string[] = [];

    for (
      let i = 0;
      i <= chordSamples;
      i++
    ) {
      const x =
        i / chordSamples;

      const yt =
        5 * thickness *
        (
          0.2969 * Math.sqrt(x) -

          0.1260 * x -

          0.3516 * x ** 2 +

          0.2843 * x ** 3 -

          0.1036 * x ** 4
        );

      const chord = 2;

      const upperPosition =
        transformPoint(
          [
            (x - 0.5) * chord,

            yt * chord,

            z,
          ],

          rotation,
        );

      const lowerPosition =
        transformPoint(
          [
            (x - 0.5) * chord,

            -yt * chord,

            z,
          ],

          rotation,
        );

      const upperId =
        builder.addVertex(
          upperPosition,

          "surface",

          wingGroup,
        );

      upperRow.push(upperId);

      if (
        i === 0 ||
        i === chordSamples
      ) {
        lowerRow.push(upperId);
      } else {
        lowerRow.push(
          builder.addVertex(
            lowerPosition,

            "surface",

            wingGroup,
          ),
        );
      }
    }

    upper.push(upperRow);

    lower.push(lowerRow);
  }

  function connectSurface(
    rows: string[][],

    reverse: boolean,
  ): void {
    for (
      let s = 0;
      s <= sectionCount;
      s++
    ) {
      for (
        let i = 0;
        i <= chordSamples;
        i++
      ) {
        if (i < chordSamples) {
          builder.addEdge(
            rows[s][i],

            rows[s][i + 1],

            "structural",

            wingGroup,
          );
        }

        if (s < sectionCount) {
          builder.addEdge(
            rows[s][i],

            rows[s + 1][i],

            "structural",

            wingGroup,
          );
        }

        if (
          s < sectionCount &&
          i < chordSamples
        ) {
          const a = rows[s][i];

          const b = rows[s][i + 1];

          const c = rows[s + 1][i];

          const d =
            rows[s + 1][i + 1];

          builder.addFace(
            reverse
              ? [a, b, c]
              : [a, c, b],

            wingGroup,
          );

          builder.addFace(
            reverse
              ? [b, d, c]
              : [b, c, d],

            wingGroup,
          );
        }
      }
    }
  }

  connectSurface(
    upper,

    false,
  );

  connectSurface(
    lower,

    true,
  );

  const flowGroup =
    builder.addGroup(
      "Illustrative Flow Paths",

      "trajectory",

      "Reference curves only; not calculated streamlines.",
    );

  for (
    let line = -4;
    line <= 4;
    line++
  ) {
    if (line === 0) {
      continue;
    }

    const points: Vector3[] = [];

    const baseline =
      line * 0.28;

    for (
      let i = 0;
      i <= 80;
      i++
    ) {
      const x =
        -3 + i / 80 * 6;

      const disturbance =
        Math.sign(line) *
        0.22 *
        Math.exp(-x * x * 1.5);

      points.push([
        x,

        baseline +
          disturbance,

        0,
      ]);
    }

    addPolyline(
      builder,

      points,

      flowGroup,

      "trajectory",
    );
  }

  return {
    kind:
      "aerodynamic-system",

    representation:
      "reference-geometry",

    description:
      "A configurable symmetric wing surface with illustrative surrounding flow paths.",

    geometry:
      builder.build(),

    parameters: [
      geometryParameter(
        namespace,

        "Reference Orientation",

        "α",

        angle,

        -30,

        30,

        "°",
      ),

      geometryParameter(
        namespace,

        "Thickness Ratio",

        "t/c",

        thickness,

        0.04,

        0.3,
      ),

      geometryParameter(
        namespace,

        "Normalized Span",

        "b",

        span,

        0.5,

        8,
      ),
    ],

    assumptions: [
      "Symmetric reference airfoil.",

      "Uniform chord and spanwise geometry.",
    ],

    limitations: [
      "The geometry is not reconstructed from the original NASA or research source.",

      "The displayed curves are not CFD-derived streamlines.",

      "No lift, drag, pressure or aerodynamic stability has been calculated.",

      "The wing surface is not a closed manufacturing solid.",
    ],
  };
}


/* ==========================================================
   05 — MECHANICAL SYSTEM

   Mass / spring / damper representation.
========================================================== */

function createMechanicalGeometry(
  namespace: string,

  displacement = 0,
): GeometryResult {
  displacement = clamp(
    finite(displacement, 0),

    -0.4,

    0.8,
  );

  const builder =
    new GeometryBuilder(namespace);

  const baseGroup =
    builder.addGroup(
      "Fixed Boundary",

      "boundary",

      "Reference mechanical support.",
    );

  addBox(
    builder,

    [0, -1.5, 0],

    [3, 0.2, 1.6],

    baseGroup,
  );

  const massGroup =
    builder.addGroup(
      "Moving Mass",

      "component",

      "Illustrative lumped mechanical mass.",
    );

  addBox(
    builder,

    [
      0,

      1 + displacement,

      0,
    ],

    [1.6, 0.7, 1.1],

    massGroup,
  );

  const springGroup =
    builder.addGroup(
      "Spring",

      "component",

      "Reference elastic element.",
    );

  const springPoints:
    Vector3[] = [];

  const springBottom = -1.35;

  const springTop =
    0.65 + displacement;

  for (
    let i = 0;
    i <= 160;
    i++
  ) {
    const progress =
      i / 160;

    const theta =
      progress *
      TAU *
      8;

    springPoints.push([
      -0.48 +
        0.16 *
        Math.cos(theta),

      springBottom +
        progress *
        (
          springTop -
          springBottom
        ),

      0.16 *
        Math.sin(theta),
    ]);
  }

  addPolyline(
    builder,

    springPoints,

    springGroup,
  );

  const damperGroup =
    builder.addGroup(
      "Damper",

      "component",

      "Reference dissipative element.",
    );

  addBox(
    builder,

    [0.48, -0.75, 0],

    [0.35, 0.8, 0.35],

    damperGroup,
  );

  addPolyline(
    builder,

    [
      [0.48, -1.35, 0],

      [0.48, -1.15, 0],
    ],

    damperGroup,
  );

  addPolyline(
    builder,

    [
      [0.48, -0.75, 0],

      [
        0.48,

        springTop,

        0,
      ],
    ],

    damperGroup,
  );

  return {
    kind:
      "mechanical-system",

    representation:
      "reference-geometry",

    description:
      "A spatial mass-spring-damper reference system.",

    geometry:
      builder.build(),

    parameters: [
      geometryParameter(
        namespace,

        "Normalized Displacement",

        "x",

        displacement,

        -0.4,

        0.8,
      ),
    ],

    assumptions: [
      "Lumped single-degree-of-freedom reference system.",

      "Illustrative spring and damper geometry.",
    ],

    limitations: [
      "No mass, stiffness or damping coefficient is assigned.",

      "Geometric displacement is not a calculated dynamic response.",

      "No stress or fatigue analysis has been performed.",
    ],
  };
}


/* ==========================================================
   06 — DIFFUSIVE SCALAR FIELD

   q(x,y) = exp[-(x² + y²)/(2σ²)]

   A normalized Gaussian illustration.
   It is not a calibrated diffusion solution.
========================================================== */

function createDiffusionGeometry(
  namespace: string,

  thermal: boolean,

  spread = 0.9,
): GeometryResult {
  spread = clamp(
    finite(spread, 0.9),

    0.2,

    3,
  );

  const builder =
    new GeometryBuilder(namespace);

  const group =
    builder.addGroup(
      thermal
        ? "Thermal Reference Field"
        : "Concentration Reference Field",

      "field",

      "Normalized Gaussian scalar distribution.",
    );

  addSurfaceMesh(
    builder,

    group,

    36,

    5,

    (x, y) =>
      1.8 *
      Math.exp(
        -(
          x * x +
          y * y
        ) /
        (
          2 *
          spread *
          spread
        ),
      ),

    (_x, _y, z) => ({
      normalizedScalar:
        z / 1.8,

      scalarType:
        thermal
          ? "temperature-reference"
          : "concentration-reference",

      calibrated: false,
    }),
  );

  return {
    kind:
      thermal
        ? "thermal-field"
        : "diffusion-field",

    representation:
      "mathematical-illustration",

    description:
      thermal

        ? "A normalized scalar surface illustrating spatial thermal distribution."

        : "A normalized scalar surface illustrating spatial concentration distribution.",

    geometry:
      builder.build(),

    parameters: [
      geometryParameter(
        namespace,

        "Normalized Distribution Width",

        "σ",

        spread,

        0.2,

        3,
      ),
    ],

    assumptions: [
      "Gaussian scalar distribution.",

      "Isotropic normalized spatial coordinates.",
    ],

    limitations: [
      "No measured temperature or concentration is assigned.",

      "No diffusion coefficient or elapsed time is established.",

      "The geometry does not solve a source-specific diffusion boundary-value problem.",
    ],
  };
}


/* ==========================================================
   07 — ELECTRICAL REFERENCE SYSTEM
========================================================== */

function createElectricalGeometry(
  namespace: string,
): GeometryResult {
  const builder =
    new GeometryBuilder(namespace);

  const sourceGroup =
    builder.addGroup(
      "Electrical Source",

      "component",

      "Reference excitation source.",
    );

  const resistorGroup =
    builder.addGroup(
      "Resistive Element",

      "component",

      "Reference electrical resistance.",
    );

  const capacitorGroup =
    builder.addGroup(
      "Capacitive Element",

      "component",

      "Reference electrical capacitance.",
    );

  const connectionGroup =
    builder.addGroup(
      "Circuit Topology",

      "line",

      "Illustrative series RC topology.",
    );

  addCircle(
    builder,

    [-1.7, 0, 0],

    0.4,

    sourceGroup,
  );

  addPolyline(
    builder,

    [
      [-1.85, 0.1, 0],

      [-1.55, 0.1, 0],
    ],

    sourceGroup,
  );

  addPolyline(
    builder,

    [
      [-1.7, -0.05, 0],

      [-1.7, 0.25, 0],
    ],

    sourceGroup,
  );

  const resistorPoints:
    Vector3[] = [];

  for (
    let i = 0;
    i <= 12;
    i++
  ) {
    resistorPoints.push([
      -0.8 +
        i / 12 * 1.6,

      1.1 +
        (
          i === 0 ||
          i === 12

            ? 0

            : i % 2 === 0

              ? 0.15

              : -0.15
        ),

      0,
    ]);
  }

  addPolyline(
    builder,

    resistorPoints,

    resistorGroup,
  );

  addBox(
    builder,

    [1.7, 0.12, 0],

    [0.85, 0.06, 0.65],

    capacitorGroup,
  );

  addBox(
    builder,

    [1.7, -0.12, 0],

    [0.85, 0.06, 0.65],

    capacitorGroup,
  );

  addPolyline(
    builder,

    [
      [-1.7, 0.4, 0],

      [-1.7, 1.1, 0],

      [-0.8, 1.1, 0],
    ],

    connectionGroup,

    "functional",
  );

  addPolyline(
    builder,

    [
      [0.8, 1.1, 0],

      [1.7, 1.1, 0],

      [1.7, 0.15, 0],
    ],

    connectionGroup,

    "functional",
  );

  addPolyline(
    builder,

    [
      [1.7, -0.15, 0],

      [1.7, -1.1, 0],

      [-1.7, -1.1, 0],

      [-1.7, -0.4, 0],
    ],

    connectionGroup,

    "functional",
  );

  return {
    kind:
      "electrical-system",

    representation:
      "reference-geometry",

    description:
      "An illustrative electrical RC reference arrangement.",

    geometry:
      builder.build(),

    parameters: [],

    assumptions: [
      "Reference source, resistor and capacitor arrangement.",
    ],

    limitations: [
      "Visual connections are not an executable circuit netlist.",

      "No resistance, capacitance or voltage is assigned.",

      "No electrical response or safety assessment has been calculated.",
    ],
  };
}


/* ==========================================================
   08 — QUANTUM REFERENCE

   A scalar Gaussian amplitude illustration.

   Not an atomic orbital or verified
   quantum-state reconstruction.
========================================================== */

function createQuantumGeometry(
  namespace: string,
): GeometryResult {
  const builder =
    new GeometryBuilder(namespace);

  const group =
    builder.addGroup(
      "Reference Amplitude Field",

      "field",

      "Illustrative normalized scalar amplitude.",
    );

  addSurfaceMesh(
    builder,

    group,

    32,

    5,

    (x, y) =>
      Math.exp(
        -(
          x * x +
          y * y
        ),
      ) *
      Math.cos(3 * x),

    (_x, _y, z) => ({
      illustrativeAmplitude: z,

      quantumStateVerified: false,
    }),
  );

  return {
    kind:
      "quantum-reference",

    representation:
      "mathematical-illustration",

    description:
      "A Gaussian-modulated scalar amplitude illustration.",

    geometry:
      builder.build(),

    parameters: [],

    assumptions: [
      "Illustrative real-valued scalar amplitude.",
    ],

    limitations: [
      "Not a normalized quantum state.",

      "No Hamiltonian or eigenstate has been established.",

      "No measured probability density is represented.",
    ],
  };
}


/* ==========================================================
   09 — BIOLOGICAL REFERENCE
========================================================== */

function createBiologicalGeometry(
  namespace: string,
): GeometryResult {
  const builder =
    new GeometryBuilder(namespace);

  const boundaryGroup =
    builder.addGroup(
      "Outer Compartment",

      "boundary",

      "Illustrative biological compartment boundary.",
    );

  addSphere(
    builder,

    [0, 0, 0],

    1.8,

    boundaryGroup,

    14,

    28,
  );

  const innerGroup =
    builder.addGroup(
      "Internal Compartment",

      "volume",

      "Illustrative internal biological compartment.",
    );

  addSphere(
    builder,

    [0.2, 0.1, 0],

    0.65,

    innerGroup,

    10,

    20,
  );

  const transportGroup =
    builder.addGroup(
      "Candidate Transport Paths",

      "trajectory",

      "Abstract paths between internal and external regions.",
    );

  for (
    let i = 0;
    i < 8;
    i++
  ) {
    const theta =
      i / 8 * TAU;

    const direction: Vector3 = [
      Math.cos(theta),

      Math.sin(theta),

      0.2 *
        Math.sin(theta * 2),
    ];

    addPolyline(
      builder,

      [
        scaleVector(
          direction,
          0.8,
        ),

        scaleVector(
          direction,
          1.25,
        ),

        scaleVector(
          direction,
          1.8,
        ),
      ],

      transportGroup,

      "reference",
    );
  }

  return {
    kind:
      "biological-system",

    representation:
      "reference-geometry",

    description:
      "An abstract compartmental biological reference geometry.",

    geometry:
      builder.build(),

    parameters: [],

    assumptions: [
      "Simplified nested compartment geometry.",
    ],

    limitations: [
      "No anatomical or cellular identity is established.",

      "No biological transport rate is assigned.",

      "No therapeutic or biological effect is inferred.",
    ],
  };
}


/* ==========================================================
   10 — NETWORK REFERENCE

   Deterministic spherical node layout.
========================================================== */

function createNetworkGeometry(
  namespace: string,

  count = 24,
): GeometryResult {
  count = Math.round(
    clamp(
      finite(count, 24),

      4,

      120,
    ),
  );

  const builder =
    new GeometryBuilder(namespace);

  const group =
    builder.addGroup(
      "Reference Network",

      "component",

      "Deterministic spatial network illustration.",
    );

  const goldenAngle =
    Math.PI *
    (
      3 -
      Math.sqrt(5)
    );

  const positions:
    Vector3[] = [];

  const ids: string[] = [];

  for (
    let i = 0;
    i < count;
    i++
  ) {
    const y =
      1 -
      (
        i /
        (count - 1)
      ) * 2;

    const radius =
      Math.sqrt(
        Math.max(
          0,
          1 - y * y,
        ),
      );

    const theta =
      goldenAngle * i;

    const position: Vector3 = [
      Math.cos(theta) *
        radius * 2,

      y * 2,

      Math.sin(theta) *
        radius * 2,
    ];

    positions.push(position);

    ids.push(
      builder.addVertex(
        position,

        "component",

        group,

        `Node ${i + 1}`,

        null,

        {
          illustrativeNode: true,
        },
      ),
    );
  }

  const connected =
    new Set<string>();

  for (
    let i = 0;
    i < count;
    i++
  ) {
    const nearest =
      positions.map(
        (position, index) => ({
          index,

          distance:
            distanceBetween(
              positions[i],
              position,
            ),
        }),
      )
      .filter(
        (item) =>
          item.index !== i,
      )
      .sort(
        (a, b) =>
          a.distance -
          b.distance ||

          a.index -
          b.index,
      )
      .slice(0, 3);

    for (const item of nearest) {
      const key = [
        i,
        item.index,
      ].sort(
        (a, b) => a - b,
      ).join(":");

      if (connected.has(key)) {
        continue;
      }

      connected.add(key);

      builder.addEdge(
        ids[i],

        ids[item.index],

        "reference",

        group,
      );
    }
  }

  return {
    kind:
      "network-system",

    representation:
      "functional-topology",

    description:
      "A configurable three-dimensional reference network.",

    geometry:
      builder.build(),

    parameters: [
      geometryParameter(
        namespace,

        "Node Count",

        "N",

        count,

        4,

        120,
      ),
    ],

    assumptions: [
      "Deterministic spherical node placement.",

      "Nearest-neighbor reference connections.",
    ],

    limitations: [
      "Topology is illustrative and not reconstructed from source data.",

      "No communication, transport or electrical capacity is assigned.",

      "Network reliability is not established.",
    ],
  };
}


/* ==========================================================
   11 — ENERGY SYSTEM
========================================================== */

function createEnergyGeometry(
  namespace: string,
): GeometryResult {
  const builder =
    new GeometryBuilder(namespace);

  const definitions: {
    name: string;

    position: Vector3;

    size: Vector3;
  }[] = [
    {
      name:
        "Energy Input",

      position:
        [-2, 0, 0],

      size:
        [0.8, 0.8, 0.8],
    },

    {
      name:
        "Conversion",

      position:
        [0, 0, 0],

      size:
        [1.1, 1.1, 1.1],
    },

    {
      name:
        "Useful Output",

      position:
        [2, 0.7, 0],

      size:
        [0.8, 0.8, 0.8],
    },

    {
      name:
        "Loss Path",

      position:
        [2, -0.9, 0],

      size:
        [0.7, 0.7, 0.7],
    },
  ];

  const ids: string[] = [];

  for (const item of definitions) {
    const group =
      builder.addGroup(
        item.name,

        "component",

        "Illustrative energy-system function.",
      );

    addBox(
      builder,

      item.position,

      item.size,

      group,
    );

    ids.push(
      builder.addVertex(
        item.position,

        "component",

        group,

        item.name,
      ),
    );
  }

  builder.addEdge(
    ids[0],

    ids[1],

    "functional",

    null,

    "Input",

    true,
  );

  builder.addEdge(
    ids[1],

    ids[2],

    "functional",

    null,

    "Useful Output",

    true,
  );

  builder.addEdge(
    ids[1],

    ids[3],

    "functional",

    null,

    "Loss",

    true,
  );

  return {
    kind:
      "energy-system",

    representation:
      "functional-topology",

    description:
      "An abstract energy-conversion and loss-path architecture.",

    geometry:
      builder.build(),

    parameters: [],

    assumptions: [
      "Defined input, conversion, useful output and loss functions.",
    ],

    limitations: [
      "No energy flow magnitude is assigned.",

      "No efficiency or thermodynamic performance is established.",

      "The diagram does not constitute a closed energy balance.",
    ],
  };
}


/* ==========================================================
   FUNCTIONAL ARCHITECTURE

   Preserve actual Discovery structure IDs
   and connection references.
========================================================== */

function createDiscoveryTopology(
  namespace: string,

  discovery: ScientificDiscovery,
): GeometryResult {
  const builder =
    new GeometryBuilder(namespace);

  const structures =
    discovery.structures.slice(
      0,

      SPATIAL_CONFIG.maximumGroups,
    );

  const anchors =
    new Map<string, string>();

  const count =
    structures.length;

  const radius =
    Math.max(
      1.4,

      Math.sqrt(count) * 0.55,
    );

  for (
    let i = 0;
    i < count;
    i++
  ) {
    const structure =
      structures[i];

    const theta =
      i /
      Math.max(1, count) *
      TAU;

    const position: Vector3 =
      count === 1

        ? [0, 0, 0]

        : [
            radius *
              Math.cos(theta),

            0,

            radius *
              Math.sin(theta),
          ];

    const group =
      builder.addGroup(
        structure.name,

        "component",

        structure.role,

        structure.id,
      );

    addBox(
      builder,

      position,

      [0.5, 0.5, 0.5],

      group,

      structure.id,
    );

    anchors.set(
      structure.id,

      builder.addVertex(
        position,

        "component",

        group,

        structure.name,

        structure.id,
      ),
    );
  }

  for (
    const connection
    of discovery.connections
  ) {
    const source =
      anchors.get(
        connection.sourceId,
      );

    const target =
      anchors.get(
        connection.targetId,
      );

    if (!source || !target) {
      continue;
    }

    builder.addEdge(
      source,

      target,

      "reference",

      null,

      connection.relationship,
    );
  }

  return {
    kind:
      "functional-architecture",

    representation:
      "functional-topology",

    description:
      "A spatial representation of the Discovery structure and reference connections.",

    geometry:
      builder.build(),

    parameters: [],

    assumptions: [
      "Component placement is a visualization layout.",
    ],

    limitations: [
      "Component dimensions are illustrative.",

      "Reference relationships are not verified physical interfaces.",
    ],
  };
}


/* ==========================================================
   DISCOVERY GEOMETRY DISPATCH
========================================================== */

function createDiscoveryGeometry(
  namespace: string,

  discovery: ScientificDiscovery,
): GeometryResult {
  const family =
    discovery.model?.family ||
    "none";

  switch (family) {
    case "crystal-lattice":
      return createCrystalGeometry(
        namespace,
      );

    case "two-body-orbit":
      return createOrbitalGeometry(
        namespace,
      );

    case "harmonic-wave":
      return createWaveGeometry(
        namespace,
      );

    case "aerodynamic-reference":
      return createAerodynamicGeometry(
        namespace,
      );

    case "damped-oscillator":
      return createMechanicalGeometry(
        namespace,
      );

    case "thermal-diffusion":
      return createDiffusionGeometry(
        namespace,
        true,
      );

    case "mass-diffusion":
      return createDiffusionGeometry(
        namespace,
        false,
      );

    case "rc-circuit":
      return createElectricalGeometry(
        namespace,
      );

    case "quantum-reference":
      return createQuantumGeometry(
        namespace,
      );

    case "biological-reference":
      return createBiologicalGeometry(
        namespace,
      );

    case "network-reference":
      return createNetworkGeometry(
        namespace,
      );

    case "energy-balance":
      return createEnergyGeometry(
        namespace,
      );

    default:
      return createDiscoveryTopology(
        namespace,

        discovery,
      );
  }
}


/* ==========================================================
   INVENTION ARCHITECTURE

   Preserve actual Invention components,
   source identifiers and interfaces.

   Source groups are spatially separated.
   Proposed components occupy a central
   investigation region.
========================================================== */

function createInventionGeometry(
  namespace: string,

  invention: ScientificInvention,
): GeometryResult {
  const builder =
    new GeometryBuilder(namespace);

  const components =
    invention.architecture.components;

  const interfaces =
    invention.architecture.interfaces;

  const sourceIds =
    unique(
      components
        .map(
          (component) =>
            component.discoveryId,
        )
        .filter(
          (
            id,
          ): id is string =>
            id !== null,
        ),
    );

  const sourceCenters =
    new Map<string, Vector3>();

  const groupRadius =
    Math.max(
      2.8,

      sourceIds.length * 1.3,
    );

  for (
    let i = 0;
    i < sourceIds.length;
    i++
  ) {
    const theta =
      i /
      Math.max(
        1,
        sourceIds.length,
      ) * TAU;

    sourceCenters.set(
      sourceIds[i],

      [
        groupRadius *
          Math.cos(theta),

        0,

        groupRadius *
          Math.sin(theta),
      ],
    );
  }

  const anchors =
    new Map<string, string>();

  const sourceGroups =
    new Map<string, string>();

  for (const sourceId of sourceIds) {
    const source =
      invention.sources.find(
        (item) =>
          item.discoveryId ===
          sourceId,
      );

    sourceGroups.set(
      sourceId,

      builder.addGroup(
        source?.title ||
          "Source System",

        "volume",

        "Discovery-derived reference system.",

        sourceId,
      ),
    );
  }

  const proposedGroup =
    builder.addGroup(
      "Genesis Proposed Architecture",

      "volume",

      "Unverified investigation and integration components.",

      invention.id,
    );

  const localCounts =
    new Map<string, number>();

  const localTotals =
    new Map<string, number>();

  for (const component of components) {
    const key =
      component.discoveryId ||
      "genesis";

    localTotals.set(
      key,

      (
        localTotals.get(key) ||
        0
      ) + 1,
    );
  }

  for (const component of components) {
    const key =
      component.discoveryId ||
      "genesis";

    const index =
      localCounts.get(key) ||
      0;

    localCounts.set(
      key,

      index + 1,
    );

    const total =
      localTotals.get(key) ||
      1;

    const center =
      component.discoveryId

        ? sourceCenters.get(
            component.discoveryId,
          ) || vector()

        : vector();

    const columns =
      Math.max(
        1,

        Math.ceil(
          Math.sqrt(total),
        ),
      );

    const rows =
      Math.ceil(
        total / columns,
      );

    const column =
      index % columns;

    const row =
      Math.floor(
        index / columns,
      );

    const position: Vector3 =
      addVectors(
        center,

        [
          (
            column -
            (columns - 1) / 2
          ) * 0.85,

          (
            row -
            (rows - 1) / 2
          ) * 0.85,

          component.origin ===
            "genesis-proposal"

            ? 0.5

            : 0,
        ],
      );

    const parentId =
      component.discoveryId

        ? sourceGroups.get(
            component.discoveryId,
          ) || null

        : proposedGroup;

    const group =
      builder.addGroup(
        component.name,

        "component",

        component.description,

        component.id,

        parentId,
      );

    const size: Vector3 =
      component.role ===
        "transformation"

        ? [0.65, 0.65, 0.65]

        : component.role ===
            "measurement"

          ? [0.45, 0.45, 0.45]

          : [0.5, 0.5, 0.5];

    addBox(
      builder,

      position,

      size,

      group,

      component.id,
    );

    anchors.set(
      component.id,

      builder.addVertex(
        position,

        "component",

        group,

        component.name,

        component.id,

        {
          role:
            component.role,

          origin:
            component.origin,

          physicallyVerified: false,
        },
      ),
    );
  }

  for (const connection of interfaces) {
    const source =
      anchors.get(
        connection.sourceComponentId,
      );

    const target =
      anchors.get(
        connection.targetComponentId,
      );

    if (!source || !target) {
      continue;
    }

    builder.addEdge(
      source,

      target,

      connection.origin ===
        "genesis-proposal"

        ? "proposed-interface"

        : "reference",

      null,

      connection.name,

      true,

      connection.id,
    );
  }

  return {
    kind:
      "integrated-architecture",

    representation:
      "functional-topology",

    description:
      invention.objective,

    geometry:
      builder.build(),

    parameters: [],

    assumptions: [
      ...invention.architecture.assumptions,

      "Spatial placement is an illustrative architecture layout.",
    ],

    limitations: [
      ...invention.architecture.limitations,

      "Component geometry does not represent verified manufacturing dimensions.",

      "Interface lines preserve proposed logical relationships, not verified physical connections.",

      "No coupled governing model is inferred from spatial adjacency.",
    ],
  };
}


/* ==========================================================
   SOURCE CONVERSION
========================================================== */

function discoverySource(
  discovery: ScientificDiscovery,
): SpatialSource {
  return {
    id:
      discovery.id,

    fingerprint:
      discovery.fingerprint,

    title:
      discovery.title,

    kind:
      "discovery",

    signalIds:
      unique(
        discovery.evidence.map(
          (item) =>
            item.signalId,
        ),
      ),

    urls:
      unique(
        discovery.evidence
          .map(
            (item) =>
              item.url,
          )
          .filter(
            (url): url is string =>
              typeof url === "string" &&
              url.length > 0,
          ),
      ),
  };
}

function inventionSource(
  invention: ScientificInvention,
): SpatialSource {
  return {
    id:
      invention.id,

    fingerprint:
      invention.fingerprint,

    title:
      invention.title,

    kind:
      "invention",

    signalIds:
      unique(
        invention.evidence.map(
          (item) =>
            item.signalId,
        ),
      ),

    urls:
      unique(
        invention.evidence
          .map(
            (item) =>
              item.url,
          )
          .filter(
            (url): url is string =>
              typeof url === "string" &&
              url.length > 0,
          ),
      ),
  };
}


/* ==========================================================
   PHYSICAL REFERENCE PARAMETERS

   Values remain unresolved.

   No measured physical quantity is
   inferred from visual dimensions.
========================================================== */

function discoveryParameters(
  namespace: string,

  discovery: ScientificDiscovery,
): SpatialParameter[] {
  return discovery.variables.map(
    (variable) => ({
      id: stableId(
        namespace,

        "physical-variable",

        variable.id,
      ),

      name:
        variable.name,

      symbol:
        variable.symbol,

      value:
        null,

      unit:
        variable.unit,

      minimum:
        null,

      maximum:
        null,

      role:
        "physical-reference",

      origin:
        "source-reference",

      sourceVariableId:
        variable.id,

      physicallyValidated:
        false,
    }),
  );
}

function inventionParameters(
  namespace: string,

  invention: ScientificInvention,
): SpatialParameter[] {
  return invention.variables.map(
    (variable) => ({
      id: stableId(
        namespace,

        "physical-variable",

        variable.id,
      ),

      name:
        variable.name,

      symbol:
        variable.symbol,

      value:
        variable.value,

      unit:
        variable.unit,

      minimum:
        null,

      maximum:
        null,

      role:
        "physical-reference",

      origin:
        "source-reference",

      sourceVariableId:
        variable.id,

      physicallyValidated:
        false,
    }),
  );
}


/* ==========================================================
   SPATIAL OBJECT CONSTRUCTION
========================================================== */

function finalizeSpatialObject(
  body: Omit<
    SpatialObject,
    "fingerprint"
  >,
): SpatialObject {
  const object: SpatialObject = {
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

export function createSpatialObjectFromDiscovery(
  discovery: ScientificDiscovery,
): SpatialObject {
  const id = stableId(
    "genesis-spatial-discovery",

    discovery.id,
  );

  const result =
    createDiscoveryGeometry(
      id,

      discovery,
    );

  const family =
    discovery.model?.family ||
    "none";

  const modelFamilies:
    ModelFamily[] =
      family === "none"

        ? []

        : [family];

  const simulationCandidate =
    Boolean(
      discovery.capabilities.simulate &&

      discovery.model
        ?.referenceExperimentAvailable,
    );

  const transform =
    createSpatialTransform();

  return finalizeSpatialObject({
    schemaVersion: 1,

    engineVersion:
      SPATIAL_CONFIG.engineVersion,

    id,

    title:
      discovery.title,

    kind:
      result.kind,

    origin:
      "discovery",

    representation:
      result.representation,

    description:
      result.description,

    coordinateSystem:
      "cartesian-right-handed",

    coordinateUnit:
      "normalized",

    sources: [
      discoverySource(
        discovery,
      ),
    ],

    modelFamilies,

    geometry:
      result.geometry,

    parameters: [
      ...result.parameters,

      ...discoveryParameters(
        id,

        discovery,
      ),
    ].slice(
      0,

      SPATIAL_CONFIG.maximumParameters,
    ),

    bounds:
      calculateSpatialBounds(
        result.geometry.vertices,
      ),

    transform,

    transformationMatrix:
      createTransformationMatrix(
        transform,
      ),

    assumptions:
      unique(
        result.assumptions,
      ),

    limitations:
      unique([
        ...result.limitations,

        ...discovery.limitations,

        "Normalized visual coordinates are not physical measurements.",
      ]),

    capabilities: {
      render:
        result.geometry.vertices.length > 0,

      transform:
        result.geometry.vertices.length > 0,

      simulate:
        simulationCandidate,

      synthesize:
        result.geometry.vertices.length > 0,

      archive:
        true,
    },

    simulation: {
      referenceModelFamilies:
        modelFamilies,

      referenceExperimentCandidate:
        simulationCandidate,

      integratedModelAvailable:
        false,

      executable:
        false,

      sourceCalibrated:
        false,
    },

    geometryVerified:
      false,

    physicallyValidated:
      false,

    engineeringValidated:
      false,
  });
}

export function createSpatialObjectFromInvention(
  invention: ScientificInvention,
): SpatialObject {
  const id = stableId(
    "genesis-spatial-invention",

    invention.id,
  );

  const result =
    createInventionGeometry(
      id,

      invention,
    );

  const transform =
    createSpatialTransform();

  const sources:
    SpatialSource[] = [
      inventionSource(
        invention,
      ),

      ...invention.sources.map(
        (source): SpatialSource => ({
          id:
            source.discoveryId,

          fingerprint:
            source.discoveryFingerprint,

          title:
            source.title,

          kind:
            "discovery",

          signalIds:
            unique(
              source.evidence.map(
                (item) =>
                  item.signalId,
              ),
            ),

          urls:
            unique(
              source.evidence
                .map(
                  (item) =>
                    item.url,
                )
                .filter(
                  (
                    url,
                  ): url is string =>
                    typeof url ===
                      "string" &&

                    url.length > 0,
                ),
            ),
        }),
      ),
    ];

  return finalizeSpatialObject({
    schemaVersion: 1,

    engineVersion:
      SPATIAL_CONFIG.engineVersion,

    id,

    title:
      invention.title,

    kind:
      result.kind,

    origin:
      "invention",

    representation:
      result.representation,

    description:
      result.description,

    coordinateSystem:
      "cartesian-right-handed",

    coordinateUnit:
      "normalized",

    sources,

    modelFamilies:
      unique(
        invention.simulation
          .referenceModelFamilies,
      ),

    geometry:
      result.geometry,

    parameters:
      inventionParameters(
        id,

        invention,
      ).slice(
        0,

        SPATIAL_CONFIG.maximumParameters,
      ),

    bounds:
      calculateSpatialBounds(
        result.geometry.vertices,
      ),

    transform,

    transformationMatrix:
      createTransformationMatrix(
        transform,
      ),

    assumptions:
      unique(
        result.assumptions,
      ),

    limitations:
      unique([
        ...result.limitations,

        ...invention.limitations,
      ]),

    capabilities: {
      render:
        result.geometry.vertices.length > 0,

      transform:
        result.geometry.vertices.length > 0,

      simulate:
        invention.simulation
          .referenceExperimentCandidate,

      synthesize:
        result.geometry.vertices.length > 0,

      archive:
        true,
    },

    simulation: {
      referenceModelFamilies:
        unique(
          invention.simulation
            .referenceModelFamilies,
        ),

      referenceExperimentCandidate:
        invention.simulation
          .referenceExperimentCandidate,

      integratedModelAvailable:
        false,

      executable:
        false,

      sourceCalibrated:
        false,
    },

    geometryVerified:
      false,

    physicallyValidated:
      false,

    engineeringValidated:
      false,
  });
}


/* ==========================================================
   GEOMETRY TRANSFORMATION

   Original geometry is preserved.

   The transformation is stored separately.
========================================================== */

export function transformSpatialObject(
  object: SpatialObject,

  transform: SpatialTransform,
): SpatialObject {
  const matrix =
    createTransformationMatrix(
      transform,
    );

  const {
    fingerprint: _fingerprint,

    ...body
  } = object;

  return finalizeSpatialObject({
    ...body,

    transform: {
      translation: [
        ...transform.translation,
      ],

      rotation: [
        ...transform.rotation,
      ],

      scale: [
        ...transform.scale,
      ],
    },

    transformationMatrix:
      matrix,
  });
}

export function getTransformedGeometry(
  object: SpatialObject,
): SpatialGeometry {
  const geometry =
    cloneGeometry(
      object.geometry,
    );

  for (const vertex of geometry.vertices) {
    vertex.position =
      transformPoint(
        vertex.position,

        object.transformationMatrix,
      );
  }

  const vertices =
    new Map(
      geometry.vertices.map(
        (vertex) => [
          vertex.id,

          vertex,
        ],
      ),
    );

  for (const face of geometry.faces) {
    const a =
      vertices.get(
        face.vertexIds[0],
      );

    const b =
      vertices.get(
        face.vertexIds[1],
      );

    const c =
      vertices.get(
        face.vertexIds[2],
      );

    if (!a || !b || !c) {
      throw new Error(
        "Invalid transformed face.",
      );
    }

    face.normal =
      normalizeVector(
        crossProduct(
          subtractVectors(
            b.position,
            a.position,
          ),

          subtractVectors(
            c.position,
            a.position,
          ),
        ),
      );
  }

  return geometry;
}

export function getWorldBounds(
  object: SpatialObject,
): SpatialBounds {
  return calculateSpatialBounds(
    getTransformedGeometry(
      object,
    ).vertices,
  );
}


/* ==========================================================
   GEOMETRY RECONFIGURATION

   Only supported illustrative geometry
   parameters are modified.

   Physical reference variables remain
   independent and unvalidated.
========================================================== */

export function reconfigureSpatialGeometry(
  object: SpatialObject,

  values: Record<string, number>,
): SpatialObject {
  if (
    object.origin !==
    "discovery"
  ) {
    throw new Error(
      "Direct parametric regeneration is available only for supported discovery geometries.",
    );
  }

  const geometryParameters =
    object.parameters.filter(
      (parameter) =>
        parameter.role ===
        "geometry",
    );

  for (const key of Object.keys(values)) {
    if (
      !geometryParameters.some(
        (parameter) =>
          parameter.symbol === key,
      )
    ) {
      throw new Error(
        `Unsupported geometry parameter: ${key}`,
      );
    }

    if (
      !Number.isFinite(
        values[key],
      )
    ) {
      throw new Error(
        `Invalid geometry parameter: ${key}`,
      );
    }
  }

  function value(
    symbol: string,

    fallback: number,
  ): number {
    return (
      values[symbol] ??

      geometryParameters.find(
        (parameter) =>
          parameter.symbol === symbol,
      )?.value ??

      fallback
    );
  }

  let result: GeometryResult;

  switch (object.kind) {
    case "crystal-lattice":
      result =
        createCrystalGeometry(
          object.id,

          value("n", 4),

          value("a", 0.8),
        );

      break;

    case "orbital-system":
      result =
        createOrbitalGeometry(
          object.id,

          value("a", 2.4),

          value("e", 0.3),

          value("i", 25),
        );

      break;

    case "wave-surface":
      result =
        createWaveGeometry(
          object.id,

          value("A", 0.55),

          value("λ", 1.5),

          value("φ", 0),
        );

      break;

    case "aerodynamic-system":
      result =
        createAerodynamicGeometry(
          object.id,

          value("α", 5),

          value("t/c", 0.12),

          value("b", 3),
        );

      break;

    case "mechanical-system":
      result =
        createMechanicalGeometry(
          object.id,

          value("x", 0),
        );

      break;

    case "thermal-field":
      result =
        createDiffusionGeometry(
          object.id,

          true,

          value("σ", 0.9),
        );

      break;

    case "diffusion-field":
      result =
        createDiffusionGeometry(
          object.id,

          false,

          value("σ", 0.9),
        );

      break;

    case "network-system":
      result =
        createNetworkGeometry(
          object.id,

          value("N", 24),
        );

      break;

    default:
      throw new Error(
        "This geometry does not support parametric regeneration.",
      );
  }

  const {
    fingerprint: _fingerprint,

    ...body
  } = object;

  return finalizeSpatialObject({
    ...body,

    geometry:
      result.geometry,

    parameters: [
      ...result.parameters.map(
        (parameter): SpatialParameter => ({
          ...parameter,

          origin:
            Object.prototype.hasOwnProperty.call(
              values,

              parameter.symbol,
            )

              ? "user-configuration"

              : geometryParameters.find(
                  (previous) =>
                    previous.symbol ===
                    parameter.symbol,
                )?.origin ||

                parameter.origin,
        }),
      ),

      ...object.parameters.filter(
        (parameter) =>
          parameter.role !==
          "geometry",
      ),
    ].slice(
      0,

      SPATIAL_CONFIG.maximumParameters,
    ),

    bounds:
      calculateSpatialBounds(
        result.geometry.vertices,
      ),
  });
}


/* ==========================================================
   CAMERA
========================================================== */

export function createSpatialCamera():
  SpatialCamera {
  return {
    rotation: [
      25,
      35,
      0,
    ],

    zoom: 1,

    target: null,

    projection:
      "orthographic",

    distance: 4,

    fieldOfView: 45,
  };
}

export function createSpatialViewport():
  SpatialViewport {
  return {
    width:
      SPATIAL_CONFIG.defaultViewportWidth,

    height:
      SPATIAL_CONFIG.defaultViewportHeight,

    padding:
      SPATIAL_CONFIG.defaultPadding,
  };
}


/* ==========================================================
   SPATIAL PROJECTION

   Renderer-independent projection.

   Supports SVG / Canvas integration.

   Perspective projection discards
   primitives crossing the near plane.
   Full geometric clipping is deferred.
========================================================== */

export function projectSpatialObject(
  object: SpatialObject,

  camera: SpatialCamera =
    createSpatialCamera(),

  viewport: SpatialViewport =
    createSpatialViewport(),
): SpatialProjection {
  if (
    !isFiniteVector(
      camera.rotation,
    ) ||

    (
      camera.target !== null &&

      !isFiniteVector(
        camera.target,
      )
    )
  ) {
    throw new Error(
      "Invalid spatial camera.",
    );
  }

  const width =
    clamp(
      finite(
        viewport.width,
        800,
      ),

      100,

      8192,
    );

  const height =
    clamp(
      finite(
        viewport.height,
        600,
      ),

      100,

      8192,
    );

  const padding =
    clamp(
      finite(
        viewport.padding,
        48,
      ),

      0,

      Math.min(
        width,
        height,
      ) * 0.4,
    );

  const zoom =
    clamp(
      finite(camera.zoom, 1),

      0.05,

      20,
    );

  const geometry =
    getTransformedGeometry(
      object,
    );

  const bounds =
    calculateSpatialBounds(
      geometry.vertices,
    );

  const target =
    camera.target ||
    bounds.center;

  const cameraRotation =
    createTransformationMatrix({
      translation:
        [0, 0, 0],

      rotation:
        camera.rotation,

      scale:
        [1, 1, 1],
    });

  const radius =
    Math.max(
      bounds.radius,

      SPATIAL_CONFIG.epsilon,
    );

  const availableWidth =
    width - padding * 2;

  const availableHeight =
    height - padding * 2;

  const orthographicScale =
    Math.min(
      availableWidth,

      availableHeight,
    ) /
    (radius * 2) *
    zoom;

  const distance =
    radius *
    clamp(
      finite(
        camera.distance,
        4,
      ),

      1.1,

      100,
    );

  const fieldOfView =
    radians(
      clamp(
        finite(
          camera.fieldOfView,
          45,
        ),

        10,

        120,
      ),
    );

  const focalLength =
    Math.min(
      availableWidth,

      availableHeight,
    ) /
    (
      2 *
      Math.tan(
        fieldOfView / 2,
      )
    );

  const projected:
    ProjectedVertex[] = [];

  const vertexMap =
    new Map<
      string,
      ProjectedVertex
    >();

  for (const vertex of geometry.vertices) {
    const local =
      subtractVectors(
        vertex.position,

        target,
      );

    const position =
      transformPoint(
        local,

        cameraRotation,
      );

    const depth =
      position[2];

    let visible = true;

    let scale =
      orthographicScale;

    if (
      camera.projection ===
      "perspective"
    ) {
      const cameraDepth =
        distance - depth;

      if (
        cameraDepth <=
        radius * 0.001
      ) {
        visible = false;
      } else {
        scale =
          focalLength /
          cameraDepth *
          zoom;
      }
    }

    const x =
      width / 2 +
      position[0] * scale;

    const y =
      height / 2 -
      position[1] * scale;

    const item: ProjectedVertex = {
      id:
        vertex.id,

      x:
        round(x),

      y:
        round(y),

      depth,

      visible:
        visible &&
        Number.isFinite(x) &&
        Number.isFinite(y),

      primitive:
        vertex.primitive,

      label:
        vertex.label,

      groupId:
        vertex.groupId,
    };

    projected.push(item);

    vertexMap.set(
      item.id,

      item,
    );
  }

  const edges:
    ProjectedEdge[] = [];

  for (const edge of geometry.edges) {
    const source =
      vertexMap.get(
        edge.sourceId,
      );

    const target =
      vertexMap.get(
        edge.targetId,
      );

    if (
      !source ||

      !target ||

      !source.visible ||

      !target.visible
    ) {
      continue;
    }

    edges.push({
      id:
        edge.id,

      source: [
        source.x,
        source.y,
      ],

      target: [
        target.x,
        target.y,
      ],

      depth:
        (
          source.depth +
          target.depth
        ) / 2,

      kind:
        edge.kind,

      label:
        edge.label,

      directed:
        edge.directed,

      groupId:
        edge.groupId,
    });
  }

  const faces:
    ProjectedFace[] = [];

  for (const face of geometry.faces) {
    const a =
      vertexMap.get(
        face.vertexIds[0],
      );

    const b =
      vertexMap.get(
        face.vertexIds[1],
      );

    const c =
      vertexMap.get(
        face.vertexIds[2],
      );

    if (
      !a ||
      !b ||
      !c ||
      !a.visible ||
      !b.visible ||
      !c.visible
    ) {
      continue;
    }

    faces.push({
      id:
        face.id,

      points: [
        [a.x, a.y],

        [b.x, b.y],

        [c.x, c.y],
      ],

      depth:
        (
          a.depth +
          b.depth +
          c.depth
        ) / 3,

      groupId:
        face.groupId,
    });
  }

  projected.sort(
    (a, b) =>
      a.depth -
      b.depth,
  );

  edges.sort(
    (a, b) =>
      a.depth -
      b.depth,
  );

  faces.sort(
    (a, b) =>
      a.depth -
      b.depth,
  );

  return {
    objectId:
      object.id,

    viewport: {
      width,

      height,

      padding,
    },

    vertices:
      projected,

    edges,

    faces,
  };
}


/* ==========================================================
   SPATIAL COMPOSITION

   Visual composition only.

   Physical interface validation and
   scientific synthesis are Stage 05.
========================================================== */

export interface SpatialCompositionItem {
  instanceId: string;

  object: SpatialObject;

  transform: SpatialTransform;
}

export interface SpatialCompositionOptions {
  title: string;

  items: SpatialCompositionItem[];
}

export function composeSpatialObjects(
  options: SpatialCompositionOptions,
): SpatialObject {
  if (
    options.items.length === 0 ||

    options.items.length >
      SPATIAL_CONFIG.maximumComposition
  ) {
    throw new Error(
      "Invalid spatial composition size.",
    );
  }

  const instanceIds =
    new Set<string>();

  for (const item of options.items) {
    if (
      !item.instanceId.trim() ||

      instanceIds.has(
        item.instanceId,
      )
    ) {
      throw new Error(
        "Composition instance identifiers must be unique.",
      );
    }

    instanceIds.add(
      item.instanceId,
    );

    validateTransform(
      item.transform,
    );

    const integrity =
      validateSpatialIntegrity(
        item.object,
      );

    if (!integrity.valid) {
      throw new Error(
        "Invalid source spatial object.",
      );
    }
  }

  const title =
    options.title.trim()
      .slice(0, 300) ||

    "Genesis Spatial Composition";

  const id = stableId(
    "genesis-spatial-composition",

    JSON.stringify(
      options.items.map(
        (item) => [
          item.instanceId,

          item.object.id,

          item.object.fingerprint,

          item.transform,
        ],
      ),
    ),
  );

  const builder =
    new GeometryBuilder(id);

  const sources:
    SpatialSource[] = [];

  for (const item of options.items) {
    const object =
      item.object;

    const rootGroup =
      builder.addGroup(
        object.title,

        "volume",

        "Independent composition instance.",

        object.id,
      );

    const geometry =
      getTransformedGeometry(
        object,
      );

    const matrix =
      createTransformationMatrix(
        item.transform,
      );

    const groupMap =
      new Map<string, string>();

    const vertexMap =
      new Map<string, string>();

    /*
     * Resolve parent groups before children.
     */

    let remaining =
      [...geometry.groups];

    while (remaining.length > 0) {
      const next:
        SpatialGroup[] = [];

      let resolved = 0;

      for (const group of remaining) {
        if (
          group.parentId !== null &&

          !groupMap.has(
            group.parentId,
          )
        ) {
          next.push(group);

          continue;
        }

        groupMap.set(
          group.id,

          builder.addGroup(
            group.name,

            group.primitive,

            group.description,

            group.sourceId,

            group.parentId === null

              ? rootGroup

              : groupMap.get(
                  group.parentId,
                )!,
          ),
        );

        resolved++;
      }

      if (resolved === 0) {
        throw new Error(
          "Unresolved spatial group hierarchy.",
        );
      }

      remaining = next;
    }

    for (const vertex of geometry.vertices) {
      const position =
        transformPoint(
          vertex.position,

          matrix,
        );

      vertexMap.set(
        vertex.id,

        builder.addVertex(
          position,

          vertex.primitive,

          vertex.groupId

            ? groupMap.get(
                vertex.groupId,
              ) || rootGroup

            : rootGroup,

          vertex.label,

          vertex.sourceId,

          {
            ...vertex.attributes,

            compositionInstanceId:
              item.instanceId,
          },
        ),
      );
    }

    for (const edge of geometry.edges) {
      builder.addEdge(
        vertexMap.get(
          edge.sourceId,
        )!,

        vertexMap.get(
          edge.targetId,
        )!,

        edge.kind,

        edge.groupId

          ? groupMap.get(
              edge.groupId,
            ) || rootGroup

          : rootGroup,

        edge.label,

        edge.directed,

        edge.sourceReferenceId,
      );
    }

    for (const face of geometry.faces) {
      builder.addFace(
        [
          vertexMap.get(
            face.vertexIds[0],
          )!,

          vertexMap.get(
            face.vertexIds[1],
          )!,

          vertexMap.get(
            face.vertexIds[2],
          )!,
        ],

        face.groupId

          ? groupMap.get(
              face.groupId,
            ) || rootGroup

          : rootGroup,

        {
          ...face.attributes,
        },
      );
    }

    sources.push({
      id:
        object.id,

      fingerprint:
        object.fingerprint,

      title:
        object.title,

      kind:
        "spatial-object",

      signalIds:
        unique(
          object.sources.flatMap(
            (source) =>
              source.signalIds,
          ),
        ),

      urls:
        unique(
          object.sources.flatMap(
            (source) =>
              source.urls,
          ),
        ),
    });

    sources.push(
      ...object.sources,
    );
  }

  const geometry =
    builder.build();

  const sourceMap =
    new Map<
      string,
      SpatialSource
    >();

  for (const source of sources) {
    sourceMap.set(
      `${source.kind}:${source.id}:${source.fingerprint}`,

      source,
    );
  }

  const modelFamilies =
    unique(
      options.items.flatMap(
        (item) =>
          item.object.modelFamilies,
      ),
    );

  const transform =
    createSpatialTransform();

  return finalizeSpatialObject({
    schemaVersion: 1,

    engineVersion:
      SPATIAL_CONFIG.engineVersion,

    id,

    title,

    kind:
      "composite",

    origin:
      "composition",

    representation:
      "exploratory-composition",

    description:
      "A visual composition of independently defined spatial objects.",

    coordinateSystem:
      "cartesian-right-handed",

    coordinateUnit:
      "normalized",

    sources:
      Array.from(
        sourceMap.values(),
      ),

    modelFamilies,

    geometry,

    parameters: [],

    bounds:
      calculateSpatialBounds(
        geometry.vertices,
      ),

    transform,

    transformationMatrix:
      createTransformationMatrix(
        transform,
      ),

    assumptions: [
      "Each source object remains independently defined.",

      "Composition transformations are visual operations.",
    ],

    limitations: unique([
      "Visual adjacency does not establish physical compatibility.",

      "No new physical connections are generated between source objects.",

      "Collision, clearance and manufacturing constraints have not been evaluated.",

      "No coupled simulation model has been established.",

      ...options.items.flatMap(
        (item) =>
          item.object.limitations,
      ),
    ]),

    capabilities: {
      render:
        true,

      transform:
        true,

      simulate:
        false,

      synthesize:
        true,

      archive:
        true,
    },

    simulation: {
      referenceModelFamilies:
        modelFamilies,

      referenceExperimentCandidate:
        false,

      integratedModelAvailable:
        false,

      executable:
        false,

      sourceCalibrated:
        false,
    },

    geometryVerified:
      false,

    physicallyValidated:
      false,

    engineeringValidated:
      false,
  });
}


/* ==========================================================
   AUTOMATIC COMPOSITION LAYOUT
========================================================== */

export type SpatialLayout =
  | "linear"
  | "radial"
  | "grid"
  | "layered";

export function createSpatialCompositionLayout(
  objects: SpatialObject[],

  layout: SpatialLayout =
    "radial",

  spacing = 3,
): SpatialCompositionItem[] {
  if (
    objects.length === 0 ||

    objects.length >
      SPATIAL_CONFIG.maximumComposition
  ) {
    throw new Error(
      "Invalid composition object count.",
    );
  }

  spacing =
    clamp(
      finite(spacing, 3),

      0.5,

      100,
    );

  const count =
    objects.length;

  const columns =
    Math.ceil(
      Math.sqrt(count),
    );

  const rows =
    Math.ceil(
      count / columns,
    );

  return objects.map(
    (object, index) => {
      let position: Vector3;

      switch (layout) {
        case "linear":
          position = [
            (
              index -
              (count - 1) / 2
            ) * spacing,

            0,

            0,
          ];

          break;

        case "grid":
          position = [
            (
              index % columns -
              (columns - 1) / 2
            ) * spacing,

            0,

            (
              Math.floor(
                index / columns,
              ) -
              (rows - 1) / 2
            ) * spacing,
          ];

          break;

        case "layered":
          position = [
            0,

            (
              index -
              (count - 1) / 2
            ) * spacing,

            0,
          ];

          break;

        default: {
          const theta =
            index /
            count *
            TAU;

          const radius =
            count === 1

              ? 0

              : Math.max(
                  spacing,

                  spacing /
                  (
                    2 *
                    Math.sin(
                      Math.PI /
                      count,
                    )
                  ),
                );

          position = [
            radius *
              Math.cos(theta),

            0,

            radius *
              Math.sin(theta),
          ];
        }
      }

      const bounds =
        getWorldBounds(
          object,
        );

      const scale =
        clamp(
          1 /
          Math.max(
            bounds.radius,
            0.001,
          ),

          SPATIAL_CONFIG.minimumScale,

          SPATIAL_CONFIG.maximumScale,
        );

      const translation =
        subtractVectors(
          position,

          scaleVector(
            bounds.center,

            scale,
          ),
        );

      return {
        instanceId:
          stableId(
            "composition-instance",

            object.id,

            String(index),
          ),

        object,

        transform: {
          translation,

          rotation:
            [0, 0, 0],

          scale: [
            scale,
            scale,
            scale,
          ],
        },
      };
    },
  );
}


/* ==========================================================
   SPATIAL INTEGRITY

   Internal consistency only.
   This is not scientific validation.
========================================================== */

export interface SpatialIntegrity {
  valid: boolean;

  errors: string[];
}

export function validateSpatialIntegrity(
  object: SpatialObject,
): SpatialIntegrity {
  const errors: string[] = [];

  const geometry =
    object.geometry;

  if (
    geometry.vertices.length >
    SPATIAL_CONFIG.maximumVertices
  ) {
    errors.push(
      "Vertex limit exceeded.",
    );
  }

  if (
    geometry.edges.length >
    SPATIAL_CONFIG.maximumEdges
  ) {
    errors.push(
      "Edge limit exceeded.",
    );
  }

  if (
    geometry.faces.length >
    SPATIAL_CONFIG.maximumFaces
  ) {
    errors.push(
      "Face limit exceeded.",
    );
  }

  if (
    geometry.groups.length >
    SPATIAL_CONFIG.maximumGroups
  ) {
    errors.push(
      "Group limit exceeded.",
    );
  }

  if (
    object.parameters.length >
    SPATIAL_CONFIG.maximumParameters
  ) {
    errors.push(
      "Parameter limit exceeded.",
    );
  }

  const vertexIds =
    new Set(
      geometry.vertices.map(
        (item) =>
          item.id,
      ),
    );

  const edgeIds =
    new Set(
      geometry.edges.map(
        (item) =>
          item.id,
      ),
    );

  const faceIds =
    new Set(
      geometry.faces.map(
        (item) =>
          item.id,
      ),
    );

  const groupIds =
    new Set(
      geometry.groups.map(
        (item) =>
          item.id,
      ),
    );

  const parameterIds =
    new Set(
      object.parameters.map(
        (item) =>
          item.id,
      ),
    );

  if (
    vertexIds.size !==
    geometry.vertices.length
  ) {
    errors.push(
      "Duplicate vertex identifiers.",
    );
  }

  if (
    edgeIds.size !==
    geometry.edges.length
  ) {
    errors.push(
      "Duplicate edge identifiers.",
    );
  }

  if (
    faceIds.size !==
    geometry.faces.length
  ) {
    errors.push(
      "Duplicate face identifiers.",
    );
  }

  if (
    groupIds.size !==
    geometry.groups.length
  ) {
    errors.push(
      "Duplicate group identifiers.",
    );
  }

  if (
    parameterIds.size !==
    object.parameters.length
  ) {
    errors.push(
      "Duplicate parameter identifiers.",
    );
  }

  const groupMap =
    new Map(
      geometry.groups.map(
        (group) => [
          group.id,

          group,
        ],
      ),
    );

  for (const group of geometry.groups) {
    const visited =
      new Set<string>();

    let current:
      SpatialGroup | undefined =
        group;

    while (current) {
      if (
        visited.has(
          current.id,
        )
      ) {
        errors.push(
          `Circular group hierarchy: ${group.id}`,
        );

        break;
      }

      visited.add(
        current.id,
      );

      if (
        current.parentId === null
      ) {
        break;
      }

      const parent =
        groupMap.get(
          current.parentId,
        );

      if (!parent) {
        errors.push(
          `Unresolved parent group: ${current.id}`,
        );

        break;
      }

      current = parent;
    }
  }

  for (const vertex of geometry.vertices) {
    if (
      !isFiniteVector(
        vertex.position,
      ) ||

      vertex.position.some(
        (value) =>
          Math.abs(value) >
          SPATIAL_CONFIG.maximumCoordinate,
      )
    ) {
      errors.push(
        `Invalid vertex: ${vertex.id}`,
      );
    }

    if (
      vertex.groupId !== null &&

      !groupIds.has(
        vertex.groupId,
      )
    ) {
      errors.push(
        `Unknown vertex group: ${vertex.id}`,
      );
    }
  }

  for (const edge of geometry.edges) {
    if (
      !vertexIds.has(
        edge.sourceId,
      ) ||

      !vertexIds.has(
        edge.targetId,
      )
    ) {
      errors.push(
        `Unresolved edge endpoint: ${edge.id}`,
      );
    }

    if (
      edge.groupId !== null &&

      !groupIds.has(
        edge.groupId,
      )
    ) {
      errors.push(
        `Unknown edge group: ${edge.id}`,
      );
    }
  }

  const vertexMap =
    new Map(
      geometry.vertices.map(
        (vertex) => [
          vertex.id,

          vertex,
        ],
      ),
    );

  for (const face of geometry.faces) {
    const [aId, bId, cId] =
      face.vertexIds;

    const a =
      vertexMap.get(aId);

    const b =
      vertexMap.get(bId);

    const c =
      vertexMap.get(cId);

    if (
      !a ||
      !b ||
      !c ||

      new Set(
        face.vertexIds,
      ).size !== 3
    ) {
      errors.push(
        `Invalid face: ${face.id}`,
      );

      continue;
    }

    const normal =
      normalizeVector(
        crossProduct(
          subtractVectors(
            b.position,
            a.position,
          ),

          subtractVectors(
            c.position,
            a.position,
          ),
        ),
      );

    if (
      !isFiniteVector(
        face.normal,
      ) ||

      vectorLength(normal) <
        SPATIAL_CONFIG.epsilon ||

      distanceBetween(
        normal,

        face.normal,
      ) > 1e-6
    ) {
      errors.push(
        `Invalid face normal: ${face.id}`,
      );
    }

    if (
      face.groupId !== null &&

      !groupIds.has(
        face.groupId,
      )
    ) {
      errors.push(
        `Unknown face group: ${face.id}`,
      );
    }
  }

  for (const parameter of object.parameters) {
    if (
      parameter.value !== null &&

      !Number.isFinite(
        parameter.value,
      )
    ) {
      errors.push(
        `Invalid parameter value: ${parameter.id}`,
      );
    }

    if (
      parameter.minimum !== null &&

      !Number.isFinite(
        parameter.minimum,
      )
    ) {
      errors.push(
        `Invalid parameter minimum: ${parameter.id}`,
      );
    }

    if (
      parameter.maximum !== null &&

      !Number.isFinite(
        parameter.maximum,
      )
    ) {
      errors.push(
        `Invalid parameter maximum: ${parameter.id}`,
      );
    }

    if (
      parameter.minimum !== null &&

      parameter.maximum !== null &&

      parameter.minimum >
        parameter.maximum
    ) {
      errors.push(
        `Invalid parameter range: ${parameter.id}`,
      );
    }

    if (
      parameter.value !== null &&

      (
        (
          parameter.minimum !== null &&

          parameter.value <
            parameter.minimum
        ) ||

        (
          parameter.maximum !== null &&

          parameter.value >
            parameter.maximum
        )
      )
    ) {
      errors.push(
        `Parameter outside permitted range: ${parameter.id}`,
      );
    }
  }

  try {
    const expectedMatrix =
      createTransformationMatrix(
        object.transform,
      );

    if (
      object.transformationMatrix.length !==
        16 ||

      object.transformationMatrix.some(
        (value, index) =>
          !Number.isFinite(value) ||

          Math.abs(
            value -
            expectedMatrix[index],
          ) > 1e-8,
      )
    ) {
      errors.push(
        "Transformation matrix mismatch.",
      );
    }

    for (const vertex of geometry.vertices) {
      const transformed =
        transformPoint(
          vertex.position,

          expectedMatrix,
        );

      if (
        !isFiniteVector(
          transformed,
        ) ||

        transformed.some(
          (value) =>
            Math.abs(value) >
            SPATIAL_CONFIG.maximumCoordinate,
        )
      ) {
        errors.push(
          "Transformed geometry exceeds coordinate limits.",
        );

        break;
      }
    }
  } catch {
    errors.push(
      "Invalid spatial transformation.",
    );
  }

  const expectedBounds =
    calculateSpatialBounds(
      geometry.vertices,
    );

  if (
    JSON.stringify(
      expectedBounds,
    ) !==

    JSON.stringify(
      object.bounds,
    )
  ) {
    errors.push(
      "Spatial bounds mismatch.",
    );
  }

  const {
    fingerprint,

    ...body
  } = object;

  if (
    fingerprint !==

    evidenceHash(
      JSON.stringify(body),
    )
  ) {
    errors.push(
      "Spatial fingerprint mismatch.",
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
   SPATIAL COLLECTION GENERATION
========================================================== */

export function createSpatialCollection(
  discoveries: DiscoveryCollection,

  inventions: InventionCollection =
    createInventionCollection(
      discoveries,
    ),
): SpatialCollection {
  if (
    inventions.discoveryFingerprint !==
      discoveries.fingerprint ||

    inventions.signalFingerprint !==
      discoveries.signalFingerprint
  ) {
    throw new Error(
      "Discovery and Invention collections do not share the same source revision.",
    );
  }

  const objects:
    SpatialObject[] = [];

  const warnings: string[] = [];

  let rejectedObjects = 0;

  const seen =
    new Set<string>();

  function add(
    object: SpatialObject,
  ): void {
    if (
      seen.has(object.id)
    ) {
      rejectedObjects++;

      warnings.push(
        `Duplicate spatial object: ${object.id}`,
      );

      return;
    }

    if (
      !object.capabilities.render
    ) {
      rejectedObjects++;

      return;
    }

    if (
      objects.length >=
      SPATIAL_CONFIG.maximumObjects
    ) {
      rejectedObjects++;

      return;
    }

    seen.add(
      object.id,
    );

    objects.push(object);
  }

  for (
    const discovery
    of discoveries.discoveries.slice(
      0,

      SPATIAL_CONFIG.maximumDiscoveries,
    )
  ) {
    if (
      !discovery.capabilities.construct
    ) {
      continue;
    }

    try {
      add(
        createSpatialObjectFromDiscovery(
          discovery,
        ),
      );
    } catch (error) {
      rejectedObjects++;

      warnings.push(
        `${discovery.id}: ${
          error instanceof Error

            ? error.message

            : "Spatial generation failed."
        }`,
      );
    }
  }

  for (
    const invention
    of inventions.inventions.slice(
      0,

      SPATIAL_CONFIG.maximumInventions,
    )
  ) {
    if (
      !invention.capabilities.construct
    ) {
      continue;
    }

    try {
      add(
        createSpatialObjectFromInvention(
          invention,
        ),
      );
    } catch (error) {
      rejectedObjects++;

      warnings.push(
        `${invention.id}: ${
          error instanceof Error

            ? error.message

            : "Spatial generation failed."
        }`,
      );
    }
  }

  const fingerprint =
    evidenceHash(
      JSON.stringify({
        engineVersion:
          SPATIAL_CONFIG.engineVersion,

        discoveryFingerprint:
          discoveries.fingerprint,

        inventionFingerprint:
          inventions.fingerprint,

        objects:
          objects.map(
            (object) => [
              object.id,

              object.fingerprint,
            ],
          ),
      }),
    );

  return {
    schemaVersion: 1,

    engineVersion:
      SPATIAL_CONFIG.engineVersion,

    fingerprint,

    discoveryFingerprint:
      discoveries.fingerprint,

    inventionFingerprint:
      inventions.fingerprint,

    signalFingerprint:
      discoveries.signalFingerprint,

    signalUpdatedAt:
      discoveries.signalUpdatedAt,

    objects,

    statistics: {
      discoveries:
        discoveries.discoveries.length,

      inventions:
        inventions.inventions.length,

      objects:
        objects.length,

      discoveryObjects:
        objects.filter(
          (object) =>
            object.origin ===
            "discovery",
        ).length,

      inventionObjects:
        objects.filter(
          (object) =>
            object.origin ===
            "invention",
        ).length,

      vertices:
        objects.reduce(
          (total, object) =>
            total +
            object.geometry.vertices.length,

          0,
        ),

      edges:
        objects.reduce(
          (total, object) =>
            total +
            object.geometry.edges.length,

          0,
        ),

      faces:
        objects.reduce(
          (total, object) =>
            total +
            object.geometry.faces.length,

          0,
        ),

      groups:
        objects.reduce(
          (total, object) =>
            total +
            object.geometry.groups.length,

          0,
        ),

      simulationCandidates:
        objects.filter(
          (object) =>
            object.simulation
              .referenceExperimentCandidate,
        ).length,

      rejectedObjects,
    },

    warnings,

    error:
      discoveries.error ||
      inventions.error,
  };
}


/* ==========================================================
   SERVER-SIDE LOADER

   Discovery and Invention are generated
   from the same loaded Signal revision.
========================================================== */

export async function loadGenesisSpatialObjects():
  Promise<SpatialCollection> {
  const discoveries =
    await loadGenesisDiscoveries();

  const inventions =
    createInventionCollection(
      discoveries,
    );

  return createSpatialCollection(
    discoveries,

    inventions,
  );
}


/* ==========================================================
   SPATIAL OBJECT ACCESS
========================================================== */

export function getSpatialObjectById(
  collection: SpatialCollection,

  id: string,
): SpatialObject | undefined {
  return collection.objects.find(
    (object) =>
      object.id === id,
  );
}

export function getSpatialObjectsByKind(
  collection: SpatialCollection,

  kind: SpatialKind,
): SpatialObject[] {
  return collection.objects.filter(
    (object) =>
      object.kind === kind,
  );
}

export function getSpatialObjectsByOrigin(
  collection: SpatialCollection,

  origin: SpatialOrigin,
): SpatialObject[] {
  return collection.objects.filter(
    (object) =>
      object.origin === origin,
  );
}

export function getSpatialObjectsByDiscovery(
  collection: SpatialCollection,

  discoveryId: string,
): SpatialObject[] {
  return collection.objects.filter(
    (object) =>
      object.sources.some(
        (source) =>
          source.kind ===
            "discovery" &&

          source.id ===
            discoveryId,
      ),
  );
}

export function getSpatialObjectsByInvention(
  collection: SpatialCollection,

  inventionId: string,
): SpatialObject[] {
  return collection.objects.filter(
    (object) =>
      object.sources.some(
        (source) =>
          source.kind ===
            "invention" &&

          source.id ===
            inventionId,
      ),
  );
}

export function getSpatialObjectsBySignal(
  collection: SpatialCollection,

  signalId: string,
): SpatialObject[] {
  return collection.objects.filter(
    (object) =>
      object.sources.some(
        (source) =>
          source.signalIds.includes(
            signalId,
          ),
      ),
  );
}

export function getSpatialObjectsForOperation(
  collection: SpatialCollection,

  operation:
    keyof SpatialObject["capabilities"],
): SpatialObject[] {
  return collection.objects.filter(
    (object) =>
      object.capabilities[
        operation
      ],
  );
}


/* ==========================================================
   SPATIAL SEARCH
========================================================== */

export function searchSpatialObjects(
  collection: SpatialCollection,

  query: string,
): SpatialObject[] {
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
    return collection.objects;
  }

  return collection.objects.filter(
    (object) => {
      const content = [
        object.title,

        object.kind,

        object.origin,

        object.description,

        ...object.modelFamilies,

        ...object.sources.map(
          (source) =>
            source.title,
        ),

        ...object.geometry.groups.map(
          (group) =>
            group.name,
        ),

        ...object.parameters.map(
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
   SPATIAL INSPECTION
========================================================== */

export interface SpatialInspection {
  objectId: string;

  kind: SpatialKind;

  origin: SpatialOrigin;

  representation:
    SpatialRepresentation;

  vertexCount: number;

  edgeCount: number;

  faceCount: number;

  groupCount: number;

  sourceCount: number;

  geometryParameters: number;

  unresolvedPhysicalParameters:
    number;

  proposedInterfaces: number;

  localBounds: SpatialBounds;

  worldBounds: SpatialBounds;

  simulationCandidate: boolean;

  integratedModelAvailable: false;

  geometryVerified: false;

  physicallyValidated: false;

  blockers: string[];
}

export function inspectSpatialObject(
  object: SpatialObject,
): SpatialInspection {
  const unresolved =
    object.parameters.filter(
      (parameter) =>
        parameter.role ===
          "physical-reference" &&

        (
          parameter.value === null ||

          !parameter.physicallyValidated
        ),
    ).length;

  const proposedInterfaces =
    object.geometry.edges.filter(
      (edge) =>
        edge.kind ===
        "proposed-interface",
    ).length;

  const blockers: string[] = [
    "Geometry remains illustrative or functionally representative.",

    "Normalized coordinates are not physical dimensions.",

    "No source-calibrated executable model is established.",
  ];

  if (unresolved > 0) {
    blockers.push(
      `${unresolved} physical reference parameters require verification.`,
    );
  }

  if (proposedInterfaces > 0) {
    blockers.push(
      `${proposedInterfaces} proposed interfaces require physical definition and validation.`,
    );
  }

  return {
    objectId:
      object.id,

    kind:
      object.kind,

    origin:
      object.origin,

    representation:
      object.representation,

    vertexCount:
      object.geometry.vertices.length,

    edgeCount:
      object.geometry.edges.length,

    faceCount:
      object.geometry.faces.length,

    groupCount:
      object.geometry.groups.length,

    sourceCount:
      object.sources.length,

    geometryParameters:
      object.parameters.filter(
        (parameter) =>
          parameter.role ===
          "geometry",
      ).length,

    unresolvedPhysicalParameters:
      unresolved,

    proposedInterfaces,

    localBounds:
      object.bounds,

    worldBounds:
      getWorldBounds(
        object,
      ),

    simulationCandidate:
      object.simulation
        .referenceExperimentCandidate,

    integratedModelAvailable:
      false,

    geometryVerified:
      false,

    physicallyValidated:
      false,

    blockers,
  };
}


/* ==========================================================
   PORTABLE SPATIAL SNAPSHOT

   Founder-controlled selection.

   No automatic filesystem writes.
   No database.
   No external storage requirement.
========================================================== */

export interface SpatialSnapshot {
  format:
    "archenova.genesis.spatial";

  schemaVersion: 1;

  engineVersion: string;

  exportedAt: string;

  fingerprint: string;

  object: SpatialObject;
}

export function createSpatialSnapshot(
  object: SpatialObject,
): SpatialSnapshot {
  const integrity =
    validateSpatialIntegrity(
      object,
    );

  if (!integrity.valid) {
    throw new Error(
      `Invalid spatial object: ${integrity.errors.join("; ")}`,
    );
  }

  const portableObject =
    JSON.parse(
      JSON.stringify(object),
    ) as SpatialObject;

  return {
    format:
      "archenova.genesis.spatial",

    schemaVersion: 1,

    engineVersion:
      SPATIAL_CONFIG.engineVersion,

    exportedAt:
      new Date().toISOString(),

    fingerprint:
      evidenceHash(
        JSON.stringify(
          portableObject,
        ),
      ),

    object:
      portableObject,
  };
}

export function serializeSpatialObject(
  object: SpatialObject,
): string {
  return JSON.stringify(
    createSpatialSnapshot(
      object,
    ),

    null,

    2,
  );
}