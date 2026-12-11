import type { Metadata } from "next";

import Link from "next/link";

import GenesisSymbol from "../components/genesis/GenesisSymbol";

import GenesisWorkspace from "../components/genesis/GenesisWorkspace";

import {
  getPublishedGenesisRecords,
} from "../../lib/genesis/records";

/* ==========================================================
   ARCHENOVA / GENESIS

   AUTONOMOUS FOUNDER ARCHITECTURE

   Stage 01 — Autonomous Creation Foundation

   2026

   Scientific Discovery
   → Autonomous Creation
   → Scientific and Engineering Capability
   → Civilization Integration

   Genesis extends the creative activity
   of the founder through an independently
   correctable computational architecture.

   Foundation before automation.
   Evidence before assertion.
   Reality retains veto.

========================================================== */

export const metadata: Metadata = {
  title: "Genesis | ArcheNova",

  description:
    "The autonomous creation architecture of ArcheNova. Transforming scientific discovery into original hypotheses, spatial structures, computational models, and new civilizational possibilities.",

  alternates: {
    canonical:
      "https://www.archenova.org/genesis/",
  },

  robots: {
    index: false,
    follow: false,
  },
};

/* ==========================================================
   01. CREATION CONSTITUTION
========================================================== */

const CREATION_PRINCIPLES = [
  {
    number: "01",

    title: "Reality Retains Veto.",

    description:
      "No hypothesis, model, institution, or creator stands above physical reality.",
  },
  {
    number: "02",

    title: "Creation Remains Correctable.",

    description:
      "Every original creation must remain open to criticism, revision, falsification, and replacement.",
  },
  {
    number: "03",

    title: "Possibility Requires Evidence.",

    description:
      "Conceptual possibility must remain distinct from demonstrated capability.",
  },
  {
    number: "04",

    title: "Independence Preserves Creation.",

    description:
      "Knowledge must remain portable, intelligible, and recoverable beyond any single external system.",
  },
] as const;

/* ==========================================================
   02. AUTONOMOUS FOUNDER ACTIVITY

   These definitions establish the
   architectural responsibilities.

   They do not represent an operational
   generation engine.

========================================================== */

const FOUNDER_ACTIVITIES = [
  {
    number: "01",

    title: "Discovery.",

    category: "SCIENTIFIC INTELLIGENCE",

    description:
      "Identify significant scientific discoveries, technological developments, unresolved questions, and emerging capabilities across the Signal environment.",

    output:
      "Relevant scientific evidence",
  },
  {
    number: "02",

    title: "Understanding.",

    category: "ESSENTIAL PRINCIPLES",

    description:
      "Extract the physical principles, mathematical relationships, causal mechanisms, structural dependencies, and limitations underlying scientific observations.",

    output:
      "Structured scientific principles",
  },
  {
    number: "03",

    title: "Abstraction.",

    category: "TRANSFERABLE KNOWLEDGE",

    description:
      "Separate transferable principles from their original experimental context while preserving the conditions under which those principles remain valid.",

    output:
      "Reusable conceptual structures",
  },
  {
    number: "04",

    title: "Generation.",

    category: "GENERATIVE CREATION",

    description:
      "Transform scientific principles into spatial objects, structural diagrams, mathematical representations, and computational simulations.",

    output:
      "Inspectable creation objects",
  },
  {
    number: "05",

    title: "Synthesis.",

    category: "CROSS-DOMAIN CREATION",

    description:
      "Explore compatible relationships between scientific domains and combine their underlying mechanisms into new structural and functional possibilities.",

    output:
      "Original design candidates",
  },
  {
    number: "06",

    title: "Evaluation.",

    category: "CRITICAL CORRECTABILITY",

    description:
      "Distinguish supported knowledge from conjecture, identify unresolved constraints, and establish the evidence required for further verification.",

    output:
      "Explicit verification requirements",
  },
] as const;

/* ==========================================================
   03. GENERATIVE CAPABILITIES
========================================================== */

const GENERATIVE_CAPABILITIES = [
  {
    id: "spatial",

    number: "01",

    title: "Spatial Objects.",

    category: "THREE-DIMENSIONAL CREATION",

    description:
      "Represent scientific and technological structures as inspectable spatial objects whose geometry, scale, components, and relationships can be examined and reconstructed.",

    examples: [
      "Molecular and crystalline structures",
      "Mechanical and energy systems",
      "Planetary and orbital architectures",
      "Biological and computational structures",
    ],
  },
  {
    id: "diagram",

    number: "02",

    title: "Structural Diagrams.",

    category: "RELATIONAL CREATION",

    description:
      "Express the causal, functional, informational, and physical relationships that determine how complex scientific and engineered systems operate.",

    examples: [
      "Causal relationships",
      "Energy and material flows",
      "System dependencies",
      "Information and control architectures",
    ],
  },
  {
    id: "simulation",

    number: "03",

    title: "Dynamic Simulations.",

    category: "COMPUTATIONAL CREATION",

    description:
      "Explore the behavior of mathematical and physical models under changing conditions, explicit assumptions, and independently inspectable parameters.",

    examples: [
      "Orbital and mechanical dynamics",
      "Thermal and energy transfer",
      "Wave and field behavior",
      "System evolution and stability",
    ],
  },
  {
    id: "synthesis",

    number: "04",

    title: "Synthetic Creations.",

    category: "CROSS-DOMAIN INVENTION",

    description:
      "Combine compatible structures, mechanisms, and scientific principles into original hypotheses, functional architectures, and candidate inventions.",

    examples: [
      "Integrated scientific instruments",
      "Novel engineering architectures",
      "Adaptive infrastructure",
      "Civilizational system concepts",
    ],
  },
] as const;

/* ==========================================================
   04. CAPABILITY TRANSFER

   Integration destinations.

   These links represent architectural
   relationships, not completed automatic
   transfer mechanisms.

========================================================== */

const CAPABILITY_DESTINATIONS = [
  {
    name: "Aetherion",

    category: "PHYSICAL REALIZATION",

    description:
      "Translate creation candidates into experimental questions, prototypes, physical systems, and measurable realization pathways.",

    href: "/aetherion/",
  },
  {
    name: "Framework",

    category: "ENGINEERING INTELLIGENCE",

    description:
      "Examine mathematical consistency, physical constraints, system architecture, reliability, safety, and engineering feasibility.",

    href: "/framework/",
  },
  {
    name: "Episteme",

    category: "SCIENTIFIC INTELLIGENCE",

    description:
      "Deepen scientific understanding, examine causal explanations, challenge assumptions, and explore unresolved knowledge.",

    href: "/episteme-dialogue/",
  },
] as const;

