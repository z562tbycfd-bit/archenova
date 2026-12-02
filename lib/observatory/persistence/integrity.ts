import {
  createHash,
  timingSafeEqual,
} from "node:crypto";

import {
  KNOWLEDGE_FORMAT,
  KNOWLEDGE_FORMAT_VERSION,
  KnowledgeEnvelopeSchema,
  KnowledgeSnapshotSchema,

  type KnowledgeEnvelope,
  type KnowledgePayload,
  type KnowledgeSnapshot,
  type PersistentKnowledgeRecord,
} from "./schema";


/* ==========================================================
   ARCHENOVA OBSERVATORY

   KNOWLEDGE INTEGRITY ENGINE

   Deterministic serialization
   SHA-256
   Historical preservation
========================================================== */


/* ==========================================================
   01 — DETERMINISTIC JSON
========================================================== */

function normalize(value: unknown): unknown {

  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (typeof value === "number") {

    if (!Number.isFinite(value)) {
      throw new Error(
        "Non-finite numbers are not supported.",
      );
    }

    return value;
  }

  if (Array.isArray(value)) {
    return value.map(normalize);
  }

  if (typeof value === "object") {

    const source =
      value as Record<string, unknown>;

    const entries = Object.keys(source)
      .sort()
      .filter(
        (key) => source[key] !== undefined,
      )
      .map(
        (key) => [
          key,
          normalize(source[key]),
        ],
      );

    return Object.fromEntries(entries);
  }

  throw new Error(
    "Unsupported knowledge value.",
  );
}

export function canonicalJson(
  value: unknown,
): string {

  return JSON.stringify(
    normalize(value),
  );
}


/* ==========================================================
   02 — SHA-256
========================================================== */

export function knowledgeDigest(
  value: unknown,
): string {

  return createHash("sha256")
    .update(
      canonicalJson(value),
      "utf8",
    )
    .digest("hex");
}

function equalDigest(
  a: string,
  b: string,
): boolean {

  if (
    !/^[a-f0-9]{64}$/.test(a) ||
    !/^[a-f0-9]{64}$/.test(b)
  ) {
    return false;
  }

  return timingSafeEqual(
    Buffer.from(a, "hex"),
    Buffer.from(b, "hex"),
  );
}


/* ==========================================================
   03 — CREATE HISTORICAL SNAPSHOT
========================================================== */

export function createSnapshot(
  record: PersistentKnowledgeRecord,
): KnowledgeSnapshot {

  const body = {

    formatVersion: 1 as const,

    capturedAt:
      new Date().toISOString(),

    record,

  };

  return {

    ...body,

    integrity: {

      algorithm: "SHA-256",

      digest:
        knowledgeDigest(body),

    },

  };
}


/* ==========================================================
   04 — VERIFY HISTORICAL SNAPSHOT
========================================================== */

export function verifySnapshot(
  input: unknown,
): KnowledgeSnapshot {

  const snapshot =
    KnowledgeSnapshotSchema.parse(input);

  const {
    integrity,
    ...body
  } = snapshot;

  const expected =
    knowledgeDigest(body);

  if (
    !equalDigest(
      expected,
      integrity.digest,
    )
  ) {
    throw new Error(
      `Snapshot integrity failure: ` +
      `${snapshot.record.id} ` +
      `v${snapshot.record.version}`,
    );
  }

  return snapshot;
}


/* ==========================================================
   05 — CREATE PORTABLE KNOWLEDGE
========================================================== */

export function createEnvelope(
  payload: KnowledgePayload,
): KnowledgeEnvelope {

  const body: Omit<KnowledgeEnvelope, "integrity"> = {

    format:
      KNOWLEDGE_FORMAT,

    formatVersion:
      KNOWLEDGE_FORMAT_VERSION,

    exportedAt:
      new Date().toISOString(),

    payload,

  };

  return {

    ...body,

    integrity: {

      algorithm: "SHA-256",

      digest:
        knowledgeDigest(body),

    },

  };
}


/* ==========================================================
   06 — VERIFY PORTABLE KNOWLEDGE
========================================================== */

export function verifyEnvelope(
  input: unknown,
): KnowledgeEnvelope {

  const envelope =
    KnowledgeEnvelopeSchema.parse(input);

  const {
    integrity,
    ...body
  } = envelope;

  const expected =
    knowledgeDigest(body);

  if (
    !equalDigest(
      expected,
      integrity.digest,
    )
  ) {
    throw new Error(
      "Knowledge envelope integrity failure.",
    );
  }

  for (
    const snapshot
    of envelope.payload.snapshots
  ) {
    verifySnapshot(snapshot);
  }

  return envelope;
}