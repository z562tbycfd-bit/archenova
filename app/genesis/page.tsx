import type { Metadata } from "next";
import Link from "next/link";

import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

import GenesisSymbol from "../components/genesis/GenesisSymbol";
import GenesisWorkspace from "../components/genesis/GenesisWorkspace";

import {
  getPublishedGenesisRecords,
} from "../../lib/genesis/records";

import {
  requirePageAuthorization,
} from "../../lib/auth/authorization";

/* ==========================================================
   ARCHENOVA / GENESIS

   AUTONOMOUS FOUNDER CREATION ENVIRONMENT

   01. DISCOVER
   02. INVENT
   03. CONSTRUCT
   04. SIMULATE
   05. SYNTHESIZE
   06. ARCHIVE
========================================================== */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Genesis | ArcheNova",
  description: "Autonomous Founder Creation Environment.",
  robots: {
    index: false,
    follow: false,
  },
};

/* ==========================================================
   CONFIGURATION
========================================================== */

const CONFIG = {
  maximumSignals: 200,
  maximumObjects: 24,
  maximumComposition: 6,
  maximumArchive: 100,
  spaceArchiveLimit: 5,
} as const;

const MODES = [
  { id: "discover", label: "Discover", symbol: "◎" },
  { id: "invent", label: "Invent", symbol: "✧" },
  { id: "construct", label: "Construct", symbol: "◇" },
  { id: "simulate", label: "Simulate", symbol: "∿" },
  { id: "synthesize", label: "Synthesize", symbol: "⊕" },
  { id: "archive", label: "Archive", symbol: "▤" },
] as const;

type Mode = (typeof MODES)[number]["id"];

type Query = Record<
  string,
  string | string[] | undefined
>;

type Vector = [number, number, number];

type Geometry = {
  vertices: Vector[];
  edges: [number, number][];
};

type Signal = {
  id: string;
  title: string;
  description: string;
  url: string;
  domain: string;
  terms: string[];
};

type Creation = {
  id: string;
  title: string;
  domain: string;
  sources: Signal[];
  terms: string[];
  geometry: Geometry;
  kind: "lattice" | "orbital" | "network" | "layered";
  status: "exploratory";
};

/* ==========================================================
   FOUNDER ARCHIVE

   Source-controlled selection.

   Future integration:
   lib/genesis/archive/founderArchive.ts

   Preserve complete creation snapshots,
   not only dynamically generated IDs.
========================================================== */

const FOUNDER_ARCHIVE: readonly Creation[] = [];

/* ==========================================================
   COMMON UTILITIES
========================================================== */

function first(
  value: string | string[] | undefined,
): string {
  return Array.isArray(value)
    ? value[0] || ""
    : value || "";
}

function boundedNumber(
  value: string | string[] | undefined,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  const raw = first(value);

  if (!raw) return fallback;

  const parsed = Number(raw);

  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return Math.min(
    maximum,
    Math.max(minimum, parsed),
  );
}

function asRecord(
  value: unknown,
): Record<string, unknown> {
  return typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function text(value: unknown): string {
  return typeof value === "string"
    ? value
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    : "";
}

function safeUrl(value: unknown): string {
  try {
    const url = new URL(text(value));

    return url.protocol === "https:" ||
      url.protocol === "http:"
      ? url.href
      : "";
  } catch {
    return "";
  }
}

function hash(value: string): string {
  return createHash("sha256")
    .update(value)
    .digest("hex")
    .slice(0, 24);
}

function modeHref(
  mode: Mode,
  object?: string,
): string {
  const query = new URLSearchParams({
    mode,
  });

  if (object) {
    query.set("object", object);
  }

  return `/genesis/?${query.toString()}#genesis-field`;
}

/* ==========================================================
   01. DISCOVER

   Signal ingestion and exploratory
   scientific relationship extraction.
========================================================== */

const DOMAIN_RULES = [
  {
    name: "Physics",
    terms: [
      "quantum", "gravity", "photon",
      "magnetic", "particle", "wave",
      "superconduct", "relativity",
    ],
  },
  {
    name: "Space",
    terms: [
      "orbit", "planet", "galaxy",
      "spacecraft", "cosmic", "satellite",
      "astronomy", "telescope",
    ],
  },
  {
    name: "Energy",
    terms: [
      "energy", "battery", "fusion",
      "hydrogen", "thermal", "solar",
      "electric", "power",
    ],
  },
  {
    name: "Materials",
    terms: [
      "material", "crystal", "lattice",
      "polymer", "graphene", "alloy",
      "semiconductor", "catalyst",
    ],
  },
  {
    name: "Life Systems",
    terms: [
      "protein", "cell", "gene",
      "immune", "tissue", "biology",
      "organism", "metabolic",
    ],
  },
  {
    name: "Intelligence",
    terms: [
      "intelligence", "algorithm",
      "computation", "neural",
      "machine learning", "reasoning",
    ],
  },
  {
    name: "Engineering",
    terms: [
      "robot", "mechanical", "control",
      "sensor", "manufacturing",
      "engineering", "infrastructure",
    ],
  },
] as const;

const STOP_WORDS = new Set([
  "about", "after", "among", "based",
  "being", "between", "could", "first",
  "found", "their", "these", "those",
  "which", "where", "while", "would",
  "research", "researchers", "scientists",
  "science", "study", "studies",
  "results", "using", "through",
  "according", "published", "however",
  "article", "journal", "university",
]);

function classify(content: string): string {
  const normalized = content.toLowerCase();

  const ranked = DOMAIN_RULES.map(
    (domain) => ({
      name: domain.name,
      score: domain.terms.reduce(
        (score, term) =>
          score + Number(
            normalized.includes(term),
          ),
        0,
      ),
    }),
  ).sort((a, b) => b.score - a.score);

  return ranked[0]?.score > 0
    ? ranked[0].name
    : "Unclassified";
}

function extractTerms(
  content: string,
): string[] {
  const words =
    content.toLowerCase()
      .match(/[a-z][a-z0-9-]{4,}/g) || [];

  const frequencies = new Map<
    string,
    number
  >();

  for (const word of words) {
    if (STOP_WORDS.has(word)) continue;

    frequencies.set(
      word,
      (frequencies.get(word) || 0) + 1,
    );
  }

  return Array.from(frequencies.entries())
    .sort(
      (a, b) =>
        b[1] - a[1] ||
        a[0].localeCompare(b[0]),
    )
    .slice(0, 40)
    .map(([word]) => word);
}

async function loadSignals(): Promise<{
  signals: Signal[];
  error: string | null;
}> {
  try {
    const raw = await readFile(
      path.join(
        process.cwd(),
        "public",
        "data",
        "signals.json",
      ),
      "utf8",
    );

    const parsed: unknown = JSON.parse(raw);
    const root = asRecord(parsed);

    const items = Array.isArray(parsed)
      ? parsed
      : Array.isArray(root.signals)
        ? root.signals
        : Array.isArray(root.items)
          ? root.items
          : Array.isArray(root.data)
            ? root.data
            : null;

    if (!items) {
      throw new Error("Unsupported Signal format");
    }

    const signals: Signal[] = [];
    const seen = new Set<string>();

    for (const item of items.slice(
      0,
      CONFIG.maximumSignals,
    )) {
      const record = asRecord(item);

      const title = (
        text(record.title) ||
        text(record.headline) ||
        text(record.name)
      ).slice(0, 400);

      if (!title) continue;

      const description = [
        text(record.description),
        text(record.summary),
        text(record.abstract),
        text(record.content),
        text(record.excerpt),
      ].filter(Boolean)
        .join(" ")
        .slice(0, 10000);

      const url = safeUrl(
        record.url ||
        record.link ||
        record.sourceUrl,
      );

      const id = hash(
        url || title.toLowerCase(),
      );

      if (seen.has(id)) continue;

      seen.add(id);

      const content =
        `${title} ${title} ${description}`;

      signals.push({
        id,
        title,
        description,
        url,
        domain: classify(content),
        terms: extractTerms(content),
      });
    }

    return {
      signals,
      error: null,
    };
  } catch {
    return {
      signals: [],
      error: "Signal data is unavailable.",
    };
  }
}

/* ==========================================================
   02. INVENT

   Deterministic candidate generation.

   Shared terms indicate exploratory
   relationships, not physical compatibility.
========================================================== */

function sharedTerms(
  firstSignal: Signal,
  secondSignal: Signal,
): string[] {
  const terms = new Set(
    secondSignal.terms,
  );

  return firstSignal.terms.filter(
    (term) => terms.has(term),
  );
}

function findRelationships(
  signals: Signal[],
) {
  const candidates: {
    a: Signal;
    b: Signal;
    terms: string[];
    score: number;
  }[] = [];

  for (let i = 0; i < signals.length; i++) {
    for (
      let j = i + 1;
      j < signals.length;
      j++
    ) {
      const a = signals[i];
      const b = signals[j];

      if (
        a.domain === b.domain ||
        a.domain === "Unclassified" ||
        b.domain === "Unclassified"
      ) {
        continue;
      }

      const terms = sharedTerms(a, b);

      if (terms.length < 2) continue;

      const union = new Set([
        ...a.terms,
        ...b.terms,
      ]);

      candidates.push({
        a,
        b,
        terms: terms.slice(0, 10),
        score:
          terms.length /
          Math.max(1, union.size),
      });
    }
  }

  return candidates.sort(
    (a, b) => b.score - a.score,
  );
}

/* ==========================================================
   03. CONSTRUCT

   Procedural three-dimensional geometry.

   These are exploratory geometric
   representations, not measured structures.
========================================================== */

function latticeGeometry(
  size: number,
): Geometry {
  const vertices: Vector[] = [];
  const edges: [number, number][] = [];

  const index = (
    x: number,
    y: number,
    z: number,
  ) => x * size * size + y * size + z;

  const offset = (size - 1) / 2;

  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      for (let z = 0; z < size; z++) {
        vertices.push([
          (x - offset) * 0.85,
          (y - offset) * 0.85,
          (z - offset) * 0.85,
        ]);

        const current = index(x, y, z);

        if (x > 0) {
          edges.push([
            current,
            index(x - 1, y, z),
          ]);
        }

        if (y > 0) {
          edges.push([
            current,
            index(x, y - 1, z),
          ]);
        }

        if (z > 0) {
          edges.push([
            current,
            index(x, y, z - 1),
          ]);
        }
      }
    }
  }

  return { vertices, edges };
}

