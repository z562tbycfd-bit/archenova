"use client";

import Link from "next/link";

import {
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  InventionCollection,
  ScientificInvention,
  InventionKind,
  InventionComponent,
  InventionInterface,
  InventionVariable,
  CompatibilityStatus,
} from "../../../lib/genesis/invention";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 07.2 — SCIENTIFIC INVENTION

   Scientific Foundation
     ↓
   Mechanism Exploration
     ↓
   Functional Architecture
     ↓
   Physical Compatibility
     ↓
   Parameter Exploration
     ↓
   Hypothesis Investigation
     ↓
   Verification Planning
     ↓
   Capability Transfer

   Client-side exploration only.

   Original scientific invention objects remain immutable.
   Founder configurations remain separate from evidence.
   No automatic archival persistence.
========================================================== */


/* ==========================================================
   CONFIGURATION
========================================================== */

const CONFIG = {
  schemaVersion: 1,

  workspaceVersion: "1.0.0",

  initialGallerySize: 12,

  galleryIncrement: 12,

  maximumSearchLength: 500,

  maximumParameterMagnitude: 1e100,

  graphWidth: 1000,

  minimumGraphHeight: 460,

  graphNodeWidth: 190,

  graphNodeHeight: 64,

  graphRowSpacing: 100,

  graphColumnSpacing: 250,
} as const;


/* ==========================================================
   TYPES
========================================================== */

interface GenesisInventionProps {
  collection: InventionCollection;

  initialInventionId?: string | null;

  initialDiscoveryId?: string | null;
}

type InventionFilter =
  | "all"
  | InventionKind;

type SortMode =
  | "priority"
  | "title"
  | "sources"
  | "components";

type WorkspaceTab =
  | "overview"
  | "foundation"
  | "mechanisms"
  | "architecture"
  | "compatibility"
  | "parameters"
  | "hypotheses"
  | "verification"
  | "assessment";

type ParameterDraft =
  Record<string, string>;

type ParameterDrafts =
  Record<string, ParameterDraft>;

type GraphSelection =
  | {
      kind: "component";

      id: string;
    }
  | {
      kind: "interface";

      id: string;
    }
  | null;

interface GraphNode {
  component: InventionComponent;

  x: number;

  y: number;

  width: number;

  height: number;
}

interface GraphLayout {
  width: number;

  height: number;

  nodes: GraphNode[];
}

interface ParameterConfiguration {
  variableId: string;

  discoveryId: string | null;

  sourceVariableId: string | null;

  name: string;

  symbol: string;

  unit: string;

  value: number;

  origin: "founder-exploration";

  validated: false;
}

interface PortableExplorationState {
  format: "archenova.genesis.invention-exploration";

  schemaVersion: 1;

  workspaceVersion: string;

  exportedAt: string;

  collectionFingerprint: string;

  discoveryFingerprint: string;

  signalFingerprint: string;

  inventionId: string;

  inventionFingerprint: string;

  invention: ScientificInvention;

  parameterConfigurations:
    ParameterConfiguration[];

  scientificallyValidated: false;

  engineeringValidated: false;

  integratedModelAvailable: false;
}


/* ==========================================================
   LABELS
========================================================== */

const KIND_LABELS:
  Record<InventionKind, string> = {
    "parameter-exploration":
      "Parameter Exploration",

    "mechanism-transfer":
      "Mechanism Transfer",

    "structural-integration":
      "Structural Integration",

    "problem-driven":
      "Problem-driven Design",
  };

const COMPATIBILITY_LABELS:
  Record<CompatibilityStatus, string> = {
    "dimension-compatible":
      "Dimension compatible",

    "dimension-incompatible":
      "Dimension incompatible",

    "semantic-review-required":
      "Semantic review required",

    unknown:
      "Unresolved",
  };

const TABS: readonly {
  id: WorkspaceTab;

  label: string;
}[] = [
  {
    id: "overview",
    label: "Overview",
  },
  {
    id: "foundation",
    label: "Foundation",
  },
  {
    id: "mechanisms",
    label: "Mechanisms",
  },
  {
    id: "architecture",
    label: "Architecture",
  },
  {
    id: "compatibility",
    label: "Compatibility",
  },
  {
    id: "parameters",
    label: "Parameters",
  },
  {
    id: "hypotheses",
    label: "Hypotheses",
  },
  {
    id: "verification",
    label: "Verification",
  },
  {
    id: "assessment",
    label: "Assessment",
  },
];

const FILTERS: readonly {
  id: InventionFilter;

  label: string;
}[] = [
  {
    id: "all",
    label: "All Inventions",
  },
  {
    id: "parameter-exploration",
    label: "Parameters",
  },
  {
    id: "mechanism-transfer",
    label: "Mechanisms",
  },
  {
    id: "structural-integration",
    label: "Integration",
  },
  {
    id: "problem-driven",
    label: "Problem-driven",
  },
];


/* ==========================================================
   UTILITIES
========================================================== */

function normalize(
  value: string,
): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function formatLabel(
  value: string,
): string {
  return value
    .replace(/[-_]/g, " ")
    .replace(
      /\b\w/g,
      (character) =>
        character.toUpperCase(),
    );
}

function formatNumber(
  value: number,
): string {
  if (!Number.isFinite(value)) {
    return "Unresolved";
  }

  if (
    value !== 0 &&
    (
      Math.abs(value) < 0.001 ||
      Math.abs(value) >= 1000000
    )
  ) {
    return value.toExponential(4);
  }

  return new Intl.NumberFormat(
    "en-US",
    {
      maximumSignificantDigits: 8,
    },
  ).format(value);
}

function formatScore(
  value: number,
): string {
  return Number.isFinite(value)
    ? value.toFixed(3)
    : "Unresolved";
}

function boundedScore(
  value: number,
): number {
  return Number.isFinite(value)
    ? Math.max(
        0,
        Math.min(1, value),
      )
    : 0;
}

function formatDate(
  value: string | null,
): string {
  if (!value) {
    return "Unavailable";
  }

  const date = new Date(value);

  if (
    !Number.isFinite(
      date.getTime(),
    )
  ) {
    return "Unavailable";
  }

  return date
    .toISOString()
    .replace("T", " ")
    .slice(0, 16) + " UTC";
}

