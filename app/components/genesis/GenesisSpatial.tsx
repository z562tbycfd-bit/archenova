"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import {
  loadSpatialCatalogAction,
  openSpatialObjectAction,
  constructSpatialObjectAction,
  composeSpatialWorkspaceAction,
  layoutSpatialWorkspaceAction,
  exportSpatialWorkspaceAction,
  prepareSpatialTransferAction,
  type SpatialCatalog,
  type SpatialCatalogItem,
  type SpatialConstructionRecipe,
  type SpatialConstructionInstance,
  type SpatialConstructionOutput,
  type SpatialCompositionRecipe,
  type SpatialCompositionOutput,
} from "../../genesis/actions/spatial";

import type {
  SpatialObject,
  SpatialTransform,
  SpatialLayout,
  SpatialInspection,
  SpatialVertex,
  SpatialEdge,
  SpatialFace,
  SpatialGroup,
  Matrix4,
  Vector3,
} from "../../../lib/genesis/spatial";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 07.3 — SPATIAL CONSTRUCTION

   Interactive Scientific Geometry
   Independent Camera
   Parametric Construction
   Structural Exploration
   Spatial Composition
   Portable Workspace

   No mandatory external rendering library.
========================================================== */

/* ==========================================================
   CONFIGURATION
========================================================== */

const CONFIG = {
  maximumComposition: 12,

  catalogPageSize: 12,

  explorerPageSize: 40,

  minimumZoom: 0.15,

  maximumZoom: 8,

  maximumPixelRatio: 2,

  minimumScale: 0.001,

  maximumScale: 1000,
} as const;

const AXES = [
  "X",
  "Y",
  "Z",
] as const;

/* ==========================================================
   TYPES
========================================================== */

type ExplorerKind =
  | "vertices"
  | "edges"
  | "faces"
  | "groups";

type WorkspaceTab =
  | "transform"
  | "parameters"
  | "composition"
  | "explorer"
  | "evidence";

type ProjectionMode =
  | "orthographic"
  | "perspective";

type WorkspaceMode =
  | "object"
  | "composition";

interface CameraState {
  rotation: Vector3;

  zoom: number;

  pan: [number, number];

  projection: ProjectionMode;
}

interface DisplayOptions {
  vertices: boolean;

  edges: boolean;

  faces: boolean;

  axes: boolean;

  labels: boolean;
}

interface Selection {
  kind: ExplorerKind;

  id: string;
}

interface ProjectedPoint {
  id: string;

  x: number;

  y: number;

  depth: number;

  visible: boolean;
}

interface WorldVertex {
  vertex: SpatialVertex;

  position: Vector3;
}

interface DragState {
  pointerId: number;

  x: number;

  y: number;

  startX: number;

  startY: number;

  moved: boolean;

  pan: boolean;
}

type ExplorerElement =
  | SpatialVertex
  | SpatialEdge
  | SpatialFace
  | SpatialGroup;

export interface GenesisSpatialProps {
  initialObjectId?: string;

  initialSignalId?: string;

  onTransfer?: (
    destination:
      | "simulation"
      | "synthesis",

    object: SpatialObject,

    recipe: SpatialConstructionRecipe,
  ) => void;

  onCompositionTransfer?: (
    object: SpatialObject,

    composition: SpatialCompositionRecipe,
  ) => void;
}

/* ==========================================================
   UTILITIES
========================================================== */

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

function formatNumber(
  value: number,
): string {
  if (!Number.isFinite(value)) {
    return "—";
  }

  if (
    value !== 0 &&

    (
      Math.abs(value) < 0.0001 ||

      Math.abs(value) >= 100000
    )
  ) {
    return value.toExponential(4);
  }

  return Number(
    value.toFixed(5),
  ).toString();
}

function formatVector(
  value: Vector3,
): string {
  return value.map(
    formatNumber,
  ).join(" · ");
}

function humanize(
  value: string,
): string {
  return value
    .replace(/-/g, " ")
    .replace(
      /\b\w/g,

      (character) =>
        character.toUpperCase(),
    );
}

function identityTransform():
  SpatialTransform {
  return {
    translation: [0, 0, 0],

    rotation: [0, 0, 0],

    scale: [1, 1, 1],
  };
}

function defaultCamera():
  CameraState {
  return {
    rotation: [25, 35, 0],

    zoom: 1,

    pan: [0, 0],

    projection:
      "orthographic",
  };
}

function cloneRecipe(
  recipe: SpatialConstructionRecipe,
): SpatialConstructionRecipe {
  return {
    objectId:
      recipe.objectId,

    sourceFingerprint:
      recipe.sourceFingerprint,

    parameters: {
      ...recipe.parameters,
    },

    transform: {
      translation: [
        ...recipe.transform.translation,
      ],

      rotation: [
        ...recipe.transform.rotation,
      ],

      scale: [
        ...recipe.transform.scale,
      ],
    },
  };
}

