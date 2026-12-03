import Link from "next/link";

import {
  generatedResearchReports,
  archeNovaTopSignals,
} from "@/lib/generatedResearchReports";


/* ==========================================================
   ARCHENOVA INTELLIGENCE REPORTS

   COSMIC INTELLIGENCE ENVIRONMENT

   Observe Reality.
   Discover Principles.
   Architect Civilization.

   Independent by Design.
========================================================== */


/* ==========================================================
   01 — CIVILIZATIONAL TECHNOLOGY ROADMAP
========================================================== */

const roadmap = [
  "Scientific Discovery",
  "Applied Science",
  "Engineering Systems",
  "Social Implementation",
  "Infrastructure Formation",
  "Civilization Capability",
];


/* ==========================================================
   02 — DETERMINISTIC STELLAR FIELD

   No external images.
   No external dependencies.
   No random hydration differences.
========================================================== */

const stellarField = Array.from(
  { length: 180 },
  (_, index) => {

    const x =
      ((Math.sin((index + 1) * 127.1) *
        43758.5453) % 1 + 1) % 1;

    const y =
      ((Math.sin((index + 1) * 311.7) *
        12345.6789) % 1 + 1) % 1;

    return {

      id: index,

      x: x * 1600,

      y: y * 1000,

      radius:
        0.35 + (index % 5) * 0.24,

      opacity:
        0.12 + (index % 7) * 0.09,

    };

  }
);


/* ==========================================================
   03 — COSMIC BACKGROUND
========================================================== */

function ReportsCosmicEnvironment() {

  return (

    <div

      className="an-reports__cosmic-environment"

      aria-hidden="true"

    >

      {/* DEEP SPACE */}

      <div
        className="an-reports__deep-space"
      />


      {/* CELESTIAL ATMOSPHERE */}

      <div
        className="an-reports__nebula an-reports__nebula--primary"
      />

      <div
        className="an-reports__nebula an-reports__nebula--secondary"
      />


      {/* DISTANT GALACTIC STRUCTURE */}

      <div
        className="an-reports__galactic-plane"
      />


      {/* PRIMARY STELLAR FIELD */}

      <svg

        className="an-reports__starfield"

        viewBox="0 0 1600 1000"

        preserveAspectRatio="xMidYMid slice"

        fill="none"

        xmlns="http://www.w3.org/2000/svg"

        focusable="false"

      >

        {stellarField.map((star) => (

          <circle

            key={star.id}

            cx={star.x}

            cy={star.y}

            r={star.radius}

            fill="#D4D4D4"

            opacity={star.opacity}

          />

        ))}

      </svg>


      {/* DISTANT STELLAR LIGHT */}

      <div
        className="an-reports__stellar-light an-reports__stellar-light--one"
      />

      <div
        className="an-reports__stellar-light an-reports__stellar-light--two"
      />

      <div
        className="an-reports__stellar-light an-reports__stellar-light--three"
      />


      {/* COSMIC VIGNETTE */}

      <div
        className="an-reports__cosmic-vignette"
      />

    </div>

  );

}


/* ==========================================================
   04 — LIVING INTELLIGENCE SPHERE

   A symbolic representation of
   scientific knowledge, observation,
   and civilizational understanding.
========================================================== */

