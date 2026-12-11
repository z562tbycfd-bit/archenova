import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 08
   UNIFIED SCIENTIFIC CREATION ENVIRONMENT

   Signal
   Genesis
   Aetherion / Framework / Episteme
   Oryvanth
========================================================== */

/* ==========================================================
   AUTHORIZATION
========================================================== */

import {
  requirePageAuthorization,
} from "../../lib/auth/authorization";

/* ==========================================================
   EXISTING GENESIS COMPONENTS
========================================================== */

import GenesisSymbol from "../components/genesis/GenesisSymbol";

import GenesisWorkspace from "../components/genesis/GenesisWorkspace";

/* ==========================================================
   SCIENTIFIC CREATION INTERFACES
========================================================== */

import GenesisDiscovery from "../components/genesis/GenesisDiscovery";

import GenesisInvention from "../components/genesis/GenesisInvention";

import GenesisSpatial from "../components/genesis/GenesisSpatial";

import GenesisSimulation from "../components/genesis/GenesisSimulation";

import GenesisSynthesis from "../components/genesis/GenesisSynthesis";

import GenesisArchive from "../components/genesis/GenesisArchive";

/* ==========================================================
   SCIENTIFIC ENGINES
========================================================== */

import {
  loadGenesisDiscoveries,
} from "../../lib/genesis/discovery";

import {
  loadGenesisInventions,
} from "../../lib/genesis/invention";

import {
  loadGenesisSpatialObjects,
} from "../../lib/genesis/spatial";

import {
  loadGenesisSimulations,
} from "../../lib/genesis/simulation";

/* ==========================================================
   ORIGINAL FOUNDER RECORDS
========================================================== */

import {
  getPublishedGenesisRecords,
} from "../../lib/genesis/records";

/* ==========================================================
   SERVER CONFIGURATION
========================================================== */

export const runtime = "nodejs";

export const dynamic = "force-dynamic";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Genesis | ArcheNova",

  description:
    "Unified Scientific Creation Environment of ArcheNova.",

  robots: {
    index: false,
    follow: false,
  },
};

/* ==========================================================
   CONFIGURATION
========================================================== */

const CONFIG = {
  defaultMode: "discover",

  maximumIdentifierLength: 256,

  environmentVersion: "08",

  route: "/genesis/",

  fieldAnchor: "genesis-field",

  spaceRoute: "/home/#archenova-genesis",
} as const;

/* ==========================================================
   CREATION MODES

   Typography-only navigation.
   No decorative symbols or icons.
========================================================== */

const MODES = [
  {
    id: "discover",

    number: "01",

    label: "Discover",

    title: "Scientific Discovery",

    description:
      "Investigate scientific evidence, underlying mechanisms, governing relationships and unresolved questions.",
  },

  {
    id: "invent",

    number: "02",

    label: "Invent",

    title: "Scientific Invention",

    description:
      "Explore new mechanisms, functional architectures and falsifiable hypotheses through scientific knowledge integration.",
  },

  {
    id: "construct",

    number: "03",

    label: "Construct",

    title: "Spatial Construction",

    description:
      "Translate scientific knowledge into inspectable, configurable and spatially structured representations.",
  },

  {
    id: "simulate",

    number: "04",

    label: "Simulate",

    title: "Computational Experimentation",

    description:
      "Execute supported mathematical models, examine dynamic behavior and evaluate numerical integrity.",
  },

  {
    id: "synthesize",

    number: "05",

    label: "Synthesize",

    title: "Scientific Synthesis",

    description:
      "Combine scientific structures, investigate functional interfaces and develop integrated system hypotheses.",
  },

  {
    id: "archive",

    number: "06",

    label: "Archive",

    title: "Founder Archive",

    description:
      "Examine preserved scientific creations, their provenance, revision history and founder-controlled records.",
  },
] as const;

/* ==========================================================
   CAPABILITY DESTINATIONS
========================================================== */

const DESTINATIONS = [
  {
    id: "aetherion",

    title: "Aetherion",

    description:
      "Scientific and technological capability.",

    href: "/aetherion/",
  },

  {
    id: "framework",

    title: "Framework",

    description:
      "Structural and institutional design.",

    href: "/framework/",
  },

  {
    id: "episteme",

    title: "Episteme",

    description:
      "Intelligence and scientific reasoning.",

    href: "/episteme-dialogue/",
  },
] as const;

/* ==========================================================
   TYPES
========================================================== */

type Mode = (typeof MODES)[number]["id"];

type ModeDefinition = (typeof MODES)[number];

type Query = Record<
  string,
  string | string[] | undefined
>;

interface GenesisSelection {
  mode: Mode;

  discoveryId: string | undefined;

  inventionId: string | undefined;

  spatialObjectId: string | undefined;

  experimentId: string | undefined;

  systemId: string | undefined;

  archiveId: string | undefined;
}

interface EnvironmentMetric {
  label: string;

  value: string | number;
}

interface EnvironmentResult {
  content: ReactNode;

  metrics: EnvironmentMetric[];

  notice: string | null;

  available: boolean;
}

/* ==========================================================
   QUERY UTILITIES
========================================================== */

function first(
  value: string | string[] | undefined,
): string {
  if (Array.isArray(value)) {
    return value[0] || "";
  }

  return value || "";
}

function identifier(
  value: string | string[] | undefined,
): string | undefined {
  const normalized = first(value).trim();

  if (!normalized) {
    return undefined;
  }

  if (
    normalized.length >
    CONFIG.maximumIdentifierLength
  ) {
    return undefined;
  }

  if (/[\u0000-\u001f\u007f]/.test(normalized)) {
    return undefined;
  }

  return normalized;
}

function firstIdentifier(
  ...values: Array<
    string | string[] | undefined
  >
): string | undefined {
  for (const value of values) {
    const normalized = identifier(value);

    if (normalized) {
      return normalized;
    }
  }

  return undefined;
}

function resolveMode(
  value: string | string[] | undefined,
): Mode {
  const requested = first(value);

  const match = MODES.find(
    (item) => item.id === requested,
  );

  return match?.id || CONFIG.defaultMode;
}

function resolveSelection(
  query: Query,
): GenesisSelection {
  const mode = resolveMode(query.mode);

  const genericId = identifier(query.id);

  return {
    mode,

    discoveryId: firstIdentifier(
      query.discovery,
      query.discoveryId,
      mode === "discover"
        ? genericId
        : undefined,
    ),

    inventionId: firstIdentifier(
      query.invention,
      query.inventionId,
      mode === "invent"
        ? genericId
        : undefined,
    ),

    spatialObjectId: firstIdentifier(
      query.object,
      query.objectId,
      query.spatial,
      query.spatialObjectId,
      query.selected,
      mode === "construct"
        ? genericId
        : undefined,
    ),

    experimentId: firstIdentifier(
      query.experiment,
      query.experimentId,
      mode === "simulate"
        ? genericId
        : undefined,
    ),

    systemId: firstIdentifier(
      query.system,
      query.systemId,
      query.synthesis,
      query.synthesisId,
      mode === "synthesize"
        ? genericId
        : undefined,
    ),

    archiveId: firstIdentifier(
      query.archive,
      query.archiveId,
      mode === "archive"
        ? genericId
        : undefined,
    ),
  };
}

