"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useId,
  type ReactNode,
} from "react";

import type {
  SimulationCollection,
  SimulationExperiment,
  SimulationResult,
  SimulationSample,
  SimulationSettings,
  SimulationConvergence,
  SimulationModel,
} from "../../../lib/genesis/simulation";

import {
  runGenesisSimulationAction,
  exportGenesisSimulationAction,
  type GenesisSimulationExecutionRequest,
} from "../../genesis/actions/simulation";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 07.4-B
   SCIENTIFIC SIMULATION ENVIRONMENT

   Scientific Structure
     ↓
   Explicit Physical Configuration
     ↓
   Authorized Scientific Computation
     ↓
   Observable State Evolution
     ↓
   Numerical Evaluation
     ↓
   Portable Scientific State

   No fabricated numerical results.
   No implicit physical validation.
   No automatic persistence.
   No external storage dependency.

   Reality retains veto.
========================================================== */

/* ==========================================================
   TYPES
========================================================== */

interface GenesisSimulationProps {
  collection: SimulationCollection;
  initialExperimentId?: string;
}

type Projection =
  | "xy"
  | "xz"
  | "yz"
  | "isometric";

type Point3 = [
  number,
  number,
  number,
];

type Point2 = [
  number,
  number,
];

interface PlotPoint {
  x: number;
  y: number;
}

interface ExecutedExperiment {
  request: GenesisSimulationExecutionRequest;
  experiment: SimulationExperiment;
  result: SimulationResult;
  convergence: SimulationConvergence | null;
  convergenceError: string | null;
}

interface SettingsDraft {
  duration: string;
  timeStep: string;
  maximumSamples: string;
  tolerance: string;
}

/* ==========================================================
   CONFIGURATION
========================================================== */

const MODEL_LABELS: Record<
  SimulationModel,
  string
> = {
  "two-body-orbit":
    "Two-body Dynamics",

  "damped-oscillator":
    "Mechanical Oscillation",

  "harmonic-wave":
    "Harmonic Wave",

  "thermal-diffusion":
    "Thermal Diffusion",

  "mass-diffusion":
    "Mass Diffusion",

  "rc-circuit":
    "Electrical Circuit",

  "energy-balance":
    "Energy Balance",

  "mass-spring-network":
    "Mass-Spring Network",
};

const MODEL_OPTIONS =
  Object.keys(
    MODEL_LABELS,
  ) as SimulationModel[];

const COLORS = [
  "#dbe8f8",
  "#91b3d7",
  "#c7b7df",
  "#9fc8c0",
  "#d6c6a5",
  "#b0bac8",
];

const SETTINGS_FIELDS = [
  ["duration", "Duration", "s"],
  ["timeStep", "Time step", "s"],
  ["maximumSamples", "Maximum samples", "1"],
  ["tolerance", "Numerical tolerance", "1"],
] as const;

/* ==========================================================
   UTILITIES
========================================================== */

function formatNumber(
  value: number | null | undefined,
  precision = 5,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "—";
  }

  if (value === 0) {
    return "0";
  }

  const absolute = Math.abs(value);

  if (
    absolute >= 100000 ||
    absolute < 0.001
  ) {
    return value.toExponential(
      precision - 1,
    );
  }

  return Number(
    value.toPrecision(precision),
  ).toString();
}

function humanize(
  value: string,
): string {
  return value
    .replace(
      /([a-z])([A-Z])/g,
      "$1 $2",
    )
    .replace(/[-_]/g, " ")
    .replace(
      /^./,
      (character) =>
        character.toUpperCase(),
    );
}

function parseNumber(
  value: string,
  name: string,
): number {
  if (!value.trim()) {
    throw new Error(
      `${name} is required.`,
    );
  }

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new Error(
      `${name} must be a finite number.`,
    );
  }

  return Object.is(parsed, -0)
    ? 0
    : parsed;
}

function createParameterDraft(
  experiment: SimulationExperiment | undefined,
): Record<string, string> {
  return Object.fromEntries(
    (
      experiment?.parameters || []
    ).map(
      (parameter) => [
        parameter.symbol,
        String(parameter.value),
      ],
    ),
  );
}

function createSettingsDraft(
  experiment: SimulationExperiment | undefined,
): SettingsDraft {
  return {
    duration:
      String(
        experiment?.settings.duration ?? 10,
      ),

    timeStep:
      String(
        experiment?.settings.timeStep ?? 0.01,
      ),

    maximumSamples:
      String(
        experiment?.settings.maximumSamples ?? 300,
      ),

    tolerance:
      String(
        experiment?.settings.tolerance ?? 0.001,
      ),
  };
}

function safeSourceUrl(
  value: string,
): string | null {
  try {
    const url = new URL(value);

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

function downloadText(
  filename: string,
  content: string,
): void {
  const blob = new Blob(
    [content],
    {
      type: "application/json;charset=utf-8",
    },
  );

  const url =
    URL.createObjectURL(blob);

  const anchor =
    document.createElement("a");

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

function nearestSampleIndex(
  samples: SimulationSample[],
  time: number,
): number {
  if (samples.length < 2) {
    return 0;
  }

  let low = 0;
  let high = samples.length - 1;

  while (low < high) {
    const middle =
      Math.floor((low + high) / 2);

    if (samples[middle].time < time) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }

  if (
    low > 0 &&
    Math.abs(
      samples[low - 1].time - time,
    ) <=
    Math.abs(
      samples[low].time - time,
    )
  ) {
    return low - 1;
  }

  return low;
}

/* ==========================================================
   COMMON UI
========================================================== */

function GlassPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`gs-glass ${className}`}
    >
      {children}
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="gs-section-heading">
      <span className="gs-eyebrow">
        {eyebrow}
      </span>

      <h3>{title}</h3>

      {description && (
        <p>{description}</p>
      )}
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

      {detail && (
        <small>{detail}</small>
      )}
    </div>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="gs-empty">
      <div
        className="gs-empty-symbol"
        aria-hidden="true"
      >
        <span />
        <span />
        <span />
      </div>

      <h4>{title}</h4>

      <p>{description}</p>
    </div>
  );
}

/* ==========================================================
   PHYSICAL PROJECTION
========================================================== */

function projectPoint(
  position: Point3,
  projection: Projection,
): Point2 {
  const [x, y, z] = position;

  switch (projection) {
    case "xy":
      return [x, y];

    case "xz":
      return [x, z];

    case "yz":
      return [y, z];

    case "isometric":
      return [
        (x - z) * Math.SQRT1_2,
        (x + z - 2 * y) /
          Math.sqrt(6),
      ];
  }
}

/* ==========================================================
   SPATIAL VIEWPORT

   Physical positions originate
   exclusively from SimulationResult.

   Visual marker sizes are not
   physical particle dimensions.
========================================================== */

function SpatialViewport({
  result,
  experiment,
  sampleIndex,
  projection,
  zoom,
  showTrajectories,
}: {
  result: SimulationResult;
  experiment: SimulationExperiment;
  sampleIndex: number;
  projection: Projection;
  zoom: number;
  showTrajectories: boolean;
}) {
  const gridId = useId();

  const width = 800;
  const height = 440;

  const sample =
    result.samples[sampleIndex];

  const geometry = useMemo(() => {
    const trajectories =
      new Map<
        string,
        {
          index: number;
          point: Point2;
        }[]
      >();

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    result.samples.forEach(
      (item, index) => {
        for (
          const particle
          of item.positions
        ) {
          const point = projectPoint(
            particle.position,
            projection,
          );

          if (
            !Number.isFinite(point[0]) ||
            !Number.isFinite(point[1])
          ) {
            continue;
          }

          minX = Math.min(minX, point[0]);
          maxX = Math.max(maxX, point[0]);
          minY = Math.min(minY, point[1]);
          maxY = Math.max(maxY, point[1]);

          const trajectory =
            trajectories.get(particle.id) ||
            [];

          trajectory.push({
            index,
            point,
          });

          trajectories.set(
            particle.id,
            trajectory,
          );
        }
      },
    );

    if (trajectories.size === 0) {
      return null;
    }

    const centerX =
      (minX + maxX) / 2;

    const centerY =
      (minY + maxY) / 2;

    const scale =
      Math.max(
        (maxX - minX) /
          (width - 120),

        (maxY - minY) /
          (height - 100),
      ) || 1;

    return {
      trajectories,
      centerX,
      centerY,
      scale,
    };
  }, [result, projection]);

  if (!sample || !geometry) {
    return (
      <EmptyState
        title="No spatial coordinates"
        description="This model does not provide physical body positions."
      />
    );
  }

  const metersPerPixel =
    geometry.scale / zoom;

  function screen(
    point: Point2,
  ): Point2 {
    return [
      width / 2 +
        (
          point[0] -
          geometry!.centerX
        ) / metersPerPixel,

      height / 2 -
        (
          point[1] -
          geometry!.centerY
        ) / metersPerPixel,
    ];
  }

  const positions = new Map(
    sample.positions.map(
      (particle) => [
        particle.id,
        screen(
          projectPoint(
            particle.position,
            projection,
          ),
        ),
      ],
    ),
  );

  const springs =
    experiment.network?.springs || [];

  return (
    <div className="gs-viewport">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Computed physical positions and trajectories"
      >
        <defs>
          <pattern
            id={gridId}
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(190,210,235,.065)"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect
          width={width}
          height={height}
          fill={`url(#${gridId})`}
        />

        <line
          x1="0"
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke="rgba(220,235,255,.09)"
        />

        <line
          x1={width / 2}
          y1="0"
          x2={width / 2}
          y2={height}
          stroke="rgba(220,235,255,.09)"
        />

        {showTrajectories &&
          Array.from(
            geometry.trajectories.entries(),
          ).map(
            ([id, points], index) => {
              const color =
                COLORS[index % COLORS.length];

              const complete =
                points.map(
                  ({ point }) =>
                    screen(point).join(","),
                ).join(" ");

              const elapsed =
                points
                  .filter(
                    (item) =>
                      item.index <= sampleIndex,
                  )
                  .map(
                    ({ point }) =>
                      screen(point).join(","),
                  )
                  .join(" ");

              return (
                <g key={id}>
                  <polyline
                    points={complete}
                    fill="none"
                    stroke={color}
                    strokeWidth="1"
                    opacity=".15"
                    strokeDasharray="3 5"
                  />

                  <polyline
                    points={elapsed}
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    opacity=".8"
                  />
                </g>
              );
            },
          )}

        {springs.map((spring) => {
          const a =
            positions.get(spring.sourceId);

          const b =
            positions.get(spring.targetId);

          if (!a || !b) {
            return null;
          }

          return (
            <line
              key={spring.id}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke="#a4b8cf"
              strokeWidth="2"
              opacity=".65"
            />
          );
        })}

        {sample.positions.map(
          (particle, index) => {
            const point =
              positions.get(particle.id);

            if (!point) {
              return null;
            }

            const color =
              COLORS[index % COLORS.length];

            return (
              <g key={particle.id}>
                <circle
                  cx={point[0]}
                  cy={point[1]}
                  r="15"
                  fill={color}
                  opacity=".055"
                />

                <circle
                  cx={point[0]}
                  cy={point[1]}
                  r="9"
                  fill="none"
                  stroke={color}
                  opacity=".25"
                />

                <circle
                  cx={point[0]}
                  cy={point[1]}
                  r="4.5"
                  fill={color}
                />

                <text
                  x={point[0] + 12}
                  y={point[1] - 12}
                  fill={color}
                  fontSize="11"
                >
                  {particle.id}
                </text>
              </g>
            );
          },
        )}

        <g>
          <line
            x1="25"
            y1={height - 34}
            x2="105"
            y2={height - 34}
            stroke="#aabbd0"
          />

          <line
            x1="25"
            y1={height - 39}
            x2="25"
            y2={height - 29}
            stroke="#aabbd0"
          />

          <line
            x1="105"
            y1={height - 39}
            x2="105"
            y2={height - 29}
            stroke="#aabbd0"
          />

          <text
            x="25"
            y={height - 15}
            fill="#aabbd0"
            fontSize="10"
          >
            {formatNumber(metersPerPixel * 80)} m
          </text>
        </g>
      </svg>

      <div className="gs-viewport-caption">
        <span>
          Physical coordinates · m
        </span>

        <span>
          {projection.toUpperCase()} projection
        </span>

        <span>
          Markers are not physical body sizes
        </span>
      </div>
    </div>
  );
}

