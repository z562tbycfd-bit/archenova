import "server-only";

import { evidenceHash } from "./signal";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 06 — FOUNDER ARCHIVE

   Signal
     ↓
   Scientific Discovery
     ↓
   Scientific Invention
     ↓
   Scientific Construction
     ↓
   Scientific Simulation
     ↓
   Scientific Synthesis
     ↓
   Explicit Founder Selection
     ↓
   Persistent Scientific Artifact

   Generation is automatic.
   Preservation is intentional.
   Selection is not scientific validation.

   Historical artifacts remain independent
   of subsequent Signal revisions.
========================================================== */

/* ==========================================================
   CONFIGURATION
========================================================== */

export const FOUNDER_ARCHIVE_CONFIG = {
  schemaVersion: 1,

  engineVersion: "1.0.0",

  maximumEntries: 100,

  maximumArtifactBytes:
    16 * 1024 * 1024,

  maximumArchiveBytes:
    64 * 1024 * 1024,

  maximumDependencies: 24,

  maximumTags: 24,

  maximumTitleLength: 500,

  maximumTextLength: 20000,

  maximumDepth: 100,

  maximumNodes: 2000000,

  spaceArchiveLimit: 5,
} as const;

/* ==========================================================
   PORTABLE JSON
========================================================== */

export type ArchiveJsonPrimitive =
  | string
  | number
  | boolean
  | null;

export type ArchiveJsonValue =
  | ArchiveJsonPrimitive
  | ArchiveJsonValue[]
  | {
      [key: string]: ArchiveJsonValue;
    };

export type ArchiveJsonObject = {
  [key: string]: ArchiveJsonValue;
};

/* ==========================================================
   ARTIFACT CLASSIFICATION
========================================================== */

export type FounderArtifactKind =
  | "discovery"
  | "invention"
  | "construction"
  | "simulation"
  | "synthesis";

export type FounderDecisionStatus =
  | "preserved"
  | "under-review"
  | "research-priority"
  | "development-candidate"
  | "superseded"
  | "withdrawn";

export type FounderDecisionPurpose =
  | "scientific-reference"
  | "future-investigation"
  | "experimental-development"
  | "engineering-development"
  | "cross-domain-integration"
  | "historical-preservation"
  | "civilization-relevance";

export type FounderArchiveOrder =
  | "newest"
  | "oldest"
  | "title"
  | "revision";

/* ==========================================================
   SOURCE REVISION

   Captures the generation context.

   Current Signal data must never be
   substituted for historical evidence.
========================================================== */

export interface ArchiveSourceRevision {
  signalFingerprint: string;

  signalUpdatedAt: string | null;

  discoveryFingerprint: string | null;

  inventionFingerprint: string | null;

  spatialFingerprint: string | null;

  simulationFingerprint: string | null;

  synthesisFingerprint: string | null;
}

/* ==========================================================
   ARTIFACT SNAPSHOT

   Payload contains the complete original
   artifact or its native portable snapshot.

   No scientific fields are removed.
========================================================== */

export interface FounderArtifactSnapshot {
  kind: FounderArtifactKind;

  artifactId: string;

  artifactFingerprint: string;

  title: string;

  sourceSchemaVersion: number;

  sourceEngineVersion: string;

  payload: ArchiveJsonObject;

  payloadFingerprint: string;

  capturedAt: string;
}

/* ==========================================================
   EVIDENCE SNAPSHOT
========================================================== */

export interface FounderEvidenceSnapshot {
  signalId: string;

  signalFingerprint: string;

  title: string;

  publisher: string | null;

  url: string | null;

  publishedAt: string | null;

  capturedAt: string;

  payload: ArchiveJsonObject;

  payloadFingerprint: string;
}

/* ==========================================================
   SCIENTIFIC DEPENDENCIES

   Dependencies are embedded snapshots,
   not references to mutable daily data.
========================================================== */

export interface FounderArtifactDependency {
  relationship:
    | "scientific-basis"
    | "invention-basis"
    | "spatial-basis"
    | "experimental-basis"
    | "integration-basis"
    | "supporting-reference";

  artifact: FounderArtifactSnapshot;

  description: string;
}

/* ==========================================================
   FOUNDER DECISION

   Genesis-generated content and
   Founder-authored judgments remain
   explicitly separated.
========================================================== */

export interface FounderDecision {
  selectedBy: string;

  selectedAt: string;

  explicitlySelected: true;

  status: FounderDecisionStatus;

  purposes: FounderDecisionPurpose[];

  rationale: string;

  scientificAssessment: string;

  engineeringAssessment: string;

  civilizationAssessment: string;

  unresolvedConcerns: string[];

  nextActions: string[];

  notes: string;

  scientificValidationGranted: false;

  engineeringValidationGranted: false;
}

/* ==========================================================
   SCIENTIFIC CONTEXT

   Supplementary context supplied at
   preservation time.

   Native artifact payloads remain
   the primary preserved record.
========================================================== */

export interface FounderScientificContext {
  evidence: FounderEvidenceSnapshot[];

  equations: ArchiveJsonValue[];

  structures: ArchiveJsonValue[];

  parameters: ArchiveJsonValue[];

  assumptions: ArchiveJsonValue[];

  limitations: ArchiveJsonValue[];

  initialConditions: ArchiveJsonValue[];

  boundaryConditions: ArchiveJsonValue[];

  experimentalConditions: ArchiveJsonValue[];

  numericalMethods: ArchiveJsonValue[];

  experimentalResults: ArchiveJsonValue[];

  verificationResults: ArchiveJsonValue[];

  integrationConditions: ArchiveJsonValue[];

  unresolvedConditions: ArchiveJsonValue[];
}

/* ==========================================================
   ARCHIVE ENTRY
========================================================== */

export interface FounderArchiveEntry {
  schemaVersion: 1;

  engineVersion: string;

  id: string;

  lineageId: string;

  revision: number;

  previousEntryId: string | null;

  previousEntryFingerprint: string | null;

  fingerprint: string;

  title: string;

  summary: string;

  kind: FounderArtifactKind;

  tags: string[];

  artifact: FounderArtifactSnapshot;

  dependencies: FounderArtifactDependency[];

  sourceRevision: ArchiveSourceRevision;

  scientificContext: FounderScientificContext;

  founderDecision: FounderDecision;

  preservedAt: string;

  preservation: {
    mode: "founder-selected";

    automatic: false;

    independentOfCurrentSignal: true;

    embeddedArtifact: true;

    embeddedDependencies: boolean;

    embeddedSignalEvidence: boolean;

    sourceCodeControlled: true;

    externalStorageRequired: false;
  };

  validation: {
    scientificValidationGranted: false;

    engineeringValidationGranted: false;

    preservationIsVerification: false;
  };
}

/* ==========================================================
   ARCHIVE COLLECTION
========================================================== */

export interface FounderArchiveCollection {
  schemaVersion: 1;

  engineVersion: string;

  fingerprint: string;

  entries: FounderArchiveEntry[];

  statistics: {
    total: number;

    lineages: number;

    discoveries: number;

    inventions: number;

    constructions: number;

    simulations: number;

    syntheses: number;

    researchPriorities: number;

    developmentCandidates: number;

    historicalRevisions: number;

    embeddedEvidence: number;

    embeddedDependencies: number;
  };
}

/* ==========================================================
   PORTABLE ARCHIVE
========================================================== */

export interface FounderArchivePortableState {
  format: "archenova.genesis.founder-archive";

  schemaVersion: 1;

  engineVersion: string;

  exportedAt: string;

  fingerprint: string;

  entries: FounderArchiveEntry[];
}

/* ==========================================================
   CREATION INPUTS
========================================================== */

export interface CreateFounderArtifactInput {
  kind: FounderArtifactKind;

  artifactId: string;

  artifactFingerprint: string;

  title: string;

  sourceSchemaVersion: number;

  sourceEngineVersion: string;

  payload: unknown;

  capturedAt?: string;
}

export interface CreateFounderEvidenceInput {
  signalId: string;

  signalFingerprint: string;

  title: string;

  publisher?: string | null;

  url?: string | null;

  publishedAt?: string | null;

  capturedAt?: string;

  payload: unknown;
}

export interface CreateFounderDecisionInput {
  selectedBy: string;

  explicitlySelected: true;

  selectedAt?: string;

  status?: FounderDecisionStatus;

  purposes: FounderDecisionPurpose[];

  rationale: string;

  scientificAssessment?: string;

  engineeringAssessment?: string;

  civilizationAssessment?: string;

  unresolvedConcerns?: string[];

  nextActions?: string[];

  notes?: string;
}

export interface CreateFounderArchiveEntryInput {
  title?: string;

  summary?: string;

  tags?: string[];

  artifact: FounderArtifactSnapshot;

  dependencies?: FounderArtifactDependency[];

  sourceRevision: ArchiveSourceRevision;

  scientificContext?: Partial<FounderScientificContext>;

  founderDecision: FounderDecision;

  preservedAt?: string;
}

/* ==========================================================
   INTEGRITY RESULT
========================================================== */

export interface FounderArchiveIntegrity {
  valid: boolean;

  errors: string[];

  warnings: string[];
}

/* ==========================================================
   CONSTANTS
========================================================== */

const ARTIFACT_KINDS: readonly FounderArtifactKind[] = [
  "discovery",
  "invention",
  "construction",
  "simulation",
  "synthesis",
];

const DECISION_STATUSES: readonly FounderDecisionStatus[] = [
  "preserved",
  "under-review",
  "research-priority",
  "development-candidate",
  "superseded",
  "withdrawn",
];

const DECISION_PURPOSES: readonly FounderDecisionPurpose[] = [
  "scientific-reference",
  "future-investigation",
  "experimental-development",
  "engineering-development",
  "cross-domain-integration",
  "historical-preservation",
  "civilization-relevance",
];