function getModeDefinition(
  mode: Mode,
): ModeDefinition {
  return (
    MODES.find(
      (item) => item.id === mode,
    ) || MODES[0]
  );
}

function modeHref(
  mode: Mode,
): string {
  const query = new URLSearchParams({
    mode,
  });

  return (
    `${CONFIG.route}?${query.toString()}` +
    `#${CONFIG.fieldAnchor}`
  );
}

function selectionKey(
  selection: GenesisSelection,
): string {
  return JSON.stringify([
    selection.mode,
    selection.discoveryId || "",
    selection.inventionId || "",
    selection.spatialObjectId || "",
    selection.experimentId || "",
    selection.systemId || "",
    selection.archiveId || "",
  ]);
}

/* ==========================================================
   SAFE DISPLAY UTILITIES
========================================================== */

function asRecord(
  value: unknown,
): Record<string, unknown> {
  if (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  ) {
    return value as Record<string, unknown>;
  }

  return {};
}

function readCount(
  source: unknown,
  key: string,
): number | undefined {
  const record = asRecord(source);

  const value = record[key];

  if (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0
  ) {
    return value;
  }

  return undefined;
}

function readArrayLength(
  source: unknown,
  key: string,
): number | undefined {
  const record = asRecord(source);

  const value = record[key];

  return Array.isArray(value)
    ? value.length
    : undefined;
}

function collectionCount(
  collection: unknown,

  collectionKey: string,

  statisticKey: string = collectionKey,
): number | undefined {
  const record = asRecord(collection);

  return (
    readArrayLength(
      collection,
      collectionKey,
    ) ??
    readCount(
      record.statistics,
      statisticKey,
    )
  );
}

function collectionStatistic(
  collection: unknown,
  key: string,
): number | undefined {
  const record = asRecord(collection);

  return readCount(
    record.statistics,
    key,
  );
}

function collectionNotice(
  collection: unknown,
): string | null {
  const record = asRecord(collection);

  if (
    typeof record.error === "string" &&
    record.error.trim()
  ) {
    return record.error
      .trim()
      .slice(0, 1000);
  }

  return null;
}

function hasCollectionError(
  collection: unknown,
): boolean {
  const record = asRecord(collection);

  return Boolean(record.error);
}

function metric(
  label: string,
  value: string | number | undefined,
): EnvironmentMetric | null {
  if (value === undefined) {
    return null;
  }

  return {
    label,
    value,
  };
}

function validMetrics(
  values: Array<
    EnvironmentMetric | null
  >,
): EnvironmentMetric[] {
  return values.filter(
    (
      value,
    ): value is EnvironmentMetric =>
      value !== null,
  );
}

function formatMetric(
  value: string | number,
): string {
  if (typeof value === "number") {
    return value.toLocaleString("en-US");
  }

  return value;
}

/* ==========================================================
   ENVIRONMENT NOTICE
========================================================== */

function EnvironmentNotice({
  message,
}: {
  message: string;
}) {
  return (
    <div
      className="genesis-unified-notice"
      role="status"
    >
      <span className="genesis-unified-label">
        ENVIRONMENT NOTICE
      </span>

      <p>{message}</p>
    </div>
  );
}

/* ==========================================================
   UNAVAILABLE ENVIRONMENT

   Never substitute fabricated scientific
   objects or numerical results.
========================================================== */

function UnavailableEnvironment({
  mode,
}: {
  mode: Mode;
}) {
  const definition =
    getModeDefinition(mode);

  return (
    <div className="genesis-unified-unavailable">

      <span className="genesis-unified-label">
        ENVIRONMENT UNAVAILABLE
      </span>

      <h3>{definition.title}</h3>

      <p>
        The required scientific environment
        could not be initialized.
        No substitute objects or experimental
        results have been generated.
      </p>

      <Link
        href={modeHref(mode)}
        prefetch={false}
        className="genesis-unified-button"
      >
        Reload Environment
      </Link>

    </div>
  );
}

/* ==========================================================
   01. DISCOVER
========================================================== */

async function createDiscoveryEnvironment(
  selection: GenesisSelection,
): Promise<EnvironmentResult> {
  const collection =
    await loadGenesisDiscoveries();

  const notice =
    collectionNotice(collection);

  if (hasCollectionError(collection)) {
    return {
      content: (
        <UnavailableEnvironment
          mode="discover"
        />
      ),

      metrics: [],

      notice:
        notice ||
        "Scientific discovery data is unavailable.",

      available: false,
    };
  }

  return {
    content: (
      <GenesisDiscovery
        key={selectionKey(selection)}
        collection={collection}
        initialDiscoveryId={
          selection.discoveryId
        }
      />
    ),

    metrics: validMetrics([
      metric(
        "Discoveries",
        collectionCount(
          collection,
          "discoveries",
        ),
      ),

      metric(
        "Signals",
        collectionStatistic(
          collection,
          "signals",
        ),
      ),

      metric(
        "Model Families",
        collectionStatistic(
          collection,
          "modelFamilies",
        ),
      ),
    ]),

    notice,

    available: true,
  };
}

/* ==========================================================
   02. INVENT
========================================================== */

async function createInventionEnvironment(
  selection: GenesisSelection,
): Promise<EnvironmentResult> {
  const collection =
    await loadGenesisInventions();

  const notice =
    collectionNotice(collection);

  if (hasCollectionError(collection)) {
    return {
      content: (
        <UnavailableEnvironment
          mode="invent"
        />
      ),

      metrics: [],

      notice:
        notice ||
        "Scientific invention data is unavailable.",

      available: false,
    };
  }

  return {
    content: (
      <GenesisInvention
        key={selectionKey(selection)}
        collection={collection}
        initialInventionId={
          selection.inventionId
        }
      />
    ),

    metrics: validMetrics([
      metric(
        "Inventions",
        collectionCount(
          collection,
          "inventions",
        ),
      ),

      metric(
        "Discoveries",
        collectionStatistic(
          collection,
          "discoveries",
        ),
      ),

      metric(
        "Hypotheses",
        collectionStatistic(
          collection,
          "hypotheses",
        ),
      ),
    ]),

    notice,

    available: true,
  };
}

/* ==========================================================
   03. CONSTRUCT
========================================================== */