function safeExternalUrl(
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

function truncate(
  value: string,
  maximum: number,
): string {
  return value.length > maximum
    ? `${value.slice(0, maximum - 1)}…`
    : value;
}

function unique<T>(
  values: readonly T[],
): T[] {
  return Array.from(
    new Set(values),
  );
}

function shortFingerprint(
  value: string,
): string {
  return value.length > 20
    ? `${value.slice(0, 12)}…${value.slice(-8)}`
    : value;
}


/* ==========================================================
   PARAMETER VALIDATION

   Numerical validation only.

   A finite number is not necessarily a
   physically admissible parameter.
========================================================== */

function parseParameter(
  input: string,
): number | null {
  const value = input.trim();

  if (!value) {
    return null;
  }

  const numericPattern =
    /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

  if (!numericPattern.test(value)) {
    return null;
  }

  const number = Number(value);

  if (
    !Number.isFinite(number) ||
    Math.abs(number) >
      CONFIG.maximumParameterMagnitude
  ) {
    return null;
  }

  return number;
}

function getParameterConfigurations(
  invention: ScientificInvention,
  draft: ParameterDraft,
): ParameterConfiguration[] {
  const configurations:
    ParameterConfiguration[] = [];

  for (const variable of invention.variables) {
    const input = draft[variable.id];

    if (
      input === undefined ||
      input.trim() === ""
    ) {
      continue;
    }

    const value =
      parseParameter(input);

    if (value === null) {
      continue;
    }

    configurations.push({
      variableId:
        variable.id,

      discoveryId:
        variable.discoveryId,

      sourceVariableId:
        variable.sourceVariableId,

      name:
        variable.name,

      symbol:
        variable.symbol,

      unit:
        variable.unit,

      value,

      origin:
        "founder-exploration",

      validated: false,
    });
  }

  return configurations;
}

function hasInvalidParameters(
  invention: ScientificInvention,
  draft: ParameterDraft,
): boolean {
  return invention.variables.some(
    (variable) => {
      const value =
        draft[variable.id];

      return (
        value !== undefined &&
        value.trim() !== "" &&
        parseParameter(value) === null
      );
    },
  );
}


/* ==========================================================
   PORTABLE EXPLORATION STATE

   This is not an authoritative archive record.

   The original invention fingerprint is preserved.
   Founder parameters are stored separately.
========================================================== */

function createPortableExploration(
  collection: InventionCollection,
  invention: ScientificInvention,
  draft: ParameterDraft,
): PortableExplorationState {
  if (
    hasInvalidParameters(
      invention,
      draft,
    )
  ) {
    throw new Error(
      "Resolve invalid parameter values before exporting.",
    );
  }

  return {
    format:
      "archenova.genesis.invention-exploration",

    schemaVersion: 1,

    workspaceVersion:
      CONFIG.workspaceVersion,

    exportedAt:
      new Date().toISOString(),

    collectionFingerprint:
      collection.fingerprint,

    discoveryFingerprint:
      collection.discoveryFingerprint,

    signalFingerprint:
      collection.signalFingerprint,

    inventionId:
      invention.id,

    inventionFingerprint:
      invention.fingerprint,

    invention,

    parameterConfigurations:
      getParameterConfigurations(
        invention,
        draft,
      ),

    scientificallyValidated: false,

    engineeringValidated: false,

    integratedModelAvailable: false,
  };
}

function downloadJson(
  filename: string,
  value: unknown,
): void {
  const blob = new Blob(
    [
      JSON.stringify(
        value,
        null,
        2,
      ),
    ],
    {
      type: "application/json",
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


/* ==========================================================
   COMMON UI
========================================================== */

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
    <header className="gi-section-heading">
      {eyebrow && (
        <span className="gi-eyebrow">
          {eyebrow}
        </span>
      )}

      <h3>{title}</h3>

      {description && (
        <p>{description}</p>
      )}
    </header>
  );
}

function Panel({
  children,
  className = "",
}: {
  children: ReactNode;

  className?: string;
}) {
  return (
    <section
      className={`gi-panel ${className}`}
    >
      {children}
    </section>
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
    <div className="gi-empty">
      <span
        className="gi-empty-symbol"
        aria-hidden="true"
      >
        ◇
      </span>

      <h3>{title}</h3>

      <p>{description}</p>
    </div>
  );
}

function Metric({
  label,
  value,
  description,
}: {
  label: string;

  value: ReactNode;

  description?: string;
}) {
  return (
    <div className="gi-metric">
      <span>{label}</span>

      <strong>{value}</strong>

      {description && (
        <small>{description}</small>
      )}
    </div>
  );
}

function TextList({
  items,
  empty = "No additional information is available.",
}: {
  items: readonly string[];

  empty?: string;
}) {
  if (items.length === 0) {
    return (
      <p className="gi-muted">
        {empty}
      </p>
    );
  }

  return (
    <ul className="gi-text-list">
      {items.map(
        (item, index) => (
          <li key={`${index}-${item}`}>
            {item}
          </li>
        ),
      )}
    </ul>
  );
}

function DetailField({
  label,
  children,
}: {
  label: string;

  children: ReactNode;
}) {
  return (
    <div className="gi-detail-field">
      <span>{label}</span>

      <div>{children}</div>
    </div>
  );
}

function Notice({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="gi-notice">
      <span
        aria-hidden="true"
        className="gi-notice-dot"
      />

      <div>{children}</div>
    </div>
  );
}

function Fingerprint({
  value,
}: {
  value: string;
}) {
  return (
    <code
      className="gi-fingerprint"
      title={value}
    >
      {shortFingerprint(value)}
    </code>
  );
}

function ScoreBar({
  label,
  value,
}: {
  label: string;

  value: number;
}) {
  return (
    <div className="gi-score">
      <div className="gi-score-label">
        <span>{label}</span>

        <strong>
          {formatScore(value)}
        </strong>
      </div>

      <div
        className="gi-score-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={boundedScore(value)}
      >
        <div
          className="gi-score-fill"
          style={{
            width:
              `${boundedScore(value) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}


/* ==========================================================
   INVENTION SEARCH
========================================================== */

function searchContent(
  invention: ScientificInvention,
): string {
  return normalize([
    invention.title,

    invention.kind,

    invention.status,

    invention.objective,

    ...invention.sources.flatMap(
      (source) => [
        source.title,

        source.domain,

        source.phenomenon,

        source.modelFamily,

        ...source.principles.map(
          (principle) =>
            principle.name,
        ),
      ],
    ),

    ...invention.mechanisms.flatMap(
      (mechanism) => [
        mechanism.name,

        mechanism.family,

        mechanism.equation || "",
      ],
    ),

    ...invention.architecture.components.map(
      (component) =>
        `${component.name} ${component.role} ${component.description}`,
    ),

    ...invention.architecture.interfaces.map(
      (connection) =>
        `${connection.name} ${connection.kind} ${connection.description}`,
    ),

    ...invention.variables.map(
      (variable) =>
        `${variable.name} ${variable.symbol} ${variable.unit}`,
    ),

    ...invention.hypotheses.map(
      (hypothesis) =>
        `${hypothesis.title} ${hypothesis.statement}`,
    ),

    ...invention.unresolvedQuestions,
  ].join(" "));
}


/* ==========================================================
   INVENTION GALLERY CARD
========================================================== */

function InventionCard({
  invention,
  selected,
  onSelect,
}: {
  invention: ScientificInvention;

  selected: boolean;

  onSelect: () => void;
}) {
  const domains = unique(
    invention.sources.map(
      (source) => source.domain,
    ),
  );

  return (
    <button
      type="button"
      className={
        `gi-invention-card ${
          selected
            ? "is-selected"
            : ""
        }`
      }
      aria-pressed={selected}
      onClick={onSelect}
    >
      <div className="gi-card-top">
        <span className="gi-eyebrow">
          {KIND_LABELS[invention.kind]}
        </span>

        <span
          className="gi-card-symbol"
          aria-hidden="true"
        >
          {selected ? "◈" : "◇"}
        </span>
      </div>

      <h3>{invention.title}</h3>

      <p>
        {truncate(
          invention.objective,
          210,
        )}
      </p>

      <div className="gi-domain-list">
        {domains.map(
          (domain) => (
            <span key={domain}>
              {formatLabel(domain)}
            </span>
          ),
        )}
      </div>

      <div className="gi-card-metrics">
        <span>
          <strong>
            {invention.sources.length}
          </strong>
          Sources
        </span>

        <span>
          <strong>
            {
              invention.architecture
                .components.length
            }
          </strong>
          Components
        </span>

        <span>
          <strong>
            {
              invention.architecture
                .interfaces.length
            }
          </strong>
          Interfaces
        </span>
      </div>

      <div className="gi-card-bottom">
        <span>
          Exploration priority
        </span>

        <strong>
          {formatScore(
            invention.assessment
              .explorationPriority,
          )}
        </strong>
      </div>

      <div className="gi-card-track">
        <div
          style={{
            width:
              `${
                boundedScore(
                  invention.assessment
                    .explorationPriority,
                ) * 100
              }%`,
          }}
        />
      </div>
    </button>
  );
}


/* ==========================================================
   OVERVIEW
========================================================== */

function InventionOverview({
  invention,
}: {
  invention: ScientificInvention;
}) {
  const unresolvedVariables =
    invention.variables.filter(
      (variable) =>
        variable.required &&
        (
          variable.value === null ||
          !variable.validated
        ),
    );

  const unresolvedInterfaces =
    invention.architecture.interfaces.filter(
      (connection) =>
        !connection.compatibilityVerified,
    );

  return (
    <div className="gi-stack">
      <Panel>
        <SectionHeading
          eyebrow="Scientific objective"
          title="Purpose of investigation"
        />

        <p className="gi-reading">
          {invention.objective}
        </p>

        <div className="gi-metric-grid">
          <Metric
            label="Scientific sources"
            value={invention.sources.length}
          />

          <Metric
            label="Mechanisms"
            value={invention.mechanisms.length}
          />

          <Metric
            label="Components"
            value={
              invention.architecture
                .components.length
            }
          />

          <Metric
            label="Interfaces"
            value={
              invention.architecture
                .interfaces.length
            }
          />

          <Metric
            label="Hypotheses"
            value={invention.hypotheses.length}
          />

          <Metric
            label="Verification steps"
            value={
              invention.verificationPlan.length
            }
          />
        </div>
      </Panel>

      <div className="gi-two-columns">
        <Panel>
          <SectionHeading
            eyebrow="Current state"
            title="Scientific readiness"
          />

          <DetailField label="Candidate status">
            {formatLabel(invention.status)}
          </DetailField>

          <DetailField label="Required variables unresolved">
            {unresolvedVariables.length}
          </DetailField>

          <DetailField label="Interfaces awaiting verification">
            {unresolvedInterfaces.length}
          </DetailField>

          <DetailField label="Original invention">
            Not independently established
          </DetailField>

          <DetailField label="Engineering feasibility">
            Not verified
          </DetailField>
        </Panel>

        <Panel>
          <SectionHeading
            eyebrow="Model boundary"
            title="Simulation readiness"
          />

          <DetailField label="Reference experiment candidate">
            {
              invention.simulation
                .referenceExperimentCandidate
                ? "Available for further investigation"
                : "Not established"
            }
          </DetailField>

          <DetailField label="Reference model families">
            <TextList
              items={
                invention.simulation
                  .referenceModelFamilies
                  .map(formatLabel)
              }
              empty="No reference model families."
            />
          </DetailField>

          <DetailField label="Integrated executable model">
            Not established
          </DetailField>

          <DetailField label="Source calibration">
            Not established
          </DetailField>
        </Panel>
      </div>

      <Panel>
        <SectionHeading
          eyebrow="System definition"
          title="System boundary"
        />

        <p className="gi-reading">
          {
            invention.architecture
              .systemBoundary
          }
        </p>
      </Panel>

      <Notice>
        This object is a scientific invention
        candidate generated from bounded reference
        rules. It is not a demonstrated invention,
        validated physical system or manufacturing
        specification.
      </Notice>
    </div>
  );
}


/* ==========================================================
   SCIENTIFIC FOUNDATION
========================================================== */

function ScientificFoundation({
  invention,
}: {
  invention: ScientificInvention;
}) {
  return (
    <div className="gi-stack">
      <SectionHeading
        eyebrow="Scientific provenance"
        title="Foundation of the invention"
        description="Inspect the source discoveries and reference principles from which this candidate was constructed."
      />

      {invention.sources.map(
        (source, index) => (
          <Panel key={source.discoveryId}>
            <div className="gi-inline-between">
              <span className="gi-eyebrow">
                Source {String(index + 1).padStart(2, "0")}
              </span>

              <span className="gi-muted">
                {formatLabel(source.domain)}
              </span>
            </div>

            <h3 className="gi-panel-title">
              {source.title}
            </h3>

            <DetailField label="Scientific phenomenon">
              {formatLabel(source.phenomenon)}
            </DetailField>

            <DetailField label="Reference model family">
              {formatLabel(source.modelFamily)}
            </DetailField>

            <DetailField label="Scientific principles">
              <TextList
                items={
                  source.principles.map(
                    (principle) =>
                      principle.name,
                  )
                }
              />
            </DetailField>

            <DetailField label="Discovery fingerprint">
              <Fingerprint
                value={
                  source.discoveryFingerprint
                }
              />
            </DetailField>

            <div className="gi-source-links">
              {source.evidence.map(
                (evidence, evidenceIndex) => {
                  const url =
                    safeExternalUrl(
                      evidence.url,
                    );

                  return (
                    <div
                      className="gi-source-link"
                      key={
                        `${evidence.signalId}-${evidence.fingerprint}-${evidenceIndex}`
                      }
                    >
                      <span className="gi-eyebrow">
                        Original source
                      </span>

                      {url ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {url}
                          {" ↗"}
                        </a>
                      ) : (
                        <span className="gi-muted">
                          Source URL unavailable
                        </span>
                      )}

                      <small>
                        Signal: {evidence.signalId}
                      </small>

                      <Fingerprint
                        value={evidence.fingerprint}
                      />
                    </div>
                  );
                },
              )}
            </div>

            <Link
              className="gi-button"
              href={
                `/genesis/?mode=discover&discovery=${encodeURIComponent(
                  source.discoveryId,
                )}#genesis-field`
              }
              prefetch={false}
            >
              Explore Source Discovery
              <span aria-hidden="true">↗</span>
            </Link>
          </Panel>
        ),
      )}

      <Notice>
        Source traceability identifies the origin
        of a reference. It does not independently
        establish the truth or applicability of
        every extracted scientific claim.
      </Notice>
    </div>
  );
}


/* ==========================================================
   MECHANISM EXPLORATION
========================================================== */

function MechanismExplorer({
  invention,
}: {
  invention: ScientificInvention;
}) {
  const mechanismMap =
    new Map(
      invention.mechanisms.map(
        (mechanism) => [
          mechanism.id,
          mechanism,
        ],
      ),
    );

  return (
    <div className="gi-stack">
      <SectionHeading
        eyebrow="Mechanism analysis"
        title="Scientific mechanisms"
        description="Explore governing relationships and the conditions under which a mathematical or structural principle may be transferable."
      />

      <div className="gi-two-columns">
        {invention.mechanisms.map(
          (mechanism) => (
            <Panel key={mechanism.id}>
              <span className="gi-eyebrow">
                {formatLabel(mechanism.family)}
              </span>

              <h3 className="gi-panel-title">
                {mechanism.name}
              </h3>

              <DetailField label="Model family">
                {formatLabel(
                  mechanism.modelFamily,
                )}
              </DetailField>

              <div className="gi-equation">
                <span>Reference equation</span>

                <div>
                  {
                    mechanism.equation ||
                    "No explicit governing equation."
                  }
                </div>
              </div>

              <DetailField label="Assumptions">
                <TextList
                  items={mechanism.assumptions}
                />
              </DetailField>

              <DetailField label="Limitations">
                <TextList
                  items={mechanism.limitations}
                />
              </DetailField>

              <DetailField label="Applicability">
                Requires independent verification
              </DetailField>
            </Panel>
          ),
        )}
      </div>

      <SectionHeading
        eyebrow="Cross-domain investigation"
        title="Mechanism transfer"
      />

      {invention.mechanismCompatibility.length === 0 ? (
        <EmptyState
          title="Single-system investigation"
          description="No cross-system mechanism comparison is defined for this invention candidate."
        />
      ) : (
        invention.mechanismCompatibility.map(
          (comparison, index) => (
            <Panel
              key={
                `${comparison.firstMechanismId}-${comparison.secondMechanismId}-${index}`
              }
            >
              <div className="gi-mechanism-pair">
                <div>
                  <span className="gi-eyebrow">
                    First mechanism
                  </span>

                  <h4>
                    {
                      mechanismMap.get(
                        comparison.firstMechanismId,
                      )?.name ||
                      comparison.firstMechanismId
                    }
                  </h4>
                </div>

                <span
                  className="gi-mechanism-connector"
                  aria-hidden="true"
                >
                  ⇄
                </span>

                <div>
                  <span className="gi-eyebrow">
                    Second mechanism
                  </span>

                  <h4>
                    {
                      mechanismMap.get(
                        comparison.secondMechanismId,
                      )?.name ||
                      comparison.secondMechanismId
                    }
                  </h4>
                </div>
              </div>

              <ScoreBar
                label="Heuristic mechanism affinity"
                value={comparison.score}
              />

              <DetailField label="Shared mechanism family">
                {
                  comparison.sharedFamily
                    ? "Identified"
                    : "Not identified"
                }
              </DetailField>

              <DetailField label="Same reference model family">
                {
                  comparison.sameModelFamily
                    ? "Identified"
                    : "Different or unresolved"
                }
              </DetailField>

              <DetailField label="Potential transfer">
                {comparison.potentialTransfer}
              </DetailField>

              <DetailField label="Shared concepts">
                <TextList
                  items={comparison.sharedConcepts}
                  empty="No shared concepts identified."
                />
              </DetailField>

              <DetailField label="Required conditions">
                <TextList
                  items={
                    comparison.requiredConditions
                  }
                />
              </DetailField>

              <Notice>
                Mechanism equivalence has not
                been established.
              </Notice>
            </Panel>
          ),
        )
      )}
    </div>
  );
}


/* ==========================================================
   FUNCTIONAL GRAPH LAYOUT

   Deterministic reference topology.

   Positions are visual coordinates only.
   They do not represent physical geometry.
========================================================== */

function createGraphLayout(
  invention: ScientificInvention,
): GraphLayout {
  const components =
    invention.architecture.components;

  const sourceIds =
    invention.sources.map(
      (source) =>
        source.discoveryId,
    );

  const groups:
    InventionComponent[][] = [];

  for (const sourceId of sourceIds) {
    const group =
      components.filter(
        (component) =>
          component.discoveryId ===
          sourceId,
      );

    if (group.length > 0) {
      groups.push(group);
    }
  }

  const proposals =
    components.filter(
      (component) =>
        component.discoveryId === null,
    );

  if (proposals.length > 0) {
    groups.push(proposals);
  }

  const knownIds =
    new Set(
      groups.flatMap(
        (group) =>
          group.map(
            (component) =>
              component.id,
          ),
      ),
    );

  const remaining =
    components.filter(
      (component) =>
        !knownIds.has(component.id),
    );

  if (remaining.length > 0) {
    groups.push(remaining);
  }

  const maximumRows =
    Math.max(
      1,
      ...groups.map(
        (group) => group.length,
      ),
    );

  const width =
    Math.max(
      CONFIG.graphWidth,
      groups.length *
        CONFIG.graphColumnSpacing +
        100,
    );

  const height =
    Math.max(
      CONFIG.minimumGraphHeight,

      maximumRows *
        CONFIG.graphRowSpacing +
        120,
    );

  const nodes: GraphNode[] = [];

  groups.forEach(
    (group, column) => {
      const centerX =
        (
          (column + 1) /
          (groups.length + 1)
        ) * width;

      const groupHeight =
        (group.length - 1) *
        CONFIG.graphRowSpacing;

      const startY =
        (height - groupHeight) / 2;

      group.forEach(
        (component, row) => {
          nodes.push({
            component,

            x:
              centerX -
              CONFIG.graphNodeWidth / 2,

            y:
              startY +
              row *
                CONFIG.graphRowSpacing -
              CONFIG.graphNodeHeight / 2,

            width:
              CONFIG.graphNodeWidth,

            height:
              CONFIG.graphNodeHeight,
          });
        },
      );
    },
  );

  return {
    width,

    height,

    nodes,
  };
}

