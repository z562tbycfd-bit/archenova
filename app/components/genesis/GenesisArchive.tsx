"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  loadArchiveWorkspaceAction,
  loadArchiveEntryAction,
  exportFounderArchiveAction,
} from "../../genesis/actions/archive";

import type {
  ArchiveExportMode,
  ArchiveWorkspaceSummary,
} from "../../genesis/actions/archive";

import type {
  ArchiveJsonValue,
  ArchiveJsonObject,
  FounderArtifactKind,
  FounderDecisionStatus,
  FounderArchiveOrder,
  FounderArchiveSummary,
  FounderArchiveEntry,
  FounderArchiveInspection,
  FounderScientificContext,
} from "../../../lib/genesis/founderArchive";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 07.6 — FOUNDER ARCHIVE INTERFACE

   Persistent Scientific Assets

   Scientific inspection
   Historical evidence
   Embedded dependencies
   Revision comparison
   Founder assessment
   Portable scientific state

   Generation is automatic.
   Preservation is intentional.
========================================================== */

export interface GenesisArchiveProps {
  initialEntryId?: string;
}

type ArchiveTab =
  | "overview"
  | "artifact"
  | "science"
  | "evidence"
  | "dependencies"
  | "founder"
  | "history"
  | "integrity"
  | "portable";

type KindFilter =
  | "all"
  | FounderArtifactKind;

type StatusFilter =
  | "all"
  | FounderDecisionStatus;

type IconName =
  | "archive"
  | "search"
  | "shield"
  | "history"
  | "network"
  | "download"
  | "code"
  | "science"
  | "layers"
  | "document"
  | "arrow"
  | "refresh"
  | "lock"
  | "check"
  | "warning"
  | "copy";

interface SelectedAsset {
  entry: FounderArchiveEntry;

  inspection: FounderArchiveInspection;

  history: FounderArchiveSummary[];
}

interface RevisionDifference {
  path: string;

  kind:
    | "added"
    | "removed"
    | "changed";

  previous: string;

  current: string;
}

/* ==========================================================
   CONFIGURATION
========================================================== */

const KINDS: readonly FounderArtifactKind[] = [
  "discovery",
  "invention",
  "construction",
  "simulation",
  "synthesis",
];

const STATUSES: readonly FounderDecisionStatus[] = [
  "preserved",
  "under-review",
  "research-priority",
  "development-candidate",
  "superseded",
  "withdrawn",
];

const TABS: {
  id: ArchiveTab;
  label: string;
}[] = [
  {
    id: "overview",
    label: "Overview",
  },
  {
    id: "artifact",
    label: "Artifact",
  },
  {
    id: "science",
    label: "Science",
  },
  {
    id: "evidence",
    label: "Evidence",
  },
  {
    id: "dependencies",
    label: "Dependencies",
  },
  {
    id: "founder",
    label: "Founder",
  },
  {
    id: "history",
    label: "History",
  },
  {
    id: "integrity",
    label: "Integrity",
  },
  {
    id: "portable",
    label: "Portable State",
  },
];

const CONTEXT_FIELDS: {
  key: Exclude<
    keyof FounderScientificContext,
    "evidence"
  >;

  label: string;

  description: string;
}[] = [
  {
    key: "equations",
    label: "Equations",
    description:
      "Preserved mathematical relationships and governing expressions.",
  },
  {
    key: "structures",
    label: "Scientific Structures",
    description:
      "Preserved structural and functional representations.",
  },
  {
    key: "parameters",
    label: "Parameters",
    description:
      "Scientific quantities, variables and configuration values.",
  },
  {
    key: "initialConditions",
    label: "Initial Conditions",
    description:
      "The recorded starting state of the scientific model.",
  },
  {
    key: "boundaryConditions",
    label: "Boundary Conditions",
    description:
      "Constraints defining the model's admissible domain.",
  },
  {
    key: "experimentalConditions",
    label: "Experimental Conditions",
    description:
      "Conditions recorded for experiments or reference simulations.",
  },
  {
    key: "numericalMethods",
    label: "Numerical Methods",
    description:
      "Preserved computational methods and numerical procedures.",
  },
  {
    key: "experimentalResults",
    label: "Experimental Results",
    description:
      "Recorded results. Preservation does not establish experimental validity.",
  },
  {
    key: "verificationResults",
    label: "Verification Results",
    description:
      "Recorded verification information and associated limitations.",
  },
  {
    key: "integrationConditions",
    label: "Integration Conditions",
    description:
      "Requirements governing the interaction of scientific components.",
  },
  {
    key: "assumptions",
    label: "Assumptions",
    description:
      "Conditions assumed rather than independently established.",
  },
  {
    key: "limitations",
    label: "Limitations",
    description:
      "Boundaries of applicability and interpretation.",
  },
  {
    key: "unresolvedConditions",
    label: "Unresolved Conditions",
    description:
      "Questions and conditions requiring further investigation.",
  },
];

const PAGE_SIZE = 30;

const JSON_PAGE_SIZE = 25;

const MAXIMUM_DIFFERENCES = 100;

const MAXIMUM_COMPARISON_NODES = 50000;

const MAXIMUM_COMPARISON_DEPTH = 30;

/* ==========================================================
   ICON SYSTEM
========================================================== */

function ArchiveIcon({
  name,

  size = 18,
}: {
  name: IconName;

  size?: number;
}) {
  let content: ReactNode;

  switch (name) {
    case "archive":
      content = (
        <>
          <rect
            x="3"
            y="3"
            width="18"
            height="5"
            rx="1"
          />

          <path d="M5 8v13h14V8M10 12h4" />
        </>
      );

      break;

    case "search":
      content = (
        <>
          <circle cx="10.5" cy="10.5" r="6.5" />

          <path d="m16 16 5 5" />
        </>
      );

      break;

    case "shield":
      content = (
        <>
          <path d="M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6z" />

          <path d="m8 12 3 3 5-6" />
        </>
      );

      break;

    case "history":
      content = (
        <>
          <path d="M3 12a9 9 0 1 1 3 7M3 4v8h8" />

          <path d="M12 7v5l4 2" />
        </>
      );

      break;

    case "network":
      content = (
        <>
          <circle cx="12" cy="4" r="2" />

          <circle cx="5" cy="19" r="2" />

          <circle cx="19" cy="19" r="2" />

          <path d="M12 6v6M5 17v-5h14v5" />
        </>
      );

      break;

    case "download":
      content = (
        <>
          <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
        </>
      );

      break;

    case "code":
      content = (
        <>
          <path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18" />
        </>
      );

      break;

    case "science":
      content = (
        <>
          <path d="M9 3h6M10 3v7L4 20h16l-6-10V3M7 15h10" />
        </>
      );

      break;

    case "layers":
      content = (
        <>
          <path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5" />
        </>
      );

      break;

    case "document":
      content = (
        <>
          <path d="M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h8" />
        </>
      );

      break;

    case "arrow":
      content = (
        <path d="m9 5 7 7-7 7" />
      );

      break;

    case "refresh":
      content = (
        <>
          <path d="M20 8a8 8 0 1 0 0 8M20 2v6h-6" />
        </>
      );

      break;

    case "lock":
      content = (
        <>
          <rect
            x="5"
            y="10"
            width="14"
            height="11"
            rx="2"
          />

          <path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v3" />
        </>
      );

      break;

    case "check":
      content = (
        <path d="m5 12 4 4L19 6" />
      );

      break;

    case "warning":
      content = (
        <>
          <path d="m12 3 10 18H2zM12 9v5M12 17h.01" />
        </>
      );

      break;

    case "copy":
      content = (
        <>
          <rect
            x="8"
            y="8"
            width="12"
            height="12"
            rx="2"
          />

          <path d="M16 8V4H4v12h4" />
        </>
      );

      break;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {content}
    </svg>
  );
}

/* ==========================================================
   PRESENTATION UTILITIES
========================================================== */

function humanize(
  value: string,
): string {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(
      /\b\w/g,
      (character) =>
        character.toUpperCase(),
    );
}

function formatDate(
  value: string | null,
): string {
  if (!value) {
    return "Not recorded";
  }

  const date =
    new Date(value);

  if (
    !Number.isFinite(date.getTime())
  ) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      year: "numeric",

      month: "short",

      day: "2-digit",

      timeZone: "UTC",
    },
  ).format(date);
}

