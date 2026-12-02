import {
  existsSync,
  statSync,
  realpathSync,
} from "node:fs";

import path from "node:path";

import {
  KnowledgeRecordSchema,

  type PersistentKnowledgeRecord,
  type KnowledgeSnapshot,
} from "./schema";

import {
  knowledgeDigest,
  verifySnapshot,
} from "./integrity";


/* ==========================================================
   ARCHENOVA OBSERVATORY

   KNOWLEDGE VALIDATION ENGINE
========================================================== */

export interface ValidationIssue {

  severity:
    | "error"
    | "warning";

  recordId: string;

  message: string;

}

export interface ValidationResult {

  valid: boolean;

  records:
    PersistentKnowledgeRecord[];

  issues:
    ValidationIssue[];

}


/* ==========================================================
   01 — DUPLICATE DETECTION
========================================================== */

function duplicates(
  values: readonly string[],
): string[] {

  const seen =
    new Set<string>();

  const repeated =
    new Set<string>();

  for (const value of values) {

    if (seen.has(value)) {
      repeated.add(value);
    }

    seen.add(value);
  }

  return [...repeated];
}


/* ==========================================================
   02 — MEDIA EXISTENCE
========================================================== */

function mediaExists(
  src: string,
  root: string,
): boolean {

  try {

    const mediaRoot = path.resolve(
      root,
      "public/images/observatory",
    );

    const target = path.resolve(
      root,
      "public",
      src.replace(/^\/+/, ""),
    );

    if (
      !target.startsWith(
        mediaRoot + path.sep,
      )
    ) {
      return false;
    }

    if (
      !existsSync(target) ||
      !statSync(target).isFile()
    ) {
      return false;
    }

    const realRoot =
      realpathSync(mediaRoot);

    const realTarget =
      realpathSync(target);

    return realTarget.startsWith(
      realRoot + path.sep,
    );

  } catch {

    return false;

  }
}


/* ==========================================================
   03 — VALIDATE KNOWLEDGE REGISTRY
========================================================== */

