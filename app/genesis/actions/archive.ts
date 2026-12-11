"use server";

import {
  requireServerAuthorization,
} from "../../../lib/auth/authorization";

import {
  loadGenesisFounderArchive,
  getFounderArchiveEntryById,
  getFounderArchiveHistory,
  summarizeFounderArchiveEntry,
  inspectFounderArchiveEntry,
  serializeFounderArchive,
  serializeFounderArchiveEntry,
  serializeFounderArchiveLineage,
  createFounderArchiveRegistrySource,
} from "../../../lib/genesis/founderArchive";

import type {
  FounderArchiveCollection,
  FounderArchiveEntry,
  FounderArchiveSummary,
  FounderArchiveInspection,
} from "../../../lib/genesis/founderArchive";

/* ==========================================================
   ARCHENOVA / GENESIS

   STAGE 07.6.1
   FOUNDER ARCHIVE SERVER ACTIONS

   Authorized scientific asset inspection
   Source revision consistency
   Historical scientific continuity
   Portable scientific state

   Generation is automatic.
   Preservation is intentional.

   No automatic persistence.
   No registry mutation.
   No external storage dependency.
========================================================== */

/* ==========================================================
   PUBLIC CONTRACTS
========================================================== */

export type ArchiveExportMode =
  | "entry"
  | "lineage"
  | "collection"
  | "registry";

export interface ArchiveWorkspaceSummary {
  schemaVersion:
    FounderArchiveCollection["schemaVersion"];

  engineVersion: string;

  fingerprint: string;

  entries: FounderArchiveSummary[];

  statistics:
    FounderArchiveCollection["statistics"];
}

export interface ArchiveActionFailure {
  ok: false;

  error: string;
}

export interface ArchiveWorkspaceSuccess {
  ok: true;

  workspace: ArchiveWorkspaceSummary;
}

export interface ArchiveEntrySuccess {
  ok: true;

  entry: FounderArchiveEntry;

  inspection: FounderArchiveInspection;

  history: FounderArchiveSummary[];
}

export interface ArchiveExportSuccess {
  ok: true;

  mode: ArchiveExportMode;

  fingerprint: string;

  filename: string;

  mediaType: string;

  content: string;

  automaticPersistence: false;
}

export type ArchiveWorkspaceResponse =
  | ArchiveWorkspaceSuccess
  | ArchiveActionFailure;

export type ArchiveEntryResponse =
  | ArchiveEntrySuccess
  | ArchiveActionFailure;

export type ArchiveExportResponse =
  | ArchiveExportSuccess
  | ArchiveActionFailure;

/* ==========================================================
   SERVER POLICY
========================================================== */

const ARCHIVE_ACTION_POLICY = {
  maximumIdentifierLength: 256,

  maximumFingerprintLength: 128,

  maximumInspectionBytes:
    8 * 1024 * 1024,

  maximumExportBytes:
    64 * 1024 * 1024,
} as const;

const EXPORT_MODES:
  readonly ArchiveExportMode[] = [
    "entry",
    "lineage",
    "collection",
    "registry",
  ];

/* ==========================================================
   CONTROLLED ERRORS
========================================================== */

class ArchiveActionError extends Error {
  constructor(message: string) {
    super(message);

    this.name = "ArchiveActionError";
  }
}

function failure(
  error: string,
): ArchiveActionFailure {
  return {
    ok: false,

    error,
  };
}

function handleFailure(
  operation: string,

  error: unknown,
): ArchiveActionFailure {
  if (
    error instanceof ArchiveActionError
  ) {
    return failure(error.message);
  }

  console.error(
    `[Genesis Archive] ${operation} failed.`,
  );

  return failure(
    "The Founder Archive operation could not be completed. Review the server-side archive configuration.",
  );
}

/* ==========================================================
   INPUT VALIDATION
========================================================== */

function validateIdentifier(
  value: unknown,

  label: string,
): asserts value is string {
  if (
    typeof value !== "string" ||

    value.length === 0 ||

    value.length >
      ARCHIVE_ACTION_POLICY
        .maximumIdentifierLength ||

    value !== value.trim() ||

    /[\u0000-\u001f\u007f]/.test(value)
  ) {
    throw new ArchiveActionError(
      `Invalid ${label}.`,
    );
  }
}

function validateFingerprint(
  value: unknown,

  label: string,
): asserts value is string {
  if (
    typeof value !== "string" ||

    value.length === 0 ||

    value.length >
      ARCHIVE_ACTION_POLICY
        .maximumFingerprintLength ||

    value !== value.trim() ||

    /[\u0000-\u001f\u007f]/.test(value)
  ) {
    throw new ArchiveActionError(
      `Invalid ${label}.`,
    );
  }
}

function validateExportMode(
  value: unknown,
): asserts value is ArchiveExportMode {
  if (
    typeof value !== "string" ||

    !EXPORT_MODES.includes(
      value as ArchiveExportMode,
    )
  ) {
    throw new ArchiveActionError(
      "Unsupported archive export mode.",
    );
  }
}