function formatBytes(
  bytes: number,
): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(2)} MB`;
}

function shortFingerprint(
  value: string | null,
): string {
  if (!value) {
    return "Not recorded";
  }

  return `${value.slice(0, 12)}…${value.slice(-8)}`;
}

function isJsonObject(
  value: ArchiveJsonValue,
): value is ArchiveJsonObject {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function previewValue(
  value: ArchiveJsonValue | undefined,
): string {
  if (value === undefined) {
    return "Not present";
  }

  if (Array.isArray(value)) {
    return `Array · ${value.length} items`;
  }

  if (isJsonObject(value)) {
    return `Object · ${Object.keys(value).length} fields`;
  }

  if (typeof value === "string") {
    return value.length > 240
      ? `${value.slice(0, 240)}…`
      : value;
  }

  return String(value);
}

function safeExternalUrl(
  value: string | null,
): string | null {
  if (!value) {
    return null;
  }

  try {
    const url =
      new URL(value);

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

function getLatestEntries(
  entries: FounderArchiveSummary[],
): FounderArchiveSummary[] {
  const latest =
    new Map<
      string,
      FounderArchiveSummary
    >();

  for (const entry of entries) {
    const previous =
      latest.get(entry.lineageId);

    if (
      !previous ||
      entry.revision > previous.revision
    ) {
      latest.set(
        entry.lineageId,
        entry,
      );
    }
  }

  return Array.from(
    latest.values(),
  );
}

/* ==========================================================
   REVISION DIFFERENCE ENGINE

   Compares preserved JSON content.

   Bounded structural comparison.
   Not a scientific validity assessment.
========================================================== */

function compareScientificJson(
  previous: ArchiveJsonValue,

  current: ArchiveJsonValue,
): {
  differences: RevisionDifference[];

  truncated: boolean;
} {
  const differences:
    RevisionDifference[] = [];

  let nodes = 0;

  let truncated = false;

  function visit(
    before: ArchiveJsonValue | undefined,

    after: ArchiveJsonValue | undefined,

    path: string,

    depth: number,
  ): void {
    nodes++;

    if (
      nodes > MAXIMUM_COMPARISON_NODES ||
      depth > MAXIMUM_COMPARISON_DEPTH ||
      differences.length >=
        MAXIMUM_DIFFERENCES
    ) {
      truncated = true;

      return;
    }

    if (Object.is(before, after)) {
      return;
    }

    if (
      before === undefined ||
      after === undefined
    ) {
      differences.push({
        path,

        kind:
          before === undefined
            ? "added"
            : "removed",

        previous:
          previewValue(before),

        current:
          previewValue(after),
      });

      return;
    }

    if (
      Array.isArray(before) &&
      Array.isArray(after)
    ) {
      const length =
        Math.max(
          before.length,
          after.length,
        );

      for (
        let index = 0;
        index < length;
        index++
      ) {
        if (
          nodes >=
            MAXIMUM_COMPARISON_NODES ||

          differences.length >=
            MAXIMUM_DIFFERENCES
        ) {
          truncated = true;

          break;
        }

        visit(
          before[index],

          after[index],

          `${path}/${index}`,

          depth + 1,
        );
      }

      return;
    }

    if (
      isJsonObject(before) &&
      isJsonObject(after)
    ) {
      const keys =
        Array.from(
          new Set([
            ...Object.keys(before),

            ...Object.keys(after),
          ]),
        ).sort();

      for (const key of keys) {
        if (
          nodes >=
            MAXIMUM_COMPARISON_NODES ||

          differences.length >=
            MAXIMUM_DIFFERENCES
        ) {
          truncated = true;

          break;
        }

        const escapedKey =
          key
            .replace(/~/g, "~0")
            .replace(/\//g, "~1");

        visit(
          Object.prototype.hasOwnProperty.call(
            before,
            key,
          )
            ? before[key]
            : undefined,

          Object.prototype.hasOwnProperty.call(
            after,
            key,
          )
            ? after[key]
            : undefined,

          `${path}/${escapedKey}`,

          depth + 1,
        );
      }

      return;
    }

    differences.push({
      path,

      kind: "changed",

      previous:
        previewValue(before),

      current:
        previewValue(after),
    });
  }

  visit(
    previous,
    current,
    "",
    0,
  );

  return {
    differences,

    truncated,
  };
}

/* ==========================================================
   DOWNLOAD
========================================================== */

function downloadContent(
  filename: string,

  content: string,

  mediaType: string,
): void {
  const blob =
    new Blob(
      [content],
      {
        type: mediaType,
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
    () =>
      URL.revokeObjectURL(url),

    1000,
  );
}

/* ==========================================================
   SHARED UI
========================================================== */

function Glass({
  children,

  className = "",
}: {
  children: ReactNode;

  className?: string;
}) {
  return (
    <section
      className={`ga-glass ${className}`}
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
  eyebrow?: string;

  title: string;

  description?: string;
}) {
  return (
    <header className="ga-section-heading">
      {eyebrow && (
        <span className="ga-eyebrow">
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
    <div className="ga-metric">
      <span>{label}</span>

      <strong>{value}</strong>

      {detail && (
        <small>{detail}</small>
      )}
    </div>
  );
}

function InformationRow({
  label,

  children,
}: {
  label: string;

  children: ReactNode;
}) {
  return (
    <div className="ga-information-row">
      <span>{label}</span>

      <div>{children}</div>
    </div>
  );
}

function Notice({
  children,

  warning = false,
}: {
  children: ReactNode;

  warning?: boolean;
}) {
  return (
    <div
      className={
        warning
          ? "ga-notice ga-notice-warning"
          : "ga-notice"
      }
    >
      <ArchiveIcon
        name={
          warning
            ? "warning"
            : "shield"
        }
      />

      <div>{children}</div>
    </div>
  );
}

function TextList({
  items,

  empty = "No additional information recorded.",
}: {
  items: string[];

  empty?: string;
}) {
  if (items.length === 0) {
    return (
      <p className="ga-muted">
        {empty}
      </p>
    );
  }

  return (
    <ul className="ga-text-list">
      {items.map(
        (item, index) => (
          <li key={index}>
            {item}
          </li>
        ),
      )}
    </ul>
  );
}

function Fingerprint({
  value,
}: {
  value: string | null;
}) {
  const [copied, setCopied] =
    useState(false);

  async function copy() {
    if (!value) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        value,
      );

      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (!value) {
    return (
      <span className="ga-muted">
        Not recorded
      </span>
    );
  }

  return (
    <div className="ga-fingerprint">
      <code>{value}</code>

      <button
        type="button"
        className="ga-icon-button"
        aria-label="Copy fingerprint"
        title={
          copied
            ? "Copied"
            : "Copy fingerprint"
        }
        onClick={copy}
      >
        <ArchiveIcon
          name={
            copied
              ? "check"
              : "copy"
          }
          size={15}
        />
      </button>
    </div>
  );
}

/* ==========================================================
   ARCHIVE SYMBOL

   Decorative visual identity.

   Does not represent scientific data.
========================================================== */

function ArchiveSymbol() {
  return (
    <svg
      className="ga-archive-symbol"
      viewBox="0 0 320 210"
      fill="none"
      aria-hidden="true"
    >
      {[24, 43, 63, 84].map(
        (radius) => (
          <g key={radius}>
            <ellipse
              cx="160"
              cy="105"
              rx={radius}
              ry={radius * 0.62}
              transform="rotate(-28 160 105)"
              stroke="currentColor"
              strokeOpacity=".28"
              strokeWidth=".7"
            />

            <ellipse
              cx="160"
              cy="105"
              rx={radius}
              ry={radius * 0.62}
              transform="rotate(62 160 105)"
              stroke="currentColor"
              strokeOpacity=".18"
              strokeWidth=".7"
            />
          </g>
        ),
      )}

      {Array.from(
        {
          length: 64,
        },

        (_, index) => {
          const angle =
            index * 2.399963;

          const radius =
            18 +
            (index % 12) * 6;

          return (
            <circle
              key={index}
              cx={
                160 +
                Math.cos(angle) *
                  radius
              }
              cy={
                105 +
                Math.sin(angle) *
                  radius *
                  0.72
              }
              r={
                index % 7 === 0
                  ? 1.6
                  : 0.7
              }
              fill="currentColor"
              opacity={
                0.2 +
                (index % 5) * 0.12
              }
            />
          );
        },
      )}

      <circle
        cx="160"
        cy="105"
        r="4"
        fill="currentColor"
      />

      <circle
        cx="160"
        cy="105"
        r="12"
        stroke="currentColor"
        strokeOpacity=".35"
      />
    </svg>
  );
}

/* ==========================================================
   SCIENTIFIC DATA EXPLORER

   Lazy expansion.
   Paginated scientific arrays.
   Preserves native values.
   No arbitrary HTML rendering.
========================================================== */

function JsonNode({
  name,

  value,

  depth = 0,
}: {
  name: string;

  value: ArchiveJsonValue;

  depth?: number;
}) {
  const [expanded, setExpanded] =
    useState(false);

  const [page, setPage] =
    useState(0);

  const isArray =
    Array.isArray(value);

  const isObject =
    isJsonObject(value);

  const composite =
    isArray || isObject;

  const keys =
    useMemo(
      () =>
        isJsonObject(value)
          ? Object.keys(value)
          : [],

      [value],
    );

  const length =
    Array.isArray(value)
      ? value.length
      : keys.length;

  if (!composite) {
    return (
      <div className="ga-json-leaf">
        <span className="ga-json-key">
          {name}
        </span>

        <span
          className={
            typeof value === "number"
              ? "ga-json-number"
              : typeof value === "boolean"
                ? "ga-json-boolean"
                : "ga-json-value"
          }
        >
          {value === null
            ? "null"
            : String(value)}
        </span>
      </div>
    );
  }

  const start =
    page * JSON_PAGE_SIZE;

  const end =
    Math.min(
      start + JSON_PAGE_SIZE,
      length,
    );

  const canExpand =
    depth < 40;

  return (
    <div className="ga-json-node">
      <button
        type="button"
        className="ga-json-toggle"
        aria-expanded={expanded}
        disabled={!canExpand}
        onClick={() =>
          setExpanded(
            (current) => !current,
          )
        }
      >
        <span
          className={
            expanded
              ? "ga-json-chevron ga-expanded"
              : "ga-json-chevron"
          }
        >
          <ArchiveIcon
            name="arrow"
            size={13}
          />
        </span>

        <span className="ga-json-key">
          {name}
        </span>

        <span className="ga-json-type">
          {isArray
            ? `Array · ${length}`
            : `Object · ${length}`}
        </span>
      </button>

      {!canExpand && (
        <p className="ga-muted">
          Interactive depth limit reached.
          Export the complete artifact to
          inspect deeper data.
        </p>
      )}

      {expanded && canExpand && (
        <div className="ga-json-children">
          {length === 0 && (
            <p className="ga-muted">
              Empty
            </p>
          )}

          {Array.isArray(value)
            ? value
                .slice(start, end)
                .map(
                  (item, index) => (
                    <JsonNode
                      key={start + index}
                      name={`[${start + index}]`}
                      value={item}
                      depth={depth + 1}
                    />
                  ),
                )
            : isJsonObject(value)
              ? keys
                  .slice(start, end)
                  .map(
                    (key) => (
                      <JsonNode
                        key={key}
                        name={key}
                        value={value[key]}
                        depth={depth + 1}
                      />
                    ),
                  )
              : null}

          {length > JSON_PAGE_SIZE && (
            <div className="ga-pagination">
              <button
                type="button"
                className="ga-button"
                disabled={page === 0}
                onClick={() =>
                  setPage(
                    (current) =>
                      Math.max(
                        0,
                        current - 1,
                      ),
                  )
                }
              >
                Previous
              </button>

              <span>
                {start + 1}–{end} / {length}
              </span>

              <button
                type="button"
                className="ga-button"
                disabled={end >= length}
                onClick={() =>
                  setPage(
                    (current) =>
                      current + 1,
                  )
                }
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ScientificDataExplorer({
  data,

  label = "Scientific payload",
}: {
  data: ArchiveJsonValue;

  label?: string;
}) {
  return (
    <div className="ga-data-explorer">
      <div className="ga-data-toolbar">
        <ArchiveIcon
          name="code"
          size={16}
        />

        <span>{label}</span>

        <small>Native JSON</small>
      </div>

      <div className="ga-data-body">
        <JsonNode
          name="root"
          value={data}
        />
      </div>
    </div>
  );
}

/* ==========================================================
   SCIENTIFIC ASSET CARD
========================================================== */

function AssetCard({
  asset,

  selected,

  latest,

  onSelect,
}: {
  asset: FounderArchiveSummary;

  selected: boolean;

  latest: boolean;

  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className={
        selected
          ? "ga-asset-card ga-asset-selected"
          : "ga-asset-card"
      }
      aria-pressed={selected}
      onClick={onSelect}
    >
      <div className="ga-asset-top">
        <span className="ga-asset-kind">
          {humanize(asset.kind)}
        </span>

        <span className="ga-revision">
          R{asset.revision}
        </span>
      </div>

      <h4>{asset.title}</h4>

      <p>
        {asset.summary ||
          "Founder-preserved scientific artifact."}
      </p>

      <div className="ga-asset-status">
        <span
          className={`ga-status ga-status-${asset.status}`}
        >
          {humanize(asset.status)}
        </span>

        {!latest && (
          <span className="ga-muted">
            Historical
          </span>
        )}
      </div>

      {asset.tags.length > 0 && (
        <div className="ga-tags">
          {asset.tags
            .slice(0, 4)
            .map(
              (tag) => (
                <span key={tag}>
                  {tag}
                </span>
              ),
            )}
        </div>
      )}

      <div className="ga-asset-bottom">
        <span>
          {formatDate(
            asset.preservedAt,
          )}
        </span>

        <span>
          {asset.evidenceCount} evidence
          {" · "}
          {asset.dependencyCount} dependencies
        </span>
      </div>
    </button>
  );
}

/* ==========================================================
   EMPTY ARCHIVE
========================================================== */

function EmptyArchive() {
  return (
    <Glass className="ga-empty">
      <ArchiveSymbol />

      <span className="ga-eyebrow">
        Persistent Scientific Assets
      </span>

      <h3>
        Awaiting Founder Selection.
      </h3>

      <p>
        No scientific artifacts have been
        intentionally preserved in the
        Founder Archive registry.
      </p>

      <p>
        Genesis may generate discoveries,
        inventions, spatial constructions,
        simulations and integrated systems.
        Only explicitly selected artifacts
        become persistent scientific assets.
      </p>

      <div className="ga-empty-flow">
        <span>Generation</span>

        <ArchiveIcon
          name="arrow"
          size={14}
        />

        <span>Founder Selection</span>

        <ArchiveIcon
          name="arrow"
          size={14}
        />

        <span>Preservation</span>
      </div>

      <div className="ga-registry-path">
        <ArchiveIcon
          name="code"
          size={17}
        />

        <code>
          lib/genesis/founderArchive.ts
        </code>
      </div>

      <small>
        FOUNDER_ARCHIVE_REGISTRY
      </small>
    </Glass>
  );
}

/* ==========================================================
   ARCHIVE OVERVIEW
========================================================== */

function AssetOverview({
  entry,

  inspection,
}: {
  entry: FounderArchiveEntry;

  inspection: FounderArchiveInspection;
}) {
  return (
    <div className="ga-stack">
      <SectionHeading
        eyebrow="Scientific Asset"
        title="Preserved capability."
        description={
          entry.summary ||
          "The original scientific artifact is preserved independently of subsequent Signal revisions."
        }
      />

      <div className="ga-metrics ga-metrics-three">
        <Metric
          label="Artifact size"
          value={
            formatBytes(
              inspection.artifactBytes,
            )
          }
        />

        <Metric
          label="Total preserved state"
          value={
            formatBytes(
              inspection.totalBytes,
            )
          }
        />

        <Metric
          label="Revision"
          value={entry.revision}
        />

        <Metric
          label="Embedded evidence"
          value={
            inspection.evidenceCount
          }
        />

        <Metric
          label="Dependencies"
          value={
            inspection.dependencyCount
          }
        />

        <Metric
          label="Recorded equations"
          value={
            inspection.equationCount
          }
          detail="Supplementary context"
        />
      </div>

      <div className="ga-subpanel">
        <h4>Scientific identity</h4>

        <InformationRow label="Artifact">
          {entry.artifact.title}
        </InformationRow>

        <InformationRow label="Classification">
          {humanize(entry.kind)}
        </InformationRow>

        <InformationRow label="Preserved">
          {formatDate(entry.preservedAt)}
        </InformationRow>

        <InformationRow label="Source engine">
          {entry.artifact.sourceEngineVersion}
        </InformationRow>

        <InformationRow label="Source schema">
          {entry.artifact.sourceSchemaVersion}
        </InformationRow>

        <InformationRow label="Selected by">
          {entry.founderDecision.selectedBy}
        </InformationRow>

        <InformationRow label="Founder status">
          {humanize(
            entry.founderDecision.status,
          )}
        </InformationRow>
      </div>

      <div className="ga-subpanel">
        <h4>Preservation rationale</h4>

        <p className="ga-prose">
          {entry.founderDecision.rationale}
        </p>

        <div className="ga-tags">
          {entry.founderDecision.purposes.map(
            (purpose) => (
              <span key={purpose}>
                {humanize(purpose)}
              </span>
            ),
          )}
        </div>
      </div>

      <Notice>
        Archive preservation establishes
        the existence of a preserved
        scientific record. It does not
        independently establish scientific
        truth, engineering feasibility or
        experimental reproducibility.
      </Notice>
    </div>
  );
}

/* ==========================================================
   NATIVE ARTIFACT
========================================================== */

function ArtifactPanel({
  entry,
}: {
  entry: FounderArchiveEntry;
}) {
  return (
    <div className="ga-stack">
      <SectionHeading
        eyebrow="Original Scientific State"
        title="Artifact inspection."
        description="Explore the actual preserved scientific payload without substituting current generated data."
      />

      <div className="ga-subpanel">
        <InformationRow label="Artifact ID">
          <code>
            {entry.artifact.artifactId}
          </code>
        </InformationRow>

        <InformationRow label="Original fingerprint">
          <Fingerprint
            value={
              entry.artifact.artifactFingerprint
            }
          />
        </InformationRow>

        <InformationRow label="Payload fingerprint">
          <Fingerprint
            value={
              entry.artifact.payloadFingerprint
            }
          />
        </InformationRow>

        <InformationRow label="Captured">
          {entry.artifact.capturedAt}
        </InformationRow>
      </div>

      <ScientificDataExplorer
        key={
          entry.artifact.payloadFingerprint
        }
        data={
          entry.artifact.payload
        }
        label={
          entry.artifact.title
        }
      />
    </div>
  );
}

/* ==========================================================
   SCIENTIFIC CONTEXT
========================================================== */

function SciencePanel({
  entry,
}: {
  entry: FounderArchiveEntry;
}) {
  const context =
    entry.scientificContext;

  return (
    <div className="ga-stack">
      <SectionHeading
        eyebrow="Scientific Context"
        title="Conditions of knowledge."
        description="Inspect the mathematical, physical and experimental context recorded at preservation time."
      />

      <Notice>
        These sections contain supplementary
        preservation context. An empty section
        does not establish that the corresponding
        information is absent from the native
        artifact.
      </Notice>

      {CONTEXT_FIELDS.map(
        (field) => {
          const values =
            context[field.key];

          return (
            <details
              key={field.key}
              className="ga-disclosure"
            >
              <summary>
                <div>
                  <strong>
                    {field.label}
                  </strong>

                  <small>
                    {field.description}
                  </small>
                </div>

                <span className="ga-count">
                  {values.length}
                </span>
              </summary>

              <div className="ga-disclosure-body">
                {values.length === 0 ? (
                  <p className="ga-muted">
                    No supplementary records.
                    Inspect the native artifact
                    for its original content.
                  </p>
                ) : (
                  <ScientificDataExplorer
                    data={values}
                    label={field.label}
                  />
                )}
              </div>
            </details>
          );
        },
      )}
    </div>
  );
}

/* ==========================================================
   SOURCE LINEAGE
========================================================== */

function EvidencePanel({
  entry,
}: {
  entry: FounderArchiveEntry;
}) {
  const revision =
    entry.sourceRevision;

  const evidence =
    entry.scientificContext.evidence;

  const revisions = [
    {
      name: "Signal",
      value:
        revision.signalFingerprint,
    },
    {
      name: "Discovery",
      value:
        revision.discoveryFingerprint,
    },
    {
      name: "Invention",
      value:
        revision.inventionFingerprint,
    },
    {
      name: "Construction",
      value:
        revision.spatialFingerprint,
    },
    {
      name: "Simulation",
      value:
        revision.simulationFingerprint,
    },
    {
      name: "Synthesis",
      value:
        revision.synthesisFingerprint,
    },
  ];

  return (
    <div className="ga-stack">
      <SectionHeading
        eyebrow="Historical Provenance"
        title="Source lineage."
        description="The generation context remains fixed at the preserved revision."
      />

      <div className="ga-subpanel">
        <InformationRow label="Signal revision date">
          {formatDate(
            revision.signalUpdatedAt,
          )}
        </InformationRow>

        <div className="ga-source-lineage">
          {revisions.map(
            (item) => (
              <div
                key={item.name}
                className="ga-lineage-node"
              >
                <span
                  className={
                    item.value
                      ? "ga-lineage-dot ga-lineage-present"
                      : "ga-lineage-dot"
                  }
                />

                <div>
                  <strong>
                    {item.name}
                  </strong>

                  <Fingerprint
                    value={item.value}
                  />
                </div>
              </div>
            ),
          )}
        </div>
      </div>

      <SectionHeading
        title="Embedded Signal evidence"
        description={`${evidence.length} preserved evidence snapshots.`}
      />

      {evidence.length === 0 && (
        <Notice warning>
          No independent Signal evidence
          snapshot is embedded in this
          archive entry.
        </Notice>
      )}

      {evidence.map(
        (item) => {
          const url =
            safeExternalUrl(item.url);

          return (
            <details
              key={
                `${item.signalId}-${item.signalFingerprint}`
              }
              className="ga-disclosure"
            >
              <summary>
                <div>
                  <strong>
                    {item.title}
                  </strong>

                  <small>
                    {item.publisher ||
                      "Publisher not recorded"}
                    {" · "}
                    {formatDate(
                      item.publishedAt,
                    )}
                  </small>
                </div>

                <ArchiveIcon
                  name="document"
                  size={17}
                />
              </summary>

              <div className="ga-disclosure-body ga-stack">
                <InformationRow label="Signal ID">
                  <code>
                    {item.signalId}
                  </code>
                </InformationRow>

                <InformationRow label="Signal fingerprint">
                  <Fingerprint
                    value={
                      item.signalFingerprint
                    }
                  />
                </InformationRow>

                <InformationRow label="Evidence payload fingerprint">
                  <Fingerprint
                    value={
                      item.payloadFingerprint
                    }
                  />
                </InformationRow>

                <InformationRow label="Captured">
                  {item.capturedAt}
                </InformationRow>

                {url && (
                  <a
                    className="ga-external-link"
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open original source
                    <ArchiveIcon
                      name="arrow"
                      size={14}
                    />
                  </a>
                )}

                <ScientificDataExplorer
                  data={item.payload}
                  label="Preserved evidence"
                />
              </div>
            </details>
          );
        },
      )}

      <Notice>
        A preserved source URL or Signal
        snapshot is not proof that the
        source's scientific claims have
        been independently verified.
      </Notice>
    </div>
  );
}

/* ==========================================================
   SCIENTIFIC DEPENDENCIES
========================================================== */

function DependenciesPanel({
  entry,
}: {
  entry: FounderArchiveEntry;
}) {
  return (
    <div className="ga-stack">
      <SectionHeading
        eyebrow="Scientific Dependencies"
        title="Knowledge architecture."
        description="Inspect the embedded upstream artifacts on which this scientific asset depends."
      />

      <div className="ga-dependency-architecture">
        <div className="ga-dependency-root">
          <ArchiveIcon
            name="layers"
            size={25}
          />

          <span>
            {humanize(entry.kind)}
          </span>

          <strong>
            {entry.title}
          </strong>
        </div>

        {entry.dependencies.length > 0 && (
          <>
            <div className="ga-dependency-connector" />

            <div className="ga-dependency-grid">
              {entry.dependencies.map(
                (dependency, index) => (
                  <a
                    key={index}
                    className="ga-dependency-node"
                    href={`#ga-dependency-${entry.id}-${index}`}
                  >
                    <span>
                      {humanize(
                        dependency.relationship,
                      )}
                    </span>

                    <strong>
                      {dependency.artifact.title}
                    </strong>

                    <small>
                      {humanize(
                        dependency.artifact.kind,
                      )}
                    </small>
                  </a>
                ),
              )}
            </div>
          </>
        )}
      </div>

      {entry.dependencies.length === 0 && (
        <Notice>
          No upstream artifact snapshots
          are embedded. This does not
          establish scientific independence
          or completeness.
        </Notice>
      )}

      {entry.dependencies.map(
        (dependency, index) => (
          <details
            key={index}
            id={`ga-dependency-${entry.id}-${index}`}
            className="ga-disclosure"
          >
            <summary>
              <div>
                <strong>
                  {dependency.artifact.title}
                </strong>

                <small>
                  {humanize(
                    dependency.relationship,
                  )}
                </small>
              </div>

              <ArchiveIcon
                name="network"
                size={17}
              />
            </summary>

            <div className="ga-disclosure-body ga-stack">
              <p className="ga-prose">
                {dependency.description ||
                  "Embedded scientific dependency."}
              </p>

              <InformationRow label="Artifact ID">
                <code>
                  {dependency.artifact.artifactId}
                </code>
              </InformationRow>

              <InformationRow label="Original fingerprint">
                <Fingerprint
                  value={
                    dependency.artifact
                      .artifactFingerprint
                  }
                />
              </InformationRow>

              <InformationRow label="Payload fingerprint">
                <Fingerprint
                  value={
                    dependency.artifact
                      .payloadFingerprint
                  }
                />
              </InformationRow>

              <InformationRow label="Source engine">
                {
                  dependency.artifact
                    .sourceEngineVersion
                }
              </InformationRow>

              <ScientificDataExplorer
                data={
                  dependency.artifact.payload
                }
                label="Embedded artifact"
              />
            </div>
          </details>
        ),
      )}
    </div>
  );
}