export function validateKnowledge(
  input: unknown,
  options: {
    root?: string;
    checkMedia?: boolean;
  } = {},
): ValidationResult {

  const issues:
    ValidationIssue[] = [];

  const records:
    PersistentKnowledgeRecord[] = [];

  const root =
    options.root ?? process.cwd();

  const checkMedia =
    options.checkMedia ?? true;

  const report = (
    severity: ValidationIssue["severity"],
    recordId: string,
    message: string,
  ) => {

    issues.push({
      severity,
      recordId,
      message,
    });

  };

  if (!Array.isArray(input)) {

    report(
      "error",
      "REGISTRY",
      "Knowledge registry must be an array.",
    );

    return {
      valid: false,
      records,
      issues,
    };
  }


  /* --------------------------------------------------------
     STRUCTURAL VALIDATION
  -------------------------------------------------------- */

  input.forEach((item, index) => {

    const result =
      KnowledgeRecordSchema.safeParse(item);

    if (!result.success) {

      for (
        const issue
        of result.error.issues
      ) {

        report(
          "error",
          `RECORD-${index + 1}`,
          `${issue.path.join(".")}: ` +
          issue.message,
        );

      }

      return;
    }

    records.push(result.data);

  });


  /* --------------------------------------------------------
     GLOBAL IDENTITY VALIDATION
  -------------------------------------------------------- */

  for (
    const id
    of duplicates(
      records.map(
        (record) => record.id,
      ),
    )
  ) {

    report(
      "error",
      id,
      "Duplicate knowledge record ID.",
    );

  }

  for (
    const slug
    of duplicates(
      records.map(
        (record) => record.slug,
      ),
    )
  ) {

    report(
      "error",
      slug,
      "Duplicate publication slug.",
    );

  }

  const recordIds =
    new Set(
      records.map(
        (record) => record.id,
      ),
    );


  /* --------------------------------------------------------
     INDIVIDUAL RECORD VALIDATION
  -------------------------------------------------------- */

  for (const record of records) {

    const id = record.id;

    const error = (
      message: string,
    ) => report(
      "error",
      id,
      message,
    );

    const warning = (
      message: string,
    ) => report(
      "warning",
      id,
      message,
    );


    /* PUBLIC REGISTRY BOUNDARY */

    if (record.status === "draft") {

      error(
        "Drafts must not be stored " +
        "in the public publication registry.",
      );

    }


    /* CHRONOLOGICAL INTEGRITY */

    const created =
      Date.parse(record.createdAt);

    const updated =
      Date.parse(record.updatedAt);

    if (updated < created) {

      error(
        "updatedAt precedes createdAt.",
      );

    }

    if (record.publishedAt) {

      const published =
        Date.parse(record.publishedAt);

      if (
        published < created ||
        published > updated
      ) {

        error(
          "publishedAt is outside the " +
          "record creation/update interval.",
        );

      }

      if (published > Date.now()) {

        error(
          "publishedAt is in the future.",
        );

      }
    }


    /* PUBLICATION REQUIREMENTS */

    if (record.status === "published") {

      if (!record.publishedAt) {

        error(
          "Published record requires publishedAt.",
        );

      }

      const hasStructuredContent =
        Object.values(record.content)
          .some(
            (value) =>
              Boolean(value?.trim()),
          );

      const hasPublication =
        Boolean(
          record.publication?.markdown.trim(),
        );

      if (
        !hasStructuredContent &&
        !hasPublication
      ) {

        error(
          "Published record has no content.",
        );

      }

    }


    /* DOMAIN CONSISTENCY */

    if (
      record.relatedDomains.includes(
        record.primaryDomain,
      )
    ) {

      error(
        "Primary domain is duplicated " +
        "in relatedDomains.",
      );

    }

    if (
      duplicates(
        record.relatedDomains,
      ).length
    ) {

      error(
        "Duplicate related domains.",
      );

    }


    /* SOURCE INTEGRITY */

    if (
      duplicates(
        record.sources.map(
          (source) => source.id,
        ),
      ).length
    ) {

      error(
        "Duplicate source identifiers.",
      );

    }

    if (
      (
        record.evidenceStatus ===
          "source-supported" ||

        record.evidenceStatus ===
          "independently-reproduced"
      ) &&
      record.sources.length === 0
    ) {

      error(
        "Evidence status requires " +
        "at least one source.",
      );

    }

    for (
      const source
      of record.sources
    ) {

      if (
        source.publishedAt &&
        source.accessedAt &&
        Date.parse(source.accessedAt) <
        Date.parse(source.publishedAt)
      ) {

        error(
          `Source access precedes publication: ` +
          source.id,
        );

      }

    }


    /* SCIENTIFIC EVIDENCE BOUNDARY */

    if (
      record.kind === "research" &&
      !record.content.limitations?.trim()
    ) {

      warning(
        "Research record should provide " +
        "explicit limitations.",
      );

    }

    if (
      record.kind === "research" &&
      !record.publication?.disclosure?.trim()
    ) {

      warning(
        "Research publication should " +
        "provide a disclosure statement.",
      );

    }


    /* MEDIA VALIDATION */

    const cover =
      record.publicationMetadata?.coverImage;

    const allMedia = [

      ...(cover ? [cover] : []),

      ...record.media,

    ];

    if (
      duplicates(
        allMedia.map(
          (media) => media.id,
        ),
      ).length
    ) {

      error(
        "Duplicate media identifiers.",
      );

    }

    for (
      const media
      of allMedia
    ) {

      if (
        checkMedia &&
        !mediaExists(
          media.src,
          root,
        )
      ) {

        error(
          `Media file not found: ${media.src}`,
        );

      }

      if (
        media.sourceUrl &&
        !media.credit?.trim()
      ) {

        warning(
          `External media lacks credit: ` +
          media.id,
        );

      }

      if (
        media.sourceUrl &&
        !media.license?.trim()
      ) {

        warning(
          `External media usage rights ` +
          `require confirmation: ${media.id}`,
        );

      }

    }


    /* KNOWLEDGE RELATIONS */

    for (
      const relation
      of record.relations
    ) {

      if (
        relation.recordId === id
      ) {

        error(
          "Self-referential knowledge relation.",
        );

      }

      if (
        !recordIds.has(
          relation.recordId,
        )
      ) {

        error(
          `Unresolved knowledge relation: ` +
          relation.recordId,
        );

      }

    }


    /* REVISION HISTORY */

    const revisions =
      record.revisions;

    if (
      revisions.length !== record.version
    ) {

      error(
        "Revision history must contain " +
        "one entry per version.",
      );

    }

    revisions.forEach(
      (revision, index) => {

        const expectedVersion =
          index + 1;

        if (
          revision.version !==
          expectedVersion
        ) {

          error(
            `Expected revision version ` +
            `${expectedVersion}.`,
          );

        }

        const revised =
          Date.parse(
            revision.revisedAt,
          );

        if (
          revised < created ||
          revised > updated
        ) {

          error(
            `Revision ${revision.version} ` +
            `is outside the record timeline.`,
          );

        }

        if (index > 0) {

          const previous =
            Date.parse(
              revisions[index - 1].revisedAt,
            );

          if (revised < previous) {

            error(
              "Revision chronology is invalid.",
            );

          }

        }

      },
    );

  }

  return {

    valid:
      !issues.some(
        (issue) =>
          issue.severity === "error",
      ),

    records,

    issues,

  };
}