function createEdgePath(
  source: GraphNode,
  target: GraphNode,
): string {
  const sx =
    source.x + source.width / 2;

  const sy =
    source.y + source.height / 2;

  const tx =
    target.x + target.width / 2;

  const ty =
    target.y + target.height / 2;

  if (
    source.component.id ===
    target.component.id
  ) {
    const right =
      source.x + source.width;

    return (
      `M ${right} ${sy - 12} ` +
      `C ${right + 65} ${sy - 65}, ` +
      `${right + 65} ${sy + 65}, ` +
      `${right} ${sy + 12}`
    );
  }

  if (Math.abs(tx - sx) < 1) {
    const direction =
      ty >= sy ? 1 : -1;

    const startY =
      sy +
      direction * source.height / 2;

    const endY =
      ty -
      direction * target.height / 2;

    return (
      `M ${sx} ${startY} ` +
      `L ${tx} ${endY}`
    );
  }

  const direction =
    tx >= sx ? 1 : -1;

  const startX =
    sx +
    direction * source.width / 2;

  const endX =
    tx -
    direction * target.width / 2;

  const middleX =
    (startX + endX) / 2;

  return (
    `M ${startX} ${sy} ` +
    `C ${middleX} ${sy}, ` +
    `${middleX} ${ty}, ` +
    `${endX} ${ty}`
  );
}


/* ==========================================================
   FUNCTIONAL ARCHITECTURE GRAPH
========================================================== */

function ArchitectureGraph({
  invention,
  selection,
  onSelect,
}: {
  invention: ScientificInvention;

  selection: GraphSelection;

  onSelect: (
    selection: GraphSelection,
  ) => void;
}) {
  const markerId =
    useId().replace(/:/g, "");

  const layout =
    useMemo(
      () => createGraphLayout(invention),
      [invention],
    );

  const nodeMap =
    useMemo(
      () =>
        new Map(
          layout.nodes.map(
            (node) => [
              node.component.id,
              node,
            ],
          ),
        ),
      [layout],
    );

  const [zoom, setZoom] =
    useState(1);

  const [
    showReference,
    setShowReference,
  ] = useState(true);

  const [
    showProposals,
    setShowProposals,
  ] = useState(true);

  const visibleInterfaces =
    invention.architecture.interfaces.filter(
      (connection) =>
        connection.origin ===
          "genesis-proposal"
          ? showProposals
          : showReference,
    );

  const activeInterface =
    selection?.kind === "interface"
      ? invention.architecture.interfaces.find(
          (connection) =>
            connection.id === selection.id,
        )
      : undefined;

  if (layout.nodes.length === 0) {
    return (
      <EmptyState
        title="No architecture available"
        description="This invention candidate does not contain a functional component topology."
      />
    );
  }

  return (
    <div className="gi-graph-container">
      <div className="gi-graph-toolbar">
        <div className="gi-graph-controls">
          <button
            type="button"
            className="gi-icon-button"
            aria-label="Zoom out"
            disabled={zoom <= 0.6}
            onClick={() =>
              setZoom(
                (current) =>
                  Math.max(
                    0.6,
                    current - 0.2,
                  ),
              )
            }
          >
            −
          </button>

          <span>
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            className="gi-icon-button"
            aria-label="Zoom in"
            disabled={zoom >= 2}
            onClick={() =>
              setZoom(
                (current) =>
                  Math.min(
                    2,
                    current + 0.2,
                  ),
              )
            }
          >
            +
          </button>

          <button
            type="button"
            className="gi-button gi-button-small"
            onClick={() => setZoom(1)}
          >
            Reset
          </button>
        </div>

        <div className="gi-graph-controls">
          <label className="gi-check">
            <input
              type="checkbox"
              checked={showReference}
              onChange={(event) =>
                setShowReference(
                  event.target.checked,
                )
              }
            />

            Reference links
          </label>

          <label className="gi-check">
            <input
              type="checkbox"
              checked={showProposals}
              onChange={(event) =>
                setShowProposals(
                  event.target.checked,
                )
              }
            />

            Proposed links
          </label>
        </div>
      </div>

      <div
        className="gi-graph-scroll"
        tabIndex={0}
        aria-label="Scrollable functional architecture"
      >
        <svg
          className="gi-graph"
          width={layout.width * zoom}
          height={layout.height * zoom}
          viewBox={
            `0 0 ${layout.width} ${layout.height}`
          }
          role="group"
          aria-label="Interactive functional component topology"
        >
          <defs>
            <marker
              id={`${markerId}-reference`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path
                d="M 0 0 L 10 5 L 0 10 z"
                fill="#8996a6"
              />
            </marker>

            <marker
              id={`${markerId}-proposal`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path
                d="M 0 0 L 10 5 L 0 10 z"
                fill="#d0b99a"
              />
            </marker>

            <radialGradient
              id={`${markerId}-glow`}
            >
              <stop
                offset="0%"
                stopColor="#a5b9d4"
                stopOpacity=".08"
              />

              <stop
                offset="100%"
                stopColor="#a5b9d4"
                stopOpacity="0"
              />
            </radialGradient>
          </defs>

          <rect
            width={layout.width}
            height={layout.height}
            fill={`url(#${markerId}-glow)`}
          />

          {visibleInterfaces.map(
            (connection) => {
              const source =
                nodeMap.get(
                  connection.sourceComponentId,
                );

              const target =
                nodeMap.get(
                  connection.targetComponentId,
                );

              if (!source || !target) {
                return null;
              }

              const proposed =
                connection.origin ===
                "genesis-proposal";

              const selected =
                selection?.kind ===
                  "interface" &&
                selection.id === connection.id;

              const related =
                selection?.kind ===
                  "component" &&
                (
                  selection.id ===
                    connection.sourceComponentId ||
                  selection.id ===
                    connection.targetComponentId
                );

              const path =
                createEdgePath(
                  source,
                  target,
                );

              return (
                <g
                  key={connection.id}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    `Inspect interface: ${connection.name}`
                  }
                  aria-pressed={selected}
                  className="gi-graph-edge"
                  onClick={() =>
                    onSelect({
                      kind: "interface",

                      id: connection.id,
                    })
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" ||
                      event.key === " "
                    ) {
                      event.preventDefault();

                      onSelect({
                        kind: "interface",

                        id: connection.id,
                      });
                    }
                  }}
                >
                  <title>
                    {connection.name}
                  </title>

                  <path
                    d={path}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={16}
                    pointerEvents="stroke"
                  />

                  <path
                    d={path}
                    fill="none"
                    stroke={
                      proposed
                        ? "#d0b99a"
                        : "#8996a6"
                    }
                    strokeWidth={
                      selected || related
                        ? 2.6
                        : 1.2
                    }
                    strokeOpacity={
                      selected || related
                        ? 1
                        : 0.45
                    }
                    strokeDasharray={
                      proposed
                        ? "6 5"
                        : undefined
                    }
                    markerEnd={
                      `url(#${markerId}-${
                        proposed
                          ? "proposal"
                          : "reference"
                      })`
                    }
                    pointerEvents="none"
                  />
                </g>
              );
            },
          )}

          {layout.nodes.map(
            (node) => {
              const component =
                node.component;

              const proposed =
                component.origin ===
                "genesis-proposal";

              const selected =
                (
                  selection?.kind ===
                    "component" &&
                  selection.id === component.id
                ) ||
                activeInterface?.sourceComponentId ===
                  component.id ||
                activeInterface?.targetComponentId ===
                  component.id;

              return (
                <g
                  key={component.id}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    `Inspect component: ${component.name}`
                  }
                  aria-pressed={selected}
                  className="gi-graph-node"
                  onClick={() =>
                    onSelect({
                      kind: "component",

                      id: component.id,
                    })
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" ||
                      event.key === " "
                    ) {
                      event.preventDefault();

                      onSelect({
                        kind: "component",

                        id: component.id,
                      });
                    }
                  }}
                >
                  <title>
                    {component.name}
                  </title>

                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.width}
                    height={node.height}
                    rx={12}
                    fill={
                      selected
                        ? "#202a36"
                        : "#10151c"
                    }
                    stroke={
                      proposed
                        ? "#d0b99a"
                        : "#b5c5d9"
                    }
                    strokeOpacity={
                      selected
                        ? 0.95
                        : 0.3
                    }
                    strokeWidth={
                      selected ? 1.8 : 1
                    }
                    strokeDasharray={
                      proposed
                        ? "5 4"
                        : undefined
                    }
                  />

                  <circle
                    cx={node.x + 13}
                    cy={node.y + 14}
                    r={2.5}
                    fill={
                      proposed
                        ? "#d0b99a"
                        : "#aabed8"
                    }
                  />

                  <text
                    x={node.x + node.width / 2}
                    y={node.y + 28}
                    textAnchor="middle"
                    fontSize={11}
                    fill="#e3eaf2"
                  >
                    {truncate(
                      component.name,
                      27,
                    )}
                  </text>

                  <text
                    x={node.x + node.width / 2}
                    y={node.y + 45}
                    textAnchor="middle"
                    fontSize={9}
                    letterSpacing=".8"
                    fill="#8f9dad"
                  >
                    {
                      formatLabel(
                        component.role,
                      ).toUpperCase()
                    }
                  </text>
                </g>
              );
            },
          )}
        </svg>
      </div>

      <div className="gi-graph-legend">
        <span>
          <i className="gi-legend-line" />
          Discovery reference
        </span>

        <span>
          <i className="gi-legend-line is-proposed" />
          Genesis proposal
        </span>

        <span>
          Visual topology · Not physical geometry
        </span>
      </div>
    </div>
  );
}


/* ==========================================================
   COMPONENT INSPECTOR
========================================================== */

function ComponentInspector({
  component,
  invention,
  onSelect,
}: {
  component: InventionComponent;

  invention: ScientificInvention;

  onSelect: (
    selection: GraphSelection,
  ) => void;
}) {
  const source =
    invention.sources.find(
      (item) =>
        item.discoveryId ===
        component.discoveryId,
    );

  const connections =
    invention.architecture.interfaces.filter(
      (connection) =>
        connection.sourceComponentId ===
          component.id ||
        connection.targetComponentId ===
          component.id,
    );

  return (
    <Panel>
      <SectionHeading
        eyebrow="Component inspector"
        title={component.name}
      />

      <DetailField label="Functional role">
        {formatLabel(component.role)}
      </DetailField>

      <DetailField label="Structure kind">
        {formatLabel(component.kind)}
      </DetailField>

      <DetailField label="Origin">
        {formatLabel(component.origin)}
      </DetailField>

      <DetailField label="Description">
        {component.description}
      </DetailField>

      <DetailField label="Source discovery">
        {
          source?.title ||
          "Genesis-generated proposal"
        }
      </DetailField>

      <DetailField label="Evidence references">
        <TextList
          items={component.evidenceIds}
          empty="No direct evidence references."
        />
      </DetailField>

      <DetailField label="Physical verification">
        Not established
      </DetailField>

      <DetailField label="Geometry verification">
        Not established
      </DetailField>

      <DetailField label="Associated interfaces">
        <div className="gi-stack-small">
          {connections.length === 0 && (
            <p className="gi-muted">
              No associated interfaces.
            </p>
          )}

          {connections.map(
            (connection) => (
              <button
                type="button"
                key={connection.id}
                className="gi-list-button"
                onClick={() =>
                  onSelect({
                    kind: "interface",

                    id: connection.id,
                  })
                }
              >
                <span>
                  {connection.name}
                </span>

                <small>
                  {formatLabel(connection.kind)}
                </small>
              </button>
            ),
          )}
        </div>
      </DetailField>
    </Panel>
  );
}


/* ==========================================================
   INTERFACE INSPECTOR
========================================================== */

function InterfaceInspector({
  connection,
  invention,
  onSelect,
}: {
  connection: InventionInterface;

  invention: ScientificInvention;

  onSelect: (
    selection: GraphSelection,
  ) => void;
}) {
  const source =
    invention.architecture.components.find(
      (component) =>
        component.id ===
        connection.sourceComponentId,
    );

  const target =
    invention.architecture.components.find(
      (component) =>
        component.id ===
        connection.targetComponentId,
    );

  const comparisons =
    invention.variableCompatibility.filter(
      (comparison) =>
        connection.variableCompatibilityIds.includes(
          comparison.id,
        ),
    );

  return (
    <Panel>
      <SectionHeading
        eyebrow="Interface inspector"
        title={connection.name}
      />

      <div className="gi-interface-flow">
        <button
          type="button"
          className="gi-list-button"
          onClick={() =>
            onSelect({
              kind: "component",

              id: connection.sourceComponentId,
            })
          }
        >
          {
            source?.name ||
            "Unresolved source"
          }
        </button>

        <span aria-hidden="true">
          ↓
        </span>

        <button
          type="button"
          className="gi-list-button"
          onClick={() =>
            onSelect({
              kind: "component",

              id: connection.targetComponentId,
            })
          }
        >
          {
            target?.name ||
            "Unresolved target"
          }
        </button>
      </div>

      <DetailField label="Interface kind">
        {formatLabel(connection.kind)}
      </DetailField>

      <DetailField label="Origin">
        {formatLabel(connection.origin)}
      </DetailField>

      <DetailField label="Functional description">
        {connection.description}
      </DetailField>

      <DetailField label="Required conditions">
        <TextList
          items={
            connection.requiredConditions
          }
        />
      </DetailField>

      <DetailField label="Associated variable comparisons">
        {comparisons.length === 0 ? (
          <p className="gi-muted">
            No explicit variable mapping
            has been assigned to this interface.
          </p>
        ) : (
          <TextList
            items={
              comparisons.map(
                (comparison) =>
                  `${comparison.firstName} ↔ ${comparison.secondName}: ${COMPATIBILITY_LABELS[comparison.status]}`,
              )
            }
          />
        )}
      </DetailField>

      <DetailField label="Compatibility verification">
        Not established
      </DetailField>

      <DetailField label="Physical connection">
        Not established
      </DetailField>
    </Panel>
  );
}