const DEPENDENCY_RELATIONSHIPS = [
  "scientific-basis",
  "invention-basis",
  "spatial-basis",
  "experimental-basis",
  "integration-basis",
  "supporting-reference",
] as const;

const SCIENTIFIC_CONTEXT_KEYS = [
  "equations",
  "structures",
  "parameters",
  "assumptions",
  "limitations",
  "initialConditions",
  "boundaryConditions",
  "experimentalConditions",
  "numericalMethods",
  "experimentalResults",
  "verificationResults",
  "integrationConditions",
  "unresolvedConditions",
] as const;

/* ==========================================================
   COMMON UTILITIES
========================================================== */

function unique<T>(
  values: readonly T[],
): T[] {
  return Array.from(
    new Set(values),
  );
}

function stableId(
  ...parts: string[]
): string {
  return evidenceHash(
    JSON.stringify(parts),
  ).slice(0, 32);
}

function byteLength(
  value: string,
): number {
  return Buffer.byteLength(
    value,
    "utf8",
  );
}

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const prototype =
    Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||
    prototype === null
  );
}

function requiredText(
  value: unknown,

  name: string,

  maximum: number =
    FOUNDER_ARCHIVE_CONFIG.maximumTextLength,
): string {
  if (
    typeof value !== "string" ||
    !value.trim()
  ) {
    throw new Error(
      `${name} is required.`,
    );
  }

  const result =
    value.trim();

  if (result.length > maximum) {
    throw new Error(
      `${name} exceeds its permitted length.`,
    );
  }

  return result;
}

function optionalText(
  value: unknown,

  name: string,

  maximum: number =
    FOUNDER_ARCHIVE_CONFIG.maximumTextLength,
): string {
  if (
    value === undefined ||
    value === null
  ) {
    return "";
  }

  if (typeof value !== "string") {
    throw new Error(
      `${name} must be a string.`,
    );
  }

  const result =
    value.trim();

  if (result.length > maximum) {
    throw new Error(
      `${name} exceeds its permitted length.`,
    );
  }

  return result;
}

function nullableText(
  value: unknown,

  name: string,
): string | null {
  return (
    optionalText(
      value,
      name,
    ) || null
  );
}

function normalizeDate(
  value?: string,
): string {
  if (value === undefined) {
    return new Date().toISOString();
  }

  if (
    typeof value !== "string" ||
    !value.trim()
  ) {
    throw new Error(
      "Invalid archive timestamp.",
    );
  }

  const date =
    new Date(value);

  if (
    !Number.isFinite(
      date.getTime(),
    )
  ) {
    throw new Error(
      "Invalid archive timestamp.",
    );
  }

  return date.toISOString();
}

function isArchiveDate(
  value: unknown,
): value is string {
  if (typeof value !== "string") {
    return false;
  }

  const date =
    new Date(value);

  return (
    Number.isFinite(date.getTime()) &&
    date.toISOString() === value
  );
}

function requireFingerprint(
  value: unknown,

  name: string,
): string {
  if (
    typeof value !== "string" ||
    !/^[a-f0-9]{64}$/i.test(value)
  ) {
    throw new Error(
      `Invalid SHA-256 fingerprint: ${name}`,
    );
  }

  return value.toLowerCase();
}

function isFingerprint(
  value: unknown,
): value is string {
  return (
    typeof value === "string" &&
    /^[a-f0-9]{64}$/.test(value)
  );
}

function normalizeStringList(
  values: unknown,

  name: string,

  maximum = 100,
): string[] {
  if (!Array.isArray(values)) {
    throw new Error(
      `${name} must be an array.`,
    );
  }

  if (values.length > maximum) {
    throw new Error(
      `${name} exceeds its permitted count.`,
    );
  }

  return unique(
    values.map(
      (value) =>
        requiredText(
          value,
          name,
        ),
    ),
  );
}

/* ==========================================================
   LOSSLESS PORTABLE JSON VALIDATION

   Reject unsupported values instead of
   silently discarding scientific data.

   NaN, Infinity, undefined, functions,
   circular references and class instances
   are not accepted.
========================================================== */

export function toArchiveJson(
  input: unknown,
): ArchiveJsonValue {
  const ancestors =
    new Set<object>();

  let nodes = 0;

  let approximateBytes = 0;

  function account(
    bytes: number,
  ): void {
    approximateBytes += bytes;

    if (
      approximateBytes >
      FOUNDER_ARCHIVE_CONFIG.maximumArchiveBytes
    ) {
      throw new Error(
        "Portable JSON size limit exceeded.",
      );
    }
  }

  function visit(
    value: unknown,

    depth: number,
  ): ArchiveJsonValue {
    nodes++;

    if (
      nodes >
      FOUNDER_ARCHIVE_CONFIG.maximumNodes
    ) {
      throw new Error(
        "Portable JSON node limit exceeded.",
      );
    }

    if (
      depth >
      FOUNDER_ARCHIVE_CONFIG.maximumDepth
    ) {
      throw new Error(
        "Portable JSON depth limit exceeded.",
      );
    }

    if (value === null) {
      account(4);

      return null;
    }

    if (
      typeof value === "string"
    ) {
      account(
        byteLength(value) + 2,
      );

      return value;
    }

    if (
      typeof value === "boolean"
    ) {
      account(5);

      return value;
    }

    if (
      typeof value === "number"
    ) {
      if (
        !Number.isFinite(value)
      ) {
        throw new Error(
          "Non-finite scientific value cannot be archived.",
        );
      }

      if (Object.is(value, -0)) {
        throw new Error(
          "Negative zero requires an explicit portable representation.",
        );
      }

      account(32);

      return value;
    }

    if (
      typeof value !== "object"
    ) {
      throw new Error(
        "Unsupported portable JSON value.",
      );
    }

    if (
      ancestors.has(value)
    ) {
      throw new Error(
        "Circular archive payload.",
      );
    }

    ancestors.add(value);

    try {
      if (Array.isArray(value)) {
        account(
          value.length + 2,
        );

        const result:
          ArchiveJsonValue[] = [];

        for (
          let index = 0;
          index < value.length;
          index++
        ) {
          if (
            !Object.prototype.hasOwnProperty.call(
              value,
              index,
            )
          ) {
            throw new Error(
              "Sparse arrays cannot be archived.",
            );
          }

          result.push(
            visit(
              value[index],
              depth + 1,
            ),
          );
        }

        if (
          Reflect.ownKeys(value).length !==
          value.length + 1
        ) {
          throw new Error(
            "Array contains unsupported additional properties.",
          );
        }

        return result;
      }

      if (!isRecord(value)) {
        throw new Error(
          "Only plain JSON objects may be archived.",
        );
      }

      const result:
        ArchiveJsonObject =
          Object.create(null);

      for (
        const key
        of Reflect.ownKeys(value)
      ) {
        if (
          typeof key !== "string"
        ) {
          throw new Error(
            "Symbol properties cannot be archived.",
          );
        }

        const descriptor =
          Object.getOwnPropertyDescriptor(
            value,
            key,
          );

        if (
          !descriptor ||
          !descriptor.enumerable ||
          !("value" in descriptor)
        ) {
          throw new Error(
            "Unsupported archive object property.",
          );
        }

        account(
          byteLength(key) + 4,
        );

        result[key] =
          visit(
            descriptor.value,
            depth + 1,
          );
      }

      return result;
    } finally {
      ancestors.delete(value);
    }
  }

  const result =
    visit(input, 0);

  if (
    byteLength(
      JSON.stringify(result),
    ) >
    FOUNDER_ARCHIVE_CONFIG.maximumArchiveBytes
  ) {
    throw new Error(
      "Portable JSON byte limit exceeded.",
    );
  }

  return result;
}

function toArchiveObject(
  input: unknown,
): ArchiveJsonObject {
  const result =
    toArchiveJson(input);

  if (!isRecord(result)) {
    throw new Error(
      "Archive payload must be a JSON object.",
    );
  }

  return result as ArchiveJsonObject;
}

function clonePortable<T>(
  value: T,
): T {
  return JSON.parse(
    JSON.stringify(
      toArchiveJson(value),
    ),
  ) as T;
}

/* ==========================================================
   CANONICAL SERIALIZATION

   Object keys are sorted recursively.

   Fingerprints remain stable when
   JSON property order changes.
========================================================== */

export function canonicalArchiveJson(
  input: unknown,
): string {
  const value =
    toArchiveJson(input);

  function encode(
    item: ArchiveJsonValue,
  ): string {
    if (
      item === null ||
      typeof item !== "object"
    ) {
      return JSON.stringify(item);
    }

    if (Array.isArray(item)) {
      return (
        "[" +
        item.map(encode).join(",") +
        "]"
      );
    }

    return (
      "{" +
      Object.keys(item)
        .sort()
        .map(
          (key) =>
            JSON.stringify(key) +
            ":" +
            encode(item[key]),
        )
        .join(",") +
      "}"
    );
  }

  return encode(value);
}

export function archiveFingerprint(
  input: unknown,
): string {
  return evidenceHash(
    canonicalArchiveJson(input),
  );
}

/* ==========================================================
   SOURCE REVISION
========================================================== */

