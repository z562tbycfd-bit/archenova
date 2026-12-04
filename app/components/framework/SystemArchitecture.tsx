"use client";

import {
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

import type {
  EngineeringProject,
} from "../../../lib/framework/types";

import {
  analyzeDependencies,
  analyzeFailurePropagation,
  detectCircularDependencies,
  rankStructuralExposure,
  validateGraph,
  type ArchitectureGraph,
  type ArchitectureEdge,
} from "../../../lib/framework/architecture/engine";

import {
  ARCHITECTURE_FORMAT,
  ARCHITECTURE_SCHEMA_VERSION,
  INTERFACE_KINDS,
  FAILURE_DIRECTIONS,
  INTERFACE_FIELDS,
  createArchitectureInterface,
  parseArchitectureState,
  type ArchitectureInterface,
  type ArchitecturePortableState,
} from "../../../lib/framework/architecture/types";

/* ==========================================================
   ARCHENOVA / FRAMEWORK
   STAGE 04 — SYSTEM ARCHITECTURE INTELLIGENCE
========================================================== */

type ArchitectureTab =
  | "topology"
  | "dependencies"
  | "interfaces"
  | "failure"
  | "traceability";

const TABS: {
  id: ArchitectureTab;
  number: string;
  title: string;
}[] = [
  {
    id: "topology",
    number: "01",
    title: "System Topology",
  },
  {
    id: "dependencies",
    number: "02",
    title: "Dependencies",
  },
  {
    id: "interfaces",
    number: "03",
    title: "Interfaces",
  },
  {
    id: "failure",
    number: "04",
    title: "Failure Analysis",
  },
  {
    id: "traceability",
    number: "05",
    title: "Model Traceability",
  },
];

type Props = {
  project: EngineeringProject;
  interfaces: ArchitectureInterface[];
  onInterfacesChange: (
    interfaces: ArchitectureInterface[]
  ) => void;
};

function getError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unexpected operation error occurred.";
}

/* ==========================================================
   GRAPH CONSTRUCTION

   Provider → Dependent
========================================================== */

function buildDependencyGraph(
  project: EngineeringProject
): ArchitectureGraph {
  const nodes = project.components.map(
    (component) => ({
      id: component.id,
      title:
        component.title.trim() ||
        "Untitled component",
    })
  );

  const edges: ArchitectureEdge[] = [];

  for (const component of project.components) {
    for (
      const providerId of
      new Set(component.dependencyIds)
    ) {
      edges.push({
        id: JSON.stringify([
          "dependency",
          providerId,
          component.id,
        ]),

        sourceId: providerId,
        targetId: component.id,

        kind: "dependency",
        propagatesFailure: true,
      });
    }
  }

  return { nodes, edges };
}

/* ==========================================================
   FAILURE GRAPH

   Declared dependencies and interface
   propagation assumptions remain distinct.
========================================================== */

function buildFailureGraph(
  graph: ArchitectureGraph,
  interfaces: ArchitectureInterface[]
): ArchitectureGraph {
  const edges = [...graph.edges];

  for (const item of interfaces) {
    const forward =
      item.failureDirection === "forward" ||
      item.failureDirection === "bidirectional" ||
      item.failureDirection === "unknown";

    const reverse =
      item.failureDirection === "reverse" ||
      item.failureDirection === "bidirectional" ||
      item.failureDirection === "unknown";

    if (forward) {
      edges.push({
        id: `interface:${item.id}:forward`,

        sourceId: item.sourceId,
        targetId: item.targetId,

        kind: item.kind,
        propagatesFailure: true,
      });
    }

    if (reverse) {
      edges.push({
        id: `interface:${item.id}:reverse`,

        sourceId: item.targetId,
        targetId: item.sourceId,

        kind: item.kind,
        propagatesFailure: true,
      });
    }
  }

  return {
    nodes: graph.nodes,
    edges,
  };
}

/* ==========================================================
   ARCHITECTURE SYMBOL
========================================================== */