/* ==========================================================
   ARCHITECTURE WORKSPACE
========================================================== */

function ArchitectureWorkspace({
  invention,
}: {
  invention: ScientificInvention;
}) {
  const [
    selection,
    setSelection,
  ] = useState<GraphSelection>(
    invention.architecture.components[0]
      ? {
          kind: "component",

          id:
            invention.architecture
              .components[0].id,
        }
      : null,
  );

  const component =
    selection?.kind === "component"
      ? invention.architecture.components.find(
          (item) =>
            item.id === selection.id,
        )
      : undefined;

  const connection =
    selection?.kind === "interface"
      ? invention.architecture.interfaces.find(
          (item) =>
            item.id === selection.id,
        )
      : undefined;

  return (
    <div className="gi-stack">
      <SectionHeading
        eyebrow="Functional topology"
        title="Invention architecture"
        description="Select a component or interface to inspect its scientific origin, functional role and unresolved physical requirements."
      />

      <ArchitectureGraph
        invention={invention}
        selection={selection}
        onSelect={setSelection}
      />

      <div className="gi-inspection-layout">
        <Panel>
          <SectionHeading
            eyebrow="Architecture index"
            title="Components"
          />

          <div className="gi-index-list">
            {invention.architecture.components.map(
              (item) => (
                <button
                  type="button"
                  key={item.id}
                  className={
                    `gi-list-button ${
                      selection?.kind ===
                        "component" &&
                      selection.id === item.id
                        ? "is-selected"
                        : ""
                    }`
                  }
                  onClick={() =>
                    setSelection({
                      kind: "component",

                      id: item.id,
                    })
                  }
                >
                  <span>{item.name}</span>

                  <small>
                    {formatLabel(item.role)}
                  </small>
                </button>
              ),
            )}
          </div>

          <SectionHeading title="Interfaces" />

          <div className="gi-index-list">
            {invention.architecture.interfaces.map(
              (item) => (
                <button
                  type="button"
                  key={item.id}
                  className={
                    `gi-list-button ${
                      selection?.kind ===
                        "interface" &&
                      selection.id === item.id
                        ? "is-selected"
                        : ""
                    }`
                  }
                  onClick={() =>
                    setSelection({
                      kind: "interface",

                      id: item.id,
                    })
                  }
                >
                  <span>{item.name}</span>

                  <small>
                    {formatLabel(item.kind)}
                  </small>
                </button>
              ),
            )}
          </div>
        </Panel>

        <div>
          {component && (
            <ComponentInspector
              component={component}
              invention={invention}
              onSelect={setSelection}
            />
          )}

          {connection && (
            <InterfaceInspector
              connection={connection}
              invention={invention}
              onSelect={setSelection}
            />
          )}

          {!component && !connection && (
            <EmptyState
              title="Select an architecture element"
              description="Inspect a component or interface from the topology."
            />
          )}
        </div>
      </div>

      <Panel>
        <SectionHeading
          title="Architecture constraints"
        />

        <DetailField label="System boundary">
          {
            invention.architecture
              .systemBoundary
          }
        </DetailField>

        <DetailField label="Assumptions">
          <TextList
            items={
              invention.architecture
                .assumptions
            }
          />
        </DetailField>

        <DetailField label="Limitations">
          <TextList
            items={
              invention.architecture
                .limitations
            }
          />
        </DetailField>
      </Panel>
    </div>
  );
}


/* ==========================================================
   PHYSICAL COMPATIBILITY
========================================================== */

function CompatibilityExplorer({
  invention,
}: {
  invention: ScientificInvention;
}) {
  const [filter, setFilter] =
    useState<
      "all" | CompatibilityStatus
    >("all");

  const comparisons =
    invention.variableCompatibility;

  const visible =
    comparisons.filter(
      (comparison) =>
        filter === "all" ||
        comparison.status === filter,
    );

  const statuses:
    CompatibilityStatus[] = [
      "dimension-compatible",

      "dimension-incompatible",

      "semantic-review-required",

      "unknown",
    ];

  return (
    <div className="gi-stack">
      <SectionHeading
        eyebrow="Dimensional and semantic analysis"
        title="Physical compatibility"
        description="Investigate numerical unit conversion, dimensional consistency and the physical conditions required before variables can be connected."
      />

      <div className="gi-metric-grid">
        {statuses.map(
          (status) => (
            <Metric
              key={status}
              label={
                COMPATIBILITY_LABELS[status]
              }
              value={
                comparisons.filter(
                  (item) =>
                    item.status === status,
                ).length
              }
            />
          ),
        )}
      </div>

      <Notice>
        Dimensional compatibility is a necessary
        condition for some physical relationships,
        not proof of physical interchangeability.
        The unit registry is bounded and does not
        constitute a general-purpose unit parser.
      </Notice>

      <div className="gi-filter-row">
        <label className="gi-field">
          <span>Compatibility filter</span>

          <select
            value={filter}
            onChange={(event) =>
              setFilter(
                event.target.value as
                  | "all"
                  | CompatibilityStatus,
              )
            }
          >
            <option value="all">
              All comparisons
            </option>

            {statuses.map(
              (status) => (
                <option
                  key={status}
                  value={status}
                >
                  {
                    COMPATIBILITY_LABELS[status]
                  }
                </option>
              ),
            )}
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No matching variable comparisons"
          description="No variable comparison has been generated for the selected compatibility category."
        />
      ) : (
        visible.map(
          (comparison) => (
            <Panel key={comparison.id}>
              <span className="gi-eyebrow">
                {
                  COMPATIBILITY_LABELS[
                    comparison.status
                  ]
                }
              </span>

              <div className="gi-mechanism-pair">
                <div>
                  <h4>
                    {comparison.firstName}
                  </h4>

                  <span className="gi-unit">
                    {
                      comparison.firstUnit ||
                      "Unit unresolved"
                    }
                  </span>
                </div>

                <span
                  className="gi-mechanism-connector"
                  aria-hidden="true"
                >
                  ⇄
                </span>

                <div>
                  <h4>
                    {comparison.secondName}
                  </h4>

                  <span className="gi-unit">
                    {
                      comparison.secondUnit ||
                      "Unit unresolved"
                    }
                  </span>
                </div>
              </div>

              <div className="gi-two-columns">
                <DetailField label="Same dimensions">
                  {
                    comparison.sameDimension === null
                      ? "Unresolved"
                      : comparison.sameDimension
                        ? "Yes"
                        : "No"
                  }
                </DetailField>

                <DetailField label="Same unit semantic class">
                  {
                    comparison.sameSemanticClass === null
                      ? "Unresolved"
                      : comparison.sameSemanticClass
                        ? "Yes"
                        : "No"
                  }
                </DetailField>
              </div>

              {
                comparison.conversionAvailable &&
                comparison.conversion && (
                  <div className="gi-equation">
                    <span>
                      Numerical conversion
                    </span>

                    <div>
                      y = {
                        formatNumber(
                          comparison.conversion.scale,
                        )
                      }x {
                        comparison.conversion.offset < 0
                          ? "−"
                          : "+"
                      } {
                        formatNumber(
                          Math.abs(
                            comparison.conversion.offset,
                          ),
                        )
                      }
                    </div>

                    <small>
                      x: {comparison.firstUnit}
                      {" · "}
                      y: {comparison.secondUnit}
                    </small>

                    <small>
                      Temperature offsets apply
                      to absolute temperatures only.
                    </small>
                  </div>
                )
              }

              <DetailField label="Physical requirements">
                <TextList
                  items={comparison.requirements}
                />
              </DetailField>

              <DetailField label="Physical compatibility">
                Not verified
              </DetailField>
            </Panel>
          ),
        )
      )}
    </div>
  );
}


/* ==========================================================
   PARAMETER WORKSPACE
========================================================== */

function ParameterWorkspace({
  invention,
  draft,
  onChange,
  onReset,
}: {
  invention: ScientificInvention;

  draft: ParameterDraft;

  onChange: (
    variableId: string,
    value: string,
  ) => void;

  onReset: () => void;
}) {
  const [
    requiredOnly,
    setRequiredOnly,
  ] = useState(false);

  const variables =
    invention.variables.filter(
      (variable) =>
        !requiredOnly ||
        variable.required,
    );

  const configurations =
    getParameterConfigurations(
      invention,
      draft,
    );

  const configuredIds =
    new Set(
      configurations.map(
        (configuration) =>
          configuration.variableId,
      ),
    );

  const required =
    invention.variables.filter(
      (variable) => variable.required,
    );

  const configuredRequired =
    required.filter(
      (variable) =>
        configuredIds.has(variable.id),
    ).length;

  return (
    <div className="gi-stack">
      <SectionHeading
        eyebrow="Founder exploration"
        title="Parameter workspace"
        description="Define hypothetical numerical configurations without altering the original scientific invention object."
      />

      <div className="gi-metric-grid">
        <Metric
          label="Design variables"
          value={invention.variables.length}
        />

        <Metric
          label="Founder configurations"
          value={configurations.length}
        />

        <Metric
          label="Required values configured"
          value={
            `${configuredRequired} / ${required.length}`
          }
        />

        <Metric
          label="Physically validated"
          value="0"
        />
      </div>

      <Notice>
        These values are exploratory assumptions.
        Numerical acceptance does not establish
        physical admissibility, model calibration
        or engineering safety. Values are not
        automatically transferred into a simulation.
      </Notice>

      <div className="gi-inline-between gi-wrap">
        <label className="gi-check">
          <input
            type="checkbox"
            checked={requiredOnly}
            onChange={(event) =>
              setRequiredOnly(
                event.target.checked,
              )
            }
          />

          Required variables only
        </label>

        <button
          type="button"
          className="gi-button"
          onClick={onReset}
        >
          Reset Configurations
        </button>
      </div>

      {variables.length === 0 && (
        <EmptyState
          title="No variables available"
          description="No variables match the current parameter filter."
        />
      )}

      {variables.map(
        (variable) => (
          <ParameterEditor
            key={variable.id}
            variable={variable}
            value={draft[variable.id] || ""}
            sourceTitle={
              invention.sources.find(
                (source) =>
                  source.discoveryId ===
                  variable.discoveryId,
              )?.title
            }
            onChange={(value) =>
              onChange(
                variable.id,
                value,
              )
            }
          />
        ),
      )}
    </div>
  );
}

function ParameterEditor({
  variable,
  value,
  sourceTitle,
  onChange,
}: {
  variable: InventionVariable;

  value: string;

  sourceTitle?: string;

  onChange: (value: string) => void;
}) {
  const invalid =
    value.trim() !== "" &&
    parseParameter(value) === null;

  return (
    <Panel className="gi-parameter-panel">
      <div className="gi-inline-between gi-wrap">
        <span className="gi-eyebrow">
          {formatLabel(variable.role)}
        </span>

        <span className="gi-muted">
          {
            variable.required
              ? "Required"
              : "Optional"
          }
        </span>
      </div>

      <h3 className="gi-panel-title">
        {variable.name}
      </h3>

      <p className="gi-reading">
        {variable.description}
      </p>

      <div className="gi-parameter-grid">
        <DetailField label="Symbol">
          <span className="gi-variable-symbol">
            {variable.symbol}
          </span>
        </DetailField>

        <DetailField label="Unit">
          {variable.unit || "Unresolved"}
        </DetailField>

        <DetailField label="Original value">
          {
            variable.value === null
              ? "Unresolved"
              : formatNumber(variable.value)
          }
        </DetailField>

        <label className="gi-field">
          <span>Founder configuration</span>

          <input
            type="text"
            inputMode="decimal"
            value={value}
            maxLength={80}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={invalid}
            placeholder="Enter hypothetical value"
            onChange={(event) =>
              onChange(event.target.value)
            }
          />

          {invalid && (
            <small className="gi-error-text">
              Enter a finite numerical value
              within the supported magnitude.
            </small>
          )}
        </label>
      </div>

      <DetailField label="Scientific origin">
        {
          sourceTitle ||
          formatLabel(variable.origin)
        }
      </DetailField>
    </Panel>
  );
}


/* ==========================================================
   HYPOTHESIS EXPLORATION
========================================================== */