export function createArchiveSourceRevision(
  input: {
    signalFingerprint: string;

    signalUpdatedAt?: string | null;

    discoveryFingerprint?: string | null;

    inventionFingerprint?: string | null;

    spatialFingerprint?: string | null;

    simulationFingerprint?: string | null;

    synthesisFingerprint?: string | null;
  },
): ArchiveSourceRevision {
  function optionalFingerprint(
    value: string | null | undefined,

    name: string,
  ): string | null {
    if (
      value === null ||
      value === undefined
    ) {
      return null;
    }

    return requireFingerprint(
      value,
      name,
    );
  }

  return {
    signalFingerprint:
      requireFingerprint(
        input.signalFingerprint,
        "Signal",
      ),

    signalUpdatedAt:
      input.signalUpdatedAt === null ||
      input.signalUpdatedAt === undefined

        ? null

        : normalizeDate(
            input.signalUpdatedAt,
          ),

    discoveryFingerprint:
      optionalFingerprint(
        input.discoveryFingerprint,
        "Discovery",
      ),

    inventionFingerprint:
      optionalFingerprint(
        input.inventionFingerprint,
        "Invention",
      ),

    spatialFingerprint:
      optionalFingerprint(
        input.spatialFingerprint,
        "Construction",
      ),

    simulationFingerprint:
      optionalFingerprint(
        input.simulationFingerprint,
        "Simulation",
      ),

    synthesisFingerprint:
      optionalFingerprint(
        input.synthesisFingerprint,
        "Synthesis",
      ),
  };
}

/* ==========================================================
   ARTIFACT CAPTURE
========================================================== */

export function createFounderArtifactSnapshot(
  input: CreateFounderArtifactInput,
): FounderArtifactSnapshot {
  if (
    !ARTIFACT_KINDS.includes(
      input.kind,
    )
  ) {
    throw new Error(
      "Unsupported Genesis artifact kind.",
    );
  }

  if (
    !Number.isSafeInteger(
      input.sourceSchemaVersion,
    ) ||
    input.sourceSchemaVersion < 1
  ) {
    throw new Error(
      "Invalid source schema version.",
    );
  }

  const payload =
    toArchiveObject(
      input.payload,
    );

  if (
    byteLength(
      JSON.stringify(payload),
    ) >
    FOUNDER_ARCHIVE_CONFIG.maximumArtifactBytes
  ) {
    throw new Error(
      "Artifact exceeds the archive size limit.",
    );
  }

  return {
    kind:
      input.kind,

    artifactId:
      requiredText(
        input.artifactId,
        "Artifact ID",
        500,
      ),

    artifactFingerprint:
      requireFingerprint(
        input.artifactFingerprint,
        "Original artifact",
      ),

    title:
      requiredText(
        input.title,
        "Artifact title",
        FOUNDER_ARCHIVE_CONFIG.maximumTitleLength,
      ),

    sourceSchemaVersion:
      input.sourceSchemaVersion,

    sourceEngineVersion:
      requiredText(
        input.sourceEngineVersion,
        "Source engine version",
        100,
      ),

    payload,

    payloadFingerprint:
      archiveFingerprint(payload),

    capturedAt:
      normalizeDate(
        input.capturedAt,
      ),
  };
}

/* ==========================================================
   DIRECT GENESIS ARTIFACT ADAPTER

   Supports the common identity fields
   used by Genesis scientific objects.

   Native snapshot wrappers may instead
   use createFounderArtifactSnapshot().
========================================================== */

export interface GenesisArchivableArtifact {
  id: string;

  fingerprint: string;

  title: string;

  schemaVersion: number;

  engineVersion: string;
}

export function captureGenesisArtifact<
  T extends GenesisArchivableArtifact,
>(
  kind: FounderArtifactKind,

  artifact: T,

  capturedAt?: string,
): FounderArtifactSnapshot {
  return createFounderArtifactSnapshot({
    kind,

    artifactId:
      artifact.id,

    artifactFingerprint:
      artifact.fingerprint,

    title:
      artifact.title,

    sourceSchemaVersion:
      artifact.schemaVersion,

    sourceEngineVersion:
      artifact.engineVersion,

    payload:
      artifact,

    capturedAt,
  });
}

/* ==========================================================
   EVIDENCE CAPTURE

   Preserves the available Signal record.

   Capturing evidence does not establish
   the truth of its scientific claims.
========================================================== */

export function createFounderEvidenceSnapshot(
  input: CreateFounderEvidenceInput,
): FounderEvidenceSnapshot {
  const payload =
    toArchiveObject(
      input.payload,
    );

  if (
    byteLength(
      JSON.stringify(payload),
    ) >
    FOUNDER_ARCHIVE_CONFIG.maximumArtifactBytes
  ) {
    throw new Error(
      "Evidence snapshot exceeds its size limit.",
    );
  }

  const url =
    nullableText(
      input.url,
      "Evidence URL",
    );

  if (url !== null) {
    let parsed: URL;

    try {
      parsed = new URL(url);
    } catch {
      throw new Error(
        "Invalid evidence URL.",
      );
    }

    if (
      parsed.protocol !== "https:" &&
      parsed.protocol !== "http:"
    ) {
      throw new Error(
        "Unsupported evidence URL protocol.",
      );
    }
  }

  return {
    signalId:
      requiredText(
        input.signalId,
        "Signal ID",
        500,
      ),

    signalFingerprint:
      requireFingerprint(
        input.signalFingerprint,
        "Signal evidence",
      ),

    title:
      requiredText(
        input.title,
        "Evidence title",
        FOUNDER_ARCHIVE_CONFIG.maximumTitleLength,
      ),

    publisher:
      nullableText(
        input.publisher,
        "Publisher",
      ),

    url,

    publishedAt:
      input.publishedAt === undefined ||
      input.publishedAt === null

        ? null

        : normalizeDate(
            input.publishedAt,
          ),

    capturedAt:
      normalizeDate(
        input.capturedAt,
      ),

    payload,

    payloadFingerprint:
      archiveFingerprint(payload),
  };
}

/* ==========================================================
   DEPENDENCY CAPTURE
========================================================== */

export function createFounderArtifactDependency(
  relationship:
    FounderArtifactDependency["relationship"],

  artifact: FounderArtifactSnapshot,

  description = "",
): FounderArtifactDependency {
  if (
    !DEPENDENCY_RELATIONSHIPS.includes(
      relationship,
    )
  ) {
    throw new Error(
      "Unsupported dependency relationship.",
    );
  }

  const integrity =
    validateFounderArtifactSnapshot(
      artifact,
    );

  if (!integrity.valid) {
    throw new Error(
      integrity.errors.join("; "),
    );
  }

  return {
    relationship,

    artifact:
      clonePortable(artifact),

    description:
      optionalText(
        description,
        "Dependency description",
      ),
  };
}

/* ==========================================================
   EXPLICIT FOUNDER DECISION
========================================================== */

export function createFounderDecision(
  input: CreateFounderDecisionInput,
): FounderDecision {
  if (
    input.explicitlySelected !== true
  ) {
    throw new Error(
      "Explicit Founder selection is required.",
    );
  }

  const status =
    input.status ||
    "preserved";

  if (
    !DECISION_STATUSES.includes(
      status,
    )
  ) {
    throw new Error(
      "Invalid Founder decision status.",
    );
  }

  if (
    !Array.isArray(input.purposes) ||
    input.purposes.length === 0 ||
    input.purposes.some(
      (purpose) =>
        !DECISION_PURPOSES.includes(
          purpose,
        ),
    )
  ) {
    throw new Error(
      "At least one valid preservation purpose is required.",
    );
  }

  return {
    selectedBy:
      requiredText(
        input.selectedBy,
        "Founder identity",
        200,
      ),

    selectedAt:
      normalizeDate(
        input.selectedAt,
      ),

    explicitlySelected:
      true,

    status,

    purposes:
      unique(
        input.purposes,
      ),

    rationale:
      requiredText(
        input.rationale,
        "Preservation rationale",
      ),

    scientificAssessment:
      optionalText(
        input.scientificAssessment,
        "Scientific assessment",
      ),

    engineeringAssessment:
      optionalText(
        input.engineeringAssessment,
        "Engineering assessment",
      ),

    civilizationAssessment:
      optionalText(
        input.civilizationAssessment,
        "Civilization assessment",
      ),

    unresolvedConcerns:
      normalizeStringList(
        input.unresolvedConcerns || [],
        "Unresolved concerns",
      ),

    nextActions:
      normalizeStringList(
        input.nextActions || [],
        "Next actions",
      ),

    notes:
      optionalText(
        input.notes,
        "Founder notes",
      ),

    scientificValidationGranted:
      false,

    engineeringValidationGranted:
      false,
  };
}

/* ==========================================================
   SCIENTIFIC CONTEXT
========================================================== */

export function createFounderScientificContext(
  input: Partial<FounderScientificContext> = {},
): FounderScientificContext {
  function values(
    value: unknown,
  ): ArchiveJsonValue[] {
    if (value === undefined) {
      return [];
    }

    if (!Array.isArray(value)) {
      throw new Error(
        "Scientific context must contain arrays.",
      );
    }

    return toArchiveJson(
      value,
    ) as ArchiveJsonValue[];
  }

  const evidence =
    clonePortable(
      input.evidence || [],
    );

  if (!Array.isArray(evidence)) {
    throw new Error(
      "Invalid evidence collection.",
    );
  }

  for (const item of evidence) {
    const integrity =
      validateFounderEvidenceSnapshot(
        item,
      );

    if (!integrity.valid) {
      throw new Error(
        integrity.errors.join("; "),
      );
    }
  }

  return {
    evidence,

    equations:
      values(input.equations),

    structures:
      values(input.structures),

    parameters:
      values(input.parameters),

    assumptions:
      values(input.assumptions),

    limitations:
      values(input.limitations),

    initialConditions:
      values(input.initialConditions),

    boundaryConditions:
      values(input.boundaryConditions),

    experimentalConditions:
      values(input.experimentalConditions),

    numericalMethods:
      values(input.numericalMethods),

    experimentalResults:
      values(input.experimentalResults),

    verificationResults:
      values(input.verificationResults),

    integrationConditions:
      values(input.integrationConditions),

    unresolvedConditions:
      values(input.unresolvedConditions),
  };
}