async function createSpatialEnvironment(
  selection: GenesisSelection,
): Promise<EnvironmentResult> {
  const collection =
    await loadGenesisSpatialObjects();

  const notice =
    collectionNotice(collection);

  if (hasCollectionError(collection)) {
    return {
      content: (
        <UnavailableEnvironment
          mode="construct"
        />
      ),

      metrics: [],

      notice:
        notice ||
        "Spatial construction data is unavailable.",

      available: false,
    };
  }

  return {
    content: (
      <GenesisSpatial
  key={selectionKey(selection)}
  initialObjectId={
    selection.spatialObjectId
  }
/>
    ),

    metrics: validMetrics([
      metric(
        "Spatial Objects",
        collectionCount(
          collection,
          "objects",
        ),
      ),

      metric(
        "Vertices",
        collectionStatistic(
          collection,
          "vertices",
        ),
      ),

      metric(
        "Edges",
        collectionStatistic(
          collection,
          "edges",
        ),
      ),

      metric(
        "Faces",
        collectionStatistic(
          collection,
          "faces",
        ),
      ),
    ]),

    notice,

    available: true,
  };
}

/* ==========================================================
   04. SIMULATE
========================================================== */

async function createSimulationEnvironment(
  selection: GenesisSelection,
): Promise<EnvironmentResult> {
  const collection =
    await loadGenesisSimulations();

  const notice =
    collectionNotice(collection);

  if (hasCollectionError(collection)) {
    return {
      content: (
        <UnavailableEnvironment
          mode="simulate"
        />
      ),

      metrics: [],

      notice:
        notice ||
        "Computational experiment data is unavailable.",

      available: false,
    };
  }

  /*
   * Resolve a reference experiment from
   * an explicitly selected spatial object.
   *
   * An explicit experiment identifier
   * always takes precedence.
   */

  const linkedExperimentId =
    selection.experimentId ||
    (
      selection.spatialObjectId
        ? collection.experiments.find(
            (experiment) =>
              experiment.spatialObjectId ===
              selection.spatialObjectId,
          )?.id
        : undefined
    );

  const selectionNotice =
    selection.spatialObjectId &&
    !linkedExperimentId
      ? "No supported reference experiment was found for the selected spatial object."
      : null;

  return {
    content: (
      <GenesisSimulation
        key={selectionKey(selection)}
        collection={collection}
        initialExperimentId={
          linkedExperimentId
        }
      />
    ),

    metrics: validMetrics([
      metric(
        "Experiments",
        collectionCount(
          collection,
          "experiments",
        ),
      ),

      metric(
        "Supported Models",
        collectionStatistic(
          collection,
          "supportedModels",
        ),
      ),

      metric(
        "Simulation Candidates",
        collectionStatistic(
          collection,
          "simulationCandidates",
        ),
      ),
    ]),

    notice:
      notice || selectionNotice,

    available: true,
  };
}

/* ==========================================================
   05. SYNTHESIZE

   Workspace initialization and scientific
   operations are handled by the existing
   authorized synthesis server actions.

   Avoid duplicate server-side loading.
========================================================== */

function createSynthesisEnvironment(
  selection: GenesisSelection,
): EnvironmentResult {
  return {
    content: (
      <GenesisSynthesis
        key={selectionKey(selection)}
        initialSystemId={
          selection.systemId
        }
        initialSpatialObjectId={
          selection.spatialObjectId
        }
      />
    ),

    metrics: [],

    notice: null,

    available: true,
  };
}

/* ==========================================================
   06. ARCHIVE

   Founder-controlled archive interface.

   No automatic selection.
   No automatic persistence.
   No browser-side archive modification.
========================================================== */

function createArchiveEnvironment(
  selection: GenesisSelection,
): EnvironmentResult {
  return {
    content: (
      <GenesisArchive
        key={selectionKey(selection)}
      />
    ),

    metrics: [],

    notice: null,

    available: true,
  };
}

/* ==========================================================
   ACTIVE ENVIRONMENT RESOLVER

   Only the selected environment is loaded.

   Authorization must be completed before
   invoking this resolver.
========================================================== */

async function resolveEnvironment(
  selection: GenesisSelection,
): Promise<EnvironmentResult> {
  try {
    switch (selection.mode) {
      case "discover":
        return await createDiscoveryEnvironment(
          selection,
        );

      case "invent":
        return await createInventionEnvironment(
          selection,
        );

      case "construct":
        return await createSpatialEnvironment(
          selection,
        );

      case "simulate":
        return await createSimulationEnvironment(
          selection,
        );

      case "synthesize":
        return createSynthesisEnvironment(
          selection,
        );

      case "archive":
        return createArchiveEnvironment(
          selection,
        );

      default:
        return await createDiscoveryEnvironment(
          selection,
        );
    }
  } catch (error) {
    /*
     * Technical error details remain
     * within the server environment.
     */

    console.error(
      "[Genesis] Environment initialization failed:",
      selection.mode,
      error,
    );

    return {
      content: (
        <UnavailableEnvironment
          mode={selection.mode}
        />
      ),

      metrics: [],

      notice:
        "The selected scientific environment could not be initialized.",

      available: false,
    };
  }
}

/* ==========================================================
   GENESIS IDENTITY
========================================================== */

function GenesisIdentity() {
  return (
    <header className="genesis-unified-header">

      <div className="genesis-unified-identity">

        <div
          className="genesis-unified-symbol"
          aria-hidden="true"
        >
          <GenesisSymbol />
        </div>

        <div className="genesis-unified-identity-text">

          <p className="genesis-unified-eyebrow">
            AUTONOMOUS FOUNDER ACTIVITY
          </p>

          <h1>Genesis.</h1>

          <p className="genesis-unified-subtitle">
            Scientific Creation Environment
          </p>

        </div>

      </div>

    </header>
  );
}

/* ==========================================================
   MODE NAVIGATION

   Text and numerical identifiers only.
========================================================== */

function GenesisModeNavigation({
  activeMode,
}: {
  activeMode: Mode;
}) {
  return (
    <nav
      className="genesis-unified-toolbar"
      aria-label="Genesis creation environments"
    >

      {MODES.map((item) => {
        const active =
          item.id === activeMode;

        return (
          <Link
            key={item.id}
            href={modeHref(item.id)}
            prefetch={false}
            aria-current={
              active
                ? "page"
                : undefined
            }
            className={
              active
                ? "genesis-unified-mode genesis-unified-mode-active"
                : "genesis-unified-mode"
            }
          >

            <span className="genesis-unified-mode-number">
              {item.number}
            </span>

            <span className="genesis-unified-mode-label">
              {item.label}
            </span>

          </Link>
        );
      })}

    </nav>
  );
}

/* ==========================================================
   ENVIRONMENT HEADING
========================================================== */

