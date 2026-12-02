import { z } from "zod";


/* ==========================================================
   ARCHENOVA OBSERVATORY

   STAGE 04 — PERSISTENT KNOWLEDGE

   RUNTIME KNOWLEDGE SCHEMA
========================================================== */

export const KNOWLEDGE_FORMAT =
  "archenova.observatory.knowledge";

export const KNOWLEDGE_FORMAT_VERSION =
  1 as const;


/* ==========================================================
   01 — FUNDAMENTAL VALIDATORS
========================================================== */

const nonEmpty = z
  .string()
  .trim()
  .min(1);

const dateTime = z
  .string()
  .datetime({
    offset: true,
  });

const identifier = z
  .string()
  .regex(
    /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/,
    "Invalid identifier.",
  );

const slug = z
  .string()
  .max(180)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Invalid publication slug.",
  )
  .refine(
    (value) => value !== "studio",
    "Reserved publication slug.",
  );

const version = z
  .number()
  .int()
  .positive();

const sha256 = z
  .string()
  .regex(/^[a-f0-9]{64}$/);


/* ==========================================================
   02 — SAFE EXTERNAL URL
========================================================== */

const externalUrl = z
  .string()
  .url()
  .refine((value) => {
    try {
      const url = new URL(value);

      return (
        (
          url.protocol === "https:" ||
          url.protocol === "http:"
        ) &&
        !url.username &&
        !url.password
      );

    } catch {
      return false;
    }
  }, "Only valid HTTP or HTTPS URLs are allowed.");


/* ==========================================================
   03 — OBSERVATORY DOMAINS
========================================================== */

export const DomainSchema = z.enum([
  "spacetime",
  "intelligence",
  "energy",
  "life",
  "civilization",
]);


/* ==========================================================
   04 — KNOWLEDGE CLASSIFICATION
========================================================== */

const KnowledgeKindSchema = z.enum([
  "observation",
  "analysis",
  "hypothesis",
  "research",
  "architecture",
  "reflection",
]);

const PublicationStatusSchema = z.enum([
  "draft",
  "published",
  "archived",
]);

const EvidenceStatusSchema = z.enum([
  "unverified",
  "source-supported",
  "independently-reproduced",
  "contested",
  "corrected",
]);


/* ==========================================================
   05 — SOURCE SCHEMA
========================================================== */

export const KnowledgeSourceSchema = z
  .object({

    id: identifier,

    kind: z.enum([
      "research-paper",
      "preprint",
      "official-statement",
      "social-post",
      "technical-document",
      "dataset",
      "book",
      "other",
    ]),

    title: nonEmpty,

    url: externalUrl,

    publisher: z.string().optional(),

    authors: z.array(nonEmpty).optional(),

    publishedAt: dateTime.optional(),

    accessedAt: dateTime.optional(),

    doi: z
      .string()
      .regex(
        /^10\.\d{4,9}\/\S+$/,
        "Invalid DOI format.",
      )
      .optional(),

    note: z.string().optional(),

  })
  .strict();


/* ==========================================================
   06 — STRUCTURED KNOWLEDGE
========================================================== */

export const KnowledgeContentSchema = z
  .object({

    observation: z.string().optional(),

    essentialPrinciple: z.string().optional(),

    analysis: z.string().optional(),

    originalArchitecture: z.string().optional(),

    evidence: z.string().optional(),

    limitations: z.string().optional(),

    implications: z.string().optional(),

    conclusion: z.string().optional(),

  })
  .strict();


/* ==========================================================
   07 — SCIENTIFIC MEDIA
========================================================== */

export const KnowledgeMediaSchema = z
  .object({

    id: identifier,

    kind: z.enum([
      "image",
      "diagram",
      "figure",
    ]),

    src: z
      .string()
      .regex(
        /^\/images\/observatory\/[A-Za-z0-9_/-]+(?:\.[A-Za-z0-9_-]+)*\.(?:png|jpe?g|webp|avif|gif|svg)$/i,
        "Invalid Observatory media path.",
      ),

    alt: nonEmpty,

    caption: z.string().optional(),

    credit: z.string().optional(),

    sourceUrl: externalUrl.optional(),

    license: z.string().optional(),

  })
  .strict();


/* ==========================================================
   08 — KNOWLEDGE RELATIONS
========================================================== */