/* ==========================================================
   ARTIFACT INTEGRITY
========================================================== */

export function validateFounderArtifactSnapshot(
  snapshot: unknown,
): FounderArchiveIntegrity {
  const errors: string[] = [];

  const warnings: string[] = [];

  try {
    if (!isRecord(snapshot)) {
      throw new Error(
        "Invalid artifact snapshot.",
      );
    }

    if (
      !ARTIFACT_KINDS.includes(
        snapshot.kind as FounderArtifactKind,
      )
    ) {
      errors.push(
        "Unknown artifact kind.",
      );
    }

    requiredText(
      snapshot.artifactId,
      "Artifact ID",
      500,
    );

    requiredText(
      snapshot.title,
      "Artifact title",
      FOUNDER_ARCHIVE_CONFIG.maximumTitleLength,
    );

    requiredText(
      snapshot.sourceEngineVersion,
      "Source engine version",
      100,
    );

    if (
      !Number.isSafeInteger(
        snapshot.sourceSchemaVersion,
      ) ||
      Number(snapshot.sourceSchemaVersion) < 1
    ) {
      errors.push(
        "Invalid artifact schema version.",
      );
    }

    if (
      !isFingerprint(
        snapshot.artifactFingerprint,
      )
    ) {
      errors.push(
        "Invalid original artifact fingerprint.",
      );
    }

    if (
      !isArchiveDate(
        snapshot.capturedAt,
      )
    ) {
      errors.push(
        "Invalid artifact capture timestamp.",
      );
    }

    const payload =
      toArchiveObject(
        snapshot.payload,
      );

    if (
      byteLength(
        JSON.stringify(payload),
      ) >
      FOUNDER_ARCHIVE_CONFIG.maximumArtifactBytes
    ) {
      errors.push(
        "Artifact payload size exceeded.",
      );
    }

    if (
      snapshot.payloadFingerprint !==
      archiveFingerprint(payload)
    ) {
      errors.push(
        "Artifact payload fingerprint mismatch.",
      );
    }

    /*
     * Direct artifact identity checks.
     *
     * Native portable wrappers may not
     * expose these fields at the root.
     */

    if (
      typeof payload.id === "string" &&
      payload.id !== snapshot.artifactId
    ) {
      errors.push(
        "Original artifact ID mismatch.",
      );
    }

    if (
      typeof payload.id === "string" &&
      typeof payload.fingerprint === "string" &&
      payload.fingerprint !==
        snapshot.artifactFingerprint
    ) {
      errors.push(
        "Original artifact fingerprint mismatch.",
      );
    }

    if (
      typeof payload.id === "string" &&
      typeof payload.schemaVersion === "number" &&
      payload.schemaVersion !==
        snapshot.sourceSchemaVersion
    ) {
      errors.push(
        "Original artifact schema mismatch.",
      );
    }

    if (
      typeof payload.id === "string" &&
      typeof payload.engineVersion === "string" &&
      payload.engineVersion !==
        snapshot.sourceEngineVersion
    ) {
      errors.push(
        "Original artifact engine version mismatch.",
      );
    }

    warnings.push(
      "Archive integrity does not independently verify the original scientific model.",
    );
  } catch (error) {
    errors.push(
      error instanceof Error
        ? error.message
        : "Artifact integrity validation failed.",
    );
  }

  return {
    valid:
      errors.length === 0,

    errors:
      unique(errors),

    warnings:
      unique(warnings),
  };
}

/* ==========================================================
   EVIDENCE INTEGRITY
========================================================== */

export function validateFounderEvidenceSnapshot(
  snapshot: unknown,
): FounderArchiveIntegrity {
  const errors: string[] = [];

  const warnings: string[] = [];

  try {
    if (!isRecord(snapshot)) {
      throw new Error(
        "Invalid evidence snapshot.",
      );
    }

    requiredText(
      snapshot.signalId,
      "Signal ID",
      500,
    );

    requiredText(
      snapshot.title,
      "Evidence title",
      FOUNDER_ARCHIVE_CONFIG.maximumTitleLength,
    );

    if (
      !isFingerprint(
        snapshot.signalFingerprint,
      )
    ) {
      errors.push(
        "Invalid Signal fingerprint.",
      );
    }

    if (
      !isArchiveDate(
        snapshot.capturedAt,
      )
    ) {
      errors.push(
        "Invalid evidence capture timestamp.",
      );
    }

    if (
      snapshot.publishedAt !== null &&
      !isArchiveDate(
        snapshot.publishedAt,
      )
    ) {
      errors.push(
        "Invalid evidence publication timestamp.",
      );
    }

    if (
      snapshot.publisher !== null &&
      typeof snapshot.publisher !== "string"
    ) {
      errors.push(
        "Invalid evidence publisher.",
      );
    }

    if (snapshot.url !== null) {
      if (
        typeof snapshot.url !== "string"
      ) {
        throw new Error(
          "Invalid evidence URL.",
        );
      }

      const url =
        new URL(snapshot.url);

      if (
        url.protocol !== "https:" &&
        url.protocol !== "http:"
      ) {
        errors.push(
          "Unsupported evidence URL protocol.",
        );
      }
    }

    const payload =
      toArchiveObject(
        snapshot.payload,
      );

    if (
      byteLength(
        JSON.stringify(payload),
      ) >
      FOUNDER_ARCHIVE_CONFIG.maximumArtifactBytes
    ) {
      errors.push(
        "Evidence payload size exceeded.",
      );
    }

    if (
      snapshot.payloadFingerprint !==
      archiveFingerprint(payload)
    ) {
      errors.push(
        "Evidence payload fingerprint mismatch.",
      );
    }

    if (
      typeof payload.id === "string" &&
      payload.id !== snapshot.signalId
    ) {
      errors.push(
        "Embedded Signal ID mismatch.",
      );
    }

    warnings.push(
      "Preserved Signal evidence is not independent source verification.",
    );
  } catch (error) {
    errors.push(
      error instanceof Error
        ? error.message
        : "Evidence integrity validation failed.",
    );
  }

  return {
    valid:
      errors.length === 0,

    errors:
      unique(errors),

    warnings:
      unique(warnings),
  };
}

/* ==========================================================
   ENTRY CONSTRUCTION

   Archive revisions are append-only.

   Existing historical entries are never
   modified by this function.
========================================================== */

function buildFounderArchiveEntry(
  input: CreateFounderArchiveEntryInput,

  previous: FounderArchiveEntry | null,
): FounderArchiveEntry {
  const artifactIntegrity =
    validateFounderArtifactSnapshot(
      input.artifact,
    );

  if (!artifactIntegrity.valid) {
    throw new Error(
      artifactIntegrity.errors.join("; "),
    );
  }

  const artifact =
    clonePortable(
      input.artifact,
    );

  const founderDecision =
    createFounderDecision(
      input.founderDecision,
    );

  const preservedAt =
    normalizeDate(
      input.preservedAt,
    );

  const dependencies =
    clonePortable(
      input.dependencies || [],
    );

  if (
    dependencies.length >
    FOUNDER_ARCHIVE_CONFIG.maximumDependencies
  ) {
    throw new Error(
      "Archive dependency limit exceeded.",
    );
  }

  const sourceRevision =
    createArchiveSourceRevision(
      input.sourceRevision,
    );

  const scientificContext =
    createFounderScientificContext(
      input.scientificContext,
    );

  const lineageId =
    previous?.lineageId ||

    stableId(
      "genesis-founder-lineage",

      artifact.kind,

      artifact.artifactId,

      artifact.artifactFingerprint,

      founderDecision.selectedAt,
    );

  const revision =
    previous
      ? previous.revision + 1
      : 1;

  if (
    previous &&
    previous.kind !== artifact.kind
  ) {
    throw new Error(
      "An archive revision cannot change its artifact kind.",
    );
  }

  const id =
    stableId(
      "genesis-founder-archive",

      lineageId,

      String(revision),

      artifact.payloadFingerprint,

      founderDecision.selectedAt,
    );

  const body: Omit<
    FounderArchiveEntry,
    "fingerprint"
  > = {
    schemaVersion:
      1,

    engineVersion:
      FOUNDER_ARCHIVE_CONFIG.engineVersion,

    id,

    lineageId,

    revision,

    previousEntryId:
      previous?.id || null,

    previousEntryFingerprint:
      previous?.fingerprint || null,

    title:
      requiredText(
        input.title || artifact.title,
        "Archive title",
        FOUNDER_ARCHIVE_CONFIG.maximumTitleLength,
      ),

    summary:
      optionalText(
        input.summary,
        "Archive summary",
      ),

    kind:
      artifact.kind,

    tags:
      normalizeStringList(
        input.tags || [],
        "Archive tags",
        FOUNDER_ARCHIVE_CONFIG.maximumTags,
      ),

    artifact,

    dependencies,

    sourceRevision,

    scientificContext,

    founderDecision,

    preservedAt,

    preservation: {
      mode:
        "founder-selected",

      automatic:
        false,

      independentOfCurrentSignal:
        true,

      embeddedArtifact:
        true,

      embeddedDependencies:
        dependencies.length > 0,

      embeddedSignalEvidence:
        scientificContext.evidence.length > 0,

      sourceCodeControlled:
        true,

      externalStorageRequired:
        false,
    },

    validation: {
      scientificValidationGranted:
        false,

      engineeringValidationGranted:
        false,

      preservationIsVerification:
        false,
    },
  };

  const entry: FounderArchiveEntry = {
    ...body,

    fingerprint:
      archiveFingerprint(body),
  };

  const integrity =
    validateFounderArchiveEntry(entry);

  if (!integrity.valid) {
    throw new Error(
      integrity.errors.join("; "),
    );
  }

  return entry;
}

export function createFounderArchiveEntry(
  input: CreateFounderArchiveEntryInput,
): FounderArchiveEntry {
  return buildFounderArchiveEntry(
    input,
    null,
  );
}