function orbitalGeometry(
  rings: number,
): Geometry {
  const vertices: Vector[] = [];
  const edges: [number, number][] = [];

  const segments = 48;

  for (let ring = 0; ring < rings; ring++) {
    const tilt =
      ring * Math.PI / rings;

    const start = vertices.length;

    const radius = 1.2 + ring * 0.12;

    for (let i = 0; i < segments; i++) {
      const angle =
        i / segments * Math.PI * 2;

      vertices.push([
        Math.cos(angle) * radius,
        Math.sin(angle) *
          radius * Math.cos(tilt),
        Math.sin(angle) *
          radius * Math.sin(tilt),
      ]);

      edges.push([
        start + i,
        start + (i + 1) % segments,
      ]);
    }
  }

  return { vertices, edges };
}

function networkGeometry(
  count: number,
): Geometry {
  const vertices: Vector[] = [
    [0, 0, 0],
  ];

  const edges: [number, number][] = [];

  const goldenAngle =
    Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y =
      1 - 2 * (i + 0.5) / count;

    const radius =
      Math.sqrt(1 - y * y);

    const angle = i * goldenAngle;

    vertices.push([
      Math.cos(angle) * radius * 1.5,
      y * 1.5,
      Math.sin(angle) * radius * 1.5,
    ]);

    edges.push([0, i + 1]);

    if (i > 0) {
      edges.push([i, i + 1]);
    }
  }

  return { vertices, edges };
}

function layeredGeometry(
  layers: number,
): Geometry {
  const vertices: Vector[] = [];
  const edges: [number, number][] = [];

  const segments = 32;

  for (let layer = 0; layer < layers; layer++) {
    const start = vertices.length;

    const y =
      (layer - (layers - 1) / 2) * 0.5;

    for (let i = 0; i < segments; i++) {
      const angle =
        i / segments * Math.PI * 2;

      vertices.push([
        Math.cos(angle) * 1.2,
        y,
        Math.sin(angle) * 1.2,
      ]);

      edges.push([
        start + i,
        start + (i + 1) % segments,
      ]);

      if (layer > 0 && i % 4 === 0) {
        edges.push([
          start + i,
          start + i - segments,
        ]);
      }
    }
  }

  return { vertices, edges };
}

function createGeometry(
  domain: string,
  complexity: number,
): {
  kind: Creation["kind"];
  geometry: Geometry;
} {
  if (
    domain === "Physics" ||
    domain === "Space"
  ) {
    return {
      kind: "orbital",
      geometry: orbitalGeometry(
        3 + complexity % 4,
      ),
    };
  }

  if (
    domain === "Materials" ||
    domain === "Engineering"
  ) {
    return {
      kind: "lattice",
      geometry: latticeGeometry(
        3 + complexity % 2,
      ),
    };
  }

  if (domain === "Energy") {
    return {
      kind: "layered",
      geometry: layeredGeometry(
        4 + complexity % 3,
      ),
    };
  }

  return {
    kind: "network",
    geometry: networkGeometry(
      12 + complexity % 12,
    ),
  };
}

