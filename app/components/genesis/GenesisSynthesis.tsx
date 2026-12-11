"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from "react";

import {
  loadSynthesisWorkspaceAction,
  loadSynthesisSystemAction,
  configureSynthesisAction,
  runSynthesisReferenceAction,
  exportSynthesisAction,
  type SynthesisRequest,
  type SynthesisComponentRequest,
} from "../../genesis/actions/synthesis";

import type {
  ScientificSynthesis,
  SynthesisPortInput,
  SynthesisInterfaceInput,
  SynthesisInterfaceKind,
  SynthesisQuantity,
  SynthesisComponent,
} from "../../../lib/genesis/synthesis";

import type {
  SpatialGeometry,
  SpatialTransform,
  SpatialLayout,
  Vector3,
} from "../../../lib/genesis/spatial";

import type {
  SimulationExperiment,
  SimulationResult,
} from "../../../lib/genesis/simulation";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 07.5 — SCIENTIFIC SYNTHESIS INTERFACE

   Scientific Discovery
     ↓
   Scientific Invention
     ↓
   Spatial Construction
     ↓
   Reference Computation
     ↓
   Scientific Synthesis

   Composition is not physical integration.
   Compatibility is not feasibility.
   Numerical computation is not experimental validation.

   No external rendering dependency.
   No mandatory external storage.
   No automatic archive write.
========================================================== */

/* ==========================================================
   TYPES
========================================================== */

type Workspace = Extract<
  Awaited<
    ReturnType<typeof loadSynthesisWorkspaceAction>
  >,
  { ok: true }
>;

type SystemResponse = Extract<
  Awaited<
    ReturnType<typeof configureSynthesisAction>
  >,
  { ok: true }
>;

type WorkspaceObject =
  Workspace["objects"][number];

type Projection =
  | "orthographic"
  | "perspective";

type InspectorTab =
  | "topology"
  | "computation"
  | "hypotheses"
  | "verification"
  | "provenance";

interface Camera {
  rotation: Vector3;
  zoom: number;
  projection: Projection;
}

interface ReferenceRun {
  experiment: SimulationExperiment;
  result: SimulationResult;
  synthesisFingerprint: string;
}

interface PortSelection {
  componentId: string;
  portId: string;
}

interface GenesisSynthesisProps {
  initialSystemId?: string;
  initialSpatialObjectId?: string;
}

/* ==========================================================
   CONFIGURATION
========================================================== */

const CONFIG = {
  maximumComponents: 12,
  maximumPorts: 144,
  maximumInterfaces: 96,
  maximumPixelRatio: 2,
  defaultSpacing: 3.5,
  minimumZoom: 0.25,
  maximumZoom: 5,
  maximumPlaybackSpeed: 4,
} as const;

const DEFAULT_CAMERA: Camera = {
  rotation: [24, 35, 0],
  zoom: 1,
  projection: "orthographic",
};

const LAYOUTS: SpatialLayout[] = [
  "linear",
  "radial",
  "grid",
  "layered",
];

const PORT_KINDS: SynthesisInterfaceKind[] = [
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

const QUANTITIES: SynthesisQuantity[] = [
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

const UNITS = [
  "W",
  "kW",
  "MW",
  "J",
  "kJ",
  "K",
  "°C",
  "kg/s",
  "g/s",
  "mol/m³",
  "N",
  "kN",
  "m",
  "mm",
  "m/s",
  "V",
  "mV",
  "A",
  "mA",
  "Hz",
  "kHz",
  "1",
];

const TABS: {
  id: InspectorTab;
  title: string;
}[] = [
  { id: "topology", title: "Topology" },
  { id: "computation", title: "Computation" },
  { id: "hypotheses", title: "Hypotheses" },
  { id: "verification", title: "Verification" },
  { id: "provenance", title: "Provenance" },
];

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
    Math.min(maximum, value),
  );
}

function humanize(value: string): string {
  return value
    .replace(/[-_]/g, " ")
    .replace(
      /\b\w/g,
      (character) => character.toUpperCase(),
    );
}

function formatNumber(
  value: number | null | undefined,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "Unresolved";
  }

  if (
    Math.abs(value) >= 100000 ||
    (
      Math.abs(value) > 0 &&
      Math.abs(value) < 0.001
    )
  ) {
    return value.toExponential(4);
  }

  return Number(
    value.toPrecision(6),
  ).toString();
}

function percentage(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function identifier(): string {
  return globalThis.crypto?.randomUUID?.() ??
    `component-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`;
}

function errorText(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "The requested operation could not be completed.";
}

function safeUrl(value: string): string | null {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    )
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function cloneTransform(
  transform: SpatialTransform,
): SpatialTransform {
  return {
    translation: [...transform.translation] as Vector3,
    rotation: [...transform.rotation] as Vector3,
    scale: [...transform.scale] as Vector3,
  };
}

function componentToRequest(
  component: SynthesisComponent,
): SynthesisComponentRequest {
  return {
    instanceId: component.id,
    objectId: component.spatialObjectId,
    fingerprint: component.spatialFingerprint,
    transform: cloneTransform(component.transform),

    ports: component.ports.map(
      (port): SynthesisPortInput => ({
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
        requiredConditions: [
          ...port.requiredConditions,
        ],
      }),
    ),
  };
}

function systemToRequest(
  system: ScientificSynthesis,
): SynthesisRequest {
  return {
    spatialFingerprint:
      system.revision.spatialFingerprint,

    simulationFingerprint:
      system.revision.simulationFingerprint,

    title: system.title,
    objective: system.objective,

    components:
      system.components.map(componentToRequest),

    interfaces: system.interfaces.map(
      (item): SynthesisInterfaceInput => ({
        sourceComponentId:
          item.sourceComponentId,

        targetComponentId:
          item.targetComponentId,

        sourcePortId:
          item.sourcePortId,

        targetPortId:
          item.targetPortId,

        name: item.name,
        description: item.description,
        requiredConditions: [
          ...item.requiredConditions,
        ],
        enabled: item.enabled,
        origin: item.origin,
      }),
    ),

    automaticInterfaces: false,
  };
}

function downloadText(
  filename: string,
  content: string,
): void {
  const blob = new Blob(
    [content],
    { type: "application/json;charset=utf-8" },
  );

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(
    () => URL.revokeObjectURL(url),
    1000,
  );
}

/* ==========================================================
   PRESENTATION PRIMITIVES
========================================================== */

function Glass({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`gs-glass ${className}`}>
      {children}
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="gs-section-heading">
      {eyebrow && (
        <span className="gs-eyebrow">
          {eyebrow}
        </span>
      )}

      <h3>{title}</h3>

      {description && <p>{description}</p>}
    </header>
  );
}

