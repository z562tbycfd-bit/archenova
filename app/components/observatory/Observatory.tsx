"use client";

import {
  useMemo,
  useState,
} from "react";

import {
  OBSERVATORY_DOMAINS,
  type KnowledgeRecord,
  type ObservatoryDomain,
} from "../../../lib/observatory/types";

import {
  searchKnowledgeRecords,
} from "../../../lib/observatory/records";

import Link from "next/link";

import {
  getPublicationPath,
} from "../../../lib/observatory/records";


/* ==========================================================
   ARCHENOVA OBSERVATORY

   INDEPENDENT KNOWLEDGE ENVIRONMENT

   Observe Reality.
   Discover Principles.
   Architect the Future.
========================================================== */

type Props = {
  records: KnowledgeRecord[];
};

type DomainFilter =
  | "all"
  | ObservatoryDomain;

const CONTENT_SECTIONS = [
  {
    key: "observation",
    label: "Observation",
  },
  {
    key: "essentialPrinciple",
    label: "Essential Principle",
  },
  {
    key: "analysis",
    label: "ArcheNova Analysis",
  },
  {
    key: "originalArchitecture",
    label: "Original Architecture",
  },
  {
    key: "evidence",
    label: "Evidence",
  },
  {
    key: "limitations",
    label: "Limitations & Uncertainty",
  },
  {
    key: "implications",
    label: "Civilizational Implications",
  },
  {
    key: "conclusion",
    label: "Conclusion",
  },
] as const;


/* ==========================================================
   01 — UTILITIES
========================================================== */