function generateCreations(
  signals: Signal[],
): Creation[] {
  const relationships =
    findRelationships(signals);

  const creations: Creation[] = [];
  const used = new Set<string>();

  for (const relation of relationships) {
    if (
      creations.length >=
      CONFIG.maximumObjects
    ) {
      break;
    }

    const domainPair = [
      relation.a.domain,
      relation.b.domain,
    ].sort().join(":");

    if (used.has(domainPair)) continue;

    used.add(domainPair);

    const generated = createGeometry(
      relation.a.domain,
      relation.terms.length,
    );

    creations.push({
      id: hash(JSON.stringify([
        relation.a.id,
        relation.b.id,
        relation.terms,
        "genesis-v1",
      ])),

      title:
        `${relation.a.domain} × ${relation.b.domain}`,

      domain: relation.a.domain,

      sources: [
        relation.a,
        relation.b,
      ],

      terms: relation.terms,

      geometry: generated.geometry,

      kind: generated.kind,

      status: "exploratory",
    });
  }

  /*
   * Individual Signal representations
   * supplement cross-domain candidates.
   */

  for (const signal of signals) {
    if (
      creations.length >=
      CONFIG.maximumObjects
    ) {
      break;
    }

    if (signal.domain === "Unclassified") {
      continue;
    }

    const generated = createGeometry(
      signal.domain,
      signal.terms.length,
    );

    creations.push({
      id: hash(
        `${signal.id}:${signal.terms.join(":")}:v1`,
      ),
      title: signal.title,
      domain: signal.domain,
      sources: [signal],
      terms: signal.terms.slice(0, 10),
      geometry: generated.geometry,
      kind: generated.kind,
      status: "exploratory",
    });
  }

  return creations;
}

/* ==========================================================
   SPATIAL PROJECTION

   Rotation and scaling of actual
   three-dimensional coordinates.

   SVG projection, no WebGL dependency.
========================================================== */

function projectVector(
  vertex: Vector,
  rotation: number,
  elevation: number,
  zoom: number,
) {
  const [x, y, z] = vertex;

  const a = rotation * Math.PI / 180;
  const b = elevation * Math.PI / 180;

  const rotatedX =
    x * Math.cos(a) -
    z * Math.sin(a);

  const rotatedZ =
    x * Math.sin(a) +
    z * Math.cos(a);

  const rotatedY =
    y * Math.cos(b) -
    rotatedZ * Math.sin(b);

  const depth =
    y * Math.sin(b) +
    rotatedZ * Math.cos(b);

  return {
    x: 300 + rotatedX * 82 * zoom,
    y: 210 - rotatedY * 82 * zoom,
    depth,
  };
}

function SpatialObject({
  geometry,
  rotation = 35,
  elevation = 25,
  zoom = 1,
  label = "Exploratory geometry",
}: {
  geometry: Geometry;
  rotation?: number;
  elevation?: number;
  zoom?: number;
  label?: string;
}) {
  const points = geometry.vertices.map(
    (vertex) =>
      projectVector(
        vertex,
        rotation,
        elevation,
        zoom,
      ),
  );

  return (
    <svg
      viewBox="0 0 600 420"
      className="genesis-spatial"
      role="img"
      aria-label={label}
    >

      <g
        fill="none"
        stroke="currentColor"
        opacity=".10"
      >
        <ellipse
          cx="300"
          cy="210"
          rx="245"
          ry="105"
        />

        <path d="M30 210H570 M300 20V400" />

        <circle
          cx="300"
          cy="210"
          r="175"
        />
      </g>

      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
      >
        {geometry.edges.map(
          ([a, b], index) => {
            const start = points[a];
            const end = points[b];

            if (!start || !end) return null;

            return (
              <line
                key={index}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                opacity={Math.max(
                  0.2,
                  Math.min(
                    0.9,
                    0.55 +
                    (start.depth + end.depth) * 0.1,
                  ),
                )}
              />
            );
          },
        )}
      </g>

      <g fill="currentColor">
        {points.map((point, index) => (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r="2.2"
            opacity={Math.max(
              0.25,
              Math.min(
                0.95,
                0.6 + point.depth * 0.15,
              ),
            )}
          />
        ))}
      </g>

    </svg>
  );
}

/* ==========================================================
   04. SIMULATE

   Executable damped oscillator model.

   Independent reference model.
   Not inferred from Signal geometry.

   m x'' + c x' + k x = 0

   Numerical integration: RK4.
========================================================== */

function simulateOscillator(
  mass: number,
  stiffness: number,
  damping: number,
  duration: number,
) {
  const steps = 800;
  const dt = duration / steps;

  let x = 1;
  let v = 0;

  const samples: {
    t: number;
    x: number;
    v: number;
    energy: number;
  }[] = [];

  const acceleration = (
    position: number,
    velocity: number,
  ) =>
    -(stiffness * position +
      damping * velocity) / mass;

  for (let i = 0; i <= steps; i++) {
    samples.push({
      t: i * dt,
      x,
      v,
      energy:
        0.5 * mass * v * v +
        0.5 * stiffness * x * x,
    });

    if (i === steps) break;

    const k1x = v;
    const k1v = acceleration(x, v);

    const k2x = v + dt * k1v / 2;
    const k2v = acceleration(
      x + dt * k1x / 2,
      v + dt * k1v / 2,
    );

    const k3x = v + dt * k2v / 2;
    const k3v = acceleration(
      x + dt * k2x / 2,
      v + dt * k2v / 2,
    );

    const k4x = v + dt * k3v;
    const k4v = acceleration(
      x + dt * k3x,
      v + dt * k3v,
    );

    x += dt / 6 * (
      k1x + 2 * k2x + 2 * k3x + k4x
    );

    v += dt / 6 * (
      k1v + 2 * k2v + 2 * k3v + k4v
    );
  }

  return samples;
}