/* ==========================================================
   REVISION CREATION

   A new Founder decision is required.

   Previous scientific data is retained
   unless explicitly replaced in the
   newly created revision.
========================================================== */

export interface ReviseFounderArchiveInput {
  founderDecision: FounderDecision;

  artifact?: FounderArtifactSnapshot;

  dependencies?: FounderArtifactDependency[];

  sourceRevision?: ArchiveSourceRevision;

  scientificContext?: FounderScientificContext;

  title?: string;

  summary?: string;

  tags?: string[];

  preservedAt?: string;
}

export function reviseFounderArchiveEntry(
  previous: FounderArchiveEntry,

  input: ReviseFounderArchiveInput,
): FounderArchiveEntry {
  const integrity =
    validateFounderArchiveEntry(
      previous,
    );

  if (!integrity.valid) {
    throw new Error(
      "Cannot revise an invalid archive entry.",
    );
  }

  if (
    input.artifact !== undefined &&
    (
      input.artifact.payloadFingerprint !==
        previous.artifact.payloadFingerprint ||

      input.artifact.artifactFingerprint !==
        previous.artifact.artifactFingerprint ||

      input.artifact.artifactId !==
        previous.artifact.artifactId
    )
  ) {
    if (
      !input.sourceRevision ||
      !input.scientificContext ||
      input.dependencies === undefined
    ) {
      throw new Error(
        "A changed scientific artifact requires explicit source revision, scientific context and dependencies.",
      );
    }
  }

  const next =
    buildFounderArchiveEntry(
      {
        title:
          input.title ??
          previous.title,

        summary:
          input.summary ??
          previous.summary,

        tags:
          input.tags ??
          previous.tags,

        artifact:
          input.artifact ??
          previous.artifact,

        dependencies:
          input.dependencies ??
          previous.dependencies,

        sourceRevision:
          input.sourceRevision ??
          previous.sourceRevision,

        scientificContext:
          input.scientificContext ??
          previous.scientificContext,

        founderDecision:
          input.founderDecision,

        preservedAt:
          input.preservedAt,
      },

      previous,
    );

  if (
    Date.parse(next.preservedAt) <
    Date.parse(previous.preservedAt)
  ) {
    throw new Error(
      "Archive revision predates its previous entry.",
    );
  }

  if (
    Date.parse(
      next.founderDecision.selectedAt,
    ) <=
    Date.parse(
      previous.founderDecision.selectedAt,
    )
  ) {
    throw new Error(
      "A revision requires a new Founder decision timestamp.",
    );
  }

  return next;
}

/* ==========================================================
   ENTRY INTEGRITY
========================================================== */

export function validateFounderArchiveEntry(
  input: unknown,
): FounderArchiveIntegrity {
  const errors: string[] = [];

  const warnings: string[] = [];

  try {
    const object =
      toArchiveObject(input);

    const entry =
      object as unknown as FounderArchiveEntry;

    if (entry.schemaVersion !== 1) {
      errors.push(
        "Unsupported archive schema version.",
      );
    }

    requiredText(
      entry.engineVersion,
      "Archive engine version",
      100,
    );

    requiredText(
      entry.id,
      "Archive ID",
      500,
    );

    requiredText(
      entry.lineageId,
      "Archive lineage ID",
      500,
    );

    requiredText(
      entry.title,
      "Archive title",
      FOUNDER_ARCHIVE_CONFIG.maximumTitleLength,
    );

    optionalText(
      entry.summary,
      "Archive summary",
    );

    normalizeStringList(
      entry.tags,
      "Archive tags",
      FOUNDER_ARCHIVE_CONFIG.maximumTags,
    );

    if (
      !Number.isSafeInteger(
        entry.revision,
      ) ||
      entry.revision < 1
    ) {
      errors.push(
        "Invalid archive revision.",
      );
    }

    if (entry.revision === 1) {
      if (
        entry.previousEntryId !== null ||
        entry.previousEntryFingerprint !== null
      ) {
        errors.push(
          "Initial revision cannot reference a previous entry.",
        );
      }
    } else {
      if (
        typeof entry.previousEntryId !== "string" ||
        !entry.previousEntryId.trim() ||
        !isFingerprint(
          entry.previousEntryFingerprint,
        )
      ) {
        errors.push(
          "Missing previous archive revision.",
        );
      }
    }

    if (
      !ARTIFACT_KINDS.includes(
        entry.kind,
      )
    ) {
      errors.push(
        "Invalid archive artifact kind.",
      );
    }

    if (
      !isArchiveDate(
        entry.preservedAt,
      )
    ) {
      errors.push(
        "Invalid preservation timestamp.",
      );
    }

    const artifactIntegrity =
      validateFounderArtifactSnapshot(
        entry.artifact,
      );

    errors.push(
      ...artifactIntegrity.errors,
    );

    warnings.push(
      ...artifactIntegrity.warnings,
    );

    if (
      entry.artifact.kind !==
      entry.kind
    ) {
      errors.push(
        "Archive and artifact kinds differ.",
      );
    }

    if (
      Date.parse(
        entry.artifact.capturedAt,
      ) >
      Date.parse(entry.preservedAt)
    ) {
      errors.push(
        "Artifact capture occurs after preservation.",
      );
    }

    const decision =
      entry.founderDecision;

    const normalizedDecision =
      createFounderDecision(
        decision,
      );

    if (
      archiveFingerprint(decision) !==
      archiveFingerprint(normalizedDecision)
    ) {
      errors.push(
        "Invalid Founder decision representation.",
      );
    }

    if (
      decision.explicitlySelected !== true ||
      decision.scientificValidationGranted !== false ||
      decision.engineeringValidationGranted !== false
    ) {
      errors.push(
        "Invalid Founder selection or validation claim.",
      );
    }

    if (
      Date.parse(decision.selectedAt) >
      Date.parse(entry.preservedAt)
    ) {
      errors.push(
        "Founder selection occurs after preservation.",
      );
    }

    if (
      Date.parse(decision.selectedAt) <
      Date.parse(entry.artifact.capturedAt)
    ) {
      errors.push(
        "Founder selection predates artifact capture.",
      );
    }

    const sourceRevision =
      createArchiveSourceRevision(
        entry.sourceRevision,
      );

    if (
      archiveFingerprint(sourceRevision) !==
      archiveFingerprint(entry.sourceRevision)
    ) {
      errors.push(
        "Invalid source revision representation.",
      );
    }

    if (
      sourceRevision.signalUpdatedAt !== null &&
      Date.parse(sourceRevision.signalUpdatedAt) >
        Date.parse(entry.artifact.capturedAt)
    ) {
      errors.push(
        "Signal revision postdates artifact capture.",
      );
    }

    if (
      !Array.isArray(entry.dependencies) ||
      entry.dependencies.length >
        FOUNDER_ARCHIVE_CONFIG.maximumDependencies
    ) {
      errors.push(
        "Invalid archive dependencies.",
      );
    } else {
      const dependencyKeys =
        new Set<string>();

      for (
        const dependency
        of entry.dependencies
      ) {
        if (
          !DEPENDENCY_RELATIONSHIPS.includes(
            dependency.relationship,
          )
        ) {
          errors.push(
            "Invalid dependency relationship.",
          );
        }

        optionalText(
          dependency.description,
          "Dependency description",
        );

        const integrity =
          validateFounderArtifactSnapshot(
            dependency.artifact,
          );

        errors.push(
          ...integrity.errors,
        );

        const key =
          JSON.stringify([
            dependency.relationship,

            dependency.artifact.kind,

            dependency.artifact.artifactId,

            dependency.artifact.payloadFingerprint,
          ]);

        if (dependencyKeys.has(key)) {
          errors.push(
            "Duplicate archive dependency.",
          );
        }

        dependencyKeys.add(key);

        if (
          dependency.artifact.kind ===
            entry.artifact.kind &&

          dependency.artifact.artifactId ===
            entry.artifact.artifactId &&

          dependency.artifact.payloadFingerprint ===
            entry.artifact.payloadFingerprint
        ) {
          errors.push(
            "Artifact cannot depend on its identical snapshot.",
          );
        }

        if (
          Date.parse(
            dependency.artifact.capturedAt,
          ) >
          Date.parse(entry.preservedAt)
        ) {
          errors.push(
            "Dependency capture occurs after preservation.",
          );
        }
      }
    }

    const context =
      entry.scientificContext;

    if (!isRecord(context)) {
      throw new Error(
        "Invalid scientific context.",
      );
    }

    for (
      const key
      of SCIENTIFIC_CONTEXT_KEYS
    ) {
      if (!Array.isArray(context[key])) {
        errors.push(
          `Invalid scientific context: ${key}`,
        );
      }
    }

    if (!Array.isArray(context.evidence)) {
      errors.push(
        "Invalid embedded evidence collection.",
      );
    } else {
      const evidenceKeys =
        new Set<string>();

      for (const evidence of context.evidence) {
        const integrity =
          validateFounderEvidenceSnapshot(
            evidence,
          );

        errors.push(
          ...integrity.errors,
        );

        const key =
          JSON.stringify([
            evidence.signalId,

            evidence.signalFingerprint,
          ]);

        if (evidenceKeys.has(key)) {
          errors.push(
            "Duplicate embedded Signal evidence.",
          );
        }

        evidenceKeys.add(key);

        if (
          Date.parse(evidence.capturedAt) >
          Date.parse(entry.preservedAt)
        ) {
          errors.push(
            "Evidence capture occurs after preservation.",
          );
        }
      }
    }

    if (
      entry.preservation.mode !==
        "founder-selected" ||

      entry.preservation.automatic !== false ||

      entry.preservation.independentOfCurrentSignal !== true ||

      entry.preservation.embeddedArtifact !== true ||

      entry.preservation.externalStorageRequired !== false ||

      entry.preservation.sourceCodeControlled !== true
    ) {
      errors.push(
        "Invalid preservation policy.",
      );
    }

    if (
      entry.preservation.embeddedDependencies !==
      (entry.dependencies.length > 0)
    ) {
      errors.push(
        "Dependency preservation flag mismatch.",
      );
    }

    if (
      entry.preservation.embeddedSignalEvidence !==
      (context.evidence.length > 0)
    ) {
      errors.push(
        "Evidence preservation flag mismatch.",
      );
    }

    if (
      entry.validation.scientificValidationGranted !== false ||

      entry.validation.engineeringValidationGranted !== false ||

      entry.validation.preservationIsVerification !== false
    ) {
      errors.push(
        "Preservation cannot grant scientific validation.",
      );
    }

    const {
      fingerprint,

      ...body
    } = entry;

    if (
      fingerprint !==
      archiveFingerprint(body)
    ) {
      errors.push(
        "Archive entry fingerprint mismatch.",
      );
    }

    const expectedId =
      stableId(
        "genesis-founder-archive",

        entry.lineageId,

        String(entry.revision),

        entry.artifact.payloadFingerprint,

        entry.founderDecision.selectedAt,
      );

    if (entry.id !== expectedId) {
      errors.push(
        "Archive entry identifier mismatch.",
      );
    }

    if (entry.revision === 1) {
      const expectedLineageId =
        stableId(
          "genesis-founder-lineage",

          entry.artifact.kind,

          entry.artifact.artifactId,

          entry.artifact.artifactFingerprint,

          entry.founderDecision.selectedAt,
        );

      if (
        entry.lineageId !==
        expectedLineageId
      ) {
        errors.push(
          "Archive lineage identifier mismatch.",
        );
      }
    }

    if (context.evidence.length === 0) {
      warnings.push(
        "No independent Signal evidence snapshot is embedded.",
      );
    }

    if (
      entry.kind !== "discovery" &&
      entry.dependencies.length === 0
    ) {
      warnings.push(
        "No upstream scientific artifact snapshots are embedded.",
      );
    }

    if (
      entry.kind === "simulation" &&
      context.experimentalConditions.length === 0
    ) {
      warnings.push(
        "Experimental conditions must be inspected within the native artifact payload.",
      );
    }

    if (
      entry.kind === "synthesis" &&
      context.integrationConditions.length === 0
    ) {
      warnings.push(
        "Integration conditions must be inspected within the native artifact payload.",
      );
    }

    warnings.push(
      "Archive fingerprints detect content changes but do not authenticate the Founder.",
    );
  } catch (error) {
    errors.push(
      error instanceof Error
        ? error.message
        : "Archive entry validation failed.",
    );
  }

  return {
    valid:
      errors.length === 0,

    errors:
      unique(errors),

    warnings:
      unique(warnings),
  };
}