function formatDate(value?: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatLabel(value: string) {
  return value
    .replace(/-/g, " ")
    .toUpperCase();
}

function getDomainName(
  domain: ObservatoryDomain,
) {
  return (
    OBSERVATORY_DOMAINS.find(
      (item) => item.id === domain,
    )?.name ?? domain
  );
}

function getSafeSourceUrl(
  value: string,
): string | null {
  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}


/* ==========================================================
   ARCHENOVA OBSERVATORY

   THE LIVING OBSERVATORY

   Observe Reality.
   Discover Principles.
   Architect the Future.
========================================================== */

function ObservatorySymbol() {

  return (

    <div

      className="an-living-observatory"

      aria-hidden="true"

    >

      <svg

        className="an-living-observatory__svg"

        viewBox="0 0 320 280"

        fill="none"

        xmlns="http://www.w3.org/2000/svg"

        focusable="false"

      >

        <defs>

          {/* AMBIENT CELESTIAL LIGHT */}

          <radialGradient id="an-obs-ambient">

            <stop

              offset="0%"

              stopColor="#AFC5DE"

              stopOpacity="0.18"

            />

            <stop

              offset="55%"

              stopColor="#829BB9"

              stopOpacity="0.06"

            />

            <stop

              offset="100%"

              stopColor="#829BB9"

              stopOpacity="0"

            />

          </radialGradient>


          {/* SILVER ARCHITECTURE */}

          <linearGradient

            id="an-obs-silver"

            x1="0"

            y1="0"

            x2="0"

            y2="1"

          >

            <stop

              offset="0%"

              stopColor="#E2EAF4"

              stopOpacity="0.95"

            />

            <stop

              offset="100%"

              stopColor="#728397"

              stopOpacity="0.35"

            />

          </linearGradient>


          {/* TRANSPARENT OBSERVATION DOME */}

          <linearGradient

            id="an-obs-glass"

            x1="0"

            y1="0"

            x2="0.8"

            y2="1"

          >

            <stop

              offset="0%"

              stopColor="#D5E4F5"

              stopOpacity="0.12"

            />

            <stop

              offset="50%"

              stopColor="#819AB7"

              stopOpacity="0.035"

            />

            <stop

              offset="100%"

              stopColor="#05070B"

              stopOpacity="0.28"

            />

          </linearGradient>


          {/* OBSERVATION BEAM */}

          <linearGradient id="an-obs-beam">

            <stop

              offset="0%"

              stopColor="#C9E3FF"

              stopOpacity="0.32"

            />

            <stop

              offset="100%"

              stopColor="#C9E3FF"

              stopOpacity="0"

            />

          </linearGradient>


          {/* CORE LIGHT */}

          <radialGradient id="an-obs-core">

            <stop

              offset="0%"

              stopColor="#EDF6FF"

              stopOpacity="0.95"

            />

            <stop

              offset="35%"

              stopColor="#C1DBF6"

              stopOpacity="0.45"

            />

            <stop

              offset="100%"

              stopColor="#9BBDE0"

              stopOpacity="0"

            />

          </radialGradient>

        </defs>


        {/* ==================================================
            01 — CELESTIAL ATMOSPHERE
        ================================================== */}

        <circle

          className="an-living-observatory__ambient"

          cx="160"

          cy="132"

          r="136"

          fill="url(#an-obs-ambient)"

        />


        {/* ==================================================
            02 — STELLAR FIELD
        ================================================== */}

        <g className="an-living-observatory__stars">

          {Array.from({ length: 48 }, (_, index) => {

            const angle = index * 2.399963;

            const radius =
              75 + ((index * 17) % 54);

            const x =
              160 + Math.cos(angle) * radius;

            const y =
              132 + Math.sin(angle) * radius * 0.85;

            return (

              <circle

                key={index}

                cx={x}

                cy={y}

                r={0.45 + (index % 4) * 0.23}

                fill="#DCE9F8"

                opacity={0.22 + (index % 5) * 0.12}

              />

            );

          })}

        </g>


        {/* ==================================================
            03 — CELESTIAL COORDINATES
        ================================================== */}

        <g

          stroke="#B2C1D3"

          strokeWidth="0.6"

        >

          <circle

            cx="160"

            cy="132"

            r="112"

            opacity="0.18"

          />

          <circle

            cx="160"

            cy="132"

            r="99"

            opacity="0.12"

          />

          <circle

            cx="160"

            cy="132"

            r="91"

            opacity="0.18"

            strokeDasharray="1 7"

          />

          <path

            d="M160 14 V29 M160 235 V250"

            opacity="0.35"

          />

          <path

            d="M42 132 H57 M263 132 H278"

            opacity="0.35"

          />

        </g>


        {/* ==================================================
            04 — ROTATING CELESTIAL ORBIT
        ================================================== */}

        <g className="an-living-observatory__orbit">

          <ellipse

            cx="160"

            cy="132"

            rx="118"

            ry="43"

            transform="rotate(-25 160 132)"

            stroke="#B5C8DF"

            strokeWidth="0.7"

            opacity="0.42"

          />

          <circle

            cx="278"

            cy="132"

            r="2.3"

            transform="rotate(-25 160 132)"

            fill="#D9E9FC"

          />

          <circle

            cx="278"

            cy="132"

            r="7"

            transform="rotate(-25 160 132)"

            fill="url(#an-obs-core)"

          />

        </g>


        {/* SECONDARY ORBIT */}

        <g className="an-living-observatory__orbit-secondary">

          <ellipse

            cx="160"

            cy="132"

            rx="108"

            ry="54"

            transform="rotate(38 160 132)"

            stroke="#9AAEC7"

            strokeWidth="0.65"

            opacity="0.24"

          />

          <circle

            cx="268"

            cy="132"

            r="1.6"

            transform="rotate(38 160 132)"

            fill="#C5D7EC"

          />

        </g>


        {/* ==================================================
            05 — FLOATING OBSERVATORY ARCHITECTURE
        ================================================== */}

        <g className="an-living-observatory__architecture">

          {/* FOUNDATION */}

          <ellipse

            cx="160"

            cy="216"

            rx="91"

            ry="17"

            stroke="url(#an-obs-silver)"

            strokeWidth="0.8"

            opacity="0.45"

          />

          <ellipse

            cx="160"

            cy="208"

            rx="82"

            ry="15"

            fill="#080C12"

            fillOpacity="0.65"

            stroke="url(#an-obs-silver)"

            strokeWidth="0.9"

          />

          <ellipse

            cx="160"

            cy="202"

            rx="72"

            ry="12"

            stroke="#AFC0D4"

            strokeWidth="0.7"

            opacity="0.5"

          />


          {/* OBSERVATORY STRUCTURE */}

          <path

            d="
              M99 156
              V198
              Q160 220 221 198
              V156
            "

            fill="url(#an-obs-glass)"

            stroke="url(#an-obs-silver)"

            strokeWidth="0.9"

          />


          {/* LOWER GLASS PANELS */}

          <g

            stroke="#B8C9DC"

            strokeWidth="0.6"

            opacity="0.35"

          >

            <path d="M119 156 V204" />

            <path d="M140 156 V208" />

            <path d="M160 156 V210" />

            <path d="M180 156 V208" />

            <path d="M201 156 V204" />

            <path d="M99 177 Q160 197 221 177" />

            <path d="M99 188 Q160 208 221 188" />

          </g>


          {/* TRANSPARENT OBSERVATION DOME */}

          <path

            d="
              M99 156
              C99 119 126 88 160 88
              C194 88 221 119 221 156
              Z
            "

            fill="url(#an-obs-glass)"

            stroke="url(#an-obs-silver)"

            strokeWidth="1.1"

          />


          {/* DOME ARCHITECTURAL RIBS */}

          <g

            stroke="#C6D6E9"

            strokeWidth="0.65"

            opacity="0.48"

          >

            <path

              d="
                M117 156
                C117 121 136 95 160 88
                C184 95 203 121 203 156
              "

            />

            <path

              d="
                M139 156
                C139 122 149 98 160 88
                C171 98 181 122 181 156
              "

            />

            <path d="M160 88 V156" />

            <path d="M104 135 Q160 115 216 135" />

            <path d="M99 156 H221" />

          </g>


          {/* ================================================
              06 — LIVING TELESCOPE
          ================================================ */}

          <g transform="translate(160 135)">

            <g className="an-living-observatory__telescope">

              {/* OBSERVATION LIGHT */}

              <path

                className="an-living-observatory__beam"

                d="
                  M25 -6
                  L119 -27
                  L119 27
                  L25 6
                  Z
                "

                fill="url(#an-obs-beam)"

              />


              {/* OPTICAL BODY */}

              <rect

                x="-23"

                y="-9"

                width="48"

                height="18"

                rx="3"

                fill="#111A25"

                fillOpacity="0.88"

                stroke="#C7D8EC"

                strokeWidth="0.85"

              />

              <path

                d="M-14 -9 V9 M16 -9 V9"

                stroke="#91A8C3"

                strokeWidth="0.7"

                opacity="0.65"

              />

              <ellipse

                cx="25"

                cy="0"

                rx="4"

                ry="9"

                fill="#A7C4E4"

                fillOpacity="0.25"

                stroke="#D3E7FC"

                strokeWidth="0.9"

              />

              <ellipse

                cx="25"

                cy="0"

                rx="2"

                ry="5"

                fill="#D6E9FF"

                fillOpacity="0.55"

              />

            </g>

          </g>


          {/* TELESCOPE MOUNT */}

          <path

            d="M160 135 V157 M146 157 H174"

            stroke="#B4C7DD"

            strokeWidth="1.1"

            opacity="0.8"

          />


          {/* OBSERVATION CORE */}

          <circle

            className="an-living-observatory__core"

            cx="160"

            cy="135"

            r="13"

            fill="url(#an-obs-core)"

          />

          <circle

            cx="160"

            cy="135"

            r="2.6"

            fill="#E3F0FF"

            opacity="0.85"

          />

        </g>


        {/* ==================================================
            07 — FLOATING FOUNDATION LIGHT
        ================================================== */}

        <ellipse

          className="an-living-observatory__foundation-light"

          cx="160"

          cy="235"

          rx="53"

          ry="8"

          fill="url(#an-obs-ambient)"

        />

        <path

          d="M144 255 H176"

          stroke="#B3C3D7"

          strokeWidth="0.7"

          opacity="0.35"

        />

      </svg>

    </div>

  );

}


/* ==========================================================
   03 — KNOWLEDGE CARD
========================================================== */

function KnowledgeCard({
  record,
}: {
  record: KnowledgeRecord;
}) {
  const [expanded, setExpanded] =
    useState(false);

  const panelId =
    `observatory-record-${record.id}`;

  return (
    <article
      className={[
        "an-observatory__record",
        expanded ? "is-expanded" : "",
      ].join(" ")}
    >
      <header className="an-observatory__record-header">
        <div className="an-observatory__record-meta">
          <span>
            {getDomainName(
              record.primaryDomain,
            )}
          </span>

          <time dateTime={record.publishedAt}>
            {formatDate(record.publishedAt)}
          </time>
        </div>

        <span className="an-observatory__record-kind">
          {formatLabel(record.kind)}
        </span>

        <h2 className="an-observatory__record-title">
          {record.title}
        </h2>

        <p className="an-observatory__record-summary">
          {record.summary}
        </p>

        <div className="an-observatory__record-author">
          <span>{record.author}</span>

          <span>
            VERSION {record.version}
          </span>
        </div>
      </header>

      {record.tags.length > 0 && (
        <div className="an-observatory__tags">
          {record.tags.map((tag, index) => (
            <span key={`${tag}-${index}`}>
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="an-observatory__record-boundary">
        <span>EVIDENCE STATUS</span>

        <strong>
          {formatLabel(record.evidenceStatus)}
        </strong>
      </div>

      <button
        type="button"
        className="an-observatory__record-trigger"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() =>
          setExpanded((current) => !current)
        }
      >
        <span>
          {expanded
            ? "Close Knowledge Record"
            : "Explore Knowledge Record"}
        </span>

        <span aria-hidden="true">
          {expanded ? "−" : "+"}
        </span>
      </button>

      <Link
  href={getPublicationPath(record.slug)}
  className="an-observatory__publication-link"
  aria-label={`Read full publication: ${record.title}`}
>
  <span>Read Full Publication</span>

  <span aria-hidden="true">
    ↗
  </span>
</Link>

      <div
        id={panelId}
        className="an-observatory__record-content"
        hidden={!expanded}
      >
        {CONTENT_SECTIONS.map((section) => {
          const content =
            record.content[section.key];

          if (!content) return null;

          return (
            <section
              key={section.key}
              className="an-observatory__knowledge-section"
            >
              <h3>{section.label}</h3>

              <p>{content}</p>
            </section>
          );
        })}

        {record.sources.length > 0 && (
          <section className="an-observatory__sources">
            <h3>Sources & References</h3>

            {record.sources.map((source) => {
              const href =
                getSafeSourceUrl(source.url);

              return (
                <div
                  key={source.id}
                  className="an-observatory__source"
                >
                  <span>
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
                    <strong>
                      {source.title}
                    </strong>
                  )}

                  {source.publisher && (
                    <small>
                      {source.publisher}
                    </small>
                  )}

                  {source.doi && (
                    <small>
                      DOI: {source.doi}
                    </small>
                  )}

                  {source.note && (
                    <p>{source.note}</p>
                  )}
                </div>
              );
            })}
          </section>
        )}

        <footer className="an-observatory__record-footer">
          <span>
            ARCHENOVA KNOWLEDGE RECORD
          </span>

          <span>
            {record.id}
          </span>
        </footer>
      </div>
    </article>
  );
}


/* ==========================================================
   04 — OBSERVATORY
========================================================== */

export default function Observatory({
  records,
}: Props) {
  const [domain, setDomain] =
    useState<DomainFilter>("all");

  const [query, setQuery] =
    useState("");

  const filteredRecords = useMemo(() => {
    const domainRecords =
      domain === "all"
        ? records
        : records.filter(
            (record) =>
              record.primaryDomain === domain ||
              record.relatedDomains.includes(
                domain,
              ),
          );

    return searchKnowledgeRecords(
      domainRecords,
      query,
    );
  }, [records, domain, query]);

  const resetFilters = () => {
    setDomain("all");
    setQuery("");
  };

  return (
    <div className="an-observatory__environment">

      {/* ==================================================
          OBSERVATORY IDENTITY
      ================================================== */}

      <header className="an-observatory__hero">
        <span className="an-observatory__eyebrow">
          ARCHENOVA KNOWLEDGE ENVIRONMENT
        </span>

        <ObservatorySymbol />

        <h1 className="an-observatory__title">
          Observatory.
        </h1>

        <p className="an-observatory__statement">
          Observe Reality.
          <span>Discover Principles.</span>
          <span>Architect the Future.</span>
        </p>

        <div
          className="an-observatory__identity-rule"
          aria-hidden="true"
        />

        <p className="an-observatory__lead">
          An independent environment for
          observing reality, creating knowledge,
          and preserving the intellectual
          foundations of civilization.
        </p>
      </header>


      {/* ==================================================
          KNOWLEDGE NAVIGATION
      ================================================== */}

      <section
        className="an-observatory__navigation"
        aria-label="Knowledge navigation"
      >
        <div className="an-observatory__search">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="10.5"
              cy="10.5"
              r="6.5"
              stroke="currentColor"
              strokeWidth="1.4"
            />

            <path
              d="M16 16L21 21"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>

          <input
            type="search"
            value={query}
            aria-label="Search knowledge records"
            placeholder="Explore knowledge..."
            onChange={(event) =>
              setQuery(event.target.value)
            }
          />

          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              ×
            </button>
          )}
        </div>

        <nav
          className="an-observatory__domains"
          aria-label="Knowledge domains"
        >
          <button
            type="button"
            aria-pressed={domain === "all"}
            className={
              domain === "all"
                ? "is-active"
                : ""
            }
            onClick={() => setDomain("all")}
          >
            All
          </button>

          {OBSERVATORY_DOMAINS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={
                domain === item.id
              }
              className={
                domain === item.id
                  ? "is-active"
                  : ""
              }
              onClick={() =>
                setDomain(item.id)
              }
            >
              {item.label}
            </button>
          ))}
        </nav>
      </section>


      {/* ==================================================
          KNOWLEDGE ARCHIVE
      ================================================== */}

      <section
        className="an-observatory__archive"
        aria-labelledby="observatory-archive-title"
      >
        <header className="an-observatory__archive-heading">
          <h2 id="observatory-archive-title">
            Knowledge Records
          </h2>

          <span role="status">
            {String(
              filteredRecords.length,
            ).padStart(2, "0")} RECORDS
          </span>
        </header>

        {filteredRecords.length > 0 ? (
          <div className="an-observatory__records">
            {filteredRecords.map((record) => (
              <KnowledgeCard
                key={record.id}
                record={record}
              />
            ))}
          </div>
        ) : (
          <div className="an-observatory__empty">
            <ObservatorySymbol />

            <span className="an-observatory__empty-label">
              {records.length === 0
                ? "KNOWLEDGE ORIGIN"
                : "SEARCH RESULTS"}
            </span>

            <h3>
              {records.length === 0
                ? "The Beginning of Knowledge."
                : "No Matching Records."}
            </h3>

            <p>
              {records.length === 0
                ? "The Observatory awaits its first published knowledge record."
                : "Explore another domain or refine your search."}
            </p>

            {records.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
              >
                Explore All Knowledge
              </button>
            )}
          </div>
        )}
      </section>


      {/* ==================================================
          OBSERVATORY SIGNATURE
      ================================================== */}

      <footer className="an-observatory__footer">
        <div
          className="an-observatory__identity-rule"
          aria-hidden="true"
        />

        <p>
          From Information to Knowledge.
          <span>
            From Knowledge to Civilization.
          </span>
        </p>

        <span>
          KNOWLEDGE THAT ENDURES.
        </span>

        <strong>
          ARCHENOVA
        </strong>
      </footer>
    </div>
  );
}