function SimulationPanel({
  query,
}: {
  query: Query;
}) {
  const mass = boundedNumber(
    query.mass, 1, 0.5, 20,
  );

  const stiffness = boundedNumber(
    query.stiffness, 10, 0.1, 50,
  );

  const damping = boundedNumber(
    query.damping, 0.5, 0, 10,
  );

  const duration = boundedNumber(
    query.duration, 10, 1, 20,
  );

  const samples = simulateOscillator(
    mass,
    stiffness,
    damping,
    duration,
  );

  const amplitude = Math.max(
    1,
    ...samples.map(
      (sample) => Math.abs(sample.x),
    ),
  );

  const initialEnergy =
    samples[0].energy;

  const finalEnergy =
    samples[samples.length - 1].energy;

  const displacement = samples.map(
    (sample) => [
      40 + sample.t / duration * 520,
      150 - sample.x / amplitude * 110,
    ].join(","),
  ).join(" ");

  const energy = samples.map(
    (sample) => [
      40 + sample.t / duration * 520,
      270 -
        sample.energy /
        Math.max(initialEnergy, 0.0001) *
        230,
    ].join(","),
  ).join(" ");

  return (
    <div className="genesis-glass genesis-panel">

      <div className="genesis-panel-heading">
        <div>
          <span className="genesis-label">
            REFERENCE MODEL / RK4
          </span>

          <h2>Dynamic Experiment</h2>
        </div>
      </div>

      <p className="genesis-equation">
        mẍ + cẋ + kx = 0
      </p>

      <svg
        viewBox="0 0 600 310"
        className="genesis-chart"
        role="img"
        aria-label="Displacement and normalized energy over time"
      >
        <g
          stroke="currentColor"
          fill="none"
          opacity=".15"
        >
          {[40, 95, 150, 205, 270].map(
            (y) => (
              <path
                key={y}
                d={`M40 ${y}H560`}
              />
            ),
          )}

          <path d="M40 25V270H560" />
        </g>

        <polyline
          points={displacement}
          fill="none"
          stroke="#d6e6f2"
          strokeWidth="1.8"
        />

        <polyline
          points={energy}
          fill="none"
          stroke="#879cab"
          strokeWidth="1.4"
          strokeDasharray="5 4"
        />

        <g
          fill="currentColor"
          fontSize="10"
          opacity=".7"
        >
          <text x="40" y="290">0 s</text>
          <text x="530" y="290">
            {duration} s
          </text>
          <text x="45" y="18">
            Displacement / Normalized Energy
          </text>
        </g>
      </svg>

      <form
        action="/genesis/#genesis-field"
        method="get"
        className="genesis-controls"
      >
        <input
          type="hidden"
          name="mode"
          value="simulate"
        />

        {[
          {
            name: "mass",
            label: "Mass / kg",
            value: mass,
            min: 0.5,
            max: 20,
          },
          {
            name: "stiffness",
            label: "Stiffness / N·m⁻¹",
            value: stiffness,
            min: 0.1,
            max: 50,
          },
          {
            name: "damping",
            label: "Damping / N·s·m⁻¹",
            value: damping,
            min: 0,
            max: 10,
          },
          {
            name: "duration",
            label: "Duration / s",
            value: duration,
            min: 1,
            max: 20,
          },
        ].map((field) => (
          <label key={field.name}>
            <span>{field.label}</span>

            <input
              type="number"
              name={field.name}
              defaultValue={field.value}
              min={field.min}
              max={field.max}
              step="0.1"
              required
            />
          </label>
        ))}

        <button
          className="genesis-button"
          type="submit"
        >
          Run Simulation
        </button>
      </form>

      <div className="genesis-metrics">
        <div>
          <span>Natural Frequency</span>
          <strong>
            {(
              Math.sqrt(stiffness / mass) /
              (2 * Math.PI)
            ).toFixed(3)} Hz
          </strong>
        </div>

        <div>
          <span>Damping Ratio</span>
          <strong>
            {(
              damping /
              (2 * Math.sqrt(stiffness * mass))
            ).toFixed(3)}
          </strong>
        </div>

        <div>
          <span>Remaining Energy</span>
          <strong>
            {(
              finalEnergy /
              initialEnergy * 100
            ).toFixed(2)}%
          </strong>
        </div>
      </div>

      <p className="genesis-note">
        Initial displacement: 1 m.
        Initial velocity: 0 m/s.
        Independent reference model;
        not a validated model of a Signal object.
      </p>

    </div>
  );
}

/* ==========================================================
   05. SYNTHESIZE

   Geometric composition of selected
   creation objects.

   Composition does not establish
   functional or physical compatibility.
========================================================== */

function composeGeometry(
  objects: Creation[],
  spacing: number,
  layout: string,
): Geometry {
  const vertices: Vector[] = [];
  const edges: [number, number][] = [];

  const count = objects.length;

  objects.forEach((object, index) => {
    const offset = vertices.length;

    const angle =
      index / Math.max(1, count) *
      Math.PI * 2;

    const centerX =
      layout === "linear"
        ? (index - (count - 1) / 2) *
          spacing
        : count === 1
          ? 0
          : Math.cos(angle) * spacing;

    const centerZ =
      layout === "linear" || count === 1
        ? 0
        : Math.sin(angle) * spacing;

    object.geometry.vertices.forEach(
      ([x, y, z]) => {
        vertices.push([
          x * 0.55 + centerX,
          y * 0.55,
          z * 0.55 + centerZ,
        ]);
      },
    );

    object.geometry.edges.forEach(
      ([a, b]) => {
        edges.push([
          offset + a,
          offset + b,
        ]);
      },
    );
  });

  return { vertices, edges };
}

function CompositionStudio({
  objects,
  query,
}: {
  objects: Creation[];
  query: Query;
}) {
  const requested = Array.isArray(
    query.selected,
  )
    ? query.selected
    : query.selected
      ? [query.selected]
      : [];

  const selectedIds = Array.from(
    new Set(requested),
  ).slice(0, CONFIG.maximumComposition);

  const selected = selectedIds
    .map((id) =>
      objects.find(
        (object) => object.id === id,
      ),
    )
    .filter(
      (object): object is Creation =>
        object !== undefined,
    );

  const spacing = boundedNumber(
    query.spacing, 1.5, 0.5, 3,
  );

  const rotation = boundedNumber(
    query.rotation, 35, 0, 360,
  );

  const layout =
    first(query.layout) === "linear"
      ? "linear"
      : "radial";

  const geometry = composeGeometry(
    selected,
    spacing,
    layout,
  );

  const extent = Math.max(
    1.5,
    ...geometry.vertices.map(
      ([x, y, z]) =>
        Math.sqrt(x * x + y * y + z * z),
    ),
  );

  return (
    <form
      action="/genesis/#genesis-field"
      method="get"
      className="genesis-composition"
    >
      <input
        type="hidden"
        name="mode"
        value="synthesize"
      />

      <div className="genesis-glass genesis-panel">

        <span className="genesis-label">
          COMPOSITION STUDIO
        </span>

        <h2>
          {selected.length > 0
            ? `Composition / ${selected.length} Objects`
            : "New Composition"}
        </h2>

        {selected.length > 0 ? (
          <SpatialObject
            geometry={geometry}
            rotation={rotation}
            zoom={Math.min(
              1.2,
              2.1 / extent,
            )}
            label="Combined exploratory geometry"
          />
        ) : (
          <div className="genesis-empty-field">
            <span>⊕</span>
            <p>Select creation objects below.</p>
          </div>
        )}

        <div className="genesis-controls">

          <label>
            <span>Arrangement</span>

            <select
              name="layout"
              defaultValue={layout}
            >
              <option value="radial">
                Radial
              </option>

              <option value="linear">
                Linear
              </option>
            </select>
          </label>

          <label>
            <span>Spacing</span>

            <input
              name="spacing"
              type="number"
              min="0.5"
              max="3"
              step="0.1"
              defaultValue={spacing}
            />
          </label>

          <label>
            <span>Rotation / °</span>

            <input
              name="rotation"
              type="number"
              min="0"
              max="360"
              step="5"
              defaultValue={rotation}
            />
          </label>

          <button
            className="genesis-button"
            type="submit"
          >
            Compose Objects
          </button>

        </div>

        <p className="genesis-note">
          Geometric composition only.
          Functional compatibility is unverified.
        </p>

      </div>

      <div className="genesis-panel-heading">
        <h2>Object Library</h2>

        <span className="genesis-label">
          MAXIMUM {CONFIG.maximumComposition} OBJECTS
        </span>
      </div>

      <div className="genesis-gallery">

        {objects.map((object) => (
          <label
            key={object.id}
            className="genesis-glass genesis-selectable"
          >
            <div className="genesis-card-top">
              <span className="genesis-label">
                {object.domain}
              </span>

              <input
                type="checkbox"
                name="selected"
                value={object.id}
                defaultChecked={
                  selectedIds.includes(object.id)
                }
              />
            </div>

            <SpatialObject
              geometry={object.geometry}
              zoom={0.85}
              label={object.title}
            />

            <h3>{object.title}</h3>

          </label>
        ))}

      </div>

      <button
        type="submit"
        className="genesis-button"
      >
        Apply Composition
      </button>

    </form>
  );
}