function transformPoint(
  position: Vector3,

  matrix: Matrix4,
): Vector3 {
  const [x, y, z] =
    position;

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

function rotatePoint(
  point: Vector3,

  rotation: Vector3,
): Vector3 {
  const rx =
    rotation[0] * Math.PI / 180;

  const ry =
    rotation[1] * Math.PI / 180;

  const rz =
    rotation[2] * Math.PI / 180;

  const [x, y, z] =
    point;

  const y1 =
    y * Math.cos(rx) -
    z * Math.sin(rx);

  const z1 =
    y * Math.sin(rx) +
    z * Math.cos(rx);

  const x2 =
    x * Math.cos(ry) +
    z1 * Math.sin(ry);

  const z2 =
    -x * Math.sin(ry) +
    z1 * Math.cos(ry);

  return [
    x2 * Math.cos(rz) -
      y1 * Math.sin(rz),

    x2 * Math.sin(rz) +
      y1 * Math.cos(rz),

    z2,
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

function downloadJSON(
  filename: string,

  value: unknown,
): void {
  const blob =
    new Blob(
      [
        JSON.stringify(
          value,

          null,

          2,
        ),
      ],

      {
        type:
          "application/json",
      },
    );

  const url =
    URL.createObjectURL(
      blob,
    );

  const anchor =
    document.createElement("a");

  anchor.href = url;

  anchor.download = filename;

  document.body.appendChild(
    anchor,
  );

  anchor.click();

  anchor.remove();

  window.setTimeout(
    () =>
      URL.revokeObjectURL(url),

    1000,
  );
}

/* ==========================================================
   WORLD GEOMETRY

   Uses the authoritative server-generated
   transformation matrix.

   All coordinates remain normalized.
========================================================== */

function createWorldVertices(
  object: SpatialObject,
): WorldVertex[] {
  return object.geometry.vertices.map(
    (vertex) => ({
      vertex,

      position:
        transformPoint(
          vertex.position,

          object.transformationMatrix,
        ),
    }),
  );
}

function calculateWorldFrame(
  vertices: WorldVertex[],
): {
  center: Vector3;

  radius: number;
} {
  if (vertices.length === 0) {
    return {
      center: [0, 0, 0],

      radius: 1,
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

  for (const item of vertices) {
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

  const center: Vector3 = [
    (minimum[0] + maximum[0]) / 2,

    (minimum[1] + maximum[1]) / 2,

    (minimum[2] + maximum[2]) / 2,
  ];

  let radius = 0;

  for (const item of vertices) {
    const local =
      subtract(
        item.position,

        center,
      );

    radius =
      Math.max(
        radius,

        Math.hypot(
          ...local,
        ),
      );
  }

  return {
    center,

    radius:
      Math.max(
        radius,

        0.000001,
      ),
  };
}

/* ==========================================================
   INTERACTIVE SPATIAL VIEWPORT
========================================================== */

function SpatialViewport({
  object,

  camera,

  onCameraChange,

  display,

  selection,

  onSelect,
}: {
  object: SpatialObject;

  camera: CameraState;

  onCameraChange: (
    value: CameraState,
  ) => void;

  display: DisplayOptions;

  selection: Selection | null;

  onSelect: (
    selection: Selection | null,
  ) => void;
}) {
  const containerRef =
    useRef<HTMLDivElement | null>(
      null,
    );

  const canvasRef =
    useRef<HTMLCanvasElement | null>(
      null,
    );

  const dragRef =
    useRef<DragState | null>(
      null,
    );

  const projectedRef =
    useRef<ProjectedPoint[]>([]);

  const [size, setSize] =
    useState({
      width: 800,

      height: 520,
    });

  const worldVertices =
    useMemo(
      () =>
        createWorldVertices(
          object,
        ),

      [object],
    );

  const frame =
    useMemo(
      () =>
        calculateWorldFrame(
          worldVertices,
        ),

      [worldVertices],
    );

  const highlighted =
    useMemo(
      () => {
        const ids =
          new Set<string>();

        if (!selection) {
          return ids;
        }

        if (
          selection.kind ===
          "vertices"
        ) {
          ids.add(
            selection.id,
          );
        }

        if (
          selection.kind ===
          "edges"
        ) {
          const edge =
            object.geometry.edges.find(
              (item) =>
                item.id ===
                selection.id,
            );

          if (edge) {
            ids.add(
              edge.sourceId,
            );

            ids.add(
              edge.targetId,
            );
          }
        }

        if (
          selection.kind ===
          "faces"
        ) {
          const face =
            object.geometry.faces.find(
              (item) =>
                item.id ===
                selection.id,
            );

          face?.vertexIds.forEach(
            (id) =>
              ids.add(id),
          );
        }

        if (
          selection.kind ===
          "groups"
        ) {
          const groupIds =
            new Set<string>([
              selection.id,
            ]);

          let changed = true;

          while (changed) {
            changed = false;

            for (
              const group
              of object.geometry.groups
            ) {
              if (
                group.parentId &&

                groupIds.has(
                  group.parentId,
                ) &&

                !groupIds.has(
                  group.id,
                )
              ) {
                groupIds.add(
                  group.id,
                );

                changed = true;
              }
            }
          }

          for (
            const vertex
            of object.geometry.vertices
          ) {
            if (
              vertex.groupId &&

              groupIds.has(
                vertex.groupId,
              )
            ) {
              ids.add(
                vertex.id,
              );
            }
          }
        }

        return ids;
      },

      [object, selection],
    );

  /* --------------------------------------------------------
     RESPONSIVE CANVAS
  -------------------------------------------------------- */

  useEffect(
    () => {
      const container =
        containerRef.current;

      if (!container) {
        return;
      }

      function update() {
        if (!container) {
          return;
        }

        const bounds =
          container.getBoundingClientRect();

        setSize({
          width:
            Math.max(
              1,

              Math.round(
                bounds.width,
              ),
            ),

          height:
            Math.max(
              1,

              Math.round(
                bounds.height,
              ),
            ),
        });
      }

      update();

      const observer =
        new ResizeObserver(
          update,
        );

      observer.observe(
        container,
      );

      return () =>
        observer.disconnect();
    },

    [],
  );

  /* --------------------------------------------------------
     LOCAL PROJECTION AND RENDERING
  -------------------------------------------------------- */

  useEffect(
    () => {
      const canvas =
        canvasRef.current;

      if (!canvas) {
        return;
      }

      const context =
        canvas.getContext("2d");

      if (!context) {
        return;
      }

      const pixelRatio =
        Math.min(
          window.devicePixelRatio || 1,

          CONFIG.maximumPixelRatio,
        );

      const width =
        size.width;

      const height =
        size.height;

      canvas.width =
        Math.round(
          width * pixelRatio,
        );

      canvas.height =
        Math.round(
          height * pixelRatio,
        );

      context.setTransform(
        pixelRatio,

        0,

        0,

        pixelRatio,

        0,

        0,
      );

      context.clearRect(
        0,

        0,

        width,

        height,
      );

      const centerX =
        width / 2 +
        camera.pan[0];

      const centerY =
        height / 2 +
        camera.pan[1];

      const baseScale =
        Math.min(
          width,

          height,
        ) *
        0.39 /
        frame.radius;

      const cameraDistance =
        frame.radius * 4;

      function project(
        point: Vector3,
      ) {
        const rotated =
          rotatePoint(
            subtract(
              point,

              frame.center,
            ),

            camera.rotation,
          );

        const depth =
          rotated[2];

        const distance =
          cameraDistance - depth;

        const visible =
          camera.projection ===
            "orthographic" ||

          distance >
            frame.radius * 0.001;

        const perspective =
          camera.projection ===
            "perspective"

            ? cameraDistance /
              Math.max(
                distance,

                frame.radius * 0.001,
              )

            : 1;

        const scale =
          baseScale *
          camera.zoom *
          perspective;

        return {
          x:
            centerX +
            rotated[0] * scale,

          y:
            centerY -
            rotated[1] * scale,

          depth,

          visible,
        };
      }

      const points =
        worldVertices.map(
          (item): ProjectedPoint => ({
            id:
              item.vertex.id,

            ...project(
              item.position,
            ),
          }),
        );

      projectedRef.current =
        points;

      const pointMap =
        new Map(
          points.map(
            (point) => [
              point.id,

              point,
            ],
          ),
        );

      /* Subtle spatial grid. */

      context.strokeStyle =
        "rgba(175, 196, 214, 0.055)";

      context.lineWidth = 0.6;

      const gridRadius =
        frame.radius * 1.2;

      for (
        let i = -5;
        i <= 5;
        i++
      ) {
        const offset =
          i / 5 * gridRadius;

        const lines:
          [Vector3, Vector3][] = [
            [
              [
                frame.center[0] - gridRadius,

                frame.center[1] - gridRadius,

                frame.center[2] + offset,
              ],

              [
                frame.center[0] + gridRadius,

                frame.center[1] - gridRadius,

                frame.center[2] + offset,
              ],
            ],

            [
              [
                frame.center[0] + offset,

                frame.center[1] - gridRadius,

                frame.center[2] - gridRadius,
              ],

              [
                frame.center[0] + offset,

                frame.center[1] - gridRadius,

                frame.center[2] + gridRadius,
              ],
            ],
          ];

        for (
          const [start, end]
          of lines
        ) {
          const a =
            project(start);

          const b =
            project(end);

          if (
            !a.visible ||
            !b.visible
          ) {
            continue;
          }

          context.beginPath();

          context.moveTo(
            a.x,

            a.y,
          );

          context.lineTo(
            b.x,

            b.y,
          );

          context.stroke();
        }
      }

      /* Surface geometry. */

      if (
        display.faces ||

        selection?.kind === "faces"
      ) {
        const faces =
          object.geometry.faces
            .filter(
              (face) =>
                display.faces ||

                face.id ===
                  selection?.id,
            )
            .map(
              (face) => {
                const points =
                  face.vertexIds.map(
                    (id) =>
                      pointMap.get(id),
                  );

                if (
                  points.some(
                    (point) =>
                      !point?.visible,
                  )
                ) {
                  return null;
                }

                const a =
                  points[0]!;

                const b =
                  points[1]!;

                const c =
                  points[2]!;

                return {
                  face,

                  a,

                  b,

                  c,

                  depth:
                    (
                      a.depth +
                      b.depth +
                      c.depth
                    ) / 3,
                };
              },
            )
            .filter(
              (
                item,
              ): item is NonNullable<
                typeof item
              > =>
                item !== null,
            )
            .sort(
              (a, b) =>
                a.depth - b.depth,
            );

        for (const item of faces) {
          const selected =
            selection?.kind ===
              "faces" &&

            selection.id ===
              item.face.id;

          context.fillStyle =
            selected

              ? "rgba(220, 239, 255, 0.42)"

              : "rgba(139, 172, 198, 0.035)";

          context.beginPath();

          context.moveTo(
            item.a.x,

            item.a.y,
          );

          context.lineTo(
            item.b.x,

            item.b.y,
          );

          context.lineTo(
            item.c.x,

            item.c.y,
          );

          context.closePath();

          context.fill();
        }
      }

      /* Structural and functional edges. */

      if (
        display.edges ||

        selection?.kind === "edges"
      ) {
        const edges =
          object.geometry.edges
            .filter(
              (edge) =>
                display.edges ||

                edge.id ===
                  selection?.id,
            )
            .map(
              (edge) => {
                const source =
                  pointMap.get(
                    edge.sourceId,
                  );

                const target =
                  pointMap.get(
                    edge.targetId,
                  );

                if (
                  !source?.visible ||

                  !target?.visible
                ) {
                  return null;
                }

                return {
                  edge,

                  source,

                  target,

                  depth:
                    (
                      source.depth +
                      target.depth
                    ) / 2,
                };
              },
            )
            .filter(
              (
                item,
              ): item is NonNullable<
                typeof item
              > =>
                item !== null,
            )
            .sort(
              (a, b) =>
                a.depth - b.depth,
            );

        for (const item of edges) {
          const selected =
            (
              selection?.kind ===
                "edges" &&

              selection.id ===
                item.edge.id
            ) ||

            (
              highlighted.has(
                item.edge.sourceId,
              ) &&

              highlighted.has(
                item.edge.targetId,
              )
            );

          const proposed =
            item.edge.kind ===
              "proposed-interface";

          const trajectory =
            item.edge.kind ===
              "trajectory";

          context.strokeStyle =
            selected

              ? "rgba(239, 248, 255, 0.98)"

              : proposed

                ? "rgba(201, 183, 144, 0.8)"

                : trajectory

                  ? "rgba(178, 215, 244, 0.72)"

                  : "rgba(155, 183, 207, 0.42)";

          context.lineWidth =
            selected

              ? 1.8

              : 0.75;

          context.setLineDash(
            proposed

              ? [4, 5]

              : [],
          );

          context.beginPath();

          context.moveTo(
            item.source.x,

            item.source.y,
          );

          context.lineTo(
            item.target.x,

            item.target.y,
          );

          context.stroke();

          context.setLineDash([]);

          if (item.edge.directed) {
            const angle =
              Math.atan2(
                item.target.y -
                  item.source.y,

                item.target.x -
                  item.source.x,
              );

            const x =
              item.target.x;

            const y =
              item.target.y;

            context.beginPath();

            context.moveTo(
              x -
                Math.cos(angle - 0.45) *
                6,

              y -
                Math.sin(angle - 0.45) *
                6,
            );

            context.lineTo(
              x,

              y,
            );

            context.lineTo(
              x -
                Math.cos(angle + 0.45) *
                6,

              y -
                Math.sin(angle + 0.45) *
                6,
            );

            context.stroke();
          }
        }
      }

      /* Vertices and component anchors. */

      const vertexMap =
        new Map(
          object.geometry.vertices.map(
            (vertex) => [
              vertex.id,

              vertex,
            ],
          ),
        );

      const ordered =
        [...points].sort(
          (a, b) =>
            a.depth - b.depth,
        );

      for (const point of ordered) {
        if (!point.visible) {
          continue;
        }

        const vertex =
          vertexMap.get(
            point.id,
          );

        if (!vertex) {
          continue;
        }

        const selected =
          highlighted.has(
            point.id,
          );

        if (
          display.vertices ||

          selected
        ) {
          context.fillStyle =
            selected

              ? "#f2f8ff"

              : "rgba(196, 217, 234, 0.72)";

          context.beginPath();

          context.arc(
            point.x,

            point.y,

            selected

              ? 3.4

              : vertex.primitive === "point"

                ? 2

                : 1.1,

            0,

            Math.PI * 2,
          );

          context.fill();
        }

        if (
          display.labels &&

          vertex.label
        ) {
          context.font =
            "10px system-ui, sans-serif";

          context.fillStyle =
            "rgba(224, 236, 247, 0.85)";

          context.fillText(
            vertex.label.slice(0, 60),

            point.x + 6,

            point.y - 6,
          );
        }
      }

      /* Orientation indicator. */

      if (display.axes) {
        const originX = 32;

        const originY =
          height - 34;

        const axes: {
          vector: Vector3;

          label: string;

          color: string;
        }[] = [
          {
            vector: [1, 0, 0],

            label: "X",

            color: "#d3a6a6",
          },

          {
            vector: [0, 1, 0],

            label: "Y",

            color: "#a8c8b3",
          },

          {
            vector: [0, 0, 1],

            label: "Z",

            color: "#a7bddc",
          },
        ];

        context.lineWidth = 1;

        context.font =
          "10px system-ui, sans-serif";

        for (const axis of axes) {
          const point =
            rotatePoint(
              axis.vector,

              camera.rotation,
            );

          const x =
            originX +
            point[0] * 24;

          const y =
            originY -
            point[1] * 24;

          context.strokeStyle =
            axis.color;

          context.fillStyle =
            axis.color;

          context.beginPath();

          context.moveTo(
            originX,

            originY,
          );

          context.lineTo(
            x,

            y,
          );

          context.stroke();

          context.fillText(
            axis.label,

            x + 3,

            y - 3,
          );
        }
      }
    },

    [
      object,

      camera,

      display,

      selection,

      highlighted,

      worldVertices,

      frame,

      size,
    ],
  );

  /* --------------------------------------------------------
     POINTER INTERACTION
  -------------------------------------------------------- */

  function handlePointerDown(
    event:
      ReactPointerEvent<HTMLCanvasElement>,
  ) {
    if (
      event.button !== 0 &&

      event.button !== 1
    ) {
      return;
    }

    event.currentTarget.setPointerCapture(
      event.pointerId,
    );

    dragRef.current = {
      pointerId:
        event.pointerId,

      x:
        event.clientX,

      y:
        event.clientY,

      startX:
        event.clientX,

      startY:
        event.clientY,

      moved:
        false,

      pan:
        event.shiftKey ||

        event.button === 1,
    };
  }

  function handlePointerMove(
    event:
      ReactPointerEvent<HTMLCanvasElement>,
  ) {
    const drag =
      dragRef.current;

    if (
      !drag ||

      drag.pointerId !==
        event.pointerId
    ) {
      return;
    }

    const dx =
      event.clientX -
      drag.x;

    const dy =
      event.clientY -
      drag.y;

    drag.x =
      event.clientX;

    drag.y =
      event.clientY;

    if (
      Math.hypot(
        event.clientX -
          drag.startX,

        event.clientY -
          drag.startY,
      ) > 4
    ) {
      drag.moved = true;
    }

    if (!drag.moved) {
      return;
    }

    if (drag.pan) {
      onCameraChange({
        ...camera,

        pan: [
          camera.pan[0] + dx,

          camera.pan[1] + dy,
        ],
      });

      return;
    }

    onCameraChange({
      ...camera,

      rotation: [
        (
          camera.rotation[0] +
          dy * 0.45
        ) % 360,

        (
          camera.rotation[1] +
          dx * 0.45
        ) % 360,

        camera.rotation[2],
      ],
    });
  }

  function handlePointerUp(
    event:
      ReactPointerEvent<HTMLCanvasElement>,
  ) {
    const drag =
      dragRef.current;

    if (
      !drag ||

      drag.pointerId !==
        event.pointerId
    ) {
      return;
    }

    dragRef.current = null;

    if (
      event.currentTarget.hasPointerCapture(
        event.pointerId,
      )
    ) {
      event.currentTarget.releasePointerCapture(
        event.pointerId,
      );
    }

    if (drag.moved) {
      return;
    }

    const bounds =
      event.currentTarget
        .getBoundingClientRect();

    const x =
      event.clientX -
      bounds.left;

    const y =
      event.clientY -
      bounds.top;

    let nearest:
      ProjectedPoint | null =
        null;

    let distance = 12;

    for (
      const point
      of projectedRef.current
    ) {
      if (!point.visible) {
        continue;
      }

      const next =
        Math.hypot(
          point.x - x,

          point.y - y,
        );

      if (
        next < distance ||

        (
          next === distance &&

          nearest !== null &&

          point.depth >
            nearest.depth
        )
      ) {
        nearest = point;

        distance = next;
      }
    }

    onSelect(
      nearest

        ? {
            kind: "vertices",

            id: nearest.id,
          }

        : null,
    );
  }

  return (
    <div
      ref={containerRef}
      className="gs-viewport"
    >
      <canvas
        ref={canvasRef}
        className="gs-canvas"
        aria-label={
          `Interactive normalized geometry: ${object.title}`
        }
        onPointerDown={
          handlePointerDown
        }
        onPointerMove={
          handlePointerMove
        }
        onPointerUp={
          handlePointerUp
        }
        onPointerCancel={() => {
          dragRef.current = null;
        }}
        onLostPointerCapture={() => {
          dragRef.current = null;
        }}
      />

      <div className="gs-viewport-caption">
        <span>
          {humanize(object.kind)}
        </span>

        <small>
          {camera.projection}
          {" · "}
          normalized
        </small>
      </div>

      <div className="gs-viewport-help">
        Drag to orbit · Shift + drag to pan
      </div>
    </div>
  );
}

/* ==========================================================
   NUMERIC FIELD
========================================================== */

function NumericField({
  label,

  value,

  minimum,

  maximum,

  step = "any",

  onChange,

  disabled = false,
}: {
  label: string;

  value: number;

  minimum?: number;

  maximum?: number;

  step?: number | "any";

  onChange: (
    value: number,
  ) => void;

  disabled?: boolean;
}) {
  const [draft, setDraft] =
    useState(
      String(value),
    );

  useEffect(
    () => {
      setDraft(
        String(value),
      );
    },

    [value],
  );

  return (
    <label className="gs-field">
      <span>
        {label}
      </span>

      <input
        type="number"
        value={draft}
        min={minimum}
        max={maximum}
        step={step}
        disabled={disabled}
        onChange={(event) => {
          const text =
            event.target.value;

          setDraft(text);

          if (!text.trim()) {
            return;
          }

          const next =
            Number(text);

          if (
            Number.isFinite(next) &&

            (
              minimum === undefined ||

              next >= minimum
            ) &&

            (
              maximum === undefined ||

              next <= maximum
            )
          ) {
            onChange(next);
          }
        }}
        onBlur={() => {
          setDraft(
            String(value),
          );
        }}
      />
    </label>
  );
}

/* ==========================================================
   TRANSFORMATION EDITOR
========================================================== */

function TransformEditor({
  transform,

  onChange,

  disabled,
}: {
  transform: SpatialTransform;

  onChange: (
    value: SpatialTransform,
  ) => void;

  disabled: boolean;
}) {
  const sections: {
    key: keyof SpatialTransform;

    title: string;

    minimum: number;

    maximum: number;

    step: number;
  }[] = [
    {
      key: "translation",

      title:
        "Translation · normalized",

      minimum: -1000000,

      maximum: 1000000,

      step: 0.1,
    },

    {
      key: "rotation",

      title:
        "Rotation · degrees",

      minimum: -360000,

      maximum: 360000,

      step: 5,
    },

    {
      key: "scale",

      title:
        "Scale · dimensionless",

      minimum:
        CONFIG.minimumScale,

      maximum:
        CONFIG.maximumScale,

      step: 0.1,
    },
  ];

  return (
    <div className="gs-stack">
      {sections.map(
        (section) => (
          <div
            key={section.key}
            className="gs-stack"
          >
            <div className="gs-label">
              {section.title}
            </div>

            <div className="gs-axis-grid">
              {AXES.map(
                (axis, index) => (
                  <NumericField
                    key={axis}
                    label={axis}
                    value={
                      transform[
                        section.key
                      ][index]
                    }
                    minimum={
                      section.minimum
                    }
                    maximum={
                      section.maximum
                    }
                    step={
                      section.step
                    }
                    disabled={
                      disabled
                    }
                    onChange={(value) => {
                      const vector = [
                        ...transform[
                          section.key
                        ],
                      ] as Vector3;

                      vector[index] =
                        value;

                      onChange({
                        ...transform,

                        [section.key]:
                          vector,
                      });
                    }}
                  />
                ),
              )}
            </div>
          </div>
        ),
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() =>
          onChange(
            identityTransform(),
          )
        }
      >
        Reset transformation
      </button>
    </div>
  );
}

/* ==========================================================
   STRUCTURE EXPLORER
========================================================== */

function StructureExplorer({
  object,

  selection,

  onSelect,
}: {
  object: SpatialObject;

  selection: Selection | null;

  onSelect: (
    value: Selection | null,
  ) => void;
}) {
  const [kind, setKind] =
    useState<ExplorerKind>(
      "groups",
    );

  const [query, setQuery] =
    useState("");

  const [page, setPage] =
    useState(0);

  const categories:
    ExplorerKind[] = [
      "groups",

      "vertices",

      "edges",

      "faces",
    ];

  const elements =
    useMemo(
      () => {
        const items:
          ExplorerElement[] =
            object.geometry[kind];

        const search =
          query.trim()
            .toLowerCase();

        if (!search) {
          return items;
        }

        return items.filter(
          (item) =>
            JSON.stringify(item)
              .toLowerCase()
              .includes(search),
        );
      },

      [object, kind, query],
    );

  const pages =
    Math.max(
      1,

      Math.ceil(
        elements.length /
        CONFIG.explorerPageSize,
      ),
    );

  const currentPage =
    Math.min(
      page,

      pages - 1,
    );

  const visible =
    elements.slice(
      currentPage *
        CONFIG.explorerPageSize,

      (
        currentPage + 1
      ) *
        CONFIG.explorerPageSize,
    );

  const selected =
    selection

      ? object.geometry[
          selection.kind
        ].find(
          (item) =>
            item.id ===
            selection.id,
        )

      : undefined;

  function label(
    item: ExplorerElement,
  ): string {
    if ("name" in item) {
      return item.name;
    }

    if (
      "label" in item &&

      item.label
    ) {
      return item.label;
    }

    if ("position" in item) {
      return formatVector(
        item.position,
      );
    }

    if ("kind" in item) {
      return humanize(
        item.kind,
      );
    }

    return item.id.slice(0, 12);
  }

  return (
    <div className="gs-stack">
      <div className="gs-controls">
        {categories.map(
          (category) => (
            <button
              type="button"
              key={category}
              aria-pressed={
                kind === category
              }
              className={
                kind === category

                  ? "gs-active"

                  : ""
              }
              onClick={() => {
                setKind(category);

                setPage(0);
              }}
            >
              {humanize(category)}
              {" "}
              {object.geometry[
                category
              ].length}
            </button>
          ),
        )}
      </div>

      <input
        type="search"
        value={query}
        placeholder="Search geometry..."
        aria-label="Search geometry"
        onChange={(event) => {
          setQuery(
            event.target.value,
          );

          setPage(0);
        }}
      />

      <div className="gs-explorer-list">
        {visible.map(
          (item, index) => (
            <button
              type="button"
              key={item.id}
              className={
                selection?.id ===
                  item.id &&

                selection.kind ===
                  kind

                  ? "gs-active"

                  : ""
              }
              onClick={() =>
                onSelect({
                  kind,

                  id: item.id,
                })
              }
            >
              <small>
                {
                  currentPage *
                    CONFIG.explorerPageSize +
                  index + 1
                }
              </small>

              <span>
                {label(item)}
              </span>
            </button>
          ),
        )}

        {visible.length === 0 && (
          <p className="gs-muted">
            No matching elements.
          </p>
        )}
      </div>

      <div className="gs-pagination">
        <button
          type="button"
          disabled={
            currentPage === 0
          }
          onClick={() =>
            setPage(
              currentPage - 1,
            )
          }
        >
          Previous
        </button>

        <small>
          {currentPage + 1}
          {" / "}
          {pages}
        </small>

        <button
          type="button"
          disabled={
            currentPage >= pages - 1
          }
          onClick={() =>
            setPage(
              currentPage + 1,
            )
          }
        >
          Next
        </button>
      </div>

      {selected && (
        <div className="gs-detail">
          <div className="gs-heading-row">
            <strong>
              Selected element
            </strong>

            <button
              type="button"
              onClick={() =>
                onSelect(null)
              }
            >
              Clear
            </button>
          </div>

          {"position" in selected && (
            <>
              <p>
                Local coordinates
                {" · "}
                normalized
              </p>

              <code>
                {
                  formatVector(
                    selected.position,
                  )
                }
              </code>

              <p>
                World coordinates
                {" · "}
                normalized
              </p>

              <code>
                {
                  formatVector(
                    transformPoint(
                      selected.position,

                      object.transformationMatrix,
                    ),
                  )
                }
              </code>
            </>
          )}

          <pre>
            {
              JSON.stringify(
                selected,

                null,

                2,
              )
            }
          </pre>
        </div>
      )}
    </div>
  );
}

/* ==========================================================
   SOURCE URL VALIDATION
========================================================== */

function safeSourceURL(
  value: string,
): string | null {
  try {
    const url =
      new URL(value);

    if (
      url.protocol !== "https:" &&

      url.protocol !== "http:"
    ) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

/* ==========================================================
   MAIN CONSTRUCTION WORKSPACE
========================================================== */

export default function GenesisSpatial({
  initialObjectId,

  initialSignalId,

  onTransfer,

  onCompositionTransfer,
}: GenesisSpatialProps = {}) {
  const [catalog, setCatalog] =
    useState<SpatialCatalog | null>(
      null,
    );

  const [construction, setConstruction] =
    useState<
      SpatialConstructionOutput | null
    >(null);

  const [draft, setDraft] =
    useState<
      SpatialConstructionRecipe | null
    >(null);

  const [composition, setComposition] =
    useState<SpatialCompositionRecipe>({
      title:
        "Genesis Spatial Composition",

      instances: [],
    });

  const [
    compositionOutput,
    setCompositionOutput,
  ] =
    useState<
      SpatialCompositionOutput | null
    >(null);

  const [mode, setMode] =
    useState<WorkspaceMode>(
      "object",
    );

  const [tab, setTab] =
    useState<WorkspaceTab>(
      "transform",
    );

  const [camera, setCamera] =
    useState<CameraState>(
      defaultCamera,
    );

  const [display, setDisplay] =
    useState<DisplayOptions>({
      vertices: true,

      edges: true,

      faces: true,

      axes: true,

      labels: false,
    });

  const [selection, setSelection] =
    useState<Selection | null>(
      null,
    );

  const [query, setQuery] =
    useState("");

  const [origin, setOrigin] =
    useState<
      "all" | "discovery" | "invention"
    >("all");

  const [signalFilter, setSignalFilter] =
    useState(
      initialSignalId || "",
    );

  const [catalogPage, setCatalogPage] =
    useState(0);

  const [layout, setLayout] =
    useState<SpatialLayout>(
      "radial",
    );

  const [spacing, setSpacing] =
    useState(3);

  const [
    selectedInstance,
    setSelectedInstance,
  ] =
    useState<string | null>(
      null,
    );

  const [busy, setBusy] =
    useState<string | null>(
      null,
    );

  const [error, setError] =
    useState<string | null>(
      null,
    );

  const [notice, setNotice] =
    useState<string | null>(
      null,
    );

  const mountedRef =
    useRef(false);

  const busyRef =
    useRef(false);

  /* --------------------------------------------------------
     ACTION EXECUTION
  -------------------------------------------------------- */

  const execute =
    useCallback(
      async (
        label: string,

        task: () => Promise<void>,
      ) => {
        if (busyRef.current) {
          return;
        }

        busyRef.current = true;

        setBusy(label);

        setError(null);

        setNotice(null);

        try {
          await task();
        } catch (error) {
          if (
            mountedRef.current
          ) {
            setError(
              error instanceof Error

                ? error.message

                : "Spatial operation failed.",
            );
          }
        } finally {
          busyRef.current = false;

          if (
            mountedRef.current
          ) {
            setBusy(null);
          }
        }
      },

      [],
    );

  const acceptConstruction =
    useCallback(
      (
        output: SpatialConstructionOutput,
      ) => {
        setConstruction(
          output,
        );

        setDraft(
          cloneRecipe(
            output.recipe,
          ),
        );

        setMode("object");

        setSelection(null);
      },

      [],
    );

  const acceptComposition =
    useCallback(
      (
        output: SpatialCompositionOutput,
      ) => {
        setCompositionOutput(
          output,
        );

        setComposition(
          output.composition,
        );

        setMode(
          "composition",
        );

        setSelection(null);

        setCamera(
          defaultCamera(),
        );
      },

      [],
    );

  /* --------------------------------------------------------
     INITIALIZATION
  -------------------------------------------------------- */

  const refreshCatalog =
    useCallback(
      async () => {
        await execute(
          "Loading scientific structures",

          async () => {
            const response =
              await loadSpatialCatalogAction();

            if (
              response.success === false
            ) {
              throw new Error(
                response.error,
              );
            }

            if (
              !mountedRef.current
            ) {
              return;
            }

            const next =
              response.data;

            setCatalog(next);

            setCatalogPage(0);

            setConstruction(null);

            setDraft(null);

            setCompositionOutput(null);

            setComposition({
              title:
                "Genesis Spatial Composition",

              instances: [],
            });

            setSelectedInstance(null);

            setSelection(null);

            setMode("object");

            setCamera(
              defaultCamera(),
            );

            const first =
              next.items.find(
                (item) =>
                  item.id ===
                  initialObjectId,
              ) ||

              next.items.find(
                (item) =>
                  initialSignalId &&

                  item.signalIds.includes(
                    initialSignalId,
                  ),
              ) ||

              next.items[0];

            if (!first) {
              return;
            }

            const opened =
              await openSpatialObjectAction(
                next.fingerprint,

                first.id,

                first.fingerprint,
              );

            if (
              opened.success === false
            ) {
              throw new Error(
                opened.error,
              );
            }

            if (
              mountedRef.current
            ) {
              acceptConstruction(
                opened.data,
              );
            }
          },
        );
      },

      [
        execute,

        acceptConstruction,

        initialObjectId,

        initialSignalId,
      ],
    );

  useEffect(
    () => {
      mountedRef.current = true;

      void refreshCatalog();

      return () => {
        mountedRef.current = false;
      };
    },

    [refreshCatalog],
  );

  /* --------------------------------------------------------
     DERIVED WORKSPACE STATE
  -------------------------------------------------------- */

  const object =
    mode === "composition"

      ? compositionOutput?.object || null

      : construction?.object || null;

  const inspection:
    SpatialInspection | null =
      mode === "composition"

        ? compositionOutput?.inspection ||
          null

        : construction?.inspection ||
          null;

  const dirty =
    Boolean(
      draft &&

      construction &&

      JSON.stringify(draft) !==
        JSON.stringify(
          construction.recipe,
        ),
    );

  const compositionDirty =
    !compositionOutput ||

    JSON.stringify(composition) !==
      JSON.stringify(
        compositionOutput.composition,
      );

  const filteredCatalog =
    useMemo(
      () => {
        const terms =
          query
            .trim()
            .normalize("NFKC")
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean);

        return (
          catalog?.items || []
        ).filter(
          (item) => {
            if (
              origin !== "all" &&

              item.origin !== origin
            ) {
              return false;
            }

            if (
              signalFilter &&

              !item.signalIds.includes(
                signalFilter,
              )
            ) {
              return false;
            }

            const content = [
              item.title,

              item.description,

              item.kind,

              item.origin,

              ...item.modelFamilies,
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
      },

      [
        catalog,

        query,

        origin,

        signalFilter,
      ],
    );

  const catalogPages =
    Math.max(
      1,

      Math.ceil(
        filteredCatalog.length /
        CONFIG.catalogPageSize,
      ),
    );

  const currentCatalogPage =
    Math.min(
      catalogPage,

      catalogPages - 1,
    );

  const visibleCatalog =
    filteredCatalog.slice(
      currentCatalogPage *
        CONFIG.catalogPageSize,

      (
        currentCatalogPage + 1
      ) *
        CONFIG.catalogPageSize,
    );

  const instance =
    composition.instances.find(
      (item) =>
        item.instanceId ===
        selectedInstance,
    );

  /* --------------------------------------------------------
     OBJECT OPERATIONS
  -------------------------------------------------------- */

  function openObject(
    item: SpatialCatalogItem,
  ) {
    if (!catalog) {
      return;
    }

    if (
      dirty &&

      !window.confirm(
        "Discard unapplied object changes?",
      )
    ) {
      return;
    }

    void execute(
      "Opening spatial structure",

      async () => {
        const response =
          await openSpatialObjectAction(
            catalog.fingerprint,

            item.id,

            item.fingerprint,
          );

        if (
          response.success === false
        ) {
          throw new Error(
            response.error,
          );
        }

        if (
          mountedRef.current
        ) {
          acceptConstruction(
            response.data,
          );

          setCamera(
            defaultCamera(),
          );
        }
      },
    );
  }

  function applyConstruction() {
    if (
      !catalog ||
      !draft
    ) {
      return;
    }

    void execute(
      "Reconstructing scientific geometry",

      async () => {
        const response =
          await constructSpatialObjectAction({
            collectionFingerprint:
              catalog.fingerprint,

            recipe:
              draft,
          });

        if (
          response.success === false
        ) {
          throw new Error(
            response.error,
          );
        }

        if (
          mountedRef.current
        ) {
          acceptConstruction(
            response.data,
          );

          setNotice(
            "Construction revision updated.",
          );
        }
      },
    );
  }

  /* --------------------------------------------------------
     COMPOSITION OPERATIONS
  -------------------------------------------------------- */

  function addInstance(
    recipe: SpatialConstructionRecipe,
  ) {
    if (
      composition.instances.length >=
      CONFIG.maximumComposition
    ) {
      setError(
        "The composition instance limit has been reached.",
      );

      return;
    }

    const instanceId =
      crypto.randomUUID();

    const next:
      SpatialConstructionInstance = {
        instanceId,

        recipe:
          cloneRecipe(recipe),

        placement: {
          ...identityTransform(),

          translation: [
            composition.instances.length * 3,

            0,

            0,
          ],
        },
      };

    setComposition(
      (previous) => ({
        ...previous,

        instances: [
          ...previous.instances,

          next,
        ],
      }),
    );

    setSelectedInstance(
      instanceId,
    );

    setTab(
      "composition",
    );

    setNotice(
      "Structure added. Build the composition to display its updated geometry.",
    );
  }

  function addCatalogInstance(
    item: SpatialCatalogItem,
  ) {
    addInstance({
      objectId:
        item.id,

      sourceFingerprint:
        item.fingerprint,

      parameters: {},

      transform:
        identityTransform(),
    });
  }

  function removeInstance(
    instanceId: string,
  ) {
    setComposition(
      (previous) => ({
        ...previous,

        instances:
          previous.instances.filter(
            (item) =>
              item.instanceId !==
              instanceId,
          ),
      }),
    );

    if (
      selectedInstance ===
      instanceId
    ) {
      setSelectedInstance(null);
    }
  }

  function updatePlacement(
    instanceId: string,

    placement: SpatialTransform,
  ) {
    setComposition(
      (previous) => ({
        ...previous,

        instances:
          previous.instances.map(
            (item) =>
              item.instanceId ===
                instanceId

                ? {
                    ...item,

                    placement,
                  }

                : item,
          ),
      }),
    );
  }

  function buildComposition(
    automatic = false,
  ) {
    if (
      !catalog ||

      composition.instances.length === 0
    ) {
      return;
    }

    void execute(
      automatic

        ? "Arranging spatial structures"

        : "Building spatial composition",

      async () => {
        const request = {
          collectionFingerprint:
            catalog.fingerprint,

          composition,
        };

        const response =
          automatic

            ? await layoutSpatialWorkspaceAction({
                ...request,

                layout,

                spacing,
              })

            : await composeSpatialWorkspaceAction(
                request,
              );

        if (
          response.success === false
        ) {
          throw new Error(
            response.error,
          );
        }

        if (
          mountedRef.current
        ) {
          acceptComposition(
            response.data,
          );

          setNotice(
            "Visual composition generated. Physical compatibility remains unverified.",
          );
        }
      },
    );
  }

  /* --------------------------------------------------------
     PORTABLE EXPORT
  -------------------------------------------------------- */

  function exportWorkspace() {
    if (
      !catalog ||
      !object
    ) {
      return;
    }

    void execute(
      "Preparing portable workspace",

      async () => {
        const response =
          await exportSpatialWorkspaceAction({
            collectionFingerprint:
              catalog.fingerprint,

            construction:
              mode === "object"

                ? construction?.recipe ||
                  null

                : null,

            composition:
              mode === "composition"

                ? compositionOutput
                    ?.composition ||
                  null

                : null,
          });

        if (
          response.success === false
        ) {
          throw new Error(
            response.error,
          );
        }

        if (
          !mountedRef.current
        ) {
          return;
        }

        downloadJSON(
          `genesis-spatial-${object.id}.json`,

          response.data,
        );

        setNotice(
          "Portable workspace exported. No archive record has been published.",
        );
      },
    );
  }

  /* --------------------------------------------------------
     CAPABILITY TRANSFER
  -------------------------------------------------------- */

  function transfer(
    destination:
      | "simulation"
      | "synthesis",
  ) {
    if (
      !catalog ||
      !object
    ) {
      return;
    }

    if (
      mode === "composition"
    ) {
      if (
        destination !== "synthesis" ||

        !compositionOutput ||

        compositionDirty
      ) {
        return;
      }

      if (
        onCompositionTransfer
      ) {
        onCompositionTransfer(
          object,

          compositionOutput.composition,
        );
      } else {
        downloadJSON(
          `genesis-synthesis-handoff-${object.id}.json`,

          {
            format:
              "archenova.genesis.spatial-handoff",

            schemaVersion: 1,

            destination:
              "synthesis",

            collectionFingerprint:
              catalog.fingerprint,

            objectId:
              object.id,

            objectFingerprint:
              object.fingerprint,

            composition:
              compositionOutput.composition,

            object,

            physicallyValidated:
              false,

            integratedModelAvailable:
              false,
          },
        );

        setNotice(
          "Synthesis handoff exported. Direct workspace integration is pending.",
        );
      }

      return;
    }

    if (
      !construction ||
      dirty
    ) {
      return;
    }

    void execute(
      "Preparing capability transfer",

      async () => {
        const response =
          await prepareSpatialTransferAction(
            {
              collectionFingerprint:
                catalog.fingerprint,

              recipe:
                construction.recipe,
            },

            destination,
          );

        if (
          response.success === false
        ) {
          throw new Error(
            response.error,
          );
        }

        if (
          !mountedRef.current
        ) {
          return;
        }

        if (onTransfer) {
          onTransfer(
            destination,

            object,

            construction.recipe,
          );
        } else {
          downloadJSON(
            `genesis-${destination}-handoff-${object.id}.json`,

            {
              format:
                "archenova.genesis.spatial-handoff",

              schemaVersion: 1,

              ...response.data,

              object,
            },
          );

          setNotice(
            `${humanize(destination)} handoff exported. Direct workspace integration is pending.`,
          );
        }
      },
    );
  }

  /* --------------------------------------------------------
     WORKSPACE NAVIGATION
  -------------------------------------------------------- */

  const tabs: {
    id: WorkspaceTab;

    label: string;
  }[] = [
    {
      id: "transform",

      label: "Transform",
    },

    {
      id: "parameters",

      label: "Parameters",
    },

    {
      id: "composition",

      label: "Composition",
    },

    {
      id: "explorer",

      label: "Structure",
    },

    {
      id: "evidence",

      label: "Evidence",
    },
  ];

  const locked =
    busy !== null;

  const activeDirty =
    mode === "object"

      ? dirty

      : compositionDirty;

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <section
      id="genesis-spatial"
      className="gs-root"
      aria-busy={locked}
    >
      {/* HEADER */}

      <header className="gs-header">
        <div>
          <div className="gs-eyebrow">
            Genesis / 03
          </div>

          <h2>
            Spatial Construction
          </h2>

          <p>
            Explore, transform and compose
            scientific structures in an
            interactive spatial environment.
          </p>
        </div>

        <button
          type="button"
          disabled={locked}
          onClick={() => {
            if (
              (
                dirty ||

                composition.instances.length > 0
              ) &&

              !window.confirm(
                "Refreshing the catalog will reset the current workspace. Continue?",
              )
            ) {
              return;
            }

            void refreshCatalog();
          }}
        >
          Refresh structures
        </button>
      </header>

      {/* STATUS */}

      {busy && (
        <div
          className="gs-status"
          role="status"
        >
          <span className="gs-spinner"/>

          {busy}
          {"…"}
        </div>
      )}

      {error && (
        <div
          className="gs-status gs-error"
          role="alert"
        >
          {error}

          <button
            type="button"
            onClick={() =>
              setError(null)
            }
          >
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div
          className="gs-status"
          role="status"
        >
          {notice}
        </div>
      )}

      {/* CATALOG STATISTICS */}

      {catalog && (
        <>
          <div className="gs-metrics">
            {[
              [
                "Structures",

                catalog.statistics.objects,
              ],

              [
                "Discovery",

                catalog.statistics.discoveryObjects,
              ],

              [
                "Invention",

                catalog.statistics.inventionObjects,
              ],

              [
                "Reference candidates",

                catalog.statistics.simulationCandidates,
              ],
            ].map(
              ([label, value]) => (
                <div
                  key={label}
                  className="gs-metric"
                >
                  <span>
                    {label}
                  </span>

                  <strong>
                    {value}
                  </strong>
                </div>
              ),
            )}
          </div>

          <div className="gs-revision">
            Signal revision
            {" · "}
            {
              catalog.signalFingerprint
                .slice(0, 16)
            }

            {catalog.signalUpdatedAt && (
              <>
                {" · "}

                {
                  catalog.signalUpdatedAt
                }
              </>
            )}
          </div>

          {catalog.error && (
            <p className="gs-error">
              {catalog.error}
            </p>
          )}

          {catalog.warnings.length > 0 && (
            <details className="gs-detail">
              <summary>
                Generation warnings
                {" · "}
                {catalog.warnings.length}
                {" displayed"}
              </summary>

              {catalog.warnings.map(
                (warning, index) => (
                  <p key={index}>
                    {warning}
                  </p>
                ),
              )}
            </details>
          )}
        </>
      )}

      {/* PRIMARY SPATIAL ENVIRONMENT */}

      {object && inspection && (
        <div className="gs-environment">
          <div className="gs-scene-header">
            <div>
              <div className="gs-eyebrow">
                {
                  humanize(
                    object.representation,
                  )
                }
              </div>

              <h3>
                {object.title}
              </h3>

              <p>
                {object.description}
              </p>
            </div>

            <div className="gs-controls">
              <button
                type="button"
                className={
                  mode === "object"

                    ? "gs-active"

                    : ""
                }
                disabled={
                  locked ||
                  !construction
                }
                onClick={() => {
                  setMode("object");

                  setSelection(null);

                  setCamera(
                    defaultCamera(),
                  );
                }}
              >
                Object
              </button>

              <button
                type="button"
                className={
                  mode === "composition"

                    ? "gs-active"

                    : ""
                }
                disabled={
                  locked ||
                  !compositionOutput
                }
                onClick={() => {
                  setMode(
                    "composition",
                  );

                  setSelection(null);

                  setCamera(
                    defaultCamera(),
                  );
                }}
              >
                Composition
              </button>
            </div>
          </div>

          <div className="gs-camera-toolbar">
            <div className="gs-controls">
              <button
                type="button"
                onClick={() =>
                  setCamera(
                    defaultCamera(),
                  )
                }
              >
                Fit view
              </button>

              <button
                type="button"
                onClick={() =>
                  setCamera(
                    (previous) => ({
                      ...previous,

                      rotation:
                        [0, 0, 0],
                    }),
                  )
                }
              >
                Front
              </button>

              <button
                type="button"
                onClick={() =>
                  setCamera(
                    (previous) => ({
                      ...previous,

                      rotation:
                        [90, 0, 0],
                    }),
                  )
                }
              >
                Top
              </button>

              <button
                type="button"
                onClick={() =>
                  setCamera(
                    (previous) => ({
                      ...previous,

                      rotation:
                        [0, 90, 0],
                    }),
                  )
                }
              >
                Side
              </button>
            </div>

            <select
              aria-label="Projection mode"
              value={
                camera.projection
              }
              onChange={(event) =>
                setCamera(
                  (previous) => ({
                    ...previous,

                    projection:
                      event.target.value as
                        ProjectionMode,
                  }),
                )
              }
            >
              <option value="orthographic">
                Orthographic
              </option>

              <option value="perspective">
                Perspective
              </option>
            </select>
          </div>

          <SpatialViewport
            object={object}
            camera={camera}
            onCameraChange={setCamera}
            display={display}
            selection={selection}
            onSelect={(next) => {
              setSelection(next);

              if (next) {
                setTab("explorer");
              }
            }}
          />

          <div className="gs-camera-controls">
            <label className="gs-zoom">
              <span>
                Zoom
              </span>

              <input
                type="range"
                min={CONFIG.minimumZoom}
                max={CONFIG.maximumZoom}
                step={0.05}
                value={camera.zoom}
                onChange={(event) =>
                  setCamera(
                    (previous) => ({
                      ...previous,

                      zoom:
                        clamp(
                          Number(
                            event.target.value,
                          ),

                          CONFIG.minimumZoom,

                          CONFIG.maximumZoom,
                        ),
                    }),
                  )
                }
              />

              <small>
                {camera.zoom.toFixed(2)}
                ×
              </small>
            </label>

            <div className="gs-controls">
              {(
                Object.keys(display) as
                  (keyof DisplayOptions)[]
              ).map(
                (key) => (
                  <label
                    key={key}
                    className="gs-toggle"
                  >
                    <input
                      type="checkbox"
                      checked={
                        display[key]
                      }
                      onChange={(event) =>
                        setDisplay(
                          (previous) => ({
                            ...previous,

                            [key]:
                              event.target.checked,
                          }),
                        )
                      }
                    />

                    {humanize(key)}
                  </label>
                ),
              )}
            </div>
          </div>

          <details className="gs-detail">
            <summary>
              Precise camera controls
            </summary>

            <div className="gs-axis-grid">
              {AXES.map(
                (axis, index) => (
                  <NumericField
                    key={axis}
                    label={
                      `Rotation ${axis} · °`
                    }
                    value={
                      camera.rotation[index]
                    }
                    minimum={-360}
                    maximum={360}
                    step={5}
                    onChange={(value) =>
                      setCamera(
                        (previous) => {
                          const rotation = [
                            ...previous.rotation,
                          ] as Vector3;

                          rotation[index] =
                            value;

                          return {
                            ...previous,

                            rotation,
                          };
                        },
                      )
                    }
                  />
                ),
              )}
            </div>

            <div className="gs-two-grid">
              <NumericField
                label="Pan X · px"
                value={camera.pan[0]}
                minimum={-10000}
                maximum={10000}
                onChange={(value) =>
                  setCamera(
                    (previous) => ({
                      ...previous,

                      pan: [
                        value,

                        previous.pan[1],
                      ],
                    }),
                  )
                }
              />

              <NumericField
                label="Pan Y · px"
                value={camera.pan[1]}
                minimum={-10000}
                maximum={10000}
                onChange={(value) =>
                  setCamera(
                    (previous) => ({
                      ...previous,

                      pan: [
                        previous.pan[0],

                        value,
                      ],
                    }),
                  )
                }
              />
            </div>
          </details>

          <div className="gs-metrics">
            {[
              [
                "Vertices",

                inspection.vertexCount,
              ],

              [
                "Edges",

                inspection.edgeCount,
              ],

              [
                "Faces",

                inspection.faceCount,
              ],

              [
                "Groups",

                inspection.groupCount,
              ],
            ].map(
              ([label, value]) => (
                <div
                  key={label}
                  className="gs-metric"
                >
                  <span>
                    {label}
                  </span>

                  <strong>
                    {value}
                  </strong>
                </div>
              ),
            )}
          </div>

          <div className="gs-coordinate-boundary">
            <span>
              Cartesian · right-handed
            </span>

            <span>
              Coordinates: normalized
            </span>

            <span>
              Physical scale: unresolved
            </span>
          </div>

          {activeDirty && (
            <p className="gs-muted">
              Unapplied changes. The viewport
              displays the last constructed
              revision.
            </p>
          )}
        </div>
      )}

      {/* OPERATION WORKSPACE */}

      <div className="gs-panel">
        <nav
          className="gs-tabs"
          aria-label="Spatial operations"
        >
          {tabs.map(
            (item) => (
              <button
                key={item.id}
                type="button"
                className={
                  tab === item.id

                    ? "gs-active"

                    : ""
                }
                aria-pressed={
                  tab === item.id
                }
                onClick={() =>
                  setTab(item.id)
                }
              >
                {item.label}
              </button>
            ),
          )}
        </nav>

        {/* TRANSFORMATION */}

        {tab === "transform" && (
          <div className="gs-stack">
            <h3>
              Spatial Transformation
            </h3>

            <p className="gs-muted">
              Transform the normalized object
              independently of the camera.
              These operations do not change
              physical dimensions.
            </p>

            {mode === "object" && draft ? (
              <>
                <TransformEditor
                  transform={
                    draft.transform
                  }
                  disabled={locked}
                  onChange={(transform) =>
                    setDraft(
                      (previous) =>
                        previous

                          ? {
                              ...previous,

                              transform,
                            }

                          : previous,
                    )
                  }
                />

                <div className="gs-controls">
                  <button
                    type="button"
                    className="gs-primary"
                    disabled={
                      locked ||
                      !dirty
                    }
                    onClick={
                      applyConstruction
                    }
                  >
                    Apply transformation
                  </button>

                  <button
                    type="button"
                    disabled={
                      locked ||
                      !dirty
                    }
                    onClick={() => {
                      if (construction) {
                        setDraft(
                          cloneRecipe(
                            construction.recipe,
                          ),
                        );
                      }
                    }}
                  >
                    Revert draft
                  </button>
                </div>
              </>
            ) : (
              <p className="gs-muted">
                Select an individual object,
                or edit instance placement
                in Composition.
              </p>
            )}
          </div>
        )}

        {/* PARAMETERS */}

        {tab === "parameters" && (
          <div className="gs-stack">
            <h3>
              Parametric Construction
            </h3>

            {object && (
              <>
                <div className="gs-label">
                  Geometry parameters
                </div>

                {
                  object.parameters.filter(
                    (parameter) =>
                      parameter.role ===
                      "geometry",
                  ).length === 0 && (
                    <p className="gs-muted">
                      This representation has
                      no configurable geometry
                      parameters.
                    </p>
                  )
                }

                {
                  object.parameters
                    .filter(
                      (parameter) =>
                        parameter.role ===
                        "geometry",
                    )
                    .map(
                      (parameter) => {
                        const value =
                          draft?.parameters[
                            parameter.symbol
                          ] ??

                          parameter.value ??
                          0;

                        const integer =
                          parameter.symbol === "n" ||

                          parameter.symbol === "N";

                        return (
                          <div
                            key={parameter.id}
                            className="gs-parameter"
                          >
                            <div>
                              <strong>
                                {parameter.name}
                              </strong>

                              <small>
                                {parameter.symbol}
                                {" · "}
                                {parameter.unit}
                                {" · "}
                                {humanize(
                                  parameter.origin,
                                )}
                              </small>
                            </div>

                            <NumericField
                              label={
                                parameter.symbol
                              }
                              value={value}
                              minimum={
                                parameter.minimum ??
                                undefined
                              }
                              maximum={
                                parameter.maximum ??
                                undefined
                              }
                              step={
                                integer

                                  ? 1

                                  : "any"
                              }
                              disabled={
                                locked ||

                                mode !== "object" ||

                                !draft
                              }
                              onChange={(next) =>
                                setDraft(
                                  (previous) =>
                                    previous

                                      ? {
                                          ...previous,

                                          parameters: {
                                            ...previous.parameters,

                                            [
                                              parameter.symbol
                                            ]:
                                              next,
                                          },
                                        }

                                      : previous,
                                )
                              }
                            />
                          </div>
                        );
                      },
                    )
                }

                {mode === "object" && (
                  <button
                    type="button"
                    className="gs-primary"
                    disabled={
                      locked ||
                      !dirty
                    }
                    onClick={
                      applyConstruction
                    }
                  >
                    Regenerate geometry
                  </button>
                )}

                <div className="gs-divider"/>

                <div className="gs-label">
                  Physical reference variables
                </div>

                <p className="gs-muted">
                  Physical quantities remain
                  independent of visual geometry.
                  They cannot be calibrated by
                  changing normalized coordinates.
                </p>

                {
                  object.parameters.filter(
                    (parameter) =>
                      parameter.role ===
                      "physical-reference",
                  ).length === 0 && (
                    <p className="gs-muted">
                      No physical reference
                      variables are defined for
                      this representation.
                    </p>
                  )
                }

                {
                  object.parameters
                    .filter(
                      (parameter) =>
                        parameter.role ===
                        "physical-reference",
                    )
                    .map(
                      (parameter) => (
                        <div
                          className="gs-parameter"
                          key={parameter.id}
                        >
                          <div>
                            <strong>
                              {parameter.name}
                            </strong>

                            <small>
                              {parameter.symbol}
                              {" · "}
                              {parameter.unit}
                            </small>
                          </div>

                          <div className="gs-value">
                            {
                              parameter.value === null

                                ? "Unresolved"

                                : formatNumber(
                                    parameter.value,
                                  )
                            }

                            <small>
                              Not validated
                            </small>
                          </div>
                        </div>
                      ),
                    )
                }
              </>
            )}
          </div>
        )}

        {/* COMPOSITION */}

        {tab === "composition" && (
          <div className="gs-stack">
            <h3>
              Spatial Composition
            </h3>

            <p className="gs-muted">
              Arrange independent scientific
              structures in a common normalized
              environment. Spatial proximity
              does not establish a physical
              interface.
            </p>

            <label className="gs-field">
              <span>
                Composition title
              </span>

              <input
                value={
                  composition.title
                }
                maxLength={300}
                disabled={locked}
                onChange={(event) =>
                  setComposition(
                    (previous) => ({
                      ...previous,

                      title:
                        event.target.value,
                    }),
                  )
                }
              />
            </label>

            <div className="gs-heading-row">
              <div className="gs-label">
                Instances
                {" · "}
                {
                  composition.instances.length
                }
                {" / "}
                {
                  CONFIG.maximumComposition
                }
              </div>

              <button
                type="button"
                disabled={
                  locked ||

                  !construction ||

                  dirty ||

                  !construction.object
                    .capabilities.synthesize ||

                  composition.instances.length >=
                    CONFIG.maximumComposition
                }
                onClick={() => {
                  if (construction) {
                    addInstance(
                      construction.recipe,
                    );
                  }
                }}
              >
                Add constructed object
              </button>
            </div>

            {
              composition.instances.map(
                (item, index) => {
                  const source =
                    catalog?.items.find(
                      (source) =>
                        source.id ===
                        item.recipe.objectId,
                    );

                  return (
                    <div
                      key={item.instanceId}
                      className="gs-instance"
                    >
                      <button
                        type="button"
                        className={
                          selectedInstance ===
                            item.instanceId

                            ? "gs-active"

                            : ""
                        }
                        disabled={locked}
                        onClick={() =>
                          setSelectedInstance(
                            item.instanceId,
                          )
                        }
                      >
                        <small>
                          {
                            String(
                              index + 1,
                            ).padStart(2, "0")
                          }
                        </small>

                        {
                          source?.title ||
                          item.recipe.objectId
                        }
                      </button>

                      <button
                        type="button"
                        disabled={locked}
                        onClick={() =>
                          removeInstance(
                            item.instanceId,
                          )
                        }
                      >
                        Remove
                      </button>
                    </div>
                  );
                },
              )
            }

            {instance && (
              <div className="gs-detail">
                <div className="gs-label">
                  Instance placement
                </div>

                <TransformEditor
                  transform={
                    instance.placement
                  }
                  disabled={locked}
                  onChange={(placement) =>
                    updatePlacement(
                      instance.instanceId,

                      placement,
                    )
                  }
                />
              </div>
            )}

            <div className="gs-two-grid">
              <label className="gs-field">
                <span>
                  Automatic layout
                </span>

                <select
                  value={layout}
                  disabled={locked}
                  onChange={(event) =>
                    setLayout(
                      event.target.value as
                        SpatialLayout,
                    )
                  }
                >
                  <option value="linear">
                    Linear
                  </option>

                  <option value="radial">
                    Radial
                  </option>

                  <option value="grid">
                    Grid
                  </option>

                  <option value="layered">
                    Layered
                  </option>
                </select>
              </label>

              <NumericField
                label="Normalized spacing"
                value={spacing}
                minimum={0.5}
                maximum={100}
                step={0.5}
                disabled={locked}
                onChange={setSpacing}
              />
            </div>

            <p className="gs-muted">
              Automatic layout replaces
              instance placements and
              normalizes their display size.
              It does not preserve relative
              physical dimensions.
            </p>

            <div className="gs-controls">
              <button
                type="button"
                className="gs-primary"
                disabled={
                  locked ||

                  composition.instances.length === 0
                }
                onClick={() =>
                  buildComposition(false)
                }
              >
                Build composition
              </button>

              <button
                type="button"
                disabled={
                  locked ||

                  composition.instances.length === 0
                }
                onClick={() =>
                  buildComposition(true)
                }
              >
                Arrange automatically
              </button>
            </div>

            {
              compositionOutput &&
              compositionDirty && (
                <p className="gs-muted">
                  The composition draft has
                  changed. Rebuild it before
                  exporting or transferring.
                </p>
              )
            }
          </div>
        )}

        {/* STRUCTURE EXPLORER */}

        {tab === "explorer" && object && (
          <div className="gs-stack">
            <h3>
              Geometry & Topology
            </h3>

            <StructureExplorer
              key={object.fingerprint}
              object={object}
              selection={selection}
              onSelect={setSelection}
            />
          </div>
        )}

        {/* SCIENTIFIC EVIDENCE */}

        {tab === "evidence" && object && (
          <div className="gs-stack">
            <h3>
              Scientific Traceability
            </h3>

            <div className="gs-detail">
              <div className="gs-label">
                Spatial revision
              </div>

              <code>
                {object.fingerprint}
              </code>

              <p>
                Origin
                {" · "}
                {humanize(object.origin)}
              </p>

              <p>
                Model families
                {" · "}
                {
                  object.modelFamilies
                    .map(humanize)
                    .join(", ") ||
                  "Unresolved"
                }
              </p>
            </div>

            {inspection && (
              <div className="gs-detail">
                <div className="gs-label">
                  Normalized spatial bounds
                </div>

                <p>
                  Local size
                  {" · "}
                  {
                    formatVector(
                      inspection.localBounds.size,
                    )
                  }
                </p>

                <p>
                  World size
                  {" · "}
                  {
                    formatVector(
                      inspection.worldBounds.size,
                    )
                  }
                </p>

                <p>
                  World center
                  {" · "}
                  {
                    formatVector(
                      inspection.worldBounds.center,
                    )
                  }
                </p>
              </div>
            )}

            {object.sources.map(
              (source, index) => (
                <details
                  key={
                    `${source.id}:${source.fingerprint}:${index}`
                  }
                  className="gs-detail"
                >
                  <summary>
                    {source.title}
                  </summary>

                  <p>
                    {humanize(source.kind)}
                  </p>

                  <code>
                    {source.fingerprint}
                  </code>

                  <div className="gs-label">
                    Signal identifiers
                  </div>

                  {source.signalIds.map(
                    (id) => (
                      <code key={id}>
                        {id}
                      </code>
                    ),
                  )}

                  {source.urls.map(
                    (value, index) => {
                      const url =
                        safeSourceURL(
                          value,
                        );

                      return url ? (
                        <a
                          key={
                            `${url}:${index}`
                          }
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {url}
                        </a>
                      ) : null;
                    },
                  )}
                </details>
              ),
            )}

            <details className="gs-detail">
              <summary>
                Assumptions
              </summary>

              {object.assumptions.map(
                (item, index) => (
                  <p key={index}>
                    {item}
                  </p>
                ),
              )}
            </details>

            <details
              className="gs-detail"
              open
            >
              <summary>
                Scientific limitations
              </summary>

              {
                object.limitations.map(
                  (item, index) => (
                    <p key={index}>
                      {item}
                    </p>
                  ),
                )
              }

              {
                inspection?.blockers.map(
                  (item, index) => (
                    <p key={`blocker-${index}`}>
                      {item}
                    </p>
                  ),
                )
              }
            </details>
          </div>
        )}
      </div>

      {/* SCIENTIFIC STRUCTURE LIBRARY */}

      <div className="gs-panel">
        <div className="gs-heading-row">
          <div>
            <div className="gs-eyebrow">
              Signal-derived structures
            </div>

            <h3>
              Spatial Library
            </h3>
          </div>

          <small>
            {filteredCatalog.length}
            {" structures"}
          </small>
        </div>

        <div className="gs-library-filters">
          <input
            type="search"
            placeholder="Search scientific structures..."
            aria-label="Search spatial library"
            value={query}
            onChange={(event) => {
              setQuery(
                event.target.value,
              );

              setCatalogPage(0);
            }}
          />

          <select
            aria-label="Structure origin"
            value={origin}
            onChange={(event) => {
              setOrigin(
                event.target.value as
                  typeof origin,
              );

              setCatalogPage(0);
            }}
          >
            <option value="all">
              All origins
            </option>

            <option value="discovery">
              Discovery
            </option>

            <option value="invention">
              Invention
            </option>
          </select>
        </div>

        {signalFilter && (
          <div className="gs-status">
            Signal filter
            {" · "}
            {signalFilter}

            <button
              type="button"
              onClick={() => {
                setSignalFilter("");

                setCatalogPage(0);
              }}
            >
              Clear filter
            </button>
          </div>
        )}

        <div className="gs-library-grid">
          {visibleCatalog.map(
            (item) => (
              <article
                key={item.id}
                className={
                  construction?.recipe
                    .objectId === item.id

                    ? "gs-library-card gs-selected"

                    : "gs-library-card"
                }
              >
                <div className="gs-eyebrow">
                  {humanize(item.origin)}
                  {" / "}
                  {humanize(item.kind)}
                </div>

                <h4>
                  {item.title}
                </h4>

                <p>
                  {item.description}
                </p>

                <small>
                  {item.vertices}
                  {" vertices · "}
                  {item.edges}
                  {" edges · "}
                  {item.faces}
                  {" faces"}
                </small>

                <div className="gs-controls">
                  <button
                    type="button"
                    className="gs-primary"
                    disabled={locked}
                    onClick={() =>
                      openObject(item)
                    }
                  >
                    Explore
                  </button>

                  <button
                    type="button"
                    disabled={
                      locked ||

                      !item.synthesisCandidate ||

                      composition.instances.length >=
                        CONFIG.maximumComposition
                    }
                    onClick={() =>
                      addCatalogInstance(item)
                    }
                  >
                    Add
                  </button>
                </div>
              </article>
            ),
          )}
        </div>

        {
          catalog &&
          visibleCatalog.length === 0 && (
            <p className="gs-muted">
              No matching spatial structures.
            </p>
          )
        }

        <div className="gs-pagination">
          <button
            type="button"
            disabled={
              currentCatalogPage === 0
            }
            onClick={() =>
              setCatalogPage(
                currentCatalogPage - 1,
              )
            }
          >
            Previous
          </button>

          <small>
            {currentCatalogPage + 1}
            {" / "}
            {catalogPages}
          </small>

          <button
            type="button"
            disabled={
              currentCatalogPage >=
                catalogPages - 1
            }
            onClick={() =>
              setCatalogPage(
                currentCatalogPage + 1,
              )
            }
          >
            Next
          </button>
        </div>
      </div>

      {/* CAPABILITY TRANSFER */}

      {object && (
        <div className="gs-panel">
          <div className="gs-eyebrow">
            Capability transfer
          </div>

          <h3>
            Continue Construction
          </h3>

          <div className="gs-transfer-grid">
            <article className="gs-transfer-card">
              <div className="gs-label">
                04 / Simulation
              </div>

              <p>
                Investigate reference physical
                models independently of
                normalized geometry.
              </p>

              <button
                type="button"
                disabled={
                  locked ||

                  activeDirty ||

                  mode !== "object" ||

                  !object.simulation
                    .referenceExperimentCandidate
                }
                onClick={() =>
                  transfer("simulation")
                }
              >
                {
                  onTransfer

                    ? "Continue to Simulation"

                    : "Export simulation handoff"
                }
              </button>
            </article>

            <article className="gs-transfer-card">
              <div className="gs-label">
                05 / Synthesis
              </div>

              <p>
                Investigate structural and
                functional integration without
                assuming physical compatibility.
              </p>

              <button
                type="button"
                disabled={
                  locked ||

                  activeDirty ||

                  !object.capabilities.synthesize
                }
                onClick={() =>
                  transfer("synthesis")
                }
              >
                {
                  (
                    mode === "object" &&
                    onTransfer
                  ) ||

                  (
                    mode === "composition" &&
                    onCompositionTransfer
                  )

                    ? "Continue to Synthesis"

                    : "Export synthesis handoff"
                }
              </button>
            </article>

            <article className="gs-transfer-card">
              <div className="gs-label">
                06 / Portable State
              </div>

              <p>
                Export the selected spatial
                revision and construction
                recipes for founder-controlled
                archival selection.
              </p>

              <button
                type="button"
                disabled={
                  locked ||
                  activeDirty
                }
                onClick={
                  exportWorkspace
                }
              >
                Export workspace JSON
              </button>
            </article>
          </div>
        </div>
      )}

      <footer className="gs-footer">
        <span>
          Spatial representation
        </span>

        <span>
          No physical validation
        </span>

        <span>
          Founder-controlled persistence
        </span>
      </footer>

      {/* ====================================================
          SPATIAL DESIGN SYSTEM

          Scoped to Genesis Spatial.
          No global stylesheet replacement.
      ==================================================== */}

      <style jsx global>{`
        .gs-root {
          --gs-text:
            rgba(239, 246, 252, 0.94);

          --gs-muted:
            rgba(213, 226, 239, 0.52);

          --gs-line:
            rgba(225, 239, 252, 0.10);

          --gs-glass:
            rgba(0, 0, 0, 0.18);

          display: flex;
          flex-direction: column;

          width: 100%;
          min-width: 0;

          gap: clamp(22px, 4vw, 48px);

          padding:
            clamp(20px, 4vw, 48px)
            0;

          color: var(--gs-text);

          box-sizing: border-box;
        }

        .gs-root *,
        .gs-root *::before,
        .gs-root *::after {
          box-sizing: border-box;
        }

        .gs-root h2,
        .gs-root h3,
        .gs-root h4,
        .gs-root p {
          margin: 0;
        }

        .gs-root h2 {
          font-size:
            clamp(28px, 5vw, 48px);

          font-weight: 400;

          letter-spacing: -0.045em;

          line-height: 1.15;
        }

        .gs-root h3 {
          font-size:
            clamp(18px, 2.6vw, 25px);

          font-weight: 450;

          line-height: 1.4;

          overflow-wrap: anywhere;
        }

        .gs-root h4 {
          font-size: 15px;

          font-weight: 500;

          line-height: 1.65;

          overflow-wrap: anywhere;
        }

        .gs-root p {
          font-size: 13px;

          line-height: 1.85;

          overflow-wrap: anywhere;
        }

        .gs-root small {
          color: var(--gs-muted);

          font-size: 11px;

          line-height: 1.65;
        }

        .gs-root button,
        .gs-root input,
        .gs-root select {
          font-family: inherit;
        }

        .gs-root button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          gap: 8px;

          min-height: 42px;

          padding: 10px 15px;

          border:
            1px solid var(--gs-line);

          border-radius: 12px;

          background:
            rgba(0, 0, 0, 0.15);

          color: var(--gs-text);

          font-size: 12px;

          font-weight: 400;

          line-height: 1.5;

          cursor: pointer;

          transition:
            background 180ms ease,
            border-color 180ms ease;
        }

        .gs-root button:hover:not(:disabled) {
          background:
            rgba(225, 239, 252, 0.06);

          border-color:
            rgba(225, 239, 252, 0.22);
        }

        .gs-root button:disabled {
          opacity: 0.32;

          cursor: not-allowed;
        }

        .gs-root button.gs-primary {
          background:
            rgba(222, 237, 250, 0.09);

          border-color:
            rgba(222, 237, 250, 0.18);
        }

        .gs-root button.gs-active {
          background:
            rgba(220, 235, 250, 0.11);

          border-color:
            rgba(220, 235, 250, 0.24);
        }

        .gs-root input:not([type="checkbox"]):not([type="range"]),
        .gs-root select {
          width: 100%;

          min-width: 0;

          min-height: 44px;

          padding: 10px 13px;

          border:
            1px solid var(--gs-line);

          border-radius: 10px;

          background:
            rgba(0, 0, 0, 0.28);

          color: var(--gs-text);

          color-scheme: dark;

          font-size: 16px;
        }

        .gs-root input[type="checkbox"],
        .gs-root input[type="range"] {
          accent-color: #a8b8c8;
        }

        .gs-root input::placeholder {
          color:
            rgba(213, 226, 239, 0.35);
        }

        .gs-root button:focus-visible,
        .gs-root input:focus-visible,
        .gs-root select:focus-visible,
        .gs-root a:focus-visible,
        .gs-root summary:focus-visible {
          outline:
            2px solid
            rgba(190, 220, 245, 0.65);

          outline-offset: 3px;
        }

        .gs-header {
          display: flex;

          align-items: flex-end;

          justify-content: space-between;

          gap: 24px;

          flex-wrap: wrap;
        }

        .gs-header > div {
          display: flex;

          flex-direction: column;

          gap: 12px;

          max-width: 760px;
        }

        .gs-header p,
        .gs-scene-header p {
          color: var(--gs-muted);
        }

        .gs-eyebrow {
          font-size: 10px;

          font-weight: 500;

          letter-spacing: 0.18em;

          line-height: 1.8;

          text-transform: uppercase;

          color: var(--gs-muted);

          overflow-wrap: anywhere;
        }

        .gs-environment,
        .gs-panel {
          display: flex;

          flex-direction: column;

          min-width: 0;

          gap:
            clamp(18px, 3vw, 30px);

          padding:
            clamp(16px, 3vw, 32px);

          border:
            1px solid var(--gs-line);

          border-radius:
            clamp(18px, 3vw, 28px);

          background:
            var(--gs-glass);

          backdrop-filter:
            blur(12px);

          -webkit-backdrop-filter:
            blur(12px);
        }

        .gs-scene-header,
        .gs-heading-row {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 16px;

          flex-wrap: wrap;
        }

        .gs-scene-header > div:first-child {
          display: flex;

          flex-direction: column;

          gap: 8px;

          flex: 1 1 280px;

          min-width: 0;
        }

        .gs-camera-toolbar {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 12px;

          flex-wrap: wrap;
        }

        .gs-camera-toolbar select {
          width: auto;

          max-width: 100%;
        }

        .gs-controls {
          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 8px;
        }

        .gs-viewport {
          position: relative;

          width: 100%;

          height:
            clamp(360px, 60vh, 680px);

          overflow: hidden;

          border:
            1px solid
            rgba(220, 235, 250, 0.08);

          border-radius: 18px;

          background:
            radial-gradient(
              ellipse at 50% 45%,
              rgba(74, 100, 128, 0.055),
              transparent 70%
            ),
            rgba(0, 0, 0, 0.22);
        }

        .gs-canvas {
          display: block;

          width: 100%;

          height: 100%;

          touch-action: none;

          cursor: grab;
        }

        .gs-canvas:active {
          cursor: grabbing;
        }

        .gs-viewport-caption {
          position: absolute;

          top: 16px;

          left: 16px;

          right: 16px;

          display: flex;

          flex-direction: column;

          gap: 5px;

          pointer-events: none;
        }

        .gs-viewport-caption span {
          font-size: 10px;

          letter-spacing: 0.14em;

          text-transform: uppercase;

          color:
            rgba(221, 235, 248, 0.72);
        }

        .gs-viewport-caption small {
          font-size: 10px;
        }

        .gs-viewport-help {
          position: absolute;

          right: 14px;

          bottom: 14px;

          max-width: 65%;

          color: var(--gs-muted);

          font-size: 10px;

          text-align: right;

          pointer-events: none;
        }

        .gs-camera-controls {
          display: flex;

          flex-wrap: wrap;

          align-items: center;

          justify-content: space-between;

          gap: 18px;
        }

        .gs-zoom {
          display: flex;

          align-items: center;

          gap: 12px;

          min-width: 0;

          font-size: 12px;
        }

        .gs-zoom input {
          width: 130px;

          max-width: 38vw;
        }

        .gs-toggle {
          display: inline-flex;

          align-items: center;

          gap: 5px;

          min-height: 32px;

          color: var(--gs-muted);

          font-size: 11px;

          cursor: pointer;
        }

        .gs-metrics {
          display: grid;

          grid-template-columns:
            repeat(4, minmax(0, 1fr));

          gap: 10px;
        }

        .gs-metric {
          display: flex;

          flex-direction: column;

          justify-content: center;

          gap: 8px;

          min-width: 0;

          padding:
            clamp(12px, 2vw, 20px);

          border:
            1px solid var(--gs-line);

          border-radius: 14px;

          background:
            rgba(0, 0, 0, 0.10);
        }

        .gs-metric span {
          color: var(--gs-muted);

          font-size: 10px;

          line-height: 1.5;

          overflow-wrap: anywhere;
        }

        .gs-metric strong {
          font-size:
            clamp(22px, 3vw, 32px);

          font-weight: 350;

          font-variant-numeric:
            tabular-nums;
        }

        .gs-coordinate-boundary,
        .gs-footer {
          display: flex;

          justify-content: center;

          flex-wrap: wrap;

          gap: 12px 24px;

          color: var(--gs-muted);

          font-size: 10px;

          line-height: 1.8;

          letter-spacing: 0.04em;
        }

        .gs-revision {
          font-size: 10px;

          color: var(--gs-muted);

          overflow-wrap: anywhere;
        }

        .gs-tabs {
          display: grid;

          grid-template-columns:
            repeat(5, minmax(0, 1fr));

          gap: 8px;

          padding-bottom: 18px;

          border-bottom:
            1px solid var(--gs-line);
        }

        .gs-tabs button {
          padding: 12px 6px;

          min-width: 0;

          font-size: 11px;
        }

        .gs-stack {
          display: flex;

          flex-direction: column;

          gap: 18px;

          min-width: 0;
        }

        .gs-label {
          color:
            rgba(225, 238, 249, 0.78);

          font-size: 12px;

          letter-spacing: 0.035em;

          line-height: 1.7;
        }

        .gs-muted {
          color: var(--gs-muted);
        }

        .gs-field {
          display: flex;

          flex-direction: column;

          gap: 8px;

          min-width: 0;
        }

        .gs-field > span {
          color: var(--gs-muted);

          font-size: 11px;
        }

        .gs-axis-grid {
          display: grid;

          grid-template-columns:
            repeat(3, minmax(0, 1fr));

          gap: 12px;
        }

        .gs-two-grid {
          display: grid;

          grid-template-columns:
            repeat(2, minmax(0, 1fr));

          gap: 14px;
        }

        .gs-parameter {
          display: grid;

          grid-template-columns:
            minmax(0, 1fr)
            minmax(100px, 160px);

          align-items: center;

          gap: 18px;

          padding: 14px 0;

          border-bottom:
            1px solid var(--gs-line);
        }

        .gs-parameter > div {
          display: flex;

          flex-direction: column;

          gap: 6px;

          min-width: 0;
        }

        .gs-parameter strong {
          font-size: 13px;

          font-weight: 450;

          overflow-wrap: anywhere;
        }

        .gs-value {
          text-align: right;

          font-size: 13px;

          overflow-wrap: anywhere;
        }

        .gs-divider {
          height: 1px;

          background: var(--gs-line);

          margin: 8px 0;
        }

        .gs-instance {
          display: grid;

          grid-template-columns:
            minmax(0, 1fr) auto;

          gap: 8px;
        }

        .gs-instance > button:first-child {
          justify-content: flex-start;

          text-align: left;

          overflow-wrap: anywhere;
        }

        .gs-detail {
          display: flex;

          flex-direction: column;

          gap: 12px;

          min-width: 0;

          padding: 18px;

          border:
            1px solid var(--gs-line);

          border-radius: 14px;

          background:
            rgba(0, 0, 0, 0.12);
        }

        .gs-detail summary {
          cursor: pointer;

          font-size: 13px;

          line-height: 1.8;
        }

        .gs-detail[open] > summary {
          margin-bottom: 14px;
        }

        .gs-detail p {
          color: var(--gs-muted);

          margin-top: 6px;
        }

        .gs-detail code {
          display: block;

          color:
            rgba(203, 222, 238, 0.8);

          font-size: 11px;

          line-height: 1.8;

          overflow-wrap: anywhere;

          white-space: pre-wrap;
        }

        .gs-detail pre {
          max-height: 320px;

          overflow: auto;

          margin: 0;

          padding: 12px;

          background:
            rgba(0, 0, 0, 0.18);

          border-radius: 10px;

          color:
            rgba(203, 222, 238, 0.78);

          font-size: 11px;

          line-height: 1.8;

          white-space: pre-wrap;

          overflow-wrap: anywhere;
        }

        .gs-detail a {
          display: block;

          margin-top: 8px;

          font-size: 11px;

          color:
            rgba(177, 209, 236, 0.88);

          overflow-wrap: anywhere;
        }

        .gs-explorer-list {
          display: flex;

          flex-direction: column;

          gap: 5px;

          max-height: 340px;

          overflow-y: auto;
        }

        .gs-explorer-list button {
          justify-content: flex-start;

          text-align: left;

          min-width: 0;

          overflow-wrap: anywhere;
        }

        .gs-explorer-list button small {
          min-width: 32px;
        }

        .gs-pagination {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 12px;
        }

        .gs-library-filters {
          display: grid;

          grid-template-columns:
            minmax(0, 1fr)
            minmax(130px, 190px);

          gap: 12px;
        }

        .gs-library-grid {
          display: grid;

          grid-template-columns:
            repeat(3, minmax(0, 1fr));

          gap: 16px;
        }

        .gs-library-card,
        .gs-transfer-card {
          display: flex;

          flex-direction: column;

          min-width: 0;

          gap: 14px;

          padding: 20px;

          border:
            1px solid var(--gs-line);

          border-radius: 16px;

          background:
            rgba(0, 0, 0, 0.10);
        }

        .gs-library-card.gs-selected {
          border-color:
            rgba(201, 224, 245, 0.26);
        }

        .gs-library-card p,
        .gs-transfer-card p {
          color: var(--gs-muted);

          font-size: 12px;
        }

        .gs-library-card .gs-controls,
        .gs-transfer-card button {
          margin-top: auto;
        }

        .gs-transfer-grid {
          display: grid;

          grid-template-columns:
            repeat(3, minmax(0, 1fr));

          gap: 14px;
        }

        .gs-status {
          display: flex;

          align-items: center;

          justify-content: space-between;

          flex-wrap: wrap;

          gap: 12px;

          padding: 14px 18px;

          border:
            1px solid var(--gs-line);

          border-radius: 12px;

          background:
            rgba(0, 0, 0, 0.18);

          color: var(--gs-muted);

          font-size: 12px;

          line-height: 1.7;

          overflow-wrap: anywhere;
        }

        .gs-error {
          color:
            rgba(242, 174, 174, 0.92);
        }

        .gs-spinner {
          width: 13px;

          height: 13px;

          flex-shrink: 0;

          border:
            1px solid
            rgba(220, 235, 250, 0.15);

          border-top-color:
            rgba(220, 235, 250, 0.85);

          border-radius: 50%;

          animation:
            gs-spin 900ms linear infinite;
        }

        @keyframes gs-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1000px) {
          .gs-library-grid {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .gs-transfer-grid {
            grid-template-columns:
              minmax(0, 1fr);
          }
        }

        @media (max-width: 640px) {
          .gs-root {
            gap: 24px;
          }

          .gs-header {
            align-items: flex-start;
          }

          .gs-environment,
          .gs-panel {
            padding: 15px;

            gap: 20px;
          }

          .gs-viewport {
            height:
              clamp(330px, 52vh, 480px);
          }

          .gs-metrics {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .gs-tabs {
            grid-template-columns:
              repeat(3, minmax(0, 1fr));
          }

          .gs-library-grid,
          .gs-library-filters {
            grid-template-columns:
              minmax(0, 1fr);
          }

          .gs-axis-grid {
            gap: 7px;
          }

          .gs-parameter {
            grid-template-columns:
              minmax(0, 1fr)
              minmax(90px, 110px);

            gap: 10px;
          }

          .gs-root button {
            min-height: 44px;
          }

          .gs-camera-toolbar select {
            width: 100%;
          }

          .gs-detail {
            padding: 13px;
          }

          .gs-library-card {
            padding: 16px;
          }
        }

        @media (
          prefers-reduced-motion: reduce
        ) {
          .gs-root *,
          .gs-root *::before,
          .gs-root *::after {
            animation: none !important;

            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}