/* ==========================================================
   REVISION HISTORY INTEGRITY

   Every revision must preserve its
   predecessor and predecessor fingerprint.

   Branching revisions are not permitted
   within a single lineage.
========================================================== */

export function validateFounderArchiveHistory(
  entries: readonly FounderArchiveEntry[],
): FounderArchiveIntegrity {
  const errors: string[] = [];

  const warnings: string[] = [];

  const entryMap =
    new Map<
      string,
      FounderArchiveEntry
    >();

  const revisionKeys =
    new Set<string>();

  for (const entry of entries) {
    if (entryMap.has(entry.id)) {
      errors.push(
        `Duplicate archive ID: ${entry.id}`,
      );
    }

    entryMap.set(
      entry.id,
      entry,
    );

    const key =
      JSON.stringify([
        entry.lineageId,
        entry.revision,
      ]);

    if (revisionKeys.has(key)) {
      errors.push(
        `Duplicate lineage revision: ${entry.lineageId}/${entry.revision}`,
      );
    }

    revisionKeys.add(key);
  }

  for (const entry of entries) {
    if (entry.revision === 1) {
      continue;
    }

    const previous =
      entryMap.get(
        entry.previousEntryId || "",
      );

    if (!previous) {
      errors.push(
        `Missing historical revision: ${entry.id}`,
      );

      continue;
    }

    if (
      previous.lineageId !== entry.lineageId ||
      previous.kind !== entry.kind ||
      previous.revision + 1 !== entry.revision
    ) {
      errors.push(
        `Invalid revision relationship: ${entry.id}`,
      );
    }

    if (
      previous.fingerprint !==
      entry.previousEntryFingerprint
    ) {
      errors.push(
        `Historical fingerprint mismatch: ${entry.id}`,
      );
    }

    if (
      Date.parse(previous.preservedAt) >
      Date.parse(entry.preservedAt)
    ) {
      errors.push(
        `Invalid revision chronology: ${entry.id}`,
      );
    }

    if (
      Date.parse(
        previous.founderDecision.selectedAt,
      ) >=
      Date.parse(
        entry.founderDecision.selectedAt,
      )
    ) {
      errors.push(
        `Missing new Founder decision: ${entry.id}`,
      );
    }
  }

  return {
    valid:
      errors.length === 0,

    errors:
      unique(errors),

    warnings,
  };
}

/* ==========================================================
   FOUNDER SELECTION REGISTRY

   THIS IS THE FOUNDER-CONTROLLED AREA.

   Only explicitly selected, complete
   archive entries belong here.

   Do not populate this registry from
   current Signal, Discovery, Invention,
   Construction, Simulation or Synthesis
   loaders.

   Never regenerate preserved entries
   during application startup.

   The Founder adds exported archive
   entries through VS Code and commits
   the resulting source revision.
========================================================== */

export const FOUNDER_ARCHIVE_REGISTRY:
  readonly FounderArchiveEntry[] = [
    /*
     * Founder-selected complete entries
     * will be inserted here.
     *
     * Intentionally empty.
     *
     * No automatic preservation.
     * No fabricated scientific records.
     */
  ];

/* ==========================================================
   LATEST REVISION RESOLUTION
========================================================== */

export function getLatestFounderArchiveEntries(
  entries: readonly FounderArchiveEntry[],
): FounderArchiveEntry[] {
  const latest =
    new Map<
      string,
      FounderArchiveEntry
    >();

  for (const entry of entries) {
    const previous =
      latest.get(
        entry.lineageId,
      );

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
  ).sort(
    (a, b) =>
      Date.parse(b.preservedAt) -
      Date.parse(a.preservedAt) ||

      a.id.localeCompare(b.id),
  );
}

/* ==========================================================
   ARCHIVE COLLECTION CONSTRUCTION

   No Signal loader is called.

   Historical artifacts remain available
   even if current Signal is unavailable.
========================================================== */

export function createFounderArchiveCollection(
  input: readonly FounderArchiveEntry[] =
    FOUNDER_ARCHIVE_REGISTRY,
): FounderArchiveCollection {
  if (
    !Array.isArray(input) ||
    input.length >
      FOUNDER_ARCHIVE_CONFIG.maximumEntries
  ) {
    throw new Error(
      "Founder Archive entry limit exceeded.",
    );
  }

  const entries =
    clonePortable(
      input,
    ) as FounderArchiveEntry[];

  for (const entry of entries) {
    const integrity =
      validateFounderArchiveEntry(
        entry,
      );

    if (!integrity.valid) {
      throw new Error(
        `Invalid Founder Archive entry: ${
          integrity.errors.join("; ")
        }`,
      );
    }
  }

  const history =
    validateFounderArchiveHistory(
      entries,
    );

  if (!history.valid) {
    throw new Error(
      history.errors.join("; "),
    );
  }

  entries.sort(
    (a, b) =>
      Date.parse(b.preservedAt) -
      Date.parse(a.preservedAt) ||

      b.revision -
      a.revision ||

      a.id.localeCompare(b.id),
  );

  const latest =
    getLatestFounderArchiveEntries(
      entries,
    );

  const fingerprint =
    archiveFingerprint({
      schemaVersion:
        1,

      engineVersion:
        FOUNDER_ARCHIVE_CONFIG.engineVersion,

      entries:
        entries.map(
          (entry) => [
            entry.id,

            entry.fingerprint,
          ],
        ),
    });

  return {
    schemaVersion:
      1,

    engineVersion:
      FOUNDER_ARCHIVE_CONFIG.engineVersion,

    fingerprint,

    entries,

    statistics: {
      total:
        entries.length,

      lineages:
        latest.length,

      discoveries:
        latest.filter(
          (entry) =>
            entry.kind === "discovery",
        ).length,

      inventions:
        latest.filter(
          (entry) =>
            entry.kind === "invention",
        ).length,

      constructions:
        latest.filter(
          (entry) =>
            entry.kind === "construction",
        ).length,

      simulations:
        latest.filter(
          (entry) =>
            entry.kind === "simulation",
        ).length,

      syntheses:
        latest.filter(
          (entry) =>
            entry.kind === "synthesis",
        ).length,

      researchPriorities:
        latest.filter(
          (entry) =>
            entry.founderDecision.status ===
            "research-priority",
        ).length,

      developmentCandidates:
        latest.filter(
          (entry) =>
            entry.founderDecision.status ===
            "development-candidate",
        ).length,

      historicalRevisions:
        entries.length -
        latest.length,

      embeddedEvidence:
        entries.reduce(
          (total, entry) =>
            total +
            entry.scientificContext.evidence.length,

          0,
        ),

      embeddedDependencies:
        entries.reduce(
          (total, entry) =>
            total +
            entry.dependencies.length,

          0,
        ),
    },
  };
}

/* ==========================================================
   SERVER-SIDE ARCHIVE LOADER
========================================================== */