/* ==========================================================
   CREATION INSPECTION
========================================================== */

function SourceList({
  sources,
}: {
  sources: Signal[];
}) {
  return (
    <div className="genesis-sources">

      {sources.map((source) => (
        <div key={source.id}>

          <span className="genesis-label">
            {source.domain}
          </span>

          {source.url ? (
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {source.title} ↗
            </a>
          ) : (
            <strong>{source.title}</strong>
          )}

          {source.description && (
            <p>
              {source.description.slice(0, 600)}
            </p>
          )}

        </div>
      ))}

    </div>
  );
}

function CreationCard({
  object,
}: {
  object: Creation;
}) {
  return (
    <article className="genesis-glass genesis-object">

      <div className="genesis-card-top">

        <span className="genesis-label">
          {object.domain}
        </span>

        <span className="genesis-label">
          EXPLORATORY
        </span>

      </div>

      <Link
        href={modeHref(
          "construct",
          object.id,
        )}
        className="genesis-object-view"
        aria-label={`Inspect ${object.title}`}
      >
        <SpatialObject
          geometry={object.geometry}
          zoom={0.9}
          label={object.title}
        />
      </Link>

      <h3>{object.title}</h3>

      <div className="genesis-terms">
        {object.terms.slice(0, 5).map(
          (term) => (
            <span key={term}>{term}</span>
          ),
        )}
      </div>

      <div className="genesis-object-actions">

        <Link
          href={modeHref(
            "construct",
            object.id,
          )}
        >
          Inspect ↗
        </Link>

        <Link
          href={
            `/genesis/?mode=synthesize&selected=${encodeURIComponent(object.id)}#genesis-field`
          }
        >
          Compose +
        </Link>

      </div>

      <details>
        <summary>Sources</summary>

        <SourceList
          sources={object.sources}
        />
      </details>

    </article>
  );
}

function ConstructionPanel({
  object,
  query,
}: {
  object: Creation;
  query: Query;
}) {
  const rotation = boundedNumber(
    query.rotation, 35, 0, 360,
  );

  const elevation = boundedNumber(
    query.elevation, 25, -90, 90,
  );

  const zoom = boundedNumber(
    query.zoom, 1, 0.4, 1.8,
  );

  return (
    <div className="genesis-glass genesis-panel">

      <span className="genesis-label">
        SPATIAL CONSTRUCTION
      </span>

      <h2>{object.title}</h2>

      <SpatialObject
        geometry={object.geometry}
        rotation={rotation}
        elevation={elevation}
        zoom={zoom}
        label={object.title}
      />

      <form
        action="/genesis/#genesis-field"
        method="get"
        className="genesis-controls"
      >
        <input
          type="hidden"
          name="mode"
          value="construct"
        />

        <input
          type="hidden"
          name="object"
          value={object.id}
        />

        {[
          {
            name: "rotation",
            label: "Rotation / °",
            value: rotation,
            min: 0,
            max: 360,
            step: 5,
          },
          {
            name: "elevation",
            label: "Elevation / °",
            value: elevation,
            min: -90,
            max: 90,
            step: 5,
          },
          {
            name: "zoom",
            label: "Scale",
            value: zoom,
            min: 0.4,
            max: 1.8,
            step: 0.1,
          },
        ].map((field) => (
          <label key={field.name}>
            <span>{field.label}</span>

            <input
              name={field.name}
              type="number"
              min={field.min}
              max={field.max}
              step={field.step}
              defaultValue={field.value}
            />
          </label>
        ))}

        <button
          type="submit"
          className="genesis-button"
        >
          Apply View
        </button>
      </form>

      <div className="genesis-metrics">
        <div>
          <span>Vertices</span>
          <strong>
            {object.geometry.vertices.length}
          </strong>
        </div>

        <div>
          <span>Connections</span>
          <strong>
            {object.geometry.edges.length}
          </strong>
        </div>

        <div>
          <span>Geometry</span>
          <strong>{object.kind}</strong>
        </div>
      </div>

      <div className="genesis-object-actions">

        <Link
          href={
            `/genesis/?mode=synthesize&selected=${encodeURIComponent(object.id)}#genesis-field`
          }
        >
          Add to Composition +
        </Link>

        <Link href={modeHref("discover")}>
          Return to Field
        </Link>

      </div>

      <details>
        <summary>Scientific Sources</summary>

        <SourceList
          sources={object.sources}
        />
      </details>

      <p className="genesis-note">
        Procedural geometry inspired by Signal
        classification. Not a measured structure.
      </p>

    </div>
  );
}

/* ==========================================================
   INVENTION CANDIDATES
========================================================== */

function InventionField({
  objects,
}: {
  objects: Creation[];
}) {
  const candidates = objects.filter(
    (object) => object.sources.length > 1,
  );

  if (candidates.length === 0) {
    return (
      <div className="genesis-glass genesis-empty-field">
        No cross-domain candidates available.
      </div>
    );
  }

  return (
    <div className="genesis-gallery">

      {candidates.map((object) => (
        <article
          key={object.id}
          className="genesis-glass genesis-object"
        >
          <span className="genesis-label">
            HYPOTHESIS CANDIDATE
          </span>

          <SpatialObject
            geometry={object.geometry}
            zoom={0.85}
            label={object.title}
          />

          <h3>{object.title}</h3>

          <p>
            Investigate whether the mechanisms
            described by these sources can be
            integrated through their shared
            relationships to{" "}
            {object.terms.slice(0, 3).join(", ")}.
          </p>

          <div className="genesis-terms">
            {object.terms.map((term) => (
              <span key={term}>{term}</span>
            ))}
          </div>

          <details>
            <summary>Source Evidence</summary>

            <SourceList
              sources={object.sources}
            />
          </details>

          <details>
            <summary>Verification</summary>

            <p>
              Establish governing mechanisms,
              compatible variables, dimensional
              consistency, and a falsifiable
              experimental criterion.
            </p>
          </details>

          <div className="genesis-object-actions">
            <Link
              href={modeHref(
                "construct",
                object.id,
              )}
            >
              Construct ↗
            </Link>

            <Link
              href={
                `/genesis/?mode=synthesize&selected=${encodeURIComponent(object.id)}#genesis-field`
              }
            >
              Compose +
            </Link>
          </div>

        </article>
      ))}

    </div>
  );
}