function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: ReactNode;
  detail?: string;
}) {
  return (
    <div className="gs-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}

function TextList({
  items,
}: {
  items: string[];
}) {
  if (!items.length) {
    return (
      <p className="gs-muted">
        No entries available.
      </p>
    );
  }

  return (
    <ul className="gs-text-list">
      {items.map((item, index) => (
        <li key={`${index}-${item}`}>
          {item}
        </li>
      ))}
    </ul>
  );
}

function NumberField({
  label,
  value,
  onChange,
  minimum,
  maximum,
  step = "any",
}: {
  label: string;
  value: number | null | undefined;
  onChange: (value: number | null) => void;
  minimum?: number;
  maximum?: number;
  step?: number | "any";
}) {
  return (
    <label className="gs-field">
      <span>{label}</span>

      <input
        type="number"
        value={value ?? ""}
        min={minimum}
        max={maximum}
        step={step}
        placeholder="Unresolved"
        onChange={(event) => {
          const raw = event.target.value;

          if (raw === "") {
            onChange(null);
            return;
          }

          const next = Number(raw);

          if (Number.isFinite(next)) {
            onChange(next);
          }
        }}
      />
    </label>
  );
}

/* ==========================================================
   SPATIAL PROJECTION

   Actual Stage 05 geometry.
   Right-handed Cartesian coordinates.
   Display coordinates are normalized.

   This is a visualization, not a
   physical collision or field solver.
========================================================== */

function rotatePoint(
  point: Vector3,
  rotation: Vector3,
): Vector3 {
  const rx = rotation[0] * Math.PI / 180;
  const ry = rotation[1] * Math.PI / 180;
  const rz = rotation[2] * Math.PI / 180;

  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);

  const x1 = point[0];
  const y1 = point[1] * cx - point[2] * sx;
  const z1 = point[1] * sx + point[2] * cx;

  const x2 = x1 * cy + z1 * sy;
  const y2 = y1;
  const z2 = -x1 * sy + z1 * cy;

  return [
    x2 * cz - y2 * sz,
    x2 * sz + y2 * cz,
    z2,
  ];
}

function geometryFrame(
  geometry: SpatialGeometry,
): {
  center: Vector3;
  radius: number;
} {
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

  for (const vertex of geometry.vertices) {
    for (let axis = 0; axis < 3; axis++) {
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

  if (!geometry.vertices.length) {
    return {
      center: [0, 0, 0],
      radius: 1,
    };
  }

  const center: Vector3 = [
    (minimum[0] + maximum[0]) / 2,
    (minimum[1] + maximum[1]) / 2,
    (minimum[2] + maximum[2]) / 2,
  ];

  let radius = 0;

  for (const vertex of geometry.vertices) {
    radius = Math.max(
      radius,
      Math.hypot(
        vertex.position[0] - center[0],
        vertex.position[1] - center[1],
        vertex.position[2] - center[2],
      ),
    );
  }

  return {
    center,
    radius: Math.max(radius, 1e-9),
  };
}

function SynthesisViewport({
  geometry,
  system,
  selectedComponentId,
  selectedInterfaceId,
  onSelectComponent,
  onSelectInterface,
}: {
  geometry: SpatialGeometry;
  system: ScientificSynthesis;
  selectedComponentId: string;
  selectedInterfaceId: string;
  onSelectComponent: (id: string) => void;
  onSelectInterface: (id: string) => void;
}) {
  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  const containerRef =
    useRef<HTMLDivElement>(null);

  const hitPoints = useRef<
    {
      x: number;
      y: number;
      componentId: string;
    }[]
  >([]);

  const hitEdges = useRef<
    {
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      interfaceId: string;
    }[]
  >([]);

  const drag = useRef<{
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);

  const [camera, setCamera] =
    useState<Camera>(DEFAULT_CAMERA);

  const [showFaces, setShowFaces] =
    useState(true);

  const [showVertices, setShowVertices] =
    useState(true);

  const [showInterfaces, setShowInterfaces] =
    useState(true);

  const [showGrid, setShowGrid] =
    useState(true);

  const [size, setSize] = useState({
    width: 800,
    height: 560,
  });

  const frame = useMemo(
    () => geometryFrame(geometry),
    [geometry],
  );

  useEffect(() => {
    const element = containerRef.current;

    if (!element) return;

    const update = () => {
      const bounds =
        element.getBoundingClientRect();

      setSize({
        width: Math.max(1, bounds.width),
        height: Math.max(1, bounds.height),
      });
    };

    update();

    const observer =
      new ResizeObserver(update);

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const context = canvas.getContext("2d");

    if (!context) return;

    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      CONFIG.maximumPixelRatio,
    );

    canvas.width =
      Math.round(size.width * pixelRatio);

    canvas.height =
      Math.round(size.height * pixelRatio);

    context.setTransform(
      pixelRatio, 0, 0, pixelRatio, 0, 0,
    );

    context.clearRect(
      0, 0, size.width, size.height,
    );

    hitPoints.current = [];
    hitEdges.current = [];

    const displayScale =
      Math.min(size.width, size.height) *
      0.39 *
      camera.zoom;

    const project = (point: Vector3) => {
      const normalized: Vector3 = [
        (point[0] - frame.center[0]) /
          frame.radius,

        (point[1] - frame.center[1]) /
          frame.radius,

        (point[2] - frame.center[2]) /
          frame.radius,
      ];

      const rotated = rotatePoint(
        normalized,
        camera.rotation,
      );

      const denominator = 4 - rotated[2];

      const visible =
        camera.projection === "orthographic" ||
        denominator > 0.01;

      const perspective =
        camera.projection === "perspective"
          ? 4 / Math.max(0.01, denominator)
          : 1;

      return {
        x:
          size.width / 2 +
          rotated[0] *
          displayScale *
          perspective,

        y:
          size.height / 2 -
          rotated[1] *
          displayScale *
          perspective,

        depth: rotated[2],
        visible,
      };
    };

    const vertices = new Map(
      geometry.vertices.map((vertex) => [
        vertex.id,
        {
          ...project(vertex.position),
          vertex,
        },
      ]),
    );

    const interfaceMap = new Map(
      system.interfaces.map(
        (item) => [item.id, item],
      ),
    );

    const componentCenters = new Map<
      string,
      { x: number; y: number; count: number }
    >();

    /* Reference grid */

    if (showGrid) {
      context.strokeStyle =
        "rgba(181,199,222,0.065)";

      context.lineWidth = 0.7;

      const r = frame.radius * 1.3;
      const groundY = frame.center[1] - r * 0.6;

      for (let index = 0; index <= 12; index++) {
        const offset =
          -r + index * r * 2 / 12;

        const lines: [Vector3, Vector3][] = [
          [
            [
              frame.center[0] + offset,
              groundY,
              frame.center[2] - r,
            ],
            [
              frame.center[0] + offset,
              groundY,
              frame.center[2] + r,
            ],
          ],
          [
            [
              frame.center[0] - r,
              groundY,
              frame.center[2] + offset,
            ],
            [
              frame.center[0] + r,
              groundY,
              frame.center[2] + offset,
            ],
          ],
        ];

        for (const [start, end] of lines) {
          const a = project(start);
          const b = project(end);

          if (!a.visible || !b.visible) continue;

          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }
    }

    /* Actual triangular faces */

    if (showFaces) {
      const faces = geometry.faces
        .map((face) => {
          const a = vertices.get(face.vertexIds[0]);
          const b = vertices.get(face.vertexIds[1]);
          const c = vertices.get(face.vertexIds[2]);

          if (
            !a || !b || !c ||
            !a.visible ||
            !b.visible ||
            !c.visible
          ) {
            return null;
          }

          return {
            a, b, c,
            depth:
              (a.depth + b.depth + c.depth) / 3,
          };
        })
        .filter(
          (face): face is NonNullable<typeof face> =>
            face !== null,
        )
        .sort((a, b) => a.depth - b.depth);

      for (const face of faces) {
        const componentId =
          face.a.vertex.attributes
            .compositionInstanceId;

        const selected =
          componentId === selectedComponentId;

        context.fillStyle = selected
          ? "rgba(190,215,244,0.10)"
          : "rgba(161,183,209,0.035)";

        context.beginPath();
        context.moveTo(face.a.x, face.a.y);
        context.lineTo(face.b.x, face.b.y);
        context.lineTo(face.c.x, face.c.y);
        context.closePath();
        context.fill();
      }
    }

    /* Actual structural and proposed edges */

    const edges = geometry.edges
      .map((edge) => {
        const a = vertices.get(edge.sourceId);
        const b = vertices.get(edge.targetId);

        if (
          !a || !b ||
          !a.visible ||
          !b.visible
        ) {
          return null;
        }

        return {
          edge,
          a,
          b,
          depth: (a.depth + b.depth) / 2,
        };
      })
      .filter(
        (edge): edge is NonNullable<typeof edge> =>
          edge !== null,
      )
      .sort((a, b) => a.depth - b.depth);

    for (const item of edges) {
      const { edge, a, b } = item;

      const proposed =
        edge.kind === "proposed-interface";

      if (proposed && !showInterfaces) continue;

      const connection =
        edge.sourceReferenceId
          ? interfaceMap.get(edge.sourceReferenceId)
          : undefined;

      const selected =
        a.vertex.attributes
          .compositionInstanceId ===
        selectedComponentId;

      const interfaceSelected =
        connection?.id === selectedInterfaceId;

      const incompatible =
        connection &&
        (
          connection.compatibility.status !==
            "dimension-compatible" ||
          connection.compatibility
            .nominalWithinTargetRange === false
        );

      context.strokeStyle = proposed
        ? incompatible
          ? "rgba(220,176,116,0.85)"
          : "rgba(194,217,242,0.85)"
        : selected
          ? "rgba(212,230,250,0.75)"
          : "rgba(174,192,215,0.32)";

      context.lineWidth =
        interfaceSelected ? 2.5 :
        proposed ? 1.4 :
        selected ? 1.1 : 0.75;

      context.setLineDash(
        proposed ? [5, 5] : [],
      );

      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.stroke();

      context.setLineDash([]);

      if (connection) {
        hitEdges.current.push({
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
          interfaceId: connection.id,
        });
      }

      if (proposed && edge.directed) {
        const angle = Math.atan2(
          b.y - a.y,
          b.x - a.x,
        );

        const length = 7;

        context.beginPath();

        context.moveTo(
          b.x - length * Math.cos(angle - 0.45),
          b.y - length * Math.sin(angle - 0.45),
        );

        context.lineTo(b.x, b.y);

        context.lineTo(
          b.x - length * Math.cos(angle + 0.45),
          b.y - length * Math.sin(angle + 0.45),
        );

        context.stroke();
      }
    }

    /* Actual vertices and component labels */

    for (const item of vertices.values()) {
      if (!item.visible) continue;

      const componentId =
        item.vertex.attributes
          .compositionInstanceId;

      const selected =
        componentId === selectedComponentId;

      if (showVertices) {
        context.fillStyle = selected
          ? "rgba(226,239,255,0.9)"
          : "rgba(183,204,229,0.55)";

        context.beginPath();

        context.arc(
          item.x,
          item.y,
          selected ? 2 : 1.2,
          0,
          Math.PI * 2,
        );

        context.fill();
      }

      if (typeof componentId === "string") {
        hitPoints.current.push({
          x: item.x,
          y: item.y,
          componentId,
        });

        const center =
          componentCenters.get(componentId) ??
          { x: 0, y: 0, count: 0 };

        center.x += item.x;
        center.y += item.y;
        center.count++;

        componentCenters.set(
          componentId,
          center,
        );
      }
    }

    context.font =
      "11px system-ui, sans-serif";

    context.textAlign = "center";

    system.components.forEach(
      (component, index) => {
        const center =
          componentCenters.get(component.id);

        if (!center?.count) return;

        const x = center.x / center.count;
        const y = center.y / center.count;

        const label =
          `${String(index + 1).padStart(2, "0")} / ` +
          component.title.slice(0, 28);

        const width =
          context.measureText(label).width + 16;

        context.fillStyle =
          "rgba(5,8,12,0.82)";

        context.fillRect(
          x - width / 2,
          y - 11,
          width,
          22,
        );

        context.fillStyle =
          component.id === selectedComponentId
            ? "#e4edf8"
            : "#a5b3c4";

        context.fillText(label, x, y + 4);
      },
    );

    /* Orientation indicator */

    const axes: {
      vector: Vector3;
      label: string;
    }[] = [
      { vector: [1, 0, 0], label: "X" },
      { vector: [0, 1, 0], label: "Y" },
      { vector: [0, 0, 1], label: "Z" },
    ];

    const axisX = 40;
    const axisY = size.height - 42;

    for (const axis of axes) {
      const rotated = rotatePoint(
        axis.vector,
        camera.rotation,
      );

      const x = axisX + rotated[0] * 23;
      const y = axisY - rotated[1] * 23;

      context.strokeStyle =
        "rgba(187,207,231,0.6)";

      context.lineWidth = 1;

      context.beginPath();
      context.moveTo(axisX, axisY);
      context.lineTo(x, y);
      context.stroke();

      context.fillStyle = "#9daec1";
      context.fillText(axis.label, x, y - 5);
    }
  }, [
    geometry,
    system,
    frame,
    camera,
    size,
    selectedComponentId,
    selectedInterfaceId,
    showFaces,
    showVertices,
    showInterfaces,
    showGrid,
  ]);

  function handlePointerDown(
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) {
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };

    event.currentTarget.setPointerCapture(
      event.pointerId,
    );
  }

  function handlePointerMove(
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) {
    const previous = drag.current;

    if (!previous) return;

    const dx = event.clientX - previous.x;
    const dy = event.clientY - previous.y;

    const moved =
      previous.moved ||
      Math.abs(dx) + Math.abs(dy) > 2;

    drag.current = {
      x: event.clientX,
      y: event.clientY,
      moved,
    };

    if (!moved) return;

    setCamera((current) => ({
      ...current,

      rotation: [
        current.rotation[0] + dy * 0.35,
        current.rotation[1] + dx * 0.35,
        current.rotation[2],
      ],
    }));
  }

  function handlePointerUp(
    event: ReactPointerEvent<HTMLCanvasElement>,
  ) {
    const previous = drag.current;

    drag.current = null;

    if (!previous || previous.moved) return;

    const bounds =
      event.currentTarget.getBoundingClientRect();

    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;

    let nearestEdge = "";
    let edgeDistance = 9;

    for (const edge of hitEdges.current) {
      const dx = edge.x2 - edge.x1;
      const dy = edge.y2 - edge.y1;

      const lengthSquared = dx * dx + dy * dy;

      const t = lengthSquared > 0
        ? clamp(
            (
              (x - edge.x1) * dx +
              (y - edge.y1) * dy
            ) / lengthSquared,
            0,
            1,
          )
        : 0;

      const distance = Math.hypot(
        x - (edge.x1 + dx * t),
        y - (edge.y1 + dy * t),
      );

      if (distance < edgeDistance) {
        edgeDistance = distance;
        nearestEdge = edge.interfaceId;
      }
    }

    if (nearestEdge) {
      onSelectInterface(nearestEdge);
      return;
    }

    let nearestComponent = "";
    let minimum = 18;

    for (const point of hitPoints.current) {
      const distance = Math.hypot(
        x - point.x,
        y - point.y,
      );

      if (distance < minimum) {
        minimum = distance;
        nearestComponent = point.componentId;
      }
    }

    if (nearestComponent) {
      onSelectComponent(nearestComponent);
    }
  }

  return (
    <div className="gs-viewport">
      <div className="gs-viewport-heading">
        <div>
          <span className="gs-eyebrow">
            INTEGRATED SPATIAL FIELD
          </span>

          <p>
            {geometry.vertices.length} vertices
            {" · "}
            {geometry.edges.length} edges
            {" · "}
            {geometry.faces.length} faces
          </p>
        </div>

        <span className="gs-tag">
          Normalized geometry
        </span>
      </div>

      <div
        ref={containerRef}
        className="gs-canvas-container"
      >
        <canvas
          ref={canvasRef}
          aria-label="Interactive scientific synthesis geometry"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        />

        <div className="gs-canvas-caption">
          Drag to rotate · Select a vertex or interface
        </div>
      </div>

      <div className="gs-viewport-controls">
        <select
          aria-label="Projection"
          value={camera.projection}
          onChange={(event) =>
            setCamera((current) => ({
              ...current,
              projection:
                event.target.value as Projection,
            }))
          }
        >
          <option value="orthographic">
            Orthographic
          </option>

          <option value="perspective">
            Perspective
          </option>
        </select>

        <button
          type="button"
          onClick={() =>
            setCamera((current) => ({
              ...current,
              zoom: clamp(
                current.zoom / 1.2,
                CONFIG.minimumZoom,
                CONFIG.maximumZoom,
              ),
            }))
          }
          aria-label="Zoom out"
        >
          −
        </button>

        <span className="gs-muted">
          {camera.zoom.toFixed(2)}×
        </span>

        <button
          type="button"
          onClick={() =>
            setCamera((current) => ({
              ...current,
              zoom: clamp(
                current.zoom * 1.2,
                CONFIG.minimumZoom,
                CONFIG.maximumZoom,
              ),
            }))
          }
          aria-label="Zoom in"
        >
          +
        </button>

        <button
          type="button"
          onClick={() => setCamera(DEFAULT_CAMERA)}
        >
          Reset view
        </button>
      </div>

      <div className="gs-toggle-row">
        {[
          {
            label: "Surfaces",
            value: showFaces,
            change: setShowFaces,
          },
          {
            label: "Vertices",
            value: showVertices,
            change: setShowVertices,
          },
          {
            label: "Interfaces",
            value: showInterfaces,
            change: setShowInterfaces,
          },
          {
            label: "Grid",
            value: showGrid,
            change: setShowGrid,
          },
        ].map((item) => (
          <label key={item.label}>
            <input
              type="checkbox"
              checked={item.value}
              onChange={(event) =>
                item.change(event.target.checked)
              }
            />

            {item.label}
          </label>
        ))}
      </div>

      <p className="gs-boundary-note">
        Dashed connections represent proposed
        functional relationships, not verified
        physical attachments. The viewport
        automatically fits the current geometry.
      </p>
    </div>
  );
}

/* ==========================================================
   REFERENCE COMPUTATION GRAPH

   Uses actual SimulationResult samples.
   No synthetic or interpolated observations.
========================================================== */

function ReferenceGraph({
  result,
  quantity,
  sampleIndex,
}: {
  result: SimulationResult;
  quantity: string;
  sampleIndex: number;
}) {
  const points = useMemo(
    () =>
      result.samples
        .map((sample, index) => ({
          time: sample.time,
          value: sample.values[quantity],
          index,
        }))
        .filter(
          (point) =>
            Number.isFinite(point.time) &&
            Number.isFinite(point.value),
        ),
    [result, quantity],
  );

  if (!points.length) {
    return (
      <p className="gs-muted">
        No scalar samples are available for
        this quantity.
      </p>
    );
  }

  const width = 760;
  const height = 260;

  const left = 84;
  const right = 24;
  const top = 22;
  const bottom = 42;

  const timeMinimum = Math.min(
    ...points.map((point) => point.time),
  );

  const timeMaximum = Math.max(
    ...points.map((point) => point.time),
  );

  const rawMinimum = Math.min(
    ...points.map((point) => point.value),
  );

  const rawMaximum = Math.max(
    ...points.map((point) => point.value),
  );

  const valuePadding =
    rawMaximum === rawMinimum
      ? Math.max(
          Math.abs(rawMaximum) * 0.1,
          1e-12,
        )
      : (rawMaximum - rawMinimum) * 0.08;

  const minimum = rawMinimum - valuePadding;
  const maximum = rawMaximum + valuePadding;

  const x = (time: number) =>
    left +
    (
      (time - timeMinimum) /
      Math.max(timeMaximum - timeMinimum, 1e-30)
    ) * (width - left - right);

  const y = (value: number) =>
    height - bottom -
    (
      (value - minimum) /
      Math.max(maximum - minimum, 1e-30)
    ) * (height - top - bottom);

  const path = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ` +
        `${x(point.time)} ${y(point.value)}`,
    )
    .join(" ");

  const selected = points.find(
    (point) => point.index === sampleIndex,
  );

  return (
    <div className="gs-graph">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${quantity} over simulated time`}
      >
        {Array.from({ length: 5 }, (_, index) => {
          const value =
            minimum +
            (maximum - minimum) * index / 4;

          return (
            <g key={index}>
              <line
                x1={left}
                x2={width - right}
                y1={y(value)}
                y2={y(value)}
                stroke="rgba(190,207,229,.12)"
              />

              <text
                x={left - 10}
                y={y(value) + 4}
                textAnchor="end"
                fill="#9caabd"
                fontSize="10"
              >
                {formatNumber(value)}
              </text>
            </g>
          );
        })}

        {Array.from({ length: 5 }, (_, index) => {
          const time =
            timeMinimum +
            (timeMaximum - timeMinimum) *
            index / 4;

          return (
            <g key={index}>
              <line
                x1={x(time)}
                x2={x(time)}
                y1={top}
                y2={height - bottom}
                stroke="rgba(190,207,229,.07)"
              />

              <text
                x={x(time)}
                y={height - bottom + 20}
                textAnchor="middle"
                fill="#9caabd"
                fontSize="10"
              >
                {formatNumber(time)}
              </text>
            </g>
          );
        })}

        <path
          d={path}
          fill="none"
          stroke="#c1d5ec"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
        />

        {selected && (
          <g>
            <line
              x1={x(selected.time)}
              x2={x(selected.time)}
              y1={top}
              y2={height - bottom}
              stroke="#dbe8f6"
              strokeDasharray="4 5"
              opacity=".55"
            />

            <circle
              cx={x(selected.time)}
              cy={y(selected.value)}
              r="4"
              fill="#e2edf9"
            />
          </g>
        )}

        <text
          x={width / 2}
          y={height - 5}
          textAnchor="middle"
          fill="#9caabd"
          fontSize="11"
        >
          Simulated time (s)
        </text>
      </svg>

      <div className="gs-graph-caption">
        <span>
          {quantity}
          {" · "}
          {result.quantities[quantity] || "Unit unspecified"}
        </span>

        <span>
          {points.length} recorded samples
        </span>
      </div>
    </div>
  );
}

/* ==========================================================
   INDEPENDENT REFERENCE RESULT
========================================================== */

