"use client";

import Link from "next/link";

import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  DiscoveryCollection,
  ScientificDiscovery,
  DiscoveryStructure,
  DiscoveryRelationship,
  DiscoveryVariable,
  KnowledgeOrigin,
} from "../../../lib/genesis/discovery";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 07.1 — SCIENTIFIC DISCOVERY INTERFACE

   Evidence
     ↓
   Scientific Understanding
     ↓
   Structural Exploration
     ↓
   Mathematical Representation
     ↓
   Relationship Exploration
     ↓
   Capability Transfer

   Scientific representation is not physical validation.

   Founder-controlled preservation.
   No automatic persistence.
   No mandatory external service.
========================================================== */


/* ==========================================================
   CONFIGURATION
========================================================== */

const CONFIG = {
  pageSize: 12,

  maximumSearchLength: 500,

  maximumSearchTerms: 10,

  graphWidth: 840,

  graphHeight: 440,

  graphCenterX: 420,

  graphCenterY: 220,

  graphRadiusX: 290,

  graphRadiusY: 145,

  minimumZoom: 0.6,

  maximumZoom: 1.8,

  zoomStep: 0.1,

  maximumGraphNodes: 24,
} as const;


/* ==========================================================
   INTERFACE TYPES
========================================================== */

export interface GenesisDiscoveryProps {
  collection: DiscoveryCollection;

  initialDiscoveryId?: string;

  basePath?: string;
}

type DiscoverySection =
  | "overview"
  | "evidence"
  | "structure"
  | "mathematics"
  | "relationships"
  | "verification";

type Capability =
  keyof ScientificDiscovery["capabilities"];

type GraphPosition = {
  x: number;

  y: number;
};

type GraphNode = {
  structure: DiscoveryStructure;

  position: GraphPosition;
};

type TransferOperation =
  | "invent"
  | "construct"
  | "simulate"
  | "synthesize"
  | "archive";


/* ==========================================================
   SCIENTIFIC INTERFACE DEFINITIONS
========================================================== */

const SECTIONS: {
  id: DiscoverySection;

  title: string;

  number: string;
}[] = [
  {
    id: "overview",
    title: "Overview",
    number: "01",
  },
  {
    id: "evidence",
    title: "Evidence",
    number: "02",
  },
  {
    id: "structure",
    title: "Structure",
    number: "03",
  },
  {
    id: "mathematics",
    title: "Mathematics",
    number: "04",
  },
  {
    id: "relationships",
    title: "Relationships",
    number: "05",
  },
  {
    id: "verification",
    title: "Verification",
    number: "06",
  },
];

const TRANSFERS: {
  operation: TransferOperation;

  title: string;

  description: string;
}[] = [
  {
    operation: "invent",
    title: "Invent",
    description:
      "Explore mechanism transfer and invention hypotheses.",
  },
  {
    operation: "construct",
    title: "Construct",
    description:
      "Generate and manipulate a reference spatial representation.",
  },
  {
    operation: "simulate",
    title: "Simulate",
    description:
      "Inspect available reference experiments and numerical models.",
  },
  {
    operation: "synthesize",
    title: "Synthesize",
    description:
      "Explore integration with other scientific structures.",
  },
  {
    operation: "archive",
    title: "Archive",
    description:
      "Inspect founder-controlled preservation.",
  },
];


/* ==========================================================
   COMMON UTILITIES
========================================================== */

function normalize(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function humanize(value: string): string {
  return value
    .replace(/[-_]/g, " ")
    .replace(
      /\b\w/g,
      (character) => character.toUpperCase(),
    );
}

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return "Unavailable";
  }

  if (
    value !== 0 &&
    (
      Math.abs(value) >= 1e6 ||
      Math.abs(value) < 1e-4
    )
  ) {
    return value.toExponential(4);
  }

  return new Intl.NumberFormat("en-US", {
    maximumSignificantDigits: 8,
  }).format(value);
}

function formatDate(value: string | null): string {
  if (!value) {
    return "Not reported";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toISOString().slice(0, 10);
}

function safeSourceUrl(value: string): string | null {
  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return null;
    }

    if (url.username || url.password) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

function originLabel(origin: KnowledgeOrigin): string {
  switch (origin) {
    case "signal-excerpt":
      return "Source-linked candidate";

    case "scientific-reference":
      return "Scientific reference";

    case "genesis-inference":
      return "Genesis inference";
  }
}

function statusLabel(
  status: ScientificDiscovery["status"],
): string {
  switch (status) {
    case "model-candidate":
      return "Model candidate";

    case "observed":
      return "Signal observation";

    case "unresolved":
      return "Unresolved";
  }
}

function uniqueStrings(
  values: readonly string[],
): string[] {
  return Array.from(new Set(values));
}

function createTransferHref(
  basePath: string,
  operation: TransferOperation,
  discovery: ScientificDiscovery,
): string {
  const query = new URLSearchParams({
    mode: operation,

    discovery: discovery.id,

    revision: discovery.fingerprint,
  });

  return `${basePath}?${query.toString()}#genesis-field`;
}


/* ==========================================================
   CLIENT-SIDE SCIENTIFIC SEARCH

   Searches existing server-generated objects.

   Does not generate new scientific claims.
========================================================== */

function createSearchContent(
  discovery: ScientificDiscovery,
): string {
  return normalize([
    discovery.title,

    discovery.domain,

    discovery.phenomenon,

    discovery.status,

    ...discovery.secondaryPhenomena,

    ...discovery.concepts,

    ...discovery.structures.flatMap(
      (structure) => [
        structure.name,
        structure.role,
        structure.kind,
        ...structure.matchedTerms,
      ],
    ),

    ...discovery.variables.flatMap(
      (variable) => [
        variable.name,
        variable.symbol,
        variable.unit,
        variable.description,
      ],
    ),

    ...discovery.principles.flatMap(
      (principle) => [
        principle.name,
        principle.equation || "",
        principle.description,
      ],
    ),

    ...discovery.evidence.flatMap(
      (evidence) => [
        evidence.publisher,
        evidence.title,
        evidence.summary,
        evidence.observation,
      ],
    ),

    discovery.model?.title || "",

    discovery.model?.equation || "",
  ].join(" "));
}


/* ==========================================================
   SHARED PRESENTATION COMPONENTS
========================================================== */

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
    <header className="gd-section-heading">
      <span className="gd-eyebrow">
        {eyebrow}
      </span>

      <h3>{title}</h3>

      {description && (
        <p>{description}</p>
      )}
    </header>
  );
}

function GlassPanel({
  children,

  className = "",
}: {
  children: ReactNode;

  className?: string;
}) {
  return (
    <section
      className={`gd-glass ${className}`}
    >
      {children}
    </section>
  );
}