const KnowledgeRelationSchema = z
  .object({

    recordId: identifier,

    relation: z.enum([
      "supports",
      "extends",
      "challenges",
      "corrects",
      "derived-from",
      "related-to",
    ]),

    note: z.string().optional(),

  })
  .strict();


/* ==========================================================
   09 — REVISION HISTORY
========================================================== */

const KnowledgeRevisionSchema = z
  .object({

    version,

    revisedAt: dateTime,

    description: nonEmpty,

    previousVersionId:
      identifier.optional(),

  })
  .strict();


/* ==========================================================
   10 — PUBLICATION DOCUMENT
========================================================== */

const PublicationDocumentSchema = z
  .object({

    language: z.enum([
      "en",
      "ja",
      "multilingual",
    ]),

    abstract: z.string().optional(),

    markdown: nonEmpty,

    acknowledgements:
      z.string().optional(),

    disclosure:
      z.string().optional(),

    keywords:
      z.array(nonEmpty).optional(),

  })
  .strict();


/* ==========================================================
   11 — PUBLICATION METADATA
========================================================== */

const PublicationMetadataSchema = z
  .object({

    subtitle:
      z.string().optional(),

    coverImage:
      KnowledgeMediaSchema.optional(),

    citationTitle:
      z.string().optional(),

    license:
      z.string().optional(),

    copyrightHolder:
      z.string().optional(),

  })
  .strict();


/* ==========================================================
   12 — CANONICAL KNOWLEDGE RECORD
========================================================== */

export const KnowledgeRecordSchema = z
  .object({

    schemaVersion: z.literal(1),

    id: identifier,

    slug,

    title: nonEmpty,

    summary: nonEmpty,

    author: nonEmpty,

    kind: KnowledgeKindSchema,

    primaryDomain: DomainSchema,

    relatedDomains:
      z.array(DomainSchema),

    tags:
      z.array(nonEmpty),

    status:
      PublicationStatusSchema,

    evidenceStatus:
      EvidenceStatusSchema,

    createdAt: dateTime,

    updatedAt: dateTime,

    publishedAt:
      dateTime.optional(),

    version,

    content:
      KnowledgeContentSchema,

    publication:
      PublicationDocumentSchema.optional(),

    publicationMetadata:
      PublicationMetadataSchema.optional(),

    sources:
      z.array(KnowledgeSourceSchema),

    media:
      z.array(KnowledgeMediaSchema),

    relations:
      z.array(KnowledgeRelationSchema),

    revisions:
      z.array(KnowledgeRevisionSchema),

  })
  .strict();


/* ==========================================================
   13 — HISTORICAL SNAPSHOT
========================================================== */

export const KnowledgeSnapshotSchema = z
  .object({

    formatVersion: z.literal(1),

    capturedAt: dateTime,

    record: KnowledgeRecordSchema,

    integrity: z
      .object({

        algorithm: z.literal("SHA-256"),

        digest: sha256,

      })
      .strict(),

  })
  .strict();


/* ==========================================================
   14 — PORTABLE KNOWLEDGE PAYLOAD
========================================================== */

export const KnowledgePayloadSchema = z
  .object({

    records:
      z.array(KnowledgeRecordSchema),

    snapshots:
      z.array(KnowledgeSnapshotSchema),

  })
  .strict();


/* ==========================================================
   15 — PORTABLE KNOWLEDGE ENVELOPE
========================================================== */

export const KnowledgeEnvelopeSchema = z
  .object({

    format:
      z.literal(KNOWLEDGE_FORMAT),

    formatVersion:
      z.literal(KNOWLEDGE_FORMAT_VERSION),

    exportedAt: dateTime,

    payload:
      KnowledgePayloadSchema,

    integrity: z
      .object({

        algorithm: z.literal("SHA-256"),

        digest: sha256,

      })
      .strict(),

  })
  .strict();


/* ==========================================================
   16 — DERIVED TYPES
========================================================== */

export type PersistentKnowledgeRecord =
  z.infer<typeof KnowledgeRecordSchema>;

export type KnowledgeSnapshot =
  z.infer<typeof KnowledgeSnapshotSchema>;

export type KnowledgePayload =
  z.infer<typeof KnowledgePayloadSchema>;

export type KnowledgeEnvelope =
  z.infer<typeof KnowledgeEnvelopeSchema>;