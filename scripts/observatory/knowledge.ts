import {

  existsSync,

  mkdirSync,

  readFileSync,

  readdirSync,

  writeFileSync,

} from "node:fs";

import path from "node:path";

import {
  randomUUID,
} from "node:crypto";

import {
  OBSERVATORY_PUBLICATIONS,
} from "../../lib/observatory/publications";

import {

  type KnowledgeSnapshot,

  type PersistentKnowledgeRecord,

} from "../../lib/observatory/persistence/schema";

import {

  createEnvelope,

  createSnapshot,

  verifyEnvelope,

  verifySnapshot,

  knowledgeDigest,

} from "../../lib/observatory/persistence/integrity";

import {

  validateKnowledge,

  validateContinuity,

} from "../../lib/observatory/persistence/validation";


/* ==========================================================
   ARCHENOVA OBSERVATORY

   PERSISTENT KNOWLEDGE MANAGEMENT

   Validate
   Snapshot
   Export
   Import
   Status
========================================================== */

const ROOT =
  process.cwd();

const KNOWLEDGE_ROOT = path.join(
  ROOT,
  "knowledge",
  "observatory",
);

const SNAPSHOT_ROOT = path.join(
  KNOWLEDGE_ROOT,
  "snapshots",
);

const EXPORT_ROOT = path.join(
  KNOWLEDGE_ROOT,
  "exports",
);

const IMPORT_ROOT = path.join(
  KNOWLEDGE_ROOT,
  "imports",
);


/* ==========================================================
   01 — FILE MANAGEMENT
========================================================== */

function ensureDirectory(
  directory: string,
) {

  mkdirSync(directory, {
    recursive: true,
  });

}

function readJson(
  file: string,
): unknown {

  return JSON.parse(
    readFileSync(
      file,
      "utf8",
    ),
  );

}

function writeNewFile(
  file: string,
  content: string,
) {

  ensureDirectory(
    path.dirname(file),
  );

  writeFileSync(
    file,
    content,
    {
      encoding: "utf8",

      flag: "wx",
    },
  );

}

function writeNewJson(
  file: string,
  value: unknown,
) {

  writeNewFile(
    file,
    JSON.stringify(
      value,
      null,
      2,
    ) + "\n",
  );

}

function timestamp(): string {

  return new Date()
    .toISOString()
    .replace(/[:.]/g, "-");

}


/* ==========================================================
   02 — SNAPSHOT FILES
========================================================== */

function snapshotPath(

  root: string,

  record:
    PersistentKnowledgeRecord,

): string {

  return path.join(

    root,

    record.id,

    `v${String(record.version).padStart(6, "0")}.json`,

  );

}

function readSnapshots(
  root = SNAPSHOT_ROOT,
): KnowledgeSnapshot[] {

  if (!existsSync(root)) {

    return [];

  }

  const snapshots:
    KnowledgeSnapshot[] = [];

  for (
    const directory
    of readdirSync(
      root,
      {
        withFileTypes: true,
      },
    )
  ) {

    if (!directory.isDirectory()) {

      continue;

    }

    const directoryPath =
      path.join(
        root,
        directory.name,
      );

    for (
      const entry
      of readdirSync(
        directoryPath,
        {
          withFileTypes: true,
        },
      )
    ) {

      if (
        !entry.isFile() ||
        !entry.name.endsWith(".json")
      ) {

        continue;

      }

      const file =
        path.join(
          directoryPath,
          entry.name,
        );

      const snapshot =
        verifySnapshot(
          readJson(file),
        );

      const expected =
        snapshotPath(
          root,
          snapshot.record,
        );

      if (
        path.resolve(file) !==
        path.resolve(expected)
      ) {

        throw new Error(
          `Snapshot identity/path mismatch: ${file}`,
        );

      }

      snapshots.push(snapshot);

    }

  }

  return snapshots.sort(
    (a, b) => {

      const idOrder =
        a.record.id.localeCompare(
          b.record.id,
        );

      return (
        idOrder ||
        a.record.version -
        b.record.version
      );

    },
  );
}


