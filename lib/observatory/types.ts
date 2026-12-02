/* ==========================================================
   ARCHENOVA OBSERVATORY

   KNOWLEDGE ARCHITECTURE
   Version 1.0

   Independent, portable and correctable
   civilizational knowledge.
========================================================== */

export const OBSERVATORY_SCHEMA_VERSION = 1 as const;


/* ==========================================================
   01 — KNOWLEDGE DOMAINS
========================================================== */

export const OBSERVATORY_DOMAINS = [
  {
    id: "spacetime",
    label: "Spacetime",
    name: "Spacetime Systems",
  },
  {
    id: "intelligence",
    label: "Intelligence",
    name: "Cybernetic Intelligence Infrastructure",
  },
  {
    id: "energy",
    label: "Energy",
    name: "Energy Dynamics",
  },
  {
    id: "life",
    label: "Life",
    name: "BioSystems",
  },
  {
    id: "civilization",
    label: "Civilization",
    name: "Civilization Intelligence",
  },
] as const;

export type ObservatoryDomain =
  (typeof OBSERVATORY_DOMAINS)[number]["id"];


/* ==========================================================
   02 — KNOWLEDGE CLASSIFICATION
========================================================== */

export type KnowledgeKind =
  | "observation"
  | "analysis"
  | "hypothesis"
  | "research"
  | "architecture"
  | "reflection";

export type PublicationStatus =
  | "draft"
  | "published"
  | "archived";

export type EvidenceStatus =
  | "unverified"
  | "source-supported"
  | "independently-reproduced"
  | "contested"
  | "corrected";

export type SourceKind =
  | "research-paper"
  | "preprint"
  | "official-statement"
  | "social-post"
  | "technical-document"
  | "dataset"
  | "book"
  | "other";


/* ==========================================================
   03 — SOURCE ATTRIBUTION

   External sources remain distinct from
   ArcheNova's original intellectual contribution.
========================================================== */

export interface KnowledgeSource {
  id: string;

  kind: SourceKind;

  title: string;

  url: string;

  publisher?: string;

  authors?: string[];

  publishedAt?: string;

  accessedAt?: string;

  doi?: string;

  note?: string;
}


/* ==========================================================
   04 — CONTENT STRUCTURE

   Flexible knowledge records.

   Short observations and extensive research
   can coexist without mandatory templates.
========================================================== */

export interface KnowledgeContent {
  observation?: string;

  essentialPrinciple?: string;

  analysis?: string;

  originalArchitecture?: string;

  evidence?: string;

  limitations?: string;

  implications?: string;

  conclusion?: string;
}


/* ==========================================================
   05 — MEDIA ATTRIBUTION
========================================================== */

export interface KnowledgeMedia {
  id: string;

  kind: "image" | "diagram" | "figure";

  src: string;

  alt: string;

  caption?: string;

  credit?: string;

  sourceUrl?: string;

  license?: string;
}


/* ==========================================================
   06 — KNOWLEDGE RELATIONS
========================================================== */

export interface KnowledgeRelation {
  recordId: string;

  relation:
    | "supports"
    | "extends"
    | "challenges"
    | "corrects"
    | "derived-from"
    | "related-to";

  note?: string;
}


/* ==========================================================
   07 — REVISION HISTORY
========================================================== */

export interface KnowledgeRevision {
  version: number;

  revisedAt: string;

  description: string;

  previousVersionId?: string;
}


/* ==========================================================
   08 — CORE KNOWLEDGE RECORD
========================================================== */

export interface KnowledgeRecord {
  schemaVersion: typeof OBSERVATORY_SCHEMA_VERSION;

  id: string;

  slug: string;

  title: string;

  summary: string;

  author: string;

  kind: KnowledgeKind;

  primaryDomain: ObservatoryDomain;

  relatedDomains: ObservatoryDomain[];

  tags: string[];

  status: PublicationStatus;

  evidenceStatus: EvidenceStatus;

  createdAt: string;

  updatedAt: string;

  publishedAt?: string;

  version: number;

  content: KnowledgeContent;

  sources: KnowledgeSource[];

  media: KnowledgeMedia[];

  relations: KnowledgeRelation[];

  revisions: KnowledgeRevision[];
}


/* ==========================================================
   09 — PORTABLE KNOWLEDGE STATE

   Storage-independent representation.

   No database or cloud provider is required
   by the knowledge model itself.
========================================================== */

export interface ObservatoryState {
  schemaVersion: typeof OBSERVATORY_SCHEMA_VERSION;

  exportedAt: string;

  records: KnowledgeRecord[];
}

/* ==========================================================
   ARCHENOVA OBSERVATORY

   STAGE 02
   SCIENTIFIC PUBLICATION ARCHITECTURE
========================================================== */

export type PublicationLanguage =
  | "en"
  | "ja"
  | "multilingual";


/* ==========================================================
   01 — PUBLICATION DOCUMENT
========================================================== */

export interface PublicationDocument {
  language: PublicationLanguage;

  abstract?: string;

  markdown: string;

  acknowledgements?: string;

  disclosure?: string;

  keywords?: string[];
}


/* ==========================================================
   02 — PUBLICATION METADATA
========================================================== */

export interface PublicationMetadata {
  subtitle?: string;

  coverImage?: KnowledgeMedia;

  citationTitle?: string;

  license?: string;

  copyrightHolder?: string;
}


/* ==========================================================
   03 — EXTENDED KNOWLEDGE RECORD

   Stage 01 compatibility preserved.
========================================================== */

export interface KnowledgePublicationRecord
  extends KnowledgeRecord {
  publication?: PublicationDocument;

  publicationMetadata?: PublicationMetadata;
}