/* ==========================================================
   SOURCE REVISION CONTROL
========================================================== */

async function resolveArchiveCollection(
  expectedFingerprint: string,
): Promise<FounderArchiveCollection> {
  validateFingerprint(
    expectedFingerprint,

    "archive collection fingerprint",
  );

  const collection =
    await loadGenesisFounderArchive();

  if (
    collection.fingerprint !==
    expectedFingerprint
  ) {
    throw new ArchiveActionError(
      "The Founder Archive revision has changed. Refresh the workspace before continuing.",
    );
  }

  return collection;
}

function resolveArchiveEntry(
  collection: FounderArchiveCollection,

  entryId: string,

  expectedFingerprint: string,
): FounderArchiveEntry {
  validateIdentifier(
    entryId,

    "archive entry identifier",
  );

  validateFingerprint(
    expectedFingerprint,

    "archive entry fingerprint",
  );

  const entry =
    getFounderArchiveEntryById(
      collection,

      entryId,
    );

  if (!entry) {
    throw new ArchiveActionError(
      "The selected scientific asset does not exist in the current Founder Archive.",
    );
  }

  if (
    entry.fingerprint !==
    expectedFingerprint
  ) {
    throw new ArchiveActionError(
      "The selected scientific asset revision does not match the requested fingerprint.",
    );
  }

  return entry;
}

/* ==========================================================
   INTEGRITY BOUNDARY
========================================================== */

function inspectVerifiedEntry(
  entry: FounderArchiveEntry,
): FounderArchiveInspection {
  const inspection =
    inspectFounderArchiveEntry(
      entry,
    );

  if (!inspection.integrityValid) {
    throw new ArchiveActionError(
      "The selected archive entry failed its integrity inspection.",
    );
  }

  if (
    !inspection.founderSelected ||

    !inspection.sourceRevisionPreserved
  ) {
    throw new ArchiveActionError(
      "The selected artifact does not satisfy the Founder Archive preservation requirements.",
    );
  }

  return inspection;
}

function verifyArchiveEntries(
  entries: readonly FounderArchiveEntry[],
): void {
  for (const entry of entries) {
    inspectVerifiedEntry(entry);
  }
}

/* ==========================================================
   RESPONSE SIZE CONTROL
========================================================== */

function measureBytes(
  content: string,
): number {
  return Buffer.byteLength(
    content,

    "utf8",
  );
}

function enforceInspectionLimit(
  response: ArchiveEntrySuccess,
): void {
  const serialized =
    JSON.stringify(response);

  if (
    measureBytes(serialized) >
    ARCHIVE_ACTION_POLICY
      .maximumInspectionBytes
  ) {
    throw new ArchiveActionError(
      "This scientific asset exceeds the interactive inspection limit. Export the complete archive entry for offline inspection.",
    );
  }
}

function enforceExportLimit(
  content: string,
): void {
  if (
    measureBytes(content) >
    ARCHIVE_ACTION_POLICY
      .maximumExportBytes
  ) {
    throw new ArchiveActionError(
      "The requested portable archive exceeds the server export size limit.",
    );
  }
}

/* ==========================================================
   SAFE EXPORT FILENAMES
========================================================== */

function safeFilenamePart(
  value: string,
): string {
  const normalized =
    value
      .normalize("NFKC")
      .replace(
        /[^a-zA-Z0-9_-]+/g,

        "-",
      )
      .replace(
        /^-+|-+$/g,

        "",
      )
      .slice(0, 80);

  return normalized ||
    "scientific-asset";
}

function fingerprintSuffix(
  fingerprint: string,
): string {
  return safeFilenamePart(
    fingerprint.slice(0, 16),
  );
}

/* ==========================================================
   ACTION 01

   LOAD FOUNDER ARCHIVE WORKSPACE

   Returns metadata only.

   Scientific payloads are retrieved
   separately upon explicit selection.
========================================================== */

export async function loadArchiveWorkspaceAction():
  Promise<ArchiveWorkspaceResponse> {
  await requireServerAuthorization();

  try {
    const collection =
      await loadGenesisFounderArchive();

    const entries =
      collection.entries.map(
        (entry) =>
          summarizeFounderArchiveEntry(
            entry,
          ),
      );

    return {
      ok: true,

      workspace: {
        schemaVersion:
          collection.schemaVersion,

        engineVersion:
          collection.engineVersion,

        fingerprint:
          collection.fingerprint,

        entries,

        statistics:
          collection.statistics,
      },
    };
  } catch (error) {
    return handleFailure(
      "Workspace loading",

      error,
    );
  }
}

/* ==========================================================
   ACTION 02

   LOAD SCIENTIFIC ASSET

   Authoritative archive revision.
   Native scientific payload.
   Server-side integrity inspection.
   Complete lineage metadata.
========================================================== */