function HypothesisExplorer({
  invention,
}: {
  invention: ScientificInvention;
}) {
  const variableMap =
    new Map(
      invention.variables.map(
        (variable) => [
          variable.id,
          variable,
        ],
      ),
    );

  function variableNames(
    ids: readonly string[],
  ): string[] {
    return ids.map(
      (id) => {
        const variable =
          variableMap.get(id);

        if (!variable) {
          return `Unresolved reference: ${id}`;
        }

        return (
          `${variable.name} ` +
          `(${variable.symbol}; ` +
          `${variable.unit || "unit unresolved"})`
        );
      },
    );
  }

  return (
    <div className="gi-stack">
      <SectionHeading
        eyebrow="Falsifiable investigation"
        title="Scientific hypotheses"
        description="Explore candidate explanations, predicted observations, null hypotheses and explicit conditions under which a proposal may fail."
      />

      {invention.hypotheses.length === 0 && (
        <EmptyState
          title="No hypothesis defined"
          description="The selected invention does not yet contain a generated scientific hypothesis."
        />
      )}

      {invention.hypotheses.map(
        (hypothesis, index) => (
          <Panel key={hypothesis.id}>
            <span className="gi-eyebrow">
              Hypothesis {
                String(index + 1)
                  .padStart(2, "0")
              }
            </span>

            <h3 className="gi-panel-title">
              {hypothesis.title}
            </h3>

            <p className="gi-hypothesis-statement">
              {hypothesis.statement}
            </p>

            <div className="gi-three-columns">
              <DetailField label="Independent variables">
                <TextList
                  items={
                    variableNames(
                      hypothesis.independentVariables,
                    )
                  }
                  empty="Not explicitly defined."
                />
              </DetailField>

              <DetailField label="Dependent variables">
                <TextList
                  items={
                    variableNames(
                      hypothesis.dependentVariables,
                    )
                  }
                  empty="Not explicitly defined."
                />
              </DetailField>

              <DetailField label="Controlled variables">
                <TextList
                  items={
                    variableNames(
                      hypothesis.controlledVariables,
                    )
                  }
                  empty="Not explicitly defined."
                />
              </DetailField>
            </div>

            <DetailField label="Predicted observation">
              {hypothesis.predictedObservation}
            </DetailField>

            <DetailField label="Null hypothesis">
              {hypothesis.nullHypothesis}
            </DetailField>

            <div className="gi-falsification">
              <span className="gi-eyebrow">
                Falsification condition
              </span>

              <p>
                {
                  hypothesis
                    .falsificationCondition
                }
              </p>
            </div>

            <DetailField label="Verification requirements">
              <TextList
                items={
                  hypothesis.verificationRequirements
                }
              />
            </DetailField>

            <DetailField label="Evidence references">
              <TextList
                items={hypothesis.evidenceIds}
              />
            </DetailField>

            <Notice>
              Untested hypothesis. No experimental
              confirmation has been established.
            </Notice>
          </Panel>
        ),
      )}
    </div>
  );
}


/* ==========================================================
   VERIFICATION PLANNING
========================================================== */

function VerificationWorkspace({
  invention,
}: {
  invention: ScientificInvention;
}) {
  const steps =
    [...invention.verificationPlan].sort(
      (a, b) => a.order - b.order,
    );

  return (
    <div className="gi-stack">
      <SectionHeading
        eyebrow="Scientific verification"
        title="Verification plan"
        description="Inspect the experimental and analytical work required to establish or reject the proposed scientific capability."
      />

      <div className="gi-metric-grid">
        <Metric
          label="Planned steps"
          value={steps.length}
        />

        <Metric
          label="Completed steps"
          value={
            steps.filter(
              (step) => step.completed,
            ).length
          }
        />

        <Metric
          label="Scientific validation"
          value="Pending"
        />
      </div>

      <div className="gi-verification-timeline">
        {steps.map(
          (step) => (
            <article
              key={step.id}
              className="gi-verification-step"
            >
              <div className="gi-step-number">
                {
                  String(step.order)
                    .padStart(2, "0")
                }
              </div>

              <Panel>
                <div className="gi-inline-between gi-wrap">
                  <span className="gi-eyebrow">
                    {formatLabel(step.kind)}
                  </span>

                  <span className="gi-muted">
                    Not completed
                  </span>
                </div>

                <h3 className="gi-panel-title">
                  {step.title}
                </h3>

                <p className="gi-reading">
                  {step.action}
                </p>

                <DetailField label="Required inputs">
                  <TextList
                    items={step.requiredInputs}
                  />
                </DetailField>

                <DetailField label="Acceptance condition">
                  {step.acceptanceCondition}
                </DetailField>

                <DetailField label="Failure condition">
                  {step.failureCondition}
                </DetailField>
              </Panel>
            </article>
          ),
        )}
      </div>

      <Notice>
        Reading a verification plan does not
        complete its experimental requirements.
        Completion requires independently
        documented evidence.
      </Notice>
    </div>
  );
}


/* ==========================================================
   CRITICAL ASSESSMENT
========================================================== */

function CriticalAssessment({
  invention,
}: {
  invention: ScientificInvention;
}) {
  const assessment =
    invention.assessment;

  const unresolvedVariables =
    invention.variables.filter(
      (variable) =>
        variable.required &&
        (
          variable.value === null ||
          !variable.validated
        ),
    ).length;

  const unresolvedInterfaces =
    invention.architecture.interfaces.filter(
      (connection) =>
        !connection.compatibilityVerified,
    ).length;

  const incompatibleDimensions =
    invention.variableCompatibility.filter(
      (comparison) =>
        comparison.status ===
        "dimension-incompatible",
    ).length;

  const incompleteHypotheses =
    invention.hypotheses.filter(
      (hypothesis) =>
        hypothesis.independentVariables.length === 0 ||
        hypothesis.dependentVariables.length === 0,
    ).length;

  return (
    <div className="gi-stack">
      <SectionHeading
        eyebrow="Critical evaluation"
        title="Invention assessment"
        description="Distinguish heuristic exploration priority from demonstrated scientific, engineering and societal value."
      />

      <Panel>
        <div className="gi-priority-display">
          <span className="gi-eyebrow">
            Exploration priority
          </span>

          <strong>
            {formatScore(
              assessment.explorationPriority,
            )}
          </strong>

          <span className="gi-muted">
            Heuristic index · 0–1
          </span>
        </div>

        <ScoreBar
          label="Mechanism affinity"
          value={assessment.mechanismAffinity}
        />

        <ScoreBar
          label="Structural complementarity"
          value={
            assessment.structuralComplementarity
          }
        />

        <ScoreBar
          label="Dimensional affinity"
          value={assessment.dimensionalAffinity}
        />

        <ScoreBar
          label="Unresolved opportunity"
          value={
            assessment.unresolvedOpportunity
          }
        />

        <ScoreBar
          label="Source traceability"
          value={assessment.sourceTraceability}
        />

        <Notice>
          These indices are exploration heuristics.
          They are not probabilities of scientific
          truth, novelty scores, technology readiness
          levels or safety certifications.
        </Notice>
      </Panel>

      <Panel>
        <SectionHeading
          title="Unresolved requirements"
        />

        <div className="gi-metric-grid">
          <Metric
            label="Required variables unresolved"
            value={unresolvedVariables}
          />

          <Metric
            label="Interfaces unverified"
            value={unresolvedInterfaces}
          />

          <Metric
            label="Dimension-incompatible comparisons"
            value={incompatibleDimensions}
          />

          <Metric
            label="Hypotheses requiring variable definition"
            value={incompleteHypotheses}
          />
        </div>

        <TextList
          items={[
            "Original source verification remains incomplete.",

            "Quantitative acceptance criteria require independent definition.",

            "Novelty and prior-art assessment remain incomplete.",

            "No integrated executable model has been established.",

            "Engineering feasibility, safety and public value remain unverified.",
          ]}
        />
      </Panel>

      <Panel>
        <SectionHeading
          title="Unresolved scientific questions"
        />

        <TextList
          items={
            invention.unresolvedQuestions
          }
        />
      </Panel>

      <div className="gi-two-columns">
        <Panel>
          <SectionHeading title="Assumptions" />

          <TextList
            items={invention.assumptions}
          />
        </Panel>

        <Panel>
          <SectionHeading title="Limitations" />

          <TextList
            items={invention.limitations}
          />
        </Panel>
      </div>

      <Panel>
        <SectionHeading
          title="Independent validation"
        />

        <div className="gi-validation-list">
          {[
            "Scientific validity",
            "Originality and novelty",
            "Physical feasibility",
            "Engineering reliability",
            "Safety",
            "Public value",
          ].map(
            (label) => (
              <div key={label}>
                <span>{label}</span>

                <span>Not verified</span>
              </div>
            ),
          )}
        </div>
      </Panel>
    </div>
  );
}


/* ==========================================================
   CAPABILITY TRANSFER

   Navigation contract for final Genesis integration.

   These links do not execute a physical model.
========================================================== */

function CapabilityTransfer({
  invention,
}: {
  invention: ScientificInvention;
}) {
  const destinations = [
    {
      id: "construct",

      title: "Construct",

      available:
        invention.capabilities.construct,

      description:
        "Explore reference geometry and functional spatial organization.",
    },
    {
      id: "simulate",

      title: "Simulate",

      available:
        invention.capabilities.simulate,

      description:
        "Investigate available reference experiments. No integrated model is implied.",
    },
    {
      id: "synthesize",

      title: "Synthesize",

      available:
        invention.capabilities.synthesize,

      description:
        "Explore structural combination and unresolved cross-system interfaces.",
    },
  ];

  return (
    <Panel>
      <SectionHeading
        eyebrow="Capability transfer"
        title="Continue the investigation"
        description="Transfer the selected invention reference into the next Genesis operation."
      />

      <div className="gi-transfer-grid">
        {destinations.map(
          (destination) => {
            const content = (
              <>
                <div className="gi-inline-between">
                  <h4>
                    {destination.title}
                  </h4>

                  <span aria-hidden="true">
                    {
                      destination.available
                        ? "↗"
                        : "—"
                    }
                  </span>
                </div>

                <p>
                  {destination.description}
                </p>

                <small>
                  {
                    destination.available
                      ? "Exploration candidate"
                      : "Not currently available"
                  }
                </small>
              </>
            );

            return destination.available ? (
              <Link
                key={destination.id}
                className="gi-transfer-card"
                href={
                  `/genesis/?mode=${destination.id}&invention=${encodeURIComponent(
                    invention.id,
                  )}#genesis-field`
                }
                prefetch={false}
              >
                {content}
              </Link>
            ) : (
              <div
                key={destination.id}
                className="gi-transfer-card is-unavailable"
                aria-disabled="true"
              >
                {content}
              </div>
            );
          },
        )}
      </div>

      <p className="gi-muted">
        Operation availability is determined
        by the invention engine. Execution and
        physical applicability require separate
        verification.
      </p>
    </Panel>
  );
}


/* ==========================================================
   MAIN INVENTION COMPONENT
========================================================== */