function EnvironmentHeading({
  mode,
  metrics,
  available,
}: {
  mode: Mode;

  metrics: EnvironmentMetric[];

  available: boolean;
}) {
  const definition =
    getModeDefinition(mode);

  return (
    <header className="genesis-unified-field-header">

      <div className="genesis-unified-field-heading">

        <div className="genesis-unified-field-index">

          <span>
            {definition.number}
          </span>

          <span>
            {definition.label.toUpperCase()}
          </span>

        </div>

        <h2>{definition.title}</h2>

        <p>{definition.description}</p>

      </div>

      {available && metrics.length > 0 && (
        <div
          className="genesis-unified-metrics"
          aria-label="Environment statistics"
        >

          {metrics.map((item) => (
            <div
              key={item.label}
              className="genesis-unified-metric"
            >

              <span>
                {item.label}
              </span>

              <strong>
                {formatMetric(item.value)}
              </strong>

            </div>
          ))}

        </div>
      )}

    </header>
  );
}

/* ==========================================================
   ORIGINAL FOUNDER RECORDS

   Existing founder-authored records
   remain independent of automatically
   generated scientific candidates.
========================================================== */

function OriginalGenesisRecords() {
  const records =
    getPublishedGenesisRecords();

  return (
    <section
      className="genesis-unified-original-records"
      aria-labelledby="genesis-original-records-title"
    >

      <header className="genesis-unified-section-heading">

        <div>

          <span className="genesis-unified-label">
            FOUNDER RECORDS
          </span>

          <h2 id="genesis-original-records-title">
            Original Records
          </h2>

        </div>

        <span className="genesis-unified-record-count">
          {records.length.toLocaleString("en-US")} Records
        </span>

      </header>

      {records.length === 0 ? (
        <div className="genesis-unified-empty">

          <p>
            No original records are available.
          </p>

        </div>
      ) : (
        <div className="genesis-unified-record-grid">

          {records.map((record) => (
            <article
              key={record.id}
              className="genesis-unified-record"
            >

              <span className="genesis-unified-label">
                {record.creationType}
              </span>

              <h3>{record.title}</h3>

              <p>
                {record.content.originalCreation}
              </p>

              <div className="genesis-unified-record-meta">

                <span>
                  {record.stage}
                </span>

                <span>
                  Version {record.version}
                </span>

                <span>
                  {record.author}
                </span>

              </div>

            </article>
          ))}

        </div>
      )}

    </section>
  );
}

/* ==========================================================
   ORIGINAL CREATION WORKSPACE
========================================================== */

function OriginalCreationWorkspace() {
  return (
    <details className="genesis-unified-workspace">

      <summary>

        <div className="genesis-unified-workspace-heading">

          <span className="genesis-unified-label">
            FOUNDER WORKSPACE
          </span>

          <span className="genesis-unified-workspace-title">
            Original Creation Workspace
          </span>

        </div>

        <span
          className="genesis-unified-workspace-control"
          aria-hidden="true"
        >

          <span className="genesis-unified-open-label">
            Open
          </span>

          <span className="genesis-unified-close-label">
            Close
          </span>

        </span>

      </summary>

      <div className="genesis-unified-workspace-content">
        <GenesisWorkspace />
      </div>

    </details>
  );
}

/* ==========================================================
   CAPABILITY DESTINATIONS

   Navigation only.

   Does not imply automatic deployment,
   publication or capability transfer.
========================================================== */

function CapabilityDestinations() {
  return (
    <section
      className="genesis-unified-destinations"
      aria-labelledby="genesis-destinations-title"
    >

      <header className="genesis-unified-section-heading">

        <div>

          <span className="genesis-unified-label">
            ARCHENOVA ENVIRONMENTS
          </span>

          <h2 id="genesis-destinations-title">
            Capability Destinations
          </h2>

        </div>

      </header>

      <nav
        className="genesis-unified-destination-grid"
        aria-label="Capability destinations"
      >

        {DESTINATIONS.map((destination) => (
          <Link
            key={destination.id}
            href={destination.href}
            prefetch={false}
            className="genesis-unified-destination"
          >

            <h3>
              {destination.title}
            </h3>

            <p>
              {destination.description}
            </p>

          </Link>
        ))}

      </nav>

    </section>
  );
}

/* ==========================================================
   GENESIS FOOTER
========================================================== */

function GenesisFooter() {
  return (
    <footer className="genesis-unified-footer">

      <div className="genesis-unified-footer-identity">

        <span>
          ARCHENOVA
        </span>

        <span>
          Genesis
        </span>

      </div>

      <Link
        href="/home/"
        prefetch={false}
      >
        Return to Space
      </Link>

    </footer>
  );
}

/* ==========================================================
   GENESIS MAIN PAGE
========================================================== */