/* ==========================================================
   06. ARCHIVE

   Founder-controlled creation snapshots
   and existing original Genesis records.
========================================================== */

function ArchiveField() {
  const archived = FOUNDER_ARCHIVE.slice(
    0,
    CONFIG.maximumArchive,
  );

  const records =
    getPublishedGenesisRecords();

  return (
    <div className="genesis-archive">

      <div className="genesis-panel-heading">

        <h2>Founder Collection</h2>

        <span className="genesis-label">
          {archived.length} / {CONFIG.maximumArchive}
        </span>

      </div>

      {archived.length === 0 ? (
        <div className="genesis-glass genesis-empty-field">

          <span>◇</span>

          <p>No selected creation snapshots.</p>

        </div>
      ) : (
        <div className="genesis-gallery">

          {archived.map((object) => (
            <CreationCard
              key={object.id}
              object={object}
            />
          ))}

        </div>
      )}

      <div className="genesis-panel-heading">
        <h2>Original Records</h2>

        <span className="genesis-label">
          {records.length} RECORDS
        </span>
      </div>

      <div className="genesis-gallery">

        {records.map((record) => (
          <article
            key={record.id}
            className="genesis-glass genesis-object"
          >
            <span className="genesis-label">
              {record.creationType}
            </span>

            <h3>{record.title}</h3>

            <p>
              {record.content.originalCreation}
            </p>

            <small>
              {record.stage} · V{record.version}
            </small>

            <small>
              {record.author}
            </small>
          </article>
        ))}

      </div>

    </div>
  );
}

/* ==========================================================
   GENESIS / MAIN ENVIRONMENT
========================================================== */