function ReferenceResult({
  run,
}: {
  run: ReferenceRun;
}) {
  const { result, experiment } = run;

  const quantities = useMemo(
    () =>
      Array.from(
        new Set(
          result.samples.flatMap(
            (sample) => Object.keys(sample.values),
          ),
        ),
      ),
    [result],
  );

  const [quantity, setQuantity] =
    useState(quantities[0] || "");

  const [sampleIndex, setSampleIndex] =
    useState(0);

  const [playing, setPlaying] =
    useState(false);

  const [speed, setSpeed] =
    useState(1);

  const maximumIndex = Math.max(
    0,
    result.samples.length - 1,
  );

  const sample =
    result.samples[
      clamp(sampleIndex, 0, maximumIndex)
    ];

  useEffect(() => {
    if (!playing || maximumIndex === 0) {
      return;
    }

    let animationFrame = 0;
    let startedAt: number | null = null;

    const initialTime =
      result.samples[sampleIndex]?.time ?? 0;

    const finalTime =
      result.samples[maximumIndex]?.time ??
      initialTime;

    const duration = finalTime - initialTime;

    if (duration <= 0) {
      setPlaying(false);
      return;
    }

    const tick = (now: number) => {
      if (startedAt === null) {
        startedAt = now;
      }

      /*
       * Ten seconds of screen playback
       * represents the remaining sampled
       * simulation interval at 1× speed.
       */

      const fraction = clamp(
        (now - startedAt) * speed / 10000,
        0,
        1,
      );

      const target =
        initialTime + duration * fraction;

      let low = 0;
      let high = maximumIndex;

      while (low < high) {
        const middle =
          Math.ceil((low + high) / 2);

        if (
          result.samples[middle].time <= target
        ) {
          low = middle;
        } else {
          high = middle - 1;
        }
      }

      setSampleIndex(low);

      if (fraction >= 1) {
        setPlaying(false);
        return;
      }

      animationFrame =
        requestAnimationFrame(tick);
    };

    animationFrame =
      requestAnimationFrame(tick);

    return () =>
      cancelAnimationFrame(animationFrame);

    // sampleIndex is the playback starting point.
    // It must not restart the animation on each frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, speed, result, maximumIndex]);

  return (
    <div className="gs-stack">
      <div className="gs-notice">
        Independent reference computation.
        This result does not describe the
        coupled synthesis architecture.
      </div>

      <div className="gs-metrics">
        <Metric
          label="Model"
          value={humanize(result.model)}
        />

        <Metric
          label="Method"
          value={humanize(result.method)}
        />

        <Metric
          label="Status"
          value={humanize(result.status)}
        />

        <Metric
          label="Samples"
          value={result.samples.length}
        />
      </div>

      <div className="gs-metrics">
        <Metric
          label="Simulated duration"
          value={
            `${formatNumber(
              result.summary.simulatedDuration,
            )} s`
          }
        />

        <Metric
          label="Actual time step"
          value={
            `${formatNumber(
              result.summary.actualTimeStep,
            )} s`
          }
        />

        <Metric
          label="Completed steps"
          value={result.summary.completedSteps}
        />
      </div>

      {quantities.length > 0 && (
        <>
          <label className="gs-field">
            <span>Physical quantity</span>

            <select
              value={quantity}
              onChange={(event) =>
                setQuantity(event.target.value)
              }
            >
              {quantities.map((item) => (
                <option key={item} value={item}>
                  {humanize(item)}
                  {" · "}
                  {result.quantities[item] || "—"}
                </option>
              ))}
            </select>
          </label>

          <ReferenceGraph
            result={result}
            quantity={quantity}
            sampleIndex={sampleIndex}
          />
        </>
      )}

      <div className="gs-playback">
        <div className="gs-button-row">
          <button
            type="button"
            disabled={maximumIndex === 0}
            onClick={() => {
              if (playing) {
                setPlaying(false);
                return;
              }

              if (sampleIndex >= maximumIndex) {
                setSampleIndex(0);
              }

              setPlaying(true);
            }}
          >
            {playing ? "Pause" : "Play samples"}
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setSampleIndex(0);
            }}
          >
            Reset
          </button>

          <select
            aria-label="Playback speed"
            value={speed}
            onChange={(event) =>
              setSpeed(
                clamp(
                  Number(event.target.value),
                  0.25,
                  CONFIG.maximumPlaybackSpeed,
                ),
              )
            }
          >
            {[0.25, 0.5, 1, 2, 4].map((value) => (
              <option key={value} value={value}>
                {value}×
              </option>
            ))}
          </select>
        </div>

        <input
          type="range"
          aria-label="Simulation sample"
          min={0}
          max={maximumIndex}
          value={sampleIndex}
          disabled={maximumIndex === 0}
          onChange={(event) => {
            setPlaying(false);
            setSampleIndex(
              Number(event.target.value),
            );
          }}
        />

        <div className="gs-between">
          <span>
            t = {formatNumber(sample?.time)} s
          </span>

          <span>
            Sample {sample ? sampleIndex + 1 : 0}
            {" / "}
            {result.samples.length}
          </span>
        </div>

        <p className="gs-muted">
          Playback is time-scaled for inspection.
          It does not represent real-time
          physical evolution.
        </p>
      </div>

      {sample && (
        <div className="gs-metrics">
          {Object.entries(sample.values).map(
            ([name, value]) => (
              <Metric
                key={name}
                label={humanize(name)}
                value={formatNumber(value)}
                detail={result.quantities[name]}
              />
            ),
          )}
        </div>
      )}

      <SectionHeading
        eyebrow="REFERENCE CONDITIONS"
        title="Physical parameters"
      />

      <div className="gs-metrics">
        {experiment.parameters.map((parameter) => (
          <Metric
            key={parameter.id}
            label={
              `${parameter.name} (${parameter.symbol})`
            }
            value={
              `${formatNumber(parameter.value)} ` +
              parameter.unit
            }
            detail={humanize(parameter.origin)}
          />
        ))}
      </div>

      <SectionHeading
        eyebrow="NUMERICAL EVALUATION"
        title="Conservation and residuals"
        description="Only the conservation quantities evaluated by the existing solver are displayed."
      />

      {!result.conservation.length && (
        <p className="gs-muted">
          No conservation assessment was
          returned for this reference model.
        </p>
      )}

      {result.conservation.map((item, index) => (
        <div
          className="gs-subpanel"
          key={`${item.quantity}-${index}`}
        >
          <div className="gs-between">
            <h4>{humanize(item.quantity)}</h4>

            <span
              className={
                item.withinTolerance === false
                  ? "gs-tag gs-warning"
                  : "gs-tag"
              }
            >
              {item.withinTolerance === true
                ? "Within numerical tolerance"
                : item.withinTolerance === false
                  ? "Outside numerical tolerance"
                  : "Not determined"}
            </span>
          </div>

          <div className="gs-metrics">
            <Metric
              label="Initial"
              value={formatNumber(item.initialValue)}
              detail={item.unit}
            />

            <Metric
              label="Final"
              value={formatNumber(item.finalValue)}
              detail={item.unit}
            />

            <Metric
              label="Maximum absolute residual"
              value={formatNumber(
                item.maximumAbsoluteResidual,
              )}
              detail={item.unit}
            />

            <Metric
              label="Relative residual"
              value={formatNumber(
                item.relativeResidual,
              )}
            />

            <Metric
              label="Tolerance"
              value={formatNumber(item.tolerance)}
            />
          </div>
        </div>
      ))}

      <SectionHeading
        title="Solver diagnostics"
      />

      {result.diagnostics.map((diagnostic, index) => (
        <div
          key={`${diagnostic.code}-${index}`}
          className="gs-subpanel"
        >
          <span className="gs-eyebrow">
            {diagnostic.level} / {diagnostic.code}
          </span>

          <p>{diagnostic.message}</p>
        </div>
      ))}

      <details>
        <summary>
          Governing equations and assumptions
        </summary>

        <TextList items={experiment.equations} />
        <TextList items={experiment.assumptions} />
        <TextList items={experiment.limitations} />
      </details>
    </div>
  );
}

/* ==========================================================
   MAIN SCIENTIFIC SYNTHESIS WORKSPACE
========================================================== */

