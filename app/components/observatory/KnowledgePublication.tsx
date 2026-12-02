import Link from "next/link";

import {
  OBSERVATORY_DOMAINS,
  type KnowledgeMedia,
  type KnowledgePublicationRecord,
} from "../../../lib/observatory/types";

import {
  getPublicationPath,
} from "../../../lib/observatory/records";

import KnowledgeMarkdown from "./KnowledgeMarkdown";
import PublicationShare from "./PublicationShare";


/* ==========================================================
   ARCHENOVA OBSERVATORY

   INDEPENDENT SCIENTIFIC PUBLICATION
========================================================== */

type Props = {
  record: KnowledgePublicationRecord;
};

const STRUCTURED_SECTIONS = [
  {
    key: "observation",
    title: "Observation",
  },
  {
    key: "essentialPrinciple",
    title: "Essential Principle",
  },
  {
    key: "analysis",
    title: "ArcheNova Analysis",
  },
  {
    key: "originalArchitecture",
    title: "Original Architecture",
  },
  {
    key: "evidence",
    title: "Evidence",
  },
  {
    key: "limitations",
    title: "Limitations & Uncertainty",
  },
  {
    key: "implications",
    title: "Civilizational Implications",
  },
  {
    key: "conclusion",
    title: "Conclusion",
  },
] as const;


/* ==========================================================
   UTILITIES
========================================================== */

function formatDate(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatLabel(value: string) {
  return value
    .replace(/-/g, " ")
    .toUpperCase();
}

function safeExternalUrl(value?: string) {
  if (!value) return null;

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    )
      ? url.href
      : null;

  } catch {
    return null;
  }
}


/* ==========================================================
   SCIENTIFIC MEDIA
========================================================== */

function PublicationFigure({
  media,
}: {
  media: KnowledgeMedia;
}) {

  const validImage =
    media.src.startsWith(
      "/images/observatory/",
    ) &&
    !media.src.includes("..") &&
    !media.src.includes("\\");

  if (!validImage) return null;

  const sourceUrl =
    safeExternalUrl(media.sourceUrl);

  return (
    <figure className="an-publication__figure">

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={media.src}
        alt={media.alt}
        loading="lazy"
        decoding="async"
      />

      <figcaption>
        {media.caption && (
          <span>{media.caption}</span>
        )}

        {media.credit && (
          <small>{media.credit}</small>
        )}

        {media.license && (
          <small>{media.license}</small>
        )}

        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Figure source ↗
          </a>
        )}
      </figcaption>

    </figure>
  );
}


/* ==========================================================
   PUBLICATION
========================================================== */