/* ==========================================================
   04 — HISTORICAL CONTINUITY VALIDATION
========================================================== */

export function validateContinuity(

  records:
    readonly PersistentKnowledgeRecord[],

  snapshots:
    readonly KnowledgeSnapshot[],

  requireCurrentSnapshot = true,

): string[] {

  const errors: string[] = [];

  const histories = new Map<
    string,
    Map<number, KnowledgeSnapshot>
  >();

  const currentRecords = new Map(
    records.map(
      (record) => [
        record.id,
        record,
      ],
    ),
  );


  /* VERIFY ALL SNAPSHOTS */

  for (const input of snapshots) {

    let snapshot: KnowledgeSnapshot;

    try {

      snapshot =
        verifySnapshot(input);

    } catch (error) {

      errors.push(
        String(error),
      );

      continue;
    }

    const record =
      snapshot.record;

    let history =
      histories.get(record.id);

    if (!history) {

      history =
        new Map();

      histories.set(
        record.id,
        history,
      );

    }

    if (
      history.has(record.version)
    ) {

      errors.push(
        `Duplicate snapshot: ` +
        `${record.id} v${record.version}`,
      );

      continue;
    }

    history.set(
      record.version,
      snapshot,
    );

  }


  /* PREVENT ACCIDENTAL RECORD REMOVAL */

  for (const id of histories.keys()) {

    if (!currentRecords.has(id)) {

      errors.push(
        `Historical record missing from registry: ` +
        `${id}. Archive it instead of deleting it.`,
      );

    }

  }


  /* CHECK VERSION CONTINUITY */

  for (const record of records) {

    const history =
      histories.get(record.id) ??
      new Map<number, KnowledgeSnapshot>();

    for (
      let version = 1;
      version < record.version;
      version++
    ) {

      if (!history.has(version)) {

        errors.push(
          `Missing historical snapshot: ` +
          `${record.id} v${version}`,
        );

      }

    }

    for (
      const [version, snapshot]
      of history
    ) {

      if (version > record.version) {

        errors.push(
          `Version rollback detected: ` +
          record.id,
        );

      }

      if (
        snapshot.record.slug !==
        record.slug
      ) {

        errors.push(
          `Permanent slug changed: ` +
          record.id,
        );

      }

      if (
        snapshot.record.createdAt !==
        record.createdAt
      ) {

        errors.push(
          `Creation identity changed: ` +
          record.id,
        );

      }

      if (
        version < record.version &&
        Date.parse(record.updatedAt) <
        Date.parse(
          snapshot.record.updatedAt,
        )
      ) {

        errors.push(
          `Update chronology changed: ` +
          record.id,
        );

      }

      const historicalRevisions =
        snapshot.record.revisions;

      const currentPrefix =
        record.revisions.slice(
          0,
          historicalRevisions.length,
        );

      if (
        knowledgeDigest(
          historicalRevisions,
        ) !==
        knowledgeDigest(
          currentPrefix,
        )
      ) {

        errors.push(
          `Historical revision log changed: ` +
          `${record.id} v${version}`,
        );

      }

    }


    /* CHECK CURRENT VERSION */

    const currentSnapshot =
      history.get(record.version);

    if (!currentSnapshot) {

      if (requireCurrentSnapshot) {

        errors.push(
          `Current snapshot missing: ` +
          `${record.id} v${record.version}`,
        );

      }

      continue;
    }

    if (
      knowledgeDigest(
        currentSnapshot.record,
      ) !==
      knowledgeDigest(record)
    ) {

      errors.push(
        `Knowledge changed without ` +
        `a version increment: ` +
        `${record.id} v${record.version}`,
      );

    }

  }

  return errors;
}