export async function loadArchiveEntryAction(
  entryId: string,

  expectedEntryFingerprint: string,

  expectedCollectionFingerprint: string,
): Promise<ArchiveEntryResponse> {
  await requireServerAuthorization();

  try {
    validateIdentifier(
      entryId,

      "archive entry identifier",
    );

    validateFingerprint(
      expectedEntryFingerprint,

      "archive entry fingerprint",
    );

    const collection =
      await resolveArchiveCollection(
        expectedCollectionFingerprint,
      );

    const entry =
      resolveArchiveEntry(
        collection,

        entryId,

        expectedEntryFingerprint,
      );

    const inspection =
      inspectVerifiedEntry(entry);

    const lineage =
      getFounderArchiveHistory(
        collection,

        entry.lineageId,
      );

    const history =
      lineage
        .map(
          (revision) =>
            summarizeFounderArchiveEntry(
              revision,
            ),
        )
        .sort(
          (a, b) =>
            b.revision - a.revision,
        );

    const response:
      ArchiveEntrySuccess = {
        ok: true,

        entry,

        inspection,

        history,
      };

    enforceInspectionLimit(
      response,
    );

    return response;
  } catch (error) {
    return handleFailure(
      "Scientific asset inspection",

      error,
    );
  }
}

/* ==========================================================
   ACTION 03

   EXPORT PORTABLE SCIENTIFIC STATE

   Supported modes:

   entry
   lineage
   collection
   registry

   Export does not modify the archive.

   The Founder retains exclusive control
   over source-controlled preservation.
========================================================== */

export async function exportFounderArchiveAction(
  mode: ArchiveExportMode,

  expectedCollectionFingerprint: string,

  entryId?: string,

  expectedEntryFingerprint?: string,
): Promise<ArchiveExportResponse> {
  await requireServerAuthorization();

  try {
    validateExportMode(mode);

    const collection =
      await resolveArchiveCollection(
        expectedCollectionFingerprint,
      );

    let content: string;

    let filename: string;

    let fingerprint =
      collection.fingerprint;

    let mediaType =
      "application/json";

    switch (mode) {
      /* --------------------------------------------------
         SINGLE SCIENTIFIC ASSET
      -------------------------------------------------- */

      case "entry": {
        if (
          entryId === undefined ||

          expectedEntryFingerprint ===
            undefined
        ) {
          throw new ArchiveActionError(
            "Select a scientific asset before exporting an archive entry.",
          );
        }

        const entry =
          resolveArchiveEntry(
            collection,

            entryId,

            expectedEntryFingerprint,
          );

        inspectVerifiedEntry(entry);

        content =
          serializeFounderArchiveEntry(
            entry,
          );

        fingerprint =
          entry.fingerprint;

        filename =
          `genesis-archive-${safeFilenamePart(
            entry.id,
          )}-r${entry.revision}-${fingerprintSuffix(
            fingerprint,
          )}.json`;

        break;
      }

      /* --------------------------------------------------
         COMPLETE SCIENTIFIC LINEAGE
      -------------------------------------------------- */

      case "lineage": {
        if (
          entryId === undefined ||

          expectedEntryFingerprint ===
            undefined
        ) {
          throw new ArchiveActionError(
            "Select a scientific asset before exporting its lineage.",
          );
        }

        const entry =
          resolveArchiveEntry(
            collection,

            entryId,

            expectedEntryFingerprint,
          );

        const lineage =
          getFounderArchiveHistory(
            collection,

            entry.lineageId,
          );

        if (lineage.length === 0) {
          throw new ArchiveActionError(
            "No preserved scientific lineage was found.",
          );
        }

        verifyArchiveEntries(
          lineage,
        );

        content =
          serializeFounderArchiveLineage(
            collection,

            entry.lineageId,
          );

        filename =
          `genesis-lineage-${safeFilenamePart(
            entry.lineageId,
          )}-${fingerprintSuffix(
            collection.fingerprint,
          )}.json`;

        /*
          The existing GenesisArchive interface
          expects the collection fingerprint for
          lineage exports.
        */

        fingerprint =
          collection.fingerprint;

        break;
      }

      /* --------------------------------------------------
         COMPLETE FOUNDER ARCHIVE
      -------------------------------------------------- */

      case "collection": {
        verifyArchiveEntries(
          collection.entries,
        );

        content =
          serializeFounderArchive(
            collection,
          );

        filename =
          `genesis-founder-archive-${fingerprintSuffix(
            collection.fingerprint,
          )}.json`;

        break;
      }

      /* --------------------------------------------------
         VS CODE REGISTRY SOURCE
      -------------------------------------------------- */

      case "registry": {
        verifyArchiveEntries(
          collection.entries,
        );

        content =
          createFounderArchiveRegistrySource(
            collection,
          );

        filename =
          `genesis-founder-archive-registry-${fingerprintSuffix(
            collection.fingerprint,
          )}.ts`;

        mediaType =
          "text/plain;charset=utf-8";

        break;
      }

      default: {
        throw new ArchiveActionError(
          "Unsupported archive export mode.",
        );
      }
    }

    enforceExportLimit(content);

    return {
      ok: true,

      mode,

      fingerprint,

      filename,

      mediaType,

      content,

      automaticPersistence: false,
    };
  } catch (error) {
    return handleFailure(
      "Portable scientific state export",

      error,
    );
  }
}