function ArchitectureSymbol() {
  const center = 150;

  const points = Array.from(
    { length: 6 },
    (_, index) => {
      const angle =
        (index * Math.PI) / 3;

      return {
        x: center + 94 * Math.cos(angle),
        y: center + 94 * Math.sin(angle),
      };
    }
  );

  return (
    <svg
      className="an-arch__symbol"
      viewBox="0 0 300 300"
      fill="none"
      aria-hidden="true"
    >
      {[55, 94, 125].map((radius) => (
        <circle
          key={radius}
          cx={center}
          cy={center}
          r={radius}
          stroke="currentColor"
          strokeOpacity=".15"
        />
      ))}

      <g className="an-arch__orbit">
        {points.map((point, index) => {
          const next =
            points[(index + 1) % points.length];

          return (
            <g key={index}>
              <line
                x1={center}
                y1={center}
                x2={point.x}
                y2={point.y}
                stroke="currentColor"
                strokeOpacity=".3"
              />

              <line
                x1={point.x}
                y1={point.y}
                x2={next.x}
                y2={next.y}
                stroke="currentColor"
                strokeOpacity=".2"
                strokeDasharray="3 5"
              />

              <circle
                cx={point.x}
                cy={point.y}
                r="13"
                fill="#080808"
                stroke="currentColor"
                strokeOpacity=".6"
              />

              <circle
                cx={point.x}
                cy={point.y}
                r="2.5"
                fill="currentColor"
              />
            </g>
          );
        })}
      </g>

      <path
        d="M150 120 L176 135 L176 165
           L150 180 L124 165 L124 135 Z"
        fill="#101010"
        stroke="currentColor"
      />

      <path
        d="M150 120 V180
           M124 135 L176 165
           M176 135 L124 165"
        stroke="currentColor"
        strokeOpacity=".5"
      />

      <circle
        cx="150"
        cy="150"
        r="5"
        fill="currentColor"
        className="an-arch__core"
      />
    </svg>
  );
}

/* ==========================================================
   TOPOLOGY VISUALIZATION

   Circular layout remains valid even when
   cyclic dependencies are present.
========================================================== */

