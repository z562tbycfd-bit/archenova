/* ==========================================================
   ARCHENOVA OBSERVATORY

   KNOWLEDGE RECORD REGISTRY
   Stage 02 — Knowledge Publishing
========================================================== */

import type {
  KnowledgePublicationRecord,
  ObservatoryDomain,
} from "./types";

import {
  OBSERVATORY_PUBLICATIONS,
} from "./publications";


/* ==========================================================
   01 — PUBLICATION REGISTRY
========================================================== */

const KNOWLEDGE_RECORDS =
  OBSERVATORY_PUBLICATIONS;


/* ==========================================================
   02 — PUBLICATION ACCESS
========================================================== */

export function getPublishedRecords():
  KnowledgePublicationRecord[] {

  return KNOWLEDGE_RECORDS
    .filter((record) => {
      if (record.status !== "published") {
        return false;
      }

      if (!record.publishedAt) {
        return false;
      }

      return Number.isFinite(
        Date.parse(record.publishedAt),
      );
    })
    .slice()
    .sort((a, b) => {
      const dateA = Date.parse(
        a.publishedAt ?? a.createdAt,
      );

      const dateB = Date.parse(
        b.publishedAt ?? b.createdAt,
      );

      return dateB - dateA;
    });
}


/* ==========================================================
   03 — RECORD RESOLUTION
========================================================== */

export function getPublishedRecordBySlug(
  slug: string,
): KnowledgePublicationRecord | undefined {

  return getPublishedRecords().find(
    (record) => record.slug === slug,
  );
}


/* ==========================================================
   04 — DOMAIN ACCESS
========================================================== */

export function getPublishedRecordsByDomain(
  domain: ObservatoryDomain,
): KnowledgePublicationRecord[] {

  return getPublishedRecords().filter(
    (record) =>
      record.primaryDomain === domain ||
      record.relatedDomains.includes(domain),
  );
}


/* ==========================================================
   05 — KNOWLEDGE SEARCH

   Search:
   - Titles
   - Abstracts
   - Structured knowledge
   - Full publication text
   - Sources
   - Scientific keywords
========================================================== */

export function searchKnowledgeRecords<
  T extends KnowledgePublicationRecord,
>(
  records: readonly T[],
  query: string,
): T[] {

  const normalizedQuery = query
    .trim()
    .toLowerCase();

  if (!normalizedQuery) {
    return [...records];
  }

  const terms = normalizedQuery
    .split(/\s+/)
    .filter(Boolean);

  return records.filter((record) => {
    const searchable = [
      record.title,
      record.summary,
      record.author,
      record.kind,
      record.primaryDomain,

      ...record.relatedDomains,
      ...record.tags,

      ...Object.values(record.content),

      record.publication?.abstract ?? "",
      record.publication?.markdown ?? "",

      ...(record.publication?.keywords ?? []),

      record.publicationMetadata?.subtitle ?? "",

      ...record.sources.flatMap((source) => [
        source.title,
        source.publisher ?? "",
        source.doi ?? "",
        source.note ?? "",
        ...(source.authors ?? []),
      ]),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return terms.every(
      (term) => searchable.includes(term),
    );
  });
}


/* ==========================================================
   06 — PUBLICATION URL
========================================================== */

export function getPublicationPath(
  slug: string,
): string {

  return `/observatory/${encodeURIComponent(slug)}/`;
}


/* ==========================================================
   07 — PUBLICATION STATISTICS
========================================================== */

export function getPublicationStatistics() {
  const records = getPublishedRecords();

  return {
    total: records.length,

    observations: records.filter(
      (record) =>
        record.kind === "observation",
    ).length,

    analyses: records.filter(
      (record) =>
        record.kind === "analysis",
    ).length,

    research: records.filter(
      (record) =>
        record.kind === "research",
    ).length,

    architectures: records.filter(
      (record) =>
        record.kind === "architecture",
    ).length,
  };
}