export default async function GenesisPage({
  searchParams,
}: {
  searchParams?: Query;
}) {
  await requirePageAuthorization();

  const query = searchParams || {};

  const requestedMode = first(query.mode);

  const mode: Mode =
    MODES.find(
      (item) => item.id === requestedMode,
    )?.id || "discover";

  const {
    signals,
    error,
  } = await loadSignals();

  const generated =
    generateCreations(signals);

  const objects = Array.from(
    new Map(
      [
        ...generated,
        ...FOUNDER_ARCHIVE.slice(
          0,
          CONFIG.maximumArchive,
        ),
      ].map((object) => [
        object.id,
        object,
      ]),
    ).values(),
  );

  const selectedObject =
    objects.find(
      (object) =>
        object.id === first(query.object),
    ) || objects[0];

  const domains = Array.from(
    new Set(
      generated.map(
        (object) => object.domain,
      ),
    ),
  ).sort();

  const selectedDomain =
    first(query.domain);

  const visibleObjects = generated.filter(
    (object) =>
      !selectedDomain ||
      selectedDomain === "all" ||
      object.domain === selectedDomain,
  );

  return (
    <main
      id="genesis-top"
      className="an-genesis-page genesis-environment"
    >

      <div
        className="an-genesis-page__environment"
        aria-hidden="true"
      />

      <div className="an-genesis-page__container">

        {/* NAVIGATION */}

        <nav className="an-genesis-page__navigation">

          <Link href="/home/#archenova-genesis">
            ← ArcheNova Space
          </Link>

          <span>GENESIS</span>

        </nav>

        {/* COMPACT IDENTITY */}

        <header className="genesis-header">

          <div className="genesis-symbol">
            <GenesisSymbol />
          </div>

          <div>
            <p className="an-genesis__eyebrow">
              AUTONOMOUS FOUNDER ACTIVITY
            </p>

            <h1>Genesis.</h1>
          </div>

          <div className="genesis-header-status">

            <span>
              {signals.length} SIGNALS
            </span>

            <span>
              {generated.length} OBJECTS
            </span>

          </div>

        </header>

        {/* FUNCTIONAL MODE SELECTOR */}

        <nav
          className="genesis-toolbar"
          aria-label="Genesis creation modes"
        >

          {MODES.map((item) => (
            <Link
              key={item.id}
              href={modeHref(item.id)}
              aria-current={
                mode === item.id
                  ? "page"
                  : undefined
              }
              className={
                mode === item.id
                  ? "genesis-mode genesis-mode--active"
                  : "genesis-mode"
              }
            >

              <span
                className="genesis-mode-symbol"
                aria-hidden="true"
              >
                {item.symbol}
              </span>

              <span>{item.label}</span>

            </Link>
          ))}

        </nav>

        {/* ACTIVE CREATION ENVIRONMENT */}

        <section
          id="genesis-field"
          className="genesis-field"
          aria-label="Active creation environment"
        >

          {error && (
            <p
              role="status"
              className="genesis-notice"
            >
              {error}
            </p>
          )}

          {/* 01. DISCOVER */}

          {mode === "discover" && (
            <>

              <div className="genesis-panel-heading">

                <div>
                  <span className="genesis-label">
                    DAILY GENESIS
                  </span>

                  <h2>Creation Field</h2>
                </div>

                <form
                  action="/genesis/#genesis-field"
                  method="get"
                  className="genesis-filter"
                >
                  <input
                    type="hidden"
                    name="mode"
                    value="discover"
                  />

                  <select
                    name="domain"
                    aria-label="Scientific domain"
                    defaultValue={
                      selectedDomain || "all"
                    }
                  >
                    <option value="all">
                      All Domains
                    </option>

                    {domains.map((domain) => (
                      <option
                        key={domain}
                        value={domain}
                      >
                        {domain}
                      </option>
                    ))}
                  </select>

                  <button
                    type="submit"
                    className="genesis-button"
                  >
                    Apply
                  </button>

                </form>

              </div>

              {visibleObjects.length === 0 ? (
                <div className="genesis-glass genesis-empty-field">
                  No creation objects available.
                </div>
              ) : (
                <div className="genesis-gallery">

                  {visibleObjects.map((object) => (
                    <CreationCard
                      key={object.id}
                      object={object}
                    />
                  ))}

                </div>
              )}

            </>
          )}

          {/* 02. INVENT */}

          {mode === "invent" && (
            <>
              <div className="genesis-panel-heading">
                <h2>Invention Field</h2>
              </div>

              <InventionField
                objects={generated}
              />
            </>
          )}

          {/* 03. CONSTRUCT */}

          {mode === "construct" && (
            selectedObject ? (
              <>

                <ConstructionPanel
                  object={selectedObject}
                  query={query}
                />

                <div className="genesis-panel-heading">
                  <h2>Object Library</h2>
                </div>

                <div className="genesis-gallery">

                  {objects.map((object) => (
                    <CreationCard
                      key={object.id}
                      object={object}
                    />
                  ))}

                </div>

              </>
            ) : (
              <div className="genesis-glass genesis-empty-field">
                No object available.
              </div>
            )
          )}

          {/* 04. SIMULATE */}

          {mode === "simulate" && (
            <SimulationPanel query={query} />
          )}

          {/* 05. SYNTHESIZE */}

          {mode === "synthesize" && (
            <CompositionStudio
              objects={objects}
              query={query}
            />
          )}

          {/* 06. ARCHIVE */}

          {mode === "archive" && (
            <ArchiveField />
          )}

        </section>

        {/* EXISTING FOUNDER WORKSPACE */}

        <details className="genesis-glass genesis-workspace">

          <summary>
            Original Creation Workspace
          </summary>

          <GenesisWorkspace />

        </details>

        {/* CAPABILITY DESTINATIONS */}

        <nav
          className="genesis-transfer"
          aria-label="Capability destinations"
        >

          <Link href="/aetherion/">
            Aetherion <span>↗</span>
          </Link>

          <Link href="/framework/">
            Framework <span>↗</span>
          </Link>

          <Link href="/episteme-dialogue/">
            Episteme <span>↗</span>
          </Link>

        </nav>

        <footer className="genesis-footer">

          <span>ARCHENOVA</span>

          <Link href="/home/">
            Return to Space
          </Link>

        </footer>

      </div>

      {/* ==================================================
          GENESIS / OPTICAL CREATION ENVIRONMENT
      ================================================== */}

      <style>{`

        .genesis-environment {
          --g-text: rgba(245,249,252,.94);
          --g-secondary: rgba(226,235,242,.74);
          --g-muted: rgba(221,232,240,.53);
          --g-border: rgba(235,244,251,.10);
          --g-glass: rgba(0,0,0,.18);
        }

        .genesis-environment *,
        .genesis-environment *::before,
        .genesis-environment *::after {
          box-sizing: border-box;
        }

        .genesis-header {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: clamp(28px,5vw,64px) 0;
        }

        .genesis-symbol {
          width: clamp(65px,10vw,120px);
          flex-shrink: 0;
        }

        .genesis-header h1 {
          margin: 8px 0 0;
          color: var(--g-text);
          font-size: clamp(44px,7vw,90px);
          font-weight: 250;
          letter-spacing: -.065em;
          line-height: 1;
        }

        .genesis-header-status {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-left: auto;
          color: var(--g-muted);
          font-size: 9px;
          letter-spacing: .13em;
          text-align: right;
        }

        /* FUNCTIONAL TOOLBAR */

        .genesis-toolbar {
          display: grid;
          grid-template-columns:
            repeat(6,minmax(0,1fr));
          gap: 8px;
          padding: 8px;
          border: 1px solid var(--g-border);
          border-radius: 22px;
          background: rgba(0,0,0,.12);
          backdrop-filter: blur(14px);
        }

        .genesis-mode {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 9px;
          min-width: 0;
          min-height: 85px;
          padding: 12px 5px;
          border: 1px solid transparent;
          border-radius: 16px;
          color: var(--g-muted);
          font-size: 11px;
          text-decoration: none;
          transition:
            background .2s ease,
            color .2s ease,
            border-color .2s ease;
        }

        .genesis-mode-symbol {
          font-size: 27px;
          font-weight: 300;
          line-height: 1;
        }

        .genesis-mode--active {
          color: var(--g-text);
          border-color:
            rgba(235,244,251,.17);
          background:
            rgba(235,244,251,.055);
        }

        /* CREATION FIELD */

        .genesis-field {
          width: 100%;
          min-width: 0;
          margin: 45px 0 65px;
          scroll-margin-top: 20px;
        }

        .genesis-panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
          margin: 28px 0 20px;
        }

        .genesis-panel-heading h2,
        .genesis-panel h2 {
          margin: 8px 0;
          color: var(--g-text);
          font-size: clamp(27px,4vw,48px);
          font-weight: 280;
          letter-spacing: -.04em;
          overflow-wrap: anywhere;
        }

        .genesis-label {
          color: var(--g-muted);
          font-size: 9px;
          letter-spacing: .12em;
          line-height: 1.6;
        }

        .genesis-glass {
          min-width: 0;
          border: 1px solid var(--g-border);
          border-radius: 24px;
          background: var(--g-glass);
          -webkit-backdrop-filter:
            blur(12px) saturate(100%);
          backdrop-filter:
            blur(12px) saturate(100%);
          box-shadow:
            inset 0 1px 0 rgba(255,255,255,.025),
            0 12px 40px rgba(0,0,0,.10);
        }

        .genesis-gallery {
          display: grid;
          grid-template-columns:
            repeat(3,minmax(0,1fr));
          align-items: start;
          gap: 16px;
        }

        .genesis-object,
        .genesis-selectable {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: clamp(16px,2vw,25px);
          min-width: 0;
        }

        .genesis-object h3,
        .genesis-selectable h3 {
          margin: 0;
          color: var(--g-text);
          font-size: clamp(16px,2vw,23px);
          font-weight: 350;
          line-height: 1.45;
          letter-spacing: -.025em;
          overflow-wrap: anywhere;
        }

        .genesis-object p,
        .genesis-panel p,
        .genesis-sources p {
          color: var(--g-secondary);
          font-size: 13px;
          line-height: 1.85;
          overflow-wrap: anywhere;
        }

        .genesis-object small {
          color: var(--g-muted);
          font-size: 10px;
        }

        .genesis-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .genesis-object-view {
          display: block;
          text-decoration: none;
        }

        /* SPATIAL RENDERING */

        .genesis-spatial {
          display: block;
          width: 100%;
          height: auto;
          aspect-ratio: 10 / 7;
          color: rgba(210,230,245,.83);
          border-radius: 18px;
          background:
            radial-gradient(
              ellipse at center,
              rgba(180,210,235,.035),
              transparent 75%
            ),
            rgba(0,0,0,.10);
        }

        .genesis-panel > .genesis-spatial {
          max-height: 560px;
          margin: 20px auto;
        }

        .genesis-terms {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .genesis-terms span {
          max-width: 100%;
          padding: 5px 9px;
          border: 1px solid var(--g-border);
          border-radius: 999px;
          color: var(--g-secondary);
          font-size: 10px;
          overflow-wrap: anywhere;
        }

        .genesis-object-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          padding-top: 14px;
          border-top:
            1px solid var(--g-border);
        }

        .genesis-object-actions a {
          display: inline-flex;
          align-items: center;
          min-height: 36px;
          padding: 7px 13px;
          border: 1px solid var(--g-border);
          border-radius: 999px;
          color: var(--g-secondary);
          font-size: 11px;
          text-decoration: none;
        }

        /* WORKBENCH */

        .genesis-panel {
          padding: clamp(22px,4vw,50px);
        }

        .genesis-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: flex-end;
          gap: 14px;
          margin: 25px 0;
        }

        .genesis-controls label {
          display: flex;
          flex-direction: column;
          gap: 9px;
          flex: 1 1 125px;
          min-width: 0;
        }

        .genesis-controls label > span {
          color: var(--g-muted);
          font-size: 11px;
        }

        .genesis-environment input[type="number"],
        .genesis-environment select {
          width: 100%;
          min-width: 0;
          min-height: 44px;
          padding: 10px 13px;
          border: 1px solid var(--g-border);
          border-radius: 12px;
          background: rgba(0,0,0,.22);
          color: var(--g-text);
          color-scheme: dark;
          font-size: 16px;
        }

        .genesis-environment input[type="checkbox"] {
          width: 19px;
          height: 19px;
          accent-color: #a6bac9;
          cursor: pointer;
        }

        .genesis-button {
          min-height: 44px;
          padding: 11px 20px;
          border: 1px solid
            rgba(235,244,251,.17);
          border-radius: 12px;
          background: rgba(235,244,251,.055);
          color: var(--g-text);
          font-size: 12px;
          cursor: pointer;
          transition: background .2s ease;
        }

        .genesis-filter {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .genesis-filter select {
          width: auto;
          max-width: 220px;
        }

        /* COMPUTATIONAL EXPERIMENT */

        .genesis-equation {
          font-family: Georgia, serif;
          font-size: clamp(22px,4vw,36px)
            !important;
          text-align: center;
        }

        .genesis-chart {
          display: block;
          width: 100%;
          height: auto;
          color: var(--g-secondary);
          background: rgba(0,0,0,.10);
          border-radius: 16px;
        }

        .genesis-metrics {
          display: grid;
          grid-template-columns:
            repeat(3,minmax(0,1fr));
          gap: 12px;
          margin: 24px 0;
        }

        .genesis-metrics > div {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 18px;
          border: 1px solid var(--g-border);
          border-radius: 16px;
        }

        .genesis-metrics span {
          color: var(--g-muted);
          font-size: 10px;
        }

        .genesis-metrics strong {
          color: var(--g-text);
          font-size: clamp(15px,2vw,24px);
          font-weight: 350;
          overflow-wrap: anywhere;
        }

        /* COMPOSITION */

        .genesis-composition {
          display: grid;
          gap: 18px;
        }

        .genesis-selectable {
          cursor: pointer;
        }

        .genesis-selectable:has(
          input[type="checkbox"]:checked
        ) {
          border-color:
            rgba(220,238,251,.48);
          background:
            rgba(220,238,251,.035);
        }

        /* SOURCE INSPECTION */

        .genesis-environment details {
          min-width: 0;
        }

        .genesis-object details,
        .genesis-panel details {
          padding-top: 13px;
          border-top:
            1px solid var(--g-border);
        }

        .genesis-environment summary {
          color: var(--g-secondary);
          font-size: 12px;
          line-height: 1.7;
          cursor: pointer;
        }

        .genesis-sources {
          display: grid;
          gap: 20px;
          margin: 20px 0 8px;
        }

        .genesis-sources > div {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .genesis-sources a,
        .genesis-sources strong {
          color: var(--g-text);
          font-size: 13px;
          font-weight: 400;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .genesis-note {
          color: var(--g-muted) !important;
          font-size: 11px !important;
          line-height: 1.8;
        }

        /* ARCHIVE */

        .genesis-archive {
          display: grid;
          gap: 18px;
        }

        .genesis-empty-field {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 14px;
          min-height: 230px;
          padding: 30px;
          color: var(--g-secondary);
          font-size: 13px;
          text-align: center;
        }

        .genesis-empty-field > span {
          color: var(--g-muted);
          font-size: 45px;
          font-weight: 250;
        }

        .genesis-notice {
          padding: 16px;
          border: 1px solid var(--g-border);
          border-radius: 14px;
          color: var(--g-secondary);
          font-size: 12px;
        }

        .genesis-workspace {
          padding: clamp(20px,3vw,35px);
          margin-bottom: 40px;
        }

        .genesis-workspace[open] > summary {
          margin-bottom: 30px;
        }

        /* DESTINATIONS */

        .genesis-transfer {
          display: grid;
          grid-template-columns:
            repeat(3,minmax(0,1fr));
          gap: 12px;
          margin: 40px 0;
        }

        .genesis-transfer a {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 20px;
          border: 1px solid var(--g-border);
          border-radius: 16px;
          background: rgba(0,0,0,.12);
          color: var(--g-secondary);
          font-size: 13px;
          text-decoration: none;
        }

        .genesis-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 35px 0;
          border-top:
            1px solid var(--g-border);
          color: var(--g-muted);
          font-size: 10px;
          letter-spacing: .1em;
        }

        .genesis-footer a {
          color: var(--g-secondary);
          text-decoration: none;
        }

        /* ACCESSIBILITY */

        .genesis-environment a:focus-visible,
        .genesis-environment button:focus-visible,
        .genesis-environment input:focus-visible,
        .genesis-environment select:focus-visible,
        .genesis-environment summary:focus-visible {
          outline:
            2px solid rgba(220,235,245,.75);
          outline-offset: 4px;
        }

        @media (hover: hover) and (pointer: fine) {
          .genesis-mode:hover,
          .genesis-button:hover,
          .genesis-object-actions a:hover,
          .genesis-transfer a:hover {
            color: var(--g-text);
            background: rgba(235,244,251,.07);
          }
        }

        /* TABLET */

        @media (max-width: 1050px) {

          .genesis-gallery {
            grid-template-columns:
              repeat(2,minmax(0,1fr));
          }

        }

        /* MOBILE */

        @media (max-width: 700px) {

          .genesis-header {
            flex-wrap: wrap;
            gap: 16px;
            padding: 28px 0;
          }

          .genesis-header-status {
            flex-direction: row;
            width: 100%;
            margin: 0;
            text-align: left;
          }

          .genesis-toolbar {
            grid-template-columns:
              repeat(3,minmax(0,1fr));
            gap: 5px;
            padding: 6px;
            border-radius: 19px;
          }

          .genesis-mode {
            min-height: 68px;
            gap: 7px;
            font-size: 10px;
          }

          .genesis-mode-symbol {
            font-size: 23px;
          }

          .genesis-field {
            margin: 30px 0 45px;
          }

          .genesis-gallery {
            grid-template-columns:
              minmax(0,1fr);
            gap: 13px;
          }

          .genesis-glass {
            border-radius: 20px;
          }

          .genesis-panel {
            padding: 20px;
          }

          .genesis-metrics {
            grid-template-columns:
              minmax(0,1fr);
          }

          .genesis-metrics > div {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }

          .genesis-controls {
            gap: 12px;
          }

          .genesis-controls .genesis-button {
            flex-basis: 100%;
          }

          .genesis-transfer {
            grid-template-columns:
              minmax(0,1fr);
          }

          .genesis-filter {
            width: 100%;
          }

          .genesis-filter select {
            flex: 1;
            max-width: none;
          }

        }

        @media (prefers-reduced-motion: reduce) {

          .genesis-mode,
          .genesis-button {
            transition: none;
          }

        }

      `}</style>

    </main>
  );
}