/* ==========================================================
   FOUNDER ASSESSMENT
========================================================== */

function FounderPanel({
  entry,
}: {
  entry: FounderArchiveEntry;
}) {
  const decision =
    entry.founderDecision;

  const assessments = [
    {
      label: "Preservation rationale",

      value:
        decision.rationale,
    },
    {
      label: "Scientific assessment",

      value:
        decision.scientificAssessment,
    },
    {
      label: "Engineering assessment",

      value:
        decision.engineeringAssessment,
    },
    {
      label: "Civilization assessment",

      value:
        decision.civilizationAssessment,
    },
    {
      label: "Founder notes",

      value:
        decision.notes,
    },
  ];

  return (
    <div className="ga-stack">
      <SectionHeading
        eyebrow="Founder Authority"
        title="Intentional preservation."
        description="Founder-authored judgments remain distinguishable from Genesis-generated scientific content."
      />

      <div className="ga-subpanel">
        <InformationRow label="Selected by">
          {decision.selectedBy}
        </InformationRow>

        <InformationRow label="Selection time">
          {decision.selectedAt}
        </InformationRow>

        <InformationRow label="Explicit selection recorded">
          Yes
        </InformationRow>

        <InformationRow label="Status">
          {humanize(decision.status)}
        </InformationRow>

        <InformationRow label="Selection purposes">
          <div className="ga-tags">
            {decision.purposes.map(
              (purpose) => (
                <span key={purpose}>
                  {humanize(purpose)}
                </span>
              ),
            )}
          </div>
        </InformationRow>
      </div>

      {assessments.map(
        (assessment) => (
          <div
            className="ga-subpanel"
            key={assessment.label}
          >
            <h4>
              {assessment.label}
            </h4>

            <p className="ga-prose">
              {assessment.value ||
                "Not recorded."}
            </p>
          </div>
        ),
      )}

      <div className="ga-subpanel">
        <h4>Unresolved concerns</h4>

        <TextList
          items={
            decision.unresolvedConcerns
          }
        />
      </div>

      <div className="ga-subpanel">
        <h4>Next scientific actions</h4>

        <TextList
          items={
            decision.nextActions
          }
        />
      </div>

      <Notice>
        Founder selection and assessment
        are preserved decisions. They do
        not grant scientific or engineering
        validation. The recorded Founder
        identity is not independently
        authenticated by archive fingerprints.
      </Notice>
    </div>
  );
}

/* ==========================================================
   REVISION HISTORY
========================================================== */

function HistoryPanel({
  entry,

  history,

  comparison,

  comparisonBusy,

  onSelect,

  onCompare,
}: {
  entry: FounderArchiveEntry;

  history: FounderArchiveSummary[];

  comparison: FounderArchiveEntry | null;

  comparisonBusy: boolean;

  onSelect: (
    summary: FounderArchiveSummary,
  ) => void;

  onCompare: (
    summary: FounderArchiveSummary,
  ) => void;
}) {
  const difference =
    useMemo(
      () => {
        if (!comparison) {
          return null;
        }

        return compareScientificJson(
          comparison.artifact.payload,

          entry.artifact.payload,
        );
      },

      [comparison, entry],
    );

  return (
    <div className="ga-stack">
      <SectionHeading
        eyebrow="Scientific Continuity"
        title="Revision history."
        description="Every preserved revision remains available without overwriting its historical predecessor."
      />

      <div className="ga-history">
        {history.map(
          (revision) => (
            <div
              key={revision.id}
              className={
                revision.id === entry.id
                  ? "ga-history-item ga-history-current"
                  : "ga-history-item"
              }
            >
              <div className="ga-history-marker">
                R{revision.revision}
              </div>

              <div className="ga-history-content">
                <strong>
                  {revision.title}
                </strong>

                <small>
                  {formatDate(
                    revision.preservedAt,
                  )}
                  {" · "}
                  {humanize(
                    revision.status,
                  )}
                </small>

                <code>
                  {shortFingerprint(
                    revision.fingerprint,
                  )}
                </code>

                <div className="ga-button-row">
                  <button
                    type="button"
                    className="ga-button"
                    disabled={
                      revision.id === entry.id
                    }
                    onClick={() =>
                      onSelect(revision)
                    }
                  >
                    {revision.id === entry.id
                      ? "Current inspection"
                      : "Inspect revision"}
                  </button>

                  {revision.id !== entry.id && (
                    <button
                      type="button"
                      className="ga-button"
                      disabled={
                        comparisonBusy
                      }
                      onClick={() =>
                        onCompare(revision)
                      }
                    >
                      Compare
                    </button>
                  )}
                </div>
              </div>
            </div>
          ),
        )}
      </div>

      {comparisonBusy && (
        <p
          className="ga-muted"
          role="status"
        >
          Loading preserved revision...
        </p>
      )}

      {comparison && difference && (
        <div className="ga-subpanel ga-stack">
          <SectionHeading
            title={`Revision ${comparison.revision} → Revision ${entry.revision}`}
            description="Structural comparison of the original scientific payloads."
          />

          <InformationRow label="Payload fingerprint">
            {comparison.artifact.payloadFingerprint ===
            entry.artifact.payloadFingerprint
              ? "Identical"
              : "Different"}
          </InformationRow>

          <InformationRow label="Founder decision">
            {humanize(
              comparison.founderDecision.status,
            )}
            {" → "}
            {humanize(
              entry.founderDecision.status,
            )}
          </InformationRow>

          <InformationRow label="Signal revision">
            {comparison.sourceRevision.signalFingerprint ===
            entry.sourceRevision.signalFingerprint
              ? "Unchanged"
              : "Changed"}
          </InformationRow>

          <InformationRow label="Embedded evidence">
            {
              comparison.scientificContext
                .evidence.length
            }
            {" → "}
            {
              entry.scientificContext
                .evidence.length
            }
          </InformationRow>

          <InformationRow label="Dependencies">
            {comparison.dependencies.length}
            {" → "}
            {entry.dependencies.length}
          </InformationRow>

          <div className="ga-comparison-summary">
            <strong>
              {difference.differences.length}
            </strong>

            <span>
              {difference.truncated
                ? "Differences shown · comparison limited"
                : "Payload differences detected"}
            </span>
          </div>

          {difference.differences.length === 0 &&
            !difference.truncated && (
              <p className="ga-muted">
                No structural differences
                detected in the scientific
                payload.
              </p>
            )}

          {difference.differences.map(
            (item, index) => (
              <div
                key={index}
                className="ga-difference"
              >
                <div className="ga-difference-heading">
                  <span>
                    {humanize(item.kind)}
                  </span>

                  <code>
                    {item.path || "/"}
                  </code>
                </div>

                <div className="ga-difference-grid">
                  <div>
                    <small>
                      Comparison revision
                    </small>

                    <p>
                      {item.previous}
                    </p>
                  </div>

                  <div>
                    <small>
                      Inspected revision
                    </small>

                    <p>
                      {item.current}
                    </p>
                  </div>
                </div>
              </div>
            ),
          )}

          {difference.truncated && (
            <Notice warning>
              The interactive comparison
              reached its processing limit.
              Export both complete revisions
              for exhaustive inspection.
            </Notice>
          )}

          <Notice>
            Structural changes do not
            establish scientific improvement.
            Arrays are compared by position.
            This is not a complete semantic
            comparison of the scientific model.
          </Notice>
        </div>
      )}
    </div>
  );
}