export default function KnowledgePublication({
  record,
}: Props) {

  const domain =
    OBSERVATORY_DOMAINS.find(
      (item) =>
        item.id === record.primaryDomain,
    );

  const publication = record.publication;

  const metadata =
    record.publicationMetadata;

  const publicationUrl =
    "https://www.archenova.org" +
    getPublicationPath(record.slug);

  const abstract =
    publication?.abstract ??
    record.summary;

  return (
    <article
      className="an-publication__environment"
      lang={
        publication?.language === "multilingual"
          ? undefined
          : publication?.language ?? "en"
      }
    >

      {/* ==================================================
          RETURN TO OBSERVATORY
      ================================================== */}

      <nav
        className="an-publication__navigation"
        aria-label="Publication navigation"
      >
        <Link
          href="/home/#archenova-observatory"
        >
          ← Return to Observatory
        </Link>

        <span>
          ARCHENOVA / OBSERVATORY
        </span>
      </nav>


      {/* ==================================================
          PUBLICATION IDENTITY
      ================================================== */}

      <header className="an-publication__hero">

        <span className="an-publication__eyebrow">
          {domain?.name ??
            record.primaryDomain}
          {" / "}
          {formatLabel(record.kind)}
        </span>

        <h1>{record.title}</h1>

        {metadata?.subtitle && (
          <p className="an-publication__subtitle">
            {metadata.subtitle}
          </p>
        )}

        <div className="an-publication__identity-rule" />

        <div className="an-publication__identity">

          <span>{record.author}</span>

          {record.publishedAt && (
            <time dateTime={record.publishedAt}>
              {formatDate(record.publishedAt)}
            </time>
          )}

          <span>
            VERSION {record.version}
          </span>

        </div>

        <PublicationShare
          title={record.title}
          url={publicationUrl}
        />

      </header>


      {/* ==================================================
          COVER IMAGE
      ================================================== */}

      {metadata?.coverImage && (
        <div className="an-publication__cover">
          <PublicationFigure
            media={metadata.coverImage}
          />
        </div>
      )}


      {/* ==================================================
          ABSTRACT & EVIDENCE BOUNDARY
      ================================================== */}

      <section
        className="an-publication__abstract"
        aria-labelledby="publication-abstract-title"
      >
        <span className="an-publication__section-label">
          PUBLICATION OVERVIEW
        </span>

        <h2 id="publication-abstract-title">
          Abstract
        </h2>

        <KnowledgeMarkdown
          content={abstract}
        />

        <div className="an-publication__evidence">
          <span>EVIDENCE STATUS</span>

          <strong>
            {formatLabel(record.evidenceStatus)}
          </strong>
        </div>

        {record.tags.length > 0 && (
          <div className="an-publication__tags">
            {record.tags.map((tag, index) => (
              <span key={`${tag}-${index}`}>
                {tag}
              </span>
            ))}
          </div>
        )}

      </section>


      {/* ==================================================
          SOURCE ATTRIBUTION

          External knowledge remains distinct
          from ArcheNova's original contribution.
      ================================================== */}

      {record.sources.length > 0 && (
        <section
          className="an-publication__sources"
          aria-labelledby="publication-sources-title"
        >
          <span className="an-publication__section-label">
            SOURCE ATTRIBUTION
          </span>

          <h2 id="publication-sources-title">
            Sources & References
          </h2>

          {record.sources.map((source, index) => {

            const href =
              safeExternalUrl(source.url);

            return (
              <div
                key={source.id}
                className="an-publication__source"
              >
                <span>
                  {String(index + 1).padStart(2, "0")}
                  {" / "}
                  {formatLabel(source.kind)}
                </span>

                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {source.title} ↗
                  </a>
                ) : (
                  <strong>{source.title}</strong>
                )}

                {source.authors?.length ? (
                  <small>
                    {source.authors.join(", ")}
                  </small>
                ) : null}

                {source.publisher && (
                  <small>{source.publisher}</small>
                )}

                {source.publishedAt && (
                  <small>
                    {formatDate(source.publishedAt)}
                  </small>
                )}

                {source.doi && (
                  <small>DOI: {source.doi}</small>
                )}

                {source.note && (
                  <p>{source.note}</p>
                )}
              </div>
            );
          })}
        </section>
      )}


      {/* ==================================================
          ORIGINAL PUBLICATION
      ================================================== */}

      <section
        className="an-publication__body"
        aria-label="Publication content"
      >

        <span className="an-publication__section-label">
          ARCHENOVA / ORIGINAL CONTRIBUTION
        </span>

        {publication?.markdown?.trim() ? (
          <KnowledgeMarkdown
            content={publication.markdown}
          />
        ) : (
          STRUCTURED_SECTIONS.map((section) => {

            const content =
              record.content[section.key];

            if (!content) return null;

            return (
              <section
                key={section.key}
                className="an-publication__structured"
              >
                <h2>{section.title}</h2>

                <KnowledgeMarkdown
                  content={content}
                />
              </section>
            );
          })
        )}

      </section>


      {/* ==================================================
          SCIENTIFIC FIGURES
      ================================================== */}

      {record.media.length > 0 && (
        <section
          className="an-publication__figures"
          aria-labelledby="publication-figures-title"
        >
          <h2 id="publication-figures-title">
            Scientific Figures
          </h2>

          {record.media.map((media) => (
            <PublicationFigure
              key={media.id}
              media={media}
            />
          ))}

        </section>
      )}


      {/* ==================================================
          DISCLOSURE
      ================================================== */}

      {(publication?.acknowledgements ||
        publication?.disclosure) && (
        <section className="an-publication__disclosure">

          <h2>Publication Notes</h2>

          {publication.acknowledgements && (
            <KnowledgeMarkdown
              content={
                publication.acknowledgements
              }
            />
          )}

          {publication.disclosure && (
            <KnowledgeMarkdown
              content={publication.disclosure}
            />
          )}

        </section>
      )}


      {/* ==================================================
          REVISION HISTORY
      ================================================== */}

      {record.revisions.length > 0 && (
        <section className="an-publication__revisions">

          <h2>Revision History</h2>

          {record.revisions.map((revision, index) => (
            <div
              key={`${revision.version}-${index}`}
              className="an-publication__revision"
            >
              <span>
                VERSION {revision.version}
              </span>

              <time dateTime={revision.revisedAt}>
                {formatDate(revision.revisedAt)}
              </time>

              <p>{revision.description}</p>
            </div>
          ))}

        </section>
      )}


      {/* ==================================================
          PUBLICATION SIGNATURE
      ================================================== */}

      <footer className="an-publication__footer">

        <div className="an-publication__identity-rule" />

        <span>
          ARCHENOVA KNOWLEDGE PUBLICATION
        </span>

        <p>
          From Information to Knowledge.
          <br />
          From Knowledge to Civilization.
        </p>

        <small>
          RECORD {record.id}
          {" · "}
          VERSION {record.version}
        </small>

        {metadata?.license && (
          <small>{metadata.license}</small>
        )}

        {metadata?.copyrightHolder && (
          <small>
            © {metadata.copyrightHolder}
          </small>
        )}

        <PublicationShare
          title={record.title}
          url={publicationUrl}
        />

        <Link
          href="/home/#archenova-observatory"
        >
          Return to Observatory ↗
        </Link>

      </footer>

    </article>
  );
}