export async function loadGenesisFounderArchive():
  Promise<FounderArchiveCollection> {
  return createFounderArchiveCollection(
    FOUNDER_ARCHIVE_REGISTRY,
  );
}

/* ==========================================================
   PURE APPEND OPERATION

   Returns a new collection.

   Does not write files.
   Does not modify the registry.
   Does not automatically preserve.
========================================================== */

export function appendFounderArchiveEntry(
  collection: FounderArchiveCollection,

  entry: FounderArchiveEntry,
): FounderArchiveCollection {
  if (
    collection.entries.some(
      (item) =>
        item.id === entry.id,
    )
  ) {
    throw new Error(
      "Archive entry already exists.",
    );
  }

  if (entry.revision > 1) {
    const latest =
      getLatestFounderArchiveEntries(
        collection.entries,
      ).find(
        (item) =>
          item.lineageId ===
          entry.lineageId,
      );

    if (
      !latest ||
      latest.id !== entry.previousEntryId ||
      latest.fingerprint !==
        entry.previousEntryFingerprint
    ) {
      throw new Error(
        "Archive revision must extend the latest preserved entry.",
      );
    }
  }

  return createFounderArchiveCollection([
    ...collection.entries,

    entry,
  ]);
}

/* ==========================================================
   ARCHIVE ACCESS
========================================================== */

export function getFounderArchiveEntryById(
  collection: FounderArchiveCollection,

  id: string,
): FounderArchiveEntry | undefined {
  const entry =
    collection.entries.find(
      (item) =>
        item.id === id,
    );

  return entry
    ? clonePortable(entry)
    : undefined;
}

export function getFounderArchiveHistory(
  collection: FounderArchiveCollection,

  lineageId: string,
): FounderArchiveEntry[] {
  return clonePortable(
    collection.entries
      .filter(
        (entry) =>
          entry.lineageId === lineageId,
      )
      .sort(
        (a, b) =>
          a.revision -
          b.revision,
      ),
  );
}

export function getFounderArchiveByKind(
  collection: FounderArchiveCollection,

  kind: FounderArtifactKind,

  includeHistory = false,
): FounderArchiveEntry[] {
  const entries =
    includeHistory

      ? collection.entries

      : getLatestFounderArchiveEntries(
          collection.entries,
        );

  return clonePortable(
    entries.filter(
      (entry) =>
        entry.kind === kind,
    ),
  );
}

export function getFounderArchiveByStatus(
  collection: FounderArchiveCollection,

  status: FounderDecisionStatus,
): FounderArchiveEntry[] {
  return clonePortable(
    getLatestFounderArchiveEntries(
      collection.entries,
    ).filter(
      (entry) =>
        entry.founderDecision.status ===
        status,
    ),
  );
}

export function getFounderArchiveByArtifact(
  collection: FounderArchiveCollection,

  artifactId: string,
): FounderArchiveEntry[] {
  return clonePortable(
    collection.entries.filter(
      (entry) =>
        entry.artifact.artifactId ===
          artifactId ||

        entry.dependencies.some(
          (dependency) =>
            dependency.artifact.artifactId ===
            artifactId,
        ),
    ),
  );
}

export function getFounderArchiveBySignalRevision(
  collection: FounderArchiveCollection,

  signalFingerprint: string,
): FounderArchiveEntry[] {
  return clonePortable(
    collection.entries.filter(
      (entry) =>
        entry.sourceRevision.signalFingerprint ===
        signalFingerprint,
    ),
  );
}

export function getFounderArchiveBySignal(
  collection: FounderArchiveCollection,

  signalId: string,
): FounderArchiveEntry[] {
  return clonePortable(
    collection.entries.filter(
      (entry) =>
        entry.scientificContext.evidence.some(
          (evidence) =>
            evidence.signalId === signalId,
        ),
    ),
  );
}

/* ==========================================================
   ARCHIVE SEARCH

   Search preserved metadata and
   Founder-authored scientific judgments.

   Large geometry and simulation arrays
   are not scanned during normal search.
========================================================== */