function Metric({
  label,

  value,

  detail,
}: {
  label: string;

  value: string | number;

  detail?: string;
}) {
  return (
    <div className="gd-metric">
      <span className="gd-metric-label">
        {label}
      </span>

      <strong>{value}</strong>

      {detail && (
        <span className="gd-muted">
          {detail}
        </span>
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
    <div className="gd-empty">
      <span className="gd-empty-symbol">
        ◇
      </span>

      <h4>{title}</h4>

      <p>{description}</p>
    </div>
  );
}

function ScientificList({
  items,

  empty = "No additional information.",
}: {
  items: readonly string[];

  empty?: string;
}) {
  if (items.length === 0) {
    return (
      <p className="gd-muted">
        {empty}
      </p>
    );
  }

  return (
    <ul className="gd-scientific-list">
      {items.map((item, index) => (
        <li key={`${index}-${item}`}>
          {item}
        </li>
      ))}
    </ul>
  );
}

function Equation({
  value,
}: {
  value: string | null;
}) {
  if (!value) {
    return (
      <div className="gd-notice">
        No governing equation has been assigned.
      </div>
    );
  }

  return (
    <div className="gd-equation">
      <span className="gd-eyebrow">
        Reference equation
      </span>

      <div>{value}</div>
    </div>
  );
}

function OriginMarker({
  origin,
}: {
  origin: KnowledgeOrigin;
}) {
  return (
    <span className="gd-origin">
      <span
        className={`gd-origin-dot gd-origin-${origin}`}
      />

      {originLabel(origin)}
    </span>
  );
}


/* ==========================================================
   DISCOVERY EXPLORER
========================================================== */

function DiscoveryCard({
  discovery,

  selected,

  onSelect,
}: {
  discovery: ScientificDiscovery;

  selected: boolean;

  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className={
        `gd-discovery-card ${
          selected ? "is-selected" : ""
        }`
      }
      aria-pressed={selected}
      onClick={onSelect}
    >
      <div className="gd-card-top">
        <span className="gd-eyebrow">
          {humanize(discovery.domain)}
        </span>

        <span
          className="gd-selection-indicator"
          aria-hidden="true"
        />
      </div>

      <h4>{discovery.title}</h4>

      <p>
        {humanize(discovery.phenomenon)}
      </p>

      <div className="gd-card-bottom">
        <span>
          {statusLabel(discovery.status)}
        </span>

        <span>
          {discovery.structures.length} structures
        </span>
      </div>
    </button>
  );
}


/* ==========================================================
   SCIENTIFIC OVERVIEW
========================================================== */

function DiscoveryOverview({
  discovery,
}: {
  discovery: ScientificDiscovery;
}) {
  const model = discovery.model;

  return (
    <div className="gd-section-stack">
      <GlassPanel>
        <SectionHeading
          eyebrow="Scientific identity"
          title={humanize(discovery.phenomenon)}
          description={
            "A scientific representation derived from the current Signal revision."
          }
        />

        <div className="gd-definition-grid">
          <div>
            <span>Scientific domain</span>

            <strong>
              {humanize(discovery.domain)}
            </strong>
          </div>

          <div>
            <span>Discovery status</span>

            <strong>
              {statusLabel(discovery.status)}
            </strong>
          </div>

          <div>
            <span>Source verification</span>

            <strong>Incomplete</strong>
          </div>

          <div>
            <span>Scientific validation</span>

            <strong>Not established</strong>
          </div>
        </div>

        {discovery.secondaryPhenomena.length > 0 && (
          <div className="gd-subsection">
            <h4>Secondary phenomena</h4>

            <div className="gd-tags">
              {discovery.secondaryPhenomena.map(
                (phenomenon) => (
                  <span key={phenomenon}>
                    {humanize(phenomenon)}
                  </span>
                ),
              )}
            </div>
          </div>
        )}
      </GlassPanel>

      <GlassPanel>
        <SectionHeading
          eyebrow="Scientific abstraction"
          title="Reference model"
        />

        {model ? (
          <>
            <h4 className="gd-model-title">
              {model.title}
            </h4>

            <p className="gd-muted">
              {humanize(model.family)}
            </p>

            <Equation value={model.equation} />

            <div className="gd-definition-grid">
              <div>
                <span>Required variables</span>

                <strong>
                  {model.requiredVariables.length}
                </strong>
              </div>

              <div>
                <span>Unresolved variables</span>

                <strong>
                  {model.missingVariables.length}
                </strong>
              </div>

              <div>
                <span>Source calibration</span>

                <strong>Not established</strong>
              </div>

              <div>
                <span>Executable model</span>

                <strong>Not at Discovery stage</strong>
              </div>
            </div>

            <div className="gd-notice">
              This reference model is introduced by
              Genesis. Its applicability to the
              original scientific system remains
              unverified.
            </div>
          </>
        ) : (
          <EmptyState
            title="No reference model"
            description={
              "The available Signal does not currently support an assigned scientific reference model."
            }
          />
        )}
      </GlassPanel>

      <GlassPanel>
        <SectionHeading
          eyebrow="Knowledge field"
          title="Scientific concepts"
        />

        {discovery.concepts.length > 0 ? (
          <div className="gd-tags">
            {discovery.concepts.map(
              (concept, index) => (
                <span key={`${concept}-${index}`}>
                  {concept}
                </span>
              ),
            )}
          </div>
        ) : (
          <p className="gd-muted">
            No concepts have been extracted.
          </p>
        )}
      </GlassPanel>
    </div>
  );
}


/* ==========================================================
   SCIENTIFIC EVIDENCE

   Source excerpts remain separate from
   Genesis-generated interpretations.
========================================================== */

function DiscoveryEvidenceView({
  discovery,
}: {
  discovery: ScientificDiscovery;
}) {
  return (
    <div className="gd-section-stack">
      <GlassPanel>
        <SectionHeading
          eyebrow="Evidence boundary"
          title="Scientific provenance"
          description={
            "Inspect the source-linked information from which this discovery object was generated."
          }
        />

        <div className="gd-notice">
          Source-linked excerpts are not equivalent
          to independently verified experimental
          evidence. Inspect the original publication
          before accepting a scientific claim.
        </div>
      </GlassPanel>

      {discovery.evidence.length === 0 && (
        <GlassPanel>
          <EmptyState
            title="No source evidence"
            description={
              "No source-linked evidence is available for this discovery."
            }
          />
        </GlassPanel>
      )}

      {discovery.evidence.map((evidence, index) => {
        const sourceUrl =
          safeSourceUrl(evidence.url);

        return (
          <GlassPanel
            key={`${evidence.signalId}-${index}`}
          >
            <div className="gd-card-top">
              <span className="gd-eyebrow">
                Source {String(index + 1).padStart(2, "0")}
              </span>

              <span className="gd-status-text">
                Verification incomplete
              </span>
            </div>

            <h3 className="gd-evidence-title">
              {evidence.title}
            </h3>

            <p className="gd-muted">
              {evidence.publisher || "Publisher unavailable"}
            </p>

            <div className="gd-definition-grid">
              <div>
                <span>Published</span>

                <strong>
                  {formatDate(evidence.publishedAt)}
                </strong>
              </div>

              <div>
                <span>Source updated</span>

                <strong>
                  {formatDate(evidence.updatedAt)}
                </strong>
              </div>
            </div>

            <div className="gd-subsection">
              <h4>Source summary</h4>

              <p className="gd-reading-text">
                {evidence.summary ||
                  "No source summary is available."}
              </p>
            </div>

            <div className="gd-subsection">
              <h4>Source observation</h4>

              <p className="gd-reading-text">
                {evidence.observation ||
                  "No observation excerpt is available."}
              </p>
            </div>

            {sourceUrl ? (
              <a
                className="gd-button"
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Inspect original source ↗
              </a>
            ) : (
              <p className="gd-muted">
                Original source link unavailable.
              </p>
            )}

            <details className="gd-details">
              <summary>
                Evidence identity
              </summary>

              <div className="gd-identity">
                <span>Signal ID</span>

                <code>{evidence.signalId}</code>

                <span>Original ID</span>

                <code>{evidence.originalId}</code>

                <span>Evidence fingerprint</span>

                <code>{evidence.fingerprint}</code>
              </div>
            </details>
          </GlassPanel>
        );
      })}
    </div>
  );
}


/* ==========================================================
   STRUCTURAL GRAPH LAYOUT

   A topological representation only.

   No measured dimensions.
   No reconstructed physical geometry.
========================================================== */

function createGraphNodes(
  structures: DiscoveryStructure[],
): GraphNode[] {
  const items = structures.slice(
    0,
    CONFIG.maximumGraphNodes,
  );

  if (items.length === 1) {
    return [
      {
        structure: items[0],

        position: {
          x: CONFIG.graphCenterX,

          y: CONFIG.graphCenterY,
        },
      },
    ];
  }

  return items.map((structure, index) => {
    const angle =
      -Math.PI / 2 +
      (index / items.length) *
        Math.PI * 2;

    return {
      structure,

      position: {
        x:
          CONFIG.graphCenterX +
          Math.cos(angle) *
            CONFIG.graphRadiusX,

        y:
          CONFIG.graphCenterY +
          Math.sin(angle) *
            CONFIG.graphRadiusY,
      },
    };
  });
}

function shortenLabel(
  value: string,

  maximum = 22,
): string {
  return value.length > maximum
    ? `${value.slice(0, maximum - 1)}…`
    : value;
}


/* ==========================================================
   INTERACTIVE STRUCTURAL EXPLORATION
========================================================== */

function DiscoveryStructureView({
  discovery,
}: {
  discovery: ScientificDiscovery;
}) {
  const [selectedId, setSelectedId] =
    useState<string>(
      discovery.structures[0]?.id || "",
    );

  const [zoom, setZoom] =
    useState<number>(1);

  const [showConnections, setShowConnections] =
    useState(true);

  const nodes = useMemo(
    () => createGraphNodes(discovery.structures),
    [discovery.structures],
  );

  const nodeMap = useMemo(
    () =>
      new Map(
        nodes.map((node) => [
          node.structure.id,
          node,
        ]),
      ),
    [nodes],
  );

  const selected =
    discovery.structures.find(
      (structure) => structure.id === selectedId,
    ) || discovery.structures[0];

  const selectedConnections =
    selected
      ? discovery.connections.filter(
          (connection) =>
            connection.sourceId === selected.id ||
            connection.targetId === selected.id,
        )
      : [];

  const selectedEvidence =
    selected
      ? discovery.evidence.filter(
          (evidence) =>
            selected.evidenceIds.includes(
              evidence.signalId,
            ),
        )
      : [];

  function changeZoom(delta: number) {
    setZoom((current) =>
      Math.min(
        CONFIG.maximumZoom,

        Math.max(
          CONFIG.minimumZoom,

          Number(
            (current + delta).toFixed(2),
          ),
        ),
      ),
    );
  }

  if (nodes.length === 0) {
    return (
      <GlassPanel>
        <EmptyState
          title="Structure unresolved"
          description={
            "No supported structural representation has been generated from this Signal."
          }
        />
      </GlassPanel>
    );
  }

  return (
    <div className="gd-section-stack">
      <GlassPanel className="gd-graph-panel">
        <SectionHeading
          eyebrow="Structural intelligence"
          title="Scientific topology"
          description={
            "Select a structural element to inspect its role, origin and proposed relationships."
          }
        />

        <div className="gd-graph-toolbar">
          <div className="gd-graph-controls">
            <button
              type="button"
              className="gd-small-button"
              aria-label="Zoom out"
              disabled={zoom <= CONFIG.minimumZoom}
              onClick={() =>
                changeZoom(-CONFIG.zoomStep)
              }
            >
              −
            </button>

            <span className="gd-zoom-value">
              {Math.round(zoom * 100)}%
            </span>

            <button
              type="button"
              className="gd-small-button"
              aria-label="Zoom in"
              disabled={zoom >= CONFIG.maximumZoom}
              onClick={() =>
                changeZoom(CONFIG.zoomStep)
              }
            >
              +
            </button>

            <button
              type="button"
              className="gd-small-button"
              onClick={() => setZoom(1)}
            >
              Reset
            </button>
          </div>

          <label className="gd-check-label">
            <input
              type="checkbox"
              checked={showConnections}
              onChange={(event) =>
                setShowConnections(
                  event.target.checked,
                )
              }
            />

            Connections
          </label>
        </div>

        <div className="gd-graph">
          <svg
            viewBox={
              `0 0 ${CONFIG.graphWidth} ${CONFIG.graphHeight}`
            }
            role="group"
            aria-label="Interactive scientific structural topology"
          >
            <g
              transform={
                `translate(${CONFIG.graphCenterX} ${CONFIG.graphCenterY}) ` +
                `scale(${zoom}) ` +
                `translate(${-CONFIG.graphCenterX} ${-CONFIG.graphCenterY})`
              }
            >
              <ellipse
                cx={CONFIG.graphCenterX}
                cy={CONFIG.graphCenterY}
                rx={CONFIG.graphRadiusX}
                ry={CONFIG.graphRadiusY}
                fill="none"
                stroke="rgba(220,230,245,0.08)"
                strokeDasharray="3 9"
              />

              {showConnections &&
                discovery.connections.map(
                  (connection) => {
                    const source = nodeMap.get(
                      connection.sourceId,
                    );

                    const target = nodeMap.get(
                      connection.targetId,
                    );

                    if (!source || !target) {
                      return null;
                    }

                    const active =
                      selected?.id ===
                        connection.sourceId ||
                      selected?.id ===
                        connection.targetId;

                    const dx =
                      target.position.x -
                      source.position.x;

                    const dy =
                      target.position.y -
                      source.position.y;

                    const distance =
                      Math.hypot(dx, dy);

                    if (distance < 1) {
                      return null;
                    }

                    const ux = dx / distance;

                    const uy = dy / distance;

                    const offset = Math.min(
                      32,
                      distance * 0.25,
                    );

                    const x1 =
                      source.position.x +
                      ux * offset;

                    const y1 =
                      source.position.y +
                      uy * offset;

                    const x2 =
                      target.position.x -
                      ux * offset;

                    const y2 =
                      target.position.y -
                      uy * offset;

                    const arrowSize = 8;

                    return (
                      <g key={connection.id}>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={
                            active
                              ? "rgba(225,235,248,0.8)"
                              : "rgba(180,195,215,0.24)"
                          }
                          strokeWidth={
                            active ? 1.6 : 1
                          }
                          strokeDasharray="5 5"
                        />

                        <path
                          d={
                            `M ${x2} ${y2} ` +
                            `L ${x2 - ux * arrowSize - uy * 4} ` +
                            `${y2 - uy * arrowSize + ux * 4} ` +
                            `L ${x2 - ux * arrowSize + uy * 4} ` +
                            `${y2 - uy * arrowSize - ux * 4} Z`
                          }
                          fill={
                            active
                              ? "#d9e2ef"
                              : "#697583"
                          }
                        />

                        <title>
                          {connection.relationship}
                          {" — Reference relationship; not physically verified"}
                        </title>
                      </g>
                    );
                  },
                )}

              {nodes.map((node) => {
                const active =
                  node.structure.id === selected?.id;

                const sourceLinked =
                  node.structure.origin ===
                  "signal-excerpt";

                return (
                  <g
                    key={node.structure.id}
                    className="gd-graph-node"
                    transform={
                      `translate(${node.position.x} ${node.position.y})`
                    }
                    role="button"
                    tabIndex={0}
                    aria-label={node.structure.name}
                    aria-pressed={active}
                    onClick={() =>
                      setSelectedId(
                        node.structure.id,
                      )
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " "
                      ) {
                        event.preventDefault();

                        setSelectedId(
                          node.structure.id,
                        );
                      }
                    }}
                  >
                    <circle
                      r={40}
                      fill="transparent"
                    />

                    <circle
                      r={active ? 31 : 26}
                      fill={
                        active
                          ? "rgba(145,165,190,0.19)"
                          : "rgba(15,20,28,0.82)"
                      }
                      stroke={
                        active
                          ? "#dbe5f1"
                          : "rgba(190,205,225,0.42)"
                      }
                      strokeWidth={active ? 1.6 : 1}
                      strokeDasharray={
                        sourceLinked
                          ? undefined
                          : "4 4"
                      }
                    />

                    <circle
                      r={active ? 6 : 4}
                      fill={
                        active
                          ? "#f2f5fa"
                          : "#a5b3c4"
                      }
                    />

                    <text
                      x={0}
                      y={48}
                      textAnchor="middle"
                      fontSize={12}
                      fill={
                        active
                          ? "#f2f5fa"
                          : "#aab5c4"
                      }
                    >
                      {shortenLabel(
                        node.structure.name,
                      )}
                    </text>

                    <text
                      x={0}
                      y={64}
                      textAnchor="middle"
                      fontSize={9}
                      fill="#84909f"
                    >
                      {humanize(node.structure.kind)}
                    </text>

                    <title>
                      {node.structure.name}
                    </title>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <div className="gd-graph-legend">
          <span>
            <i className="gd-legend-solid" />

            Source-linked candidate
          </span>

          <span>
            <i className="gd-legend-dashed" />

            Scientific reference
          </span>

          <span>
            <i className="gd-legend-line" />

            Reference connection
          </span>
        </div>

        <p className="gd-caption">
          Topological layout only. Node position,
          distance and scale do not represent measured
          physical geometry.
        </p>
      </GlassPanel>

      <div className="gd-structure-grid">
        <GlassPanel>
          <SectionHeading
            eyebrow="Structural elements"
            title="Components"
          />

          <div className="gd-component-list">
            {discovery.structures.map((structure) => (
              <button
                key={structure.id}
                type="button"
                className={
                  `gd-component-button ${
                    selected?.id === structure.id
                      ? "is-selected"
                      : ""
                  }`
                }
                aria-pressed={
                  selected?.id === structure.id
                }
                onClick={() =>
                  setSelectedId(structure.id)
                }
              >
                <strong>{structure.name}</strong>

                <span>
                  {humanize(structure.kind)}
                </span>
              </button>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel>
          <SectionHeading
            eyebrow="Structural inspection"
            title={selected?.name || "Select a component"}
          />

          {selected && (
            <>
              <OriginMarker
                origin={selected.origin}
              />

              <p className="gd-reading-text">
                {selected.role}
              </p>

              <div className="gd-subsection">
                <h4>Matched source terms</h4>

                {selected.matchedTerms.length > 0 ? (
                  <div className="gd-tags">
                    {selected.matchedTerms.map(
                      (term, index) => (
                        <span key={`${term}-${index}`}>
                          {term}
                        </span>
                      ),
                    )}
                  </div>
                ) : (
                  <p className="gd-muted">
                    No matching source terms.
                    This element is a reference
                    representation.
                  </p>
                )}
              </div>

              <div className="gd-subsection">
                <h4>Linked evidence</h4>

                {selectedEvidence.length > 0 ? (
                  selectedEvidence.map(
                    (evidence) => (
                      <p
                        key={evidence.signalId}
                        className="gd-reading-text"
                      >
                        {evidence.title}
                      </p>
                    ),
                  )
                ) : (
                  <p className="gd-muted">
                    No direct evidence association.
                  </p>
                )}
              </div>

              <div className="gd-subsection">
                <h4>Reference connections</h4>

                {selectedConnections.length > 0 ? (
                  <div className="gd-connection-list">
                    {selectedConnections.map(
                      (connection) => {
                        const source =
                          discovery.structures.find(
                            (structure) =>
                              structure.id ===
                              connection.sourceId,
                          );

                        const target =
                          discovery.structures.find(
                            (structure) =>
                              structure.id ===
                              connection.targetId,
                          );

                        return (
                          <div
                            key={connection.id}
                            className="gd-connection"
                          >
                            <strong>
                              {source?.name || "Unknown"}
                              {" → "}
                              {target?.name || "Unknown"}
                            </strong>

                            <p>
                              {connection.relationship}
                            </p>

                            <span className="gd-muted">
                              Physical relationship unverified
                            </span>
                          </div>
                        );
                      },
                    )}
                  </div>
                ) : (
                  <p className="gd-muted">
                    No reference connections.
                  </p>
                )}
              </div>

              <div className="gd-notice">
                Physical geometry has not been verified.
              </div>
            </>
          )}
        </GlassPanel>
      </div>
    </div>
  );
}


/* ==========================================================
   SCIENTIFIC QUANTITY INSPECTION

   The source value and source unit are
   preserved without automatic conversion.
========================================================== */

function QuantityCandidates({
  quantities,
}: {
  quantities: ScientificDiscovery["quantities"];
}) {
  if (quantities.length === 0) {
    return (
      <p className="gd-muted">
        No source quantity candidates.
      </p>
    );
  }

  return (
    <div className="gd-quantity-list">
      {quantities.map((quantity, index) => (
        <div
          key={index}
          className="gd-quantity"
        >
          <div className="gd-quantity-value">
            <strong>
              {formatNumber(quantity.value)}
            </strong>

            <span>
              {quantity.unit ?? "Unit unresolved"}
            </span>
          </div>

          <p className="gd-reading-text">
            {quantity.context}
          </p>

          <span className="gd-caption">
            Source quantity candidate — not a
            validated model parameter.
          </span>
        </div>
      ))}
    </div>
  );
}


/* ==========================================================
   SCIENTIFIC VARIABLE INSPECTION
========================================================== */

function VariableCard({
  variable,

  required,
}: {
  variable: DiscoveryVariable;

  required: boolean;
}) {
  return (
    <details className="gd-variable">
      <summary>
        <div className="gd-variable-symbol">
          {variable.symbol}
        </div>

        <div className="gd-variable-heading">
          <strong>{variable.name}</strong>

          <span>
            {variable.unit}
            {" · "}
            {humanize(variable.role)}
          </span>
        </div>

        <span className="gd-variable-status">
          {variable.status === "source-candidate"
            ? "Source candidate"
            : "Unresolved"}
        </span>
      </summary>

      <div className="gd-variable-body">
        <OriginMarker
          origin={variable.origin}
        />

        <p className="gd-reading-text">
          {variable.description}
        </p>

        <div className="gd-definition-grid">
          <div>
            <span>Assigned value</span>

            <strong>
              {variable.value === null
                ? "Unresolved"
                : formatNumber(variable.value)}
            </strong>
          </div>

          <div>
            <span>Required by reference model</span>

            <strong>
              {required ? "Yes" : "No"}
            </strong>
          </div>

          <div>
            <span>Parameter validation</span>

            <strong>Not established</strong>
          </div>

          <div>
            <span>Reference unit</span>

            <strong>{variable.unit}</strong>
          </div>
        </div>

        <div className="gd-subsection">
          <h4>Source quantity candidates</h4>

          <QuantityCandidates
            quantities={variable.quantityCandidates}
          />
        </div>
      </div>
    </details>
  );
}


/* ==========================================================
   MATHEMATICAL INTELLIGENCE
========================================================== */

function DiscoveryMathematicsView({
  discovery,
}: {
  discovery: ScientificDiscovery;
}) {
  const [variableFilter, setVariableFilter] =
    useState<
      "all" | "required" | "source-candidate"
    >("all");

  const requiredIds = useMemo(
    () =>
      new Set(
        discovery.model?.requiredVariables || [],
      ),
    [discovery.model],
  );

  const variables =
    discovery.variables.filter((variable) => {
      if (variableFilter === "required") {
        return requiredIds.has(variable.id);
      }

      if (
        variableFilter === "source-candidate"
      ) {
        return (
          variable.quantityCandidates.length > 0
        );
      }

      return true;
    });

  return (
    <div className="gd-section-stack">
      <GlassPanel>
        <SectionHeading
          eyebrow="Mathematical intelligence"
          title="Scientific principles"
          description={
            "Inspect reference equations and their assumptions before attempting physical reconstruction."
          }
        />

        {discovery.principles.length === 0 ? (
          <EmptyState
            title="Principle unresolved"
            description={
              "No supported scientific reference principle has been assigned."
            }
          />
        ) : (
          <div className="gd-section-stack">
            {discovery.principles.map(
              (principle) => (
                <article
                  key={principle.id}
                  className="gd-principle"
                >
                  <span className="gd-eyebrow">
                    Scientific reference
                  </span>

                  <h4>{principle.name}</h4>

                  <p className="gd-reading-text">
                    {principle.description}
                  </p>

                  <Equation
                    value={principle.equation}
                  />

                  <div className="gd-subsection">
                    <h4>Assumptions</h4>

                    <ScientificList
                      items={principle.assumptions}
                    />
                  </div>

                  <div className="gd-subsection">
                    <h4>Limitations</h4>

                    <ScientificList
                      items={principle.limitations}
                    />
                  </div>

                  <div className="gd-notice">
                    Applicability to the original
                    scientific system is unverified.
                  </div>
                </article>
              ),
            )}
          </div>
        )}
      </GlassPanel>

      <GlassPanel>
        <SectionHeading
          eyebrow="Parameter architecture"
          title="Scientific variables"
          description={
            "Reference variables remain unresolved until their physical meaning, units and conditions have been established."
          }
        />

        <div className="gd-filter-buttons">
          {([
            ["all", "All variables"],

            ["required", "Required"],

            ["source-candidate", "Source candidates"],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={
                `gd-filter-button ${
                  variableFilter === id
                    ? "is-selected"
                    : ""
                }`
              }
              aria-pressed={variableFilter === id}
              onClick={() =>
                setVariableFilter(id)
              }
            >
              {label}
            </button>
          ))}
        </div>

        <div className="gd-variable-list">
          {variables.map((variable) => (
            <VariableCard
              key={variable.id}
              variable={variable}
              required={
                requiredIds.has(variable.id)
              }
            />
          ))}

          {variables.length === 0 && (
            <EmptyState
              title="No matching variables"
              description={
                "No variables are available under the current filter."
              }
            />
          )}
        </div>
      </GlassPanel>

      <GlassPanel>
        <SectionHeading
          eyebrow="Source quantities"
          title="Extracted numerical information"
          description={
            "Original numerical candidates are displayed without automatic parameter assignment or unit conversion."
          }
        />

        <QuantityCandidates
          quantities={discovery.quantities}
        />
      </GlassPanel>
    </div>
  );
}


/* ==========================================================
   SCIENTIFIC RELATIONSHIP COMPARISON
========================================================== */

function RelationshipComparison({
  relationship,
}: {
  relationship: DiscoveryRelationship;
}) {
  if (relationship.comparison.length === 0) {
    return null;
  }

  return (
    <div className="gd-subsection">
      <h4>Parameter comparison candidates</h4>

      {relationship.comparison.map(
        (comparison, index) => (
          <div
            key={`${comparison.variable}-${index}`}
            className="gd-comparison"
          >
            <h5>{comparison.variable}</h5>

            <div className="gd-comparison-grid">
              <div>
                <span className="gd-eyebrow">
                  Source discovery
                </span>

                <QuantityCandidates
                  quantities={
                    comparison.firstCandidates
                  }
                />
              </div>

              <div>
                <span className="gd-eyebrow">
                  Target discovery
                </span>

                <QuantityCandidates
                  quantities={
                    comparison.secondCandidates
                  }
                />
              </div>
            </div>

            <div className="gd-notice">
              {comparison.unitsConfirmed
                ? "Reported unit strings match."
                : "Reported units remain unresolved or inconsistent."}

              {" "}

              Physical equivalence and experimental
              comparability have not been verified.
            </div>
          </div>
        ),
      )}
    </div>
  );
}


/* ==========================================================
   CROSS-DISCOVERY RELATIONSHIPS
========================================================== */

function DiscoveryRelationshipsView({
  discovery,

  collection,

  onSelectDiscovery,
}: {
  discovery: ScientificDiscovery;

  collection: DiscoveryCollection;

  onSelectDiscovery: (id: string) => void;
}) {
  const discoveryMap = useMemo(
    () =>
      new Map(
        collection.discoveries.map(
          (item) => [item.id, item],
        ),
      ),
    [collection.discoveries],
  );

  const relationships = useMemo(
    () =>
      [...discovery.relationships].sort(
        (first, second) =>
          second.relevanceScore -
          first.relevanceScore,
      ),
    [discovery.relationships],
  );

  return (
    <div className="gd-section-stack">
      <GlassPanel>
        <SectionHeading
          eyebrow="Cross-domain intelligence"
          title="Scientific relationships"
          description={
            "Explore candidate connections between discoveries without treating lexical similarity as physical equivalence."
          }
        />

        <div className="gd-notice">
          Relevance scores are heuristic association
          measures. They are not probabilities of
          scientific truth, confidence intervals or
          experimental validation scores.
        </div>
      </GlassPanel>

      {relationships.length === 0 && (
        <GlassPanel>
          <EmptyState
            title="No relationship candidates"
            description={
              "No relationships passed the current discovery engine's selection conditions."
            }
          />
        </GlassPanel>
      )}

      {relationships.map((relationship) => {
        const otherId =
          relationship.sourceDiscoveryId ===
            discovery.id
            ? relationship.targetDiscoveryId
            : relationship.sourceDiscoveryId;

        const other =
          discoveryMap.get(otherId);

        const source =
          discoveryMap.get(
            relationship.sourceDiscoveryId,
          );

        const target =
          discoveryMap.get(
            relationship.targetDiscoveryId,
          );

        const relevance = Math.max(
          0,
          Math.min(
            1,
            relationship.relevanceScore,
          ),
        );

        return (
          <GlassPanel key={relationship.id}>
            <div className="gd-card-top">
              <span className="gd-eyebrow">
                {humanize(relationship.kind)}
              </span>

              <span className="gd-status-text">
                Hypothesis candidate
              </span>
            </div>

            <h3 className="gd-evidence-title">
              {other?.title ||
                "Related discovery unavailable"}
            </h3>

            <div className="gd-relevance">
              <div>
                <span>
                  Heuristic relevance
                </span>

                <strong>
                  {relevance.toFixed(3)}
                </strong>
              </div>

              <div
                className="gd-relevance-track"
                role="meter"
                aria-label="Heuristic relevance"
                aria-valuemin={0}
                aria-valuemax={1}
                aria-valuenow={relevance}
              >
                <span
                  style={{
                    width: `${relevance * 100}%`,
                  }}
                />
              </div>
            </div>

            <div className="gd-definition-grid">
              <div>
                <span>Source discovery</span>

                <strong>
                  {source?.title ||
                    relationship.sourceDiscoveryId}
                </strong>
              </div>

              <div>
                <span>Target discovery</span>

                <strong>
                  {target?.title ||
                    relationship.targetDiscoveryId}
                </strong>
              </div>
            </div>

            <div className="gd-subsection">
              <h4>Relationship hypothesis</h4>

              <p className="gd-reading-text">
                {relationship.hypothesis}
              </p>
            </div>

            <div className="gd-subsection">
              <h4>Shared concepts</h4>

              {relationship.sharedConcepts.length > 0 ? (
                <div className="gd-tags">
                  {relationship.sharedConcepts.map(
                    (concept) => (
                      <span key={concept}>
                        {concept}
                      </span>
                    ),
                  )}
                </div>
              ) : (
                <p className="gd-muted">
                  No shared lexical concepts.
                </p>
              )}
            </div>

            <div className="gd-subsection">
              <h4>Shared phenomena</h4>

              <ScientificList
                items={
                  relationship.sharedPhenomena.map(
                    humanize,
                  )
                }
              />
            </div>

            <div className="gd-subsection">
              <h4>Shared reference variables</h4>

              <ScientificList
                items={relationship.sharedVariables}
              />
            </div>

            <RelationshipComparison
              relationship={relationship}
            />

            <details className="gd-details">
              <summary>
                Verification requirements
              </summary>

              <ScientificList
                items={
                  relationship.verificationRequirements
                }
              />
            </details>

            {other && (
              <button
                type="button"
                className="gd-button"
                onClick={() =>
                  onSelectDiscovery(other.id)
                }
              >
                Explore related discovery →
              </button>
            )}
          </GlassPanel>
        );
      })}
    </div>
  );
}


/* ==========================================================
   SCIENTIFIC READINESS

   Browser-side presentation of the existing
   discovery object's validation boundaries.
========================================================== */

function DiscoveryVerificationView({
  discovery,
}: {
  discovery: ScientificDiscovery;
}) {
  const model = discovery.model;

  const missingIds = new Set(
    model?.missingVariables || [],
  );

  const missingVariables =
    discovery.variables.filter(
      (variable) =>
        missingIds.has(variable.id),
    );

  const unresolvedIds =
    [...missingIds].filter(
      (id) =>
        !discovery.variables.some(
          (variable) => variable.id === id,
        ),
    );

  const checks = [
    {
      title: "Source reference",

      available: discovery.evidence.some(
        (evidence) =>
          safeSourceUrl(evidence.url) !== null,
      ),

      description:
        "A source link is available for inspection.",
    },

    {
      title: "Structural representation",

      available:
        discovery.structures.length > 0,

      description:
        "Reference structural elements are available.",
    },

    {
      title: "Scientific principle",

      available:
        discovery.principles.length > 0,

      description:
        "A reference scientific principle is available.",
    },

    {
      title: "Reference model",

      available: model !== null,

      description:
        "A candidate mathematical or functional model exists.",
    },

    {
      title: "Required variables resolved",

      available:
        model !== null &&
        model.missingVariables.length === 0,

      description:
        "Required model variables must be resolved and validated.",
    },

    {
      title: "Reference experiment candidate",

      available:
        discovery.capabilities.simulate,

      description:
        "Discovery-stage eligibility only; downstream solver availability must be checked.",
    },

    {
      title: "Independent source verification",

      available: discovery.sourceVerified,

      description:
        "The original scientific evidence requires independent inspection.",
    },

    {
      title: "Scientific validation",

      available:
        discovery.scientificallyValidated,

      description:
        "Physical applicability and experimental reproducibility must be established.",
    },
  ];

  return (
    <div className="gd-section-stack">
      <GlassPanel>
        <SectionHeading
          eyebrow="Critical evaluation"
          title="Scientific readiness"
          description={
            "Inspect available representations and unresolved scientific conditions. Availability is not a validation result."
          }
        />

        <div className="gd-readiness-list">
          {checks.map((check) => (
            <div
              key={check.title}
              className="gd-readiness-row"
            >
              <span
                className={
                  `gd-readiness-dot ${
                    check.available
                      ? "is-available"
                      : ""
                  }`
                }
                aria-hidden="true"
              />

              <div>
                <strong>{check.title}</strong>

                <p>{check.description}</p>
              </div>

              <span className="gd-readiness-status">
                {check.available
                  ? "Available"
                  : "Unresolved"}
              </span>
            </div>
          ))}
        </div>
      </GlassPanel>

      <GlassPanel>
        <SectionHeading
          eyebrow="Model requirements"
          title="Unresolved parameters"
        />

        {!model ? (
          <p className="gd-muted">
            No model has been assigned.
          </p>
        ) : (
          <>
            <div className="gd-metrics gd-metrics-two">
              <Metric
                label="Required"
                value={model.requiredVariables.length}
              />

              <Metric
                label="Unresolved"
                value={model.missingVariables.length}
              />
            </div>

            <ScientificList
              items={[
                ...missingVariables.map(
                  (variable) =>
                    `${variable.name} (${variable.symbol}) — ${variable.unit}`,
                ),

                ...unresolvedIds.map(
                  (id) =>
                    `Missing variable reference: ${id}`,
                ),
              ]}
              empty="No unresolved variable references reported."
            />
          </>
        )}
      </GlassPanel>

      {model && (
        <GlassPanel>
          <SectionHeading
            eyebrow="Model boundary"
            title="Conditions of applicability"
          />

          <div className="gd-subsection">
            <h4>Assumptions</h4>

            <ScientificList
              items={model.assumptions}
            />
          </div>

          <div className="gd-subsection">
            <h4>Limitations</h4>

            <ScientificList
              items={model.limitations}
            />
          </div>
        </GlassPanel>
      )}

      <GlassPanel>
        <SectionHeading
          eyebrow="Scientific investigation"
          title="Unresolved questions"
        />

        <ScientificList
          items={discovery.unresolvedQuestions}
        />
      </GlassPanel>

      <GlassPanel>
        <SectionHeading
          eyebrow="Evidence and reality"
          title="Scientific limitations"
        />

        <ScientificList
          items={discovery.limitations}
        />
      </GlassPanel>
    </div>
  );
}


/* ==========================================================
   CAPABILITY TRANSFER

   Discovery eligibility does not guarantee
   downstream model availability.

   Destination pages must independently
   resolve identity and revision.
========================================================== */

function CapabilityTransfer({
  discovery,

  basePath,
}: {
  discovery: ScientificDiscovery;

  basePath: string;
}) {
  return (
    <GlassPanel>
      <SectionHeading
        eyebrow="Capability transfer"
        title="Continue scientific exploration"
        description={
          "Transfer the selected discovery identity and revision to another Genesis operation."
        }
      />

      <div className="gd-transfer-grid">
        {TRANSFERS.map((transfer) => {
          const available =
            discovery.capabilities[
              transfer.operation
            ];

          return (
            <div
              key={transfer.operation}
              className="gd-transfer"
            >
              <div className="gd-card-top">
                <h4>{transfer.title}</h4>

                <span className="gd-status-text">
                  {available
                    ? "Eligible"
                    : "Unavailable"}
                </span>
              </div>

              <p>{transfer.description}</p>

              {available ? (
                <Link
                  className="gd-transfer-link"
                  href={
                    createTransferHref(
                      basePath,
                      transfer.operation,
                      discovery,
                    )
                  }
                  prefetch={false}
                >
                  Explore →
                </Link>
              ) : (
                <span className="gd-muted">
                  Requirements unresolved
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="gd-caption">
        Eligibility is determined by the Discovery
        engine. Actual availability, revision
        compatibility and scientific constraints
        must be checked by the destination operation.
      </p>
    </GlassPanel>
  );
}


/* ==========================================================
   PORTABLE PRESERVATION

   Creates the Stage 01 discovery snapshot
   using the same SHA-256 payload convention.

   No filesystem write.
   No automatic archive registration.
   No founder approval is inferred.
========================================================== */

async function createPortableDiscoverySnapshot(
  discovery: ScientificDiscovery,
): Promise<string> {
  if (
    typeof window === "undefined" ||
    !window.crypto?.subtle
  ) {
    throw new Error(
      "Secure browser cryptography is unavailable.",
    );
  }

  const portableDiscovery =
    JSON.parse(
      JSON.stringify(discovery),
    ) as ScientificDiscovery;

  const serialized =
    JSON.stringify(portableDiscovery);

  const bytes =
    new TextEncoder().encode(serialized);

  const digest =
    await window.crypto.subtle.digest(
      "SHA-256",
      bytes,
    );

  const fingerprint =
    Array.from(
      new Uint8Array(digest),
    )
      .map(
        (byte) =>
          byte.toString(16).padStart(2, "0"),
      )
      .join("");

  return JSON.stringify(
    {
      format:
        "archenova.genesis.discovery",

      schemaVersion: 1,

      engineVersion:
        discovery.engineVersion,

      exportedAt:
        new Date().toISOString(),

      fingerprint,

      discovery:
        portableDiscovery,
    },
    null,
    2,
  );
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

  try {
    anchor.click();
  } finally {
    anchor.remove();

    window.setTimeout(
      () => URL.revokeObjectURL(url),
      1000,
    );
  }
}

function DiscoveryPreservation({
  discovery,
}: {
  discovery: ScientificDiscovery;
}) {
  const [busy, setBusy] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [snapshot, setSnapshot] =
    useState("");

  async function exportSnapshot(
    action: "download" | "copy",
  ) {
    if (
      busy ||
      !discovery.capabilities.archive
    ) {
      return;
    }

    setBusy(true);

    setMessage("");

    try {
      const content =
        await createPortableDiscoverySnapshot(
          discovery,
        );

      setSnapshot(content);

      if (action === "download") {
        downloadText(
          `genesis-discovery-${discovery.id}-${discovery.fingerprint.slice(0, 12)}.json`,
          content,
        );

        setMessage(
          "Snapshot prepared for download. No archive entry has been registered.",
        );
      } else {
        if (!navigator.clipboard?.writeText) {
          setMessage(
            "Clipboard access unavailable. Copy the snapshot manually.",
          );

          return;
        }

        try {
          await navigator.clipboard.writeText(
            content,
          );

          setMessage(
            "Snapshot copied. Founder archive registration remains a separate VS Code operation.",
          );
        } catch {
          setMessage(
            "Clipboard access denied. Copy the snapshot manually.",
          );
        }
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Snapshot generation failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <GlassPanel>
      <SectionHeading
        eyebrow="Founder-controlled preservation"
        title="Preserve scientific knowledge"
        description={
          "Export the complete selected discovery revision for independent, founder-controlled preservation."
        }
      />

      <div className="gd-notice">
        Exporting a snapshot does not approve or
        register an artifact in the Founder Archive.
        Permanent selection remains a separate
        founder-controlled VS Code operation.
      </div>

      <div className="gd-action-row">
        <button
          type="button"
          className="gd-button"
          disabled={
            busy ||
            !discovery.capabilities.archive
          }
          onClick={() =>
            void exportSnapshot("download")
          }
        >
          {busy
            ? "Preparing snapshot…"
            : "Export discovery JSON"}
        </button>

        <button
          type="button"
          className="gd-button gd-button-secondary"
          disabled={
            busy ||
            !discovery.capabilities.archive
          }
          onClick={() =>
            void exportSnapshot("copy")
          }
        >
          Copy snapshot
        </button>
      </div>

      {!discovery.capabilities.archive && (
        <p className="gd-muted">
          This discovery is not currently eligible
          for archival export.
        </p>
      )}

      {message && (
        <p
          className="gd-feedback"
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      )}

      {snapshot && (
        <details className="gd-details">
          <summary>
            Inspect portable snapshot
          </summary>

          <textarea
            className="gd-snapshot"
            aria-label="Portable discovery snapshot JSON"
            readOnly
            value={snapshot}
            spellCheck={false}
            onFocus={(event) =>
              event.currentTarget.select()
            }
          />
        </details>
      )}
    </GlassPanel>
  );
}


/* ==========================================================
   SELECTED DISCOVERY ENVIRONMENT
========================================================== */

function SelectedDiscovery({
  discovery,

  collection,

  section,

  onSectionChange,

  onSelectDiscovery,

  basePath,
}: {
  discovery: ScientificDiscovery;

  collection: DiscoveryCollection;

  section: DiscoverySection;

  onSectionChange: (
    section: DiscoverySection,
  ) => void;

  onSelectDiscovery: (id: string) => void;

  basePath: string;
}) {
  return (
    <div className="gd-selected-environment">
      <GlassPanel className="gd-selected-header">
        <div className="gd-card-top">
          <span className="gd-eyebrow">
            Selected scientific discovery
          </span>

          <span className="gd-status-text">
            {statusLabel(discovery.status)}
          </span>
        </div>

        <h2>{discovery.title}</h2>

        <p className="gd-selected-domain">
          {humanize(discovery.domain)}
          {" · "}
          {humanize(discovery.phenomenon)}
        </p>

        <div className="gd-metrics">
          <Metric
            label="Structures"
            value={discovery.structures.length}
          />

          <Metric
            label="Variables"
            value={discovery.variables.length}
          />

          <Metric
            label="Relationships"
            value={discovery.relationships.length}
          />
        </div>

        <details className="gd-details">
          <summary>
            Discovery identity and revision
          </summary>

          <div className="gd-identity">
            <span>Discovery ID</span>

            <code>{discovery.id}</code>

            <span>Discovery fingerprint</span>

            <code>{discovery.fingerprint}</code>

            <span>Engine version</span>

            <code>{discovery.engineVersion}</code>

            <span>Schema version</span>

            <code>{discovery.schemaVersion}</code>
          </div>
        </details>
      </GlassPanel>

      <nav
        className="gd-section-navigation"
        aria-label="Scientific discovery sections"
      >
        {SECTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={
              `gd-section-button ${
                section === item.id
                  ? "is-selected"
                  : ""
              }`
            }
            aria-pressed={section === item.id}
            onClick={() =>
              onSectionChange(item.id)
            }
          >
            <span>{item.number}</span>

            <strong>{item.title}</strong>
          </button>
        ))}
      </nav>

      <div className="gd-active-section">
        {section === "overview" && (
          <DiscoveryOverview
            discovery={discovery}
          />
        )}

        {section === "evidence" && (
          <DiscoveryEvidenceView
            discovery={discovery}
          />
        )}

        {section === "structure" && (
          <DiscoveryStructureView
            key={discovery.fingerprint}
            discovery={discovery}
          />
        )}

        {section === "mathematics" && (
          <DiscoveryMathematicsView
            key={discovery.fingerprint}
            discovery={discovery}
          />
        )}

        {section === "relationships" && (
          <DiscoveryRelationshipsView
            discovery={discovery}
            collection={collection}
            onSelectDiscovery={
              onSelectDiscovery
            }
          />
        )}

        {section === "verification" && (
          <DiscoveryVerificationView
            discovery={discovery}
          />
        )}
      </div>

      <CapabilityTransfer
        discovery={discovery}
        basePath={basePath}
      />

      <DiscoveryPreservation
        key={
          `${collection.fingerprint}:${discovery.id}:${discovery.fingerprint}`
        }
        discovery={discovery}
      />
    </div>
  );
}


/* ==========================================================
   MAIN SCIENTIFIC DISCOVERY INTERFACE
========================================================== */

export function GenesisDiscovery({
  collection,

  initialDiscoveryId,

  basePath = "/genesis/",
}: GenesisDiscoveryProps) {
  const [query, setQuery] =
    useState("");

  const [domain, setDomain] =
    useState("all");

  const [phenomenon, setPhenomenon] =
    useState("all");

  const [status, setStatus] =
    useState("all");

  const [operation, setOperation] =
    useState<Capability | "all">("all");

  const [page, setPage] =
    useState(0);

  const [section, setSection] =
    useState<DiscoverySection>("overview");

  const [selectedId, setSelectedId] =
    useState(
      initialDiscoveryId ||
      collection.discoveries[0]?.id ||
      "",
    );

  const [selectionNotice, setSelectionNotice] =
    useState("");

  useEffect(() => {
    const requested =
      initialDiscoveryId
        ? collection.discoveries.find(
            (item) =>
              item.id === initialDiscoveryId,
          )
        : undefined;

    if (initialDiscoveryId && !requested) {
      setSelectionNotice(
        "The requested discovery is unavailable in the current Signal revision.",
      );

      setSelectedId("");

      return;
    }

    setSelectionNotice("");

    if (requested) {
      setSelectedId(requested.id);

      setSection("overview");

      return;
    }

    setSelectedId((current) =>
      collection.discoveries.some(
        (item) => item.id === current,
      )
        ? current
        : collection.discoveries[0]?.id || "",
    );
  }, [
    collection.discoveries,
    initialDiscoveryId,
  ]);

  const domains = useMemo(
    () =>
      uniqueStrings(
        collection.discoveries.map(
          (item) => item.domain,
        ),
      ).sort(),
    [collection.discoveries],
  );

  const phenomena = useMemo(
    () =>
      uniqueStrings(
        collection.discoveries.map(
          (item) => item.phenomenon,
        ),
      ).sort(),
    [collection.discoveries],
  );

  const searchIndex = useMemo(
    () =>
      collection.discoveries.map(
        (discovery) => ({
          discovery,

          title: normalize(discovery.title),

          content:
            createSearchContent(discovery),
        }),
      ),
    [collection.discoveries],
  );

  const filtered = useMemo(() => {
    const terms = uniqueStrings(
      normalize(
        query.slice(
          0,
          CONFIG.maximumSearchLength,
        ),
      )
        .split(/\s+/)
        .filter(Boolean),
    ).slice(
      0,
      CONFIG.maximumSearchTerms,
    );

    return searchIndex
      .filter(({ discovery, content }) => {
        if (
          domain !== "all" &&
          discovery.domain !== domain
        ) {
          return false;
        }

        if (
          phenomenon !== "all" &&
          discovery.phenomenon !== phenomenon
        ) {
          return false;
        }

        if (
          status !== "all" &&
          discovery.status !== status
        ) {
          return false;
        }

        if (
          operation !== "all" &&
          !discovery.capabilities[operation]
        ) {
          return false;
        }

        return terms.every(
          (term) => content.includes(term),
        );
      })
      .map((item) => ({
        ...item,

        score:
          terms.filter(
            (term) =>
              item.title.includes(term),
          ).length * 2,
      }))
      .sort((first, second) => {
        if (terms.length === 0) {
          return 0;
        }

        return (
          second.score -
          first.score ||

          first.discovery.id.localeCompare(
            second.discovery.id,
          )
        );
      })
      .map((item) => item.discovery);
  }, [
    searchIndex,
    query,
    domain,
    phenomenon,
    status,
    operation,
  ]);

  const pageCount = Math.max(
    1,
    Math.ceil(
      filtered.length / CONFIG.pageSize,
    ),
  );

  const currentPage = Math.min(
    page,
    pageCount - 1,
  );

  const visibleDiscoveries =
    filtered.slice(
      currentPage * CONFIG.pageSize,

      (currentPage + 1) * CONFIG.pageSize,
    );

  const selected =
    collection.discoveries.find(
      (item) => item.id === selectedId,
    );

  const selectedOutsideFilter =
    Boolean(
      selected &&
      !filtered.some(
        (item) => item.id === selected.id,
      ),
    );

  function selectDiscovery(id: string) {
    setSelectedId(id);

    setSection("overview");

    setSelectionNotice("");
  }

  function resetFilters() {
    setQuery("");

    setDomain("all");

    setPhenomenon("all");

    setStatus("all");

    setOperation("all");

    setPage(0);
  }

  return (
    <section
      className="gd-root"
      aria-label="Genesis scientific discovery"
    >
      <header className="gd-environment-header">
        <span className="gd-eyebrow">
          01 / Scientific Discovery
        </span>

        <h2>Discover.</h2>

        <p>
          Explore scientific phenomena, examine
          evidence, reveal structural relationships
          and establish the conditions under which
          knowledge can become reproducible capability.
        </p>

        <div className="gd-revision">
          <span>
            Signal revision
          </span>

          <span>
            {formatDate(collection.signalUpdatedAt)}
          </span>
        </div>
      </header>

      {collection.error && (
        <GlassPanel>
          <div
            className="gd-notice"
            role="alert"
          >
            Signal loading reported an error:
            {" "}
            {collection.error}
          </div>
        </GlassPanel>
      )}

      <div className="gd-collection-metrics">
        <Metric
          label="Discoveries"
          value={collection.statistics.discoveries}
        />

        <Metric
          label="Model candidates"
          value={collection.statistics.modelCandidates}
        />

        <Metric
          label="Scientific relationships"
          value={collection.statistics.relationships}
        />

        <Metric
          label="Cross-domain candidates"
          value={
            collection.statistics.crossDomainRelationships
          }
        />
      </div>

      <GlassPanel className="gd-explorer">
        <SectionHeading
          eyebrow="Scientific exploration"
          title="Discovery field"
          description={
            "Search and select a scientific object from the current Signal collection."
          }
        />

        <div className="gd-search">
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="10.5"
              cy="10.5"
              r="6.5"
              stroke="currentColor"
              strokeWidth="1.5"
            />

            <path
              d="M15.5 15.5L21 21"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          <input
            type="search"
            aria-label="Search scientific discoveries"
            placeholder="Search phenomena, principles, equations…"
            value={query}
            maxLength={CONFIG.maximumSearchLength}
            onChange={(event) => {
              setQuery(event.target.value);

              setPage(0);
            }}
          />
        </div>

        <div className="gd-filter-grid">
          <label className="gd-field">
            <span>Scientific domain</span>

            <select
              value={domain}
              onChange={(event) => {
                setDomain(event.target.value);

                setPage(0);
              }}
            >
              <option value="all">
                All domains
              </option>

              {domains.map((item) => (
                <option
                  key={item}
                  value={item}
                >
                  {humanize(item)}
                </option>
              ))}
            </select>
          </label>

          <label className="gd-field">
            <span>Scientific phenomenon</span>

            <select
              value={phenomenon}
              onChange={(event) => {
                setPhenomenon(event.target.value);

                setPage(0);
              }}
            >
              <option value="all">
                All phenomena
              </option>

              {phenomena.map((item) => (
                <option
                  key={item}
                  value={item}
                >
                  {humanize(item)}
                </option>
              ))}
            </select>
          </label>

          <label className="gd-field">
            <span>Discovery status</span>

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);

                setPage(0);
              }}
            >
              <option value="all">
                All statuses
              </option>

              <option value="model-candidate">
                Model candidates
              </option>

              <option value="observed">
                Signal observations
              </option>

              <option value="unresolved">
                Unresolved
              </option>
            </select>
          </label>

          <label className="gd-field">
            <span>Operation eligibility</span>

            <select
              value={operation}
              onChange={(event) => {
                setOperation(
                  event.target.value as
                    Capability | "all",
                );

                setPage(0);
              }}
            >
              <option value="all">
                All operations
              </option>

              <option value="discover">
                Discover
              </option>

              <option value="invent">
                Invent
              </option>

              <option value="construct">
                Construct
              </option>

              <option value="simulate">
                Simulate
              </option>

              <option value="synthesize">
                Synthesize
              </option>

              <option value="archive">
                Archive
              </option>
            </select>
          </label>
        </div>

        <div className="gd-results-header">
          <span aria-live="polite">
            {filtered.length}
            {" of "}
            {collection.discoveries.length}
            {" discoveries"}
          </span>

          <button
            type="button"
            className="gd-text-button"
            onClick={resetFilters}
          >
            Reset filters
          </button>
        </div>

        {visibleDiscoveries.length > 0 ? (
          <div className="gd-discovery-grid">
            {visibleDiscoveries.map(
              (discovery) => (
                <DiscoveryCard
                  key={discovery.id}
                  discovery={discovery}
                  selected={
                    discovery.id === selectedId
                  }
                  onSelect={() =>
                    selectDiscovery(discovery.id)
                  }
                />
              ),
            )}
          </div>
        ) : (
          <EmptyState
            title="No matching discoveries"
            description={
              "Adjust the search or filters to explore the available scientific objects."
            }
          />
        )}

        {pageCount > 1 && (
          <div className="gd-pagination">
            <button
              type="button"
              className="gd-small-button"
              disabled={currentPage === 0}
              onClick={() =>
                setPage(
                  Math.max(0, currentPage - 1),
                )
              }
            >
              ← Previous
            </button>

            <span>
              {currentPage + 1}
              {" / "}
              {pageCount}
            </span>

            <button
              type="button"
              className="gd-small-button"
              disabled={
                currentPage >= pageCount - 1
              }
              onClick={() =>
                setPage(
                  Math.min(
                    pageCount - 1,
                    currentPage + 1,
                  ),
                )
              }
            >
              Next →
            </button>
          </div>
        )}
      </GlassPanel>

      {selectionNotice && (
        <div
          className="gd-notice"
          role="status"
        >
          {selectionNotice}
        </div>
      )}

      {selectedOutsideFilter && (
        <div className="gd-notice">
          The selected discovery is outside the
          current search filters. Its inspection
          remains available below.
        </div>
      )}

      {selected ? (
        <SelectedDiscovery
          key={
            `${selected.id}:${selected.fingerprint}`
          }
          discovery={selected}
          collection={collection}
          section={section}
          onSectionChange={setSection}
          onSelectDiscovery={selectDiscovery}
          basePath={basePath}
        />
      ) : (
        <GlassPanel>
          <EmptyState
            title="Select a scientific discovery"
            description={
              "Choose an available discovery to inspect its evidence, structures, mathematical models and relationships."
            }
          />
        </GlassPanel>
      )}

      <footer className="gd-environment-footer">
        <span>
          Genesis / Scientific Discovery
        </span>

        <span>
          Engine {collection.engineVersion}
        </span>
      </footer>

      <GenesisDiscoveryStyles />
    </section>
  );
}


/* ==========================================================
   SCIENTIFIC INTERFACE STYLES

   Scoped to the Discovery environment.

   Existing GenesisSymbol, page background,
   global design and access control remain
   unchanged.
========================================================== */

function GenesisDiscoveryStyles() {
  return (
    <style jsx global>{`
      .gd-root {
        --gd-text: rgba(244, 247, 251, 0.94);
        --gd-secondary: rgba(218, 226, 238, 0.72);
        --gd-muted: rgba(200, 211, 225, 0.58);
        --gd-border: rgba(235, 244, 251, 0.10);
        --gd-border-active: rgba(235, 244, 251, 0.32);
        --gd-glass: rgba(0, 0, 0, 0.18);
        --gd-radius: 24px;

        display: flex;
        flex-direction: column;
        gap: clamp(24px, 4vw, 52px);

        width: 100%;
        min-width: 0;

        color: var(--gd-text);
        color-scheme: dark;

        padding: clamp(12px, 3vw, 36px) 0
          clamp(28px, 5vw, 64px);

        box-sizing: border-box;
      }

      .gd-root *,
      .gd-root *::before,
      .gd-root *::after {
        box-sizing: border-box;
      }

      .gd-root h2,
      .gd-root h3,
      .gd-root h4,
      .gd-root h5,
      .gd-root p {
        margin: 0;
      }

      .gd-root button,
      .gd-root input,
      .gd-root select,
      .gd-root textarea {
        font: inherit;
      }

      .gd-root button,
      .gd-root a,
      .gd-root summary,
      .gd-root select {
        -webkit-tap-highlight-color: transparent;
      }

      .gd-root button {
        color: inherit;
        cursor: pointer;
      }

      .gd-root button:disabled {
        opacity: 0.38;
        cursor: not-allowed;
      }

      .gd-root button:focus-visible,
      .gd-root a:focus-visible,
      .gd-root input:focus-visible,
      .gd-root select:focus-visible,
      .gd-root summary:focus-visible,
      .gd-root textarea:focus-visible,
      .gd-root .gd-graph-node:focus-visible {
        outline: 2px solid rgba(220, 233, 250, 0.75);
        outline-offset: 4px;
      }

      .gd-root .gd-eyebrow {
        display: block;
        font-size: 10px;
        font-weight: 500;
        line-height: 1.7;
        letter-spacing: 0.17em;
        text-transform: uppercase;
        color: var(--gd-muted);
        overflow-wrap: anywhere;
      }

      .gd-root .gd-muted {
        color: var(--gd-muted);
        font-size: 12px;
        line-height: 1.8;
      }

      .gd-root .gd-caption {
        color: var(--gd-muted);
        font-size: 11px;
        line-height: 1.8;
      }

      .gd-root .gd-reading-text {
        font-size: 14px;
        line-height: 1.95;
        color: var(--gd-secondary);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }

      .gd-root .gd-environment-header {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 18px;

        padding: clamp(12px, 3vw, 32px) 0;
      }

      .gd-root .gd-environment-header h2 {
        font-size: clamp(44px, 7vw, 86px);
        line-height: 1.05;
        font-weight: 300;
        letter-spacing: -0.055em;
      }

      .gd-root .gd-environment-header p {
        max-width: 760px;
        font-size: clamp(14px, 1.5vw, 17px);
        line-height: 1.95;
        color: var(--gd-secondary);
      }

      .gd-root .gd-revision {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        font-size: 11px;
        color: var(--gd-muted);
      }

      .gd-root .gd-glass {
        display: flex;
        flex-direction: column;
        gap: clamp(18px, 2.5vw, 28px);

        min-width: 0;

        padding: clamp(18px, 3vw, 36px);

        border: 1px solid var(--gd-border);
        border-radius: var(--gd-radius);

        background: var(--gd-glass);

        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }

      .gd-root .gd-section-heading {
        display: flex;
        flex-direction: column;
        gap: 9px;
      }

      .gd-root .gd-section-heading h3 {
        font-size: clamp(23px, 3vw, 34px);
        line-height: 1.25;
        font-weight: 400;
        letter-spacing: -0.035em;
        overflow-wrap: anywhere;
      }

      .gd-root .gd-section-heading p {
        max-width: 800px;
        color: var(--gd-secondary);
        font-size: 13px;
        line-height: 1.85;
      }

      .gd-root .gd-collection-metrics {
        display: grid;
        grid-template-columns:
          repeat(4, minmax(0, 1fr));

        gap: 12px;
      }

      .gd-root .gd-metric {
        display: flex;
        flex-direction: column;
        gap: 10px;

        min-width: 0;

        padding: 18px;

        background: rgba(0, 0, 0, 0.10);

        border: 1px solid var(--gd-border);
        border-radius: 17px;
      }

      .gd-root .gd-metric-label {
        color: var(--gd-muted);
        font-size: 11px;
        line-height: 1.6;
      }

      .gd-root .gd-metric strong {
        font-size: clamp(26px, 3vw, 38px);
        line-height: 1.2;
        font-weight: 300;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
      }

      .gd-root .gd-metrics {
        display: grid;
        grid-template-columns:
          repeat(3, minmax(0, 1fr));
        gap: 12px;
      }

      .gd-root .gd-metrics-two {
        grid-template-columns:
          repeat(2, minmax(0, 1fr));
      }

      .gd-root .gd-search {
        display: flex;
        align-items: center;
        gap: 13px;

        min-width: 0;
        min-height: 56px;

        padding: 0 16px;

        border: 1px solid var(--gd-border);
        border-radius: 15px;

        background: rgba(0, 0, 0, 0.14);
        color: var(--gd-muted);
      }

      .gd-root .gd-search svg {
        flex-shrink: 0;
      }

      .gd-root .gd-search:focus-within {
        border-color: var(--gd-border-active);
      }

      .gd-root .gd-search input {
        width: 100%;
        min-width: 0;

        padding: 14px 0;

        background: transparent;
        border: 0;

        font-size: 16px;
        color: var(--gd-text);
      }

      .gd-root .gd-search input::placeholder {
        color: var(--gd-muted);
      }

      .gd-root .gd-filter-grid {
        display: grid;
        grid-template-columns:
          repeat(4, minmax(0, 1fr));

        gap: 12px;
      }

      .gd-root .gd-field {
        display: flex;
        flex-direction: column;
        gap: 9px;

        min-width: 0;
      }

      .gd-root .gd-field > span {
        color: var(--gd-muted);
        font-size: 11px;
      }

      .gd-root .gd-field select {
        width: 100%;
        min-width: 0;
        min-height: 46px;

        padding: 10px;

        border: 1px solid var(--gd-border);
        border-radius: 12px;

        background: rgba(0, 0, 0, 0.22);
        color: var(--gd-text);

        font-size: 16px;
      }

      .gd-root .gd-field select option {
        background: #15171b;
        color: #f1f4f8;
      }

      .gd-root .gd-results-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;

        gap: 12px;

        font-size: 12px;
        color: var(--gd-muted);
      }

      .gd-root .gd-text-button {
        border: 0;
        background: transparent;

        padding: 8px 0;

        color: var(--gd-secondary);
        font-size: 12px;
      }

      .gd-root .gd-discovery-grid {
        display: grid;
        grid-template-columns:
          repeat(3, minmax(0, 1fr));

        gap: 14px;
      }

      .gd-root .gd-discovery-card {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 15px;

        width: 100%;
        min-width: 0;
        min-height: 190px;

        padding: 19px;

        text-align: left;

        border: 1px solid var(--gd-border);
        border-radius: 18px;

        background: rgba(0, 0, 0, 0.12);

        transition:
          background 180ms ease,
          border-color 180ms ease;
      }

      .gd-root .gd-discovery-card:hover,
      .gd-root .gd-discovery-card.is-selected {
        background: rgba(205, 220, 245, 0.045);
        border-color: var(--gd-border-active);
      }

      .gd-root .gd-card-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;

        width: 100%;
        min-width: 0;

        gap: 12px;
      }

      .gd-root .gd-selection-indicator {
        width: 8px;
        height: 8px;
        flex-shrink: 0;

        margin-top: 4px;

        border: 1px solid rgba(220, 233, 250, 0.30);
        border-radius: 50%;
      }

      .gd-root .is-selected .gd-selection-indicator {
        background: #dce7f6;
        border-color: #dce7f6;

        box-shadow:
          0 0 12px rgba(220, 233, 250, 0.28);
      }

      .gd-root .gd-discovery-card h4 {
        font-size: 16px;
        font-weight: 400;
        line-height: 1.6;
        overflow-wrap: anywhere;
      }

      .gd-root .gd-discovery-card p {
        font-size: 12px;
        line-height: 1.6;
        color: var(--gd-muted);
      }

      .gd-root .gd-card-bottom {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;

        width: 100%;

        gap: 8px;
        margin-top: auto;
        padding-top: 13px;

        border-top: 1px solid var(--gd-border);

        color: var(--gd-muted);
        font-size: 10px;
      }

      .gd-root .gd-pagination {
        display: flex;
        justify-content: center;
        align-items: center;

        gap: 16px;

        color: var(--gd-muted);
        font-size: 12px;
      }

      .gd-root .gd-small-button,
      .gd-root .gd-filter-button {
        display: inline-flex;
        justify-content: center;
        align-items: center;

        min-height: 40px;

        padding: 9px 14px;

        border: 1px solid var(--gd-border);
        border-radius: 11px;

        background: rgba(0, 0, 0, 0.14);

        color: var(--gd-secondary);
        font-size: 12px;
      }

      .gd-root .gd-small-button:hover:not(:disabled),
      .gd-root .gd-filter-button:hover,
      .gd-root .gd-filter-button.is-selected {
        border-color: var(--gd-border-active);
        background: rgba(205, 220, 245, 0.045);
        color: var(--gd-text);
      }

      .gd-root .gd-selected-environment {
        display: flex;
        flex-direction: column;

        gap: clamp(20px, 3vw, 36px);

        min-width: 0;
      }

      .gd-root .gd-selected-header h2 {
        max-width: 1050px;

        font-size: clamp(27px, 4vw, 49px);
        font-weight: 350;
        line-height: 1.35;
        letter-spacing: -0.035em;

        overflow-wrap: anywhere;
      }

      .gd-root .gd-selected-domain {
        color: var(--gd-secondary);
        font-size: 13px;
        line-height: 1.8;
      }

      .gd-root .gd-status-text {
        color: var(--gd-muted);
        font-size: 10px;
        line-height: 1.7;
        text-align: right;
      }

      .gd-root .gd-section-navigation {
        display: grid;
        grid-template-columns:
          repeat(6, minmax(0, 1fr));

        gap: 8px;
      }

      .gd-root .gd-section-button {
        display: flex;
        flex-direction: column;
        align-items: flex-start;

        gap: 10px;

        min-width: 0;
        min-height: 80px;

        padding: 14px 12px;

        border: 1px solid transparent;
        border-bottom-color: var(--gd-border);
        border-radius: 12px;

        background: transparent;
        text-align: left;

        transition:
          background 180ms ease,
          border-color 180ms ease;
      }

      .gd-root .gd-section-button span {
        color: var(--gd-muted);
        font-size: 10px;
      }

      .gd-root .gd-section-button strong {
        color: var(--gd-secondary);
        font-size: 12px;
        font-weight: 400;
        overflow-wrap: anywhere;
      }

      .gd-root .gd-section-button:hover,
      .gd-root .gd-section-button.is-selected {
        border-color: var(--gd-border);
        border-bottom-color: rgba(230, 239, 250, 0.7);
        background: rgba(0, 0, 0, 0.12);
      }

      .gd-root .gd-section-button.is-selected strong {
        color: var(--gd-text);
      }

      .gd-root .gd-active-section,
      .gd-root .gd-section-stack {
        display: flex;
        flex-direction: column;

        gap: 20px;

        min-width: 0;
      }

      .gd-root .gd-definition-grid {
        display: grid;
        grid-template-columns:
          repeat(2, minmax(0, 1fr));

        gap: 12px;
      }

      .gd-root .gd-definition-grid > div {
        display: flex;
        flex-direction: column;
        gap: 9px;

        min-width: 0;

        padding: 16px;

        border: 1px solid var(--gd-border);
        border-radius: 13px;

        background: rgba(0, 0, 0, 0.08);
      }

      .gd-root .gd-definition-grid > div > span {
        color: var(--gd-muted);
        font-size: 11px;
        line-height: 1.6;
      }

      .gd-root .gd-definition-grid strong {
        color: var(--gd-text);
        font-size: 13px;
        font-weight: 400;
        line-height: 1.8;
        overflow-wrap: anywhere;
      }

      .gd-root .gd-subsection {
        display: flex;
        flex-direction: column;

        gap: 12px;

        min-width: 0;
        padding-top: 16px;

        border-top: 1px solid var(--gd-border);
      }

      .gd-root .gd-subsection h4 {
        color: var(--gd-text);
        font-size: 14px;
        font-weight: 500;
        line-height: 1.6;
      }

      .gd-root .gd-tags {
        display: flex;
        flex-wrap: wrap;

        gap: 8px;
      }

      .gd-root .gd-tags > span {
        display: inline-flex;

        max-width: 100%;

        padding: 8px 12px;

        border: 1px solid var(--gd-border);
        border-radius: 999px;

        background: rgba(0, 0, 0, 0.10);

        color: var(--gd-secondary);
        font-size: 12px;
        line-height: 1.6;
        overflow-wrap: anywhere;
      }

      .gd-root .gd-model-title {
        font-size: 22px;
        font-weight: 400;
        line-height: 1.5;
      }

      .gd-root .gd-equation {
        display: flex;
        flex-direction: column;

        gap: 22px;

        min-width: 0;

        padding: clamp(22px, 4vw, 44px);

        border: 1px solid var(--gd-border);
        border-radius: 17px;

        background:
          radial-gradient(
            ellipse at center,
            rgba(180, 200, 230, 0.035),
            transparent 75%
          ),
          rgba(0, 0, 0, 0.14);
      }

      .gd-root .gd-equation > div {
        color: rgba(245, 248, 252, 0.97);

        font-family:
          "Cambria Math",
          "STIX Two Math",
          Georgia,
          serif;

        font-size: clamp(23px, 4vw, 40px);
        font-weight: 400;
        line-height: 1.8;
        text-align: center;

        overflow-wrap: anywhere;
      }

      .gd-root .gd-notice {
        padding: 16px 18px;

        border-left: 1px solid rgba(220, 233, 250, 0.34);
        border-radius: 0 10px 10px 0;

        background: rgba(205, 220, 245, 0.025);

        color: var(--gd-secondary);
        font-size: 12px;
        line-height: 1.9;

        overflow-wrap: anywhere;
      }

      .gd-root .gd-evidence-title {
        font-size: clamp(20px, 2.5vw, 29px);
        font-weight: 400;
        line-height: 1.45;
        overflow-wrap: anywhere;
      }

      .gd-root .gd-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        align-self: flex-start;

        min-height: 46px;
        max-width: 100%;

        padding: 12px 20px;

        border: 1px solid rgba(235, 244, 251, 0.20);
        border-radius: 999px;

        background: rgba(210, 225, 245, 0.045);

        color: var(--gd-text);
        text-decoration: none;
        text-align: center;
        font-size: 12px;
        line-height: 1.6;

        transition:
          background 180ms ease,
          border-color 180ms ease;
      }

      .gd-root .gd-button:hover:not(:disabled) {
        background: rgba(210, 225, 245, 0.09);
        border-color: var(--gd-border-active);
      }

      .gd-root .gd-button-secondary {
        background: transparent;
        border-color: var(--gd-border);
      }

      .gd-root .gd-details {
        min-width: 0;

        padding: 14px 0 0;

        border-top: 1px solid var(--gd-border);
      }

      .gd-root .gd-details > summary {
        cursor: pointer;

        padding: 6px 0;

        color: var(--gd-secondary);
        font-size: 12px;
        line-height: 1.8;
      }

      .gd-root .gd-details[open] > summary {
        margin-bottom: 14px;
      }

      .gd-root .gd-identity {
        display: flex;
        flex-direction: column;
        gap: 10px;

        min-width: 0;
      }

      .gd-root .gd-identity > span {
        color: var(--gd-muted);
        font-size: 11px;
      }

      .gd-root .gd-identity > code {
        display: block;

        padding: 12px;

        border: 1px solid var(--gd-border);
        border-radius: 9px;

        background: rgba(0, 0, 0, 0.14);

        color: var(--gd-secondary);
        font-size: 11px;
        line-height: 1.8;

        overflow-wrap: anywhere;
        white-space: pre-wrap;
      }

      .gd-root .gd-graph-toolbar,
      .gd-root .gd-graph-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;

        gap: 10px;
      }

      .gd-root .gd-graph-toolbar {
        justify-content: space-between;
      }

      .gd-root .gd-zoom-value {
        min-width: 46px;

        text-align: center;
        font-size: 12px;
        color: var(--gd-secondary);
      }

      .gd-root .gd-check-label {
        display: inline-flex;
        align-items: center;

        gap: 8px;

        font-size: 12px;
        color: var(--gd-secondary);
      }

      .gd-root .gd-check-label input {
        accent-color: #aebed1;
      }

      .gd-root .gd-graph {
        position: relative;

        width: 100%;
        min-width: 0;

        overflow: hidden;

        border: 1px solid var(--gd-border);
        border-radius: 18px;

        background:
          radial-gradient(
            ellipse at center,
            rgba(130, 155, 185, 0.065),
            transparent 68%
          ),
          rgba(0, 0, 0, 0.12);
      }

      .gd-root .gd-graph svg {
        display: block;

        width: 100%;
        height: auto;

        min-height: 240px;
      }

      .gd-root .gd-graph-node {
        cursor: pointer;
      }

      .gd-root .gd-graph-node:hover circle {
        stroke: rgba(235, 244, 251, 0.9);
      }

      .gd-root .gd-graph-legend {
        display: flex;
        flex-wrap: wrap;

        gap: 14px 22px;

        color: var(--gd-muted);
        font-size: 11px;
      }

      .gd-root .gd-graph-legend > span {
        display: inline-flex;
        align-items: center;
        gap: 8px;
      }

      .gd-root .gd-legend-solid,
      .gd-root .gd-legend-dashed {
        width: 11px;
        height: 11px;

        border: 1px solid rgba(220, 233, 250, 0.65);
        border-radius: 50%;
      }

      .gd-root .gd-legend-dashed {
        border-style: dashed;
      }

      .gd-root .gd-legend-line {
        width: 22px;
        height: 1px;

        border-top:
          1px dashed rgba(220, 233, 250, 0.65);
      }

      .gd-root .gd-structure-grid {
        display: grid;
        grid-template-columns:
          minmax(0, 0.8fr)
          minmax(0, 1.2fr);

        align-items: start;
        gap: 18px;
      }

      .gd-root .gd-component-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .gd-root .gd-component-button {
        display: flex;
        flex-direction: column;
        align-items: flex-start;

        gap: 7px;

        padding: 16px;

        border: 1px solid var(--gd-border);
        border-radius: 12px;

        background: rgba(0, 0, 0, 0.10);
        text-align: left;
      }

      .gd-root .gd-component-button:hover,
      .gd-root .gd-component-button.is-selected {
        border-color: var(--gd-border-active);
        background: rgba(210, 225, 245, 0.045);
      }

      .gd-root .gd-component-button strong {
        font-size: 14px;
        font-weight: 400;
        line-height: 1.6;
      }

      .gd-root .gd-component-button span {
        color: var(--gd-muted);
        font-size: 11px;
      }

      .gd-root .gd-origin {
        display: inline-flex;
        align-items: center;

        gap: 8px;

        color: var(--gd-secondary);
        font-size: 11px;
        line-height: 1.7;
      }

      .gd-root .gd-origin-dot {
        width: 7px;
        height: 7px;
        flex-shrink: 0;

        border: 1px solid rgba(220, 233, 250, 0.7);
        border-radius: 50%;
      }

      .gd-root .gd-origin-signal-excerpt {
        background: rgba(220, 233, 250, 0.7);
      }

      .gd-root .gd-origin-scientific-reference {
        border-style: dashed;
      }

      .gd-root .gd-origin-genesis-inference {
        border-radius: 1px;
        transform: rotate(45deg);
      }

      .gd-root .gd-connection-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .gd-root .gd-connection {
        display: flex;
        flex-direction: column;
        gap: 8px;

        padding: 14px;

        border: 1px solid var(--gd-border);
        border-radius: 12px;
      }

      .gd-root .gd-connection strong {
        font-size: 13px;
        font-weight: 400;
        line-height: 1.7;
      }

      .gd-root .gd-connection p {
        color: var(--gd-secondary);
        font-size: 12px;
        line-height: 1.7;
      }

      .gd-root .gd-principle {
        display: flex;
        flex-direction: column;

        gap: 18px;

        min-width: 0;
      }

      .gd-root .gd-principle > h4 {
        font-size: clamp(20px, 2.5vw, 27px);
        font-weight: 400;
        line-height: 1.4;
      }

      .gd-root .gd-scientific-list {
        display: flex;
        flex-direction: column;
        gap: 10px;

        margin: 0;
        padding: 0;

        list-style: none;
      }

      .gd-root .gd-scientific-list li {
        position: relative;

        padding-left: 17px;

        color: var(--gd-secondary);
        font-size: 13px;
        line-height: 1.85;

        overflow-wrap: anywhere;
      }

      .gd-root .gd-scientific-list li::before {
        position: absolute;

        top: 10px;
        left: 0;

        width: 4px;
        height: 4px;

        border-radius: 50%;
        background: rgba(220, 233, 250, 0.52);

        content: "";
      }

      .gd-root .gd-filter-buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 9px;
      }

      .gd-root .gd-variable-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .gd-root .gd-variable {
        min-width: 0;

        border: 1px solid var(--gd-border);
        border-radius: 15px;

        background: rgba(0, 0, 0, 0.08);
      }

      .gd-root .gd-variable > summary {
        display: flex;
        align-items: center;

        gap: 15px;

        min-width: 0;

        padding: 16px;

        cursor: pointer;
        list-style: none;
      }

      .gd-root .gd-variable > summary::-webkit-details-marker {
        display: none;
      }

      .gd-root .gd-variable > summary::after {
        flex-shrink: 0;

        margin-left: auto;

        color: var(--gd-muted);
        font-size: 17px;

        content: "+";
      }

      .gd-root .gd-variable[open] > summary::after {
        content: "−";
      }

      .gd-root .gd-variable-symbol {
        display: flex;
        align-items: center;
        justify-content: center;

        min-width: 54px;
        min-height: 54px;
        max-width: 100px;

        padding: 7px;

        border: 1px solid var(--gd-border);
        border-radius: 11px;

        font-family: Georgia, serif;
        font-size: 22px;

        overflow-wrap: anywhere;
      }

      .gd-root .gd-variable-heading {
        display: flex;
        flex-direction: column;

        gap: 6px;

        flex: 1;
        min-width: 0;
      }

      .gd-root .gd-variable-heading strong {
        font-size: 14px;
        font-weight: 400;
        line-height: 1.6;
      }

      .gd-root .gd-variable-heading span,
      .gd-root .gd-variable-status {
        color: var(--gd-muted);
        font-size: 11px;
        line-height: 1.6;
      }

      .gd-root .gd-variable-body {
        display: flex;
        flex-direction: column;

        gap: 18px;

        padding: 18px;

        border-top: 1px solid var(--gd-border);
      }

      .gd-root .gd-quantity-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .gd-root .gd-quantity {
        display: flex;
        flex-direction: column;
        gap: 10px;

        min-width: 0;

        padding: 17px;

        border: 1px solid var(--gd-border);
        border-radius: 13px;

        background: rgba(0, 0, 0, 0.10);
      }

      .gd-root .gd-quantity-value {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;

        gap: 10px;
      }

      .gd-root .gd-quantity-value strong {
        font-size: 25px;
        font-weight: 300;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
      }

      .gd-root .gd-quantity-value span {
        color: var(--gd-muted);
        font-size: 12px;
      }

      .gd-root .gd-relevance {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .gd-root .gd-relevance > div:first-child {
        display: flex;
        justify-content: space-between;
        align-items: center;

        gap: 12px;

        color: var(--gd-muted);
        font-size: 12px;
      }

      .gd-root .gd-relevance strong {
        color: var(--gd-text);
        font-weight: 400;
        font-variant-numeric: tabular-nums;
      }

      .gd-root .gd-relevance-track {
        height: 3px;

        overflow: hidden;

        border-radius: 3px;

        background: rgba(220, 233, 250, 0.10);
      }

      .gd-root .gd-relevance-track > span {
        display: block;

        height: 100%;

        border-radius: 3px;

        background: rgba(210, 225, 245, 0.65);
      }

      .gd-root .gd-comparison {
        display: flex;
        flex-direction: column;
        gap: 16px;

        min-width: 0;
      }

      .gd-root .gd-comparison h5 {
        font-size: 16px;
        font-weight: 400;
      }

      .gd-root .gd-comparison-grid {
        display: grid;
        grid-template-columns:
          repeat(2, minmax(0, 1fr));

        gap: 14px;
      }

      .gd-root .gd-comparison-grid > div {
        display: flex;
        flex-direction: column;
        gap: 12px;

        min-width: 0;
      }

      .gd-root .gd-readiness-list {
        display: flex;
        flex-direction: column;
      }

      .gd-root .gd-readiness-row {
        display: grid;
        grid-template-columns:
          10px minmax(0, 1fr) auto;

        align-items: start;

        gap: 14px;

        padding: 18px 0;

        border-bottom: 1px solid var(--gd-border);
      }

      .gd-root .gd-readiness-row:last-child {
        border-bottom: 0;
      }

      .gd-root .gd-readiness-dot {
        width: 8px;
        height: 8px;

        margin-top: 5px;

        border: 1px solid rgba(220, 233, 250, 0.32);
        border-radius: 50%;
      }

      .gd-root .gd-readiness-dot.is-available {
        background: rgba(220, 233, 250, 0.75);
        border-color: rgba(220, 233, 250, 0.75);
      }

      .gd-root .gd-readiness-row strong {
        font-size: 14px;
        font-weight: 400;
        line-height: 1.6;
      }

      .gd-root .gd-readiness-row p {
        margin-top: 7px;

        color: var(--gd-muted);
        font-size: 12px;
        line-height: 1.8;
      }

      .gd-root .gd-readiness-status {
        color: var(--gd-muted);
        font-size: 11px;
        line-height: 1.8;
      }

      .gd-root .gd-transfer-grid {
        display: grid;
        grid-template-columns:
          repeat(3, minmax(0, 1fr));

        gap: 14px;
      }

      .gd-root .gd-transfer {
        display: flex;
        flex-direction: column;
        gap: 14px;

        min-width: 0;
        min-height: 160px;

        padding: 18px;

        border: 1px solid var(--gd-border);
        border-radius: 15px;

        background: rgba(0, 0, 0, 0.08);
      }

      .gd-root .gd-transfer h4 {
        font-size: 18px;
        font-weight: 400;
      }

      .gd-root .gd-transfer p {
        color: var(--gd-secondary);
        font-size: 12px;
        line-height: 1.85;
      }

      .gd-root .gd-transfer-link {
        align-self: flex-start;

        margin-top: auto;
        padding: 8px 0;

        color: var(--gd-text);
        font-size: 12px;
        text-decoration: none;
      }

      .gd-root .gd-transfer-link:hover {
        text-decoration: underline;
        text-underline-offset: 5px;
      }

      .gd-root .gd-action-row {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }

      .gd-root .gd-feedback {
        color: var(--gd-secondary);
        font-size: 12px;
        line-height: 1.85;
      }

      .gd-root .gd-snapshot {
        display: block;

        width: 100%;
        min-height: 240px;

        padding: 15px;

        resize: vertical;

        border: 1px solid var(--gd-border);
        border-radius: 12px;

        background: rgba(0, 0, 0, 0.28);

        color: var(--gd-secondary);

        font-family: monospace;
        font-size: 16px;
        line-height: 1.7;
      }

      .gd-root .gd-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        gap: 14px;

        min-height: 170px;

        padding: 24px;

        text-align: center;
      }

      .gd-root .gd-empty-symbol {
        color: var(--gd-muted);
        font-size: 32px;
        font-weight: 300;
      }

      .gd-root .gd-empty h4 {
        font-size: 17px;
        font-weight: 400;
      }

      .gd-root .gd-empty p {
        max-width: 520px;

        color: var(--gd-muted);
        font-size: 12px;
        line-height: 1.9;
      }

      .gd-root .gd-environment-footer {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;

        gap: 12px;

        padding-top: 22px;

        border-top: 1px solid var(--gd-border);

        color: var(--gd-muted);
        font-size: 10px;
        letter-spacing: 0.08em;
      }

      /* ====================================================
         TABLET
      ==================================================== */

      @media (max-width: 1050px) {
        .gd-root .gd-collection-metrics,
        .gd-root .gd-filter-grid {
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .gd-root .gd-discovery-grid,
        .gd-root .gd-transfer-grid {
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .gd-root .gd-section-navigation {
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
        }
      }

      /* ====================================================
         MOBILE
      ==================================================== */

      @media (max-width: 640px) {
        .gd-root {
          --gd-radius: 19px;

          gap: 24px;
        }

        .gd-root .gd-glass {
          padding: 18px;
          gap: 20px;
        }

        .gd-root .gd-environment-header {
          gap: 15px;
        }

        .gd-root .gd-environment-header h2 {
          font-size: 49px;
        }

        .gd-root .gd-collection-metrics {
          gap: 9px;
        }

        .gd-root .gd-metric {
          padding: 13px;
        }

        .gd-root .gd-metric strong {
          font-size: 27px;
        }

        .gd-root .gd-metrics {
          gap: 7px;
        }

        .gd-root .gd-metrics .gd-metric {
          padding: 12px 9px;
        }

        .gd-root .gd-metrics .gd-metric-label {
          font-size: 10px;
        }

        .gd-root .gd-filter-grid,
        .gd-root .gd-discovery-grid,
        .gd-root .gd-structure-grid,
        .gd-root .gd-comparison-grid,
        .gd-root .gd-transfer-grid {
          grid-template-columns:
            minmax(0, 1fr);
        }

        .gd-root .gd-discovery-card {
          min-height: 155px;
        }

        .gd-root .gd-section-navigation {
          gap: 5px;
        }

        .gd-root .gd-section-button {
          min-height: 68px;

          padding: 12px 8px;
        }

        .gd-root .gd-section-button strong {
          font-size: 11px;
        }

        .gd-root .gd-definition-grid {
          gap: 8px;
        }

        .gd-root .gd-definition-grid > div {
          padding: 12px;
        }

        .gd-root .gd-graph svg {
          min-height: 190px;
        }

        .gd-root .gd-graph-controls {
          gap: 6px;
        }

        .gd-root .gd-graph-controls .gd-small-button {
          padding: 8px 11px;
        }

        .gd-root .gd-variable > summary {
          flex-wrap: wrap;

          gap: 10px;

          padding: 12px;
        }

        .gd-root .gd-variable-symbol {
          min-width: 42px;
          min-height: 42px;

          font-size: 18px;
        }

        .gd-root .gd-variable-status {
          flex-basis: 100%;
          padding-left: 52px;
        }

        .gd-root .gd-variable-body {
          padding: 14px;
        }

        .gd-root .gd-readiness-row {
          grid-template-columns:
            8px minmax(0, 1fr);

          gap: 9px;
        }

        .gd-root .gd-readiness-status {
          grid-column: 2;
        }

        .gd-root .gd-action-row {
          flex-direction: column;
        }

        .gd-root .gd-action-row .gd-button {
          width: 100%;
        }

        .gd-root .gd-pagination {
          gap: 9px;
        }

        .gd-root .gd-pagination .gd-small-button {
          padding: 9px 10px;
        }
      }

      @media (max-width: 360px) {
        .gd-root .gd-glass {
          padding: 14px;
        }

        .gd-root .gd-definition-grid {
          grid-template-columns:
            minmax(0, 1fr);
        }
      }

      /* ====================================================
         REDUCED MOTION
      ==================================================== */

      @media (prefers-reduced-motion: reduce) {
        .gd-root *,
        .gd-root *::before,
        .gd-root *::after {
          transition: none !important;
          animation: none !important;
          scroll-behavior: auto !important;
        }
      }
    `}</style>
  );
}


/* ==========================================================
   EXPORT
========================================================== */

export default GenesisDiscovery;