function TopologyDiagram({
  graph,
  selectedId,
  affectedIds,
  onSelect,
}: {
  graph: ArchitectureGraph;
  selectedId: string;
  affectedIds: Set<string>;
  onSelect: (id: string) => void;
}) {
  const markerId =
    useId().replace(/:/g, "");

  const count = graph.nodes.length;

  if (!count) {
    return (
      <p className="an-arch__empty">
        Register system components in the
        Engineering Workspace.
      </p>
    );
  }

  if (count > 80) {
    return (
      <p className="an-arch__notice">
        The diagram is limited to 80 components
        for visual readability. Structural
        analysis remains available below.
      </p>
    );
  }

  const radius = Math.max(
    180,
    (count * 160) / (2 * Math.PI)
  );

  const size = radius * 2 + 240;
  const center = size / 2;

  const positions = new Map(
    graph.nodes.map((node, index) => {
      const angle =
        (index / count) * Math.PI * 2 -
        Math.PI / 2;

      return [
        node.id,
        {
          x:
            count === 1
              ? center
              : center +
                radius * Math.cos(angle),

          y:
            count === 1
              ? center
              : center +
                radius * Math.sin(angle),
        },
      ] as const;
    })
  );

  return (
    <div className="an-arch__diagram-scroll">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="an-arch__diagram"
        style={{
          minWidth: Math.min(size, 1800),
        }}
        role="group"
        aria-label="Interactive system dependency diagram"
      >
        <defs>
          <marker
            id={markerId}
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="4"
            orient="auto"
          >
            <path
              d="M0 0 L7 4 L0 8"
              fill="none"
              stroke="#999"
            />
          </marker>
        </defs>

        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#777"
          strokeOpacity=".12"
        />

        {graph.edges.map((edge) => {
          const source =
            positions.get(edge.sourceId);

          const target =
            positions.get(edge.targetId);

          if (!source || !target) {
            return null;
          }

          const dx = target.x - source.x;
          const dy = target.y - source.y;

          const length = Math.hypot(dx, dy);

          if (length === 0) {
            return (
              <path
                key={edge.id}
                d={`M${source.x - 25} ${source.y - 18}
                    C${source.x - 65} ${source.y - 90},
                     ${source.x + 65} ${source.y - 90},
                     ${source.x + 25} ${source.y - 18}`}
                fill="none"
                stroke="#aaa"
                markerEnd={`url(#${markerId})`}
              />
            );
          }

          const ux = dx / length;
          const uy = dy / length;

          const offset = Math.min(
            50 / Math.max(Math.abs(ux), 0.001),
            22 / Math.max(Math.abs(uy), 0.001),
            length / 3
          );

          const highlighted =
            affectedIds.has(edge.sourceId) &&
            affectedIds.has(edge.targetId);

          return (
            <line
              key={edge.id}
              x1={source.x + ux * offset}
              y1={source.y + uy * offset}
              x2={target.x - ux * offset}
              y2={target.y - uy * offset}
              stroke={
                highlighted
                  ? "#bcbcbc"
                  : "#555"
              }
              strokeWidth={
                highlighted ? 2 : 1
              }
              strokeDasharray={
                highlighted ? "5 4" : undefined
              }
              markerEnd={`url(#${markerId})`}
            />
          );
        })}

        {graph.nodes.map((node) => {
          const position =
            positions.get(node.id)!;

          const selected =
            selectedId === node.id;

          const affected =
            affectedIds.has(node.id);

          const characters =
            Array.from(node.title);

          const title =
            characters.length > 16
              ? `${characters.slice(0, 15).join("")}…`
              : node.title;

          return (
            <g
              key={node.id}
              transform={
                `translate(${position.x},${position.y})`
              }
              role="button"
              tabIndex={0}
              aria-label={node.title}
              aria-pressed={selected}
              className="an-arch__diagram-node"
              onClick={() => onSelect(node.id)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  event.preventDefault();
                  onSelect(node.id);
                }
              }}
            >
              <title>{node.title}</title>

              <rect
                x="-65"
                y="-24"
                width="130"
                height="48"
                rx="10"
                fill={
                  selected
                    ? "#303030"
                    : affected
                      ? "#1b1b1b"
                      : "#080808"
                }
                stroke={
                  selected
                    ? "#dedede"
                    : affected
                      ? "#999"
                      : "#454545"
                }
                strokeWidth={
                  selected ? 1.6 : 1
                }
              />

              <text
                y="-2"
                fill="#d0d0d0"
                fontSize="10"
                textAnchor="middle"
              >
                {title}
              </text>

              <text
                y="12"
                fill="#999"
                fontSize="8"
                textAnchor="middle"
              >
                {selected
                  ? "SELECTED"
                  : affected
                    ? "POTENTIAL IMPACT"
                    : "COMPONENT"}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ==========================================================
   SYSTEM ARCHITECTURE INTELLIGENCE
========================================================== */

export default function SystemArchitecture({
  project,
  interfaces,
  onInterfacesChange,
}: Props) {
  const [activeTab, setActiveTab] =
    useState<ArchitectureTab>("topology");

  const [selectedId, setSelectedId] =
    useState("");

  const [selectedInterfaceId, setSelectedInterfaceId] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [exposureRanking, setExposureRanking] =
    useState(false);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const selectedComponent =
    project.components.find(
      (item) => item.id === selectedId
    ) ?? project.components[0] ?? null;

  const selectedInterface =
    interfaces.find(
      (item) =>
        item.id === selectedInterfaceId
    ) ?? interfaces[0] ?? null;

  const componentIds = useMemo(
    () =>
      new Set(
        project.components.map(
          (item) => item.id
        )
      ),
    [project.components]
  );

  const unresolvedInterfaces =
    interfaces.filter(
      (item) =>
        !componentIds.has(item.sourceId) ||
        !componentIds.has(item.targetId) ||
        item.sourceId === item.targetId
    );

  const unknownCount =
    interfaces.filter(
      (item) =>
        item.failureDirection === "unknown"
    ).length;

  const graphState = useMemo(() => {
    try {
      const dependencyGraph =
        buildDependencyGraph(project);

      validateGraph(dependencyGraph);

      const failureGraph =
        buildFailureGraph(
          dependencyGraph,
          interfaces
        );

      validateGraph(failureGraph);

      return {
        dependencyGraph,
        failureGraph,
        cycles:
          detectCircularDependencies(
            dependencyGraph
          ),
        error: "",
      };
    } catch (error) {
      return {
        dependencyGraph: null,
        failureGraph: null,
        cycles: [],
        error: getError(error),
      };
    }
  }, [project, interfaces]);

  const dependencyAnalysis = useMemo(
    () => {
      if (
        !selectedComponent ||
        !graphState.dependencyGraph
      ) {
        return null;
      }

      return analyzeDependencies(
        graphState.dependencyGraph,
        selectedComponent.id
      );
    },
    [selectedComponent, graphState]
  );

  const failureAnalysis = useMemo(
    () => {
      if (
        !selectedComponent ||
        !graphState.failureGraph
      ) {
        return null;
      }

      return analyzeFailurePropagation(
        graphState.failureGraph,
        selectedComponent.id
      );
    },
    [selectedComponent, graphState]
  );

  const rankings = useMemo(() => {
    if (
      !exposureRanking ||
      activeTab !== "failure" ||
      !graphState.failureGraph
    ) {
      return [];
    }

    return rankStructuralExposure(
      graphState.failureGraph
    );
  }, [
    exposureRanking,
    activeTab,
    graphState,
  ]);

  const affectedIds = useMemo(
    () =>
      new Set(
        failureAnalysis?.affected.map(
          (item) => item.componentId
        ) ?? []
      ),
    [failureAnalysis]
  );

  function componentName(id: string) {
    return (
      project.components.find(
        (item) => item.id === id
      )?.title.trim() ||
      id
    );
  }

  function renderComponentList(
    ids: string[]
  ) {
    if (!ids.length) {
      return (
        <p>No registered relationships.</p>
      );
    }

    return (
      <div className="an-arch__relationship-list">
        {ids.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setSelectedId(id)}
          >
            <strong>{componentName(id)}</strong>
            <code>{id}</code>
          </button>
        ))}
      </div>
    );
  }

  /* ========================================================
     INTERFACE OPERATIONS
  ======================================================== */

  const addInterface = () => {
    if (project.components.length < 2) {
      setMessage(
        "At least two components are required."
      );

      return;
    }

    if (interfaces.length >= 5000) {
      setMessage(
        "The interface limit has been reached."
      );

      return;
    }

    try {
      const source =
        selectedComponent ??
        project.components[0];

      const target =
        project.components.find(
          (item) => item.id !== source.id
        )!;

      const item =
        createArchitectureInterface(
          source.id,
          target.id
        );

      onInterfacesChange([
        ...interfaces,
        item,
      ]);

      setSelectedInterfaceId(item.id);
      setActiveTab("interfaces");

      setMessage(
        "Interface working record created."
      );
    } catch (error) {
      setMessage(getError(error));
    }
  };

  const updateInterface = (
    patch: Partial<ArchitectureInterface>
  ) => {
    if (!selectedInterface) return;

    onInterfacesChange(
      interfaces.map((item) =>
        item.id === selectedInterface.id
          ? {
              ...item,
              ...patch,
              updatedAt:
                new Date().toISOString(),
            }
          : item
      )
    );
  };

  const deleteInterface = () => {
    if (!selectedInterface) return;

    if (
      !window.confirm(
        "Delete this interface record?"
      )
    ) {
      return;
    }

    onInterfacesChange(
      interfaces.filter(
        (item) =>
          item.id !== selectedInterface.id
      )
    );

    setSelectedInterfaceId("");
    setMessage("Interface deleted.");
  };

  /* ========================================================
     PORTABLE ARCHITECTURE STATE
  ======================================================== */

  const exportArchitecture = () => {
    try {
      if (unresolvedInterfaces.length) {
        throw new Error(
          "Resolve invalid interface references before export."
        );
      }

      const state: ArchitecturePortableState = {
        format: ARCHITECTURE_FORMAT,

        schemaVersion:
          ARCHITECTURE_SCHEMA_VERSION,

        projectId: project.id,
        projectVersion: project.version,

        exportedAt:
          new Date().toISOString(),

        interfaces,
      };

      const source =
        JSON.stringify(state, null, 2);

      parseArchitectureState(
        source,
        project.id,
        [...componentIds]
      );

      const blob = new Blob(
        [source],
        {
          type:
            "application/json;charset=utf-8",
        }
      );

      const url =
        URL.createObjectURL(blob);

      const anchor =
        document.createElement("a");

      anchor.href = url;

      anchor.download =
        `${project.id}-architecture-v${project.version}.json`;

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        1000
      );

      setMessage(
        "Architecture export requested. Preserve it together with the engineering project."
      );
    } catch (error) {
      setMessage(getError(error));
    }
  };

  const importArchitecture = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setMessage(
        "Import rejected. Maximum file size is 10 MB."
      );

      return;
    }

    try {
      const restored =
        parseArchitectureState(
          await file.text(),
          project.id,
          [...componentIds]
        );

      const versionWarning =
        restored.projectVersion !==
        project.version
          ? "\n\nProject versions differ. Review all interface assumptions before relying on the restored architecture."
          : "";

      if (
        !window.confirm(
          "Replace the current interface registry?" +
            versionWarning
        )
      ) {
        return;
      }

      onInterfacesChange(
        restored.interfaces
      );

      setSelectedInterfaceId("");

      setMessage(
        "Architecture restored. Physical validity has not been evaluated."
      );
    } catch (error) {
      setMessage(
        `Import rejected: ${getError(error)}`
      );
    }
  };

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <section
      className="an-arch"
      id="framework-system-architecture"
      aria-labelledby="an-arch-title"
    >
      <header className="an-arch__intro">
        <ArchitectureSymbol />

        <span className="an-arch__eyebrow">
          ARCHENOVA / SYSTEM ENGINEERING
        </span>

        <h2 id="an-arch-title">
          System Architecture Intelligence.
        </h2>

        <p className="an-arch__statement">
          Understand the whole.
        </p>

        <p className="an-arch__lead">
          Reveal structural dependencies,
          inspect engineering interfaces,
          identify circular relationships,
          and evaluate potential failure
          propagation across interconnected
          systems.
        </p>
      </header>

      {/* SYSTEM METRICS */}

      <div className="an-arch__metrics">
        <div className="an-arch__glass">
          <strong>
            {project.components.length}
          </strong>
          <span>COMPONENTS</span>
        </div>

        <div className="an-arch__glass">
          <strong>
            {graphState.dependencyGraph
              ?.edges.length ?? "—"}
          </strong>
          <span>DEPENDENCIES</span>
        </div>

        <div className="an-arch__glass">
          <strong>{interfaces.length}</strong>
          <span>INTERFACES</span>
        </div>

        <div className="an-arch__glass">
          <strong>
            {graphState.error
              ? "—"
              : graphState.cycles.length}
          </strong>
          <span>CYCLIC GROUPS</span>
        </div>
      </div>

      {/* NAVIGATION */}

      <nav
        className="an-arch__tabs"
        aria-label="System architecture functions"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={
              activeTab === tab.id
                ? "is-active"
                : ""
            }
            aria-pressed={
              activeTab === tab.id
            }
            onClick={() => {
              setActiveTab(tab.id);
              setMessage("");
            }}
          >
            <small>{tab.number}</small>
            <strong>{tab.title}</strong>
          </button>
        ))}
      </nav>

      {graphState.error && (
        <p
          className="an-arch__notice"
          role="alert"
        >
          Analysis unavailable:{" "}
          {graphState.error}
        </p>
      )}

      {/* COMPONENT SELECTION */}

      {project.components.length > 0 && (
        <div className="an-arch__glass an-arch__selection">
          <label className="an-arch__field">
            <strong>
              Selected system component
            </strong>

            <select
              value={
                selectedComponent?.id ?? ""
              }
              onChange={(event) =>
                setSelectedId(
                  event.target.value
                )
              }
            >
              {project.components.map(
                (component) => (
                  <option
                    key={component.id}
                    value={component.id}
                  >
                    {component.title.trim() ||
                      component.id}
                  </option>
                )
              )}
            </select>
          </label>
        </div>
      )}

      {/* ==================================================
          SYSTEM TOPOLOGY
      ================================================== */}

      {activeTab === "topology" && (
        <div className="an-arch__glass an-arch__panel">
          <span className="an-arch__eyebrow">
            LIVE DEPENDENCY TOPOLOGY
          </span>

          <h3>
            The structure of capability.
          </h3>

          <p>
            Generated from the dependencies
            registered in the current
            Engineering Project.
            Arrows indicate provider-to-dependent
            relationships.
          </p>

          {graphState.dependencyGraph && (
            <TopologyDiagram
              graph={
                graphState.dependencyGraph
              }
              selectedId={
                selectedComponent?.id ?? ""
              }
              affectedIds={new Set<string>()}
              onSelect={setSelectedId}
            />
          )}

          {selectedComponent && (
            <div className="an-arch__detail">
              <h4>
                {componentName(
                  selectedComponent.id
                )}
              </h4>

              <code>
                {selectedComponent.id}
              </code>

              <span className="an-arch__eyebrow">
                REQUIRED FUNCTION
              </span>

              <p>
                {selectedComponent.function ||
                  "Not documented."}
              </p>

              <span className="an-arch__eyebrow">
                OPERATING ENVELOPE
              </span>

              <p>
                {selectedComponent.operatingEnvelope ||
                  "Not documented."}
              </p>

              <span className="an-arch__eyebrow">
                DOCUMENTED INTERFACES
              </span>

              <p>
                {selectedComponent.interfaces ||
                  "Not documented."}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ==================================================
          DEPENDENCY INTELLIGENCE
      ================================================== */}

      {activeTab === "dependencies" && (
        <div className="an-arch__glass an-arch__panel">
          <span className="an-arch__eyebrow">
            STRUCTURAL DEPENDENCY ANALYSIS
          </span>

          <h3>
            Reveal the architecture of dependence.
          </h3>

          {dependencyAnalysis ? (
            <div className="an-arch__grid">
              <div className="an-arch__detail">
                <h4>Direct upstream</h4>

                {renderComponentList(
                  dependencyAnalysis.directUpstream
                )}
              </div>

              <div className="an-arch__detail">
                <h4>Direct downstream</h4>

                {renderComponentList(
                  dependencyAnalysis.directDownstream
                )}
              </div>

              <div className="an-arch__detail">
                <h4>All upstream dependencies</h4>

                {renderComponentList(
                  dependencyAnalysis.allUpstream
                )}
              </div>

              <div className="an-arch__detail">
                <h4>All downstream dependents</h4>

                {renderComponentList(
                  dependencyAnalysis.allDownstream
                )}
              </div>
            </div>
          ) : (
            <p>
              No analyzable component selected.
            </p>
          )}

          <div className="an-arch__detail">
            <span className="an-arch__eyebrow">
              CIRCULAR DEPENDENCY DETECTION
            </span>

            <h4>
              Strongly connected components
            </h4>

            {graphState.error ? (
              <p>
                Circular dependency analysis
                unavailable.
              </p>
            ) : graphState.cycles.length === 0 ? (
              <p>
                No cyclic groups detected in
                the registered dependency graph.
              </p>
            ) : (
              graphState.cycles.map(
                (group, index) => (
                  <div
                    key={JSON.stringify(group)}
                    className="an-arch__cycle"
                  >
                    <strong>
                      CYCLIC GROUP {index + 1}
                    </strong>

                    {renderComponentList(group)}
                  </div>
                )
              )
            )}

            <p className="an-arch__disclaimer">
              A cyclic group is not necessarily
              a design defect. Feedback control,
              coupled physical processes, and
              intentional mutual dependencies
              require domain-specific evaluation.
            </p>
          </div>
        </div>
      )}

      {/* ==================================================
          INTERFACE ARCHITECTURE
      ================================================== */}

      {activeTab === "interfaces" && (
        <div className="an-arch__glass an-arch__panel">
          <span className="an-arch__eyebrow">
            ENGINEERING INTERFACE REGISTRY
          </span>

          <h3>
            Define what crosses system boundaries.
          </h3>

          <p>
            Register physical and informational
            connections explicitly. Interface
            values are specifications, not
            measured evidence.
          </p>

          <button
            type="button"
            className="an-arch__button"
            disabled={
              project.components.length < 2
            }
            onClick={addInterface}
          >
            + ADD INTERFACE
          </button>

          {project.components.length < 2 && (
            <p>
              Create at least two system
              components first.
            </p>
          )}

          {interfaces.length > 0 && (
            <label className="an-arch__field">
              <strong>Interface record</strong>

              <select
                value={
                  selectedInterface?.id ?? ""
                }
                onChange={(event) =>
                  setSelectedInterfaceId(
                    event.target.value
                  )
                }
              >
                {interfaces.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.title.trim() ||
                      `${componentName(item.sourceId)} → ${componentName(item.targetId)}`}
                  </option>
                ))}
              </select>
            </label>
          )}

          {selectedInterface && (
            <div className="an-arch__detail">
              <code>
                {selectedInterface.id}
              </code>

              <div className="an-arch__grid">
                <label className="an-arch__field">
                  <strong>
                    Source component
                  </strong>

                  <select
                    value={
                      selectedInterface.sourceId
                    }
                    onChange={(event) =>
                      updateInterface({
                        sourceId:
                          event.target.value,
                      })
                    }
                  >
                    <option value="">
                      Select component
                    </option>

                    {project.components.map(
                      (component) => (
                        <option
                          key={component.id}
                          value={component.id}
                          disabled={
                            component.id ===
                            selectedInterface.targetId
                          }
                        >
                          {componentName(
                            component.id
                          )}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="an-arch__field">
                  <strong>
                    Target component
                  </strong>

                  <select
                    value={
                      selectedInterface.targetId
                    }
                    onChange={(event) =>
                      updateInterface({
                        targetId:
                          event.target.value,
                      })
                    }
                  >
                    <option value="">
                      Select component
                    </option>

                    {project.components.map(
                      (component) => (
                        <option
                          key={component.id}
                          value={component.id}
                          disabled={
                            component.id ===
                            selectedInterface.sourceId
                          }
                        >
                          {componentName(
                            component.id
                          )}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="an-arch__field">
                  <strong>
                    Interface classification
                  </strong>

                  <select
                    value={
                      selectedInterface.kind
                    }
                    onChange={(event) =>
                      updateInterface({
                        kind:
                          event.target.value as
                            ArchitectureInterface["kind"],
                      })
                    }
                  >
                    {INTERFACE_KINDS.map(
                      (kind) => (
                        <option
                          key={kind}
                          value={kind}
                        >
                          {kind.toUpperCase()}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="an-arch__field">
                  <strong>
                    Failure propagation assumption
                  </strong>

                  <select
                    value={
                      selectedInterface.failureDirection
                    }
                    onChange={(event) =>
                      updateInterface({
                        failureDirection:
                          event.target.value as
                            ArchitectureInterface["failureDirection"],
                      })
                    }
                  >
                    {FAILURE_DIRECTIONS.map(
                      (direction) => (
                        <option
                          key={direction}
                          value={direction}
                        >
                          {direction.toUpperCase()}
                        </option>
                      )
                    )}
                  </select>
                </label>
              </div>

              <div className="an-arch__fields">
                {INTERFACE_FIELDS.map(
                  (field) => (
                    <label
                      key={field.key}
                      className="an-arch__field"
                    >
                      <strong>
                        {field.label}
                      </strong>

                      {field.multiline ? (
                        <textarea
                          rows={4}
                          value={
                            selectedInterface[
                              field.key
                            ]
                          }
                          onChange={(event) =>
                            updateInterface({
                              [field.key]:
                                event.target.value,
                            })
                          }
                        />
                      ) : (
                        <input
                          value={
                            selectedInterface[
                              field.key
                            ]
                          }
                          onChange={(event) =>
                            updateInterface({
                              [field.key]:
                                event.target.value,
                            })
                          }
                        />
                      )}
                    </label>
                  )
                )}
              </div>

              <p className="an-arch__disclaimer">
                Unknown propagation is treated
                conservatively as bidirectional.
                Declared component dependencies
                remain potential failure paths
                regardless of interface settings.
              </p>

              <button
                type="button"
                className="an-arch__button"
                onClick={deleteInterface}
              >
                DELETE INTERFACE
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================================================
          FAILURE PROPAGATION
      ================================================== */}

      {activeTab === "failure" && (
        <div className="an-arch__glass an-arch__panel">
          <span className="an-arch__eyebrow">
            STRUCTURAL FAILURE PROPAGATION
          </span>

          <h3>
            Understand what may be affected.
          </h3>

          <p>
            Select a component as a hypothetical
            failure origin. The analysis follows
            registered dependency paths and
            declared interface propagation
            assumptions.
          </p>

          {unknownCount > 0 && (
            <p className="an-arch__notice">
              {unknownCount} interface(s) have
              unknown propagation behavior.
              Bidirectional propagation is
              assumed for these connections.
            </p>
          )}

          {failureAnalysis &&
          graphState.failureGraph ? (
            <>
              <div className="an-arch__metrics">
                <div className="an-arch__detail">
                  <strong>
                    {failureAnalysis.affected.length - 1}
                  </strong>
                  <span>POTENTIAL DOWNSTREAM IMPACTS</span>
                </div>

                <div className="an-arch__detail">
                  <strong>
                    {failureAnalysis.unaffectedIds.length}
                  </strong>
                  <span>OUTSIDE REGISTERED PATHS</span>
                </div>

                <div className="an-arch__detail">
                  <strong>
                    {(
                      failureAnalysis.exposureRatio *
                      100
                    ).toFixed(1)}
                    %
                  </strong>
                  <span>STRUCTURAL EXPOSURE</span>
                </div>
              </div>

              <TopologyDiagram
                graph={
                  graphState.failureGraph
                }
                selectedId={
                  failureAnalysis.originId
                }
                affectedIds={affectedIds}
                onSelect={setSelectedId}
              />

              <div className="an-arch__detail">
                <h4>
                  Potential propagation paths
                </h4>

                {failureAnalysis.affected.length === 1 && (
                  <p>
                    No additional components
                    are reachable through the
                    registered propagation paths.
                  </p>
                )}

                {failureAnalysis.affected
                  .filter(
                    (item) => item.distance > 0
                  )
                  .map((item) => (
                    <article
                      key={item.componentId}
                      className="an-arch__path"
                    >
                      <strong>
                        {componentName(
                          item.componentId
                        )}
                      </strong>

                      <small>
                        {item.distance} connection(s)
                      </small>

                      <p>
                        {item.path
                          .map(componentName)
                          .join(" → ")}
                      </p>
                    </article>
                  ))}
              </div>

              <div className="an-arch__detail">
                <h4>
                  Outside registered propagation paths
                </h4>

                {renderComponentList(
                  failureAnalysis.unaffectedIds
                )}
              </div>

              <button
                type="button"
                className="an-arch__button"
                aria-expanded={exposureRanking}
                onClick={() =>
                  setExposureRanking(
                    (current) => !current
                  )
                }
              >
                {exposureRanking
                  ? "HIDE STRUCTURAL EXPOSURE"
                  : "EVALUATE ALL COMPONENTS"}
              </button>

              {exposureRanking && (
                <div className="an-arch__table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Component</th>
                        <th>Downstream</th>
                        <th>Exposure</th>
                      </tr>
                    </thead>

                    <tbody>
                      {rankings.map((item) => (
                        <tr key={item.componentId}>
                          <td>
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedId(
                                  item.componentId
                                )
                              }
                            >
                              {item.title}
                            </button>
                          </td>

                          <td>
                            {item.downstreamCount}
                          </td>

                          <td>
                            {(
                              item.exposureRatio *
                              100
                            ).toFixed(1)}
                            %
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <p>
              No valid failure analysis
              is currently available.
            </p>
          )}

          {selectedComponent && (
            <div className="an-arch__grid">
              <div className="an-arch__detail">
                <h4>Documented failure modes</h4>

                <p>
                  {selectedComponent.failureModes ||
                    "Not documented."}
                </p>
              </div>

              <div className="an-arch__detail">
                <h4>Safety constraints</h4>

                <p>
                  {selectedComponent.safetyConstraints ||
                    "Not documented."}
                </p>
              </div>

              <div className="an-arch__detail">
                <h4>Recovery strategy</h4>

                <p>
                  {selectedComponent.recoveryStrategy ||
                    "Not documented."}
                </p>
              </div>
            </div>
          )}

          <p className="an-arch__disclaimer">
            Structural exposure includes the
            hypothetical failure origin.
            Reachability is not failure probability,
            confirmed functional loss, or evidence
            of safety. Redundancy, timing, common
            causes, and conditional physical behavior
            are not simulated.
          </p>
        </div>
      )}

      {/* ==================================================
          MATHEMATICAL MODEL TRACEABILITY
      ================================================== */}

      {activeTab === "traceability" && (
        <div className="an-arch__glass an-arch__panel">
          <span className="an-arch__eyebrow">
            MATHEMATICAL AND PHYSICAL FOUNDATIONS
          </span>

          <h3>
            Connect components to governing models.
          </h3>

          {selectedComponent ? (
            <>
              <div className="an-arch__detail">
                <h4>
                  Related requirements
                </h4>

                {selectedComponent.requirementIds.length === 0 && (
                  <p>
                    No requirements linked.
                  </p>
                )}

                {selectedComponent.requirementIds.map(
                  (id) => {
                    const requirement =
                      project.requirements.find(
                        (item) => item.id === id
                      );

                    return (
                      <article
                        key={id}
                        className="an-arch__path"
                      >
                        <strong>
                          {requirement?.title ||
                            id}
                        </strong>

                        <code>{id}</code>

                        <p>
                          {requirement
                            ? `${requirement.targetValue} ${requirement.unit}`
                            : "Unresolved requirement reference."}
                        </p>

                        <p>
                          {requirement?.acceptanceCriteria}
                        </p>
                      </article>
                    );
                  }
                )}
              </div>

              <div className="an-arch__detail">
                <h4>
                  Supporting mathematical models
                </h4>

                {selectedComponent.modelIds.length === 0 && (
                  <p>
                    No mathematical models linked.
                  </p>
                )}

                {selectedComponent.modelIds.map(
                  (id) => {
                    const model =
                      project.models.find(
                        (item) => item.id === id
                      );

                    return (
                      <article
                        key={id}
                        className="an-arch__model"
                      >
                        <h4>
                          {model?.title || id}
                        </h4>

                        <code>{id}</code>

                        {model ? (
                          <>
                            <span className="an-arch__eyebrow">
                              FORMULATION
                            </span>

                            <pre>
                              {model.formulation ||
                                "Not documented."}
                            </pre>

                            <span className="an-arch__eyebrow">
                              VARIABLES
                            </span>

                            <p>
                              {model.variables ||
                                "Not documented."}
                            </p>

                            <span className="an-arch__eyebrow">
                              ASSUMPTIONS
                            </span>

                            <p>
                              {model.assumptions ||
                                "Not documented."}
                            </p>

                            <span className="an-arch__eyebrow">
                              BOUNDARY CONDITIONS
                            </span>

                            <p>
                              {model.boundaryConditions ||
                                "Not documented."}
                            </p>

                            <span className="an-arch__eyebrow">
                              LIMITATIONS
                            </span>

                            <p>
                              {model.limitations ||
                                "Not documented."}
                            </p>
                          </>
                        ) : (
                          <p>
                            Unresolved model reference.
                          </p>
                        )}
                      </article>
                    );
                  }
                )}
              </div>

              <div className="an-arch__detail">
                <h4>
                  Component verification plans
                </h4>

                {project.verifications
                  .filter((item) =>
                    item.componentIds.includes(
                      selectedComponent.id
                    )
                  )
                  .map((item) => (
                    <article
                      key={item.id}
                      className="an-arch__path"
                    >
                      <strong>
                        {item.title || item.id}
                      </strong>

                      <small>{item.method}</small>

                      <p>
                        {item.acceptanceCriteria ||
                          "Acceptance criteria not documented."}
                      </p>
                    </article>
                  ))}

                {!project.verifications.some(
                  (item) =>
                    item.componentIds.includes(
                      selectedComponent.id
                    )
                ) && (
                  <p>
                    No direct component
                    verification plans linked.
                  </p>
                )}
              </div>
            </>
          ) : (
            <p>
              Register and select a component
              to inspect its mathematical
              foundations.
            </p>
          )}

          <p className="an-arch__disclaimer">
            Model references do not establish
            mathematical correctness. Numerical
            analysis remains within the
            Mathematical & Physical Analysis
            environment.
          </p>
        </div>
      )}

      {/* ==================================================
          PORTABLE STATE
      ================================================== */}

      <div className="an-arch__glass an-arch__panel">
        <span className="an-arch__eyebrow">
          INDEPENDENT ARCHITECTURE STATE
        </span>

        <h3>
          Preserve system intelligence.
        </h3>

        <p>
          Export the interface registry
          independently of external databases
          and cloud infrastructure.
        </p>

        <code>{project.id}</code>

        {unresolvedInterfaces.length > 0 && (
          <p className="an-arch__notice">
            {unresolvedInterfaces.length} unresolved
            interface record(s). Review the
            interface registry before export.
          </p>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={importArchitecture}
        />

        <div className="an-arch__actions">
          <button
            type="button"
            className="an-arch__button"
            onClick={exportArchitecture}
          >
            EXPORT ARCHITECTURE ↗
          </button>

          <button
            type="button"
            className="an-arch__button"
            onClick={() =>
              fileInputRef.current?.click()
            }
          >
            IMPORT ARCHITECTURE
          </button>
        </div>

        <p className="an-arch__disclaimer">
          Preserve both the Engineering Project
          and Architecture JSON files.
          Structural analyses are recalculated
          from the current records.
          Nothing is automatically saved
          or published.
        </p>
      </div>

      {message && (
        <p
          className="an-arch__message"
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      )}

      <footer className="an-arch__signature">
        SYSTEM INTELLIGENCE · TRACEABLE DESIGN
        · PERSISTENT CORRECTABILITY
      </footer>
    </section>
  );
}