function ReportsIntelligenceSphere() {

  return (

    <div

      className="an-reports__sphere"

      aria-hidden="true"

    >

      <svg

        className="an-reports__sphere-svg"

        viewBox="0 0 420 360"

        fill="none"

        xmlns="http://www.w3.org/2000/svg"

        focusable="false"

      >

        <defs>

          {/* AMBIENT LIGHT */}

          <radialGradient
            id="an-reports-sphere-ambient"
          >

            <stop

              offset="0%"

              stopColor="#777777"

              stopOpacity="0.16"

            />

            <stop

              offset="50%"

              stopColor="#303030"

              stopOpacity="0.06"

            />

            <stop

              offset="100%"

              stopColor="#080808"

              stopOpacity="0"

            />

          </radialGradient>


          {/* OBSIDIAN SPHERE */}

          <radialGradient

            id="an-reports-sphere-surface"

            cx="38%"

            cy="32%"

            r="72%"

          >

            <stop

              offset="0%"

              stopColor="#303030"

              stopOpacity="0.72"

            />

            <stop

              offset="45%"

              stopColor="#141414"

              stopOpacity="0.82"

            />

            <stop

              offset="100%"

              stopColor="#030303"

              stopOpacity="0.96"

            />

          </radialGradient>


          {/* INTELLIGENCE CORE */}

          <radialGradient
            id="an-reports-sphere-core"
          >

            <stop

              offset="0%"

              stopColor="#E0E0E0"

              stopOpacity="0.95"

            />

            <stop

              offset="30%"

              stopColor="#999999"

              stopOpacity="0.4"

            />

            <stop

              offset="100%"

              stopColor="#555555"

              stopOpacity="0"

            />

          </radialGradient>


          {/* ARCHITECTURAL OUTLINE */}

          <linearGradient

            id="an-reports-sphere-outline"

            x1="0"

            y1="0"

            x2="1"

            y2="1"

          >

            <stop

              offset="0%"

              stopColor="#B8B8B8"

              stopOpacity="0.72"

            />

            <stop

              offset="50%"

              stopColor="#555555"

              stopOpacity="0.36"

            />

            <stop

              offset="100%"

              stopColor="#222222"

              stopOpacity="0.18"

            />

          </linearGradient>

        </defs>


        {/* ==================================================
            AMBIENT COSMIC LIGHT
        ================================================== */}

        <circle

          className="an-reports__sphere-ambient"

          cx="210"

          cy="180"

          r="170"

          fill="url(#an-reports-sphere-ambient)"

        />


        {/* ==================================================
            DISTANT STELLAR PARTICLES
        ================================================== */}

        <g
          className="an-reports__sphere-stars"
        >

          {Array.from(
            { length: 64 },
            (_, index) => {

              const angle =
                index * 2.399963;

              const radius =
                110 + ((index * 17) % 65);

              return (

                <circle

                  key={index}

                  cx={
                    210 +
                    Math.cos(angle) * radius
                  }

                  cy={
                    180 +
                    Math.sin(angle) *
                    radius *
                    0.82
                  }

                  r={
                    0.4 +
                    (index % 4) * 0.24
                  }

                  fill="#C8C8C8"

                  opacity={
                    0.12 +
                    (index % 6) * 0.1
                  }

                />

              );

            }
          )}

        </g>


        {/* ==================================================
            CELESTIAL COORDINATE SYSTEM
        ================================================== */}

        <g

          stroke="#858585"

          strokeWidth="0.6"

        >

          <circle

            cx="210"

            cy="180"

            r="150"

            opacity="0.16"

          />

          <circle

            cx="210"

            cy="180"

            r="136"

            opacity="0.22"

            strokeDasharray="1 7"

          />

          <circle

            cx="210"

            cy="180"

            r="123"

            opacity="0.12"

          />

          <path

            d="M210 20 V38 M210 322 V340"

            opacity="0.3"

          />

          <path

            d="M48 180 H66 M354 180 H372"

            opacity="0.3"

          />

        </g>


        {/* ==================================================
            OBSIDIAN INTELLIGENCE SPHERE
        ================================================== */}

        <g
          className="an-reports__sphere-body"
        >

          <circle

            cx="210"

            cy="180"

            r="108"

            fill="url(#an-reports-sphere-surface)"

            stroke="url(#an-reports-sphere-outline)"

            strokeWidth="0.9"

          />


          {/* SPHERICAL COORDINATES */}

          <g

            stroke="#858585"

            strokeWidth="0.65"

            opacity="0.32"

          >

            <ellipse

              cx="210"

              cy="180"

              rx="108"

              ry="34"

            />

            <ellipse

              cx="210"

              cy="180"

              rx="108"

              ry="76"

            />

            <ellipse

              cx="210"

              cy="180"

              rx="38"

              ry="108"

            />

            <ellipse

              cx="210"

              cy="180"

              rx="78"

              ry="108"

            />

            <path
              d="M102 180 H318"
            />

            <path
              d="M210 72 V288"
            />

          </g>


          {/* INTERNAL INTELLIGENCE NETWORK */}

          <g

            stroke="#999999"

            strokeWidth="0.65"

            opacity="0.35"

          >

            <path

              d="
                M210 180
                L154 125
                L250 106
                L282 193
                L224 254
                L136 216
                Z
              "

            />

            <path

              d="
                M210 180
                L250 106

                M210 180
                L282 193

                M210 180
                L224 254

                M210 180
                L136 216
              "

            />

          </g>


          {/* INTELLIGENCE NODES */}

          <g fill="#B8B8B8">

            <circle
              cx="154"
              cy="125"
              r="2"
              opacity="0.65"
            />

            <circle
              cx="250"
              cy="106"
              r="1.7"
              opacity="0.55"
            />

            <circle
              cx="282"
              cy="193"
              r="2.1"
              opacity="0.7"
            />

            <circle
              cx="224"
              cy="254"
              r="1.8"
              opacity="0.55"
            />

            <circle
              cx="136"
              cy="216"
              r="1.5"
              opacity="0.5"
            />

          </g>

        </g>


        {/* ==================================================
            PRIMARY CELESTIAL ORBIT
        ================================================== */}

        <g
          className="an-reports__sphere-orbit an-reports__sphere-orbit--primary"
        >

          <ellipse

            cx="210"

            cy="180"

            rx="184"

            ry="61"

            transform="rotate(-28 210 180)"

            stroke="#999999"

            strokeWidth="0.75"

            opacity="0.48"

          />

          <circle

            cx="394"

            cy="180"

            r="2.6"

            transform="rotate(-28 210 180)"

            fill="#D0D0D0"

          />

          <circle

            cx="394"

            cy="180"

            r="9"

            transform="rotate(-28 210 180)"

            fill="url(#an-reports-sphere-core)"

          />

        </g>


        {/* ==================================================
            SECONDARY CELESTIAL ORBIT
        ================================================== */}

        <g
          className="an-reports__sphere-orbit an-reports__sphere-orbit--secondary"
        >

          <ellipse

            cx="210"

            cy="180"

            rx="166"

            ry="78"

            transform="rotate(48 210 180)"

            stroke="#777777"

            strokeWidth="0.65"

            opacity="0.34"

          />

          <circle

            cx="376"

            cy="180"

            r="2"

            transform="rotate(48 210 180)"

            fill="#B8B8B8"

          />

        </g>


        {/* ==================================================
            TERTIARY CELESTIAL ORBIT
        ================================================== */}

        <g
          className="an-reports__sphere-orbit an-reports__sphere-orbit--tertiary"
        >

          <ellipse

            cx="210"

            cy="180"

            rx="147"

            ry="46"

            transform="rotate(8 210 180)"

            stroke="#555555"

            strokeWidth="0.6"

            opacity="0.28"

          />

          <circle

            cx="357"

            cy="180"

            r="1.5"

            transform="rotate(8 210 180)"

            fill="#999999"

          />

        </g>


        {/* ==================================================
            BREATHING INTELLIGENCE CORE
        ================================================== */}

        <circle

          className="an-reports__sphere-core"

          cx="210"

          cy="180"

          r="23"

          fill="url(#an-reports-sphere-core)"

        />

        <circle

          cx="210"

          cy="180"

          r="3"

          fill="#DADADA"

          opacity="0.9"

        />


        {/* ARCHITECTURAL SIGNATURE */}

        <path

          d="M192 346 H228"

          stroke="#777777"

          strokeWidth="0.7"

          opacity="0.35"

        />

      </svg>

    </div>

  );

}