export default function GenesisInvention({
  collection,
  initialInventionId = null,
  initialDiscoveryId = null,
}: GenesisInventionProps) {
  const workspaceId = useId();

  const [
    query,
    setQuery,
  ] = useState("");

  const [
    filter,
    setFilter,
  ] = useState<InventionFilter>("all");

  const [
    sort,
    setSort,
  ] = useState<SortMode>("priority");

  const [
    discoveryFilter,
    setDiscoveryFilter,
  ] = useState<string | null>(
    initialDiscoveryId,
  );

  const [
    selectedId,
    setSelectedId,
  ] = useState<string | null>(
    initialInventionId ||
      collection.inventions.find(
        (invention) =>
          !initialDiscoveryId ||
          invention.sources.some(
            (source) =>
              source.discoveryId ===
              initialDiscoveryId,
          ),
      )?.id ||
      null,
  );

  const [
    activeTab,
    setActiveTab,
  ] = useState<WorkspaceTab>(
    "overview",
  );

  const [
    visibleCount,
    setVisibleCount,
  ] = useState<number>(
    CONFIG.initialGallerySize,
  );

  const [
    parameterDrafts,
    setParameterDrafts,
  ] = useState<ParameterDrafts>({});

  const [
    exportMessage,
    setExportMessage,
  ] = useState("");

  const searchIndex =
    useMemo(
      () =>
        collection.inventions.map(
          (invention) => ({
            invention,

            content:
              searchContent(invention),
          }),
        ),
      [collection.inventions],
    );

  const filtered =
    useMemo(
      () => {
        const terms =
          normalize(query)
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 10);

        const matches =
          searchIndex.filter(
            ({ invention, content }) => {
              if (
                filter !== "all" &&
                invention.kind !== filter
              ) {
                return false;
              }

              if (
                discoveryFilter &&
                !invention.sources.some(
                  (source) =>
                    source.discoveryId ===
                    discoveryFilter,
                )
              ) {
                return false;
              }

              return terms.every(
                (term) =>
                  content.includes(term),
              );
            },
          ).map(
            ({ invention }) =>
              invention,
          );

        return matches.sort(
          (a, b) => {
            switch (sort) {
              case "title":
                return a.title.localeCompare(
                  b.title,
                );

              case "sources":
                return (
                  b.sources.length -
                  a.sources.length ||
                  a.id.localeCompare(b.id)
                );

              case "components":
                return (
                  b.architecture.components.length -
                  a.architecture.components.length ||
                  a.id.localeCompare(b.id)
                );

              default:
                return (
                  b.assessment.explorationPriority -
                  a.assessment.explorationPriority ||
                  a.id.localeCompare(b.id)
                );
            }
          },
        );
      },
      [
        searchIndex,
        query,
        filter,
        sort,
        discoveryFilter,
      ],
    );

  const selected =
    filtered.find(
      (invention) =>
        invention.id === selectedId,
    ) ||
    filtered[0] ||
    null;

  const selectedKey =
    selected
      ? `${selected.id}:${selected.fingerprint}`
      : "";

  const currentDraft =
    parameterDrafts[selectedKey] || {};

  useEffect(
    () => {
      setExportMessage("");
    },
    [selectedKey],
  );

  useEffect(
    () => {
      setVisibleCount(
        CONFIG.initialGallerySize,
      );
    },
    [
      query,
      filter,
      sort,
      discoveryFilter,
    ],
  );

  function selectInvention(
    invention: ScientificInvention,
  ): void {
    setSelectedId(invention.id);

    setActiveTab("overview");

    setExportMessage("");
  }

  function updateParameter(
    variableId: string,
    value: string,
  ): void {
    if (!selected) {
      return;
    }

    if (
      !selected.variables.some(
        (variable) =>
          variable.id === variableId,
      )
    ) {
      return;
    }

    setParameterDrafts(
      (previous) => ({
        ...previous,

        [selectedKey]: {
          ...previous[selectedKey],

          [variableId]: value,
        },
      }),
    );

    setExportMessage("");
  }

  function resetParameters(): void {
    setParameterDrafts(
      (previous) => {
        const next = {
          ...previous,
        };

        delete next[selectedKey];

        return next;
      },
    );

    setExportMessage("");
  }

  function exportExploration(): void {
    if (!selected) {
      return;
    }

    try {
      const portable =
        createPortableExploration(
          collection,
          selected,
          currentDraft,
        );

      downloadJson(
        `genesis-invention-${selected.id}.json`,
        portable,
      );

      setExportMessage(
        "Exploration export prepared. No archive record has been created.",
      );
    } catch (error) {
      setExportMessage(
        error instanceof Error
          ? error.message
          : "Unable to export exploration.",
      );
    }
  }

  function renderWorkspace(): ReactNode {
    if (!selected) {
      return null;
    }

    switch (activeTab) {
      case "foundation":
        return (
          <ScientificFoundation
            invention={selected}
          />
        );

      case "mechanisms":
        return (
          <MechanismExplorer
            invention={selected}
          />
        );

      case "architecture":
        return (
          <ArchitectureWorkspace
            key={selectedKey}
            invention={selected}
          />
        );

      case "compatibility":
        return (
          <CompatibilityExplorer
            key={selectedKey}
            invention={selected}
          />
        );

      case "parameters":
        return (
          <ParameterWorkspace
            invention={selected}
            draft={currentDraft}
            onChange={updateParameter}
            onReset={resetParameters}
          />
        );

      case "hypotheses":
        return (
          <HypothesisExplorer
            invention={selected}
          />
        );

      case "verification":
        return (
          <VerificationWorkspace
            invention={selected}
          />
        );

      case "assessment":
        return (
          <CriticalAssessment
            invention={selected}
          />
        );

      default:
        return (
          <InventionOverview
            invention={selected}
          />
        );
    }
  }

  return (
    <section
      className="gi-root"
      id="genesis-invention"
      aria-labelledby={`${workspaceId}-title`}
    >
      {/* ==================================================
          INTRODUCTION
      ================================================== */}

      <header className="gi-introduction">
        <div className="gi-introduction-symbol">
          <svg
            viewBox="0 0 180 180"
            width="150"
            height="150"
            aria-hidden="true"
          >
            <g
              fill="none"
              stroke="currentColor"
            >
              <circle
                cx="90"
                cy="90"
                r="67"
                opacity=".12"
              />

              <circle
                cx="90"
                cy="90"
                r="48"
                opacity=".22"
              />

              <ellipse
                cx="90"
                cy="90"
                rx="67"
                ry="28"
                transform="rotate(45 90 90)"
                opacity=".42"
              />

              <ellipse
                cx="90"
                cy="90"
                rx="67"
                ry="28"
                transform="rotate(-45 90 90)"
                opacity=".42"
              />

              <path
                d="M90 25 L155 90 L90 155 L25 90 Z"
                opacity=".24"
              />

              <path
                d="M90 42 L138 90 L90 138 L42 90 Z"
                opacity=".48"
              />
            </g>

            {[
              [90, 42],
              [138, 90],
              [90, 138],
              [42, 90],
              [90, 90],
            ].map(
              ([x, y], index) => (
                <circle
                  key={index}
                  cx={x}
                  cy={y}
                  r={index === 4 ? 4 : 2.5}
                  fill="currentColor"
                  opacity={
                    index === 4 ? 0.9 : 0.6
                  }
                />
              ),
            )}
          </svg>
        </div>

        <span className="gi-eyebrow">
          Genesis / 02
        </span>

        <h2 id={`${workspaceId}-title`}>
          Invention.
        </h2>

        <p>
          Explore new scientific and technological
          capabilities through the investigation
          of mechanisms, structures, physical
          relationships and falsifiable hypotheses.
        </p>

        <div className="gi-revision-line">
          <span>
            Scientific Invention
          </span>

          <span>
            Engine {collection.engineVersion}
          </span>

          <span>
            {
              formatDate(
                collection.signalUpdatedAt,
              )
            }
          </span>
        </div>
      </header>

      {/* ==================================================
          COLLECTION STATISTICS
      ================================================== */}

      <div className="gi-collection-metrics">
        <Metric
          label="Invention candidates"
          value={collection.statistics.inventions}
        />

        <Metric
          label="Eligible discoveries"
          value={
            collection.statistics
              .eligibleDiscoveries
          }
        />

        <Metric
          label="Mechanism transfers"
          value={
            collection.statistics
              .mechanismTransfers
          }
        />

        <Metric
          label="Structural integrations"
          value={
            collection.statistics
              .structuralIntegrations
          }
        />

        <Metric
          label="Functional components"
          value={collection.statistics.components}
        />

        <Metric
          label="Scientific hypotheses"
          value={collection.statistics.hypotheses}
        />
      </div>

      {collection.error && (
        <Notice>
          Collection warning: {collection.error}
        </Notice>
      )}

      {/* ==================================================
          INVENTION GALLERY
      ================================================== */}

      <section className="gi-gallery-section">
        <SectionHeading
          eyebrow="Exploration field"
          title="Invention gallery"
          description="Explore scientific invention candidates generated from the current Discovery collection."
        />

        <div className="gi-search-toolbar">
          <label className="gi-field gi-search-field">
            <span>Search invention candidates</span>

            <input
              type="search"
              value={query}
              maxLength={CONFIG.maximumSearchLength}
              placeholder="Search mechanisms, principles, components..."
              onChange={(event) =>
                setQuery(event.target.value)
              }
            />
          </label>

          <label className="gi-field">
            <span>Order by</span>

            <select
              value={sort}
              onChange={(event) =>
                setSort(
                  event.target.value as SortMode,
                )
              }
            >
              <option value="priority">
                Exploration priority
              </option>

              <option value="title">
                Title
              </option>

              <option value="sources">
                Source count
              </option>

              <option value="components">
                Component count
              </option>
            </select>
          </label>
        </div>

        <div
          className="gi-filter-row"
          aria-label="Invention categories"
        >
          {FILTERS.map(
            (item) => (
              <button
                type="button"
                key={item.id}
                className={
                  `gi-filter ${
                    filter === item.id
                      ? "is-active"
                      : ""
                  }`
                }
                aria-pressed={
                  filter === item.id
                }
                onClick={() =>
                  setFilter(item.id)
                }
              >
                {item.label}
              </button>
            ),
          )}
        </div>

        {discoveryFilter && (
          <div className="gi-inline-between gi-wrap">
            <span className="gi-muted">
              Filtered by source discovery
            </span>

            <button
              type="button"
              className="gi-button gi-button-small"
              onClick={() =>
                setDiscoveryFilter(null)
              }
            >
              Clear Discovery Filter
            </button>
          </div>
        )}

        <div className="gi-inline-between">
          <span className="gi-muted">
            {filtered.length} candidates
          </span>

          <span className="gi-muted">
            Showing {
              Math.min(
                visibleCount,
                filtered.length,
              )
            }
          </span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No invention candidates"
            description="No candidates match the current search or scientific source selection."
          />
        ) : (
          <div className="gi-gallery">
            {
              filtered
                .slice(0, visibleCount)
                .map(
                  (invention) => (
                    <InventionCard
                      key={
                        `${invention.id}:${invention.fingerprint}`
                      }
                      invention={invention}
                      selected={
                        selected?.id === invention.id
                      }
                      onSelect={() =>
                        selectInvention(invention)
                      }
                    />
                  ),
                )
            }
          </div>
        )}

        {visibleCount < filtered.length && (
          <div className="gi-center">
            <button
              type="button"
              className="gi-button"
              onClick={() =>
                setVisibleCount(
                  (current) =>
                    current +
                    CONFIG.galleryIncrement,
                )
              }
            >
              Explore More Inventions
              <span aria-hidden="true">
                ↓
              </span>
            </button>
          </div>
        )}
      </section>

      {/* ==================================================
          SELECTED INVENTION WORKSPACE
      ================================================== */}

      {selected && (
        <section
          className="gi-workspace"
          id="genesis-invention-workspace"
        >
          <header className="gi-workspace-header">
            <span className="gi-eyebrow">
              Selected invention
            </span>

            <h2>{selected.title}</h2>

            <div className="gi-workspace-meta">
              <span>
                {KIND_LABELS[selected.kind]}
              </span>

              <span>
                {formatLabel(selected.status)}
              </span>

              <span>
                Unverified candidate
              </span>
            </div>

            <Fingerprint
              value={selected.fingerprint}
            />
          </header>

          <nav
            className="gi-workspace-tabs"
            aria-label="Invention workspace sections"
          >
            {TABS.map(
              (tab) => (
                <button
                  type="button"
                  key={tab.id}
                  className={
                    activeTab === tab.id
                      ? "is-active"
                      : ""
                  }
                  aria-pressed={
                    activeTab === tab.id
                  }
                  onClick={() =>
                    setActiveTab(tab.id)
                  }
                >
                  {tab.label}
                </button>
              ),
            )}
          </nav>

          <div
            className="gi-workspace-content"
            key={`${selectedKey}:${activeTab}`}
          >
            {renderWorkspace()}
          </div>

          <CapabilityTransfer
            invention={selected}
          />

          {/* ==============================================
              PORTABLE STATE
          ============================================== */}

          <Panel>
            <SectionHeading
              eyebrow="Portable exploration"
              title="Founder-controlled state"
              description="Export the original invention candidate, its scientific references and separately defined founder configurations."
            />

            <div className="gi-two-columns">
              <DetailField label="Invention identifier">
                <Fingerprint
                  value={selected.id}
                />
              </DetailField>

              <DetailField label="Invention revision">
                <Fingerprint
                  value={selected.fingerprint}
                />
              </DetailField>

              <DetailField label="Discovery revision">
                <Fingerprint
                  value={
                    collection.discoveryFingerprint
                  }
                />
              </DetailField>

              <DetailField label="Signal revision">
                <Fingerprint
                  value={
                    collection.signalFingerprint
                  }
                />
              </DetailField>
            </div>

            <button
              type="button"
              className="gi-button"
              disabled={
                hasInvalidParameters(
                  selected,
                  currentDraft,
                )
              }
              onClick={exportExploration}
            >
              Export Exploration JSON
              <span aria-hidden="true">
                ↓
              </span>
            </button>

            {
              hasInvalidParameters(
                selected,
                currentDraft,
              ) && (
                <p className="gi-error-text">
                  Resolve invalid parameter
                  configurations before exporting.
                </p>
              )
            }

            <p
              className="gi-muted"
              role="status"
              aria-live="polite"
            >
              {exportMessage}
            </p>

            <Notice>
              Export does not publish or archive
              this invention. Founder configurations
              remain temporary until explicitly
              exported. Permanent archival selection
              remains under founder control.
            </Notice>
          </Panel>
        </section>
      )}

      <footer className="gi-footer">
        <span>
          Genesis · Scientific Invention
        </span>

        <span>
          Collection {
            shortFingerprint(
              collection.fingerprint,
            )
          }
        </span>
      </footer>

      <InventionStyles />
    </section>
  );
}


/* ==========================================================
   STYLES

   Transparent black glass.
   Restrained visual hierarchy.
   Responsive scientific workspace.

   All selectors are isolated to gi-root.
========================================================== */

