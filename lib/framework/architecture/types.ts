/* ==========================================================
   ARCHENOVA / FRAMEWORK
   STAGE 04 — SYSTEM ARCHITECTURE DATA
========================================================== */

export const ARCHITECTURE_SCHEMA_VERSION = 1 as const;

export const ARCHITECTURE_FORMAT =
  "archenova.framework.architecture" as const;

/* ==========================================================
   INTERFACE CLASSIFICATION
========================================================== */

export const INTERFACE_KINDS = [
  "energy",
  "material",
  "information",
  "control",
  "mechanical",
  "safety",
] as const;

export type InterfaceKind =
  (typeof INTERFACE_KINDS)[number];

export const FAILURE_DIRECTIONS = [
  "forward",
  "reverse",
  "bidirectional",
  "none",
  "unknown",
] as const;

export type FailureDirection =
  (typeof FAILURE_DIRECTIONS)[number];

/* ==========================================================
   ENGINEERING INTERFACE
========================================================== */

export interface ArchitectureInterface {
  id: string;
  title: string;

  sourceId: string;
  targetId: string;

  kind: InterfaceKind;

  transferredQuantity: string;
  unit: string;

  nominalValue: string;
  minimumValue: string;
  maximumValue: string;

  operatingConditions: string;
  connectionConditions: string;

  failureDirection: FailureDirection;
  failureBehavior: string;
  isolationConditions: string;

  createdAt: string;
  updatedAt: string;
}

/* ==========================================================
   PORTABLE ARCHITECTURE STATE
========================================================== */

export interface ArchitecturePortableState {
  format: typeof ARCHITECTURE_FORMAT;

  schemaVersion:
    typeof ARCHITECTURE_SCHEMA_VERSION;

  projectId: string;
  projectVersion: number;

  exportedAt: string;

  interfaces: ArchitectureInterface[];
}

/* ==========================================================
   INTERFACE FIELD ARCHITECTURE
========================================================== */

export const INTERFACE_FIELDS = [
  {
    key: "title",
    label: "Interface title",
    multiline: false,
  },
  {
    key: "transferredQuantity",
    label: "Transferred quantity",
    multiline: false,
  },
  {
    key: "unit",
    label: "Physical unit",
    multiline: false,
  },
  {
    key: "nominalValue",
    label: "Nominal value",
    multiline: false,
  },
  {
    key: "minimumValue",
    label: "Minimum permissible value",
    multiline: false,
  },
  {
    key: "maximumValue",
    label: "Maximum permissible value",
    multiline: false,
  },
  {
    key: "operatingConditions",
    label: "Operating conditions",
    multiline: true,
  },
  {
    key: "connectionConditions",
    label: "Connection conditions",
    multiline: true,
  },
  {
    key: "failureBehavior",
    label: "Expected failure behavior",
    multiline: true,
  },
  {
    key: "isolationConditions",
    label: "Isolation and containment conditions",
    multiline: true,
  },
] as const;

/* ==========================================================
   CREATE INTERFACE
========================================================== */

export function createArchitectureInterface(
  sourceId: string,
  targetId: string
): ArchitectureInterface {
  if (!sourceId || !targetId) {
    throw new Error(
      "Two valid components are required."
    );
  }

  if (sourceId === targetId) {
    throw new Error(
      "An interface must connect distinct components."
    );
  }

  const now = new Date().toISOString();

  return {
    id: `AN-IF-${globalThis.crypto.randomUUID()}`,

    title: "",

    sourceId,
    targetId,

    kind: "information",

    transferredQuantity: "",
    unit: "",

    nominalValue: "",
    minimumValue: "",
    maximumValue: "",

    operatingConditions: "",
    connectionConditions: "",

    failureDirection: "unknown",
    failureBehavior: "",
    isolationConditions: "",

    createdAt: now,
    updatedAt: now,
  };
}

/* ==========================================================
   PORTABLE STATE VALIDATION
========================================================== */

function isObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isDate(value: unknown): boolean {
  return (
    typeof value === "string" &&
    Number.isFinite(Date.parse(value))
  );
}

export function parseArchitectureState(
  source: string,
  projectId: string,
  componentIds: string[]
): ArchitecturePortableState {
  const raw: unknown = JSON.parse(source);

  if (!isObject(raw)) {
    throw new Error("Invalid architecture state.");
  }

  if (
    raw.format !== ARCHITECTURE_FORMAT ||
    raw.schemaVersion !==
      ARCHITECTURE_SCHEMA_VERSION
  ) {
    throw new Error(
      "Unsupported architecture format."
    );
  }

  if (raw.projectId !== projectId) {
    throw new Error(
      "This state belongs to another engineering project."
    );
  }

  if (
    typeof raw.projectVersion !== "number" ||
    !Number.isSafeInteger(raw.projectVersion) ||
    raw.projectVersion < 1
  ) {
    throw new Error("Invalid project version.");
  }

  if (!isDate(raw.exportedAt)) {
    throw new Error("Invalid export timestamp.");
  }

  if (
    !Array.isArray(raw.interfaces) ||
    raw.interfaces.length > 5000
  ) {
    throw new Error(
      "Invalid interface collection."
    );
  }

  const availableIds = new Set(componentIds);
  const interfaceIds = new Set<string>();

  const stringFields = [
    "id",
    "sourceId",
    "targetId",
    ...INTERFACE_FIELDS.map((field) => field.key),
  ];

  for (const item of raw.interfaces) {
    if (!isObject(item)) {
      throw new Error("Invalid interface record.");
    }

    for (const key of stringFields) {
      if (typeof item[key] !== "string") {
        throw new Error(
          `Invalid interface field: ${key}`
        );
      }
    }

    const id = item.id as string;
    const sourceId = item.sourceId as string;
    const targetId = item.targetId as string;

    if (!id.trim() || interfaceIds.has(id)) {
      throw new Error(
        "Missing or duplicate interface identifier."
      );
    }

    interfaceIds.add(id);

    if (
      !availableIds.has(sourceId) ||
      !availableIds.has(targetId) ||
      sourceId === targetId
    ) {
      throw new Error(
        `Unresolved interface: ${id}`
      );
    }

    if (
      !INTERFACE_KINDS.includes(
        item.kind as InterfaceKind
      )
    ) {
      throw new Error("Invalid interface kind.");
    }

    if (
      !FAILURE_DIRECTIONS.includes(
        item.failureDirection as FailureDirection
      )
    ) {
      throw new Error(
        "Invalid failure propagation direction."
      );
    }

    if (
      !isDate(item.createdAt) ||
      !isDate(item.updatedAt)
    ) {
      throw new Error(
        "Invalid interface timestamp."
      );
    }
  }

  return raw as unknown as ArchitecturePortableState;
}