export default function GenesisSynthesis({
  initialSystemId,
  initialSpatialObjectId,
}: GenesisSynthesisProps = {}) {
  const [workspace, setWorkspace] =
    useState<Workspace | null>(null);

  const [active, setActive] =
    useState<SystemResponse | null>(null);

  const [draft, setDraft] =
    useState<SynthesisRequest | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [dirty, setDirty] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [objectSearch, setObjectSearch] =
    useState("");

  const [selectedComponentId, setSelectedComponentId] =
    useState("");

  const [selectedInterfaceId, setSelectedInterfaceId] =
    useState("");

  const [selectedObjectId, setSelectedObjectId] =
    useState("");

  const [selectedPortId, setSelectedPortId] =
    useState("");

  const [sourceSelection, setSourceSelection] =
    useState<PortSelection>({
      componentId: "",
      portId: "",
    });

  const [targetSelection, setTargetSelection] =
    useState<PortSelection>({
      componentId: "",
      portId: "",
    });

  const [layout, setLayout] =
    useState<SpatialLayout>("linear");

  const [spacing, setSpacing] =
    useState<number>(CONFIG.defaultSpacing);

  const [tab, setTab] =
    useState<InspectorTab>("topology");

  const [experimentId, setExperimentId] =
    useState("");

  const [referenceRun, setReferenceRun] =
    useState<ReferenceRun | null>(null);

  const [snapshot, setSnapshot] =
    useState<{
      filename: string;
      content: string;
      fingerprint: string;
    } | null>(null);

  const [snapshotVisible, setSnapshotVisible] =
    useState(false);

  const operationLock = useRef(false);

  const mounted = useRef(true);

  const system = active?.system ?? null;

  /* ========================================================
     RESULT ACCEPTANCE
  ======================================================== */

  const acceptSystem = useCallback(
    (response: SystemResponse) => {
      setActive(response);

      setDraft(
        systemToRequest(response.system),
      );

      setSelectedComponentId(
        response.system.components[0]?.id || "",
      );

      setSelectedInterfaceId(
        response.system.interfaces[0]?.id || "",
      );

      setSelectedPortId("");

      setSourceSelection({
        componentId: "",
        portId: "",
      });

      setTargetSelection({
        componentId: "",
        portId: "",
      });

      setExperimentId(
        response.system.simulation
          .referenceExperiments[0]?.id || "",
      );

      setReferenceRun(null);
      setSnapshot(null);
      setSnapshotVisible(false);
      setDirty(false);
    },
    [],
  );

  /* ========================================================
     INITIALIZATION
  ======================================================== */

  const initialize = useCallback(async () => {
    if (operationLock.current) return;

    operationLock.current = true;

    setLoading(true);
    setError("");
    setNotice("");

    try {
      const response =
        await loadSynthesisWorkspaceAction();

      if (!mounted.current) return;

      if (!response.ok) {
        throw new Error(response.error);
      }

      setWorkspace(response);

      if (response.collection.error) {
        setError(response.collection.error);
      }

      const selectedObject =
        response.objects.find(
          (item) =>
            item.id === initialSpatialObjectId,
        );

      setSelectedObjectId(
        selectedObject?.id ||
        response.objects[0]?.id ||
        "",
      );

      if (selectedObject) {
        setActive(null);

        setDraft({
          ...response.revision,

          title:
            "Genesis Scientific Synthesis",

          objective:
            "Investigate a proposed functional architecture.",

          components: [
            {
              instanceId: identifier(),
              objectId: selectedObject.id,
              fingerprint:
                selectedObject.fingerprint,
            },
          ],

          automaticInterfaces: true,
          layout: "linear",
          spacing: CONFIG.defaultSpacing,
        });

        setDirty(true);
        setReferenceRun(null);
        setSnapshot(null);

        return;
      }

      const candidate =
        response.collection.systems.find(
          (item) => item.id === initialSystemId,
        ) ||
        response.collection.systems[0];

      if (candidate) {
        const result =
          await loadSynthesisSystemAction(
            candidate.id,
            candidate.fingerprint,
          );

        if (!mounted.current) return;

        if (!result.ok) {
          throw new Error(result.error);
        }

        acceptSystem(result);
      } else {
        setActive(null);

        setDraft({
          ...response.revision,

          title:
            "Genesis Scientific Synthesis",

          objective:
            "Investigate a proposed functional architecture.",

          components: [],

          automaticInterfaces: true,
          layout: "linear",
          spacing: CONFIG.defaultSpacing,
        });

        setDirty(true);
      }
    } catch (caught) {
      if (mounted.current) {
        setError(errorText(caught));
      }
    } finally {
      operationLock.current = false;

      if (mounted.current) {
        setLoading(false);
      }
    }
  }, [
    initialSystemId,
    initialSpatialObjectId,
    acceptSystem,
  ]);

  useEffect(() => {
    mounted.current = true;

    void initialize();

    return () => {
      mounted.current = false;
    };
  }, [initialize]);

  /* ========================================================
     SERIALIZED OPERATIONS
  ======================================================== */

  async function execute(
    operation: () => Promise<void>,
  ) {
    if (operationLock.current) return;

    operationLock.current = true;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      await operation();
    } catch (caught) {
      if (mounted.current) {
        setError(errorText(caught));
      }
    } finally {
      operationLock.current = false;

      if (mounted.current) {
        setBusy(false);
      }
    }
  }

  /* ========================================================
     DRAFT CONFIGURATION
  ======================================================== */

  function updateDraft(
    updater: (
      current: SynthesisRequest,
    ) => SynthesisRequest,
  ) {
    if (busy || loading) return;

    setDraft((current) =>
      current ? updater(current) : current,
    );

    setDirty(true);
    setReferenceRun(null);
    setSnapshot(null);
    setSnapshotVisible(false);
    setNotice("");
  }

  function startArchitecture() {
    if (!workspace || busy) return;

    if (
      dirty &&
      !window.confirm(
        "Discard the current uncommitted configuration?",
      )
    ) {
      return;
    }

    setActive(null);

    setDraft({
      ...workspace.revision,

      title: "Genesis Scientific Synthesis",

      objective:
        "Investigate a proposed functional architecture.",

      components: [],
      automaticInterfaces: true,
      layout,
      spacing,
    });

    setSelectedComponentId("");
    setSelectedInterfaceId("");
    setSelectedPortId("");
    setExperimentId("");
    setReferenceRun(null);
    setSnapshot(null);
    setDirty(true);
  }

  function addComponent() {
    if (!workspace || !draft) return;

    const object = workspace.objects.find(
      (item) => item.id === selectedObjectId,
    );

    if (
      !object ||
      draft.components.length >=
        CONFIG.maximumComponents
    ) {
      return;
    }

    const instanceId = identifier();

    updateDraft((current) => ({
      ...current,

      components: [
        ...current.components,

        {
          instanceId,
          objectId: object.id,
          fingerprint: object.fingerprint,
        },
      ],
    }));

    setSelectedComponentId(instanceId);
    setSelectedPortId("");
  }

  function removeComponent(instanceId: string) {
    updateDraft((current) => ({
      ...current,

      components:
        current.components.filter(
          (component) =>
            component.instanceId !== instanceId,
        ),

      interfaces:
        current.interfaces?.filter(
          (item) =>
            item.sourceComponentId !== instanceId &&
            item.targetComponentId !== instanceId,
        ),
    }));

    setSelectedComponentId("");
    setSelectedPortId("");
  }

  function updateComponent(
    instanceId: string,
    updater: (
      component: SynthesisComponentRequest,
    ) => SynthesisComponentRequest,
  ) {
    updateDraft((current) => ({
      ...current,

      components: current.components.map(
        (component) =>
          component.instanceId === instanceId
            ? updater(component)
            : component,
      ),
    }));
  }

  function applyLayout() {
    updateDraft((current) => ({
      ...current,
      layout,
      spacing,

      components: current.components.map(
        (component) => ({
          ...component,
          transform: undefined,
        }),
      ),
    }));
  }

  async function evaluateArchitecture() {
    if (
      !draft ||
      draft.components.length < 2
    ) {
      setError(
        "A synthesis requires at least two components.",
      );

      return;
    }

    const request = draft;

    await execute(async () => {
      const response =
        await configureSynthesisAction(request);

      if (!response.ok) {
        throw new Error(response.error);
      }

      acceptSystem(response);

      setNotice(
        "Architecture reconstructed and evaluated. Physical validation remains unresolved.",
      );
    });
  }

  async function openCandidate(
    id: string,
    fingerprint: string,
  ) {
    if (
      dirty &&
      !window.confirm(
        "Discard the current uncommitted configuration?",
      )
    ) {
      return;
    }

    await execute(async () => {
      const response =
        await loadSynthesisSystemAction(
          id,
          fingerprint,
        );

      if (!response.ok) {
        throw new Error(response.error);
      }

      acceptSystem(response);

      setNotice(
        "Genesis-generated synthesis loaded.",
      );
    });
  }

  /* ========================================================
     PORT CONFIGURATION
  ======================================================== */

  const selectedDraftComponent =
    draft?.components.find(
      (component) =>
        component.instanceId ===
        selectedComponentId,
    );

  const selectedComponent =
    system?.components.find(
      (component) =>
        component.id === selectedComponentId,
    );

  const selectedPort =
    selectedDraftComponent?.ports?.find(
      (port) => port.id === selectedPortId,
    );

  const portCount =
    draft?.components.reduce(
      (total, component) =>
        total + (component.ports?.length ?? 0),
      0,
    ) ?? 0;

  function addPort() {
    if (
      !selectedDraftComponent ||
      !selectedDraftComponent.ports ||
      portCount >= CONFIG.maximumPorts
    ) {
      return;
    }

    const portId = identifier();

    updateComponent(
      selectedDraftComponent.instanceId,

      (component) => ({
        ...component,

        ports: [
          ...(component.ports || []),

          {
            id: portId,
            name: "Proposed functional port",
            direction: "input",
            kind: "reference",
            quantity: "unknown",
            unit: "",
            nominalValue: null,
            minimum: null,
            maximum: null,
            sourceVariableId: null,
            description: "",
            requiredConditions: [],
          },
        ],
      }),
    );

    setSelectedPortId(portId);
  }

  function updatePort(
    changes: Partial<SynthesisPortInput>,
  ) {
    if (
      !selectedDraftComponent ||
      !selectedPortId
    ) {
      return;
    }

    updateComponent(
      selectedDraftComponent.instanceId,

      (component) => ({
        ...component,

        ports: component.ports?.map(
          (port) =>
            port.id === selectedPortId
              ? { ...port, ...changes }
              : port,
        ),
      }),
    );
  }

  function removePort() {
    if (
      !selectedDraftComponent ||
      !selectedPortId
    ) {
      return;
    }

    const componentId =
      selectedDraftComponent.instanceId;

    updateDraft((current) => ({
      ...current,

      components: current.components.map(
        (component) =>
          component.instanceId === componentId
            ? {
                ...component,

                ports: component.ports?.filter(
                  (port) =>
                    port.id !== selectedPortId,
                ),
              }
            : component,
      ),

      interfaces: current.interfaces?.filter(
        (item) =>
          !(
            item.sourceComponentId === componentId &&
            item.sourcePortId === selectedPortId
          ) &&
          !(
            item.targetComponentId === componentId &&
            item.targetPortId === selectedPortId
          ),
      ),
    }));

    setSelectedPortId("");
  }

  /* ========================================================
     INTERFACE CONFIGURATION
  ======================================================== */

  const sourcePorts =
    draft?.components.find(
      (component) =>
        component.instanceId ===
        sourceSelection.componentId,
    )?.ports?.filter(
      (port) => port.direction === "output",
    ) || [];

  const targetPorts =
    draft?.components.find(
      (component) =>
        component.instanceId ===
        targetSelection.componentId,
    )?.ports?.filter(
      (port) => port.direction === "input",
    ) || [];

  function addInterface() {
    if (
      !draft ||
      !sourceSelection.componentId ||
      !targetSelection.componentId ||
      sourceSelection.componentId ===
        targetSelection.componentId ||
      !sourcePorts.some(
        (port) => port.id === sourceSelection.portId,
      ) ||
      !targetPorts.some(
        (port) => port.id === targetSelection.portId,
      )
    ) {
      setError(
        "Select an output and an input belonging to different components.",
      );

      return;
    }

    const interfaces = draft.interfaces || [];

    if (
      interfaces.length >= CONFIG.maximumInterfaces
    ) {
      setError("Interface limit reached.");
      return;
    }

    const duplicate = interfaces.some(
      (item) =>
        item.sourceComponentId ===
          sourceSelection.componentId &&
        item.sourcePortId ===
          sourceSelection.portId &&
        item.targetComponentId ===
          targetSelection.componentId &&
        item.targetPortId ===
          targetSelection.portId,
    );

    if (duplicate) {
      setError("This interface already exists.");
      return;
    }

    updateDraft((current) => ({
      ...current,
      automaticInterfaces: false,

      interfaces: [
        ...(current.interfaces || []),

        {
          sourceComponentId:
            sourceSelection.componentId,

          sourcePortId:
            sourceSelection.portId,

          targetComponentId:
            targetSelection.componentId,

          targetPortId:
            targetSelection.portId,

          enabled: true,
          origin: "founder-defined",
        },
      ],
    }));
  }

  function updateInterface(
    index: number,
    changes: Partial<SynthesisInterfaceInput>,
  ) {
    updateDraft((current) => ({
      ...current,
      automaticInterfaces: false,

      interfaces: current.interfaces?.map(
        (item, itemIndex) =>
          itemIndex === index
            ? { ...item, ...changes }
            : item,
      ),
    }));
  }

  function removeInterface(index: number) {
    updateDraft((current) => ({
      ...current,
      automaticInterfaces: false,

      interfaces: current.interfaces?.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  }

  function regenerateInterfaces() {
    if (
      !window.confirm(
        "Replace existing interface declarations with new automatic proposals on the next evaluation?",
      )
    ) {
      return;
    }

    updateDraft((current) => ({
      ...current,
      interfaces: undefined,
      automaticInterfaces: true,
    }));
  }

  const selectedInterface =
    system?.interfaces.find(
      (item) => item.id === selectedInterfaceId,
    );

  /* ========================================================
     INDEPENDENT REFERENCE COMPUTATION
  ======================================================== */

  async function runReferenceExperiment() {
    if (!draft || !system || dirty) return;

    const experiment =
      system.simulation.referenceExperiments.find(
        (item) => item.id === experimentId,
      );

    if (!experiment) return;

    const request = draft;

    await execute(async () => {
      setReferenceRun(null);

      const response =
        await runSynthesisReferenceAction(
          request,
          experiment.id,
          experiment.fingerprint,
        );

      if (!response.ok) {
        throw new Error(response.error);
      }

      setReferenceRun({
        experiment: response.experiment,
        result: response.result,

        synthesisFingerprint:
          response.synthesisFingerprint,
      });

      setNotice(
        "Independent reference computation returned. Inspect solver status and numerical diagnostics.",
      );
    });
  }

  /* ========================================================
     PORTABLE STATE
  ======================================================== */

  async function prepareSnapshot() {
    if (!draft || !system || dirty) return;

    const request = draft;

    await execute(async () => {
      const response =
        await exportSynthesisAction(request);

      if (!response.ok) {
        throw new Error(response.error);
      }

      setSnapshot({
        filename: response.filename,
        content: response.content,
        fingerprint: response.fingerprint,
      });

      setNotice(
        "Portable architecture prepared. No archive entry has been written.",
      );
    });
  }

  async function copySnapshot() {
    if (!snapshot) return;

    try {
      await navigator.clipboard.writeText(
        snapshot.content,
      );

      setNotice(
        "Portable architecture copied.",
      );
    } catch {
      setError(
        "Clipboard access is unavailable. Download the JSON snapshot instead.",
      );
    }
  }

  /* ========================================================
     SEARCH
  ======================================================== */

  const candidates = useMemo(() => {
    const terms = search
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return (
      workspace?.collection.systems || []
    ).filter((candidate) => {
      const content = [
        candidate.title,
        candidate.objective,
        candidate.kind,
        ...candidate.modelFamilies,
      ].join(" ").toLowerCase();

      return terms.every(
        (term) => content.includes(term),
      );
    });
  }, [workspace, search]);

  const availableObjects = useMemo(() => {
    const terms = objectSearch
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    return (workspace?.objects || []).filter(
      (object) => {
        const content = [
          object.title,
          object.kind,
          object.origin,
          ...object.modelFamilies,
        ].join(" ").toLowerCase();

        return terms.every(
          (term) => content.includes(term),
        );
      },
    );
  }, [workspace, objectSearch]);

  function objectTitle(
    component: SynthesisComponentRequest,
  ): string {
    return (
      workspace?.objects.find(
        (object: WorkspaceObject) =>
          object.id === component.objectId,
      )?.title ||
      component.objectId
    );
  }

  function componentTitle(id: string): string {
    const component =
      draft?.components.find(
        (item) => item.instanceId === id,
      );

    return component
      ? objectTitle(component)
      : id;
  }

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <section
      className="genesis-synthesis"
      aria-busy={loading || busy}
    >
      <header className="gs-hero">
        <span className="gs-eyebrow">
          GENESIS / 05
        </span>

        <h2>Scientific Synthesis.</h2>

        <p>
          Explore the architecture of emerging
          capability through the integration of
          independent scientific mechanisms.
        </p>

        <div className="gs-hero-line" />

        <div className="gs-hero-status">
          <span className="gs-status-dot" />

          <span>
            {loading
              ? "Establishing scientific workspace"
              : busy
                ? "Scientific evaluation in progress"
                : "Scientific synthesis environment"}
          </span>
        </div>
      </header>

      {error && (
        <div
          className="gs-notice gs-error"
          role="alert"
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div
          className="gs-notice"
          role="status"
        >
          {notice}
        </div>
      )}

      {loading ? (
        <Glass className="gs-empty">
          <div className="gs-loader" />

          <h3>Constructing the scientific field.</h3>

          <p>
            Resolving source revisions, reference
            structures and synthesis candidates.
          </p>
        </Glass>
      ) : !workspace ? (
        <Glass className="gs-empty">
          <h3>Workspace unavailable.</h3>

          <button
            type="button"
            onClick={() => void initialize()}
          >
            Retry initialization
          </button>
        </Glass>
      ) : (
        <>
          <div className="gs-metrics gs-overview">
            <Metric
              label="Scientific structures"
              value={workspace.objects.length}
            />

            <Metric
              label="Generated architectures"
              value={
                workspace.collection.statistics.systems
              }
            />

            <Metric
              label="Proposed interfaces"
              value={
                workspace.collection.statistics.interfaces
              }
            />

            <Metric
              label="Research hypotheses"
              value={
                workspace.collection.statistics.hypotheses
              }
            />
          </div>

          {/* AUTOMATIC SCIENTIFIC CANDIDATES */}

          <Glass className="gs-candidates">
            <div className="gs-between gs-wrap">
              <SectionHeading
                eyebrow="GENESIS-GENERATED"
                title="Emerging architectures"
                description="Source-linked candidates generated by the scientific synthesis engine."
              />

              <button
                type="button"
                disabled={busy}
                onClick={startArchitecture}
              >
                New architecture
              </button>
            </div>

            <input
              className="gs-search"
              type="search"
              placeholder="Explore scientific architectures..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <div className="gs-candidate-gallery">
              {candidates.map((candidate) => (
                <button
                  type="button"
                  key={candidate.id}
                  disabled={busy}
                  className={
                    "gs-candidate " +
                    (
                      system?.id === candidate.id &&
                      system.fingerprint ===
                        candidate.fingerprint
                        ? "gs-selected"
                        : ""
                    )
                  }
                  onClick={() =>
                    void openCandidate(
                      candidate.id,
                      candidate.fingerprint,
                    )
                  }
                >
                  <span className="gs-eyebrow">
                    {humanize(candidate.kind)}
                  </span>

                  <strong>{candidate.title}</strong>

                  <p>{candidate.objective}</p>

                  <div className="gs-between">
                    <small>
                      {candidate.componentCount}
                      {" structures"}
                    </small>

                    <small>
                      {candidate.interfaceCount}
                      {" interfaces"}
                    </small>
                  </div>

                  <span className="gs-muted">
                    Exploration priority
                    {" · "}
                    {percentage(
                      candidate.explorationPriority,
                    )}
                  </span>
                </button>
              ))}
            </div>

            {!candidates.length && (
              <p className="gs-muted">
                No matching automatic candidate.
                Construct a founder-configured
                architecture from available
                scientific structures.
              </p>
            )}
          </Glass>

          {draft && (
            <>
              {/* ARCHITECTURE CONFIGURATION */}

              <Glass className="gs-architecture-header">
                <div className="gs-between gs-wrap">
                  <SectionHeading
                    eyebrow="SCIENTIFIC ARCHITECTURE"
                    title={
                      system
                        ? humanize(system.status)
                        : "New architecture"
                    }
                  />

                  <span
                    className={
                      dirty
                        ? "gs-tag gs-warning"
                        : "gs-tag"
                    }
                  >
                    {dirty
                      ? "Unevaluated configuration"
                      : "Evaluated representation"}
                  </span>
                </div>

                <fieldset disabled={busy}>
                  <label className="gs-field">
                    <span>Architecture title</span>

                    <input
                      value={draft.title}
                      maxLength={300}
                      onChange={(event) =>
                        updateDraft((current) => ({
                          ...current,
                          title: event.target.value,
                        }))
                      }
                    />
                  </label>

                  <label className="gs-field">
                    <span>Scientific objective</span>

                    <textarea
                      value={draft.objective}
                      maxLength={4000}
                      rows={3}
                      onChange={(event) =>
                        updateDraft((current) => ({
                          ...current,
                          objective: event.target.value,
                        }))
                      }
                    />
                  </label>
                </fieldset>

                <div className="gs-between gs-wrap">
                  <span className="gs-muted">
                    {draft.components.length}
                    {" / "}
                    {CONFIG.maximumComponents}
                    {" components"}
                  </span>

                  <button
                    type="button"
                    className="gs-primary"
                    disabled={
                      busy ||
                      draft.components.length < 2 ||
                      !draft.title.trim() ||
                      !draft.objective.trim()
                    }
                    onClick={() =>
                      void evaluateArchitecture()
                    }
                  >
                    {busy
                      ? "Evaluating..."
                      : "Construct & evaluate"}
                  </button>
                </div>
              </Glass>

              {dirty && system && (
                <div className="gs-notice gs-warning">
                  The displayed geometry and scientific
                  assessment belong to the last
                  evaluated revision. Apply the current
                  configuration to update them.
                </div>
              )}

              {/* THREE-PART SCIENTIFIC WORKSPACE */}

              <div className="gs-workbench">
                {/* LEFT: SCIENTIFIC COMPONENTS */}

                <Glass className="gs-component-panel">
                  <SectionHeading
                    eyebrow="01 / STRUCTURES"
                    title="Components"
                  />

                  <fieldset disabled={busy}>
                    <div className="gs-component-list">
                      {draft.components.map(
                        (component, index) => (
                          <div
                            key={component.instanceId}
                            className={
                              "gs-component-item " +
                              (
                                selectedComponentId ===
                                  component.instanceId
                                  ? "gs-selected"
                                  : ""
                              )
                            }
                          >
                            <button
                              type="button"
                              className="gs-component-select"
                              onClick={() => {
                                setSelectedComponentId(
                                  component.instanceId,
                                );

                                setSelectedPortId("");
                              }}
                            >
                              <span className="gs-eyebrow">
                                {String(index + 1)
                                  .padStart(2, "0")}
                                {" / REFERENCE"}
                              </span>

                              <strong>
                                {objectTitle(component)}
                              </strong>

                              <small>
                                {component.ports
                                  ? `${component.ports.length} ports`
                                  : "Reference ports pending"}
                              </small>
                            </button>

                            <button
                              type="button"
                              className="gs-remove"
                              aria-label={
                                `Remove ${objectTitle(component)}`
                              }
                              onClick={() =>
                                removeComponent(
                                  component.instanceId,
                                )
                              }
                            >
                              ×
                            </button>
                          </div>
                        ),
                      )}
                    </div>

                    <div className="gs-divider" />

                    <label className="gs-field">
                      <span>Scientific source library</span>

                      <input
                        type="search"
                        placeholder="Find a structure..."
                        value={objectSearch}
                        onChange={(event) =>
                          setObjectSearch(
                            event.target.value,
                          )
                        }
                      />
                    </label>

                    <select
                      aria-label="Scientific source object"
                      value={
                        availableObjects.some(
                          (object) =>
                            object.id === selectedObjectId,
                        )
                          ? selectedObjectId
                          : ""
                      }
                      onChange={(event) =>
                        setSelectedObjectId(
                          event.target.value,
                        )
                      }
                    >
                      <option value="">
                        Select a structure
                      </option>

                      {availableObjects.map((object) => (
                        <option
                          key={object.id}
                          value={object.id}
                        >
                          {object.title}
                          {" · "}
                          {humanize(object.kind)}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={
                        !availableObjects.some(
                          (object) =>
                            object.id === selectedObjectId,
                        ) ||
                        draft.components.length >=
                          CONFIG.maximumComponents
                      }
                      onClick={addComponent}
                    >
                      Add structure
                    </button>

                    <div className="gs-divider" />

                    <SectionHeading
                      title="Spatial arrangement"
                    />

                    <label className="gs-field">
                      <span>Layout</span>

                      <select
                        value={layout}
                        onChange={(event) =>
                          setLayout(
                            event.target.value as SpatialLayout,
                          )
                        }
                      >
                        {LAYOUTS.map((item) => (
                          <option key={item} value={item}>
                            {humanize(item)}
                          </option>
                        ))}
                      </select>
                    </label>

                    <NumberField
                      label="Normalized spacing"
                      value={spacing}
                      minimum={0.5}
                      maximum={100}
                      step={0.5}
                      onChange={(value) => {
                        if (value !== null) {
                          setSpacing(value);
                        }
                      }}
                    />

                    <button
                      type="button"
                      disabled={
                        spacing < 0.5 ||
                        spacing > 100
                      }
                      onClick={applyLayout}
                    >
                      Apply arrangement
                    </button>
                  </fieldset>
                </Glass>

                {/* CENTER: INTEGRATED SPATIAL FIELD */}

                <Glass className="gs-spatial-panel">
                  {active ? (
                    <SynthesisViewport
                      geometry={active.geometry}
                      system={active.system}
                      selectedComponentId={
                        selectedComponentId
                      }
                      selectedInterfaceId={
                        selectedInterfaceId
                      }
                      onSelectComponent={(id) => {
                        setSelectedComponentId(id);
                        setSelectedPortId("");
                      }}
                      onSelectInterface={
                        setSelectedInterfaceId
                      }
                    />
                  ) : (
                    <div className="gs-empty gs-field-empty">
                      <div
                        className="gs-empty-orbit"
                        aria-hidden="true"
                      />

                      <span className="gs-eyebrow">
                        SCIENTIFIC CONSTRUCTION
                      </span>

                      <h3>
                        An architecture awaits.
                      </h3>

                      <p>
                        Select at least two scientific
                        structures and construct an
                        integrated representation.
                      </p>
                    </div>
                  )}

                  {system && (
                    <div className="gs-metrics">
                      <Metric
                        label="Admissible interfaces"
                        value={
                          system.topology
                            .admissibleInterfaceCount
                        }
                      />

                      <Metric
                        label="Functional path"
                        value={
                          system.topology.hasFunctionalPath
                            ? "Defined"
                            : "Unresolved"
                        }
                      />

                      <Metric
                        label="Integrated physics"
                        value="Not established"
                      />
                    </div>
                  )}
                </Glass>

                {/* RIGHT: COMPONENT INSPECTION */}

                <Glass className="gs-inspector-panel">
                  <SectionHeading
                    eyebrow="02 / CONFIGURATION"
                    title="Component inspector"
                  />

                  {selectedDraftComponent ? (
                    <fieldset disabled={busy}>
                      <h4>
                        {objectTitle(
                          selectedDraftComponent,
                        )}
                      </h4>

                      {selectedComponent && (
                        <div className="gs-tags">
                          {selectedComponent.modelFamilies.map(
                            (family) => (
                              <span
                                className="gs-tag"
                                key={family}
                              >
                                {humanize(family)}
                              </span>
                            ),
                          )}
                        </div>
                      )}

                      {selectedDraftComponent.transform ? (
                        <>
                          {(
                            [
                              "translation",
                              "rotation",
                              "scale",
                            ] as const
                          ).map((property) => (
                            <div
                              className="gs-transform-group"
                              key={property}
                            >
                              <span className="gs-eyebrow">
                                {property}
                                {property === "rotation"
                                  ? " / DEG"
                                  : " / NORMALIZED"}
                              </span>

                              <div className="gs-vector">
                                {["X", "Y", "Z"].map(
                                  (axis, index) => (
                                    <NumberField
                                      key={axis}
                                      label={axis}
                                      value={
                                        selectedDraftComponent
                                          .transform?.[property][index]
                                      }
                                      step={
                                        property === "rotation"
                                          ? 5
                                          : 0.1
                                      }
                                      minimum={
                                        property === "scale"
                                          ? 0.001
                                          : undefined
                                      }
                                      onChange={(value) => {
                                        if (value === null) {
                                          return;
                                        }

                                        updateComponent(
                                          selectedDraftComponent
                                            .instanceId,

                                          (component) => {
                                            if (
                                              !component.transform
                                            ) {
                                              return component;
                                            }

                                            const transform =
                                              cloneTransform(
                                                component.transform,
                                              );

                                            transform[property][index] =
                                              value;

                                            return {
                                              ...component,
                                              transform,
                                            };
                                          },
                                        );
                                      }}
                                    />
                                  ),
                                )}
                              </div>
                            </div>
                          ))}
                        </>
                      ) : (
                        <p className="gs-muted">
                          Evaluate the architecture to
                          establish component transforms.
                        </p>
                      )}

                      <div className="gs-divider" />

                      <SectionHeading
                        eyebrow="FUNCTIONAL DEFINITION"
                        title="Physical ports"
                      />

                      {selectedDraftComponent.ports ? (
                        <>
                          <select
                            aria-label="Functional port"
                            value={selectedPortId}
                            onChange={(event) =>
                              setSelectedPortId(
                                event.target.value,
                              )
                            }
                          >
                            <option value="">
                              Select a port
                            </option>

                            {selectedDraftComponent.ports.map(
                              (port, index) => (
                                <option
                                  key={port.id || index}
                                  value={port.id || ""}
                                >
                                  {port.direction}
                                  {" · "}
                                  {port.name}
                                </option>
                              ),
                            )}
                          </select>

                          <button
                            type="button"
                            disabled={
                              portCount >= CONFIG.maximumPorts
                            }
                            onClick={addPort}
                          >
                            Add functional port
                          </button>

                          {selectedPort && (
                            <div className="gs-stack">
                              <label className="gs-field">
                                <span>Port name</span>

                                <input
                                  value={selectedPort.name}
                                  maxLength={200}
                                  onChange={(event) =>
                                    updatePort({
                                      name: event.target.value,
                                    })
                                  }
                                />
                              </label>

                              <label className="gs-field">
                                <span>Direction</span>

                                <select
                                  value={
                                    selectedPort.direction
                                  }
                                  onChange={(event) =>
                                    updatePort({
                                      direction:
                                        event.target.value as
                                          SynthesisPortInput["direction"],
                                    })
                                  }
                                >
                                  <option value="input">
                                    Input
                                  </option>

                                  <option value="output">
                                    Output
                                  </option>
                                </select>
                              </label>

                              <label className="gs-field">
                                <span>Interface kind</span>

                                <select
                                  value={selectedPort.kind}
                                  onChange={(event) =>
                                    updatePort({
                                      kind:
                                        event.target.value as
                                          SynthesisInterfaceKind,
                                    })
                                  }
                                >
                                  {PORT_KINDS.map((kind) => (
                                    <option
                                      key={kind}
                                      value={kind}
                                    >
                                      {humanize(kind)}
                                    </option>
                                  ))}
                                </select>
                              </label>

                              <label className="gs-field">
                                <span>Physical quantity</span>

                                <select
                                  value={
                                    selectedPort.quantity
                                  }
                                  onChange={(event) =>
                                    updatePort({
                                      quantity:
                                        event.target.value as
                                          SynthesisQuantity,
                                    })
                                  }
                                >
                                  {QUANTITIES.map((quantity) => (
                                    <option
                                      key={quantity}
                                      value={quantity}
                                    >
                                      {humanize(quantity)}
                                    </option>
                                  ))}
                                </select>
                              </label>

                              <label className="gs-field">
                                <span>Unit</span>

                                <input
                                  list="gs-synthesis-units"
                                  value={selectedPort.unit}
                                  maxLength={64}
                                  onChange={(event) =>
                                    updatePort({
                                      unit: event.target.value,
                                    })
                                  }
                                />

                                <datalist id="gs-synthesis-units">
                                  {UNITS.map((unit) => (
                                    <option
                                      key={unit}
                                      value={unit}
                                    />
                                  ))}
                                </datalist>
                              </label>

                              <NumberField
                                label="Nominal value"
                                value={
                                  selectedPort.nominalValue
                                }
                                onChange={(value) =>
                                  updatePort({
                                    nominalValue: value,
                                  })
                                }
                              />

                              <NumberField
                                label="Minimum"
                                value={selectedPort.minimum}
                                onChange={(value) =>
                                  updatePort({
                                    minimum: value,
                                  })
                                }
                              />

                              <NumberField
                                label="Maximum"
                                value={selectedPort.maximum}
                                onChange={(value) =>
                                  updatePort({
                                    maximum: value,
                                  })
                                }
                              />

                              <label className="gs-field">
                                <span>Physical description</span>

                                <textarea
                                  rows={3}
                                  maxLength={4000}
                                  value={
                                    selectedPort.description ||
                                    ""
                                  }
                                  onChange={(event) =>
                                    updatePort({
                                      description:
                                        event.target.value,
                                    })
                                  }
                                />
                              </label>

                              <button
                                type="button"
                                onClick={removePort}
                              >
                                Remove port
                              </button>
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="gs-muted">
                          Reference ports will be generated
                          during construction.
                        </p>
                      )}
                    </fieldset>
                  ) : (
                    <p className="gs-muted">
                      Select a scientific component
                      to inspect its spatial and
                      functional definition.
                    </p>
                  )}
                </Glass>
              </div>

              {/* FUNCTIONAL INTERFACE ARCHITECTURE */}

              <Glass className="gs-interface-panel">
                <div className="gs-between gs-wrap">
                  <SectionHeading
                    eyebrow="03 / FUNCTIONAL INTEGRATION"
                    title="Scientific interfaces"
                    description="Define how independently represented mechanisms may exchange energy, material, information or physical quantities."
                  />

                  <button
                    type="button"
                    disabled={busy}
                    onClick={regenerateInterfaces}
                  >
                    Propose interfaces
                  </button>
                </div>

                <fieldset disabled={busy}>
                  <div className="gs-interface-builder">
                    <div className="gs-subpanel">
                      <span className="gs-eyebrow">
                        SOURCE / OUTPUT
                      </span>

                      <select
                        aria-label="Source component"
                        value={
                          sourceSelection.componentId
                        }
                        onChange={(event) =>
                          setSourceSelection({
                            componentId: event.target.value,
                            portId: "",
                          })
                        }
                      >
                        <option value="">
                          Select source component
                        </option>

                        {draft.components.map((component) => (
                          <option
                            key={component.instanceId}
                            value={component.instanceId}
                          >
                            {objectTitle(component)}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label="Source output port"
                        value={sourceSelection.portId}
                        onChange={(event) =>
                          setSourceSelection((current) => ({
                            ...current,
                            portId: event.target.value,
                          }))
                        }
                      >
                        <option value="">
                          Select output port
                        </option>

                        {sourcePorts.map((port) => (
                          <option
                            key={port.id}
                            value={port.id}
                          >
                            {port.name}
                            {" · "}
                            {port.unit || "Unresolved"}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div
                      className="gs-interface-arrow"
                      aria-hidden="true"
                    >
                      →
                    </div>

                    <div className="gs-subpanel">
                      <span className="gs-eyebrow">
                        TARGET / INPUT
                      </span>

                      <select
                        aria-label="Target component"
                        value={
                          targetSelection.componentId
                        }
                        onChange={(event) =>
                          setTargetSelection({
                            componentId: event.target.value,
                            portId: "",
                          })
                        }
                      >
                        <option value="">
                          Select target component
                        </option>

                        {draft.components.map((component) => (
                          <option
                            key={component.instanceId}
                            value={component.instanceId}
                          >
                            {objectTitle(component)}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label="Target input port"
                        value={targetSelection.portId}
                        onChange={(event) =>
                          setTargetSelection((current) => ({
                            ...current,
                            portId: event.target.value,
                          }))
                        }
                      >
                        <option value="">
                          Select input port
                        </option>

                        {targetPorts.map((port) => (
                          <option
                            key={port.id}
                            value={port.id}
                          >
                            {port.name}
                            {" · "}
                            {port.unit || "Unresolved"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="gs-button-row">
                    <button
                      type="button"
                      onClick={addInterface}
                    >
                      Define proposed interface
                    </button>

                    <button
                      type="button"
                      disabled={draft.components.length < 2}
                      onClick={() =>
                        void evaluateArchitecture()
                      }
                    >
                      Evaluate configuration
                    </button>
                  </div>

                  <div className="gs-interface-list">
                    {(draft.interfaces || []).map(
                      (item, index) => {
                        const evaluated =
                          system?.interfaces.find(
                            (connection) =>
                              connection.sourceComponentId ===
                                item.sourceComponentId &&
                              connection.sourcePortId ===
                                item.sourcePortId &&
                              connection.targetComponentId ===
                                item.targetComponentId &&
                              connection.targetPortId ===
                                item.targetPortId,
                          );

                        return (
                          <div
                            className={
                              "gs-subpanel " +
                              (
                                evaluated?.id ===
                                  selectedInterfaceId
                                  ? "gs-selected"
                                  : ""
                              )
                            }
                            key={
                              `${item.sourceComponentId}-` +
                              `${item.sourcePortId}-` +
                              `${item.targetComponentId}-` +
                              item.targetPortId
                            }
                          >
                            <button
                              type="button"
                              className="gs-interface-select"
                              onClick={() =>
                                setSelectedInterfaceId(
                                  evaluated?.id || "",
                                )
                              }
                            >
                              <strong>
                                {item.name ||
                                  evaluated?.name ||
                                  "Proposed interface"}
                              </strong>

                              <small>
                                {componentTitle(
                                  item.sourceComponentId,
                                )}
                                {" → "}
                                {componentTitle(
                                  item.targetComponentId,
                                )}
                              </small>
                            </button>

                            <span className="gs-tag">
                              {dirty
                                ? "Re-evaluation required"
                                : evaluated
                                  ? humanize(
                                      evaluated.compatibility.status,
                                    )
                                  : "Unevaluated"}
                            </span>

                            <div className="gs-button-row">
                              <label className="gs-check">
                                <input
                                  type="checkbox"
                                  checked={item.enabled !== false}
                                  onChange={(event) =>
                                    updateInterface(index, {
                                      enabled:
                                        event.target.checked,
                                    })
                                  }
                                />

                                Enabled
                              </label>

                              <button
                                type="button"
                                onClick={() =>
                                  removeInterface(index)
                                }
                              >
                                Remove
                              </button>
                            </div>

                            <details>
                              <summary>
                                Interface definition
                              </summary>

                              <label className="gs-field">
                                <span>Name</span>

                                <input
                                  maxLength={300}
                                  value={item.name || ""}
                                  onChange={(event) =>
                                    updateInterface(index, {
                                      name: event.target.value,
                                    })
                                  }
                                />
                              </label>

                              <label className="gs-field">
                                <span>Description</span>

                                <textarea
                                  rows={3}
                                  maxLength={4000}
                                  value={item.description || ""}
                                  onChange={(event) =>
                                    updateInterface(index, {
                                      description:
                                        event.target.value,
                                    })
                                  }
                                />
                              </label>
                            </details>
                          </div>
                        );
                      },
                    )}
                  </div>

                  {draft.interfaces === undefined && (
                    <p className="gs-muted">
                      Automatic interface proposals
                      will be generated on the next
                      architecture evaluation.
                    </p>
                  )}
                </fieldset>

                {selectedInterface && (
                  <div className="gs-stack">
                    <div className="gs-divider" />

                    <SectionHeading
                      eyebrow={
                        dirty
                          ? "PREVIOUS EVALUATION"
                          : "COMPATIBILITY EVALUATION"
                      }
                      title={selectedInterface.name}
                    />

                    <div className="gs-metrics">
                      <Metric
                        label="Compatibility"
                        value={humanize(
                          selectedInterface.compatibility.status,
                        )}
                      />

                      <Metric
                        label="Dimensions"
                        value={
                          selectedInterface.compatibility
                            .sameDimension === null
                            ? "Unresolved"
                            : selectedInterface.compatibility
                                .sameDimension
                              ? "Matching"
                              : "Different"
                        }
                      />

                      <Metric
                        label="Physical quantity"
                        value={
                          selectedInterface.compatibility
                            .sameQuantity
                            ? "Matching"
                            : "Different"
                        }
                      />

                      <Metric
                        label="Direction"
                        value={
                          selectedInterface.compatibility
                            .directionCompatible
                            ? "Output → Input"
                            : "Incompatible"
                        }
                      />

                      <Metric
                        label="Interface kind"
                        value={
                          selectedInterface.compatibility
                            .sameInterfaceKind
                            ? "Matching"
                            : "Different"
                        }
                      />

                      <Metric
                        label="Nominal operating range"
                        value={
                          selectedInterface.compatibility
                            .nominalWithinTargetRange === null
                            ? "Unresolved"
                            : selectedInterface.compatibility
                                .nominalWithinTargetRange
                              ? "Within declared range"
                              : "Outside declared range"
                        }
                      />

                      <Metric
                        label="Physical connection"
                        value="Unverified"
                      />
                    </div>

                    {selectedInterface.compatibility
                      .conversion && (
                      <div className="gs-equation">
                        y ={" "}
                        {formatNumber(
                          selectedInterface.compatibility
                            .conversion.scale,
                        )}
                        x + (
                        {formatNumber(
                          selectedInterface.compatibility
                            .conversion.offset,
                        )}
                        )

                        <p>
                          Converted nominal value:
                          {" "}
                          {formatNumber(
                            selectedInterface.compatibility
                              .convertedNominalValue,
                          )}
                        </p>
                      </div>
                    )}

                    <SectionHeading
                      title="Required physical conditions"
                    />

                    <TextList
                      items={
                        selectedInterface.requiredConditions
                      }
                    />
                  </div>
                )}
              </Glass>

              {/* SCIENTIFIC EVALUATION */}

              {system && (
                <Glass className="gs-evaluation">
                  <SectionHeading
                    eyebrow="04 / SCIENTIFIC EVALUATION"
                    title="Architecture intelligence"
                    description="Inspect the actual topology, independent computation, generated hypotheses and unresolved verification requirements."
                  />

                  <nav
                    className="gs-tabs"
                    aria-label="Scientific evaluation sections"
                  >
                    {TABS.map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        aria-pressed={tab === item.id}
                        className={
                          tab === item.id
                            ? "gs-tab-active"
                            : ""
                        }
                        onClick={() => setTab(item.id)}
                      >
                        {item.title}
                      </button>
                    ))}
                  </nav>

                  {tab === "topology" && (
                    <div className="gs-stack">
                      <div className="gs-metrics">
                        <Metric
                          label="Components"
                          value={system.topology.componentCount}
                        />

                        <Metric
                          label="Enabled interfaces"
                          value={
                            system.topology.enabledInterfaceCount
                          }
                        />

                        <Metric
                          label="Admissible interfaces"
                          value={
                            system.topology
                              .admissibleInterfaceCount
                          }
                        />

                        <Metric
                          label="Connected components"
                          value={
                            system.topology
                              .connectedComponentCount
                          }
                        />

                        <Metric
                          label="Isolated components"
                          value={
                            system.topology
                              .isolatedComponentIds.length
                          }
                        />

                        <Metric
                          label="Circular dependency groups"
                          value={
                            system.topology
                              .circularDependencyGroups.length
                          }
                        />

                        <Metric
                          label="Unresolved interfaces"
                          value={
                            system.assessment.unresolvedInterfaces
                          }
                        />

                        <Metric
                          label="Incompatible interfaces"
                          value={
                            system.assessment
                              .incompatibleInterfaces
                          }
                        />
                      </div>

                      <SectionHeading
                        title="Exploration assessment"
                        description="Heuristic research-priority indicators, not probabilities of scientific truth or feasibility."
                      />

                      <div className="gs-assessment">
                        {[
                          [
                            "Source traceability",
                            system.assessment.sourceTraceability,
                          ],
                          [
                            "Structural connectivity",
                            system.assessment.structuralConnectivity,
                          ],
                          [
                            "Dimensional compatibility",
                            system.assessment.dimensionalCompatibility,
                          ],
                          [
                            "Reference experiment coverage",
                            system.assessment.simulationCoverage,
                          ],
                          [
                            "Model-family diversity",
                            system.assessment.crossDomainDiversity,
                          ],
                          [
                            "Exploration priority",
                            system.assessment.explorationPriority,
                          ],
                        ].map(([label, value]) => (
                          <div
                            className="gs-assessment-row"
                            key={String(label)}
                          >
                            <div className="gs-between">
                              <span>{label}</span>

                              <span>
                                {percentage(Number(value))}
                              </span>
                            </div>

                            <div className="gs-progress">
                              <div
                                style={{
                                  width:
                                    percentage(
                                      clamp(Number(value), 0, 1),
                                    ),
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <SectionHeading
                        title="Connected groups"
                      />

                      {system.topology.connectedGroups.map(
                        (group, index) => (
                          <div
                            key={index}
                            className="gs-subpanel"
                          >
                            <span className="gs-eyebrow">
                              GROUP {index + 1}
                            </span>

                            <TextList
                              items={group.map(
                                (id) =>
                                  system.components.find(
                                    (component) =>
                                      component.id === id,
                                  )?.title || id,
                              )}
                            />
                          </div>
                        ),
                      )}

                      <SectionHeading
                        title="Circular dependencies"
                      />

                      {system.topology
                        .circularDependencyGroups.length === 0 ? (
                        <p className="gs-muted">
                          No circular dependency group
                          detected in the admissible graph.
                        </p>
                      ) : (
                        system.topology
                          .circularDependencyGroups.map(
                            (group, index) => (
                              <div
                                className="gs-subpanel"
                                key={index}
                              >
                                <TextList
                                  items={group.map(
                                    (id) =>
                                      system.components.find(
                                        (component) =>
                                          component.id === id,
                                      )?.title || id,
                                  )}
                                />
                              </div>
                            ),
                          )
                      )}

                      <SectionHeading
                        title="Spatial overlap"
                        description="Axis-aligned bounding-volume analysis. This is not physical collision detection."
                      />

                      <Metric
                        label="Overlapping bounding volumes"
                        value={
                          system.assessment.visualOverlapCount
                        }
                      />

                      {system.overlaps
                        .filter(
                          (item) => item.overlappingBounds,
                        )
                        .map((item, index) => (
                          <div
                            className="gs-subpanel"
                            key={index}
                          >
                            <p>
                              {system.components.find(
                                (component) =>
                                  component.id ===
                                  item.firstComponentId,
                              )?.title}
                              {" / "}
                              {system.components.find(
                                (component) =>
                                  component.id ===
                                  item.secondComponentId,
                              )?.title}
                            </p>

                            <small>
                              Normalized overlap:
                              {" "}
                              {item.overlapSize
                                .map(formatNumber)
                                .join(" × ")}
                            </small>
                          </div>
                        ))}

                      <SectionHeading
                        title="Unresolved constraints"
                      />

                      <TextList
                        items={system.assessment.blockers}
                      />
                    </div>
                  )}

                  {tab === "computation" && (
                    <div className="gs-stack">
                      <div className="gs-metrics">
                        <Metric
                          label="Reference experiments"
                          value={
                            system.simulation
                              .referenceExperimentCount
                          }
                        />

                        <Metric
                          label="Coupled governing model"
                          value="Not established"
                        />

                        <Metric
                          label="Integrated result"
                          value="Unavailable"
                        />
                      </div>

                      <p className="gs-boundary-note">
                        Independent reference models may
                        be executed. Their results cannot
                        be promoted into a coupled-system
                        prediction without new governing
                        equations and verification.
                      </p>

                      {system.simulation
                        .referenceExperiments.length > 0 ? (
                        <>
                          <label className="gs-field">
                            <span>Reference experiment</span>

                            <select
                              disabled={busy || dirty}
                              value={experimentId}
                              onChange={(event) => {
                                setExperimentId(
                                  event.target.value,
                                );

                                setReferenceRun(null);
                              }}
                            >
                              {system.simulation
                                .referenceExperiments.map(
                                  (experiment) => (
                                    <option
                                      key={experiment.id}
                                      value={experiment.id}
                                    >
                                      {experiment.title}
                                      {" · "}
                                      {humanize(experiment.model)}
                                    </option>
                                  ),
                                )}
                            </select>
                          </label>

                          <button
                            type="button"
                            className="gs-primary"
                            disabled={
                              busy ||
                              dirty ||
                              !experimentId
                            }
                            onClick={() =>
                              void runReferenceExperiment()
                            }
                          >
                            {busy
                              ? "Computing..."
                              : "Run independent reference model"}
                          </button>

                          {referenceRun && (
                            <ReferenceResult
                              key={
                                referenceRun.result.fingerprint
                              }
                              run={referenceRun}
                            />
                          )}
                        </>
                      ) : (
                        <p className="gs-muted">
                          No executable independent
                          reference experiment belongs
                          to this source architecture.
                        </p>
                      )}
                    </div>
                  )}

                  {tab === "hypotheses" && (
                    <div className="gs-stack">
                      {!system.hypotheses.length && (
                        <p className="gs-muted">
                          No functional hypothesis has
                          been generated. An admissible
                          proposed interface is required.
                        </p>
                      )}

                      {system.hypotheses.map(
                        (hypothesis, index) => (
                          <article
                            className="gs-research-card"
                            key={hypothesis.id}
                          >
                            <span className="gs-eyebrow">
                              HYPOTHESIS{" "}
                              {String(index + 1)
                                .padStart(2, "0")}
                              {" / UNTESTED"}
                            </span>

                            <h3>{hypothesis.title}</h3>

                            <p>{hypothesis.statement}</p>

                            <h4>Proposed mechanism</h4>
                            <p>{hypothesis.mechanism}</p>

                            <h4>Expected capability</h4>
                            <p>
                              {hypothesis.expectedCapability}
                            </p>

                            <div className="gs-research-grid">
                              <div>
                                <h4>Independent variables</h4>

                                <TextList
                                  items={
                                    hypothesis.independentVariables
                                  }
                                />
                              </div>

                              <div>
                                <h4>Dependent variables</h4>

                                <TextList
                                  items={
                                    hypothesis.dependentVariables
                                  }
                                />
                              </div>

                              <div>
                                <h4>Controlled variables</h4>

                                <TextList
                                  items={
                                    hypothesis.controlledVariables
                                  }
                                />
                              </div>
                            </div>

                            <h4>Baseline</h4>
                            <p>{hypothesis.baseline}</p>

                            <h4>Null hypothesis</h4>
                            <p>{hypothesis.nullHypothesis}</p>

                            <div className="gs-falsification">
                              <h4>Falsification condition</h4>

                              <p>
                                {hypothesis.falsificationCondition}
                              </p>
                            </div>

                            <h4>Measurement requirements</h4>

                            <TextList
                              items={
                                hypothesis.measurementRequirements
                              }
                            />

                            <span className="gs-muted">
                              {hypothesis.signalIds.length}
                              {" linked Signals · "}
                              {hypothesis.interfaceIds.length}
                              {" proposed interfaces"}
                            </span>
                          </article>
                        ),
                      )}
                    </div>
                  )}

                  {tab === "verification" && (
                    <div className="gs-stack">
                      <div className="gs-notice">
                        Verification requirements are
                        research obligations, not
                        completed scientific tests.
                      </div>

                      {system.verificationPlan.map((step) => (
                        <article
                          className="gs-verification-step"
                          key={step.id}
                        >
                          <span className="gs-step-number">
                            {String(step.order)
                              .padStart(2, "0")}
                          </span>

                          <div className="gs-stack">
                            <span className="gs-eyebrow">
                              {humanize(step.kind)}
                              {" / PENDING"}
                            </span>

                            <h3>{step.title}</h3>

                            <p>{step.action}</p>

                            <div className="gs-research-grid">
                              <div>
                                <h4>Acceptance condition</h4>

                                <p>
                                  {step.acceptanceCondition}
                                </p>
                              </div>

                              <div>
                                <h4>Failure condition</h4>

                                <p>
                                  {step.failureCondition}
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}

                      <SectionHeading
                        title="Unresolved scientific questions"
                      />

                      <TextList
                        items={system.unresolvedQuestions}
                      />

                      <SectionHeading
                        title="Assumptions"
                      />

                      <TextList items={system.assumptions} />

                      <SectionHeading
                        title="Limitations"
                      />

                      <TextList items={system.limitations} />
                    </div>
                  )}

                  {tab === "provenance" && (
                    <div className="gs-stack">
                      <div className="gs-metrics">
                        <Metric
                          label="Signal references"
                          value={system.signalIds.length}
                        />

                        <Metric
                          label="Source records"
                          value={system.sources.length}
                        />

                        <Metric
                          label="Origin"
                          value={humanize(system.origin)}
                        />
                      </div>

                      <SectionHeading
                        title="Source revision"
                      />

                      <div className="gs-revisions">
                        {Object.entries(system.revision).map(
                          ([name, value]) => (
                            <div key={name}>
                              <span>{name}</span>

                              <code>
                                {value || "Unavailable"}
                              </code>
                            </div>
                          ),
                        )}

                        <div>
                          <span>Synthesis fingerprint</span>

                          <code>{system.fingerprint}</code>
                        </div>
                      </div>

                      <SectionHeading
                        title="Scientific source lineage"
                      />

                      {system.sources.map((source, index) => (
                        <article
                          className="gs-subpanel"
                          key={
                            `${source.kind}-${source.id}-${index}`
                          }
                        >
                          <span className="gs-eyebrow">
                            {humanize(source.kind)}
                          </span>

                          <h4>{source.title}</h4>

                          <code className="gs-fingerprint">
                            {source.fingerprint}
                          </code>

                          <p className="gs-muted">
                            {source.signalIds.length}
                            {" linked Signals"}
                          </p>

                          {source.urls.map((url, urlIndex) => {
                            const href = safeUrl(url);

                            return href ? (
                              <a
                                key={`${url}-${urlIndex}`}
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="gs-source-link"
                              >
                                Review source ↗
                              </a>
                            ) : null;
                          })}
                        </article>
                      ))}

                      <p className="gs-boundary-note">
                        Traceability identifies the origin
                        of a representation. It does not
                        establish independent verification
                        of the referenced scientific claims.
                      </p>
                    </div>
                  )}
                </Glass>
              )}

              {/* FOUNDER-CONTROLLED PORTABLE STATE */}

              {system && (
                <Glass className="gs-preservation">
                  <SectionHeading
                    eyebrow="05 / FOUNDER SOVEREIGNTY"
                    title="Preserve the architecture."
                    description="Prepare a complete portable scientific representation for explicit founder-controlled preservation in the source repository."
                  />

                  <div className="gs-metrics">
                    <Metric
                      label="Founder decision"
                      value={humanize(
                        system.founder.decision,
                      )}
                    />

                    <Metric
                      label="Scientific validation"
                      value="Not established"
                    />

                    <Metric
                      label="Deployment"
                      value="Not authorized"
                    />
                  </div>

                  <button
                    type="button"
                    className="gs-primary"
                    disabled={busy || dirty}
                    onClick={() =>
                      void prepareSnapshot()
                    }
                  >
                    Prepare portable architecture
                  </button>

                  {snapshot && (
                    <div className="gs-stack">
                      <div className="gs-subpanel">
                        <span className="gs-eyebrow">
                          PORTABLE STATE / JSON
                        </span>

                        <h4>{snapshot.filename}</h4>

                        <code className="gs-fingerprint">
                          {snapshot.fingerprint}
                        </code>

                        {snapshot.fingerprint !==
                          system.fingerprint && (
                          <p className="gs-warning">
                            Export reconstruction produced
                            a different revision fingerprint.
                            Review this revision before
                            founder-controlled preservation.
                          </p>
                        )}

                        <div className="gs-button-row">
                          <button
                            type="button"
                            onClick={() =>
                              downloadText(
                                snapshot.filename,
                                snapshot.content,
                              )
                            }
                          >
                            Download JSON
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void copySnapshot()
                            }
                          >
                            Copy JSON
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setSnapshotVisible(
                                (current) => !current,
                              )
                            }
                          >
                            {snapshotVisible
                              ? "Hide preview"
                              : "Preview"}
                          </button>
                        </div>

                        {snapshotVisible && (
                          <pre className="gs-json">
                            {snapshot.content.slice(0, 24000)}

                            {snapshot.content.length > 24000
                              ? "\n\n… Preview truncated. Download contains the complete snapshot."
                              : ""}
                          </pre>
                        )}
                      </div>
                    </div>
                  )}

                  <p className="gs-boundary-note">
                    Exporting an architecture does not
                    select it for the Founder Archive.
                    Persistent preservation remains
                    an explicit source-controlled
                    operation. No automatic publication
                    or deployment occurs.
                  </p>
                </Glass>
              )}
            </>
          )}

          {workspace.collection.warnings.length > 0 && (
            <details className="gs-pipeline-warnings">
              <summary>
                Scientific pipeline diagnostics
                {" · "}
                {workspace.collection.warnings.length}
              </summary>

              <TextList
                items={workspace.collection.warnings}
              />
            </details>
          )}
        </>
      )}

      <footer className="gs-footer">
        <span>ARCHENOVA / GENESIS</span>

        <span>
          Scientific synthesis remains
          subject to independent verification.
        </span>
      </footer>

      {/* ==================================================
          VISUAL ARCHITECTURE

          Transparent black glass.
          Quiet spatial hierarchy.
          Responsive scientific workspace.
      ================================================== */}

      <style jsx global>{`
        .genesis-synthesis {
          --gs-text: #e2e7ee;
          --gs-muted: rgba(202, 213, 227, 0.56);
          --gs-border: rgba(224, 235, 250, 0.095);
          --gs-glass: rgba(0, 0, 0, 0.18);

          width: 100%;
          min-width: 0;
          color: var(--gs-text);
          display: flex;
          flex-direction: column;
          gap: clamp(24px, 4vw, 48px);
          padding: clamp(20px, 4vw, 52px) 0;
          font-family: inherit;
          line-height: 1.7;
        }

        .genesis-synthesis *,
        .genesis-synthesis *::before,
        .genesis-synthesis *::after {
          box-sizing: border-box;
        }

        .genesis-synthesis h2,
        .genesis-synthesis h3,
        .genesis-synthesis h4,
        .genesis-synthesis p {
          margin: 0;
        }

        .genesis-synthesis h3 {
          font-size: clamp(17px, 2vw, 23px);
          font-weight: 450;
          letter-spacing: -0.025em;
          line-height: 1.4;
        }

        .genesis-synthesis h4 {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis p {
          font-size: 13px;
          color: var(--gs-muted);
          line-height: 1.85;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-hero {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          padding:
            clamp(28px, 7vw, 92px)
            12px
            clamp(18px, 4vw, 48px);
        }

        .genesis-synthesis .gs-hero h2 {
          font-size: clamp(34px, 6vw, 78px);
          font-weight: 300;
          letter-spacing: -0.065em;
          line-height: 1.1;
          color: rgba(241, 245, 251, 0.96);
        }

        .genesis-synthesis .gs-hero > p {
          max-width: 660px;
          font-size: clamp(13px, 1.6vw, 16px);
          line-height: 1.9;
        }

        .genesis-synthesis .gs-eyebrow {
          display: block;
          color: rgba(185, 202, 224, 0.56);
          font-size: 9px;
          letter-spacing: 0.19em;
          font-weight: 500;
          text-transform: uppercase;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-hero-line {
          width: 48px;
          height: 1px;
          background: rgba(211, 227, 246, 0.25);
          margin: 8px 0;
        }

        .genesis-synthesis .gs-hero-status {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          font-size: 11px;
          color: var(--gs-muted);
        }

        .genesis-synthesis .gs-status-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #b9cde4;
          box-shadow: 0 0 12px rgba(185, 205, 228, .4);
        }

        .genesis-synthesis .gs-glass {
          min-width: 0;
          background: var(--gs-glass);
          border: 1px solid var(--gs-border);
          border-radius: 24px;
          padding: clamp(18px, 2.6vw, 34px);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .genesis-synthesis .gs-section-heading {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }

        .genesis-synthesis .gs-stack {
          display: flex;
          flex-direction: column;
          gap: 20px;
          min-width: 0;
        }

        .genesis-synthesis .gs-between {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          min-width: 0;
        }

        .genesis-synthesis .gs-wrap {
          flex-wrap: wrap;
        }

        .genesis-synthesis .gs-muted {
          color: var(--gs-muted);
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-metrics {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(145px, 100%), 1fr));
          gap: 12px;
        }

        .genesis-synthesis .gs-metric {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 8px;
          min-width: 0;
          min-height: 88px;
          padding: 16px;
          background: rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(222, 234, 249, 0.065);
          border-radius: 15px;
        }

        .genesis-synthesis .gs-metric > span {
          font-size: 10px;
          color: var(--gs-muted);
        }

        .genesis-synthesis .gs-metric > strong {
          font-size: clamp(15px, 1.8vw, 23px);
          font-weight: 350;
          line-height: 1.35;
          letter-spacing: -0.035em;
          overflow-wrap: anywhere;
          font-variant-numeric: tabular-nums;
        }

        .genesis-synthesis .gs-metric > small {
          font-size: 10px;
          color: var(--gs-muted);
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-overview {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .genesis-synthesis button,
        .genesis-synthesis input,
        .genesis-synthesis select,
        .genesis-synthesis textarea {
          font: inherit;
          color: var(--gs-text);
          outline: none;
        }

        .genesis-synthesis button {
          cursor: pointer;
          border: 1px solid rgba(223, 235, 251, 0.12);
          background: rgba(222, 235, 250, 0.035);
          border-radius: 12px;
          padding: 10px 15px;
          min-height: 42px;
          font-size: 12px;
          line-height: 1.5;
          transition:
            background 180ms ease,
            border-color 180ms ease;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis button:hover:not(:disabled) {
          background: rgba(222, 235, 250, 0.085);
          border-color: rgba(223, 235, 251, 0.25);
        }

        .genesis-synthesis button:disabled,
        .genesis-synthesis fieldset:disabled {
          opacity: 0.48;
          cursor: not-allowed;
        }

        .genesis-synthesis .gs-primary {
          background: rgba(201, 218, 239, 0.095);
          border-color: rgba(211, 229, 250, 0.23);
          min-height: 48px;
          padding: 12px 22px;
        }

        .genesis-synthesis input:not([type="checkbox"]):not([type="range"]),
        .genesis-synthesis select,
        .genesis-synthesis textarea {
          width: 100%;
          min-width: 0;
          padding: 11px 12px;
          border: 1px solid var(--gs-border);
          border-radius: 11px;
          background: rgba(0, 0, 0, 0.24);
          font-size: 16px;
          line-height: 1.5;
          color-scheme: dark;
        }

        .genesis-synthesis textarea {
          resize: vertical;
          min-height: 90px;
        }

        .genesis-synthesis select option {
          background: #101216;
          color: #e2e7ee;
        }

        .genesis-synthesis input:focus-visible,
        .genesis-synthesis select:focus-visible,
        .genesis-synthesis textarea:focus-visible,
        .genesis-synthesis button:focus-visible,
        .genesis-synthesis summary:focus-visible,
        .genesis-synthesis a:focus-visible {
          outline: 2px solid rgba(187, 211, 240, .7);
          outline-offset: 3px;
        }

        .genesis-synthesis fieldset {
          border: 0;
          padding: 0;
          margin: 0;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .genesis-synthesis .gs-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
          min-width: 0;
        }

        .genesis-synthesis .gs-field > span {
          color: var(--gs-muted);
          font-size: 11px;
        }

        .genesis-synthesis .gs-button-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }

        .genesis-synthesis .gs-button-row select {
          width: auto;
          font-size: 12px;
        }

        .genesis-synthesis .gs-candidate-gallery {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(270px, 100%), 1fr));
          gap: 14px;
          max-height: 620px;
          overflow-y: auto;
          padding: 2px;
          scrollbar-width: thin;
        }

        .genesis-synthesis .gs-candidate {
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 13px;
          padding: 20px;
          border-radius: 17px;
          background: rgba(0, 0, 0, 0.1);
          min-height: 220px;
        }

        .genesis-synthesis .gs-candidate strong {
          font-size: 15px;
          font-weight: 450;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-candidate p {
          font-size: 12px;
          display: -webkit-box;
          -webkit-line-clamp: 4;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .genesis-synthesis .gs-candidate small {
          font-size: 10px;
          color: var(--gs-muted);
        }

        .genesis-synthesis .gs-candidate .gs-between {
          margin-top: auto;
        }

        .genesis-synthesis .gs-selected {
          border-color:
            rgba(194, 217, 245, 0.38) !important;
          background:
            rgba(184, 208, 237, 0.045) !important;
        }

        .genesis-synthesis .gs-workbench {
          display: grid;
          grid-template-columns:
            minmax(210px, 0.8fr)
            minmax(0, 2.2fr)
            minmax(235px, 0.9fr);
          gap: 14px;
          align-items: start;
          min-width: 0;
        }

        .genesis-synthesis .gs-workbench > .gs-glass {
          padding: clamp(14px, 1.5vw, 22px);
          border-radius: 22px;
        }

        .genesis-synthesis .gs-component-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-height: 520px;
          overflow-y: auto;
          scrollbar-width: thin;
        }

        .genesis-synthesis .gs-component-item {
          position: relative;
          border: 1px solid var(--gs-border);
          border-radius: 13px;
          background: rgba(0, 0, 0, 0.1);
          min-width: 0;
        }

        .genesis-synthesis .gs-component-select {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
          width: 100%;
          padding: 14px 38px 14px 12px;
          text-align: left;
          border: 0;
          background: transparent;
        }

        .genesis-synthesis .gs-component-select strong {
          font-size: 12px;
          font-weight: 450;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-component-select small {
          font-size: 10px;
          color: var(--gs-muted);
        }

        .genesis-synthesis .gs-remove {
          position: absolute;
          right: 6px;
          top: 7px;
          padding: 3px 9px;
          min-height: 32px;
          border: 0;
          background: transparent;
          font-size: 19px;
          color: var(--gs-muted);
        }

        .genesis-synthesis .gs-divider {
          height: 1px;
          width: 100%;
          background: var(--gs-border);
          margin: 6px 0;
        }

        .genesis-synthesis .gs-viewport {
          display: flex;
          flex-direction: column;
          gap: 18px;
          min-width: 0;
        }

        .genesis-synthesis .gs-viewport-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }

        .genesis-synthesis .gs-viewport-heading p {
          font-size: 10px;
          margin-top: 6px;
        }

        .genesis-synthesis .gs-canvas-container {
          position: relative;
          width: 100%;
          height: clamp(380px, 43vw, 640px);
          border-radius: 18px;
          overflow: hidden;
          background:
            radial-gradient(
              ellipse at 50% 45%,
              rgba(82, 105, 140, 0.085),
              transparent 70%
            ),
            rgba(0, 0, 0, 0.12);
          border: 1px solid rgba(224, 235, 250, 0.055);
        }

        .genesis-synthesis .gs-canvas-container canvas {
          display: block;
          width: 100%;
          height: 100%;
          touch-action: none;
          cursor: grab;
        }

        .genesis-synthesis .gs-canvas-container canvas:active {
          cursor: grabbing;
        }

        .genesis-synthesis .gs-canvas-caption {
          position: absolute;
          right: 14px;
          bottom: 12px;
          color: rgba(191, 207, 229, 0.45);
          font-size: 9px;
          pointer-events: none;
          text-align: right;
          max-width: 70%;
        }

        .genesis-synthesis .gs-viewport-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
        }

        .genesis-synthesis .gs-viewport-controls select {
          width: auto;
          flex: 1;
          font-size: 12px;
        }

        .genesis-synthesis .gs-toggle-row {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          font-size: 11px;
          color: var(--gs-muted);
        }

        .genesis-synthesis .gs-toggle-row label,
        .genesis-synthesis .gs-check {
          display: flex;
          align-items: center;
          gap: 7px;
          cursor: pointer;
          font-size: 11px;
        }

        .genesis-synthesis input[type="checkbox"],
        .genesis-synthesis input[type="range"] {
          accent-color: #a8bed9;
        }

        .genesis-synthesis .gs-tag {
          display: inline-flex;
          align-items: center;
          width: fit-content;
          max-width: 100%;
          padding: 5px 10px;
          border: 1px solid var(--gs-border);
          border-radius: 20px;
          color: rgba(203, 217, 235, 0.75);
          font-size: 10px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
        }

        .genesis-synthesis .gs-vector {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 6px;
        }

        .genesis-synthesis .gs-vector input {
          padding: 9px 6px !important;
        }

        .genesis-synthesis .gs-transform-group {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .genesis-synthesis .gs-interface-builder {
          display: grid;
          grid-template-columns:
            minmax(0, 1fr)
            36px
            minmax(0, 1fr);
          gap: 14px;
          align-items: center;
        }

        .genesis-synthesis .gs-interface-arrow {
          font-size: 24px;
          color: rgba(198, 216, 239, 0.45);
          text-align: center;
        }

        .genesis-synthesis .gs-subpanel {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 14px;
          padding: 18px;
          border-radius: 15px;
          border: 1px solid var(--gs-border);
          background: rgba(0, 0, 0, 0.1);
        }

        .genesis-synthesis .gs-interface-list {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(260px, 100%), 1fr));
          gap: 14px;
        }

        .genesis-synthesis .gs-interface-select {
          display: flex;
          flex-direction: column;
          gap: 8px;
          text-align: left;
          background: transparent;
          border: 0;
          padding: 0;
        }

        .genesis-synthesis .gs-interface-select strong {
          font-size: 14px;
          font-weight: 450;
        }

        .genesis-synthesis .gs-interface-select small {
          font-size: 11px;
          color: var(--gs-muted);
        }

        .genesis-synthesis .gs-equation {
          padding: 24px;
          background: rgba(0, 0, 0, 0.14);
          border: 1px solid var(--gs-border);
          border-radius: 16px;
          font-size: clamp(18px, 3vw, 27px);
          font-weight: 300;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-equation p {
          margin-top: 12px;
        }

        .genesis-synthesis .gs-tabs {
          display: flex;
          gap: 4px;
          overflow-x: auto;
          scrollbar-width: thin;
          border-bottom: 1px solid var(--gs-border);
          padding-bottom: 8px;
        }

        .genesis-synthesis .gs-tabs button {
          flex: 1 0 auto;
          border: 1px solid transparent;
          background: transparent;
          color: var(--gs-muted);
          border-radius: 10px;
        }

        .genesis-synthesis .gs-tabs .gs-tab-active {
          color: var(--gs-text);
          border-color: var(--gs-border);
          background: rgba(211, 228, 250, 0.045);
        }

        .genesis-synthesis .gs-assessment {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(240px, 100%), 1fr));
          gap: 24px;
        }

        .genesis-synthesis .gs-assessment-row {
          display: flex;
          flex-direction: column;
          gap: 12px;
          font-size: 12px;
        }

        .genesis-synthesis .gs-progress {
          height: 3px;
          border-radius: 10px;
          overflow: hidden;
          background: rgba(211, 228, 250, 0.08);
        }

        .genesis-synthesis .gs-progress > div {
          height: 100%;
          background: rgba(184, 207, 237, 0.65);
          border-radius: inherit;
        }

        .genesis-synthesis .gs-text-list {
          padding: 0 0 0 18px;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
          color: var(--gs-muted);
          font-size: 13px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-research-card {
          display: flex;
          flex-direction: column;
          gap: 18px;
          padding: clamp(20px, 4vw, 40px);
          border: 1px solid var(--gs-border);
          border-radius: 20px;
          background: rgba(0, 0, 0, 0.12);
        }

        .genesis-synthesis .gs-research-grid {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(min(220px, 100%), 1fr));
          gap: 20px;
        }

        .genesis-synthesis .gs-research-grid > div {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
        }

        .genesis-synthesis .gs-falsification {
          border-left: 1px solid rgba(211, 188, 149, 0.4);
          padding: 12px 18px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          background: rgba(211, 188, 149, 0.025);
        }

        .genesis-synthesis .gs-verification-step {
          display: grid;
          grid-template-columns: 44px minmax(0, 1fr);
          gap: 20px;
          padding: 24px 0;
          border-bottom: 1px solid var(--gs-border);
        }

        .genesis-synthesis .gs-step-number {
          font-size: 26px;
          font-weight: 300;
          color: rgba(196, 213, 235, 0.4);
        }

        .genesis-synthesis .gs-graph {
          width: 100%;
          min-width: 0;
          padding: 14px;
          border-radius: 18px;
          border: 1px solid var(--gs-border);
          background: rgba(0, 0, 0, 0.16);
          overflow-x: auto;
        }

        .genesis-synthesis .gs-graph svg {
          display: block;
          width: 100%;
          min-width: 480px;
          height: auto;
        }

        .genesis-synthesis .gs-graph-caption {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          font-size: 11px;
          color: var(--gs-muted);
          padding: 8px;
        }

        .genesis-synthesis .gs-playback {
          display: flex;
          flex-direction: column;
          gap: 14px;
          font-size: 12px;
        }

        .genesis-synthesis .gs-playback input[type="range"] {
          width: 100%;
        }

        .genesis-synthesis .gs-revisions {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .genesis-synthesis .gs-revisions > div {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }

        .genesis-synthesis .gs-revisions span {
          color: var(--gs-muted);
          font-size: 11px;
        }

        .genesis-synthesis .gs-revisions code,
        .genesis-synthesis .gs-fingerprint {
          font-size: 11px;
          color: rgba(190, 208, 231, 0.7);
          overflow-wrap: anywhere;
          word-break: break-all;
        }

        .genesis-synthesis .gs-source-link {
          color: rgba(204, 221, 242, 0.8);
          font-size: 12px;
          text-decoration: none;
          width: fit-content;
          border-bottom: 1px solid var(--gs-border);
        }

        .genesis-synthesis .gs-source-link:hover {
          color: #fff;
        }

        .genesis-synthesis .gs-notice {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 15px 18px;
          border: 1px solid var(--gs-border);
          border-radius: 14px;
          background: rgba(0, 0, 0, 0.18);
          font-size: 12px;
          color: rgba(202, 219, 239, 0.82);
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-warning {
          color: #cbb899 !important;
        }

        .genesis-synthesis .gs-error {
          border-color: rgba(220, 153, 153, 0.25);
          color: #e1b5b5;
        }

        .genesis-synthesis .gs-boundary-note {
          color: rgba(197, 211, 229, 0.48);
          font-size: 11px;
          line-height: 1.8;
        }

        .genesis-synthesis .gs-empty {
          min-height: 300px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 20px;
          padding: 30px;
        }

        .genesis-synthesis .gs-empty p {
          max-width: 400px;
        }

        .genesis-synthesis .gs-field-empty {
          min-height: 520px;
        }

        .genesis-synthesis .gs-empty-orbit {
          position: relative;
          width: 88px;
          height: 88px;
          border: 1px solid rgba(194, 215, 240, 0.18);
          border-radius: 50%;
          transform: rotate(-30deg);
          margin-bottom: 14px;
        }

        .genesis-synthesis .gs-empty-orbit::before,
        .genesis-synthesis .gs-empty-orbit::after {
          content: "";
          position: absolute;
          inset: 14px -18px;
          border: 1px solid rgba(194, 215, 240, 0.16);
          border-radius: 50%;
          transform: rotate(45deg);
        }

        .genesis-synthesis .gs-empty-orbit::after {
          transform: rotate(-45deg);
        }

        .genesis-synthesis .gs-loader {
          width: 34px;
          height: 34px;
          border: 1px solid rgba(202, 221, 245, 0.1);
          border-top-color: rgba(202, 221, 245, 0.7);
          border-radius: 50%;
          animation: gs-rotation 1.5s linear infinite;
        }

        @keyframes gs-rotation {
          to {
            transform: rotate(360deg);
          }
        }

        .genesis-synthesis details {
          min-width: 0;
        }

        .genesis-synthesis summary {
          cursor: pointer;
          color: rgba(204, 218, 237, 0.76);
          font-size: 12px;
          padding: 10px 0;
        }

        .genesis-synthesis details[open] > :not(summary) {
          margin-top: 12px;
        }

        .genesis-synthesis .gs-json {
          max-height: 420px;
          overflow: auto;
          padding: 16px;
          border: 1px solid var(--gs-border);
          border-radius: 12px;
          background: rgba(0, 0, 0, 0.3);
          font-size: 11px;
          color: #a9bad0;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .genesis-synthesis .gs-pipeline-warnings {
          padding: 0 16px;
        }

        .genesis-synthesis .gs-footer {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 10px;
          padding: 40px 12px;
          color: rgba(187, 204, 226, 0.4);
          font-size: 10px;
        }

        .genesis-synthesis .gs-footer span:first-child {
          letter-spacing: 0.22em;
        }

        @media (max-width: 1250px) {
          .genesis-synthesis .gs-workbench {
            grid-template-columns:
              minmax(210px, 0.8fr)
              minmax(0, 2fr);
          }

          .genesis-synthesis .gs-inspector-panel {
            grid-column: 1 / -1;
          }

          .genesis-synthesis .gs-inspector-panel fieldset {
            max-width: 100%;
          }
        }

        @media (max-width: 760px) {
          .genesis-synthesis {
            gap: 24px;
          }

          .genesis-synthesis .gs-glass {
            border-radius: 20px;
            padding: 18px;
            gap: 20px;
          }

          .genesis-synthesis .gs-overview {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .genesis-synthesis .gs-workbench {
            grid-template-columns: minmax(0, 1fr);
            gap: 18px;
          }

          .genesis-synthesis .gs-spatial-panel {
            grid-row: 1;
          }

          .genesis-synthesis .gs-component-panel {
            grid-row: 2;
          }

          .genesis-synthesis .gs-inspector-panel {
            grid-column: auto;
            grid-row: 3;
          }

          .genesis-synthesis .gs-canvas-container {
            height: clamp(340px, 100vw, 480px);
          }

          .genesis-synthesis .gs-field-empty {
            min-height: 340px;
          }

          .genesis-synthesis .gs-interface-builder {
            grid-template-columns: minmax(0, 1fr);
          }

          .genesis-synthesis .gs-interface-arrow {
            transform: rotate(90deg);
          }

          .genesis-synthesis .gs-verification-step {
            grid-template-columns:
              28px minmax(0, 1fr);
            gap: 12px;
          }

          .genesis-synthesis .gs-metric {
            padding: 13px;
            min-height: 82px;
          }

          .genesis-synthesis .gs-candidate-gallery {
            max-height: 540px;
          }

          .genesis-synthesis .gs-notice {
            flex-wrap: wrap;
          }

          .genesis-synthesis .gs-primary {
            width: 100%;
          }

          .genesis-synthesis .gs-hero {
            padding-top: 32px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .genesis-synthesis *,
          .genesis-synthesis *::before,
          .genesis-synthesis *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}

/* ==========================================================
   END OF STAGE 07.5

   Independent scientific mechanisms
     ↓
   Configurable functional architecture
     ↓
   Explicit compatibility evaluation
     ↓
   Independent reference computation
     ↓
   Falsifiable scientific hypotheses
     ↓
   Founder-controlled preservation
========================================================== */