/* ==========================================================
   03 — VALIDATION REPORT
========================================================== */

function getValidatedRecords(
  input: unknown =
    OBSERVATORY_PUBLICATIONS,
): PersistentKnowledgeRecord[] {

  const result =
    validateKnowledge(input, {

      root: ROOT,

      checkMedia: true,

    });

  for (
    const issue
    of result.issues
  ) {

    console.log(

      `[${issue.severity.toUpperCase()}] ` +

      `${issue.recordId}: ` +

      issue.message,

    );

  }

  if (!result.valid) {

    throw new Error(
      "Knowledge validation failed.",
    );

  }

  return result.records;
}

function assertContinuity(

  records:
    PersistentKnowledgeRecord[],

  snapshots:
    KnowledgeSnapshot[],

  requireCurrentSnapshot = true,

) {

  const errors =
    validateContinuity(

      records,

      snapshots,

      requireCurrentSnapshot,

    );

  if (errors.length) {

    for (const error of errors) {

      console.error(
        `[ERROR] ${error}`,
      );

    }

    throw new Error(
      "Knowledge continuity validation failed.",
    );

  }
}


/* ==========================================================
   04 — VALIDATE COMMAND
========================================================== */

function validateCommand() {

  const records =
    getValidatedRecords();

  const snapshots =
    readSnapshots();

  assertContinuity(

    records,

    snapshots,

    true,

  );

  console.log(
    `[OK] ${records.length} knowledge records validated.`,
  );

  console.log(
    `[OK] ${snapshots.length} historical snapshots verified.`,
  );

  console.log(
    "[OK] Knowledge integrity preserved.",
  );

}


/* ==========================================================
   05 — SNAPSHOT COMMAND
========================================================== */

function snapshotCommand() {

  const records =
    getValidatedRecords();

  const existing =
    readSnapshots();

  assertContinuity(

    records,

    existing,

    false,

  );

  let created = 0;

  for (
    const record
    of records
  ) {

    const file =
      snapshotPath(
        SNAPSHOT_ROOT,
        record,
      );

    if (existsSync(file)) {

      const snapshot =
        verifySnapshot(
          readJson(file),
        );

      if (
        knowledgeDigest(
          snapshot.record,
        ) !==
        knowledgeDigest(record)
      ) {

        throw new Error(
          `Snapshot overwrite rejected: ` +
          `${record.id} v${record.version}`,
        );

      }

      continue;

    }

    const snapshot =
      createSnapshot(record);

    writeNewJson(
      file,
      snapshot,
    );

    created++;

    console.log(
      `[SNAPSHOT] ${record.id} v${record.version}`,
    );

  }

  assertContinuity(

    records,

    readSnapshots(),

    true,

  );

  console.log(
    `[OK] ${created} new snapshots preserved.`,
  );

}


/* ==========================================================
   06 — EXPORT COMMAND
========================================================== */

function exportCommand() {

  const records =
    getValidatedRecords();

  const snapshots =
    readSnapshots();

  assertContinuity(

    records,

    snapshots,

    true,

  );

  const envelope =
    createEnvelope({

      records,

      snapshots,

    });

  const file = path.join(

    EXPORT_ROOT,

    `archenova-knowledge-${timestamp()}.json`,

  );

  writeNewJson(
    file,
    envelope,
  );

  console.log(
    `[EXPORT] ${file}`,
  );

  console.log(
    `[RECORDS] ${records.length}`,
  );

  console.log(
    `[SNAPSHOTS] ${snapshots.length}`,
  );

  console.log(
    `[SHA-256] ${envelope.integrity.digest}`,
  );

}


/* ==========================================================
   07 — IMPORT COMMAND

   Non-destructive restoration.

   Never overwrite the active registry.
   Never overwrite historical snapshots.
========================================================== */