/* ==========================================================
   05 — SECTION HEADING

   Consistent intellectual hierarchy.
========================================================== */

type ReportsSectionHeadingProps = {

  index: string;

  label: string;

  title: string;

  description?: string;

  id: string;

};


function ReportsSectionHeading({

  index,

  label,

  title,

  description,

  id,

}: ReportsSectionHeadingProps) {

  return (

    <header
      className="an-reports__section-heading"
    >

      <div
        className="an-reports__section-eyebrow"
      >

        <span
          className="an-reports__section-index"
        >
          {index}
        </span>

        <span
          className="an-reports__section-divider"
          aria-hidden="true"
        />

        <span>
          {label}
        </span>

      </div>

      <h2 id={id}>
        {title}
      </h2>

      <div

        className="an-reports__heading-rule"

        aria-hidden="true"

      />

      {description && (

        <p
          className="an-reports__section-description"
        >

          {description}

        </p>

      )}

    </header>

  );

}


/* ==========================================================
   06 — MAIN INTELLIGENCE REPORTS PAGE
========================================================== */

export default function IntelligenceReportsPage() {

  return (

    <main

      id="archenova-intelligence-reports"

      className="an-reports"

      aria-labelledby="an-reports-title"

    >

      {/* ==================================================
          COSMIC ENVIRONMENT
      ================================================== */}

      <ReportsCosmicEnvironment />


      {/* ==================================================
          01 — COSMIC ENTRANCE
      ================================================== */}

      <header
        className="an-reports__hero"
      >

        <div
          className="an-reports__hero-inner"
        >

          <div
            className="an-reports__brand"
          >

            ARCHENOVA

          </div>


          {/* LIVING INTELLIGENCE SPHERE */}

          <ReportsIntelligenceSphere />


          <div
            className="an-reports__hero-eyebrow"
          >

            CIVILIZATIONAL INTELLIGENCE

          </div>


          <h1

            id="an-reports-title"

            className="an-reports__title"

          >

            <span>
              ArcheNova
            </span>

            <span>
              Intelligence Reports.
            </span>

          </h1>


          <div

            className="an-reports__hero-rule"

            aria-hidden="true"

          />


          <p
            className="an-reports__hero-description"
          >

            Transforming scientific observation
            into implementation pathways,
            infrastructure architectures,
            strategic intelligence, and
            civilization-scale understanding.

          </p>


          <div
            className="an-reports__hero-principles"
          >

            <span>
              OBSERVE
            </span>

            <span

              className="an-reports__principle-dot"

              aria-hidden="true"

            />

            <span>
              UNDERSTAND
            </span>

            <span

              className="an-reports__principle-dot"

              aria-hidden="true"

            />

            <span>
              ARCHITECT
            </span>

          </div>


          <a

            href="#an-reports-mission"

            className="an-reports__explore"

          >

            <span>
              Explore Intelligence
            </span>

            <span

              className="an-reports__explore-line"

              aria-hidden="true"

            />

          </a>

        </div>

      </header>


      {/* ==================================================
          CONTENT ENVIRONMENT
      ================================================== */}

      <div
        className="an-reports__content"
      >

        {/* =================================================
            02 — MISSION
        ================================================= */}

        <section

          id="an-reports-mission"

          className="an-reports__section an-reports__mission"

          aria-labelledby="an-reports-mission-title"

        >

          <ReportsSectionHeading

            index="01"

            label="FOUNDATIONAL PURPOSE"

            title="Mission."

            id="an-reports-mission-title"

          />


          <div
            className="an-reports__mission-glass"
          >

            <div
              className="an-reports__mission-copy"
            >

              <p>

                ArcheNova Intelligence Reports
                exist to identify, interpret,
                evaluate, and communicate
                scientific and technological
                signals shaping the future.

              </p>

              <p>

                The objective is not merely
                to observe discovery, but to
                understand how discovery becomes
                engineering capability,
                implementation, infrastructure,
                institutions, and long-term
                civilizational capacity.

              </p>

            </div>


            <div

              className="an-reports__mission-rule"

              aria-hidden="true"

            />


            <div
              className="an-reports__mission-signature"
            >

              From Scientific Discovery
              to Civilizational Capability.

            </div>

          </div>

        </section>


        {/* =================================================
            03 — TECHNOLOGY ROADMAP
        ================================================= */}

        <section

          className="an-reports__section an-reports__roadmap-section"

          aria-labelledby="an-reports-roadmap-title"

        >

          <ReportsSectionHeading

            index="02"

            label="CIVILIZATIONAL TRAJECTORY"

            title="Technology Roadmap."

            description="From the discovery of fundamental principles to the formation of enduring civilizational capability."

            id="an-reports-roadmap-title"

          />


          <div
            className="an-reports__roadmap-environment"
          >

            <ol
              className="an-reports__roadmap"
            >

              {roadmap.map((node, index) => (

                <li

                  key={node}

                  className="an-reports__roadmap-step"

                >

                  <div

                    className="an-reports__roadmap-orbit"

                    aria-hidden="true"

                  >

                    <div
                      className="an-reports__roadmap-orbit-inner"
                    />

                    <div
                      className="an-reports__roadmap-orbit-core"
                    />

                  </div>


                  <div
                    className="an-reports__roadmap-index"
                  >

                    {String(index + 1).padStart(
                      2,
                      "0"
                    )}

                  </div>


                  <div
                    className="an-reports__roadmap-node"
                  >

                    {node}

                  </div>


                  {index < roadmap.length - 1 && (

                    <span

                      className="an-reports__roadmap-connection"

                      aria-hidden="true"

                    />

                  )}

                </li>

              ))}

            </ol>

          </div>

        </section>


        {/* =================================================
            04 — ARCHENOVA TOP SIGNALS
        ================================================= */}

        <section

          className="an-reports__section an-reports__signals-section"

          aria-labelledby="an-reports-signals-title"

        >

          <ReportsSectionHeading

            index="03"

            label="PRIORITY INTELLIGENCE"

            title="ArcheNova Top Signals."

            description="Scientific and technological signals with significant implications for future capability and civilization."

            id="an-reports-signals-title"

          />


          <div
            className="an-reports__archive-meta"
          >

            <span
              className="an-reports__archive-indicator"
              aria-hidden="true"
            />

            <span>

              {String(
                archeNovaTopSignals.length
              ).padStart(2, "0")}

              {" PRIORITY SIGNALS"}

            </span>

          </div>


          <div
            className="an-reports__signal-grid"
          >

            {archeNovaTopSignals.map(
              (signal, index) => (

                <Link

                  key={signal.slug}

                  href={`/intelligence-platform/reports/${signal.slug}`}

                  className="an-reports__card an-reports__card--signal"

                  aria-label={`Open signal: ${signal.title}`}

                >

                  {/* SIGNAL RANK */}

                  <div
                    className="an-reports__card-rank"
                  >

                    <span>
                      SIGNAL
                    </span>

                    <strong>

                      {String(index + 1).padStart(
                        2,
                        "0"
                      )}

                    </strong>

                  </div>


                  {/* SOURCE / CATEGORY */}

                  <div
                    className="an-reports__card-source"
                  >

                    <span>
                      {signal.source}
                    </span>

                    <span
                      className="an-reports__source-divider"
                      aria-hidden="true"
                    >
                      /
                    </span>

                    <span>
                      {signal.category}
                    </span>

                  </div>


                  {/* SIGNAL TITLE */}

                  <h3
                    className="an-reports__card-title"
                  >

                    {signal.title}

                  </h3>


                  {/* EXISTING ASSESSMENT SCORE */}

                  <div
                    className="an-reports__assessment"
                  >

                    <span
                      className="an-reports__assessment-label"
                    >

                      OVERALL ARCHENOVA SCORE

                    </span>


                    <div
                      className="an-reports__assessment-value"
                    >

                      <strong>

                        {signal.archeNovaAssessment
                          ?.overall ?? "—"}

                      </strong>

                      <span>
                        / 10
                      </span>

                    </div>

                  </div>


                  {/* EXISTING SIGNAL DESTINATION */}

                  <div
                    className="an-reports__card-action"
                  >

                    <span>
                      Open Signal
                    </span>

                    <span

                      className="an-reports__card-arrow"

                      aria-hidden="true"

                    >
                      ↗
                    </span>

                  </div>

                </Link>

              )
            )}

          </div>


          {archeNovaTopSignals.length === 0 && (

            <div
              className="an-reports__empty"
            >

              No priority signals are currently
              available.

            </div>

          )}

        </section>


        {/* =================================================
            05 — LATEST REPORTS
        ================================================= */}

        <section

          className="an-reports__section an-reports__archive-section"

          aria-labelledby="an-reports-archive-title"

        >

          <ReportsSectionHeading

            index="04"

            label="KNOWLEDGE ARCHIVE"

            title="Latest Reports."

            description="Exploring the expanding frontiers of science, technology, engineering, and civilization."

            id="an-reports-archive-title"

          />


          <div
            className="an-reports__archive-meta"
          >

            <span
              className="an-reports__archive-indicator"
              aria-hidden="true"
            />

            <span>

              {String(
                generatedResearchReports.length
              ).padStart(2, "0")}

              {" INTELLIGENCE REPORTS"}

            </span>

          </div>


          <div
            className="an-reports__report-grid"
          >

            {generatedResearchReports.map(
              (report) => (

                <Link

                  key={report.slug}

                  href={`/intelligence-platform/reports/${report.slug}`}

                  className="an-reports__card an-reports__card--report"

                  aria-label={`Open report: ${report.title}`}

                >

                  {/* SOURCE / CATEGORY */}

                  <div
                    className="an-reports__card-source"
                  >

                    <span>
                      {report.source}
                    </span>

                    <span
                      className="an-reports__source-divider"
                      aria-hidden="true"
                    >
                      /
                    </span>

                    <span>
                      {report.category}
                    </span>

                  </div>


                  {/* REPORT TITLE */}

                  <h3
                    className="an-reports__card-title"
                  >

                    {report.title}

                  </h3>


                  {/* EXISTING REPORT SUMMARY */}

                  <p
                    className="an-reports__card-summary"
                  >

                    {report.summary}

                  </p>


                  {/* EXISTING ASSESSMENT SCORE */}

                  <div
                    className="an-reports__assessment"
                  >

                    <span
                      className="an-reports__assessment-label"
                    >

                      OVERALL ARCHENOVA SCORE

                    </span>


                    <div
                      className="an-reports__assessment-value"
                    >

                      <strong>

                        {report.archeNovaAssessment
                          ?.overall ?? "—"}

                      </strong>

                      <span>
                        / 10
                      </span>

                    </div>

                  </div>


                  {/* EXISTING REPORT DESTINATION */}

                  <div
                    className="an-reports__card-action"
                  >

                    <span>
                      Open Report
                    </span>

                    <span

                      className="an-reports__card-arrow"

                      aria-hidden="true"

                    >
                      ↗
                    </span>

                  </div>

                </Link>

              )
            )}

          </div>


          {generatedResearchReports.length === 0 && (

            <div
              className="an-reports__empty"
            >

              No intelligence reports are
              currently available.

            </div>

          )}

        </section>


        {/* =================================================
            06 — INTELLIGENCE ENVIRONMENT FOOTER
        ================================================= */}

        <footer
          className="an-reports__footer"
        >

          <div

            className="an-reports__footer-symbol"

            aria-hidden="true"

          >

            <svg

              viewBox="0 0 80 80"

              fill="none"

              xmlns="http://www.w3.org/2000/svg"

              focusable="false"

            >

              <circle

                cx="40"

                cy="40"

                r="32"

                stroke="#777777"

                strokeWidth="0.65"

                opacity="0.5"

              />

              <circle

                cx="40"

                cy="40"

                r="23"

                stroke="#999999"

                strokeWidth="0.65"

                opacity="0.45"

              />

              <ellipse

                cx="40"

                cy="40"

                rx="37"

                ry="13"

                transform="rotate(-35 40 40)"

                stroke="#999999"

                strokeWidth="0.7"

                opacity="0.55"

              />

              <ellipse

                cx="40"

                cy="40"

                rx="37"

                ry="13"

                transform="rotate(35 40 40)"

                stroke="#777777"

                strokeWidth="0.65"

                opacity="0.35"

              />

              <circle

                cx="40"

                cy="40"

                r="2.5"

                fill="#C8C8C8"

              />

            </svg>

          </div>


          <div
            className="an-reports__footer-brand"
          >

            ARCHENOVA

          </div>


          <div
            className="an-reports__footer-statement"
          >

            Intelligence in Service
            of Civilization.

          </div>


          <div

            className="an-reports__footer-rule"

            aria-hidden="true"

          />


          <p
            className="an-reports__footer-description"
          >

            Understanding reality.
            Expanding knowledge.
            Architecting possibility.

          </p>


          {/* EXISTING RETURN DESTINATION */}

          <Link

            href="/intelligence-platform"

            className="an-reports__back-link"

          >

            <span aria-hidden="true">
              ←
            </span>

            <span>
              Back to Intelligence Platform
            </span>

          </Link>


          <div
            className="an-reports__footer-signature"
          >

            INDEPENDENT BY DESIGN.

          </div>

        </footer>

      </div>

    </main>

  );

}