/* ==========================================================
   INTEGRITY INSPECTION
========================================================== */

function IntegrityPanel({
  entry,

  inspection,
}: {
  entry: FounderArchiveEntry;

  inspection: FounderArchiveInspection;
}) {
  const checks = [
    {
      label: "Archive integrity",

      value:
        inspection.integrityValid
          ? "Passed"
          : "Failed",

      positive:
        inspection.integrityValid,
    },
    {
      label: "Explicit Founder selection",

      value:
        inspection.founderSelected
          ? "Recorded"
          : "Not recorded",

      positive:
        inspection.founderSelected,
    },
    {
      label: "Source revision",

      value:
        inspection.sourceRevisionPreserved
          ? "Preserved"
          : "Not preserved",

      positive:
        inspection.sourceRevisionPreserved,
    },
    {
      label: "Current Signal dependency",

      value: "Not required",

      positive: true,
    },
    {
      label: "Source authentication",

      value: "Not established",

      positive: false,
    },
    {
      label: "Scientific validation",

      value: "Not established",

      positive: false,
    },
    {
      label: "Engineering validation",

      value: "Not granted",

      positive: false,
    },
  ];

  return (
    <div className="ga-stack">
      <SectionHeading
        eyebrow="Scientific Integrity"
        title="Preservation is not verification."
        description="Integrity results are obtained from the existing server-side Founder Archive Engine."
      />

      <div className="ga-integrity-grid">
        {checks.map(
          (check) => (
            <div
              key={check.label}
              className="ga-integrity-item"
            >
              <ArchiveIcon
                name={
                  check.positive
                    ? "check"
                    : "warning"
                }
                size={18}
              />

              <div>
                <span>
                  {check.label}
                </span>

                <strong>
                  {check.value}
                </strong>
              </div>
            </div>
          ),
        )}
      </div>

      <div className="ga-subpanel">
        <h4>Archive identity</h4>

        <InformationRow label="Archive entry ID">
          <code>{entry.id}</code>
        </InformationRow>

        <InformationRow label="Lineage ID">
          <code>{entry.lineageId}</code>
        </InformationRow>

        <InformationRow label="Entry fingerprint">
          <Fingerprint
            value={entry.fingerprint}
          />
        </InformationRow>

        <InformationRow label="Previous entry ID">
          <code>
            {entry.previousEntryId ||
              "Initial revision"}
          </code>
        </InformationRow>

        <InformationRow label="Previous fingerprint">
          <Fingerprint
            value={
              entry.previousEntryFingerprint
            }
          />
        </InformationRow>
      </div>

      <div className="ga-subpanel">
        <h4>Integrity errors</h4>

        <TextList
          items={inspection.errors}
          empty="No integrity errors reported by the archive engine."
        />
      </div>

      <div className="ga-subpanel">
        <h4>
          Scientific and preservation warnings
        </h4>

        <TextList
          items={inspection.warnings}
          empty="No additional warnings reported."
        />
      </div>

      <Notice>
        SHA-256 fingerprints detect
        differences relative to the
        preserved content and its recorded
        fingerprints. They are not digital
        signatures and do not authenticate
        authorship or scientific truth.
      </Notice>
    </div>
  );
}

/* ==========================================================
   PORTABLE STATE
========================================================== */

function PortablePanel({
  entry,

  busy,

  onExport,
}: {
  entry: FounderArchiveEntry | null;

  busy: boolean;

  onExport: (
    mode: ArchiveExportMode,
  ) => void;
}) {
  const options: {
    mode: ArchiveExportMode;

    title: string;

    description: string;

    icon: IconName;

    disabled: boolean;
  }[] = [
    {
      mode: "entry",

      title: "Scientific artifact entry",

      description:
        "Complete selected archive entry, including its embedded scientific payload, evidence and dependencies.",

      icon: "document",

      disabled: !entry,
    },
    {
      mode: "lineage",

      title: "Complete scientific lineage",

      description:
        "All preserved revisions belonging to the selected scientific asset.",

      icon: "history",

      disabled: !entry,
    },
    {
      mode: "collection",

      title: "Complete Founder Archive",

      description:
        "Portable archive state containing all preserved scientific assets and their revision histories.",

      icon: "archive",

      disabled: false,
    },
    {
      mode: "registry",

      title: "VS Code registry source",

      description:
        "TypeScript registry declaration for explicit Founder-controlled source management.",

      icon: "code",

      disabled: false,
    },
  ];

  return (
    <div className="ga-stack">
      <SectionHeading
        eyebrow="Portable Scientific State"
        title="Knowledge beyond infrastructure."
        description="Export preserved scientific information without requiring a database, cloud storage provider or current Signal revision."
      />

      {options.map(
        (option) => (
          <div
            className="ga-export-card"
            key={option.mode}
          >
            <div className="ga-export-icon">
              <ArchiveIcon
                name={option.icon}
                size={23}
              />
            </div>

            <div>
              <h4>
                {option.title}
              </h4>

              <p>
                {option.description}
              </p>
            </div>

            <button
              type="button"
              className="ga-button"
              disabled={
                busy ||
                option.disabled
              }
              onClick={() =>
                onExport(option.mode)
              }
            >
              <ArchiveIcon
                name="download"
                size={15}
              />

              Export
            </button>
          </div>
        ),
      )}

      <Notice>
        Export does not create a new
        Founder decision, modify the
        registry or automatically transfer
        a scientific capability into
        another ArcheNova system.
      </Notice>

      <div className="ga-subpanel">
        <h4>
          Founder-controlled reuse
        </h4>

        <p className="ga-prose">
          Review the preserved artifact,
          its source revision, assumptions,
          dependencies and unresolved
          conditions before incorporating
          it into future scientific work.
        </p>

        <div className="ga-transfer-grid">
          {[
            {
              name: "Aetherion",

              description:
                "Candidate technical and engineering capabilities.",
            },
            {
              name: "Framework",

              description:
                "Candidate structural and institutional requirements.",
            },
            {
              name: "Episteme",

              description:
                "Candidate scientific knowledge and reasoning context.",
            },
          ].map(
            (system) => (
              <div key={system.name}>
                <strong>
                  {system.name}
                </strong>

                <p>
                  {system.description}
                </p>
              </div>
            ),
          )}
        </div>

        <small className="ga-muted">
          Potential reuse destinations.
          Automated transfer is not implemented
          in this interface.
        </small>
      </div>
    </div>
  );
}

/* ==========================================================
   MAIN INTERFACE
========================================================== */