function importCommand(
  inputFile?: string,
) {

  if (!inputFile) {

    throw new Error(
      "Usage: knowledge:import -- <file.json>",
    );

  }

  const source =
    path.resolve(
      ROOT,
      inputFile,
    );

  const envelope =
    verifyEnvelope(
      readJson(source),
    );

  const records =
    getValidatedRecords(
      envelope.payload.records,
    );

  const snapshots =
    envelope.payload.snapshots;

  assertContinuity(

    records,

    snapshots,

    true,

  );

  const destination = path.join(

    IMPORT_ROOT,

    `restored-${timestamp()}-${randomUUID().slice(0, 8)}`,

  );

  ensureDirectory(
    destination,
  );


  /* RESTORE TYPESCRIPT REGISTRY */

  const registrySource = [

    'import type { KnowledgePublicationRecord } from "./types";',

    "",

    "/*",

    " * ARCHENOVA OBSERVATORY",

    " * Restored portable knowledge registry.",

    " * Review before replacing the active registry.",

    " */",

    "",

    "export const OBSERVATORY_PUBLICATIONS:",

    "  readonly KnowledgePublicationRecord[] =",

    JSON.stringify(
      records,
      null,
      2,
    ) + ";",

    "",

  ].join("\n");

  writeNewFile(

    path.join(
      destination,
      "publications.ts",
    ),

    registrySource,

  );


  /* RESTORE HISTORICAL SNAPSHOTS */

  for (
    const snapshot
    of snapshots
  ) {

    const file =
      snapshotPath(

        path.join(
          destination,
          "snapshots",
        ),

        snapshot.record,

      );

    writeNewJson(
      file,
      snapshot,
    );

  }


  /* PRESERVE ORIGINAL ENVELOPE */

  writeNewJson(

    path.join(
      destination,
      "knowledge-envelope.json",
    ),

    envelope,

  );

  console.log(
    `[IMPORT] ${destination}`,
  );

  console.log(
    `[OK] ${records.length} records restored.`,
  );

  console.log(
    `[OK] ${snapshots.length} snapshots restored.`,
  );

  console.log(
    "[NOTICE] Active publications.ts was not modified.",
  );

  console.log(
    "[NOTICE] Review restored files before activation.",
  );

}


/* ==========================================================
   08 — STATUS COMMAND
========================================================== */

function statusCommand() {

  const records =
    getValidatedRecords();

  const snapshots =
    readSnapshots();

  console.log(
    "\nARCHENOVA OBSERVATORY",
  );

  console.log(
    "PERSISTENT KNOWLEDGE STATUS\n",
  );

  console.table(
    records.map(
      (record) => ({

        id: record.id,

        version: record.version,

        status: record.status,

        domain: record.primaryDomain,

        snapshots:
          snapshots.filter(
            (snapshot) =>
              snapshot.record.id ===
              record.id,
          ).length,

      }),
    ),
  );

  console.log(
    `Total records: ${records.length}`,
  );

  console.log(
    `Published: ${
      records.filter(
        (record) =>
          record.status === "published",
      ).length
    }`,
  );

  console.log(
    `Historical snapshots: ${snapshots.length}`,
  );

  assertContinuity(

    records,

    snapshots,

    true,

  );

  console.log(
    "[OK] Knowledge continuity verified.",
  );

}


/* ==========================================================
   09 — COMMAND ROUTER
========================================================== */

function main() {

  const command =
    process.argv[2];

  const argument =
    process.argv[3];

  switch (command) {

    case "validate":

      validateCommand();

      break;

    case "snapshot":

      snapshotCommand();

      break;

    case "export":

      exportCommand();

      break;

    case "import":

      importCommand(argument);

      break;

    case "status":

      statusCommand();

      break;

    default:

      throw new Error(

        "Available commands: " +

        "validate, snapshot, export, import, status",

      );

  }

}

try {

  main();

} catch (error) {

  console.error(

    "\n[ARCHENOVA KNOWLEDGE ERROR]",

    error instanceof Error
      ? error.message
      : String(error),

  );

  process.exitCode = 1;

}