function InventionStyles() {
  return (
    <style jsx global>{`
      .gi-root {
        --gi-text: rgba(239, 244, 251, .94);
        --gi-secondary: rgba(220, 230, 242, .72);
        --gi-muted: rgba(205, 218, 235, .52);
        --gi-border: rgba(225, 236, 250, .10);
        --gi-border-strong: rgba(225, 236, 250, .22);
        --gi-glass: rgba(0, 0, 0, .18);

        width: 100%;
        min-width: 0;
        color: var(--gi-text);
        display: flex;
        flex-direction: column;
        gap: clamp(28px, 5vw, 72px);
        padding: clamp(16px, 3vw, 40px) 0;
        overflow-wrap: anywhere;
      }

      .gi-root *,
      .gi-root *::before,
      .gi-root *::after {
        box-sizing: border-box;
      }

      .gi-root h2,
      .gi-root h3,
      .gi-root h4,
      .gi-root p {
        margin: 0;
      }

      .gi-root button,
      .gi-root input,
      .gi-root select {
        font: inherit;
      }

      .gi-root button,
      .gi-root a,
      .gi-root input,
      .gi-root select,
      .gi-root [tabindex] {
        -webkit-tap-highlight-color: transparent;
      }

      .gi-root button:focus-visible,
      .gi-root a:focus-visible,
      .gi-root input:focus-visible,
      .gi-root select:focus-visible,
      .gi-root [tabindex]:focus-visible {
        outline: 2px solid rgba(188, 210, 240, .78);
        outline-offset: 4px;
      }

      .gi-root button:disabled {
        opacity: .36;
        cursor: not-allowed;
      }

      .gi-root .gi-introduction {
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 20px;
        padding: clamp(24px, 5vw, 72px) 12px;
      }

      .gi-root .gi-introduction-symbol {
        color: rgba(220, 232, 249, .76);
        display: grid;
        place-items: center;
        filter: drop-shadow(
          0 0 24px rgba(180, 205, 240, .12)
        );
      }

      .gi-root .gi-introduction h2 {
        font-size: clamp(46px, 8vw, 92px);
        font-weight: 300;
        letter-spacing: -.065em;
        line-height: 1.04;
      }

      .gi-root .gi-introduction > p {
        max-width: 680px;
        font-size: clamp(14px, 1.7vw, 17px);
        line-height: 1.9;
        color: var(--gi-secondary);
      }

      .gi-root .gi-eyebrow {
        display: block;
        color: var(--gi-muted);
        font-size: 10px;
        font-weight: 500;
        letter-spacing: .16em;
        line-height: 1.7;
        text-transform: uppercase;
      }

      .gi-root .gi-revision-line,
      .gi-root .gi-workspace-meta {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px 22px;
        color: var(--gi-muted);
        font-size: 11px;
        line-height: 1.7;
      }

      .gi-root .gi-collection-metrics,
      .gi-root .gi-metric-grid {
        display: grid;
        grid-template-columns:
          repeat(3, minmax(0, 1fr));
        gap: 12px;
      }

      .gi-root .gi-metric {
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-width: 0;
        gap: 12px;
        padding: clamp(18px, 2.6vw, 30px);
        background: var(--gi-glass);
        border: 1px solid var(--gi-border);
        border-radius: 20px;
      }

      .gi-root .gi-metric > span {
        color: var(--gi-muted);
        font-size: 11px;
        line-height: 1.6;
      }

      .gi-root .gi-metric > strong {
        font-size: clamp(23px, 3.5vw, 38px);
        font-weight: 300;
        letter-spacing: -.035em;
        line-height: 1.2;
        font-variant-numeric: tabular-nums;
      }

      .gi-root .gi-metric > small {
        color: var(--gi-muted);
        font-size: 11px;
      }

      .gi-root .gi-gallery-section,
      .gi-root .gi-stack {
        display: flex;
        flex-direction: column;
        gap: clamp(18px, 3vw, 30px);
        min-width: 0;
      }

      .gi-root .gi-stack-small {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .gi-root .gi-section-heading {
        display: flex;
        flex-direction: column;
        gap: 9px;
        min-width: 0;
      }

      .gi-root .gi-section-heading h3 {
        font-size: clamp(21px, 3vw, 32px);
        font-weight: 350;
        letter-spacing: -.035em;
        line-height: 1.3;
      }

      .gi-root .gi-section-heading p {
        max-width: 820px;
        color: var(--gi-secondary);
        font-size: 13px;
        line-height: 1.85;
      }

      .gi-root .gi-panel {
        display: flex;
        flex-direction: column;
        gap: 20px;
        min-width: 0;
        padding: clamp(20px, 3vw, 36px);
        background: var(--gi-glass);
        border: 1px solid var(--gi-border);
        border-radius: 24px;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }

      .gi-root .gi-panel-title {
        font-size: clamp(19px, 2.5vw, 26px);
        font-weight: 400;
        line-height: 1.45;
        letter-spacing: -.025em;
      }

      .gi-root .gi-reading {
        font-size: 14px;
        line-height: 1.9;
        color: var(--gi-secondary);
      }

      .gi-root .gi-muted {
        color: var(--gi-muted);
        font-size: 12px;
        line-height: 1.75;
      }

      .gi-root .gi-search-toolbar {
        display: grid;
        grid-template-columns:
          minmax(0, 1fr) minmax(180px, 240px);
        gap: 14px;
        align-items: end;
      }

      .gi-root .gi-field {
        display: flex;
        flex-direction: column;
        gap: 9px;
        min-width: 0;
      }

      .gi-root .gi-field > span {
        color: var(--gi-muted);
        font-size: 11px;
        line-height: 1.6;
      }

      .gi-root .gi-field input,
      .gi-root .gi-field select {
        width: 100%;
        min-width: 0;
        min-height: 48px;
        padding: 12px 15px;
        color: var(--gi-text);
        background: rgba(0, 0, 0, .25);
        border: 1px solid var(--gi-border);
        border-radius: 12px;
        font-size: 14px;
        color-scheme: dark;
      }

      .gi-root .gi-field input::placeholder {
        color: var(--gi-muted);
      }

      .gi-root .gi-field input[aria-invalid="true"] {
        border-color: rgba(224, 155, 143, .65);
      }

      .gi-root .gi-field select option {
        background: #14171c;
        color: #e3eaf3;
      }

      .gi-root .gi-filter-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 9px;
      }

      .gi-root .gi-filter,
      .gi-root .gi-button,
      .gi-root .gi-icon-button {
        appearance: none;
        color: var(--gi-secondary);
        border: 1px solid var(--gi-border);
        background: rgba(0, 0, 0, .12);
        border-radius: 999px;
        cursor: pointer;
        text-decoration: none;
        transition:
          background .2s ease,
          border-color .2s ease,
          color .2s ease;
      }

      .gi-root .gi-filter {
        padding: 10px 17px;
        min-height: 42px;
        font-size: 12px;
      }

      .gi-root .gi-filter.is-active,
      .gi-root .gi-filter:hover,
      .gi-root .gi-button:hover,
      .gi-root .gi-icon-button:hover {
        background: rgba(221, 233, 249, .07);
        border-color: var(--gi-border-strong);
        color: var(--gi-text);
      }

      .gi-root .gi-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        align-self: flex-start;
        gap: 18px;
        padding: 12px 20px;
        min-height: 46px;
        font-size: 12px;
        line-height: 1.5;
      }

      .gi-root .gi-button-small {
        min-height: 34px;
        padding: 7px 12px;
        font-size: 11px;
      }

      .gi-root .gi-icon-button {
        width: 36px;
        height: 36px;
        display: grid;
        place-items: center;
        font-size: 17px;
      }

      .gi-root .gi-gallery {
        display: grid;
        grid-template-columns:
          repeat(3, minmax(0, 1fr));
        gap: clamp(12px, 2vw, 22px);
      }

      .gi-root .gi-invention-card {
        appearance: none;
        display: flex;
        flex-direction: column;
        gap: 18px;
        min-width: 0;
        min-height: 340px;
        padding: clamp(18px, 2.6vw, 30px);
        border: 1px solid var(--gi-border);
        border-radius: 24px;
        background: var(--gi-glass);
        color: var(--gi-text);
        text-align: left;
        cursor: pointer;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        transition:
          border-color .25s ease,
          background .25s ease,
          transform .25s ease;
      }

      .gi-root .gi-invention-card:hover {
        border-color: var(--gi-border-strong);
        background: rgba(0, 0, 0, .28);
        transform: translateY(-2px);
      }

      .gi-root .gi-invention-card.is-selected {
        border-color: rgba(189, 211, 239, .38);
        background: rgba(154, 183, 220, .055);
      }

      .gi-root .gi-card-top,
      .gi-root .gi-card-bottom,
      .gi-root .gi-inline-between {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
      }

      .gi-root .gi-wrap {
        flex-wrap: wrap;
      }

      .gi-root .gi-card-symbol {
        font-size: 20px;
        color: rgba(207, 224, 246, .65);
      }

      .gi-root .gi-invention-card h3 {
        font-size: clamp(17px, 2vw, 22px);
        font-weight: 400;
        letter-spacing: -.025em;
        line-height: 1.5;
      }

      .gi-root .gi-invention-card p {
        color: var(--gi-secondary);
        font-size: 12px;
        line-height: 1.85;
      }

      .gi-root .gi-domain-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .gi-root .gi-domain-list span {
        color: var(--gi-muted);
        font-size: 10px;
        padding: 5px 9px;
        border: 1px solid var(--gi-border);
        border-radius: 7px;
      }

      .gi-root .gi-card-metrics {
        display: grid;
        grid-template-columns:
          repeat(3, minmax(0, 1fr));
        gap: 8px;
        padding-top: 18px;
        margin-top: auto;
        border-top: 1px solid var(--gi-border);
      }

      .gi-root .gi-card-metrics > span {
        display: flex;
        flex-direction: column;
        gap: 5px;
        font-size: 10px;
        color: var(--gi-muted);
      }

      .gi-root .gi-card-metrics strong {
        color: var(--gi-text);
        font-size: 23px;
        font-weight: 300;
      }

      .gi-root .gi-card-bottom {
        color: var(--gi-muted);
        font-size: 10px;
      }

      .gi-root .gi-card-bottom strong {
        font-weight: 400;
        color: var(--gi-secondary);
        font-variant-numeric: tabular-nums;
      }

      .gi-root .gi-card-track,
      .gi-root .gi-score-track {
        height: 3px;
        border-radius: 99px;
        background: rgba(225, 236, 250, .07);
        overflow: hidden;
      }

      .gi-root .gi-card-track > div,
      .gi-root .gi-score-fill {
        height: 100%;
        background: linear-gradient(
          90deg,
          rgba(145, 165, 191, .42),
          rgba(211, 228, 250, .78)
        );
        border-radius: inherit;
      }

      .gi-root .gi-center {
        display: flex;
        justify-content: center;
      }

      .gi-root .gi-workspace {
        display: flex;
        flex-direction: column;
        gap: clamp(22px, 4vw, 42px);
        min-width: 0;
        scroll-margin-top: 24px;
      }

      .gi-root .gi-workspace-header {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 18px;
        padding: clamp(22px, 4vw, 48px) 0;
        border-top: 1px solid var(--gi-border);
      }

      .gi-root .gi-workspace-header h2 {
        max-width: 1000px;
        font-size: clamp(28px, 5vw, 56px);
        font-weight: 300;
        letter-spacing: -.045em;
        line-height: 1.25;
      }

      .gi-root .gi-workspace-meta {
        justify-content: flex-start;
      }

      .gi-root .gi-workspace-tabs {
        display: flex;
        align-items: center;
        gap: 4px;
        overflow-x: auto;
        border-bottom: 1px solid var(--gi-border);
        scrollbar-width: thin;
        scrollbar-color:
          rgba(225, 236, 250, .18)
          transparent;
      }

      .gi-root .gi-workspace-tabs button {
        appearance: none;
        flex: 0 0 auto;
        padding: 16px 18px;
        min-height: 50px;
        border: 0;
        border-bottom: 1px solid transparent;
        background: transparent;
        color: var(--gi-muted);
        font-size: 12px;
        cursor: pointer;
        white-space: nowrap;
      }

      .gi-root .gi-workspace-tabs button.is-active {
        color: var(--gi-text);
        border-bottom-color:
          rgba(215, 231, 251, .85);
        background:
          rgba(225, 236, 250, .025);
      }

      .gi-root .gi-workspace-tabs button:hover {
        color: var(--gi-text);
      }

      .gi-root .gi-workspace-content {
        min-width: 0;
      }

      .gi-root .gi-two-columns,
      .gi-root .gi-three-columns {
        display: grid;
        grid-template-columns:
          repeat(2, minmax(0, 1fr));
        gap: 18px;
        align-items: start;
      }

      .gi-root .gi-three-columns {
        grid-template-columns:
          repeat(3, minmax(0, 1fr));
      }

      .gi-root .gi-detail-field {
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;
        padding: 13px 0;
        border-bottom: 1px solid
          rgba(225, 236, 250, .065);
      }

      .gi-root .gi-detail-field > span {
        font-size: 10px;
        color: var(--gi-muted);
        letter-spacing: .075em;
        text-transform: uppercase;
        line-height: 1.7;
      }

      .gi-root .gi-detail-field > div {
        color: var(--gi-secondary);
        font-size: 13px;
        line-height: 1.85;
      }

      .gi-root .gi-text-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-left: 18px;
        margin: 0;
        color: var(--gi-secondary);
        font-size: 13px;
        line-height: 1.8;
      }

      .gi-root .gi-text-list li::marker {
        color: rgba(193, 211, 235, .45);
      }

      .gi-root .gi-notice {
        display: flex;
        align-items: flex-start;
        gap: 13px;
        padding: 17px 19px;
        border-left: 1px solid
          rgba(199, 217, 241, .3);
        background: rgba(0, 0, 0, .12);
        border-radius: 0 12px 12px 0;
        color: var(--gi-secondary);
        font-size: 12px;
        line-height: 1.85;
      }

      .gi-root .gi-notice-dot {
        flex: 0 0 5px;
        width: 5px;
        height: 5px;
        margin-top: 8px;
        border-radius: 50%;
        background: rgba(209, 225, 246, .7);
      }

      .gi-root .gi-fingerprint {
        font-family:
          ui-monospace,
          SFMono-Regular,
          Consolas,
          monospace;
        font-size: 11px;
        color: var(--gi-muted);
        overflow-wrap: anywhere;
      }

      .gi-root .gi-source-links {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .gi-root .gi-source-link {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 16px;
        border: 1px solid var(--gi-border);
        border-radius: 12px;
        background: rgba(0, 0, 0, .12);
      }

      .gi-root .gi-source-link a {
        color: rgba(206, 224, 249, .9);
        font-size: 12px;
        line-height: 1.7;
        text-decoration: none;
        overflow-wrap: anywhere;
      }

      .gi-root .gi-source-link a:hover {
        text-decoration: underline;
      }

      .gi-root .gi-source-link small {
        font-size: 10px;
        color: var(--gi-muted);
      }

      .gi-root .gi-equation {
        display: flex;
        flex-direction: column;
        gap: 13px;
        padding: clamp(20px, 4vw, 36px);
        border: 1px solid var(--gi-border);
        border-radius: 16px;
        background: rgba(0, 0, 0, .22);
      }

      .gi-root .gi-equation > span {
        font-size: 10px;
        color: var(--gi-muted);
        text-transform: uppercase;
        letter-spacing: .12em;
      }

      .gi-root .gi-equation > div {
        font-family:
          "Times New Roman",
          Georgia,
          serif;
        font-size: clamp(19px, 3vw, 29px);
        line-height: 1.65;
        color: var(--gi-text);
        overflow-wrap: anywhere;
      }

      .gi-root .gi-equation small {
        color: var(--gi-muted);
        font-size: 11px;
        line-height: 1.7;
      }

      .gi-root .gi-mechanism-pair {
        display: grid;
        grid-template-columns:
          minmax(0, 1fr) auto minmax(0, 1fr);
        align-items: center;
        gap: clamp(12px, 3vw, 30px);
        padding: 20px 0;
      }

      .gi-root .gi-mechanism-pair > div {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .gi-root .gi-mechanism-pair h4 {
        font-size: clamp(16px, 2.2vw, 23px);
        font-weight: 400;
        line-height: 1.5;
      }

      .gi-root .gi-mechanism-connector {
        color: var(--gi-muted);
        font-size: 26px;
      }

      .gi-root .gi-unit {
        color: var(--gi-muted);
        font-family: monospace;
        font-size: 13px;
      }

      .gi-root .gi-score {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 6px 0;
      }

      .gi-root .gi-score-label {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        color: var(--gi-secondary);
        font-size: 12px;
      }

      .gi-root .gi-score-label strong {
        font-weight: 400;
        font-variant-numeric: tabular-nums;
      }

      .gi-root .gi-score-track {
        height: 4px;
      }

      .gi-root .gi-graph-container {
        min-width: 0;
        border: 1px solid var(--gi-border);
        border-radius: 24px;
        background: rgba(0, 0, 0, .20);
        overflow: hidden;
      }

      .gi-root .gi-graph-toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 16px;
        padding: 16px;
        border-bottom: 1px solid var(--gi-border);
      }

      .gi-root .gi-graph-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
        color: var(--gi-muted);
        font-size: 11px;
      }

      .gi-root .gi-check {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: var(--gi-secondary);
        font-size: 12px;
        cursor: pointer;
      }

      .gi-root .gi-check input {
        width: 15px;
        height: 15px;
        accent-color: #a9bcd4;
      }

      .gi-root .gi-graph-scroll {
        width: 100%;
        max-height: 720px;
        overflow: auto;
        scrollbar-width: thin;
        scrollbar-color:
          rgba(225, 236, 250, .2)
          transparent;
        background-image:
          radial-gradient(
            rgba(225, 236, 250, .075) .6px,
            transparent .6px
          );
        background-size: 24px 24px;
      }

      .gi-root .gi-graph {
        display: block;
        max-width: none;
        margin: 0 auto;
        user-select: none;
      }

      .gi-root .gi-graph-node,
      .gi-root .gi-graph-edge {
        cursor: pointer;
      }

      .gi-root .gi-graph-node:hover rect {
        stroke-opacity: .9;
      }

      .gi-root .gi-graph-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 12px 24px;
        padding: 16px;
        border-top: 1px solid var(--gi-border);
      }

      .gi-root .gi-graph-legend > span {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--gi-muted);
        font-size: 10px;
      }

      .gi-root .gi-legend-line {
        display: inline-block;
        width: 23px;
        height: 0;
        border-top: 1px solid #8996a6;
      }

      .gi-root .gi-legend-line.is-proposed {
        border-top: 1px dashed #d0b99a;
      }

      .gi-root .gi-inspection-layout {
        display: grid;
        grid-template-columns:
          minmax(220px, .8fr)
          minmax(0, 1.5fr);
        gap: 18px;
        align-items: start;
      }

      .gi-root .gi-index-list {
        display: flex;
        flex-direction: column;
        gap: 7px;
        max-height: 360px;
        overflow: auto;
        scrollbar-width: thin;
      }

      .gi-root .gi-list-button {
        appearance: none;
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 13px 15px;
        text-align: left;
        color: var(--gi-secondary);
        background: rgba(0, 0, 0, .14);
        border: 1px solid var(--gi-border);
        border-radius: 10px;
        font-size: 12px;
        line-height: 1.6;
        cursor: pointer;
      }

      .gi-root .gi-list-button small {
        color: var(--gi-muted);
        font-size: 10px;
      }

      .gi-root .gi-list-button:hover,
      .gi-root .gi-list-button.is-selected {
        border-color: var(--gi-border-strong);
        background: rgba(225, 236, 250, .045);
        color: var(--gi-text);
      }

      .gi-root .gi-interface-flow {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        color: var(--gi-muted);
      }

      .gi-root .gi-interface-flow button {
        text-align: center;
      }

      .gi-root .gi-parameter-grid {
        display: grid;
        grid-template-columns:
          repeat(3, minmax(0, .7fr))
          minmax(0, 1.5fr);
        align-items: start;
        gap: 14px;
      }

      .gi-root .gi-variable-symbol {
        font-family:
          Georgia,
          "Times New Roman",
          serif;
        font-size: 22px;
        color: var(--gi-text);
      }

      .gi-root .gi-error-text {
        font-size: 12px;
        color: #e0a99e;
        line-height: 1.7;
      }

      .gi-root .gi-hypothesis-statement {
        font-size: clamp(17px, 2.4vw, 24px);
        font-weight: 350;
        color: var(--gi-text);
        line-height: 1.8;
        padding: 16px 0;
      }

      .gi-root .gi-falsification {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 22px;
        border: 1px solid
          rgba(214, 188, 154, .18);
        background: rgba(214, 188, 154, .025);
        border-radius: 16px;
      }

      .gi-root .gi-falsification p {
        font-size: 14px;
        line-height: 1.85;
        color: var(--gi-secondary);
      }

      .gi-root .gi-verification-timeline {
        display: flex;
        flex-direction: column;
        gap: 22px;
      }

      .gi-root .gi-verification-step {
        display: grid;
        grid-template-columns:
          48px minmax(0, 1fr);
        gap: 16px;
        align-items: start;
      }

      .gi-root .gi-step-number {
        width: 48px;
        height: 48px;
        display: grid;
        place-items: center;
        border: 1px solid var(--gi-border);
        border-radius: 50%;
        color: var(--gi-secondary);
        font-size: 12px;
        font-variant-numeric: tabular-nums;
      }

      .gi-root .gi-priority-display {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        padding: 26px 0;
      }

      .gi-root .gi-priority-display > strong {
        font-size: clamp(48px, 8vw, 78px);
        font-weight: 250;
        letter-spacing: -.06em;
        font-variant-numeric: tabular-nums;
      }

      .gi-root .gi-validation-list {
        display: flex;
        flex-direction: column;
      }

      .gi-root .gi-validation-list > div {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 15px;
        padding: 15px 0;
        border-bottom: 1px solid var(--gi-border);
        font-size: 13px;
        color: var(--gi-secondary);
      }

      .gi-root .gi-validation-list > div > span:last-child {
        color: var(--gi-muted);
        text-align: right;
        font-size: 11px;
      }

      .gi-root .gi-transfer-grid {
        display: grid;
        grid-template-columns:
          repeat(3, minmax(0, 1fr));
        gap: 12px;
      }

      .gi-root .gi-transfer-card {
        display: flex;
        flex-direction: column;
        gap: 15px;
        min-width: 0;
        padding: 22px;
        border: 1px solid var(--gi-border);
        border-radius: 17px;
        background: rgba(0, 0, 0, .12);
        color: var(--gi-text);
        text-decoration: none;
        transition:
          border-color .2s ease,
          background .2s ease;
      }

      .gi-root a.gi-transfer-card:hover {
        border-color: var(--gi-border-strong);
        background: rgba(225, 236, 250, .045);
      }

      .gi-root .gi-transfer-card h4 {
        font-size: 17px;
        font-weight: 400;
      }

      .gi-root .gi-transfer-card p {
        color: var(--gi-secondary);
        font-size: 12px;
        line-height: 1.8;
      }

      .gi-root .gi-transfer-card small {
        margin-top: auto;
        color: var(--gi-muted);
        font-size: 10px;
      }

      .gi-root .gi-transfer-card.is-unavailable {
        opacity: .45;
      }

      .gi-root .gi-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 16px;
        padding: clamp(32px, 6vw, 72px) 24px;
        border: 1px solid var(--gi-border);
        border-radius: 22px;
        background: rgba(0, 0, 0, .12);
      }

      .gi-root .gi-empty-symbol {
        color: var(--gi-muted);
        font-size: 30px;
      }

      .gi-root .gi-empty h3 {
        font-size: 20px;
        font-weight: 350;
      }

      .gi-root .gi-empty p {
        max-width: 500px;
        color: var(--gi-muted);
        font-size: 13px;
        line-height: 1.8;
      }

      .gi-root .gi-footer {
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        padding: 24px 0;
        border-top: 1px solid var(--gi-border);
        color: var(--gi-muted);
        font-size: 10px;
        line-height: 1.8;
      }

      @media (max-width: 1100px) {
        .gi-root .gi-gallery {
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .gi-root .gi-parameter-grid {
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .gi-root .gi-three-columns {
          grid-template-columns:
            minmax(0, 1fr);
        }
      }

      @media (max-width: 760px) {
        .gi-root .gi-two-columns,
        .gi-root .gi-inspection-layout {
          grid-template-columns:
            minmax(0, 1fr);
        }

        .gi-root .gi-collection-metrics,
        .gi-root .gi-metric-grid {
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .gi-root .gi-search-toolbar {
          grid-template-columns:
            minmax(0, 1fr);
        }

        .gi-root .gi-transfer-grid {
          grid-template-columns:
            minmax(0, 1fr);
        }

        .gi-root .gi-panel {
          border-radius: 20px;
        }

        .gi-root .gi-graph-scroll {
          max-height: 520px;
        }

        .gi-root .gi-field input,
        .gi-root .gi-field select {
          font-size: 16px;
        }
      }

      @media (max-width: 540px) {
        .gi-root {
          gap: 32px;
        }

        .gi-root .gi-gallery {
          grid-template-columns:
            minmax(0, 1fr);
        }

        .gi-root .gi-invention-card {
          min-height: 290px;
        }

        .gi-root .gi-metric {
          padding: 16px;
          border-radius: 16px;
        }

        .gi-root .gi-metric > strong {
          font-size: 25px;
        }

        .gi-root .gi-panel {
          padding: 19px;
          gap: 17px;
        }

        .gi-root .gi-mechanism-pair {
          grid-template-columns:
            minmax(0, 1fr);
          text-align: center;
        }

        .gi-root .gi-mechanism-connector {
          transform: rotate(90deg);
        }

        .gi-root .gi-parameter-grid {
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .gi-root .gi-parameter-grid .gi-field {
          grid-column: 1 / -1;
        }

        .gi-root .gi-verification-step {
          grid-template-columns:
            32px minmax(0, 1fr);
          gap: 9px;
        }

        .gi-root .gi-step-number {
          width: 32px;
          height: 32px;
          font-size: 10px;
        }

        .gi-root .gi-workspace-tabs button {
          padding: 14px;
        }

        .gi-root .gi-button {
          max-width: 100%;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .gi-root *,
        .gi-root *::before,
        .gi-root *::after {
          transition: none !important;
          animation: none !important;
          scroll-behavior: auto !important;
        }
      }
    `}</style>
  );
}


/* ==========================================================
   NAMED EXPORT
========================================================== */

export {
  GenesisInvention,
};

export type {
  GenesisInventionProps,
};