/* ==========================================================
   SCIENTIFIC PLOT

   Recorded numerical samples only.
   No synthetic measurements.
========================================================== */

function ScientificPlot({
  points,
  xLabel,
  yLabel,
  cursor,
  fixedY,
}: {
  points: PlotPoint[];
  xLabel: string;
  yLabel: string;
  cursor?: number;
  fixedY?: [number, number];
}) {
  const width = 800;
  const height = 300;

  const left = 100;
  const right = 24;
  const top = 24;
  const bottom = 54;

  const plotWidth =
    width - left - right;

  const plotHeight =
    height - top - bottom;

  const valid = points.filter(
    (point) =>
      Number.isFinite(point.x) &&
      Number.isFinite(point.y),
  );

  if (valid.length === 0) {
    return (
      <EmptyState
        title="No numerical samples"
        description="Run an available experiment to observe this quantity."
      />
    );
  }

  const minX = Math.min(
    ...valid.map((point) => point.x),
  );

  const maxX = Math.max(
    ...valid.map((point) => point.x),
  );

  let minY =
    fixedY?.[0] ??
    Math.min(
      ...valid.map((point) => point.y),
    );

  let maxY =
    fixedY?.[1] ??
    Math.max(
      ...valid.map((point) => point.y),
    );

  if (minY === maxY) {
    const padding =
      Math.abs(minY) * 0.05 || 1;

    minY -= padding;
    maxY += padding;
  }

  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  const sx = (value: number) =>
    left +
    (
      (value - minX) /
      rangeX
    ) * plotWidth;

  const sy = (value: number) =>
    top +
    (
      1 -
      (value - minY) /
      rangeY
    ) * plotHeight;

  const polyline = valid.map(
    (point) =>
      `${sx(point.x)},${sy(point.y)}`,
  ).join(" ");

  const ticks = [
    0,
    0.25,
    0.5,
    0.75,
    1,
  ];

  const current =
    cursor === undefined
      ? null
      : valid.reduce(
          (nearest, point) =>
            Math.abs(point.x - cursor) <
            Math.abs(nearest.x - cursor)
              ? point
              : nearest,
        );

  return (
    <div className="gs-plot">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${yLabel} versus ${xLabel}`}
      >
        {ticks.map((fraction) => {
          const value =
            minY + fraction * rangeY;

          const y = sy(value);

          return (
            <g key={`y-${fraction}`}>
              <line
                x1={left}
                x2={width - right}
                y1={y}
                y2={y}
                stroke="rgba(200,220,245,.09)"
              />

              <text
                x={left - 12}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#a2afbf"
              >
                {formatNumber(value, 4)}
              </text>
            </g>
          );
        })}

        {ticks.map((fraction) => {
          const value =
            minX +
            fraction * (maxX - minX);

          const x = sx(value);

          return (
            <g key={`x-${fraction}`}>
              <line
                x1={x}
                x2={x}
                y1={top}
                y2={height - bottom}
                stroke="rgba(200,220,245,.055)"
              />

              <text
                x={x}
                y={height - bottom + 22}
                textAnchor="middle"
                fontSize="11"
                fill="#a2afbf"
              >
                {formatNumber(value, 4)}
              </text>
            </g>
          );
        })}

        {minY < 0 && maxY > 0 && (
          <line
            x1={left}
            x2={width - right}
            y1={sy(0)}
            y2={sy(0)}
            stroke="#9eacbf"
            opacity=".25"
            strokeDasharray="4 5"
          />
        )}

        <polyline
          points={polyline}
          fill="none"
          stroke="#b5cde8"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />

        {valid.length === 1 && (
          <circle
            cx={sx(valid[0].x)}
            cy={sy(valid[0].y)}
            r="3"
            fill="#e0edff"
          />
        )}

        {current && (
          <g>
            <line
              x1={sx(current.x)}
              x2={sx(current.x)}
              y1={top}
              y2={height - bottom}
              stroke="#d6e5f7"
              opacity=".45"
              strokeDasharray="3 5"
            />

            <circle
              cx={sx(current.x)}
              cy={sy(current.y)}
              r="4"
              fill="#e5efff"
            />
          </g>
        )}

        <text
          x={left}
          y="13"
          fill="#a2afbf"
          fontSize="11"
        >
          {yLabel}
        </text>

        <text
          x={width - right}
          y={height - 9}
          textAnchor="end"
          fill="#a2afbf"
          fontSize="11"
        >
          {xLabel}
        </text>
      </svg>
    </div>
  );
}

/* ==========================================================
   FIELD VIEWPORT
========================================================== */

function FieldViewport({
  result,
  sample,
}: {
  result: SimulationResult;
  sample: SimulationSample;
}) {
  const bounds = useMemo(() => {
    let minimum = Infinity;
    let maximum = -Infinity;

    for (const item of result.samples) {
      for (
        const point
        of item.field?.points || []
      ) {
        minimum = Math.min(
          minimum,
          point.value,
        );

        maximum = Math.max(
          maximum,
          point.value,
        );
      }
    }

    return (
      Number.isFinite(minimum) &&
      Number.isFinite(maximum)
    )
      ? [minimum, maximum] as [
          number,
          number,
        ]
      : undefined;
  }, [result]);

  if (!sample.field) {
    return null;
  }

  const field = sample.field;

  return (
    <div className="gs-viewport">
      <ScientificPlot
        points={
          field.points.map(
            (point) => ({
              x: point.position[0],
              y: point.value,
            }),
          )
        }
        xLabel="Position x (m)"
        yLabel={
          `${field.quantity} (${field.unit})`
        }
        fixedY={bounds}
      />

      <div className="gs-viewport-caption">
        <span>Computed scalar field</span>

        <span>
          {field.points.length} spatial samples
        </span>

        <span>Fixed field scale</span>
      </div>
    </div>
  );
}

/* ==========================================================
   MAIN COMPONENT

   Collection revisions remount the
   scientific workspace to prevent
   stale experimental selections.
========================================================== */

export default function GenesisSimulation(
  props: GenesisSimulationProps,
) {
  return (
    <SimulationWorkspace
      key={
        `${props.collection.fingerprint}:${
          props.initialExperimentId || ""
        }`
      }
      {...props}
    />
  );
}

/* ==========================================================
   SIMULATION WORKSPACE
========================================================== */

function SimulationWorkspace({
  collection,
  initialExperimentId,
}: GenesisSimulationProps) {
  const initial =
    collection.experiments.find(
      (experiment) =>
        experiment.id === initialExperimentId,
    ) ||
    collection.experiments[0];

  const [selectedId, setSelectedId] =
    useState(initial?.id || "");

  const [search, setSearch] =
    useState("");

  const [modelFilter, setModelFilter] =
    useState<SimulationModel | "all">("all");

  const [galleryLimit, setGalleryLimit] =
    useState(6);

  const [parameterDraft, setParameterDraft] =
    useState(
      () => createParameterDraft(initial),
    );

  const [settingsDraft, setSettingsDraft] =
    useState(
      () => createSettingsDraft(initial),
    );

  const [
    convergenceEnabled,
    setConvergenceEnabled,
  ] = useState(false);

  const [execution, setExecution] =
    useState<ExecutedExperiment | null>(null);

  const [running, setRunning] =
    useState(false);

  const [exporting, setExporting] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [playing, setPlaying] =
    useState(false);

  const [playbackSpeed, setPlaybackSpeed] =
    useState(1);

  const [sampleIndex, setSampleIndex] =
    useState(0);

  const [projection, setProjection] =
    useState<Projection>("xy");

  const [zoom, setZoom] =
    useState(1);

  const [
    showTrajectories,
    setShowTrajectories,
  ] = useState(true);

  const [
    selectedQuantity,
    setSelectedQuantity,
  ] = useState("");

  const [exportStatus, setExportStatus] =
    useState("");

  const requestRevision = useRef(0);
  const playbackTime = useRef(0);
  const mounted = useRef(true);

  const operationLock =
    useRef(false);

  const busy = running || exporting;

  const selected =
    collection.experiments.find(
      (experiment) =>
        experiment.id === selectedId,
    );

  const result =
    execution?.result || null;

  const samples =
    result?.samples;

  const sample =
    samples?.[sampleIndex];

  const quantities = useMemo(
    () =>
      Object.keys(
        result?.quantities || {},
      ).filter(
        (quantity) =>
          result?.samples.some(
            (item) =>
              Number.isFinite(
                item.values[quantity],
              ),
          ),
      ),
    [result],
  );

  const activeQuantity =
    quantities.includes(selectedQuantity)
      ? selectedQuantity
      : quantities[0] || "";

  const timeSeries = useMemo(
    () =>
      (result?.samples || [])
        .filter(
          (item) =>
            Number.isFinite(
              item.values[activeQuantity],
            ),
        )
        .map(
          (item) => ({
            x: item.time,
            y: item.values[activeQuantity],
          }),
        ),
    [result, activeQuantity],
  );

  const filtered = useMemo(() => {
    const terms = search
      .slice(0, 500)
      .normalize("NFKC")
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 10);

    return collection.experiments.filter(
      (experiment) => {
        if (
          modelFilter !== "all" &&
          experiment.model !== modelFilter
        ) {
          return false;
        }

        const content = [
          experiment.title,
          experiment.model,
          experiment.method,
          ...experiment.equations,
          ...experiment.sources.map(
            (source) => source.title,
          ),
          ...experiment.parameters.map(
            (parameter) => parameter.name,
          ),
        ]
          .join(" ")
          .normalize("NFKC")
          .toLowerCase();

        return terms.every(
          (term) => content.includes(term),
        );
      },
    );
  }, [collection, search, modelFilter]);

  /* ========================================================
     LIFECYCLE
  ======================================================== */

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      requestRevision.current++;
    };
  }, []);

  /* ========================================================
     PHYSICAL TIME PLAYBACK

     1× traverses recorded physical
     duration in approximately 20 seconds.
  ======================================================== */

  useEffect(() => {
    if (
      !playing ||
      !samples ||
      samples.length < 2
    ) {
      return;
    }

    const recordedSamples = samples;

    const firstTime =
      recordedSamples[0].time;

    const lastTime =
      recordedSamples[
        recordedSamples.length - 1
      ].time;

    const duration =
      lastTime - firstTime;

    if (duration <= 0) {
      setPlaying(false);
      return;
    }

    let frame = 0;
    let previous = 0;

    function tick(timestamp: number) {
      if (previous === 0) {
        previous = timestamp;
      }

      const elapsed = Math.min(
        (timestamp - previous) / 1000,
        0.1,
      );

      previous = timestamp;

      playbackTime.current = Math.min(
        lastTime,
        playbackTime.current +
          elapsed *
          duration / 20 *
          playbackSpeed,
      );

      setSampleIndex(
        nearestSampleIndex(
          recordedSamples,
          playbackTime.current,
        ),
      );

      if (
        playbackTime.current >= lastTime
      ) {
        setPlaying(false);
        return;
      }

      frame =
        requestAnimationFrame(tick);
    }

    frame =
      requestAnimationFrame(tick);

    return () =>
      cancelAnimationFrame(frame);
  }, [playing, samples, playbackSpeed]);

  /* ========================================================
     EXPERIMENT SELECTION
  ======================================================== */

  function selectExperiment(
    experiment: SimulationExperiment,
  ): void {
    if (operationLock.current) {
      return;
    }

    requestRevision.current++;

    setSelectedId(experiment.id);

    setParameterDraft(
      createParameterDraft(experiment),
    );

    setSettingsDraft(
      createSettingsDraft(experiment),
    );

    setConvergenceEnabled(false);
    setExecution(null);
    setRunning(false);
    setExporting(false);
    setPlaying(false);
    setSampleIndex(0);
    setSelectedQuantity("");
    setExportStatus("");
    setError(null);
    setZoom(1);

    playbackTime.current = 0;
  }

  function resetConfiguration(): void {
    if (
      !selected ||
      operationLock.current
    ) {
      return;
    }

    setParameterDraft(
      createParameterDraft(selected),
    );

    setSettingsDraft(
      createSettingsDraft(selected),
    );

    setError(null);
    setExportStatus("");
  }

  /* ========================================================
     SCIENTIFIC COMPUTATION

     Formal Stage 07.4-A contract.

     Preserve exact execution inputs.
     Never trust client-generated results.
  ======================================================== */

  async function execute(): Promise<void> {
    if (
      !selected ||
      operationLock.current
    ) {
      return;
    }

    operationLock.current = true;

    setRunning(true);
    setPlaying(false);
    setError(null);
    setExportStatus("");

    const revision =
      ++requestRevision.current;

    try {
      const parameters =
        Object.fromEntries(
          selected.parameters.map(
            (parameter) => [
              parameter.symbol,
              parseNumber(
                parameterDraft[
                  parameter.symbol
                ] ?? "",
                parameter.name,
              ),
            ],
          ),
        );

      const settings: SimulationSettings = {
        duration:
          parseNumber(
            settingsDraft.duration,
            "Duration",
          ),

        timeStep:
          parseNumber(
            settingsDraft.timeStep,
            "Time step",
          ),

        maximumSamples:
          parseNumber(
            settingsDraft.maximumSamples,
            "Maximum samples",
          ),

        tolerance:
          parseNumber(
            settingsDraft.tolerance,
            "Tolerance",
          ),
      };

      if (
        settings.duration <= 0 ||
        settings.timeStep <= 0 ||
        settings.tolerance <= 0 ||
        settings.maximumSamples < 2 ||
        !Number.isInteger(
          settings.maximumSamples,
        )
      ) {
        throw new Error(
          "Duration, time step and tolerance must be positive. Maximum samples must be an integer of at least two.",
        );
      }

      const request:
        GenesisSimulationExecutionRequest = {
          spatialObjectId:
            selected.spatialObjectId,

          spatialFingerprint:
            selected.spatialFingerprint,

          model:
            selected.model,

          parameters,

          settings,

          ...(
            selected.model ===
              "mass-spring-network" &&
            selected.network
              ? {
                  network:
                    selected.network,
                }
              : {}
          ),

          analyzeConvergence:
            convergenceEnabled &&
            selected.method !== "analytical",
        };

      const response =
        await runGenesisSimulationAction(
          request,
        );

      if (
        !mounted.current ||
        revision !== requestRevision.current
      ) {
        return;
      }

      if (response.success === false) {
        throw new Error(
          `${response.error.code}: ${response.error.message}`,
        );
      }

      const data = response.data;

      if (!data.integrity.valid) {
        throw new Error(
          data.integrity.errors.join("; ") ||
          "Numerical integrity verification failed.",
        );
      }

      if (
        data.experiment.spatialObjectId !==
          request.spatialObjectId ||

        data.experiment.spatialFingerprint !==
          request.spatialFingerprint ||

        data.experiment.model !==
          request.model ||

        data.result.experimentId !==
          data.experiment.id ||

        data.result.experimentFingerprint !==
          data.experiment.fingerprint ||

        data.result.spatialObjectId !==
          request.spatialObjectId ||

        data.result.spatialFingerprint !==
          request.spatialFingerprint ||

        data.result.model !==
          request.model
      ) {
        throw new Error(
          "The returned scientific state does not match the requested experiment.",
        );
      }

      setExecution({
        request,
        experiment: data.experiment,
        result: data.result,
        convergence: data.convergence,
        convergenceError: data.convergenceError,
      });

      setSampleIndex(0);

      playbackTime.current =
        data.result.samples[0]?.time ?? 0;

      setSelectedQuantity("");

    } catch (cause) {
      if (
        mounted.current &&
        revision === requestRevision.current
      ) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Scientific computation failed.",
        );
      }
    } finally {
      operationLock.current = false;

      if (
        mounted.current &&
        revision === requestRevision.current
      ) {
        setRunning(false);
      }
    }
  }

  /* ========================================================
     PLAYBACK CONTROL
  ======================================================== */

  function seek(index: number): void {
    if (!samples?.length) {
      return;
    }

    const next = Math.max(
      0,
      Math.min(
        samples.length - 1,
        index,
      ),
    );

    setPlaying(false);
    setSampleIndex(next);

    playbackTime.current =
      samples[next].time;
  }

  function togglePlayback(): void {
    if (
      !samples ||
      samples.length < 2
    ) {
      return;
    }

    if (playing) {
      setPlaying(false);
      return;
    }

    if (
      sampleIndex >= samples.length - 1
    ) {
      setSampleIndex(0);

      playbackTime.current =
        samples[0].time;
    } else {
      playbackTime.current =
        samples[sampleIndex].time;
    }

    setPlaying(true);
  }

  /* ========================================================
     PORTABLE SCIENTIFIC STATE

     Reconstruct the exact executed
     request on the authorized server.

     Export is independent of the
     currently edited configuration.
  ======================================================== */

  async function preserveExperiment(
    destination: "clipboard" | "download",
  ): Promise<void> {
    if (
      !execution ||
      operationLock.current ||
      execution.result.status === "rejected"
    ) {
      return;
    }

    const preserved = execution;

    const revision =
      requestRevision.current;

    operationLock.current = true;

    setExporting(true);

    setExportStatus(
      "Reconstructing and verifying the scientific state...",
    );

    try {
      const response =
        await exportGenesisSimulationAction(
          preserved.request,
          preserved.experiment.fingerprint,
          preserved.result.fingerprint,
        );

      if (
        !mounted.current ||
        revision !== requestRevision.current
      ) {
        return;
      }

      if (response.success === false) {
        throw new Error(
          `${response.error.code}: ${response.error.message}`,
        );
      }

      const {
        filename,
        serialized,
        snapshot,
      } = response.data;

      if (
        snapshot.experiment.fingerprint !==
          preserved.experiment.fingerprint ||

        snapshot.result.fingerprint !==
          preserved.result.fingerprint
      ) {
        throw new Error(
          "The portable snapshot differs from the executed scientific state.",
        );
      }

      if (destination === "clipboard") {
        try {
          await navigator.clipboard.writeText(
            serialized,
          );
        } catch {
          throw new Error(
            "Clipboard access is unavailable. Use JSON export instead.",
          );
        }

        if (
          mounted.current &&
          revision === requestRevision.current
        ) {
          setExportStatus(
            "Verified portable experiment copied.",
          );
        }
      } else {
        downloadText(
          filename,
          serialized,
        );

        setExportStatus(
          "Verified portable experiment prepared for download.",
        );
      }
    } catch (cause) {
      if (
        mounted.current &&
        revision === requestRevision.current
      ) {
        setExportStatus(
          cause instanceof Error
            ? cause.message
            : "Portable experiment export failed.",
        );
      }
    } finally {
      operationLock.current = false;

      if (mounted.current) {
        setExporting(false);
      }
    }
  }

  /* ========================================================
     CONFIGURATION STATE
  ======================================================== */

  const configurationChanged = Boolean(
    execution &&
    (
      execution.experiment.parameters.some(
        (parameter) =>
          !parameterDraft[
            parameter.symbol
          ]?.trim() ||

          Number(
            parameterDraft[
              parameter.symbol
            ],
          ) !== parameter.value,
      ) ||

      (
        Object.keys(settingsDraft) as
          (keyof SettingsDraft)[]
      ).some(
        (key) =>
          !settingsDraft[key].trim() ||

          Number(settingsDraft[key]) !==
            execution.experiment.settings[key],
      ) ||

      Boolean(
        execution.request.analyzeConvergence,
      ) !== Boolean(
        convergenceEnabled &&
        selected?.method !== "analytical",
      )
    ),
  );

  const foundation =
    execution?.experiment || selected;

  const canExport = Boolean(
    execution &&
    execution.result.status !== "rejected" &&
    !busy,
  );

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <div className="gs-root">

      {/* INTRODUCTION */}

      <header className="gs-intro">
        <span className="gs-eyebrow">
          GENESIS / 04
        </span>

        <h2>
          Scientific Simulation.
        </h2>

        <p>
          Explore the evolution of scientific
          structures through explicit physical
          models, reproducible computation,
          and observable numerical states.
        </p>

        <div className="gs-intro-meta">
          <span>
            Signal-linked experiments
          </span>

          <span>
            Engine {collection.engineVersion}
          </span>

          <span>
            Authorized on-demand computation
          </span>
        </div>
      </header>

      {/* COLLECTION METRICS */}

      <div className="gs-metrics">
        <Metric
          label="Spatial structures"
          value={
            collection.statistics.spatialObjects
          }
        />

        <Metric
          label="Experiment candidates"
          value={
            collection.statistics.simulationCandidates
          }
        />

        <Metric
          label="Available experiments"
          value={
            collection.statistics.experiments
          }
        />

        <Metric
          label="Supported models"
          value={
            collection.statistics.supportedModels
          }
        />
      </div>

      {collection.error && (
        <div
          className="gs-notice gs-warning"
          role="alert"
        >
          {collection.error}
        </div>
      )}

      {/* EXPERIMENT LIBRARY */}

      <GlassPanel>
        <SectionHeading
          eyebrow="01 / EXPERIMENT LIBRARY"
          title="Choose a scientific system."
          description="Select a reference experiment generated from the current Signal-linked spatial structures."
        />

        <div className="gs-search">
          <input
            type="search"
            aria-label="Search experiments"
            placeholder="Search experiments, equations, or sources..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setGalleryLimit(6);
            }}
          />

          <select
            aria-label="Filter scientific models"
            value={modelFilter}
            onChange={(event) => {
              setModelFilter(
                event.target.value as
                  SimulationModel | "all",
              );

              setGalleryLimit(6);
            }}
          >
            <option value="all">
              All physical models
            </option>

            {MODEL_OPTIONS.map((model) => (
              <option
                key={model}
                value={model}
              >
                {MODEL_LABELS[model]}
              </option>
            ))}
          </select>
        </div>

        <div className="gs-gallery">
          {filtered
            .slice(0, galleryLimit)
            .map((experiment) => (
              <button
                key={experiment.id}
                type="button"
                className={
                  `gs-experiment ${
                    selectedId === experiment.id
                      ? "gs-selected"
                      : ""
                  }`
                }
                aria-pressed={
                  selectedId === experiment.id
                }
                disabled={busy}
                onClick={() =>
                  selectExperiment(experiment)
                }
              >
                <span className="gs-eyebrow">
                  {MODEL_LABELS[experiment.model]}
                </span>

                <strong>
                  {experiment.title}
                </strong>

                <span className="gs-source-title">
                  {
                    experiment.sources[0]?.title ||
                    "Reference structure"
                  }
                </span>

                <span className="gs-experiment-footer">
                  {humanize(experiment.method)}

                  <span>
                    {experiment.parameters.length}
                    {" parameters"}
                  </span>
                </span>
              </button>
            ))}
        </div>

        {filtered.length === 0 && (
          <EmptyState
            title="No matching experiments"
            description="Change the search or inspect the unresolved model availability."
          />
        )}

        <div className="gs-gallery-footer">
          <span>
            {Math.min(galleryLimit, filtered.length)}
            {" of "}
            {filtered.length} experiments
          </span>

          {galleryLimit < filtered.length && (
            <button
              type="button"
              className="gs-button"
              onClick={() =>
                setGalleryLimit(
                  (value) => value + 6,
                )
              }
            >
              Explore more
            </button>
          )}
        </div>

        <details className="gs-details">
          <summary>
            Unresolved model availability
          </summary>

          <div className="gs-list">
            {collection.availability
              .filter(
                (item) =>
                  !item.executableReferenceExperiment,
              )
              .map((item) => (
                <div
                  className="gs-list-item"
                  key={item.spatialObjectId}
                >
                  <strong>
                    {item.spatialObjectId}
                  </strong>

                  {item.blockers.map(
                    (blocker, index) => (
                      <p key={index}>
                        {blocker}
                      </p>
                    ),
                  )}
                </div>
              ))}

            {collection.availability.every(
              (item) =>
                item.executableReferenceExperiment,
            ) && (
              <p>
                No unresolved availability entries.
              </p>
            )}
          </div>
        </details>

        {collection.warnings.length > 0 && (
          <details className="gs-details">
            <summary>
              Collection diagnostics
              {" "}
              ({collection.warnings.length})
            </summary>

            {collection.warnings.map(
              (warning, index) => (
                <p key={index}>
                  {warning}
                </p>
              ),
            )}
          </details>
        )}
      </GlassPanel>

      {selected && (
        <>
          {/* ACTIVE SCIENTIFIC SYSTEM */}

          <div className="gs-experiment-heading">
            <span className="gs-eyebrow">
              ACTIVE SCIENTIFIC SYSTEM
            </span>

            <h3>{selected.title}</h3>

            <p>
              {humanize(selected.method)}
              {" · "}
              Reference experiment
            </p>
          </div>

          {/* MAIN WORKSPACE */}

          <div className="gs-workspace">

            {/* OBSERVATION */}

            <GlassPanel className="gs-visual-panel">
              <SectionHeading
                eyebrow="02 / OBSERVATION"
                title="Physical state."
                description="Observe the computed evolution of the selected physical model."
              />

              {result && sample && execution ? (
                <>
                  {sample.positions.length > 0 ? (
                    <>
                      <div className="gs-view-controls">
                        <select
                          aria-label="Spatial projection"
                          value={projection}
                          onChange={(event) =>
                            setProjection(
                              event.target.value as Projection,
                            )
                          }
                        >
                          <option value="xy">
                            XY plane
                          </option>

                          <option value="xz">
                            XZ plane
                          </option>

                          <option value="yz">
                            YZ plane
                          </option>

                          <option value="isometric">
                            Isometric
                          </option>
                        </select>

                        <label className="gs-inline-control">
                          <input
                            type="checkbox"
                            checked={showTrajectories}
                            onChange={(event) =>
                              setShowTrajectories(
                                event.target.checked,
                              )
                            }
                          />

                          Trajectories
                        </label>

                        <label className="gs-zoom">
                          Zoom

                          <input
                            type="range"
                            min="0.5"
                            max="3"
                            step="0.1"
                            value={zoom}
                            onChange={(event) =>
                              setZoom(
                                Number(event.target.value),
                              )
                            }
                          />
                        </label>
                      </div>

                      <SpatialViewport
                        result={result}
                        experiment={execution.experiment}
                        sampleIndex={sampleIndex}
                        projection={projection}
                        zoom={zoom}
                        showTrajectories={showTrajectories}
                      />
                    </>
                  ) : sample.field ? (
                    <FieldViewport
                      result={result}
                      sample={sample}
                    />
                  ) : (
                    <div className="gs-viewport">
                      <ScientificPlot
                        points={timeSeries}
                        xLabel="Physical time (s)"
                        yLabel={
                          `${humanize(activeQuantity)} (${
                            result.quantities[
                              activeQuantity
                            ] || "1"
                          })`
                        }
                        cursor={sample.time}
                      />

                      <div className="gs-viewport-caption">
                        <span>
                          Scalar state representation
                        </span>

                        <span>
                          No physical geometry defined
                        </span>
                      </div>
                    </div>
                  )}

                  {/* TEMPORAL CONTROLS */}

                  <div className="gs-playback">
                    <div className="gs-playback-time">
                      <div>
                        <span className="gs-eyebrow">
                          PHYSICAL TIME
                        </span>

                        <strong>
                          {formatNumber(sample.time)} s
                        </strong>
                      </div>

                      <span>
                        {
                          formatNumber(
                            result.summary.simulatedDuration,
                          )
                        } s total
                      </span>
                    </div>

                    <input
                      className="gs-timeline"
                      type="range"
                      aria-label="Physical time sample"
                      min="0"
                      max={
                        Math.max(
                          0,
                          result.samples.length - 1,
                        )
                      }
                      step="1"
                      value={sampleIndex}
                      onChange={(event) =>
                        seek(
                          Number(event.target.value),
                        )
                      }
                    />

                    <div className="gs-playback-controls">
                      <button
                        type="button"
                        className="gs-button"
                        aria-label="First sample"
                        onClick={() => seek(0)}
                      >
                        |‹
                      </button>

                      <button
                        type="button"
                        className="gs-button"
                        aria-label="Previous sample"
                        onClick={() =>
                          seek(sampleIndex - 1)
                        }
                      >
                        ‹
                      </button>

                      <button
                        type="button"
                        className="gs-button gs-primary"
                        disabled={
                          running ||
                          result.samples.length < 2
                        }
                        onClick={togglePlayback}
                      >
                        {playing ? "Pause" : "Play"}
                      </button>

                      <button
                        type="button"
                        className="gs-button"
                        aria-label="Next sample"
                        onClick={() =>
                          seek(sampleIndex + 1)
                        }
                      >
                        ›
                      </button>

                      <button
                        type="button"
                        className="gs-button"
                        aria-label="Last sample"
                        onClick={() =>
                          seek(
                            result.samples.length - 1,
                          )
                        }
                      >
                        ›|
                      </button>

                      <select
                        aria-label="Playback speed"
                        value={playbackSpeed}
                        onChange={(event) =>
                          setPlaybackSpeed(
                            Number(event.target.value),
                          )
                        }
                      >
                        {[0.25, 0.5, 1, 2, 4].map(
                          (speed) => (
                            <option
                              key={speed}
                              value={speed}
                            >
                              {speed}×
                            </option>
                          ),
                        )}
                      </select>
                    </div>

                    <p className="gs-muted">
                      Sample {sampleIndex + 1}
                      {" / "}
                      {result.samples.length}.
                      Playback is time-compressed;
                      1× traverses the recorded
                      experiment in approximately
                      20 seconds.
                    </p>
                  </div>
                </>
              ) : (
                <EmptyState
                  title={
                    running
                      ? "Computing physical states"
                      : result?.status === "rejected"
                        ? "Experiment rejected"
                        : "Awaiting computation"
                  }
                  description={
                    running
                      ? "The scientific engine is evaluating the configured model."
                      : result?.status === "rejected"
                        ? "No accepted physical samples are available. Inspect the numerical diagnostics."
                        : "Configure the physical parameters and run the experiment to observe its actual numerical evolution."
                  }
                />
              )}

              {running && result && (
                <div className="gs-notice">
                  A new experiment is being computed.
                  The visible result belongs to the
                  previous execution.
                </div>
              )}

              {configurationChanged && (
                <div className="gs-notice">
                  Configuration has changed.
                  The displayed result belongs to
                  the previously executed experiment.
                </div>
              )}

              {sample && (
                <details className="gs-details">
                  <summary>
                    Current physical state
                  </summary>

                  <div className="gs-metrics gs-state-metrics">
                    {Object.entries(sample.values).map(
                      ([quantity, value]) => (
                        <Metric
                          key={quantity}
                          label={humanize(quantity)}
                          value={formatNumber(value)}
                          detail={
                            result?.quantities[
                              quantity
                            ] || "1"
                          }
                        />
                      ),
                    )}
                  </div>

                  {sample.positions.map((particle) => (
                    <div
                      className="gs-list-item"
                      key={particle.id}
                    >
                      <strong>
                        {particle.id}
                      </strong>

                      <p>
                        Position:
                        {" "}
                        {
                          particle.position
                            .map(
                              (value) =>
                                formatNumber(value),
                            )
                            .join(", ")
                        } m
                      </p>

                      <p>
                        Velocity:
                        {" "}
                        {
                          particle.velocity
                            .map(
                              (value) =>
                                formatNumber(value),
                            )
                            .join(", ")
                        } m/s
                      </p>
                    </div>
                  ))}
                </details>
              )}
            </GlassPanel>

            {/* PHYSICAL CONFIGURATION */}

            <GlassPanel className="gs-configuration">
              <SectionHeading
                eyebrow="03 / CONFIGURATION"
                title="Physical parameters."
                description="Modify the explicit reference assumptions before computation."
              />

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void execute();
                }}
              >
                <fieldset disabled={busy}>
                  <div className="gs-parameters">
                    {selected.parameters.map(
                      (parameter) => (
                        <label
                          key={parameter.id}
                          className="gs-parameter"
                        >
                          <span>
                            {parameter.name}
                          </span>

                          <div className="gs-parameter-input">
                            <small>
                              {parameter.symbol}
                            </small>

                            <input
                              type="number"
                              step="any"
                              required
                              value={
                                parameterDraft[
                                  parameter.symbol
                                ] ?? ""
                              }
                              onChange={(event) =>
                                setParameterDraft(
                                  (previous) => ({
                                    ...previous,
                                    [parameter.symbol]:
                                      event.target.value,
                                  }),
                                )
                              }
                            />

                            <small>
                              {parameter.unit}
                            </small>
                          </div>

                          <small className="gs-muted">
                            Reference:
                            {" "}
                            {formatNumber(parameter.value)}
                            {" "}
                            {parameter.unit}
                          </small>
                        </label>
                      ),
                    )}
                  </div>

                  {selected.network && (
                    <details className="gs-details">
                      <summary>
                        Explicit physical network
                      </summary>

                      <p className="gs-muted">
                        The reference network is
                        independent of normalized
                        spatial geometry.
                        Network topology is read-only
                        in this interface.
                      </p>

                      {selected.network.particles.map(
                        (particle) => (
                          <div
                            key={particle.id}
                            className="gs-list-item"
                          >
                            <strong>
                              {particle.id}
                            </strong>

                            <p>
                              Mass: {particle.mass} kg
                            </p>

                            <p>
                              Initial position:
                              {" "}
                              {
                                particle.position.join(", ")
                              } m
                            </p>

                            <p>
                              Initial velocity:
                              {" "}
                              {
                                particle.velocity.join(", ")
                              } m/s
                            </p>

                            <p>
                              {
                                particle.fixed
                                  ? "Fixed support"
                                  : "Movable particle"
                              }
                            </p>
                          </div>
                        ),
                      )}

                      {selected.network.springs.map(
                        (spring) => (
                          <div
                            key={spring.id}
                            className="gs-list-item"
                          >
                            <strong>
                              {spring.sourceId}
                              {" → "}
                              {spring.targetId}
                            </strong>

                            <p>
                              k = {spring.stiffness} N/m
                            </p>

                            <p>
                              l₀ = {spring.restLength} m
                            </p>

                            <p>
                              c = {spring.damping} N·s/m
                            </p>
                          </div>
                        ),
                      )}
                    </details>
                  )}

                  <div className="gs-settings">
                    <span className="gs-eyebrow">
                      COMPUTATIONAL SETTINGS
                    </span>

                    {SETTINGS_FIELDS.map(
                      ([key, label, unit]) => (
                        <label
                          className="gs-parameter"
                          key={key}
                        >
                          <span>{label}</span>

                          <div className="gs-parameter-input">
                            <input
                              type="number"
                              required
                              step={
                                key === "maximumSamples"
                                  ? "1"
                                  : "any"
                              }
                              value={settingsDraft[key]}
                              onChange={(event) =>
                                setSettingsDraft(
                                  (previous) => ({
                                    ...previous,
                                    [key]: event.target.value,
                                  }),
                                )
                              }
                            />

                            <small>{unit}</small>
                          </div>
                        </label>
                      ),
                    )}
                  </div>

                  {selected.method !== "analytical" ? (
                    <label className="gs-inline-control gs-convergence-toggle">
                      <input
                        type="checkbox"
                        checked={convergenceEnabled}
                        onChange={(event) =>
                          setConvergenceEnabled(
                            event.target.checked,
                          )
                        }
                      />

                      Include time-step convergence study
                    </label>
                  ) : (
                    <p className="gs-muted">
                      Time steps define an observation
                      grid for this analytical model.
                    </p>
                  )}

                  <div className="gs-actions">
                    <button
                      type="submit"
                      className="gs-button gs-primary"
                      disabled={busy}
                    >
                      {
                        running
                          ? "Computing..."
                          : "Run experiment"
                      }
                    </button>

                    <button
                      type="button"
                      className="gs-button"
                      disabled={busy}
                      onClick={resetConfiguration}
                    >
                      Reset parameters
                    </button>
                  </div>
                </fieldset>
              </form>

              <p
                className="gs-muted"
                aria-live="polite"
              >
                {
                  running
                    ? "Scientific computation in progress."
                    : exporting
                      ? "Verifying portable scientific state."
                      : "Reference assumptions remain unvalidated."
                }
              </p>

              {error && (
                <div
                  className="gs-notice gs-warning"
                  role="alert"
                >
                  {error}

                  {execution && (
                    <p>
                      The previous execution remains
                      available for inspection.
                    </p>
                  )}
                </div>
              )}
            </GlassPanel>
          </div>

          {result && execution && (
            <>
              {/* OBSERVABLE QUANTITIES */}

              <GlassPanel>
                <SectionHeading
                  eyebrow="04 / OBSERVABLE QUANTITIES"
                  title="Measure the evolution."
                  description="Inspect numerical quantities directly from the recorded simulation states."
                />

                <div className="gs-metrics">
                  <Metric
                    label="Execution status"
                    value={humanize(result.status)}
                  />

                  <Metric
                    label="Simulated duration"
                    value={
                      formatNumber(
                        result.summary.simulatedDuration,
                      )
                    }
                    detail="s"
                  />

                  <Metric
                    label="Actual time step"
                    value={
                      formatNumber(
                        result.summary.actualTimeStep,
                      )
                    }
                    detail="s"
                  />

                  <Metric
                    label="Recorded samples"
                    value={result.summary.sampleCount}
                  />
                </div>

                {quantities.length > 0 && (
                  <>
                    <div className="gs-quantity-toolbar">
                      <select
                        aria-label="Observable physical quantity"
                        value={activeQuantity}
                        onChange={(event) =>
                          setSelectedQuantity(
                            event.target.value,
                          )
                        }
                      >
                        {quantities.map((quantity) => (
                          <option
                            key={quantity}
                            value={quantity}
                          >
                            {humanize(quantity)}
                            {" · "}
                            {result.quantities[quantity]}
                          </option>
                        ))}
                      </select>

                      <Metric
                        label="Current value"
                        value={
                          formatNumber(
                            sample?.values[activeQuantity],
                          )
                        }
                        detail={
                          result.quantities[activeQuantity]
                        }
                      />
                    </div>

                    <ScientificPlot
                      points={timeSeries}
                      xLabel="Physical time (s)"
                      yLabel={
                        `${humanize(activeQuantity)} (${
                          result.quantities[
                            activeQuantity
                          ] || "1"
                        })`
                      }
                      cursor={sample?.time}
                    />
                  </>
                )}

                <details className="gs-details">
                  <summary>
                    Executed physical configuration
                  </summary>

                  <div className="gs-metrics">
                    {execution.experiment.parameters.map(
                      (parameter) => (
                        <Metric
                          key={parameter.id}
                          label={parameter.name}
                          value={
                            formatNumber(parameter.value)
                          }
                          detail={parameter.unit}
                        />
                      ),
                    )}
                  </div>

                  <div className="gs-metrics gs-executed-settings">
                    {SETTINGS_FIELDS.map(
                      ([key, label, unit]) => (
                        <Metric
                          key={key}
                          label={label}
                          value={
                            formatNumber(
                              execution.experiment.settings[key],
                            )
                          }
                          detail={unit}
                        />
                      ),
                    )}
                  </div>
                </details>
              </GlassPanel>

              {/* NUMERICAL INTEGRITY */}

              <GlassPanel>
                <SectionHeading
                  eyebrow="05 / NUMERICAL INTEGRITY"
                  title="Evaluate conservation."
                  description="Assess the model-specific conservation identities and their numerical residuals."
                />

                {result.conservation.length > 0 ? (
                  <div className="gs-conservation">
                    {result.conservation.map(
                      (item, index) => (
                        <article
                          className="gs-conservation-item"
                          key={`${item.quantity}-${index}`}
                        >
                          <div className="gs-conservation-heading">
                            <h4>{item.quantity}</h4>

                            <span
                              className={
                                item.withinTolerance === false
                                  ? "gs-warning-text"
                                  : "gs-muted"
                              }
                            >
                              {
                                item.withinTolerance === true
                                  ? "Within tolerance"
                                  : item.withinTolerance === false
                                    ? "Tolerance exceeded"
                                    : "Relative scale undefined"
                              }
                            </span>
                          </div>

                          <div className="gs-metrics">
                            <Metric
                              label="Initial value"
                              value={
                                formatNumber(item.initialValue)
                              }
                              detail={item.unit}
                            />

                            <Metric
                              label="Final value"
                              value={
                                formatNumber(item.finalValue)
                              }
                              detail={item.unit}
                            />

                            <Metric
                              label="Maximum absolute residual"
                              value={
                                formatNumber(
                                  item.maximumAbsoluteResidual,
                                )
                              }
                              detail={item.unit}
                            />

                            <Metric
                              label="Relative residual"
                              value={
                                formatNumber(item.relativeResidual)
                              }
                            />
                          </div>

                          {item.relativeResidual !== null &&
                            item.tolerance > 0 && (
                              <>
                                <div
                                  className="gs-residual-track"
                                  role="img"
                                  aria-label={
                                    `Residual ${
                                      formatNumber(
                                        item.relativeResidual,
                                      )
                                    }, tolerance ${
                                      formatNumber(
                                        item.tolerance,
                                      )
                                    }`
                                  }
                                >
                                  <span
                                    style={{
                                      width: `${
                                        Math.max(
                                          0,
                                          Math.min(
                                            100,
                                            item.relativeResidual /
                                              item.tolerance *
                                              100,
                                          ),
                                        )
                                      }%`,

                                      background:
                                        item.withinTolerance === false
                                          ? "#bba18c"
                                          : "#a3b8cc",
                                    }}
                                  />
                                </div>

                                <p className="gs-muted">
                                  Configured tolerance:
                                  {" "}
                                  {formatNumber(item.tolerance)}
                                  {" · "}
                                  Bar represents residual
                                  relative to tolerance.
                                </p>
                              </>
                            )}
                        </article>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="gs-muted">
                    No conservation diagnostic is
                    defined for this result.
                    This is not a conservation pass.
                  </p>
                )}

                <div className="gs-notice">
                  Numerical conservation does not
                  establish experimental accuracy,
                  physical feasibility, or
                  engineering safety.
                </div>
              </GlassPanel>

              {/* CONVERGENCE */}

              {execution.convergence && (
                <GlassPanel>
                  <SectionHeading
                    eyebrow="06 / CONVERGENCE"
                    title="Compare numerical resolution."
                    description="Compare final scalar quantities using the baseline and refined time steps."
                  />

                  <div className="gs-metrics">
                    <Metric
                      label="Baseline step"
                      value={
                        formatNumber(
                          execution.convergence.baselineTimeStep,
                        )
                      }
                      detail="s"
                    />

                    <Metric
                      label="Refined step"
                      value={
                        formatNumber(
                          execution.convergence.refinedTimeStep,
                        )
                      }
                      detail="s"
                    />

                    <Metric
                      label="Comparable"
                      value={
                        execution.convergence.comparable
                          ? "Yes"
                          : "No"
                      }
                    />
                  </div>

                  <div className="gs-table-wrap">
                    <table className="gs-table">
                      <thead>
                        <tr>
                          <th>Quantity</th>
                          <th>Baseline</th>
                          <th>Refined</th>
                          <th>Relative difference</th>
                          <th>Assessment</th>
                        </tr>
                      </thead>

                      <tbody>
                        {execution.convergence.metrics.map(
                          (metric, index) => (
                            <tr
                              key={`${metric.quantity}-${index}`}
                            >
                              <td>
                                {humanize(metric.quantity)}

                                <small>
                                  {metric.unit}
                                </small>
                              </td>

                              <td>
                                {formatNumber(metric.baseline)}
                              </td>

                              <td>
                                {formatNumber(metric.refined)}
                              </td>

                              <td>
                                {
                                  formatNumber(
                                    metric.relativeDifference,
                                  )
                                }
                              </td>

                              <td>
                                {
                                  metric.withinTolerance === true
                                    ? "Within tolerance"
                                    : metric.withinTolerance === false
                                      ? "Exceeded"
                                      : "Undefined"
                                }
                              </td>
                            </tr>
                          ),
                        )}
                      </tbody>
                    </table>
                  </div>

                  {execution.convergence.diagnostics.map(
                    (item, index) => (
                      <p
                        key={index}
                        className="gs-muted"
                      >
                        {item.message}
                      </p>
                    ),
                  )}
                </GlassPanel>
              )}

              {execution.convergenceError && (
                <div className="gs-notice gs-warning">
                  Convergence study:
                  {" "}
                  {execution.convergenceError}
                </div>
              )}

              {/* DIAGNOSTICS */}

              <GlassPanel>
                <SectionHeading
                  eyebrow="07 / DIAGNOSTICS"
                  title="Inspect the computation."
                />

                {result.diagnostics.length > 0 ? (
                  <div className="gs-list">
                    {result.diagnostics.map(
                      (item, index) => (
                        <article
                          key={`${item.code}-${index}`}
                          className="gs-list-item"
                        >
                          <div className="gs-diagnostic-heading">
                            <strong>
                              {humanize(item.code)}
                            </strong>

                            <span
                              className={
                                item.level === "information"
                                  ? "gs-muted"
                                  : "gs-warning-text"
                              }
                            >
                              {item.level}
                            </span>
                          </div>

                          <p>{item.message}</p>
                        </article>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="gs-muted">
                    No additional computational
                    diagnostics were reported.
                  </p>
                )}

                <div className="gs-notice">
                  Numerical state integrity has
                  been checked by the execution
                  interface. Experimental and
                  engineering validation remain
                  separate requirements.
                </div>
              </GlassPanel>
            </>
          )}

          {/* SCIENTIFIC FOUNDATION */}

          {foundation && (
            <GlassPanel>
              <SectionHeading
                eyebrow="08 / SCIENTIFIC FOUNDATION"
                title="Understand the governing model."
                description="Inspect the equations, assumptions, source lineage, and limitations of the experiment."
              />

              <div className="gs-equations">
                {foundation.equations.map(
                  (equation, index) => (
                    <div
                      className="gs-equation"
                      key={index}
                    >
                      <span>
                        {
                          String(index + 1)
                            .padStart(2, "0")
                        }
                      </span>

                      <div>{equation}</div>
                    </div>
                  ),
                )}
              </div>

              <div className="gs-foundation-grid">
                <div>
                  <h4>Physical assumptions</h4>

                  <ul>
                    {foundation.assumptions.map(
                      (item, index) => (
                        <li key={index}>
                          {item}
                        </li>
                      ),
                    )}
                  </ul>
                </div>

                <div>
                  <h4>Model limitations</h4>

                  <ul>
                    {foundation.limitations.map(
                      (item, index) => (
                        <li key={index}>
                          {item}
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </div>

              <details
                className="gs-details"
                open
              >
                <summary>
                  Scientific source lineage
                </summary>

                {foundation.sources.map(
                  (source, index) => (
                    <article
                      key={`${source.id}-${index}`}
                      className="gs-list-item"
                    >
                      <span className="gs-eyebrow">
                        {source.kind}
                      </span>

                      <h4>{source.title}</h4>

                      <p>
                        {source.signalIds.length}
                        {" linked Signal records"}
                      </p>

                      {source.urls.map(
                        (url, urlIndex) => {
                          const safe =
                            safeSourceUrl(url);

                          return safe ? (
                            <a
                              key={urlIndex}
                              href={safe}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="gs-source-link"
                            >
                              {safe}
                            </a>
                          ) : null;
                        },
                      )}
                    </article>
                  ),
                )}
              </details>
            </GlassPanel>
          )}

          {/* PORTABLE SCIENTIFIC STATE */}

          {execution && (
            <GlassPanel>
              <SectionHeading
                eyebrow="09 / PORTABLE EXPERIMENT"
                title="Preserve the experiment."
                description="Reconstruct and verify the exact experiment definition and numerical result for independent inspection and founder-controlled selection."
              />

              <div className="gs-provenance">
                <div>
                  <span>
                    Experiment fingerprint
                  </span>

                  <code>
                    {execution.experiment.fingerprint}
                  </code>
                </div>

                <div>
                  <span>
                    Result fingerprint
                  </span>

                  <code>
                    {execution.result.fingerprint}
                  </code>
                </div>

                <div>
                  <span>
                    Spatial revision
                  </span>

                  <code>
                    {execution.result.spatialFingerprint}
                  </code>
                </div>
              </div>

              {configurationChanged && (
                <div className="gs-notice">
                  The current configuration differs
                  from the executed experiment.
                  Export preserves the previously
                  executed scientific state, not
                  the unexecuted configuration.
                </div>
              )}

              {execution.result.status === "rejected" && (
                <div className="gs-notice gs-warning">
                  This experiment contains no accepted
                  numerical state and cannot be exported.
                </div>
              )}

              {execution.result.status === "terminated" && (
                <div className="gs-notice">
                  This experiment terminated before
                  its requested duration.
                  Export preserves the recorded
                  partial numerical state.
                </div>
              )}

              <div className="gs-actions">
                <button
                  type="button"
                  className="gs-button gs-primary"
                  disabled={!canExport}
                  onClick={() =>
                    void preserveExperiment("download")
                  }
                >
                  {
                    exporting
                      ? "Verifying scientific state..."
                      : "Export experiment JSON"
                  }
                </button>

                <button
                  type="button"
                  className="gs-button"
                  disabled={!canExport}
                  onClick={() =>
                    void preserveExperiment("clipboard")
                  }
                >
                  Copy portable state
                </button>
              </div>

              <p
                className="gs-muted"
                aria-live="polite"
              >
                {exportStatus}
              </p>

              <div className="gs-notice">
                Exporting an experiment does not
                register it in the Founder Archive.

                Permanent selection remains under
                founder-controlled source-code
                management.

                The portable snapshot contains the
                experiment and numerical result.
                Separate convergence studies are
                not included in this snapshot format.
              </div>
            </GlassPanel>
          )}
        </>
      )}

      {/* FOOTER */}

      <footer className="gs-footer">
        <span className="gs-eyebrow">
          ARCHENOVA / GENESIS
        </span>

        <p>
          Computational exploration.
          Traceable knowledge.
          Correctable creation.
        </p>

        <small>
          Reference models are not
          experimentally verified systems.
        </small>
      </footer>

      {/* ==================================================
          VISUAL ARCHITECTURE

          Thin black transparent glass.
          Quiet spatial depth.
          Generous negative space.
          Responsive scientific workspace.

          Styles scoped to Simulation.
      ================================================== */}

      <style jsx global>{`
        .gs-root {
          --gs-text: rgba(239, 245, 252, .94);
          --gs-secondary: rgba(218, 228, 240, .67);
          --gs-muted: rgba(200, 213, 229, .56);
          --gs-border: rgba(220, 234, 250, .10);
          --gs-accent: #b5cde8;

          width: 100%;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: clamp(24px, 4vw, 48px);
          color: var(--gs-text);
          color-scheme: dark;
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

        .gs-root button,
        .gs-root input,
        .gs-root select {
          font: inherit;
        }

        .gs-root button {
          cursor: pointer;
        }

        .gs-root button:disabled {
          cursor: not-allowed;
          opacity: .45;
        }

        .gs-root button:focus-visible,
        .gs-root input:focus-visible,
        .gs-root select:focus-visible,
        .gs-root summary:focus-visible,
        .gs-root a:focus-visible {
          outline: 2px solid rgba(181, 205, 232, .75);
          outline-offset: 4px;
        }

        .gs-root input,
        .gs-root select {
          min-width: 0;
          max-width: 100%;
          color: var(--gs-text);
        }

        .gs-root input:not([type="range"]):not([type="checkbox"]),
        .gs-root select {
          min-height: 46px;
          padding: 11px 14px;
          border: 1px solid var(--gs-border);
          border-radius: 12px;
          background: rgba(0, 0, 0, .20);
          font-size: 14px;
          outline-offset: 3px;
        }

        .gs-root input::placeholder {
          color: var(--gs-muted);
        }

        .gs-root select option {
          color: #e7eef7;
          background: #14171d;
        }

        .gs-root input[type="range"],
        .gs-root input[type="checkbox"] {
          accent-color: #b5cde8;
        }

        .gs-root input[type="range"] {
          cursor: pointer;
        }

        .gs-root .gs-intro {
          padding: clamp(28px, 6vw, 80px) 0;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 22px;
        }

        .gs-root .gs-eyebrow {
          font-size: 10px;
          font-weight: 500;
          letter-spacing: .19em;
          line-height: 1.7;
          text-transform: uppercase;
          color: var(--gs-muted);
          overflow-wrap: anywhere;
        }

        .gs-root .gs-intro h2 {
          font-size: clamp(36px, 6vw, 76px);
          font-weight: 300;
          letter-spacing: -.045em;
          line-height: 1.1;
        }

        .gs-root .gs-intro p {
          max-width: 670px;
          color: var(--gs-secondary);
          font-size: clamp(14px, 1.6vw, 17px);
          line-height: 1.9;
        }

        .gs-root .gs-intro-meta {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 12px 24px;
          font-size: 11px;
          color: var(--gs-muted);
        }

        .gs-root .gs-glass {
          min-width: 0;
          width: 100%;
          padding: clamp(20px, 3.5vw, 42px);
          border: 1px solid var(--gs-border);
          border-radius: 26px;
          background: rgba(0, 0, 0, .18);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          display: flex;
          flex-direction: column;
          gap: clamp(20px, 3vw, 32px);
        }

        .gs-root .gs-section-heading {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .gs-root .gs-section-heading h3 {
          font-size: clamp(23px, 3vw, 34px);
          font-weight: 350;
          letter-spacing: -.025em;
          line-height: 1.3;
        }

        .gs-root .gs-section-heading p {
          max-width: 760px;
          color: var(--gs-secondary);
          font-size: 13px;
          line-height: 1.85;
        }

        .gs-root .gs-metrics {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .gs-root .gs-metric {
          min-width: 0;
          padding: 19px 17px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 9px;
          border: 1px solid rgba(220, 234, 250, .07);
          border-radius: 17px;
          background: rgba(0, 0, 0, .12);
        }

        .gs-root .gs-metric > span {
          color: var(--gs-muted);
          font-size: 11px;
          line-height: 1.6;
        }

        .gs-root .gs-metric strong {
          font-size: clamp(18px, 2vw, 27px);
          font-weight: 350;
          letter-spacing: -.025em;
          font-variant-numeric: tabular-nums;
          overflow-wrap: anywhere;
        }

        .gs-root .gs-metric small {
          font-size: 11px;
          color: var(--gs-secondary);
        }

        .gs-root .gs-search {
          display: grid;
          grid-template-columns:
            minmax(0, 1fr)
            minmax(160px, 240px);
          gap: 14px;
        }

        .gs-root .gs-gallery {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .gs-root .gs-experiment {
          min-width: 0;
          min-height: 205px;
          padding: 22px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 15px;
          color: var(--gs-text);
          text-align: left;
          border: 1px solid rgba(220, 234, 250, .08);
          border-radius: 18px;
          background: rgba(0, 0, 0, .13);
          transition:
            background 220ms ease,
            border-color 220ms ease;
        }

        .gs-root .gs-experiment:hover {
          background: rgba(180, 205, 235, .035);
          border-color: rgba(220, 234, 250, .22);
        }

        .gs-root .gs-experiment.gs-selected {
          border-color: rgba(181, 205, 232, .48);
          background: rgba(150, 180, 215, .055);
        }

        .gs-root .gs-experiment strong {
          font-size: 17px;
          font-weight: 450;
          line-height: 1.55;
        }

        .gs-root .gs-source-title {
          color: var(--gs-secondary);
          font-size: 12px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .gs-root .gs-experiment-footer {
          width: 100%;
          margin-top: auto;
          padding-top: 15px;
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
          border-top: 1px solid rgba(220, 234, 250, .07);
          color: var(--gs-muted);
          font-size: 10px;
        }

        .gs-root .gs-gallery-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 14px;
          color: var(--gs-muted);
          font-size: 12px;
        }

        .gs-root .gs-button {
          min-height: 44px;
          padding: 11px 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(220, 234, 250, .14);
          border-radius: 999px;
          background: rgba(0, 0, 0, .16);
          color: var(--gs-text);
          font-size: 12px;
          line-height: 1.5;
          transition:
            background 200ms ease,
            border-color 200ms ease;
        }

        .gs-root .gs-button:hover:not(:disabled) {
          border-color: rgba(220, 234, 250, .35);
          background: rgba(220, 234, 250, .06);
        }

        .gs-root .gs-button.gs-primary {
          border-color: rgba(181, 205, 232, .36);
          background: rgba(181, 205, 232, .09);
          color: #e5efff;
        }

        .gs-root .gs-experiment-heading {
          padding: 20px 0 4px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .gs-root .gs-experiment-heading h3 {
          font-size: clamp(27px, 4vw, 46px);
          font-weight: 350;
          letter-spacing: -.035em;
          line-height: 1.25;
        }

        .gs-root .gs-experiment-heading p {
          color: var(--gs-muted);
          font-size: 13px;
        }

        .gs-root .gs-workspace {
          display: grid;
          grid-template-columns:
            minmax(0, 1.8fr)
            minmax(280px, 1fr);
          align-items: start;
          gap: 22px;
        }

        .gs-root .gs-visual-panel,
        .gs-root .gs-configuration {
          padding: clamp(18px, 2.5vw, 30px);
        }

        .gs-root .gs-view-controls {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .gs-root .gs-view-controls select {
          font-size: 12px;
        }

        .gs-root .gs-inline-control {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 12px;
          line-height: 1.7;
          color: var(--gs-secondary);
        }

        .gs-root .gs-inline-control input {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
        }

        .gs-root .gs-zoom {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--gs-muted);
          font-size: 12px;
        }

        .gs-root .gs-zoom input {
          width: 90px;
        }

        .gs-root .gs-viewport {
          width: 100%;
          min-width: 0;
          overflow: hidden;
          border: 1px solid rgba(220, 234, 250, .09);
          border-radius: 19px;
          background:
            radial-gradient(
              ellipse at 50% 45%,
              rgba(80, 110, 145, .07),
              transparent 65%
            ),
            rgba(0, 0, 0, .25);
        }

        .gs-root .gs-viewport svg,
        .gs-root .gs-plot svg {
          width: 100%;
          height: auto;
          display: block;
        }

        .gs-root .gs-viewport-caption {
          padding: 15px;
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px 15px;
          border-top: 1px solid rgba(220, 234, 250, .07);
          font-size: 10px;
          line-height: 1.7;
          color: var(--gs-muted);
        }

        .gs-root .gs-playback {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .gs-root .gs-playback-time {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 15px;
        }

        .gs-root .gs-playback-time > div {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .gs-root .gs-playback-time strong {
          font-size: clamp(22px, 3vw, 34px);
          font-weight: 350;
          font-variant-numeric: tabular-nums;
        }

        .gs-root .gs-playback-time > span {
          font-size: 12px;
          color: var(--gs-muted);
        }

        .gs-root .gs-timeline {
          width: 100%;
          margin: 0;
        }

        .gs-root .gs-playback-controls {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 9px;
        }

        .gs-root .gs-playback-controls .gs-button {
          min-width: 44px;
          padding: 10px 14px;
        }

        .gs-root .gs-playback-controls .gs-primary {
          min-width: 86px;
        }

        .gs-root .gs-playback-controls select {
          min-height: 44px;
          padding: 8px 10px;
          font-size: 12px;
        }

        .gs-root .gs-empty {
          min-height: 310px;
          padding: 32px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 18px;
        }

        .gs-root .gs-empty-symbol {
          position: relative;
          width: 110px;
          height: 110px;
          margin-bottom: 10px;
          display: grid;
          place-items: center;
        }

        .gs-root .gs-empty-symbol span {
          position: absolute;
          width: 100px;
          height: 43px;
          border: 1px solid rgba(181, 205, 232, .18);
          border-radius: 50%;
        }

        .gs-root .gs-empty-symbol span:nth-child(1) {
          transform: rotate(0deg);
        }

        .gs-root .gs-empty-symbol span:nth-child(2) {
          transform: rotate(60deg);
        }

        .gs-root .gs-empty-symbol span:nth-child(3) {
          transform: rotate(120deg);
        }

        .gs-root .gs-empty h4 {
          font-size: 20px;
          font-weight: 350;
        }

        .gs-root .gs-empty p {
          max-width: 410px;
          font-size: 13px;
          color: var(--gs-muted);
          line-height: 1.85;
        }

        .gs-root fieldset {
          min-width: 0;
          margin: 0;
          padding: 0;
          border: 0;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .gs-root .gs-parameters,
        .gs-root .gs-settings {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .gs-root .gs-settings {
          padding-top: 24px;
          border-top: 1px solid var(--gs-border);
        }

        .gs-root .gs-parameter {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .gs-root .gs-parameter > span {
          font-size: 12px;
          color: var(--gs-secondary);
        }

        .gs-root .gs-parameter-input {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .gs-root .gs-parameter-input input {
          width: 100%;
          flex: 1;
          font-variant-numeric: tabular-nums;
        }

        .gs-root .gs-parameter-input small {
          min-width: 20px;
          max-width: 68px;
          color: var(--gs-muted);
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .gs-root .gs-convergence-toggle {
          padding: 15px 0;
          border-top: 1px solid var(--gs-border);
          border-bottom: 1px solid var(--gs-border);
        }

        .gs-root .gs-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .gs-root .gs-configuration .gs-actions {
          flex-direction: column;
        }

        .gs-root .gs-muted {
          font-size: 12px;
          color: var(--gs-muted);
          line-height: 1.85;
        }

        .gs-root .gs-notice {
          padding: 17px 19px;
          border: 1px solid rgba(181, 205, 232, .13);
          border-radius: 14px;
          background: rgba(181, 205, 232, .025);
          color: var(--gs-secondary);
          font-size: 12px;
          line-height: 1.85;
          overflow-wrap: anywhere;
        }

        .gs-root .gs-notice p {
          margin-top: 10px;
        }

        .gs-root .gs-warning {
          border-color: rgba(200, 164, 128, .24);
          color: #d7c2ac;
          background: rgba(200, 164, 128, .035);
        }

        .gs-root .gs-warning-text {
          color: #d7c2ac;
          font-size: 12px;
        }

        .gs-root .gs-quantity-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 18px;
        }

        .gs-root .gs-quantity-toolbar select {
          flex: 1;
          min-width: min(100%, 240px);
        }

        .gs-root .gs-quantity-toolbar .gs-metric {
          min-width: 160px;
        }

        .gs-root .gs-plot {
          min-width: 0;
          width: 100%;
          padding: 12px 0;
          overflow: hidden;
        }

        .gs-root .gs-state-metrics {
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .gs-root .gs-executed-settings {
          margin-top: 18px;
        }

        .gs-root .gs-conservation {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .gs-root .gs-conservation-item {
          padding: 24px 0;
          border-bottom: 1px solid var(--gs-border);
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .gs-root .gs-conservation-item:last-child {
          border-bottom: 0;
        }

        .gs-root .gs-conservation-heading,
        .gs-root .gs-diagnostic-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }

        .gs-root .gs-conservation-heading h4 {
          font-size: 17px;
          font-weight: 400;
          line-height: 1.6;
        }

        .gs-root .gs-residual-track {
          height: 5px;
          width: 100%;
          overflow: hidden;
          border-radius: 999px;
          background: rgba(220, 234, 250, .09);
        }

        .gs-root .gs-residual-track span {
          height: 100%;
          display: block;
          border-radius: inherit;
        }

        .gs-root .gs-table-wrap {
          max-width: 100%;
          overflow-x: auto;
        }

        .gs-root .gs-table {
          width: 100%;
          min-width: 620px;
          border-collapse: collapse;
          text-align: left;
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }

        .gs-root .gs-table th,
        .gs-root .gs-table td {
          padding: 16px 12px;
          border-bottom: 1px solid var(--gs-border);
          line-height: 1.7;
        }

        .gs-root .gs-table th {
          font-weight: 450;
          color: var(--gs-muted);
        }

        .gs-root .gs-table td small {
          display: block;
          color: var(--gs-muted);
          font-size: 10px;
        }

        .gs-root .gs-equations {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .gs-root .gs-equation {
          min-width: 0;
          display: flex;
          align-items: baseline;
          gap: 20px;
          padding: 23px;
          border: 1px solid rgba(220, 234, 250, .07);
          border-radius: 16px;
          background: rgba(0, 0, 0, .15);
        }

        .gs-root .gs-equation > span {
          font-size: 10px;
          color: var(--gs-muted);
        }

        .gs-root .gs-equation > div {
          min-width: 0;
          font-size: clamp(15px, 2.2vw, 24px);
          line-height: 1.8;
          font-weight: 350;
          overflow-wrap: anywhere;
        }

        .gs-root .gs-foundation-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 36px;
        }

        .gs-root .gs-foundation-grid h4 {
          font-size: 16px;
          font-weight: 450;
        }

        .gs-root .gs-foundation-grid ul {
          margin: 18px 0 0;
          padding-left: 18px;
          color: var(--gs-secondary);
          font-size: 13px;
          line-height: 1.85;
        }

        .gs-root .gs-foundation-grid li + li {
          margin-top: 10px;
        }

        .gs-root .gs-details {
          min-width: 0;
          padding: 19px 0;
          border-top: 1px solid var(--gs-border);
        }

        .gs-root .gs-details summary {
          cursor: pointer;
          color: var(--gs-secondary);
          font-size: 13px;
          line-height: 1.8;
        }

        .gs-root .gs-details[open] summary {
          margin-bottom: 20px;
        }

        .gs-root .gs-details > p {
          margin: 12px 0;
          font-size: 12px;
          line-height: 1.8;
          color: var(--gs-muted);
        }

        .gs-root .gs-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .gs-root .gs-list-item {
          min-width: 0;
          padding: 18px 0;
          border-bottom: 1px solid rgba(220, 234, 250, .07);
          display: flex;
          flex-direction: column;
          gap: 9px;
          overflow-wrap: anywhere;
        }

        .gs-root .gs-list-item strong,
        .gs-root .gs-list-item h4 {
          font-size: 14px;
          font-weight: 450;
          line-height: 1.7;
        }

        .gs-root .gs-list-item p {
          font-size: 12px;
          line-height: 1.85;
          color: var(--gs-secondary);
        }

        .gs-root .gs-source-link {
          font-size: 12px;
          line-height: 1.8;
          color: #b5cde8;
          text-decoration: none;
          overflow-wrap: anywhere;
        }

        .gs-root .gs-source-link:hover {
          text-decoration: underline;
        }

        .gs-root .gs-provenance {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .gs-root .gs-provenance > div {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .gs-root .gs-provenance span {
          font-size: 11px;
          color: var(--gs-muted);
        }

        .gs-root .gs-provenance code {
          padding: 14px;
          border: 1px solid var(--gs-border);
          border-radius: 12px;
          background: rgba(0, 0, 0, .15);
          color: var(--gs-secondary);
          font-size: 11px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .gs-root .gs-footer {
          padding: clamp(35px, 6vw, 75px) 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          text-align: center;
        }

        .gs-root .gs-footer p {
          font-size: 14px;
          color: var(--gs-secondary);
          line-height: 1.85;
        }

        .gs-root .gs-footer small {
          font-size: 11px;
          color: var(--gs-muted);
          line-height: 1.8;
        }

        /* RESPONSIVE ARCHITECTURE */

        @media (max-width: 1100px) {
          .gs-root .gs-workspace {
            grid-template-columns: minmax(0, 1fr);
          }

          .gs-root .gs-gallery {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .gs-root .gs-parameters,
          .gs-root .gs-settings {
            display: grid;
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .gs-root .gs-settings > .gs-eyebrow {
            grid-column: 1 / -1;
          }

          .gs-root .gs-configuration .gs-actions {
            flex-direction: row;
          }
        }

        @media (max-width: 760px) {
          .gs-root {
            gap: 26px;
          }

          .gs-root .gs-glass {
            border-radius: 22px;
            padding: 21px;
          }

          .gs-root .gs-metrics {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .gs-root .gs-metric {
            padding: 15px 12px;
          }

          .gs-root .gs-search,
          .gs-root .gs-foundation-grid,
          .gs-root .gs-gallery {
            grid-template-columns:
              minmax(0, 1fr);
          }

          .gs-root .gs-experiment {
            min-height: 175px;
          }

          .gs-root input:not([type="range"]):not([type="checkbox"]),
          .gs-root select {
            font-size: 16px;
          }

          .gs-root .gs-equation {
            padding: 17px;
            gap: 13px;
          }

          .gs-root .gs-quantity-toolbar .gs-metric {
            width: 100%;
          }

          .gs-root .gs-plot {
            overflow-x: auto;
          }

          .gs-root .gs-plot svg {
            min-width: 480px;
          }
        }

        @media (max-width: 480px) {
          .gs-root .gs-glass {
            padding: 17px;
            border-radius: 19px;
          }

          .gs-root .gs-parameters,
          .gs-root .gs-settings {
            grid-template-columns:
              minmax(0, 1fr);
          }

          .gs-root .gs-configuration .gs-actions {
            flex-direction: column;
          }

          .gs-root .gs-playback-controls {
            gap: 7px;
          }

          .gs-root .gs-playback-controls .gs-button {
            padding: 9px 11px;
          }

          .gs-root .gs-playback-time {
            align-items: flex-start;
          }

          .gs-root .gs-intro h2 {
            font-size: 36px;
          }

          .gs-root .gs-actions > .gs-button {
            width: 100%;
          }

          .gs-root .gs-viewport-caption {
            flex-direction: column;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .gs-root *,
          .gs-root *::before,
          .gs-root *::after {
            transition: none !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

/* ==========================================================
   END OF STAGE 07.4-B

   ARCHENOVA / GENESIS
   SCIENTIFIC SIMULATION ENVIRONMENT

   Explicit Physical Models
     ↓
   Authorized Computation
     ↓
   Observable Dynamics
     ↓
   Numerical Diagnostics
     ↓
   Verified Portable State
     ↓
   Founder-controlled Selection

   No automatic persistence.
   No automatic scientific approval.
   No automatic deployment.

   Reality retains veto.
========================================================== */