/* ==========================================================
   05. ARCHIVE POLICY

   Founder-managed through source control.

   No browser-side publication authority.
   No automatic deletion of founder assets.

   Actual archive enforcement will be
   implemented in the Genesis Core.

========================================================== */

const ARCHIVE_POLICY = {
  spaceLimit: 5,

  archiveLimit: 100,

  authority: "Founder",

  management: "Source-controlled",

  automaticOverwrite: false,
} as const;

/* ==========================================================
   06. FOUNDATION STATUS
========================================================== */

const FOUNDATION_STATUS = [
  {
    label: "Autonomous Creation Architecture",

    status: "DEFINED",
  },
  {
    label: "Signal Intelligence Engine",

    status: "AWAITING INTEGRATION",
  },
  {
    label: "Generative Object Engine",

    status: "AWAITING INTEGRATION",
  },
  {
    label: "Daily Generation Pipeline",

    status: "AWAITING INTEGRATION",
  },
  {
    label: "Founder Creation Archive",

    status: "AWAITING INTEGRATION",
  },
  {
    label: "Cross-domain Composition",

    status: "AWAITING INTEGRATION",
  },
] as const;

/* ==========================================================
   07. GENESIS PAGE
========================================================== */

export default function GenesisPage() {
  const records =
    getPublishedGenesisRecords();

  return (
    <main
      id="genesis-top"
      className="an-genesis-page an-genesis-autonomous"
    >

      <div
        className="an-genesis-page__environment"
        aria-hidden="true"
      />

      <div className="an-genesis-page__container">

        {/* ================================================
            NAVIGATION
        ================================================ */}

        <nav
          className="an-genesis-page__navigation"
          aria-label="Genesis navigation"
        >
          <Link href="/home/#archenova-genesis">
            ← ArcheNova Space
          </Link>

          <span>GENESIS</span>
        </nav>

        {/* ================================================
            GENESIS IDENTITY
        ================================================ */}

        <header className="an-genesis-page__hero">

          <GenesisSymbol />

          <p className="an-genesis__eyebrow">
            ARCHENOVA / AUTONOMOUS CREATION
          </p>

          <h1>Genesis.</h1>

          <p className="an-genesis__statement">
            The Origin of New Possibilities.
          </p>

          <div
            className="an-genesis__rule"
            aria-hidden="true"
          />

          <p className="an-genesis__lead">
            An autonomous creation architecture
            designed to extend the scientific,
            intellectual, and constructive activity
            of the founder.
          </p>

          <p className="an-genesis-auto__hero-secondary">
            Transforming scientific discovery into
            original principles, spatial structures,
            computational models, and new possibilities
            for civilization.
          </p>

          <div className="an-genesis-auto__identity">

            <span>
              SCIENTIFIC DISCOVERY
            </span>

            <span aria-hidden="true">
              ·
            </span>

            <span>
              AUTONOMOUS CREATION
            </span>

            <span aria-hidden="true">
              ·
            </span>

            <span>
              CIVILIZATION
            </span>

          </div>

          <div className="an-genesis-auto__foundation-label">

            <span
              className="an-genesis-auto__status-dot"
              aria-hidden="true"
            />

            AUTONOMOUS ARCHITECTURE / FOUNDATION

          </div>

        </header>

        {/* ================================================
            INTERNAL NAVIGATION
        ================================================ */}

        <nav
          className="an-genesis-auto__navigation"
          aria-label="Genesis sections"
        >

          <a href="#genesis-architecture">
            Architecture
          </a>

          <a href="#genesis-founder-activity">
            Founder Activity
          </a>

          <a href="#genesis-daily">
            Daily Genesis
          </a>

          <a href="#genesis-generation">
            Creation
          </a>

          <a href="#genesis-founder-archive">
            Archive
          </a>

          <a href="#genesis-founder-workspace">
            Workspace
          </a>

          <a href="#genesis-transfer">
            Integration
          </a>

        </nav>

        {/* ================================================
            AUTONOMOUS CIVILIZATION ARCHITECTURE
        ================================================ */}

        <section
          id="genesis-architecture"
          className="an-genesis-auto__section"
          aria-labelledby="genesis-architecture-title"
        >

          <p className="an-genesis__eyebrow">
            CIVILIZATION CREATION ARCHITECTURE
          </p>

          <h2 id="genesis-architecture-title">
            From Discovery to Civilization.
          </h2>

          <p className="an-genesis-auto__lead">
            Scientific knowledge becomes a source
            of new possibilities when its underlying
            principles can be understood, reconstructed,
            combined, tested, and transformed into
            independently correctable capabilities.
          </p>

          <div className="an-genesis-auto__architecture">

            <div className="an-genesis-auto__architecture-node">

              <span>
                SCIENTIFIC INPUT
              </span>

              <h3>Signal</h3>

              <p>
                Scientific and Technological Discovery
              </p>

            </div>

            <div
              className="an-genesis-auto__connector"
              aria-hidden="true"
            />

            <div
              className="
                an-genesis-auto__architecture-node
                an-genesis-auto__architecture-node--genesis
              "
            >

              <span>
                AUTONOMOUS FOUNDER ACTIVITY
              </span>

              <h3>Genesis</h3>

              <p>
                Understand · Generate · Synthesize · Create
              </p>

              <div className="an-genesis-auto__architecture-tags">

                <span>Spatial Objects</span>

                <span>Structural Diagrams</span>

                <span>Dynamic Simulations</span>

                <span>Original Concepts</span>

              </div>

            </div>

            <div
              className="an-genesis-auto__connector"
              aria-hidden="true"
            />

            <div className="an-genesis-auto__architecture-branches">

              {CAPABILITY_DESTINATIONS.map((destination) => (

                <Link
                  key={destination.name}
                  href={destination.href}
                  className="an-genesis-auto__architecture-branch"
                >

                  <span>
                    {destination.category}
                  </span>

                  <h3>
                    {destination.name}
                  </h3>

                  <small aria-hidden="true">
                    ↗
                  </small>

                </Link>

              ))}

            </div>

            <div
              className="an-genesis-auto__connector"
              aria-hidden="true"
            />

            <div
              className="
                an-genesis-auto__architecture-node
                an-genesis-auto__architecture-node--oryvanth
              "
            >

              <span>
                CIVILIZATION INTEGRATION
              </span>

              <h3>Oryvanth</h3>

              <p>
                Integrating independently verified
                capabilities into civilization.
              </p>

            </div>

          </div>

        </section>

        {/* ================================================
            AUTONOMOUS FOUNDER ACTIVITY
        ================================================ */}

        <section
          id="genesis-founder-activity"
          className="an-genesis-auto__section"
          aria-labelledby="genesis-founder-activity-title"
        >

          <p className="an-genesis__eyebrow">
            AUTONOMOUS FOUNDER ACTIVITY
          </p>

          <h2 id="genesis-founder-activity-title">
            Creation Beyond Continuous Presence.
          </h2>

          <p className="an-genesis-auto__lead">
            Genesis is designed to extend the
            founder&apos;s creative process beyond
            the limits of continuous manual activity.
            Its purpose is not to replace the founder,
            but to computationally express the
            principles through which new knowledge,
            structures, and possibilities emerge.
          </p>

          <div className="an-genesis-auto__activity-grid">

            {FOUNDER_ACTIVITIES.map((activity) => (

              <article
                key={activity.number}
                className="an-genesis-auto__glass an-genesis-auto__activity"
              >

                <div className="an-genesis-auto__card-header">

                  <span className="an-genesis__number">
                    {activity.number}
                  </span>

                  <span className="an-genesis-auto__category">
                    {activity.category}
                  </span>

                </div>

                <h3>{activity.title}</h3>

                <p>{activity.description}</p>

                <div className="an-genesis-auto__output">

                  <span>
                    INTENDED OUTPUT
                  </span>

                  <p>
                    {activity.output}
                  </p>

                </div>

              </article>

            ))}

          </div>

        </section>

        {/* ================================================
            DAILY GENESIS

            Reserved integration surface.

            Future generated objects will be
            connected here through the
            server-side Genesis generation
            pipeline.

        ================================================ */}

        <section
          id="genesis-daily"
          className="an-genesis-auto__section"
          aria-labelledby="genesis-daily-title"
        >

          <p className="an-genesis__eyebrow">
            CONTINUOUS GENERATIVE EXPLORATION
          </p>

          <h2 id="genesis-daily-title">
            Daily Genesis.
          </h2>

          <p className="an-genesis-auto__lead">
            A continuously renewable creation
            environment designed to transform
            incoming scientific Signals into
            inspectable structures, models,
            simulations, and original concepts.
          </p>

          <div className="an-genesis-auto__glass an-genesis-auto__generation-surface">

            <div
              className="an-genesis-auto__orbital-symbol"
              aria-hidden="true"
            >

              <span />

              <span />

              <span />

              <i />

            </div>

            <p className="an-genesis-auto__category">
              GENERATIVE ENVIRONMENT
            </p>

            <h3>
              Awaiting First Generation.
            </h3>

            <p>
              The autonomous creation environment
              has been defined. Generated scientific
              objects will appear here after the
              Signal intelligence and generation
              engines are connected.
            </p>

            <div className="an-genesis-auto__foundation-label">

              GENERATION ENGINE NOT YET CONNECTED

            </div>

          </div>

        </section>

        {/* ================================================
            GENERATIVE CREATION CAPABILITIES
        ================================================ */}

        <section
          id="genesis-generation"
          className="an-genesis-auto__section"
          aria-labelledby="genesis-generation-title"
        >

          <p className="an-genesis__eyebrow">
            GENERATIVE CREATION
          </p>

          <h2 id="genesis-generation-title">
            Knowledge Becomes Structure.
          </h2>

          <p className="an-genesis-auto__lead">
            Scientific information is not the final
            product. Genesis is designed to transform
            knowledge into structures that can be
            examined, reconstructed, combined,
            and subjected to independent verification.
          </p>

          <div className="an-genesis-auto__capability-grid">

            {GENERATIVE_CAPABILITIES.map((capability) => (

              <article
                key={capability.id}
                className="an-genesis-auto__glass an-genesis-auto__capability"
              >

                <div className="an-genesis-auto__card-header">

                  <span className="an-genesis__number">
                    {capability.number}
                  </span>

                  <span className="an-genesis-auto__category">
                    {capability.category}
                  </span>

                </div>

                {/* Abstract capability symbol */}

                <div
                  className="an-genesis-auto__visual"
                  aria-hidden="true"
                >

                  <svg
                    viewBox="0 0 240 140"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.8"
                  >

                    {capability.id === "spatial" && (

                      <g>

                        <path
                          d="M120 16 L180 48 L180 98 L120 126 L60 98 L60 48 Z"
                        />

                        <path
                          d="M60 48 L120 80 L180 48 M120 80 V126 M120 16 V80"
                        />

                        <path
                          d="M60 98 L120 66 L180 98"
                          opacity=".35"
                        />

                        <ellipse
                          cx="120"
                          cy="71"
                          rx="100"
                          ry="29"
                          transform="rotate(-18 120 71)"
                          opacity=".3"
                        />

                        <circle
                          cx="120"
                          cy="80"
                          r="3"
                          fill="currentColor"
                        />

                      </g>

                    )}

                    {capability.id === "diagram" && (

                      <g>

                        <path
                          d="M120 20 L45 65 L120 115 L195 65 Z"
                        />

                        <path
                          d="M120 20 V115 M45 65 H195"
                        />

                        <path
                          d="M45 65 L25 105 M195 65 L215 105"
                          opacity=".4"
                        />

                        {[
                          [120, 20],
                          [45, 65],
                          [120, 65],
                          [195, 65],
                          [120, 115],
                          [25, 105],
                          [215, 105],
                        ].map(([x, y], index) => (

                          <circle
                            key={index}
                            cx={x}
                            cy={y}
                            r="4"
                            fill="#111418"
                          />

                        ))}

                      </g>

                    )}

                    {capability.id === "simulation" && (

                      <g>

                        <path
                          d="M22 18 V118 H222"
                          opacity=".45"
                        />

                        <path
                          d="M22 43 H222 M22 68 H222 M22 93 H222 M72 18 V118 M122 18 V118 M172 18 V118"
                          opacity=".12"
                        />

                        <path
                          d="M22 101 C55 101 65 30 100 30 S150 98 176 63 S205 30 222 20"
                        />

                        <path
                          d="M22 106 C60 92 75 70 105 78 S166 50 222 44"
                          opacity=".35"
                        />

                        <path
                          d="M22 109 C80 108 145 84 222 65"
                          strokeDasharray="3 5"
                          opacity=".3"
                        />

                      </g>

                    )}

                    {capability.id === "synthesis" && (

                      <g>

                        <ellipse
                          cx="120"
                          cy="70"
                          rx="91"
                          ry="27"
                        />

                        <ellipse
                          cx="120"
                          cy="70"
                          rx="91"
                          ry="27"
                          transform="rotate(60 120 70)"
                        />

                        <ellipse
                          cx="120"
                          cy="70"
                          rx="91"
                          ry="27"
                          transform="rotate(-60 120 70)"
                        />

                        <circle
                          cx="120"
                          cy="70"
                          r="17"
                          opacity=".6"
                        />

                        <circle
                          cx="120"
                          cy="70"
                          r="4"
                          fill="currentColor"
                        />

                      </g>

                    )}

                  </svg>

                </div>

                <h3>{capability.title}</h3>

                <p>{capability.description}</p>

                <ul className="an-genesis-auto__examples">

                  {capability.examples.map((example) => (

                    <li key={example}>
                      {example}
                    </li>

                  ))}

                </ul>

                <span className="an-genesis-auto__category">

                  CAPABILITY DEFINITION

                </span>

              </article>

            ))}

          </div>

        </section>

        {/* ================================================
            FOUNDER ARCHIVE

            Future connection:
            founder-controlled creation snapshots.

            The existing original records
            repository remains independent.

        ================================================ */}

        <section
          id="genesis-founder-archive"
          className="an-genesis-auto__section"
          aria-labelledby="genesis-founder-archive-title"
        >

          <p className="an-genesis__eyebrow">
            FOUNDER-CONTROLLED CREATION ARCHIVE
          </p>

          <h2 id="genesis-founder-archive-title">
            Preserve What Matters.
          </h2>

          <p className="an-genesis-auto__lead">
            Autonomous creation remains renewable.
            Founder-selected creations remain
            intentionally preserved. Daily generation
            must not erase the structures, knowledge,
            and possibilities that the founder has
            chosen to retain.
          </p>

          <div className="an-genesis-auto__archive-grid">

            <article className="an-genesis-auto__glass an-genesis-auto__archive-metric">

              <span className="an-genesis-auto__category">
                AR CHENOVA SPACE
              </span>

              <strong>
                {ARCHIVE_POLICY.spaceLimit}
              </strong>

              <h3>
                Latest Selected Creations.
              </h3>

              <p>
                The most recent founder-selected
                creations are intended to appear
                within ArcheNova Space.
              </p>

            </article>

            <article className="an-genesis-auto__glass an-genesis-auto__archive-metric">

              <span className="an-genesis-auto__category">
                GENESIS ARCHIVE
              </span>

              <strong>
                {ARCHIVE_POLICY.archiveLimit}
              </strong>

              <h3>
                Preserved Creations.
              </h3>

              <p>
                The dedicated Genesis archive is
                designed to preserve up to one
                hundred founder-selected objects.
              </p>

            </article>

          </div>

          <div className="an-genesis-auto__glass an-genesis-auto__archive-policy">

            <div>

              <span>
                SELECTION AUTHORITY
              </span>

              <strong>
                {ARCHIVE_POLICY.authority}
              </strong>

            </div>

            <div>

              <span>
                MANAGEMENT
              </span>

              <strong>
                {ARCHIVE_POLICY.management}
              </strong>

            </div>

            <div>

              <span>
                AUTOMATIC OVERWRITE
              </span>

              <strong>
                {ARCHIVE_POLICY.automaticOverwrite
                  ? "Permitted"
                  : "Prohibited"}
              </strong>

            </div>

          </div>

          <div className="an-genesis-auto__glass an-genesis-auto__empty">

            <span aria-hidden="true">
              ◈
            </span>

            <h3>
              Awaiting Archive Integration.
            </h3>

            <p>
              Founder-selected creation snapshots
              will appear here after the
              source-controlled archive is connected.
            </p>

          </div>

        </section>

        {/* ================================================
            FOUNDER CREATION WORKSPACE

            Existing workspace preserved.

            Future composition engines will
            extend this environment without
            removing existing functionality.

        ================================================ */}

        <section
          id="genesis-founder-workspace"
          className="an-genesis-auto__section"
          aria-labelledby="genesis-founder-workspace-title"
        >

          <p className="an-genesis__eyebrow">
            FOUNDER CREATION ENVIRONMENT
          </p>

          <h2 id="genesis-founder-workspace-title">
            Create Beyond Existing Structures.
          </h2>

          <p className="an-genesis-auto__lead">
            Autonomous creation expands the field
            of possibilities. The founder retains
            the authority to select, challenge,
            reconstruct, and combine those
            possibilities into new original creations.
          </p>

          <div className="an-genesis-auto__composition">

            {[
              "Select",
              "Combine",
              "Reconstruct",
              "Evaluate",
              "Create",
            ].map((operation, index) => (

              <div
                key={operation}
                className="an-genesis-auto__composition-step"
              >

                <span>
                  {String(index + 1).padStart(2, "0")}
                </span>

                <strong>
                  {operation}
                </strong>

              </div>

            ))}

          </div>

          <p className="an-genesis-auto__note">
            Object composition is a future integration.
            The existing Genesis workspace remains
            available below.
          </p>

        </section>

        <GenesisWorkspace />

        {/* ================================================
            CAPABILITY TRANSFER
        ================================================ */}

        <section
          id="genesis-transfer"
          className="an-genesis-auto__section"
          aria-labelledby="genesis-transfer-title"
        >

          <p className="an-genesis__eyebrow">
            CAPABILITY TRANSFER
          </p>

          <h2 id="genesis-transfer-title">
            Creation Becomes Capability.
          </h2>

          <p className="an-genesis-auto__lead">
            Genesis originates new possibilities.
            Their scientific meaning, engineering
            feasibility, and physical realization
            require independent examination before
            integration into Oryvanth Civilization.
          </p>

          <div className="an-genesis-auto__transfer-grid">

            {CAPABILITY_DESTINATIONS.map((destination) => (

              <article
                key={destination.name}
                className="an-genesis-auto__glass an-genesis-auto__transfer"
              >

                <span className="an-genesis-auto__category">
                  {destination.category}
                </span>

                <h3>
                  {destination.name}
                </h3>

                <p>
                  {destination.description}
                </p>

                <Link
                  href={destination.href}
                  className="an-genesis-auto__transfer-link"
                >

                  Explore Environment

                  <span aria-hidden="true">
                    ↗
                  </span>

                </Link>

              </article>

            ))}

          </div>

          <div className="an-genesis-auto__glass an-genesis-auto__civilization">

            <p className="an-genesis__eyebrow">
              CIVILIZATION INTEGRATION
            </p>

            <h3>
              Oryvanth.
            </h3>

            <p>
              The integration of independently
              examined capabilities into a coherent,
              correctable, and enduring civilization.
            </p>

          </div>

        </section>

        {/* ================================================
            FOUNDATIONAL CONSTITUTION

            Original principles preserved.

        ================================================ */}

        <section
          className="an-genesis-page__principles"
          aria-labelledby="genesis-principles-title"
        >

          <p className="an-genesis__eyebrow">
            FOUNDATIONAL CONSTITUTION
          </p>

          <h2 id="genesis-principles-title">
            Principles of Creation.
          </h2>

          <div className="an-genesis-page__principle-grid">

            {CREATION_PRINCIPLES.map((principle) => (

              <article
                key={principle.number}
                className="an-genesis__capability"
              >

                <span className="an-genesis__number">
                  {principle.number}
                </span>

                <h3>{principle.title}</h3>

                <p>{principle.description}</p>

              </article>

            ))}

          </div>

        </section>

        {/* ================================================
            ORIGINAL KNOWLEDGE REPOSITORY

            Existing records and data
            contracts remain unchanged.

        ================================================ */}

        <section
          className="an-genesis-page__repository"
          aria-labelledby="genesis-repository-title"
        >

          <p className="an-genesis__eyebrow">
            ORIGINAL KNOWLEDGE REPOSITORY
          </p>

          <h2 id="genesis-repository-title">
            The Archive of Possibilities.
          </h2>

          <p>
            A persistent record of original intellectual
            creation, its evidence, limitations,
            and development.
          </p>

          <div className="an-genesis-page__repository-count">
            {records.length} PUBLISHED RECORDS
          </div>

          {records.length === 0 ? (

            <div className="an-genesis-page__empty">

              <span aria-hidden="true">◈</span>

              <h3>The Beginning.</h3>

              <p>
                Original creation begins with the unknown.
                No published Genesis records have been
                established yet.
              </p>

            </div>

          ) : (

            <div className="an-genesis-page__records">

              {records.map((record) => (

                <article
                  key={record.id}
                  className="an-genesis__capability"
                >

                  <span className="an-genesis__number">
                    {record.creationType}
                  </span>

                  <h3>{record.title}</h3>

                  <p>{record.content.originalCreation}</p>

                  <p>{record.stage}</p>

                  <small>
                    {record.author} · V{record.version}
                  </small>

                </article>

              ))}

            </div>

          )}

        </section>

        {/* ================================================
            FOUNDATION TRANSPARENCY
        ================================================ */}

        <section
          className="an-genesis-auto__section"
          aria-labelledby="genesis-foundation-title"
        >

          <p className="an-genesis__eyebrow">
            ARCHITECTURAL TRANSPARENCY
          </p>

          <h2 id="genesis-foundation-title">
            Foundation Before Automation.
          </h2>

          <p className="an-genesis-auto__lead">
            Architectural intent must remain distinct
            from operational capability. Genesis
            advances through explicit implementation,
            verification, and correction.
          </p>

          <div className="an-genesis-auto__glass an-genesis-auto__status-panel">

            {FOUNDATION_STATUS.map((item) => (

              <div
                key={item.label}
                className="an-genesis-auto__status-row"
              >

                <span>
                  {item.label}
                </span>

                <small>
                  {item.status}
                </small>

              </div>

            ))}

          </div>

        </section>

        {/* ================================================
            ORIGINAL CIVILIZATION FOOTER
        ================================================ */}

        <footer className="an-genesis-page__footer">

          <span>ARCHENOVA</span>

          <h2>
            Create Beyond the Known.
          </h2>

          <p>
            Observe Reality.
            Discover Principles.
            Create New Possibilities.
          </p>

          <Link
            href="/home/#archenova-genesis"
            className="an-genesis__enter"
          >
            Return to ArcheNova Space
          </Link>

        </footer>

      </div>

      {/* ================================================
          AUTONOMOUS CREATION ENVIRONMENT

          Scoped native CSS.

          Existing Genesis styles remain
          unchanged outside this foundation.

          No client-side dependency required.

      ================================================ */}

      <style>{`

        .an-genesis-autonomous {
          --genesis-auto-text:
            rgba(242,246,249,.92);

          --genesis-auto-secondary:
            rgba(224,234,241,.68);

          --genesis-auto-muted:
            rgba(220,231,239,.48);

          --genesis-auto-border:
            rgba(235,244,251,.10);
        }

        .an-genesis-autonomous
        .an-genesis-auto__hero-secondary {
          width: min(100%,680px);

          margin: 20px auto 0;

          color:
            var(--genesis-auto-secondary);

          font-size:
            clamp(13px,1.3vw,16px);

          font-weight: 350;

          line-height: 1.9;

          text-align: center;
        }

        .an-genesis-auto__identity {
          display: flex;

          flex-wrap: wrap;

          align-items: center;

          justify-content: center;

          gap: 12px;

          margin: 28px auto 0;

          color:
            var(--genesis-auto-muted);

          font-size: 8px;

          font-weight: 550;

          letter-spacing: .15em;

          line-height: 1.8;
        }

        .an-genesis-auto__foundation-label {
          display: flex;

          align-items: center;

          justify-content: center;

          gap: 9px;

          width: fit-content;

          max-width: 100%;

          margin: 24px auto 0;

          padding: 10px 16px;

          border:
            1px solid rgba(235,244,251,.08);

          border-radius: 999px;

          background:
            rgba(0,0,0,.12);

          color:
            var(--genesis-auto-muted);

          font-size: 8px;

          font-weight: 550;

          letter-spacing: .13em;

          line-height: 1.7;

          text-align: center;
        }

        .an-genesis-auto__status-dot {
          width: 5px;

          height: 5px;

          flex: 0 0 5px;

          border-radius: 50%;

          background:
            rgba(225,235,242,.55);
        }

        /* INTERNAL NAVIGATION */

        .an-genesis-auto__navigation {
          display: flex;

          flex-wrap: wrap;

          align-items: center;

          justify-content: center;

          gap: 8px;

          width: 100%;

          margin: 0 auto;

          padding: 16px 0;

          border-top:
            1px solid var(--genesis-auto-border);

          border-bottom:
            1px solid var(--genesis-auto-border);
        }

        .an-genesis-auto__navigation a {
          display: inline-flex;

          align-items: center;

          justify-content: center;

          min-height: 40px;

          padding: 8px 14px;

          border:
            1px solid transparent;

          border-radius: 999px;

          color:
            var(--genesis-auto-secondary);

          font-size: 11px;

          text-decoration: none;

          transition:
            color .25s ease,
            border-color .25s ease,
            background .25s ease;
        }

        /* SECTION ARCHITECTURE */

        .an-genesis-auto__section {
          width: 100%;

          min-width: 0;

          margin:
            clamp(65px,9vw,130px) auto;

          scroll-margin-top: 32px;
        }

        .an-genesis-auto__section > h2 {
          max-width: 900px;

          margin: 14px 0 0;

          color:
            var(--genesis-auto-text);

          font-size:
            clamp(30px,4.6vw,62px);

          font-weight: 280;

          line-height: 1.15;

          letter-spacing: -.045em;

          text-wrap: balance;
        }

        .an-genesis-auto__lead {
          max-width: 760px;

          margin: 20px 0 32px;

          color:
            var(--genesis-auto-secondary);

          font-size:
            clamp(13px,1.2vw,15px);

          font-weight: 350;

          line-height: 1.9;
        }

        /* TRANSPARENT BLACK GLASS */

        .an-genesis-auto__glass {
          position: relative;

          min-width: 0;

          padding:
            clamp(23px,3vw,38px);

          border:
            1px solid var(--genesis-auto-border);

          border-radius: 24px;

          background:
            rgba(0,0,0,.18);

          -webkit-backdrop-filter:
            blur(12px) saturate(100%);

          backdrop-filter:
            blur(12px) saturate(100%);

          box-shadow:
            inset 0 1px 0 rgba(255,255,255,.025),
            0 12px 40px rgba(0,0,0,.10);
        }

        .an-genesis-auto__glass h3 {
          margin: 18px 0 12px;

          color:
            var(--genesis-auto-text);

          font-size:
            clamp(23px,2.6vw,35px);

          font-weight: 300;

          letter-spacing: -.035em;

          line-height: 1.25;
        }

        .an-genesis-auto__glass p {
          color:
            var(--genesis-auto-secondary);

          font-size: 13px;

          font-weight: 350;

          line-height: 1.85;

          overflow-wrap: anywhere;
        }

        .an-genesis-auto__category {
          color:
            var(--genesis-auto-muted);

          font-size: 8px;

          font-weight: 550;

          letter-spacing: .13em;

          line-height: 1.7;
        }

        /* CIVILIZATION ARCHITECTURE */

        .an-genesis-auto__architecture {
          display: flex;

          flex-direction: column;

          align-items: center;

          width: 100%;

          margin-top: 38px;

          padding:
            clamp(24px,5vw,60px);

          border:
            1px solid var(--genesis-auto-border);

          border-radius: 28px;

          background:
            rgba(0,0,0,.12);
        }

        .an-genesis-auto__architecture-node {
          width: min(100%,620px);

          padding:
            clamp(22px,3vw,36px);

          border:
            1px solid rgba(235,244,251,.10);

          border-radius: 20px;

          background:
            rgba(0,0,0,.18);

          text-align: center;
        }

        .an-genesis-auto__architecture-node > span,
        .an-genesis-auto__architecture-branch > span {
          color:
            var(--genesis-auto-muted);

          font-size: 8px;

          font-weight: 550;

          letter-spacing: .15em;

          line-height: 1.8;
        }

        .an-genesis-auto__architecture-node h3 {
          margin: 12px 0;

          color:
            var(--genesis-auto-text);

          font-size:
            clamp(30px,4vw,52px);

          font-weight: 250;

          letter-spacing: -.04em;
        }

        .an-genesis-auto__architecture-node p {
          margin: 0;

          color:
            var(--genesis-auto-secondary);

          font-size: 12px;

          line-height: 1.8;
        }

        .an-genesis-auto__architecture-node--genesis {
          border-color:
            rgba(235,244,251,.19);

          background:
            linear-gradient(
              145deg,
              rgba(255,255,255,.025),
              transparent 70%
            ),
            rgba(0,0,0,.22);

          box-shadow:
            0 0 70px rgba(185,210,230,.025);
        }

        .an-genesis-auto__architecture-node--genesis h3 {
          font-size:
            clamp(42px,6vw,72px);
        }

        .an-genesis-auto__architecture-tags {
          display: flex;

          flex-wrap: wrap;

          justify-content: center;

          gap: 8px;

          margin-top: 22px;
        }

        .an-genesis-auto__architecture-tags span {
          padding: 7px 10px;

          border:
            1px solid rgba(235,244,251,.08);

          border-radius: 999px;

          color:
            var(--genesis-auto-secondary);

          font-size: 10px;
        }

        .an-genesis-auto__connector {
          position: relative;

          width: 1px;

          height: 34px;

          background:
            linear-gradient(
              transparent,
              rgba(235,244,251,.30)
            );
        }

        .an-genesis-auto__connector::after {
          content: "";

          position: absolute;

          bottom: 0;

          left: -2px;

          width: 5px;

          height: 5px;

          border-right:
            1px solid rgba(235,244,251,.40);

          border-bottom:
            1px solid rgba(235,244,251,.40);

          transform: rotate(45deg);
        }

        .an-genesis-auto__architecture-branches {
          display: grid;

          grid-template-columns:
            repeat(3,minmax(0,1fr));

          gap: 12px;

          width: 100%;
        }

        .an-genesis-auto__architecture-branch {
          position: relative;

          display: block;

          min-width: 0;

          padding: 24px 14px;

          border:
            1px solid var(--genesis-auto-border);

          border-radius: 18px;

          background:
            rgba(0,0,0,.18);

          text-align: center;

          text-decoration: none;

          transition:
            border-color .25s ease,
            background .25s ease;
        }

        .an-genesis-auto__architecture-branch h3 {
          margin: 12px 0;

          color:
            var(--genesis-auto-text);

          font-size:
            clamp(19px,2.5vw,30px);

          font-weight: 300;

          overflow-wrap: anywhere;
        }

        .an-genesis-auto__architecture-branch small {
          color:
            var(--genesis-auto-muted);

          font-size: 16px;
        }

        /* FOUNDER ACTIVITY */

        .an-genesis-auto__activity-grid {
          display: grid;

          grid-template-columns:
            repeat(3,minmax(0,1fr));

          gap: 16px;
        }

        .an-genesis-auto__activity {
          display: flex;

          flex-direction: column;
        }

        .an-genesis-auto__card-header {
          display: flex;

          align-items: flex-start;

          justify-content: space-between;

          gap: 12px;
        }

        .an-genesis-auto__card-header
        .an-genesis-auto__category {
          text-align: right;
        }

        .an-genesis-auto__output {
          margin-top: auto;

          padding-top: 20px;
        }

        .an-genesis-auto__output > span {
          display: block;

          padding-top: 16px;

          border-top:
            1px solid var(--genesis-auto-border);

          color:
            var(--genesis-auto-muted);

          font-size: 8px;

          letter-spacing: .13em;
        }

        .an-genesis-auto__output p {
          margin: 8px 0 0;

          color:
            var(--genesis-auto-text);

          font-size: 12px;
        }

        /* DAILY GENERATION */

        .an-genesis-auto__generation-surface {
          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          min-height: 360px;

          padding:
            clamp(30px,6vw,70px);

          text-align: center;
        }

        .an-genesis-auto__generation-surface > p {
          max-width: 530px;
        }

        .an-genesis-auto__orbital-symbol {
          position: relative;

          width: 124px;

          height: 124px;

          margin: 0 auto 28px;
        }

        .an-genesis-auto__orbital-symbol span {
          position: absolute;

          top: 40px;

          left: 4px;

          width: 116px;

          height: 44px;

          border:
            1px solid rgba(235,244,251,.23);

          border-radius: 50%;
        }

        .an-genesis-auto__orbital-symbol span:nth-child(1) {
          transform: rotate(0deg);
        }

        .an-genesis-auto__orbital-symbol span:nth-child(2) {
          transform: rotate(60deg);
        }

        .an-genesis-auto__orbital-symbol span:nth-child(3) {
          transform: rotate(-60deg);
        }

        .an-genesis-auto__orbital-symbol i {
          position: absolute;

          top: 59px;

          left: 59px;

          width: 6px;

          height: 6px;

          border-radius: 50%;

          background:
            rgba(235,244,251,.65);

          box-shadow:
            0 0 24px rgba(235,244,251,.16);
        }

        /* GENERATIVE CAPABILITIES */

        .an-genesis-auto__capability-grid {
          display: grid;

          grid-template-columns:
            repeat(2,minmax(0,1fr));

          gap: 18px;
        }

        .an-genesis-auto__capability {
          display: flex;

          flex-direction: column;
        }

        .an-genesis-auto__visual {
          display: flex;

          align-items: center;

          justify-content: center;

          min-height: 180px;

          margin: 20px 0 4px;

          border:
            1px solid rgba(235,244,251,.055);

          border-radius: 18px;

          background:
            radial-gradient(
              ellipse at center,
              rgba(195,220,240,.025),
              transparent 70%
            ),
            rgba(0,0,0,.10);

          color:
            rgba(216,232,243,.66);
        }

        .an-genesis-auto__visual svg {
          display: block;

          width: min(100%,260px);

          height: auto;

          padding: 15px;
        }

        .an-genesis-auto__examples {
          display: grid;

          gap: 9px;

          margin: 18px 0 24px;

          padding: 18px 0 0;

          border-top:
            1px solid var(--genesis-auto-border);

          list-style: none;
        }

        .an-genesis-auto__examples li {
          position: relative;

          padding-left: 13px;

          color:
            var(--genesis-auto-secondary);

          font-size: 12px;

          line-height: 1.7;
        }

        .an-genesis-auto__examples li::before {
          content: "";

          position: absolute;

          top: .7em;

          left: 0;

          width: 3px;

          height: 3px;

          border-radius: 50%;

          background:
            rgba(235,244,251,.40);
        }

        .an-genesis-auto__capability >
        .an-genesis-auto__category {
          margin-top: auto;
        }

        /* FOUNDER ARCHIVE */

        .an-genesis-auto__archive-grid {
          display: grid;

          grid-template-columns:
            repeat(2,minmax(0,1fr));

          gap: 18px;
        }

        .an-genesis-auto__archive-metric strong {
          display: block;

          margin: 18px 0 8px;

          color:
            var(--genesis-auto-text);

          font-size:
            clamp(65px,9vw,112px);

          font-weight: 220;

          letter-spacing: -.07em;

          line-height: 1;
        }

        .an-genesis-auto__archive-policy {
          display: grid;

          grid-template-columns:
            repeat(3,minmax(0,1fr));

          gap: 24px;

          margin-top: 18px;
        }

        .an-genesis-auto__archive-policy > div {
          display: flex;

          flex-direction: column;

          gap: 10px;

          min-width: 0;
        }

        .an-genesis-auto__archive-policy span {
          color:
            var(--genesis-auto-muted);

          font-size: 8px;

          letter-spacing: .13em;
        }

        .an-genesis-auto__archive-policy strong {
          color:
            var(--genesis-auto-text);

          font-size: 14px;

          font-weight: 400;

          overflow-wrap: anywhere;
        }

        .an-genesis-auto__empty {
          margin-top: 18px;

          padding:
            clamp(35px,5vw,60px);

          text-align: center;
        }

        .an-genesis-auto__empty > span {
          color:
            var(--genesis-auto-muted);

          font-size: 32px;
        }

        .an-genesis-auto__empty p {
          max-width: 500px;

          margin-inline: auto;
        }

        /* FOUNDER COMPOSITION */

        .an-genesis-auto__composition {
          display: grid;

          grid-template-columns:
            repeat(5,minmax(0,1fr));

          gap: 10px;
        }

        .an-genesis-auto__composition-step {
          display: flex;

          flex-direction: column;

          align-items: center;

          justify-content: center;

          gap: 14px;

          min-height: 110px;

          padding: 18px 10px;

          border:
            1px solid var(--genesis-auto-border);

          border-radius: 18px;

          background:
            rgba(0,0,0,.15);

          text-align: center;
        }

        .an-genesis-auto__composition-step span {
          color:
            var(--genesis-auto-muted);

          font-size: 9px;

          letter-spacing: .13em;
        }

        .an-genesis-auto__composition-step strong {
          color:
            var(--genesis-auto-text);

          font-size:
            clamp(13px,1.6vw,19px);

          font-weight: 350;

          overflow-wrap: anywhere;
        }

        .an-genesis-auto__note {
          margin: 18px 0 0;

          color:
            var(--genesis-auto-muted);

          font-size: 11px;

          line-height: 1.8;
        }

        /* CAPABILITY TRANSFER */

        .an-genesis-auto__transfer-grid {
          display: grid;

          grid-template-columns:
            repeat(3,minmax(0,1fr));

          gap: 16px;
        }

        .an-genesis-auto__transfer {
          display: flex;

          flex-direction: column;
        }

        .an-genesis-auto__transfer-link {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 14px;

          margin-top: auto;

          padding-top: 22px;

          color:
            var(--genesis-auto-text);

          font-size: 11px;

          text-decoration: none;
        }

        .an-genesis-auto__transfer-link span {
          font-size: 18px;
        }

        .an-genesis-auto__civilization {
          margin-top: 18px;

          padding:
            clamp(35px,6vw,75px);

          text-align: center;
        }

        .an-genesis-auto__civilization h3 {
          font-size:
            clamp(42px,7vw,86px);

          font-weight: 250;
        }

        .an-genesis-auto__civilization p {
          max-width: 580px;

          margin-inline: auto;
        }

        /* ARCHITECTURAL TRANSPARENCY */

        .an-genesis-auto__status-panel {
          padding:
            clamp(18px,3vw,32px);
        }

        .an-genesis-auto__status-row {
          display: flex;

          align-items: center;

          justify-content: space-between;

          gap: 20px;

          padding: 17px 0;

          border-bottom:
            1px solid rgba(235,244,251,.07);
        }

        .an-genesis-auto__status-row:last-child {
          border-bottom: 0;
        }

        .an-genesis-auto__status-row > span {
          color:
            var(--genesis-auto-secondary);

          font-size: 12px;

          line-height: 1.7;
        }

        .an-genesis-auto__status-row small {
          color:
            var(--genesis-auto-muted);

          font-size: 8px;

          letter-spacing: .1em;

          line-height: 1.7;

          text-align: right;
        }

        /* INTERACTION */

        .an-genesis-auto__navigation a:focus-visible,
        .an-genesis-auto__architecture-branch:focus-visible,
        .an-genesis-auto__transfer-link:focus-visible {
          outline:
            2px solid rgba(235,244,251,.65);

          outline-offset: 4px;
        }

        @media (hover: hover) and (pointer: fine) {

          .an-genesis-auto__navigation a:hover,
          .an-genesis-auto__architecture-branch:hover {
            border-color:
              rgba(235,244,251,.19);

            background:
              rgba(255,255,255,.025);

            color:
              rgba(250,252,254,.96);
          }

          .an-genesis-auto__transfer-link:hover {
            color: #fff;
          }

        }

        /* TABLET */

        @media (max-width: 1000px) {

          .an-genesis-auto__activity-grid {
            grid-template-columns:
              repeat(2,minmax(0,1fr));
          }

          .an-genesis-auto__transfer-grid {
            grid-template-columns:
              repeat(2,minmax(0,1fr));
          }

        }

        /* MOBILE */

        @media (max-width: 700px) {

          .an-genesis-auto__section {
            margin: 68px auto;
          }

          .an-genesis-auto__section > h2 {
            font-size:
              clamp(29px,7.8vw,44px);
          }

          .an-genesis-auto__glass {
            padding: 23px;

            border-radius: 21px;
          }

          .an-genesis-auto__activity-grid,
          .an-genesis-auto__capability-grid,
          .an-genesis-auto__archive-grid,
          .an-genesis-auto__transfer-grid {
            grid-template-columns:
              minmax(0,1fr);

            gap: 13px;
          }

          .an-genesis-auto__architecture {
            padding: 18px;

            border-radius: 23px;
          }

          .an-genesis-auto__architecture-branches {
            grid-template-columns:
              minmax(0,1fr);

            gap: 9px;
          }

          .an-genesis-auto__architecture-branch {
            padding: 18px;
          }

          .an-genesis-auto__architecture-branch h3 {
            font-size: 25px;
          }

          .an-genesis-auto__archive-policy {
            grid-template-columns:
              minmax(0,1fr);

            gap: 20px;
          }

          .an-genesis-auto__composition {
            grid-template-columns:
              repeat(2,minmax(0,1fr));
          }

          .an-genesis-auto__composition-step:last-child {
            grid-column: 1 / -1;
          }

          .an-genesis-auto__generation-surface {
            min-height: 330px;
          }

          .an-genesis-auto__navigation {
            gap: 4px;
          }

          .an-genesis-auto__navigation a {
            padding: 8px 10px;

            font-size: 10px;
          }

          .an-genesis-auto__identity {
            gap: 8px;

            font-size: 7px;
          }

          .an-genesis-auto__status-row {
            align-items: flex-start;

            gap: 12px;
          }

          .an-genesis-auto__status-row > span {
            flex: 1;
          }

          .an-genesis-auto__status-row small {
            max-width: 105px;
          }

        }

        @media (prefers-reduced-motion: reduce) {

          .an-genesis-auto__navigation a,
          .an-genesis-auto__architecture-branch {
            transition: none;
          }

        }

      `}</style>

    </main>
  );
}

/* ==========================================================
   ARCHITECTURAL BOUNDARY

   Stage 01 defines the autonomous
   creation environment.

   No automatic generation, simulation,
   archive enforcement, or capability
   transfer is claimed to be operational
   until its corresponding engine has
   been implemented and verified.

   Founder authority remains independent.

   Generated possibility remains distinct
   from demonstrated physical capability.

   Reality retains veto.

========================================================== */