export default function GenesisArchive({
  initialEntryId,
}: GenesisArchiveProps = {}) {
  const [workspace, setWorkspace] =
    useState<
      ArchiveWorkspaceSummary | null
    >(null);

  const [selected, setSelected] =
    useState<SelectedAsset | null>(
      null,
    );

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [comparison, setComparison] =
    useState<FounderArchiveEntry | null>(
      null,
    );

  const [tab, setTab] =
    useState<ArchiveTab>(
      "overview",
    );

  const [query, setQuery] =
    useState("");

  const [kind, setKind] =
    useState<KindFilter>("all");

  const [status, setStatus] =
    useState<StatusFilter>("all");

  const [order, setOrder] =
    useState<FounderArchiveOrder>(
      "newest",
    );

  const [
    includeHistory,
    setIncludeHistory,
  ] = useState(false);

  const [page, setPage] =
    useState(0);

  const [
    workspaceBusy,
    setWorkspaceBusy,
  ] = useState(true);

  const [
    entryBusy,
    setEntryBusy,
  ] = useState(false);

  const [
    comparisonBusy,
    setComparisonBusy,
  ] = useState(false);

  const [
    exportBusy,
    setExportBusy,
  ] = useState(false);

  const [
    workspaceError,
    setWorkspaceError,
  ] = useState("");

  const [
    operationError,
    setOperationError,
  ] = useState("");

  const [message, setMessage] =
    useState("");

  const [
    showCollectionPortable,
    setShowCollectionPortable,
  ] = useState(false);

  const workspaceRequest =
    useRef(0);

  const entryRequest =
    useRef(0);

  const comparisonRequest =
    useRef(0);

  const exportRequest =
    useRef(0);

  const exportLock =
    useRef(false);

  const inspectorRef =
    useRef<HTMLElement | null>(
      null,
    );

  /* ========================================================
     WORKSPACE LOADING
  ======================================================== */

  const refreshWorkspace =
    useCallback(
      async () => {
        const request =
          ++workspaceRequest.current;

        entryRequest.current++;

        comparisonRequest.current++;

        exportRequest.current++;

        exportLock.current = false;

        setWorkspaceBusy(true);

        setEntryBusy(false);

        setComparisonBusy(false);

        setExportBusy(false);

        setWorkspaceError("");

        setOperationError("");

        setMessage("");

        setWorkspace(null);

        setSelected(null);

        setSelectedId(null);

        setComparison(null);

        setPage(0);

        try {
          const response =
            await loadArchiveWorkspaceAction();

          if (
            request !==
            workspaceRequest.current
          ) {
            return;
          }

          if (response.ok === false) {
  throw new Error(
    response.error,
  );
}

          setWorkspace(
            response.workspace,
          );
        } catch (error) {
          if (
            request !==
            workspaceRequest.current
          ) {
            return;
          }

          setWorkspaceError(
            error instanceof Error
              ? error.message
              : "Unable to load Founder Archive.",
          );
        } finally {
          if (
            request ===
            workspaceRequest.current
          ) {
            setWorkspaceBusy(false);
          }
        }
      },

      [],
    );

  useEffect(
    () => {
      void refreshWorkspace();

      return () => {
        workspaceRequest.current++;

        entryRequest.current++;

        comparisonRequest.current++;

        exportRequest.current++;

        exportLock.current = false;
      };
    },

    [refreshWorkspace],
  );

  /* ========================================================
     ASSET LOADING
  ======================================================== */

  const selectAsset =
    useCallback(
      async (
        summary: FounderArchiveSummary,

        collectionFingerprint: string,

        nextTab: ArchiveTab =
          "overview",

        scroll = false,
      ) => {
        const request =
          ++entryRequest.current;

        comparisonRequest.current++;

        setSelectedId(
          summary.id,
        );

        setSelected(null);

        setComparison(null);

        setComparisonBusy(false);

        setEntryBusy(true);

        setOperationError("");

        setMessage("");

        setTab(nextTab);

        try {
          const response =
            await loadArchiveEntryAction(
              summary.id,

              summary.fingerprint,

              collectionFingerprint,
            );

          if (
            request !==
            entryRequest.current
          ) {
            return;
          }

          if (response.ok === false) {
            throw new Error(
              response.error,
            );
          }

          if (
            response.entry.id !==
              summary.id ||

            response.entry.fingerprint !==
              summary.fingerprint
          ) {
            throw new Error(
              "The returned scientific asset does not match the selected revision.",
            );
          }

          setSelected({
            entry:
              response.entry,

            inspection:
              response.inspection,

            history:
              response.history,
          });

          if (scroll) {
            window.requestAnimationFrame(
              () => {
                if (
                  request ===
                    entryRequest.current &&

                  window.matchMedia(
                    "(max-width: 900px)",
                  ).matches
                ) {
                  inspectorRef.current
                    ?.scrollIntoView({
                      behavior:
                        window.matchMedia(
                          "(prefers-reduced-motion: reduce)",
                        ).matches
                          ? "auto"
                          : "smooth",

                      block: "start",
                    });
                }
              },
            );
          }
        } catch (error) {
          if (
            request !==
            entryRequest.current
          ) {
            return;
          }

          setOperationError(
            error instanceof Error
              ? error.message
              : "Scientific asset inspection failed.",
          );
        } finally {
          if (
            request ===
            entryRequest.current
          ) {
            setEntryBusy(false);
          }
        }
      },

      [],
    );

  useEffect(
    () => {
      if (
        !workspace ||
        !initialEntryId
      ) {
        return;
      }

      const initial =
        workspace.entries.find(
          (entry) =>
            entry.id === initialEntryId,
        );

      if (initial) {
        void selectAsset(
          initial,

          workspace.fingerprint,
        );
      }
    },

    [
      workspace,
      initialEntryId,
      selectAsset,
    ],
  );

  /* ========================================================
     REVISION COMPARISON
  ======================================================== */

  async function compareRevision(
    summary: FounderArchiveSummary,
  ) {
    if (
      !workspace ||
      !selected ||
      summary.lineageId !==
        selected.entry.lineageId
    ) {
      return;
    }

    const request =
      ++comparisonRequest.current;

    const activeEntry =
      entryRequest.current;

    setComparisonBusy(true);

    setComparison(null);

    setOperationError("");

    try {
      const response =
        await loadArchiveEntryAction(
          summary.id,

          summary.fingerprint,

          workspace.fingerprint,
        );

      if (
        request !==
          comparisonRequest.current ||

        activeEntry !==
          entryRequest.current
      ) {
        return;
      }

      if (response.ok === false) {
        throw new Error(
          response.error,
        );
      }

      if (
        response.entry.id !==
          summary.id ||

        response.entry.fingerprint !==
          summary.fingerprint ||

        response.entry.lineageId !==
          selected.entry.lineageId
      ) {
        throw new Error(
          "Historical revision mismatch.",
        );
      }

      setComparison(
        response.entry,
      );
    } catch (error) {
      if (
        request ===
          comparisonRequest.current &&

        activeEntry ===
          entryRequest.current
      ) {
        setOperationError(
          error instanceof Error
            ? error.message
            : "Revision comparison failed.",
        );
      }
    } finally {
      if (
        request ===
        comparisonRequest.current
      ) {
        setComparisonBusy(false);
      }
    }
  }

  /* ========================================================
     EXPORT
  ======================================================== */

  async function exportArchive(
    mode: ArchiveExportMode,
  ) {
    if (
      !workspace ||
      exportLock.current
    ) {
      return;
    }

    const summary =
      workspace.entries.find(
        (entry) =>
          entry.id === selectedId,
      );

    if (
      (mode === "entry" ||
        mode === "lineage") &&
      !summary
    ) {
      return;
    }

    exportLock.current = true;

    const request =
      ++exportRequest.current;

    setExportBusy(true);

    setOperationError("");

    setMessage("");

    try {
      const response =
        await exportFounderArchiveAction(
          mode,

          workspace.fingerprint,

          summary?.id,

          summary?.fingerprint,
        );

      if (
        request !==
        exportRequest.current
      ) {
        return;
      }

      if (response.ok === false) {
        throw new Error(
          response.error,
        );
      }

      const expectedFingerprint =
        mode === "entry"
          ? summary?.fingerprint
          : workspace.fingerprint;

      if (
        response.fingerprint !==
        expectedFingerprint
      ) {
        throw new Error(
          "Export revision mismatch.",
        );
      }

      downloadContent(
        response.filename,

        response.content,

        response.mediaType,
      );

      setMessage(
        `Export prepared: ${response.filename}`,
      );
    } catch (error) {
      if (
        request ===
        exportRequest.current
      ) {
        setOperationError(
          error instanceof Error
            ? error.message
            : "Portable export failed.",
        );
      }
    } finally {
      if (
        request ===
        exportRequest.current
      ) {
        exportLock.current = false;

        setExportBusy(false);
      }
    }
  }

  /* ========================================================
     FILTERING
  ======================================================== */

  const latestEntries =
    useMemo(
      () =>
        getLatestEntries(
          workspace?.entries || [],
        ),

      [workspace],
    );

  const latestIds =
    useMemo(
      () =>
        new Set(
          latestEntries.map(
            (entry) => entry.id,
          ),
        ),

      [latestEntries],
    );

  const filteredEntries =
    useMemo(
      () => {
        const terms =
          query
            .slice(0, 500)
            .normalize("NFKC")
            .toLowerCase()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 10);

        const source =
          includeHistory
            ? workspace?.entries || []
            : latestEntries;

        const entries =
          source.filter(
            (entry) => {
              if (
                kind !== "all" &&
                entry.kind !== kind
              ) {
                return false;
              }

              if (
                status !== "all" &&
                entry.status !== status
              ) {
                return false;
              }

              const content = [
                entry.title,

                entry.summary,

                entry.kind,

                entry.status,

                entry.selectedBy,

                entry.id,

                entry.lineageId,

                entry.fingerprint,

                ...entry.tags,

                ...entry.purposes,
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

        return entries.sort(
          (a, b) => {
            switch (order) {
              case "oldest":
                return (
                  Date.parse(
                    a.preservedAt,
                  ) -
                    Date.parse(
                      b.preservedAt,
                    ) ||

                  a.id.localeCompare(
                    b.id,
                  )
                );

              case "title":
                return (
                  a.title.localeCompare(
                    b.title,
                  ) ||

                  a.id.localeCompare(
                    b.id,
                  )
                );

              case "revision":
                return (
                  b.revision -
                    a.revision ||

                  a.id.localeCompare(
                    b.id,
                  )
                );

              default:
                return (
                  Date.parse(
                    b.preservedAt,
                  ) -
                    Date.parse(
                      a.preservedAt,
                    ) ||

                  a.id.localeCompare(
                    b.id,
                  )
                );
            }
          },
        );
      },

      [
        workspace,
        latestEntries,
        query,
        kind,
        status,
        order,
        includeHistory,
      ],
    );

  useEffect(
    () => {
      setPage(0);
    },

    [
      query,
      kind,
      status,
      order,
      includeHistory,
    ],
  );

  const pageCount =
    Math.max(
      1,

      Math.ceil(
        filteredEntries.length /
          PAGE_SIZE,
      ),
    );

  const activePage =
    Math.min(
      page,
      pageCount - 1,
    );

  const visibleEntries =
    filteredEntries.slice(
      activePage * PAGE_SIZE,

      (activePage + 1) *
        PAGE_SIZE,
    );

  /* ========================================================
     ACTIVE INSPECTOR
  ======================================================== */

  function renderInspector() {
    if (entryBusy) {
      return (
        <div
          className="ga-inspector-placeholder"
          role="status"
        >
          <div className="ga-loading-ring" />

          <h3>
            Inspecting scientific asset.
          </h3>

          <p>
            Retrieving preserved scientific
            state and integrity information.
          </p>
        </div>
      );
    }

    if (!selected) {
      const summary =
        workspace?.entries.find(
          (entry) =>
            entry.id === selectedId,
        );

      return (
        <div className="ga-inspector-placeholder">
          <ArchiveIcon
            name="layers"
            size={40}
          />

          <h3>
            {summary
              ? "Scientific asset unavailable."
              : "Select a scientific asset."}
          </h3>

          <p>
            {summary
              ? "The selected asset could not be loaded for interactive inspection."
              : "Explore preserved scientific structures, evidence, conditions and historical revisions."}
          </p>

          {summary && (
            <div className="ga-button-row">
              <button
                type="button"
                className="ga-button"
                disabled={exportBusy}
                onClick={() =>
                  void exportArchive(
                    "entry",
                  )
                }
              >
                Export entry
              </button>

              <button
                type="button"
                className="ga-button"
                onClick={() => {
                  if (workspace) {
                    void selectAsset(
                      summary,

                      workspace.fingerprint,
                    );
                  }
                }}
              >
                Retry inspection
              </button>
            </div>
          )}
        </div>
      );
    }

    const {
      entry,
      inspection,
      history,
    } = selected;

    switch (tab) {
      case "artifact":
        return (
          <ArtifactPanel
            key={entry.id}
            entry={entry}
          />
        );

      case "science":
        return (
          <SciencePanel
            key={entry.id}
            entry={entry}
          />
        );

      case "evidence":
        return (
          <EvidencePanel
            key={entry.id}
            entry={entry}
          />
        );

      case "dependencies":
        return (
          <DependenciesPanel
            key={entry.id}
            entry={entry}
          />
        );

      case "founder":
        return (
          <FounderPanel
            entry={entry}
          />
        );

      case "history":
        return (
          <HistoryPanel
            entry={entry}
            history={history}
            comparison={comparison}
            comparisonBusy={
              comparisonBusy
            }
            onSelect={(summary) => {
              if (workspace) {
                void selectAsset(
                  summary,

                  workspace.fingerprint,

                  "history",
                );
              }
            }}
            onCompare={(summary) =>
              void compareRevision(
                summary,
              )
            }
          />
        );

      case "integrity":
        return (
          <IntegrityPanel
            entry={entry}
            inspection={inspection}
          />
        );

      case "portable":
        return (
          <PortablePanel
            entry={entry}
            busy={exportBusy}
            onExport={(mode) =>
              void exportArchive(mode)
            }
          />
        );

      default:
        return (
          <AssetOverview
            entry={entry}
            inspection={inspection}
          />
        );
    }
  }

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <div className="genesis-archive">
      <header className="ga-header">
        <div className="ga-header-top">
          <span className="ga-eyebrow">
            Genesis / 06 / Preservation
          </span>

          <span className="ga-authority">
            <ArchiveIcon
              name="lock"
              size={13}
            />

            Founder controlled
          </span>
        </div>

        <div className="ga-header-main">
          <div>
            <h2>
              Founder Archive.
            </h2>

            <p>
              Scientific assets beyond
              the lifetime of their
              original generation.
            </p>
          </div>

          <button
            type="button"
            className="ga-button"
            disabled={
              workspaceBusy ||
              exportBusy
            }
            onClick={() =>
              void refreshWorkspace()
            }
          >
            <ArchiveIcon
              name="refresh"
              size={16}
            />

            Refresh
          </button>
        </div>

        <div className="ga-header-caption">
          <span>
            Scientific continuity
          </span>

          <span>
            Historical provenance
          </span>

          <span>
            Portable knowledge
          </span>
        </div>
      </header>

      {workspaceBusy && (
        <Glass className="ga-loading">
          <div className="ga-loading-ring" />

          <p role="status">
            Loading Founder Archive...
          </p>
        </Glass>
      )}

      {workspaceError && (
        <Glass>
          <div
            className="ga-error"
            role="alert"
          >
            <ArchiveIcon
              name="warning"
              size={22}
            />

            <div>
              <strong>
                Archive unavailable
              </strong>

              <p>
                {workspaceError}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="ga-button"
            onClick={() =>
              void refreshWorkspace()
            }
          >
            Retry
          </button>
        </Glass>
      )}

      {workspace && (
        <>
          <div className="ga-metrics ga-metrics-main">
            <Metric
              label="Scientific assets"
              value={
                workspace.statistics
                  .lineages
              }
              detail="Distinct lineages"
            />

            <Metric
              label="Preserved entries"
              value={
                workspace.statistics
                  .total
              }
              detail="All revisions"
            />

            <Metric
              label="Historical revisions"
              value={
                workspace.statistics
                  .historicalRevisions
              }
            />

            <Metric
              label="Research priorities"
              value={
                workspace.statistics
                  .researchPriorities
              }
            />

            <Metric
              label="Embedded evidence"
              value={
                workspace.statistics
                  .embeddedEvidence
              }
              detail="Across all revisions"
            />

            <Metric
              label="Embedded dependencies"
              value={
                workspace.statistics
                  .embeddedDependencies
              }
              detail="Across all revisions"
            />
          </div>

          <Glass className="ga-control-panel">
            <div className="ga-control-top">
              <div className="ga-search">
                <ArchiveIcon
                  name="search"
                  size={19}
                />

                <input
                  type="search"
                  aria-label="Search scientific assets"
                  placeholder="Search scientific assets..."
                  value={query}
                  maxLength={500}
                  onChange={(event) =>
                    setQuery(
                      event.target.value,
                    )
                  }
                />
              </div>

              <button
                type="button"
                className="ga-button"
                aria-expanded={
                  showCollectionPortable
                }
                onClick={() =>
                  setShowCollectionPortable(
                    (current) =>
                      !current,
                  )
                }
              >
                <ArchiveIcon
                  name="archive"
                  size={17}
                />

                Portable Archive
              </button>
            </div>

            <div className="ga-kind-filters">
              {(
                [
                  "all",
                  ...KINDS,
                ] as KindFilter[]
              ).map(
                (item) => (
                  <button
                    type="button"
                    key={item}
                    aria-pressed={
                      kind === item
                    }
                    className={
                      kind === item
                        ? "ga-filter ga-filter-active"
                        : "ga-filter"
                    }
                    onClick={() =>
                      setKind(item)
                    }
                  >
                    {humanize(item)}

                    <small>
                      {item === "all"
                        ? latestEntries.length
                        : latestEntries.filter(
                            (entry) =>
                              entry.kind ===
                              item,
                          ).length}
                    </small>
                  </button>
                ),
              )}
            </div>

            <div className="ga-filter-bottom">
              <label className="ga-select-label">
                Status

                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(
                      event.target.value as StatusFilter,
                    )
                  }
                >
                  <option value="all">
                    All statuses
                  </option>

                  {STATUSES.map(
                    (item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {humanize(item)}
                      </option>
                    ),
                  )}
                </select>
              </label>

              <label className="ga-select-label">
                Order

                <select
                  value={order}
                  onChange={(event) =>
                    setOrder(
                      event.target.value as FounderArchiveOrder,
                    )
                  }
                >
                  <option value="newest">
                    Newest
                  </option>

                  <option value="oldest">
                    Oldest
                  </option>

                  <option value="title">
                    Title
                  </option>

                  <option value="revision">
                    Revision
                  </option>
                </select>
              </label>

              <label className="ga-checkbox">
                <input
                  type="checkbox"
                  checked={includeHistory}
                  onChange={(event) =>
                    setIncludeHistory(
                      event.target.checked,
                    )
                  }
                />

                Include historical revisions
              </label>
            </div>
          </Glass>

          {showCollectionPortable && (
            <Glass>
              <PortablePanel
                entry={null}
                busy={exportBusy}
                onExport={(mode) =>
                  void exportArchive(mode)
                }
              />
            </Glass>
          )}

          {operationError && (
            <div
              className="ga-error"
              role="alert"
            >
              <ArchiveIcon
                name="warning"
                size={19}
              />

              <p>
                {operationError}
              </p>

              <button
                type="button"
                className="ga-button"
                onClick={() =>
                  setOperationError("")
                }
              >
                Dismiss
              </button>
            </div>
          )}

          {message && (
            <div
              className="ga-message"
              role="status"
            >
              <ArchiveIcon
                name="check"
                size={18}
              />

              <span>
                {message}
              </span>
            </div>
          )}

          {workspace.entries.length === 0 ? (
            <EmptyArchive />
          ) : (
            <div className="ga-workspace">
              <Glass className="ga-gallery">
                <div className="ga-gallery-heading">
                  <div>
                    <span className="ga-eyebrow">
                      Scientific Assets
                    </span>

                    <h3>
                      Preserved collection
                    </h3>
                  </div>

                  <span className="ga-count">
                    {filteredEntries.length}
                  </span>
                </div>

                {visibleEntries.length === 0 && (
                  <div className="ga-no-results">
                    <ArchiveIcon
                      name="search"
                      size={27}
                    />

                    <p>
                      No matching scientific
                      assets.
                    </p>

                    <button
                      type="button"
                      className="ga-button"
                      onClick={() => {
                        setQuery("");

                        setKind("all");

                        setStatus("all");
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                )}

                <div className="ga-asset-list">
                  {visibleEntries.map(
                    (asset) => (
                      <AssetCard
                        key={asset.id}
                        asset={asset}
                        selected={
                          selectedId ===
                          asset.id
                        }
                        latest={
                          latestIds.has(
                            asset.id,
                          )
                        }
                        onSelect={() =>
                          void selectAsset(
                            asset,

                            workspace.fingerprint,

                            "overview",

                            true,
                          )
                        }
                      />
                    ),
                  )}
                </div>

                {pageCount > 1 && (
                  <div className="ga-pagination">
                    <button
                      type="button"
                      className="ga-button"
                      disabled={
                        activePage === 0
                      }
                      onClick={() =>
                        setPage(
                          activePage - 1,
                        )
                      }
                    >
                      Previous
                    </button>

                    <span>
                      {activePage + 1}
                      {" / "}
                      {pageCount}
                    </span>

                    <button
                      type="button"
                      className="ga-button"
                      disabled={
                        activePage >=
                        pageCount - 1
                      }
                      onClick={() =>
                        setPage(
                          activePage + 1,
                        )
                      }
                    >
                      Next
                    </button>
                  </div>
                )}
              </Glass>

              <section
                ref={inspectorRef}
                className="ga-glass ga-inspector"
                aria-label="Scientific asset inspector"
              >
                {selected && (
                  <header className="ga-inspector-header">
                    <div className="ga-inspector-meta">
                      <span className="ga-eyebrow">
                        {
                          humanize(
                            selected.entry.kind,
                          )
                        }
                        {" / "}
                        Revision {
                          selected.entry.revision
                        }
                      </span>

                      <span className="ga-integrity-label">
                        <ArchiveIcon
                          name="shield"
                          size={14}
                        />

                        Integrity checked
                      </span>
                    </div>

                    <h3>
                      {selected.entry.title}
                    </h3>

                    <div className="ga-tags">
                      {selected.entry.tags.map(
                        (tag) => (
                          <span key={tag}>
                            {tag}
                          </span>
                        ),
                      )}
                    </div>
                  </header>
                )}

                {selected && (
                  <nav
                    className="ga-tabs"
                    aria-label="Archive inspection sections"
                  >
                    {TABS.map(
                      (item) => (
                        <button
                          type="button"
                          key={item.id}
                          aria-pressed={
                            tab === item.id
                          }
                          className={
                            tab === item.id
                              ? "ga-tab ga-tab-active"
                              : "ga-tab"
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
                )}

                <div className="ga-inspector-body">
                  {renderInspector()}
                </div>
              </section>
            </div>
          )}

          <Glass className="ga-archive-footer">
            <div>
              <span className="ga-eyebrow">
                Archive State
              </span>

              <h4>
                Independent of current generation.
              </h4>

              <p>
                Schema {workspace.schemaVersion}
                {" · "}
                Engine {workspace.engineVersion}
                {" · "}
                Source-controlled registry
              </p>
            </div>

            <div className="ga-footer-fingerprint">
              <small>
                Collection fingerprint
              </small>

              <Fingerprint
                value={
                  workspace.fingerprint
                }
              />
            </div>
          </Glass>
        </>
      )}

      <style jsx global>{`
        /* ==================================================
           ARCHENOVA / GENESIS
           FOUNDER ARCHIVE — OBSIDIAN GLASS
        ================================================== */

        .genesis-archive {
          --ga-text: rgba(244, 247, 252, 0.94);
          --ga-muted: rgba(202, 213, 229, 0.58);
          --ga-soft: rgba(219, 228, 241, 0.76);
          --ga-line: rgba(226, 235, 250, 0.10);
          --ga-accent: #a8bedc;
          --ga-glass: rgba(0, 0, 0, 0.18);

          width: 100%;
          min-width: 0;
          color: var(--ga-text);
          color-scheme: dark;
          display: flex;
          flex-direction: column;
          gap: 24px;
          padding: 18px 0 32px;
          font-family: inherit;
        }

        .genesis-archive *,
        .genesis-archive *::before,
        .genesis-archive *::after {
          box-sizing: border-box;
        }

        .genesis-archive h2,
        .genesis-archive h3,
        .genesis-archive h4,
        .genesis-archive p {
          margin: 0;
        }

        .genesis-archive button,
        .genesis-archive input,
        .genesis-archive select {
          font-family: inherit;
        }

        .genesis-archive button {
          cursor: pointer;
        }

        .genesis-archive button:disabled {
          cursor: not-allowed;
          opacity: 0.4;
        }

        .genesis-archive button:focus-visible,
        .genesis-archive a:focus-visible,
        .genesis-archive input:focus-visible,
        .genesis-archive select:focus-visible,
        .genesis-archive summary:focus-visible {
          outline: 2px solid rgba(174, 204, 245, 0.85);
          outline-offset: 4px;
        }

        .genesis-archive code {
          font-family:
            "SFMono-Regular",
            Consolas,
            monospace;
          font-size: 11px;
          overflow-wrap: anywhere;
          word-break: break-word;
        }

        /* GLASS */

        .genesis-archive .ga-glass {
          min-width: 0;
          padding: clamp(18px, 3vw, 34px);
          border: 1px solid var(--ga-line);
          border-radius: 24px;
          background: var(--ga-glass);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.025),
            0 16px 50px rgba(0, 0, 0, 0.06);
        }

        .genesis-archive .ga-stack {
          display: flex;
          flex-direction: column;
          gap: 24px;
          min-width: 0;
        }

        .genesis-archive .ga-eyebrow {
          display: block;
          font-size: 10px;
          line-height: 1.7;
          letter-spacing: 0.17em;
          text-transform: uppercase;
          color: var(--ga-accent);
          font-weight: 500;
        }

        .genesis-archive .ga-muted {
          color: var(--ga-muted);
          font-size: 12px;
          line-height: 1.8;
        }

        .genesis-archive .ga-prose {
          font-size: 14px;
          line-height: 1.9;
          color: var(--ga-soft);
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        /* HEADER */

        .genesis-archive .ga-header {
          padding: 18px 4px 20px;
        }

        .genesis-archive .ga-header-top,
        .genesis-archive .ga-header-main {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
        }

        .genesis-archive .ga-header-main {
          margin-top: 28px;
          align-items: flex-end;
        }

        .genesis-archive .ga-header h2 {
          font-size: clamp(34px, 5vw, 66px);
          line-height: 1.08;
          letter-spacing: -0.045em;
          font-weight: 400;
        }

        .genesis-archive .ga-header-main p {
          max-width: 640px;
          margin-top: 18px;
          color: var(--ga-soft);
          font-size: clamp(13px, 1.5vw, 16px);
          line-height: 1.85;
        }

        .genesis-archive .ga-authority {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: var(--ga-muted);
          font-size: 11px;
          white-space: nowrap;
        }

        .genesis-archive .ga-header-caption {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 24px;
          margin-top: 26px;
          font-size: 11px;
          color: var(--ga-muted);
        }

        .genesis-archive .ga-header-caption span {
          padding-bottom: 7px;
          border-bottom: 1px solid var(--ga-line);
        }

        /* BUTTONS */

        .genesis-archive .ga-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 38px;
          padding: 9px 15px;
          border: 1px solid var(--ga-line);
          border-radius: 11px;
          background: rgba(255, 255, 255, 0.025);
          color: var(--ga-soft);
          font-size: 11px;
          line-height: 1.5;
          transition:
            background 180ms ease,
            border-color 180ms ease,
            color 180ms ease;
        }

        .genesis-archive .ga-button:hover:not(:disabled) {
          color: var(--ga-text);
          background: rgba(170, 196, 232, 0.08);
          border-color: rgba(170, 196, 232, 0.26);
        }

        .genesis-archive .ga-button-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }

        .genesis-archive .ga-icon-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          width: 30px;
          height: 30px;
          padding: 0;
          border: 1px solid var(--ga-line);
          border-radius: 8px;
          background: transparent;
          color: var(--ga-accent);
        }

        /* METRICS */

        .genesis-archive .ga-metrics {
          display: grid;
          gap: 12px;
        }

        .genesis-archive .ga-metrics-main {
          grid-template-columns:
            repeat(6, minmax(0, 1fr));
        }

        .genesis-archive .ga-metrics-three {
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
        }

        .genesis-archive .ga-metric {
          min-width: 0;
          min-height: 112px;
          padding: 18px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 9px;
          border: 1px solid var(--ga-line);
          border-radius: 17px;
          background: rgba(0, 0, 0, 0.14);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }

        .genesis-archive .ga-metric > span {
          color: var(--ga-muted);
          font-size: 11px;
          line-height: 1.5;
        }

        .genesis-archive .ga-metric strong {
          font-size: clamp(22px, 2.4vw, 32px);
          font-weight: 400;
          letter-spacing: -0.035em;
          font-variant-numeric: tabular-nums;
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-metric small {
          font-size: 10px;
          color: var(--ga-muted);
          line-height: 1.5;
        }

        /* SEARCH AND FILTERS */

        .genesis-archive .ga-control-panel {
          display: flex;
          flex-direction: column;
          gap: 22px;
        }

        .genesis-archive .ga-control-top {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .genesis-archive .ga-search {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
          min-width: 0;
          padding: 0 15px;
          border: 1px solid var(--ga-line);
          border-radius: 13px;
          background: rgba(0, 0, 0, 0.14);
          color: var(--ga-muted);
        }

        .genesis-archive .ga-search svg {
          flex-shrink: 0;
        }

        .genesis-archive .ga-search input {
          width: 100%;
          min-width: 0;
          min-height: 48px;
          padding: 8px 0;
          border: 0;
          background: transparent;
          color: var(--ga-text);
          font-size: 16px;
        }

        .genesis-archive .ga-search input::placeholder {
          color: var(--ga-muted);
          font-size: 13px;
        }

        .genesis-archive .ga-kind-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .genesis-archive .ga-filter {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border: 1px solid transparent;
          border-radius: 10px;
          background: transparent;
          color: var(--ga-muted);
          font-size: 12px;
        }

        .genesis-archive .ga-filter small {
          font-size: 10px;
          opacity: 0.65;
        }

        .genesis-archive .ga-filter:hover,
        .genesis-archive .ga-filter-active {
          background: rgba(170, 196, 232, 0.065);
          border-color: var(--ga-line);
          color: var(--ga-text);
        }

        .genesis-archive .ga-filter-bottom {
          display: flex;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 14px 22px;
          padding-top: 18px;
          border-top: 1px solid var(--ga-line);
        }

        .genesis-archive .ga-select-label {
          display: flex;
          flex-direction: column;
          gap: 7px;
          color: var(--ga-muted);
          font-size: 10px;
          letter-spacing: 0.06em;
        }

        .genesis-archive .ga-select-label select {
          min-height: 38px;
          padding: 8px 12px;
          border: 1px solid var(--ga-line);
          border-radius: 9px;
          background: rgba(12, 16, 22, 0.86);
          color: var(--ga-soft);
          font-size: 13px;
        }

        .genesis-archive .ga-checkbox {
          display: flex;
          align-items: center;
          gap: 9px;
          min-height: 38px;
          color: var(--ga-soft);
          font-size: 12px;
          cursor: pointer;
        }

        .genesis-archive .ga-checkbox input {
          accent-color: #a8bedc;
          width: 15px;
          height: 15px;
        }

        /* EMPTY STATE */

        .genesis-archive .ga-empty {
          min-height: 460px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          text-align: center;
          padding: 40px 24px 54px;
        }

        .genesis-archive .ga-archive-symbol {
          width: min(100%, 320px);
          height: auto;
          color: #a8bedc;
          filter: drop-shadow(
            0 0 24px rgba(144, 182, 232, 0.15)
          );
        }

        .genesis-archive .ga-empty h3 {
          font-size: clamp(25px, 3vw, 38px);
          font-weight: 400;
          letter-spacing: -0.025em;
        }

        .genesis-archive .ga-empty p {
          max-width: 590px;
          color: var(--ga-muted);
          font-size: 13px;
          line-height: 1.9;
        }

        .genesis-archive .ga-empty-flow {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
          margin: 10px 0;
          color: var(--ga-accent);
          font-size: 11px;
        }

        .genesis-archive .ga-registry-path {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 13px 17px;
          max-width: 100%;
          border: 1px solid var(--ga-line);
          border-radius: 11px;
          color: var(--ga-soft);
        }

        .genesis-archive .ga-empty > small {
          color: var(--ga-muted);
          font-size: 10px;
          letter-spacing: 0.07em;
        }

        /* WORKSPACE */

        .genesis-archive .ga-workspace {
          display: grid;
          grid-template-columns:
            minmax(250px, 0.85fr)
            minmax(0, 2.15fr);
          align-items: start;
          gap: 20px;
          min-width: 0;
        }

        .genesis-archive .ga-gallery {
          padding: 20px;
        }

        .genesis-archive .ga-gallery-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 22px;
        }

        .genesis-archive .ga-gallery-heading h3 {
          margin-top: 8px;
          font-size: 19px;
          font-weight: 400;
          letter-spacing: -0.02em;
        }

        .genesis-archive .ga-count {
          min-width: 29px;
          height: 29px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 4px 8px;
          border: 1px solid var(--ga-line);
          border-radius: 8px;
          color: var(--ga-accent);
          font-size: 11px;
          font-variant-numeric: tabular-nums;
        }

        .genesis-archive .ga-asset-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .genesis-archive .ga-asset-card {
          width: 100%;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 13px;
          padding: 18px;
          border: 1px solid var(--ga-line);
          border-radius: 15px;
          background: rgba(255, 255, 255, 0.018);
          color: var(--ga-text);
          text-align: left;
          transition:
            background 180ms ease,
            border-color 180ms ease;
        }

        .genesis-archive .ga-asset-card:hover,
        .genesis-archive .ga-asset-selected {
          background: rgba(170, 196, 232, 0.055);
          border-color: rgba(170, 196, 232, 0.32);
        }

        .genesis-archive .ga-asset-top,
        .genesis-archive .ga-asset-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }

        .genesis-archive .ga-asset-kind {
          color: var(--ga-accent);
          font-size: 10px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .genesis-archive .ga-revision {
          color: var(--ga-muted);
          font-size: 11px;
          font-variant-numeric: tabular-nums;
        }

        .genesis-archive .ga-asset-card h4 {
          font-size: 16px;
          line-height: 1.55;
          font-weight: 500;
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-asset-card > p {
          color: var(--ga-muted);
          font-size: 12px;
          line-height: 1.75;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-asset-bottom {
          border-top: 1px solid var(--ga-line);
          padding-top: 12px;
          color: var(--ga-muted);
          font-size: 10px;
          line-height: 1.6;
        }

        .genesis-archive .ga-asset-status {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }

        .genesis-archive .ga-status {
          color: var(--ga-soft);
          font-size: 10px;
          line-height: 1.5;
        }

        .genesis-archive .ga-status-research-priority,
        .genesis-archive .ga-status-development-candidate {
          color: #b4c9e5;
        }

        .genesis-archive .ga-status-withdrawn,
        .genesis-archive .ga-status-superseded {
          color: #b8a99b;
        }

        .genesis-archive .ga-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .genesis-archive .ga-tags span {
          padding: 5px 9px;
          border: 1px solid var(--ga-line);
          border-radius: 7px;
          color: var(--ga-muted);
          font-size: 10px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        /* INSPECTOR */

        .genesis-archive .ga-inspector {
          min-height: 540px;
          padding: 0;
          overflow: hidden;
          scroll-margin-top: 24px;
        }

        .genesis-archive .ga-inspector-header {
          padding: clamp(22px, 3vw, 34px);
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .genesis-archive .ga-inspector-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }

        .genesis-archive .ga-inspector-header h3 {
          font-size: clamp(23px, 3vw, 36px);
          font-weight: 400;
          line-height: 1.35;
          letter-spacing: -0.025em;
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-integrity-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #a9c7bb;
          font-size: 10px;
        }

        .genesis-archive .ga-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          padding: 8px 20px;
          border-top: 1px solid var(--ga-line);
          border-bottom: 1px solid var(--ga-line);
        }

        .genesis-archive .ga-tab {
          padding: 11px 10px;
          border: 0;
          border-bottom: 1px solid transparent;
          background: transparent;
          color: var(--ga-muted);
          font-size: 11px;
          line-height: 1.5;
        }

        .genesis-archive .ga-tab-active {
          border-bottom-color: var(--ga-accent);
          color: var(--ga-text);
        }

        .genesis-archive .ga-tab:hover {
          color: var(--ga-text);
        }

        .genesis-archive .ga-inspector-body {
          padding: clamp(20px, 3vw, 34px);
          min-width: 0;
        }

        .genesis-archive .ga-inspector-placeholder {
          min-height: 430px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          text-align: center;
          color: var(--ga-accent);
        }

        .genesis-archive .ga-inspector-placeholder h3 {
          color: var(--ga-text);
          font-size: 25px;
          font-weight: 400;
          line-height: 1.4;
        }

        .genesis-archive .ga-inspector-placeholder p {
          max-width: 370px;
          font-size: 13px;
          line-height: 1.9;
          color: var(--ga-muted);
        }

        .genesis-archive .ga-section-heading {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .genesis-archive .ga-section-heading h3 {
          font-size: clamp(22px, 2.5vw, 31px);
          font-weight: 400;
          letter-spacing: -0.025em;
          line-height: 1.4;
        }

        .genesis-archive .ga-section-heading p {
          color: var(--ga-muted);
          font-size: 13px;
          line-height: 1.85;
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-subpanel {
          min-width: 0;
          padding: 20px;
          border: 1px solid var(--ga-line);
          border-radius: 15px;
          background: rgba(0, 0, 0, 0.10);
        }

        .genesis-archive .ga-subpanel > h4 {
          margin-bottom: 17px;
          font-size: 14px;
          font-weight: 500;
          color: var(--ga-text);
        }

        .genesis-archive .ga-subpanel > .ga-tags {
          margin-top: 17px;
        }

        .genesis-archive .ga-information-row {
          display: grid;
          grid-template-columns:
            minmax(100px, 0.8fr)
            minmax(0, 1.5fr);
          align-items: start;
          gap: 15px;
          padding: 13px 0;
          border-bottom: 1px solid var(--ga-line);
          font-size: 12px;
          line-height: 1.7;
        }

        .genesis-archive .ga-information-row:last-child {
          border-bottom: 0;
        }

        .genesis-archive .ga-information-row > span {
          color: var(--ga-muted);
        }

        .genesis-archive .ga-information-row > div {
          min-width: 0;
          color: var(--ga-soft);
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-fingerprint {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }

        .genesis-archive .ga-fingerprint code {
          flex: 1;
          min-width: 0;
          color: var(--ga-accent);
          line-height: 1.8;
        }

        /* SCIENTIFIC DATA EXPLORER */

        .genesis-archive .ga-data-explorer {
          min-width: 0;
          border: 1px solid var(--ga-line);
          border-radius: 13px;
          background: rgba(0, 0, 0, 0.16);
          overflow: hidden;
        }

        .genesis-archive .ga-data-toolbar {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
          padding: 14px;
          border-bottom: 1px solid var(--ga-line);
          color: var(--ga-accent);
          font-size: 11px;
        }

        .genesis-archive .ga-data-toolbar span {
          flex: 1;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-data-toolbar small {
          color: var(--ga-muted);
          font-size: 10px;
        }

        .genesis-archive .ga-data-body {
          padding: 14px;
          min-width: 0;
        }

        .genesis-archive .ga-json-node {
          min-width: 0;
        }

        .genesis-archive .ga-json-toggle {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 7px;
          width: 100%;
          padding: 10px 4px;
          border: 0;
          background: transparent;
          text-align: left;
          color: var(--ga-soft);
          font-size: 12px;
        }

        .genesis-archive .ga-json-chevron {
          display: inline-flex;
          color: var(--ga-muted);
          transition: transform 150ms ease;
        }

        .genesis-archive .ga-json-chevron.ga-expanded {
          transform: rotate(90deg);
        }

        .genesis-archive .ga-json-key {
          color: #b4c8e4;
          font-family:
            "SFMono-Regular",
            Consolas,
            monospace;
          font-size: 11px;
          overflow-wrap: anywhere;
          word-break: break-word;
        }

        .genesis-archive .ga-json-type {
          margin-left: auto;
          color: var(--ga-muted);
          font-size: 10px;
        }

        .genesis-archive .ga-json-children {
          margin-left: 8px;
          padding-left: 11px;
          border-left: 1px solid var(--ga-line);
          min-width: 0;
        }

        .genesis-archive .ga-json-leaf {
          display: grid;
          grid-template-columns:
            minmax(60px, 0.75fr)
            minmax(0, 1.5fr);
          gap: 10px;
          padding: 9px 3px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.035);
          font-size: 12px;
          line-height: 1.8;
        }

        .genesis-archive .ga-json-value,
        .genesis-archive .ga-json-number,
        .genesis-archive .ga-json-boolean {
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          word-break: break-word;
          min-width: 0;
        }

        .genesis-archive .ga-json-value {
          color: var(--ga-soft);
        }

        .genesis-archive .ga-json-number {
          color: #b5d3c5;
          font-variant-numeric: tabular-nums;
        }

        .genesis-archive .ga-json-boolean {
          color: #d5c5a9;
        }

        .genesis-archive .ga-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 18px;
          color: var(--ga-muted);
          font-size: 11px;
        }

        /* DISCLOSURES */

        .genesis-archive .ga-disclosure {
          min-width: 0;
          border: 1px solid var(--ga-line);
          border-radius: 14px;
          background: rgba(0, 0, 0, 0.08);
          scroll-margin-top: 25px;
        }

        .genesis-archive .ga-disclosure > summary {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 19px;
          cursor: pointer;
          list-style: none;
        }

        .genesis-archive .ga-disclosure > summary::-webkit-details-marker {
          display: none;
        }

        .genesis-archive .ga-disclosure > summary > div {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .genesis-archive .ga-disclosure summary strong {
          font-size: 13px;
          line-height: 1.6;
          font-weight: 500;
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-disclosure summary small {
          color: var(--ga-muted);
          font-size: 11px;
          line-height: 1.75;
        }

        .genesis-archive .ga-disclosure-body {
          padding: 18px;
          border-top: 1px solid var(--ga-line);
          min-width: 0;
        }

        /* EVIDENCE AND DEPENDENCIES */

        .genesis-archive .ga-source-lineage {
          display: flex;
          flex-direction: column;
          padding-top: 20px;
        }

        .genesis-archive .ga-lineage-node {
          position: relative;
          display: grid;
          grid-template-columns: 16px minmax(0, 1fr);
          gap: 12px;
          padding-bottom: 24px;
        }

        .genesis-archive .ga-lineage-node:not(:last-child)::before {
          content: "";
          position: absolute;
          left: 5px;
          top: 12px;
          bottom: 0;
          width: 1px;
          background: var(--ga-line);
        }

        .genesis-archive .ga-lineage-dot {
          width: 11px;
          height: 11px;
          margin-top: 5px;
          border: 1px solid var(--ga-line);
          border-radius: 50%;
          background: #10151c;
        }

        .genesis-archive .ga-lineage-present {
          background: var(--ga-accent);
          border-color: var(--ga-accent);
        }

        .genesis-archive .ga-lineage-node strong {
          display: block;
          margin-bottom: 8px;
          font-size: 12px;
          font-weight: 500;
        }

        .genesis-archive .ga-external-link {
          display: inline-flex;
          align-items: center;
          align-self: flex-start;
          gap: 8px;
          color: var(--ga-accent);
          font-size: 12px;
          text-decoration: none;
          border-bottom: 1px solid var(--ga-line);
          padding-bottom: 5px;
        }

        .genesis-archive .ga-dependency-architecture {
          padding: 24px;
          border: 1px solid var(--ga-line);
          border-radius: 17px;
          background:
            radial-gradient(
              ellipse at 50% 0%,
              rgba(148, 179, 219, 0.045),
              transparent 65%
            ),
            rgba(0, 0, 0, 0.12);
        }

        .genesis-archive .ga-dependency-root {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 22px;
          border: 1px solid rgba(170, 196, 232, 0.24);
          border-radius: 13px;
          color: var(--ga-accent);
          text-align: center;
        }

        .genesis-archive .ga-dependency-root strong {
          font-size: 15px;
          font-weight: 500;
          color: var(--ga-text);
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-dependency-root span {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
        }

        .genesis-archive .ga-dependency-connector {
          width: 1px;
          height: 30px;
          margin: 0 auto;
          background: rgba(170, 196, 232, 0.35);
        }

        .genesis-archive .ga-dependency-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 10px;
          border-top: 1px solid var(--ga-line);
          padding-top: 18px;
        }

        .genesis-archive .ga-dependency-node {
          display: flex;
          flex-direction: column;
          gap: 10px;
          padding: 15px;
          border: 1px solid var(--ga-line);
          border-radius: 10px;
          color: var(--ga-text);
          text-decoration: none;
          min-width: 0;
        }

        .genesis-archive .ga-dependency-node:hover {
          border-color: rgba(170, 196, 232, 0.35);
        }

        .genesis-archive .ga-dependency-node span,
        .genesis-archive .ga-dependency-node small {
          color: var(--ga-muted);
          font-size: 10px;
          line-height: 1.6;
        }

        .genesis-archive .ga-dependency-node strong {
          font-size: 12px;
          line-height: 1.7;
          font-weight: 500;
          overflow-wrap: anywhere;
        }

        /* REVISION HISTORY */

        .genesis-archive .ga-history {
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .genesis-archive .ga-history-item {
          display: grid;
          grid-template-columns:
            42px minmax(0, 1fr);
          gap: 17px;
          position: relative;
          padding-bottom: 24px;
        }

        .genesis-archive .ga-history-item:not(:last-child)::before {
          content: "";
          position: absolute;
          top: 42px;
          bottom: 0;
          left: 20px;
          width: 1px;
          background: var(--ga-line);
        }

        .genesis-archive .ga-history-marker {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--ga-line);
          border-radius: 50%;
          color: var(--ga-muted);
          font-size: 11px;
        }

        .genesis-archive .ga-history-current .ga-history-marker {
          color: var(--ga-accent);
          border-color: rgba(170, 196, 232, 0.5);
          background: rgba(170, 196, 232, 0.07);
        }

        .genesis-archive .ga-history-content {
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-width: 0;
          padding: 6px 0 12px;
        }

        .genesis-archive .ga-history-content strong {
          font-size: 14px;
          font-weight: 500;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-history-content small,
        .genesis-archive .ga-history-content code {
          color: var(--ga-muted);
          font-size: 11px;
        }

        .genesis-archive .ga-comparison-summary {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 17px;
          border: 1px solid var(--ga-line);
          border-radius: 12px;
        }

        .genesis-archive .ga-comparison-summary strong {
          font-size: 30px;
          font-weight: 400;
          color: var(--ga-accent);
        }

        .genesis-archive .ga-comparison-summary span {
          font-size: 12px;
          color: var(--ga-muted);
        }

        .genesis-archive .ga-difference {
          border: 1px solid var(--ga-line);
          border-radius: 11px;
          overflow: hidden;
        }

        .genesis-archive .ga-difference-heading {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
          padding: 12px;
          border-bottom: 1px solid var(--ga-line);
        }

        .genesis-archive .ga-difference-heading span {
          font-size: 10px;
          color: var(--ga-accent);
        }

        .genesis-archive .ga-difference-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }

        .genesis-archive .ga-difference-grid > div {
          min-width: 0;
          padding: 13px;
        }

        .genesis-archive .ga-difference-grid > div + div {
          border-left: 1px solid var(--ga-line);
        }

        .genesis-archive .ga-difference-grid small {
          color: var(--ga-muted);
          font-size: 10px;
        }

        .genesis-archive .ga-difference-grid p {
          margin-top: 10px;
          color: var(--ga-soft);
          font-size: 12px;
          line-height: 1.7;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        /* INTEGRITY */

        .genesis-archive .ga-integrity-grid {
          display: grid;
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .genesis-archive .ga-integrity-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 17px;
          border: 1px solid var(--ga-line);
          border-radius: 12px;
          color: var(--ga-accent);
        }

        .genesis-archive .ga-integrity-item svg {
          flex-shrink: 0;
        }

        .genesis-archive .ga-integrity-item > div {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .genesis-archive .ga-integrity-item span {
          color: var(--ga-muted);
          font-size: 11px;
          line-height: 1.5;
        }

        .genesis-archive .ga-integrity-item strong {
          color: var(--ga-soft);
          font-size: 13px;
          line-height: 1.5;
          font-weight: 500;
        }

        .genesis-archive .ga-text-list {
          padding-left: 18px;
          margin: 0;
          color: var(--ga-soft);
          font-size: 13px;
          line-height: 1.9;
        }

        .genesis-archive .ga-text-list li {
          margin: 8px 0;
          overflow-wrap: anywhere;
        }

        /* PORTABLE STATE */

        .genesis-archive .ga-export-card {
          display: grid;
          grid-template-columns:
            40px minmax(0, 1fr) auto;
          align-items: center;
          gap: 16px;
          padding: 19px;
          border: 1px solid var(--ga-line);
          border-radius: 15px;
        }

        .genesis-archive .ga-export-icon {
          color: var(--ga-accent);
        }

        .genesis-archive .ga-export-card h4 {
          font-size: 14px;
          line-height: 1.6;
          font-weight: 500;
        }

        .genesis-archive .ga-export-card p {
          margin-top: 7px;
          color: var(--ga-muted);
          font-size: 12px;
          line-height: 1.8;
        }

        .genesis-archive .ga-transfer-grid {
          display: grid;
          grid-template-columns:
            repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin: 20px 0;
        }

        .genesis-archive .ga-transfer-grid > div {
          padding: 15px;
          border: 1px solid var(--ga-line);
          border-radius: 10px;
        }

        .genesis-archive .ga-transfer-grid strong {
          color: var(--ga-accent);
          font-size: 12px;
          font-weight: 500;
        }

        .genesis-archive .ga-transfer-grid p {
          margin-top: 10px;
          color: var(--ga-muted);
          font-size: 11px;
          line-height: 1.8;
        }

        /* NOTICES AND LOADING */

        .genesis-archive .ga-notice {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          border: 1px solid var(--ga-line);
          border-radius: 12px;
          color: var(--ga-muted);
          font-size: 12px;
          line-height: 1.85;
        }

        .genesis-archive .ga-notice svg {
          flex-shrink: 0;
          margin-top: 2px;
          color: var(--ga-accent);
        }

        .genesis-archive .ga-notice-warning {
          border-color: rgba(205, 177, 130, 0.20);
        }

        .genesis-archive .ga-notice-warning svg {
          color: #c9b79a;
        }

        .genesis-archive .ga-error,
        .genesis-archive .ga-message {
          display: flex;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 12px;
          padding: 17px;
          border: 1px solid var(--ga-line);
          border-radius: 13px;
          color: var(--ga-soft);
          font-size: 12px;
          line-height: 1.8;
        }

        .genesis-archive .ga-error {
          border-color: rgba(210, 160, 150, 0.26);
          color: #d9b8b1;
        }

        .genesis-archive .ga-error p {
          flex: 1;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-message {
          color: #b5cdbf;
        }

        .genesis-archive .ga-message span {
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .genesis-archive .ga-loading {
          min-height: 300px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 20px;
          color: var(--ga-muted);
          font-size: 13px;
        }

        .genesis-archive .ga-loading-ring {
          width: 32px;
          height: 32px;
          border: 1px solid var(--ga-line);
          border-top-color: var(--ga-accent);
          border-radius: 50%;
          animation: ga-rotate 1.4s linear infinite;
        }

        @keyframes ga-rotate {
          to {
            transform: rotate(360deg);
          }
        }

        .genesis-archive .ga-no-results {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 15px;
          padding: 30px 10px;
          text-align: center;
          color: var(--ga-muted);
          font-size: 12px;
        }

        /* ARCHIVE FOOTER */

        .genesis-archive .ga-archive-footer {
          display: grid;
          grid-template-columns:
            minmax(0, 1.2fr)
            minmax(0, 1fr);
          align-items: center;
          gap: 28px;
        }

        .genesis-archive .ga-archive-footer h4 {
          margin-top: 12px;
          font-size: 18px;
          line-height: 1.5;
          font-weight: 400;
        }

        .genesis-archive .ga-archive-footer p {
          margin-top: 10px;
          color: var(--ga-muted);
          font-size: 11px;
          line-height: 1.8;
        }

        .genesis-archive .ga-footer-fingerprint {
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-width: 0;
        }

        .genesis-archive .ga-footer-fingerprint > small {
          color: var(--ga-muted);
          font-size: 11px;
        }

        /* RESPONSIVE */

        @media (max-width: 1250px) {
          .genesis-archive .ga-metrics-main {
            grid-template-columns:
              repeat(3, minmax(0, 1fr));
          }

          .genesis-archive .ga-workspace {
            grid-template-columns:
              minmax(230px, 0.9fr)
              minmax(0, 1.8fr);
          }
        }

        @media (max-width: 900px) {
          .genesis-archive .ga-workspace {
            grid-template-columns:
              minmax(0, 1fr);
          }

          .genesis-archive .ga-asset-list {
            display: grid;
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
          }

          .genesis-archive .ga-inspector {
            min-height: 400px;
          }

          .genesis-archive .ga-archive-footer {
            grid-template-columns:
              minmax(0, 1fr);
          }
        }

        @media (max-width: 600px) {
          .genesis-archive {
            gap: 18px;
            padding-top: 10px;
          }

          .genesis-archive .ga-glass {
            border-radius: 18px;
            padding: 18px;
          }

          .genesis-archive .ga-header {
            padding: 12px 0 18px;
          }

          .genesis-archive .ga-header-top {
            align-items: flex-start;
            gap: 10px;
          }

          .genesis-archive .ga-authority {
            font-size: 9px;
          }

          .genesis-archive .ga-header-main {
            align-items: flex-start;
            flex-direction: column;
          }

          .genesis-archive .ga-header h2 {
            font-size: 37px;
          }

          .genesis-archive .ga-metrics-main,
          .genesis-archive .ga-metrics-three {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
            gap: 9px;
          }

          .genesis-archive .ga-metric {
            padding: 14px;
            min-height: 96px;
          }

          .genesis-archive .ga-control-top {
            align-items: stretch;
            flex-direction: column;
          }

          .genesis-archive .ga-kind-filters {
            gap: 4px;
          }

          .genesis-archive .ga-filter {
            padding: 10px;
            font-size: 11px;
          }

          .genesis-archive .ga-filter-bottom {
            display: grid;
            grid-template-columns:
              repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .genesis-archive .ga-select-label {
            min-width: 0;
          }

          .genesis-archive .ga-select-label select {
            width: 100%;
            min-width: 0;
            font-size: 16px;
          }

          .genesis-archive .ga-checkbox {
            grid-column: 1 / -1;
          }

          .genesis-archive .ga-asset-list {
            grid-template-columns:
              minmax(0, 1fr);
          }

          .genesis-archive .ga-inspector {
            padding: 0;
          }

          .genesis-archive .ga-inspector-header {
            padding: 22px 18px;
          }

          .genesis-archive .ga-inspector-body {
            padding: 18px;
          }

          .genesis-archive .ga-tabs {
            padding: 7px 12px;
          }

          .genesis-archive .ga-tab {
            padding: 10px 8px;
          }

          .genesis-archive .ga-subpanel {
            padding: 15px;
          }

          .genesis-archive .ga-information-row {
            grid-template-columns:
              minmax(0, 1fr);
            gap: 7px;
          }

          .genesis-archive .ga-integrity-grid,
          .genesis-archive .ga-transfer-grid,
          .genesis-archive .ga-dependency-grid {
            grid-template-columns:
              minmax(0, 1fr);
          }

          .genesis-archive .ga-export-card {
            grid-template-columns:
              28px minmax(0, 1fr);
            padding: 15px;
            gap: 12px;
          }

          .genesis-archive .ga-export-card > button {
            grid-column: 2;
            justify-self: start;
          }

          .genesis-archive .ga-json-leaf {
            grid-template-columns:
              minmax(0, 1fr);
            gap: 3px;
          }

          .genesis-archive .ga-json-children {
            margin-left: 3px;
            padding-left: 6px;
          }

          .genesis-archive .ga-data-body {
            padding: 10px;
          }

          .genesis-archive .ga-disclosure > summary,
          .genesis-archive .ga-disclosure-body {
            padding: 14px;
          }

          .genesis-archive .ga-dependency-architecture {
            padding: 14px;
          }

          .genesis-archive .ga-difference-grid {
            grid-template-columns:
              minmax(0, 1fr);
          }

          .genesis-archive .ga-difference-grid > div + div {
            border-left: 0;
            border-top: 1px solid var(--ga-line);
          }

          .genesis-archive .ga-empty {
            min-height: 450px;
            padding: 24px 18px 38px;
          }

          .genesis-archive .ga-button {
            min-height: 42px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .genesis-archive *,
          .genesis-archive *::before,
          .genesis-archive *::after {
            animation: none !important;
            transition: none !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>
    </div>
  );
}