export default async function GenesisPage({
  searchParams,
}: {
  searchParams?: Query;
}) {
  /*
   * Authorization is mandatory.
   *
   * Do not load scientific collections
   * or render protected content before
   * completing this operation.
   */

  await requirePageAuthorization();

  const selection = resolveSelection(
    searchParams || {},
  );

  const environment =
    await resolveEnvironment(selection);

  return (
    <main
      id="genesis-top"
      className="
        an-genesis-page
        genesis-environment
        genesis-unified
      "
    >

      {/* EXISTING BACKGROUND */}

      <div
        className="an-genesis-page__environment"
        aria-hidden="true"
      />

      {/* UNIFIED ENVIRONMENT */}

      <div
        className="
          an-genesis-page__container
          genesis-unified-container
        "
      >

        {/* SPACE NAVIGATION */}

        <nav
          className="
            an-genesis-page__navigation
            genesis-unified-navigation
          "
          aria-label="ArcheNova navigation"
        >

          <Link
            href={CONFIG.spaceRoute}
            prefetch={false}
          >
            ArcheNova Space
          </Link>

          <span>GENESIS</span>

        </nav>

        {/* GENESIS IDENTITY */}

        <GenesisIdentity />

        {/* SIX CREATION ENVIRONMENTS */}

        <GenesisModeNavigation
          activeMode={selection.mode}
        />

        {/* ACTIVE SCIENTIFIC ENVIRONMENT */}

        <section
          id={CONFIG.fieldAnchor}
          className="genesis-unified-field"
          aria-label="Active scientific creation environment"
        >

          <EnvironmentHeading
            mode={selection.mode}
            metrics={environment.metrics}
            available={environment.available}
          />

          {environment.notice && (
            <EnvironmentNotice
              message={environment.notice}
            />
          )}

          <div
            className="genesis-unified-active-environment"
            data-genesis-mode={selection.mode}
          >
            {environment.content}
          </div>

          {selection.mode === "archive" && (
            <OriginalGenesisRecords />
          )}

        </section>

        {/* EXISTING FOUNDER WORKSPACE */}

        <OriginalCreationWorkspace />

        {/* EXISTING CAPABILITY DESTINATIONS */}

        <CapabilityDestinations />

        {/* FOOTER */}

        <GenesisFooter />

      </div>

      {/* ==================================================
          GENESIS / UNIFIED ENVIRONMENT DESIGN

          Thin black optical glass.
          Generous spatial composition.
          Typography-only navigation.
          No decorative symbols.
      ================================================== */}

      <style>{`

        /* =================================================
           DESIGN TOKENS
        ================================================= */

        .genesis-unified {
          --gu-text:
            rgba(248,250,252,.96);

          --gu-secondary:
            rgba(231,237,243,.76);

          --gu-muted:
            rgba(220,230,239,.57);

          --gu-faint:
            rgba(218,228,237,.40);

          --gu-border:
            rgba(235,244,251,.10);

          --gu-border-active:
            rgba(235,244,251,.22);

          --gu-glass:
            rgba(0,0,0,.18);

          --gu-glass-light:
            rgba(0,0,0,.10);

          --gu-hover:
            rgba(235,244,251,.045);

          --gu-active:
            rgba(235,244,251,.065);

          --gu-radius:
            24px;

          --gu-radius-small:
            15px;

          --gu-gap:
            clamp(16px,2vw,28px);

          --gu-section-space:
            clamp(50px,7vw,105px);

          --gu-font:
            -apple-system,
            BlinkMacSystemFont,
            "Helvetica Neue",
            Arial,
            sans-serif;

          --g-text: var(--gu-text);

          --g-secondary: var(--gu-secondary);

          --g-muted: var(--gu-muted);

          --g-border: var(--gu-border);

          --g-glass: var(--gu-glass);

          position: relative;

          min-width: 0;

          min-height: 100vh;

          min-height: 100svh;

          color: var(--gu-text);
        }

        .genesis-unified *,
        .genesis-unified *::before,
        .genesis-unified *::after {
          box-sizing: border-box;
        }

        /* =================================================
           ENVIRONMENT CONTAINER
        ================================================= */

        .genesis-unified
        .genesis-unified-container {
          position: relative;

          width: 100%;

          max-width: 1720px;

          min-width: 0;

          margin-inline: auto;

          padding-inline:
            clamp(18px,4vw,76px);
        }

        /* =================================================
           TOP NAVIGATION
        ================================================= */

        .genesis-unified-navigation {
          display: flex;

          align-items: center;

          justify-content: space-between;

          flex-wrap: wrap;

          gap: 15px;

          min-width: 0;

          padding-block:
            clamp(22px,3vw,42px);

          border-bottom:
            1px solid var(--gu-border);
        }

        .genesis-unified-navigation a {
          color: var(--gu-secondary);

          font-family: var(--gu-font);

          font-size: 12px;

          font-weight: 400;

          text-decoration: none;

          transition:
            color .2s ease;
        }

        .genesis-unified-navigation > span {
          color: var(--gu-muted);

          font-family: var(--gu-font);

          font-size: 10px;

          font-weight: 400;

          letter-spacing: .18em;
        }

        /* =================================================
           GENESIS IDENTITY
        ================================================= */

        .genesis-unified-header {
          display: flex;

          align-items: center;

          justify-content: space-between;

          min-width: 0;

          padding-block:
            clamp(48px,7vw,110px);
        }

        .genesis-unified-identity {
          display: flex;

          align-items: center;

          gap:
            clamp(20px,4vw,55px);

          min-width: 0;
        }

        .genesis-unified-symbol {
          position: relative;

          flex:
            0 0 clamp(90px,13vw,190px);

          width:
            clamp(90px,13vw,190px);

          min-width: 0;
        }

        .genesis-unified-identity-text {
          min-width: 0;
        }

        .genesis-unified-eyebrow {
          margin: 0 0 13px;

          color: var(--gu-muted);

          font-family: var(--gu-font);

          font-size:
            clamp(9px,1vw,11px);

          font-weight: 400;

          letter-spacing: .18em;

          line-height: 1.7;
        }

        .genesis-unified-header h1 {
          margin: 0;

          color: var(--gu-text);

          font-family: var(--gu-font);

          font-size:
            clamp(52px,8vw,116px);

          font-weight: 250;

          letter-spacing: -.075em;

          line-height: .98;
        }

        .genesis-unified-subtitle {
          margin:
            clamp(15px,2vw,24px)
            0 0;

          color: var(--gu-secondary);

          font-family: var(--gu-font);

          font-size:
            clamp(12px,1.5vw,19px);

          font-weight: 350;

          letter-spacing: -.015em;

          line-height: 1.6;
        }

        /* =================================================
           SIX-MODE TOOLBAR
        ================================================= */

        .genesis-unified-toolbar {
          display: grid;

          grid-template-columns:
            repeat(6,minmax(0,1fr));

          gap: 7px;

          width: 100%;

          min-width: 0;

          padding: 8px;

          border:
            1px solid var(--gu-border);

          border-radius: 24px;

          background:
            var(--gu-glass-light);

          -webkit-backdrop-filter:
            blur(18px) saturate(100%);

          backdrop-filter:
            blur(18px) saturate(100%);

          box-shadow:
            inset 0 1px 0
              rgba(255,255,255,.025),

            0 12px 40px
              rgba(0,0,0,.08);
        }

        .genesis-unified-mode {
          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          gap: 11px;

          min-width: 0;

          min-height: 94px;

          padding: 16px 8px;

          border:
            1px solid transparent;

          border-radius: 17px;

          background: transparent;

          color: var(--gu-muted);

          font-family: var(--gu-font);

          text-align: center;

          text-decoration: none;

          transition:
            background .24s ease,
            border-color .24s ease,
            color .24s ease;
        }

        .genesis-unified-mode-number {
          color: var(--gu-faint);

          font-size: 10px;

          font-weight: 400;

          font-variant-numeric:
            tabular-nums;

          letter-spacing: .10em;

          line-height: 1;
        }

        .genesis-unified-mode-label {
          font-size:
            clamp(12px,1.1vw,15px);

          font-weight: 400;

          letter-spacing: -.015em;

          line-height: 1.4;

          overflow-wrap: anywhere;
        }

        .genesis-unified-mode-active {
          border-color:
            var(--gu-border-active);

          background:
            var(--gu-active);

          color: var(--gu-text);

          box-shadow:
            inset 0 1px 0
              rgba(255,255,255,.035);
        }

        .genesis-unified-mode-active
        .genesis-unified-mode-number {
          color: var(--gu-secondary);
        }

        /* =================================================
           ACTIVE CREATION FIELD
        ================================================= */

        .genesis-unified-field {
          width: 100%;

          min-width: 0;

          margin-block:
            clamp(44px,6vw,88px)
            var(--gu-section-space);

          scroll-margin-top: 24px;
        }

        .genesis-unified-field-header {
          display: flex;

          align-items: flex-end;

          justify-content: space-between;

          flex-wrap: wrap;

          gap:
            clamp(24px,4vw,50px);

          min-width: 0;

          margin-bottom:
            clamp(32px,4vw,60px);

          padding-bottom:
            clamp(26px,3vw,40px);

          border-bottom:
            1px solid var(--gu-border);
        }

        .genesis-unified-field-heading {
          flex: 1 1 420px;

          min-width: 0;

          max-width: 850px;
        }

        .genesis-unified-field-index {
          display: flex;

          align-items: center;

          gap: 15px;

          margin-bottom: 18px;

          color: var(--gu-muted);

          font-family: var(--gu-font);

          font-size: 10px;

          font-weight: 400;

          letter-spacing: .15em;

          line-height: 1.5;
        }

        .genesis-unified-field-index
        > span:first-child {
          font-variant-numeric:
            tabular-nums;
        }

        .genesis-unified-field-heading h2 {
          margin: 0;

          color: var(--gu-text);

          font-family: var(--gu-font);

          font-size:
            clamp(32px,4.5vw,64px);

          font-weight: 280;

          letter-spacing: -.055em;

          line-height: 1.12;

          overflow-wrap: anywhere;
        }

        .genesis-unified-field-heading p {
          max-width: 690px;

          margin: 19px 0 0;

          color: var(--gu-secondary);

          font-family: var(--gu-font);

          font-size:
            clamp(13px,1.2vw,15px);

          font-weight: 350;

          line-height: 1.9;

          overflow-wrap: anywhere;
        }

        .genesis-unified-active-environment {
          position: relative;

          display: block;

          width: 100%;

          min-width: 0;

          max-width: 100%;
        }

        .genesis-unified-active-environment
        > * {
          min-width: 0;
        }

        /* =================================================
           ENVIRONMENT METRICS

           Only actual collection statistics.
           No decorative metric containers.
        ================================================= */

        .genesis-unified-metrics {
          display: flex;

          align-items: stretch;

          flex-wrap: wrap;

          gap: 0;

          min-width: 0;
        }

        .genesis-unified-metric {
          display: flex;

          flex-direction: column;

          justify-content: flex-end;

          gap: 10px;

          min-width: 100px;

          padding: 4px 20px;
        }

        .genesis-unified-metric:first-child {
          padding-left: 0;
        }

        .genesis-unified-metric:last-child {
          padding-right: 0;
        }

        .genesis-unified-metric
        + .genesis-unified-metric {
          border-left:
            1px solid var(--gu-border);
        }

        .genesis-unified-metric > span {
          color: var(--gu-muted);

          font-family: var(--gu-font);

          font-size: 10px;

          font-weight: 400;

          line-height: 1.5;
        }

        .genesis-unified-metric strong {
          color: var(--gu-text);

          font-family: var(--gu-font);

          font-size:
            clamp(23px,2.5vw,34px);

          font-weight: 280;

          font-variant-numeric:
            tabular-nums;

          letter-spacing: -.045em;

          line-height: 1.15;
        }

        /* =================================================
           SHARED PAGE-LEVEL LABELS
        ================================================= */

        .genesis-unified-label {
          display: block;

          color: var(--gu-muted);

          font-family: var(--gu-font);

          font-size: 10px;

          font-weight: 400;

          letter-spacing: .13em;

          line-height: 1.7;

          overflow-wrap: anywhere;
        }

        /* =================================================
           ENVIRONMENT NOTICES
        ================================================= */

        .genesis-unified-notice {
          display: flex;

          flex-direction: column;

          gap: 10px;

          margin-bottom: 24px;

          padding:
            clamp(18px,2.5vw,30px);

          border:
            1px solid var(--gu-border);

          border-radius:
            var(--gu-radius-small);

          background:
            var(--gu-glass-light);
        }

        .genesis-unified-notice p {
          margin: 0;

          color: var(--gu-secondary);

          font-family: var(--gu-font);

          font-size: 13px;

          line-height: 1.8;

          overflow-wrap: anywhere;
        }

        /* =================================================
           UNAVAILABLE ENVIRONMENT
        ================================================= */

        .genesis-unified-unavailable {
          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          gap: 20px;

          min-height:
            clamp(300px,45vh,520px);

          padding:
            clamp(24px,5vw,70px);

          border:
            1px solid var(--gu-border);

          border-radius:
            var(--gu-radius);

          background:
            var(--gu-glass);

          -webkit-backdrop-filter:
            blur(14px);

          backdrop-filter:
            blur(14px);

          text-align: center;
        }

        .genesis-unified-unavailable h3 {
          margin: 0;

          color: var(--gu-text);

          font-family: var(--gu-font);

          font-size:
            clamp(24px,3vw,38px);

          font-weight: 300;

          letter-spacing: -.04em;

          line-height: 1.3;
        }

        .genesis-unified-unavailable p {
          max-width: 520px;

          margin: 0;

          color: var(--gu-secondary);

          font-family: var(--gu-font);

          font-size: 13px;

          line-height: 1.9;
        }

        .genesis-unified-button {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          min-height: 46px;

          padding: 12px 24px;

          border:
            1px solid var(--gu-border-active);

          border-radius: 13px;

          background:
            var(--gu-glass-light);

          color: var(--gu-text);

          font-family: var(--gu-font);

          font-size: 12px;

          font-weight: 400;

          text-decoration: none;

          transition:
            background .2s ease,
            border-color .2s ease;
        }

        /* =================================================
           SECTION HEADINGS
        ================================================= */

        .genesis-unified-section-heading {
          display: flex;

          align-items: flex-end;

          justify-content: space-between;

          flex-wrap: wrap;

          gap: 20px;

          min-width: 0;

          margin-bottom:
            clamp(22px,3vw,38px);
        }

        .genesis-unified-section-heading h2 {
          margin: 10px 0 0;

          color: var(--gu-text);

          font-family: var(--gu-font);

          font-size:
            clamp(27px,3.5vw,46px);

          font-weight: 300;

          letter-spacing: -.045em;

          line-height: 1.2;

          overflow-wrap: anywhere;
        }

        /* =================================================
           ORIGINAL FOUNDER RECORDS
        ================================================= */

        .genesis-unified-original-records {
          min-width: 0;

          margin-top:
            var(--gu-section-space);

          padding-top:
            clamp(30px,4vw,55px);

          border-top:
            1px solid var(--gu-border);
        }

        .genesis-unified-record-count {
          color: var(--gu-muted);

          font-family: var(--gu-font);

          font-size: 11px;

          font-variant-numeric:
            tabular-nums;
        }

        .genesis-unified-record-grid {
          display: grid;

          grid-template-columns:
            repeat(3,minmax(0,1fr));

          align-items: start;

          gap: var(--gu-gap);

          min-width: 0;
        }

        .genesis-unified-record {
          display: flex;

          flex-direction: column;

          gap: 18px;

          min-width: 0;

          padding:
            clamp(22px,3vw,38px);

          border:
            1px solid var(--gu-border);

          border-radius:
            var(--gu-radius);

          background:
            var(--gu-glass);

          -webkit-backdrop-filter:
            blur(12px) saturate(100%);

          backdrop-filter:
            blur(12px) saturate(100%);

          box-shadow:
            inset 0 1px 0
              rgba(255,255,255,.025),

            0 12px 40px
              rgba(0,0,0,.08);
        }

        .genesis-unified-record h3 {
          margin: 0;

          color: var(--gu-text);

          font-family: var(--gu-font);

          font-size:
            clamp(18px,2vw,26px);

          font-weight: 350;

          letter-spacing: -.025em;

          line-height: 1.45;

          overflow-wrap: anywhere;
        }

        .genesis-unified-record p {
          margin: 0;

          color: var(--gu-secondary);

          font-family: var(--gu-font);

          font-size: 13px;

          line-height: 1.95;

          white-space: pre-wrap;

          overflow-wrap: anywhere;
        }

        .genesis-unified-record-meta {
          display: flex;

          flex-wrap: wrap;

          gap: 10px 18px;

          padding-top: 18px;

          border-top:
            1px solid var(--gu-border);

          color: var(--gu-muted);

          font-family: var(--gu-font);

          font-size: 11px;

          line-height: 1.6;

          overflow-wrap: anywhere;
        }

        .genesis-unified-empty {
          display: flex;

          align-items: center;

          justify-content: center;

          min-height: 180px;

          padding: 30px;

          border:
            1px solid var(--gu-border);

          border-radius:
            var(--gu-radius);

          background:
            var(--gu-glass-light);

          text-align: center;
        }

        .genesis-unified-empty p {
          margin: 0;

          color: var(--gu-secondary);

          font-family: var(--gu-font);

          font-size: 13px;

          line-height: 1.8;
        }

        /* =================================================
           ORIGINAL CREATION WORKSPACE

           Native disclosure behavior.
           Decorative disclosure marker removed.
        ================================================= */

        .genesis-unified-workspace {
          min-width: 0;

          margin-bottom:
            var(--gu-section-space);

          border:
            1px solid var(--gu-border);

          border-radius:
            var(--gu-radius);

          background:
            var(--gu-glass);

          -webkit-backdrop-filter:
            blur(14px) saturate(100%);

          backdrop-filter:
            blur(14px) saturate(100%);

          box-shadow:
            inset 0 1px 0
              rgba(255,255,255,.025),

            0 12px 40px
              rgba(0,0,0,.08);
        }

        .genesis-unified-workspace
        > summary {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 20px;

          min-width: 0;

          padding:
            clamp(25px,4vw,48px);

          border-radius:
            var(--gu-radius);

          list-style: none;

          cursor: pointer;

          transition:
            background .2s ease;
        }

        .genesis-unified-workspace
        > summary::-webkit-details-marker {
          display: none;
        }

        .genesis-unified-workspace
        > summary::marker {
          content: "";
        }

        .genesis-unified-workspace-heading {
          display: flex;

          flex-direction: column;

          gap: 10px;

          min-width: 0;
        }

        .genesis-unified-workspace-title {
          color: var(--gu-text);

          font-family: var(--gu-font);

          font-size:
            clamp(19px,2.5vw,32px);

          font-weight: 300;

          letter-spacing: -.035em;

          line-height: 1.4;

          overflow-wrap: anywhere;
        }

        .genesis-unified-workspace-control {
          flex-shrink: 0;

          color: var(--gu-secondary);

          font-family: var(--gu-font);

          font-size: 12px;

          font-weight: 400;
        }

        .genesis-unified-close-label {
          display: none;
        }

        .genesis-unified-workspace[open]
        > summary
        .genesis-unified-open-label {
          display: none;
        }

        .genesis-unified-workspace[open]
        > summary
        .genesis-unified-close-label {
          display: inline;
        }

        .genesis-unified-workspace[open]
        > summary {
          border-radius:
            var(--gu-radius)
            var(--gu-radius)
            0 0;
        }

        .genesis-unified-workspace-content {
          min-width: 0;

          padding:
            clamp(22px,3vw,40px);

          border-top:
            1px solid var(--gu-border);
        }

        /* =================================================
           CAPABILITY DESTINATIONS
        ================================================= */

        .genesis-unified-destinations {
          min-width: 0;

          margin-bottom:
            var(--gu-section-space);
        }

        .genesis-unified-destination-grid {
          display: grid;

          grid-template-columns:
            repeat(3,minmax(0,1fr));

          gap: var(--gu-gap);

          min-width: 0;
        }

        .genesis-unified-destination {
          display: flex;

          flex-direction: column;

          justify-content: center;

          gap: 15px;

          min-width: 0;

          min-height: 170px;

          padding:
            clamp(24px,3vw,42px);

          border:
            1px solid var(--gu-border);

          border-radius:
            var(--gu-radius);

          background:
            var(--gu-glass-light);

          -webkit-backdrop-filter:
            blur(12px);

          backdrop-filter:
            blur(12px);

          color: var(--gu-text);

          text-decoration: none;

          transition:
            background .24s ease,
            border-color .24s ease;
        }

        .genesis-unified-destination h3 {
          margin: 0;

          color: var(--gu-text);

          font-family: var(--gu-font);

          font-size:
            clamp(22px,3vw,35px);

          font-weight: 300;

          letter-spacing: -.045em;

          line-height: 1.25;

          overflow-wrap: anywhere;
        }

        .genesis-unified-destination p {
          margin: 0;

          color: var(--gu-secondary);

          font-family: var(--gu-font);

          font-size: 12px;

          font-weight: 350;

          line-height: 1.8;

          overflow-wrap: anywhere;
        }

        /* =================================================
           FOOTER
        ================================================= */

        .genesis-unified-footer {
          display: flex;

          align-items: center;

          justify-content: space-between;

          flex-wrap: wrap;

          gap: 20px;

          padding-block:
            clamp(30px,4vw,55px);

          border-top:
            1px solid var(--gu-border);

          color: var(--gu-muted);

          font-family: var(--gu-font);

          font-size: 11px;
        }

        .genesis-unified-footer-identity {
          display: flex;

          align-items: center;

          flex-wrap: wrap;

          gap: 20px;
        }

        .genesis-unified-footer-identity
        > span:first-child {
          letter-spacing: .15em;
        }

        .genesis-unified-footer a {
          color: var(--gu-secondary);

          text-decoration: none;

          transition:
            color .2s ease;
        }

        /* =================================================
           ACCESSIBILITY

           Page-level controls only.
           Preserve the existing scientific
           interfaces' internal styles.
        ================================================= */

        .genesis-unified-navigation
        a:focus-visible,

        .genesis-unified-mode:focus-visible,

        .genesis-unified-button:focus-visible,

        .genesis-unified-workspace
        > summary:focus-visible,

        .genesis-unified-destination:focus-visible,

        .genesis-unified-footer
        a:focus-visible {
          outline:
            2px solid
            rgba(220,235,245,.75);

          outline-offset: 4px;
        }

        /* =================================================
           POINTER INTERACTION
        ================================================= */

        @media
          (hover: hover)
          and
          (pointer: fine) {

          .genesis-unified-navigation
          a:hover,

          .genesis-unified-footer
          a:hover {
            color: var(--gu-text);
          }

          .genesis-unified-mode:hover {
            color: var(--gu-text);

            background:
              var(--gu-hover);
          }

          .genesis-unified-mode-active:hover {
            background:
              var(--gu-active);
          }

          .genesis-unified-button:hover,

          .genesis-unified-destination:hover {
            border-color:
              var(--gu-border-active);

            background:
              var(--gu-hover);
          }

          .genesis-unified-workspace
          > summary:hover {
            background:
              var(--gu-hover);
          }
        }

        /* =================================================
           LARGE TABLET
        ================================================= */

        @media (max-width: 1100px) {

          .genesis-unified
          .genesis-unified-container {
            padding-inline:
              clamp(22px,4vw,44px);
          }

          .genesis-unified-field-header {
            align-items: flex-start;
          }

          .genesis-unified-field-heading {
            flex-basis: 100%;
          }

          .genesis-unified-record-grid {
            grid-template-columns:
              repeat(2,minmax(0,1fr));
          }

          .genesis-unified-mode {
            min-height: 84px;
          }
        }

        /* =================================================
           TABLET
        ================================================= */

        @media (max-width: 850px) {

          .genesis-unified-header {
            padding-block: 55px;
          }

          .genesis-unified-toolbar {
            grid-template-columns:
              repeat(3,minmax(0,1fr));
          }

          .genesis-unified-mode {
            min-height: 80px;
          }

          .genesis-unified-destination-grid {
            gap: 12px;
          }

          .genesis-unified-destination {
            min-height: 150px;

            padding: 24px;
          }
        }

        /* =================================================
           MOBILE
        ================================================= */

        @media (max-width: 700px) {

          .genesis-unified {
            --gu-radius: 20px;

            --gu-radius-small: 13px;

            --gu-gap: 14px;

            --gu-section-space: 52px;
          }

          .genesis-unified
          .genesis-unified-container {
            padding-inline: 18px;
          }

          .genesis-unified-navigation {
            padding-block: 24px;
          }

          .genesis-unified-navigation a {
            font-size: 11px;
          }

          .genesis-unified-navigation > span {
            font-size: 9px;
          }

          .genesis-unified-header {
            padding-block: 42px 46px;
          }

          .genesis-unified-identity {
            gap: 17px;
          }

          .genesis-unified-symbol {
            flex-basis: 80px;

            width: 80px;
          }

          .genesis-unified-eyebrow {
            margin-bottom: 10px;

            font-size: 8px;

            letter-spacing: .11em;
          }

          .genesis-unified-header h1 {
            font-size:
              clamp(48px,11vw,68px);
          }

          .genesis-unified-subtitle {
            margin-top: 12px;

            font-size: 11px;

            line-height: 1.6;
          }

          .genesis-unified-toolbar {
            gap: 5px;

            padding: 6px;

            border-radius: 19px;
          }

          .genesis-unified-mode {
            gap: 9px;

            min-height: 68px;

            padding: 12px 5px;

            border-radius: 13px;
          }

          .genesis-unified-mode-number {
            font-size: 9px;
          }

          .genesis-unified-mode-label {
            font-size: 12px;
          }

          .genesis-unified-field {
            margin-block: 40px 52px;

            scroll-margin-top: 16px;
          }

          .genesis-unified-field-header {
            gap: 24px;

            margin-bottom: 28px;

            padding-bottom: 26px;
          }

          .genesis-unified-field-heading {
            flex-basis: 100%;
          }

          .genesis-unified-field-index {
            gap: 12px;

            margin-bottom: 14px;

            font-size: 9px;
          }

          .genesis-unified-field-heading h2 {
            font-size:
              clamp(30px,7vw,42px);
          }

          .genesis-unified-field-heading p {
            margin-top: 15px;

            font-size: 13px;

            line-height: 1.85;
          }

          .genesis-unified-metrics {
            display: grid;

            grid-template-columns:
              repeat(2,minmax(0,1fr));

            gap: 18px 12px;

            width: 100%;
          }

          .genesis-unified-metric {
            min-width: 0;

            padding: 4px 0;

            gap: 7px;
          }

          .genesis-unified-metric
          + .genesis-unified-metric {
            border-left: 0;
          }

          .genesis-unified-metric:nth-child(even) {
            padding-left: 16px;

            border-left:
              1px solid var(--gu-border);
          }

          .genesis-unified-metric strong {
            font-size: 26px;
          }

          .genesis-unified-metric > span {
            font-size: 10px;
          }

          .genesis-unified-record-grid {
            grid-template-columns:
              minmax(0,1fr);
          }

          .genesis-unified-record {
            padding: 23px;
          }

          .genesis-unified-section-heading {
            margin-bottom: 24px;
          }

          .genesis-unified-section-heading h2 {
            font-size: 29px;
          }

          .genesis-unified-workspace
          > summary {
            gap: 14px;

            padding: 24px 20px;
          }

          .genesis-unified-workspace-title {
            font-size: 21px;
          }

          .genesis-unified-workspace-content {
            padding: 18px 14px;
          }

          .genesis-unified-destination-grid {
            grid-template-columns:
              minmax(0,1fr);

            gap: 12px;
          }

          .genesis-unified-destination {
            gap: 10px;

            min-height: 125px;

            padding: 24px;
          }

          .genesis-unified-destination h3 {
            font-size: 27px;
          }

          .genesis-unified-footer {
            padding-block: 30px;

            font-size: 10px;
          }

          .genesis-unified-footer-identity {
            gap: 12px;
          }
        }

        /* =================================================
           COMPACT MOBILE
        ================================================= */

        @media (max-width: 380px) {

          .genesis-unified
          .genesis-unified-container {
            padding-inline: 14px;
          }

          .genesis-unified-symbol {
            flex-basis: 65px;

            width: 65px;
          }

          .genesis-unified-identity {
            gap: 12px;
          }

          .genesis-unified-header h1 {
            font-size: 46px;
          }

          .genesis-unified-eyebrow {
            font-size: 7.5px;

            letter-spacing: .08em;
          }

          .genesis-unified-mode-label {
            font-size: 11px;
          }

          .genesis-unified-workspace-title {
            font-size: 19px;
          }
        }

        /* =================================================
           REDUCED MOTION
        ================================================= */

        @media
          (prefers-reduced-motion: reduce) {

          .genesis-unified-navigation a,

          .genesis-unified-mode,

          .genesis-unified-button,

          .genesis-unified-workspace
          > summary,

          .genesis-unified-destination,

          .genesis-unified-footer a {
            transition: none;
          }
        }

      `}</style>

    </main>
  );
}