export function searchFounderArchive(
  collection: FounderArchiveCollection,

  query: string,

  includeHistory = false,
): FounderArchiveEntry[] {
  const terms =
    unique(
      query
        .slice(0, 500)
        .normalize("NFKC")
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    ).slice(0, 10);

  const entries =
    includeHistory

      ? collection.entries

      : getLatestFounderArchiveEntries(
          collection.entries,
        );

  if (terms.length === 0) {
    return clonePortable(entries);
  }

  return clonePortable(
    entries.filter(
      (entry) => {
        const content = [
          entry.title,

          entry.summary,

          entry.kind,

          entry.artifact.title,

          entry.founderDecision.status,

          entry.founderDecision.rationale,

          entry.founderDecision.scientificAssessment,

          entry.founderDecision.engineeringAssessment,

          entry.founderDecision.civilizationAssessment,

          entry.founderDecision.notes,

          ...entry.tags,

          ...entry.founderDecision.purposes,

          ...entry.founderDecision.unresolvedConcerns,

          ...entry.founderDecision.nextActions,

          ...entry.dependencies.map(
            (dependency) =>
              dependency.artifact.title,
          ),

          ...entry.scientificContext.evidence.map(
            (evidence) =>
              evidence.title,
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
    ),
  );
}

/* ==========================================================
   ARCHIVE SORTING
========================================================== */

export function sortFounderArchive(
  entries: readonly FounderArchiveEntry[],

  order: FounderArchiveOrder = "newest",
): FounderArchiveEntry[] {
  const result =
    clonePortable(
      entries,
    ) as FounderArchiveEntry[];

  return result.sort(
    (a, b) => {
      switch (order) {
        case "oldest":
          return (
            Date.parse(a.preservedAt) -
            Date.parse(b.preservedAt) ||

            a.id.localeCompare(b.id)
          );

        case "title":
          return (
            a.title.localeCompare(b.title) ||

            a.id.localeCompare(b.id)
          );

        case "revision":
          return (
            b.revision -
            a.revision ||

            a.id.localeCompare(b.id)
          );

        default:
          return (
            Date.parse(b.preservedAt) -
            Date.parse(a.preservedAt) ||

            a.id.localeCompare(b.id)
          );
      }
    },
  );
}

/* ==========================================================
   LIGHTWEIGHT PRESENTATION SUMMARY

   Used by Genesis Archive and
   ArcheNova Space.

   Large scientific payloads remain
   server-side until explicitly needed.
========================================================== */

export interface FounderArchiveSummary {
  id: string;

  lineageId: string;

  revision: number;

  fingerprint: string;

  title: string;

  summary: string;

  kind: FounderArtifactKind;

  tags: string[];

  status: FounderDecisionStatus;

  purposes: FounderDecisionPurpose[];

  selectedBy: string;

  preservedAt: string;

  signalUpdatedAt: string | null;

  evidenceCount: number;

  dependencyCount: number;

  sourceEngineVersion: string;

  independentlyValidated: false;
}

export function summarizeFounderArchiveEntry(
  entry: FounderArchiveEntry,
): FounderArchiveSummary {
  return {
    id:
      entry.id,

    lineageId:
      entry.lineageId,

    revision:
      entry.revision,

    fingerprint:
      entry.fingerprint,

    title:
      entry.title,

    summary:
      entry.summary,

    kind:
      entry.kind,

    tags:
      [...entry.tags],

    status:
      entry.founderDecision.status,

    purposes:
      [...entry.founderDecision.purposes],

    selectedBy:
      entry.founderDecision.selectedBy,

    preservedAt:
      entry.preservedAt,

    signalUpdatedAt:
      entry.sourceRevision.signalUpdatedAt,

    evidenceCount:
      entry.scientificContext.evidence.length,

    dependencyCount:
      entry.dependencies.length,

    sourceEngineVersion:
      entry.artifact.sourceEngineVersion,

    independentlyValidated:
      false,
  };
}

/* ==========================================================
   SPACE ARCHIVE

   Only the latest active revision of
   each selected artifact is displayed.

   Withdrawn and superseded entries
   remain preserved in full history.
========================================================== */

export function getFounderArchiveForSpace(
  collection: FounderArchiveCollection,

  limit: number =
    FOUNDER_ARCHIVE_CONFIG.spaceArchiveLimit,
): FounderArchiveSummary[] {
  if (
    !Number.isSafeInteger(limit) ||
    limit < 0
  ) {
    throw new Error(
      "Invalid Space Archive display limit.",
    );
  }

  return getLatestFounderArchiveEntries(
    collection.entries,
  )
    .filter(
      (entry) =>
        entry.founderDecision.status !==
          "withdrawn" &&

        entry.founderDecision.status !==
          "superseded",
    )
    .slice(
      0,

      Math.min(
        limit,

        FOUNDER_ARCHIVE_CONFIG.spaceArchiveLimit,
      ),
    )
    .map(
      summarizeFounderArchiveEntry,
    );
}

/* ==========================================================
   ARCHIVE INSPECTION
========================================================== */

export interface FounderArchiveInspection {
  entryId: string;

  lineageId: string;

  revision: number;

  kind: FounderArtifactKind;

  integrityValid: boolean;

  artifactBytes: number;

  totalBytes: number;

  evidenceCount: number;

  dependencyCount: number;

  equationCount: number;

  structureCount: number;

  parameterCount: number;

  experimentalConditionCount: number;

  integrationConditionCount: number;

  unresolvedConditionCount: number;

  founderSelected: boolean;

  sourceRevisionPreserved: boolean;

  currentSignalRequired: false;

  sourceAuthenticationEstablished: false;

  scientificValidationEstablished: false;

  errors: string[];

  warnings: string[];
}

export function inspectFounderArchiveEntry(
  entry: FounderArchiveEntry,
): FounderArchiveInspection {
  const integrity =
    validateFounderArchiveEntry(
      entry,
    );

  if (!integrity.valid) {
    throw new Error(
      integrity.errors.join("; "),
    );
  }

  const context =
    entry.scientificContext;

  return {
    entryId:
      entry.id,

    lineageId:
      entry.lineageId,

    revision:
      entry.revision,

    kind:
      entry.kind,

    integrityValid:
      true,

    artifactBytes:
      byteLength(
        JSON.stringify(
          entry.artifact.payload,
        ),
      ),

    totalBytes:
      byteLength(
        JSON.stringify(entry),
      ),

    evidenceCount:
      context.evidence.length,

    dependencyCount:
      entry.dependencies.length,

    equationCount:
      context.equations.length,

    structureCount:
      context.structures.length,

    parameterCount:
      context.parameters.length,

    experimentalConditionCount:
      context.experimentalConditions.length,

    integrationConditionCount:
      context.integrationConditions.length,

    unresolvedConditionCount:
      context.unresolvedConditions.length,

    founderSelected:
      entry.founderDecision.explicitlySelected,

    sourceRevisionPreserved:
      isFingerprint(
        entry.sourceRevision.signalFingerprint,
      ),

    currentSignalRequired:
      false,

    sourceAuthenticationEstablished:
      false,

    scientificValidationEstablished:
      false,

    errors:
      integrity.errors,

    warnings:
      integrity.warnings,
  };
}

/* ==========================================================
   PORTABLE ARCHIVE EXPORT

   Full scientific payloads and
   complete revision histories.
========================================================== */

export function createFounderArchivePortableState(
  collection: FounderArchiveCollection,

  exportedAt?: string,
): FounderArchivePortableState {
  const verified =
    createFounderArchiveCollection(
      collection.entries,
    );

  if (
    verified.fingerprint !==
    collection.fingerprint
  ) {
    throw new Error(
      "Archive collection fingerprint mismatch.",
    );
  }

  const body: Omit<
    FounderArchivePortableState,
    "fingerprint"
  > = {
    format:
      "archenova.genesis.founder-archive",

    schemaVersion:
      1,

    engineVersion:
      FOUNDER_ARCHIVE_CONFIG.engineVersion,

    exportedAt:
      normalizeDate(exportedAt),

    entries:
      clonePortable(
        verified.entries,
      ),
  };

  return {
    ...body,

    fingerprint:
      archiveFingerprint(body),
  };
}

export function serializeFounderArchive(
  collection: FounderArchiveCollection,
): string {
  const serialized =
    JSON.stringify(
      createFounderArchivePortableState(
        collection,
      ),

      null,

      2,
    );

  if (
    byteLength(serialized) >
    FOUNDER_ARCHIVE_CONFIG.maximumArchiveBytes
  ) {
    throw new Error(
      "Serialized archive exceeds its byte limit.",
    );
  }

  return serialized;
}

/* ==========================================================
   SINGLE ENTRY EXPORT

   Produces a complete JSON object for
   Founder-controlled source selection.

   A revision still requires its
   predecessors in the final registry.
========================================================== */

export function serializeFounderArchiveEntry(
  entry: FounderArchiveEntry,
): string {
  const integrity =
    validateFounderArchiveEntry(
      entry,
    );

  if (!integrity.valid) {
    throw new Error(
      integrity.errors.join("; "),
    );
  }

  const serialized =
    JSON.stringify(
      entry,

      null,

      2,
    );

  if (
    byteLength(serialized) >
    FOUNDER_ARCHIVE_CONFIG.maximumArchiveBytes
  ) {
    throw new Error(
      "Serialized entry exceeds its byte limit.",
    );
  }

  return serialized;
}

/* ==========================================================
   LINEAGE EXPORT

   Preserves the entire revision chain
   of one selected scientific artifact.
========================================================== */

export function serializeFounderArchiveLineage(
  collection: FounderArchiveCollection,

  lineageId: string,
): string {
  const entries =
    getFounderArchiveHistory(
      collection,
      lineageId,
    );

  if (entries.length === 0) {
    throw new Error(
      "Unknown Founder Archive lineage.",
    );
  }

  return serializeFounderArchive(
    createFounderArchiveCollection(
      entries,
    ),
  );
}

/* ==========================================================
   PORTABLE ARCHIVE IMPORT

   Import is an in-memory operation.

   No registry mutation.
   No automatic persistence.
   No filesystem writes.
========================================================== */

export function parseFounderArchivePortableState(
  serialized: string,
): FounderArchivePortableState {
  if (
    typeof serialized !== "string" ||
    byteLength(serialized) >
      FOUNDER_ARCHIVE_CONFIG.maximumArchiveBytes
  ) {
    throw new Error(
      "Invalid portable archive size.",
    );
  }

  let parsed: unknown;

  try {
    parsed =
      JSON.parse(serialized);
  } catch {
    throw new Error(
      "Invalid portable archive JSON.",
    );
  }

  const object =
    toArchiveObject(parsed);

  if (
    object.format !==
    "archenova.genesis.founder-archive"
  ) {
    throw new Error(
      "Unsupported portable archive format.",
    );
  }

  if (
    object.schemaVersion !== 1
  ) {
    throw new Error(
      "Unsupported portable archive schema.",
    );
  }

  requiredText(
    object.engineVersion,
    "Archive engine version",
    100,
  );

  if (
    !isArchiveDate(
      object.exportedAt,
    )
  ) {
    throw new Error(
      "Invalid archive export timestamp.",
    );
  }

  if (
    !Array.isArray(object.entries) ||
    object.entries.length >
      FOUNDER_ARCHIVE_CONFIG.maximumEntries
  ) {
    throw new Error(
      "Invalid portable archive entries.",
    );
  }

  const {
    fingerprint,

    ...body
  } = object;

  if (
    fingerprint !==
    archiveFingerprint(body)
  ) {
    throw new Error(
      "Portable archive fingerprint mismatch.",
    );
  }

  createFounderArchiveCollection(
    object.entries as unknown as FounderArchiveEntry[],
  );

  return clonePortable(
    object,
  ) as unknown as FounderArchivePortableState;
}

export function importFounderArchive(
  serialized: string,
): FounderArchiveCollection {
  const state =
    parseFounderArchivePortableState(
      serialized,
    );

  return createFounderArchiveCollection(
    state.entries,
  );
}

/* ==========================================================
   SINGLE ENTRY IMPORT
========================================================== */

export function parseFounderArchiveEntry(
  serialized: string,
): FounderArchiveEntry {
  if (
    typeof serialized !== "string" ||
    byteLength(serialized) >
      FOUNDER_ARCHIVE_CONFIG.maximumArchiveBytes
  ) {
    throw new Error(
      "Invalid archive entry size.",
    );
  }

  let parsed: unknown;

  try {
    parsed =
      JSON.parse(serialized);
  } catch {
    throw new Error(
      "Invalid archive entry JSON.",
    );
  }

  const integrity =
    validateFounderArchiveEntry(
      parsed,
    );

  if (!integrity.valid) {
    throw new Error(
      integrity.errors.join("; "),
    );
  }

  return clonePortable(
    parsed,
  ) as FounderArchiveEntry;
}

/* ==========================================================
   ARCHIVE MERGE

   Existing entries cannot be overwritten.

   Identical entries are deduplicated.

   Conflicting historical identities
   cause the entire merge to fail.
========================================================== */

export function mergeFounderArchives(
  first: FounderArchiveCollection,

  second: FounderArchiveCollection,
): FounderArchiveCollection {
  const firstVerified =
    createFounderArchiveCollection(
      first.entries,
    );

  const secondVerified =
    createFounderArchiveCollection(
      second.entries,
    );

  if (
    firstVerified.fingerprint !==
      first.fingerprint ||

    secondVerified.fingerprint !==
      second.fingerprint
  ) {
    throw new Error(
      "Cannot merge an invalid archive collection.",
    );
  }

  const entries =
    new Map<
      string,
      FounderArchiveEntry
    >();

  for (
    const entry
    of [
      ...firstVerified.entries,

      ...secondVerified.entries,
    ]
  ) {
    const existing =
      entries.get(entry.id);

    if (existing) {
      if (
        existing.fingerprint !==
        entry.fingerprint
      ) {
        throw new Error(
          `Conflicting historical archive entry: ${entry.id}`,
        );
      }

      continue;
    }

    entries.set(
      entry.id,

      entry,
    );
  }

  return createFounderArchiveCollection(
    Array.from(
      entries.values(),
    ),
  );
}

/* ==========================================================
   ARCHIVE SOURCE CODE EXPORT

   Generates registry source text for
   explicit Founder review in VS Code.

   Does not modify any source file.
========================================================== */

export function createFounderArchiveRegistrySource(
  collection: FounderArchiveCollection,
): string {
  const verified =
    createFounderArchiveCollection(
      collection.entries,
    );

  if (
    verified.fingerprint !==
    collection.fingerprint
  ) {
    throw new Error(
      "Archive collection fingerprint mismatch.",
    );
  }

  const source =
    "export const FOUNDER_ARCHIVE_REGISTRY:\n" +

    "  readonly FounderArchiveEntry[] = " +

    JSON.stringify(
      verified.entries,

      null,

      2,
    ) +

    ";\n";

  if (
    byteLength(source) >
    FOUNDER_ARCHIVE_CONFIG.maximumArchiveBytes
  ) {
    throw new Error(
      "Archive registry source exceeds its byte limit.",
    );
  }

  return source;
}

/* ==========================================================
   ARCHENOVA / GENESIS

   Scientific artifacts may evolve.

   Preserved evidence must remain
   distinguishable from later evidence.

   Preserved hypotheses must remain
   distinguishable from verified results.

   Founder judgment must remain
   distinguishable from generated content.

   Preservation does not remove uncertainty.
   Preservation makes uncertainty traceable.
========================================================== */