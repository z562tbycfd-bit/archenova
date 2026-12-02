import type { Metadata } from "next";

import { notFound } from "next/navigation";

import KnowledgePublication from
  "../../components/observatory/KnowledgePublication";

import {
  getPublishedRecords,
  getPublishedRecordBySlug,
  getPublicationPath,
} from "../../../lib/observatory/records";


/* ==========================================================
   ARCHENOVA OBSERVATORY

   INDIVIDUAL KNOWLEDGE PUBLICATION

   Next.js 14 App Router
========================================================== */

type Props = {
  params: {
    slug: string;
  };
};

const SITE_URL =
  "https://www.archenova.org";


/* ==========================================================
   STATIC PUBLICATION PATHS
========================================================== */

export function generateStaticParams() {
  return getPublishedRecords().map(
    (record) => ({
      slug: record.slug,
    }),
  );
}


/* ==========================================================
   PUBLICATION METADATA
========================================================== */

export function generateMetadata({
  params,
}: Props): Metadata {

  const record =
    getPublishedRecordBySlug(params.slug);

  if (!record) {
    return {
      title: "Publication Not Found | ArcheNova",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const url =
    SITE_URL +
    getPublicationPath(record.slug);

  const cover =
    record.publicationMetadata?.coverImage;

  const coverUrl =
    cover?.src.startsWith(
      "/images/observatory/",
    )
      ? SITE_URL + cover.src
      : undefined;

  return {
    title: `${record.title} | ArcheNova Observatory`,

    description: record.summary,

    authors: [
      {
        name: record.author,
      },
    ],

    keywords: [
      ...record.tags,
      ...(record.publication?.keywords ?? []),
    ],

    alternates: {
      canonical: url,
    },

    openGraph: {
      title: record.title,

      description: record.summary,

      url,

      siteName: "ArcheNova",

      type: "article",

      publishedTime: record.publishedAt,

      modifiedTime: record.updatedAt,

      authors: [record.author],

      tags: record.tags,

      images: coverUrl
        ? [
            {
              url: coverUrl,
              alt: cover?.alt ?? record.title,
            },
          ]
        : undefined,
    },

    twitter: {
      card: coverUrl
        ? "summary_large_image"
        : "summary",

      title: record.title,

      description: record.summary,

      images: coverUrl
        ? [coverUrl]
        : undefined,
    },
  };
}


/* ==========================================================
   PUBLICATION PAGE
========================================================== */

export default function PublicationPage({
  params,
}: Props) {

  const record =
    getPublishedRecordBySlug(params.slug);

  if (!record) {
    notFound();
  }

  return (
    <main
      id="observatory-publication-top"
      className="an-publication"
      aria-label="ArcheNova Knowledge Publication"
    >
      <KnowledgePublication
        record={record}
      />
    </main>
  );
}