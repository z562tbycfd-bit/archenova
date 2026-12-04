"use client";

import Link from "next/link";
import { useId } from "react";

/* ==========================================================
   ARCHENOVA / GENESIS

   INTEGRATED ORIGINAL CREATION ENVIRONMENT

   The Origin of New Possibilities.

   Integrated components:

   - GenesisSymbol
   - GenesisEntrance

   Shared environments:

   - ArcheNova HOME
   - Independent Genesis page

   Design principles:

   - Independent intellectual creation
   - Obsidian glass aesthetics
   - Living symbolic architecture
   - Responsive presentation
   - Reduced-motion compatibility
   - No external image dependency

   CSS ownership:
   styles/globals.css

========================================================== */


/* ==========================================================
   GENESIS / STELLAR ENVIRONMENT
========================================================== */

const STARS = Array.from(
  { length: 96 },
  (_, index) => ({
    x: (index * 137.508) % 360,
    y: (index * 79.731) % 320,
    radius: index % 8 === 0 ? 1 : 0.45,
    opacity: 0.12 + (index % 6) * 0.08,
  }),
);


/* ==========================================================
   GENESIS / LIVING SYMBOL

   The emergence of new possibilities
   from fundamental structures.

   Shared by:

   - GenesisEntrance
   - /genesis/

   Unique SVG identifiers prevent collisions
   between multiple symbol instances.

========================================================== */

export function GenesisSymbol() {
  const id = useId();

  const ambientId = `${id}-ambient`;
  const surfaceId = `${id}-surface`;
  const coreId = `${id}-core`;

  return (
    <div
      className="an-genesis-symbol"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 360 320"
        className="an-genesis-symbol__svg"
        xmlns="http://www.w3.org/2000/svg"
      >

        {/* ==============================================
            SYMBOL MATERIALS
        ============================================== */}

        <defs>
          <radialGradient id={ambientId}>
            <stop
              offset="0%"
              stopColor="#999999"
              stopOpacity="0.23"
            />

            <stop
              offset="45%"
              stopColor="#333333"
              stopOpacity="0.12"
            />

            <stop
              offset="100%"
              stopColor="#000000"
              stopOpacity="0"
            />
          </radialGradient>

          <radialGradient
            id={surfaceId}
            cx="32%"
            cy="25%"
          >
            <stop
              offset="0%"
              stopColor="#454545"
            />

            <stop
              offset="45%"
              stopColor="#171717"
            />

            <stop
              offset="100%"
              stopColor="#030303"
            />
          </radialGradient>

          <radialGradient id={coreId}>
            <stop
              offset="0%"
              stopColor="#b0b0b0"
            />

            <stop
              offset="35%"
              stopColor="#555555"
            />

            <stop
              offset="100%"
              stopColor="#080808"
            />
          </radialGradient>
        </defs>


        {/* ==============================================
            DEEP SPACE
        ============================================== */}

        <circle
          cx="180"
          cy="160"
          r="155"
          fill={`url(#${ambientId})`}
        />

        <g className="an-genesis-symbol__stars">
          {STARS.map((star, index) => (
            <circle
              key={index}
              cx={star.x}
              cy={star.y}
              r={star.radius}
              opacity={star.opacity}
              fill="#b0b0b0"
            />
          ))}
        </g>


        {/* ==============================================
            FUNDAMENTAL COORDINATE STRUCTURE
        ============================================== */}

        <g
          fill="none"
          stroke="#777777"
          strokeWidth="0.5"
          opacity="0.28"
        >
          {[66, 88, 112, 140].map((radius) => (
            <circle
              key={radius}
              cx="180"
              cy="160"
              r={radius}
            />
          ))}
        </g>


        {/* ==============================================
            PRIMARY POSSIBILITY ORBITS
        ============================================== */}

        <g className="
          an-genesis-symbol__orbit
          an-genesis-symbol__orbit--primary
        ">
          <ellipse
            cx="180"
            cy="160"
            rx="142"
            ry="38"
            transform="rotate(-35 180 160)"
            fill="none"
            stroke="#a0a0a0"
            strokeWidth="0.7"
            opacity="0.52"
          />

          <ellipse
            cx="180"
            cy="160"
            rx="126"
            ry="46"
            transform="rotate(35 180 160)"
            fill="none"
            stroke="#777777"
            strokeWidth="0.6"
            opacity="0.42"
          />

          <circle
            cx="296"
            cy="78"
            r="2.2"
            fill="#b8b8b8"
          />
        </g>


        {/* ==============================================
            SECONDARY POSSIBILITY ORBITS
        ============================================== */}

        <g className="
          an-genesis-symbol__orbit
          an-genesis-symbol__orbit--secondary
        ">
          <ellipse
            cx="180"
            cy="160"
            rx="138"
            ry="30"
            transform="rotate(85 180 160)"
            fill="none"
            stroke="#888888"
            strokeWidth="0.65"
            opacity="0.46"
          />

          <ellipse
            cx="180"
            cy="160"
            rx="112"
            ry="55"
            transform="rotate(-12 180 160)"
            fill="none"
            stroke="#777777"
            strokeWidth="0.6"
            opacity="0.35"
          />
        </g>


        {/* ==============================================
            ORIGINAL STRUCTURE

            The emergence of an original creation
            from interconnected fundamental principles.
        ============================================== */}

        <g className="an-genesis-symbol__structure">

          <circle
            cx="180"
            cy="160"
            r="51"
            fill={`url(#${surfaceId})`}
            stroke="#777777"
            strokeWidth="0.7"
          />

          {Array.from(
            { length: 12 },
            (_, index) => {
              const angle =
                (index * Math.PI) / 6;

              const x =
                180 + Math.cos(angle) * 88;

              const y =
                160 + Math.sin(angle) * 88;

              return (
                <g key={index}>
                  <line
                    x1="180"
                    y1="160"
                    x2={x}
                    y2={y}
                    stroke="#888888"
                    strokeWidth="0.6"
                    opacity="0.32"
                  />

                  <circle
                    cx={x}
                    cy={y}
                    r="1.8"
                    fill="#b0b0b0"
                    opacity="0.75"
                  />
                </g>
              );
            },
          )}

          <path
            d="
              M180 131
              L205 145
              L205 175
              L180 189
              L155 175
              L155 145
              Z

              M180 131
              L180 160
              L205 175

              M180 160
              L155 175
            "
            fill="#0b0b0b"
            stroke="#b0b0b0"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />


          {/* ============================================
              LIVING CREATION CORE
          ============================================ */}

          <circle
            className="an-genesis-symbol__core"
            cx="180"
            cy="160"
            r="10"
            fill={`url(#${coreId})`}
            stroke="#999999"
            strokeWidth="0.5"
          />

          <circle
            cx="180"
            cy="160"
            r="2.2"
            fill="#d0d0d0"
          />

        </g>

      </svg>
    </div>
  );
}


/* ==========================================================
   GENESIS / CREATION CAPABILITIES
========================================================== */

const GENESIS_CAPABILITIES = [
  {
    number: "01",

    title: "Principle Discovery",

    description:
      "Explore the fundamental structures underlying reality.",
  },
  {
    number: "02",

    title: "Knowledge Synthesis",

    description:
      "Connect knowledge across scientific and technological boundaries.",
  },
  {
    number: "03",

    title: "Original Creation",

    description:
      "Develop original hypotheses, models, inventions, and principles.",
  },
  {
    number: "04",

    title: "Reality Validation",

    description:
      "Expose every creation to evidence, experimentation, and correction.",
  },
  {
    number: "05",

    title: "Possibility Architecture",

    description:
      "Translate validated principles into new possibilities for civilization.",
  },
] as const;


/* ==========================================================
   GENESIS / HOME ENTRANCE

   Independent Original Creation Environment.

   Positioned between:

   Observatory
       ↓
   Genesis
       ↓
   Architecture

========================================================== */

export default function GenesisEntrance() {
  return (
    <div className="an-genesis__entrance">

        <header className="an-genesis__intro">

        <p className="an-genesis__eyebrow">
          ARCHENOVA ORIGINAL CREATION ENVIRONMENT
        </p>

         </header>

      {/* ==============================================
          LIVING GENESIS SYMBOL
      ============================================== */}

      <GenesisSymbol />


      {/* ==============================================
          GENESIS IDENTITY
      ============================================== */}

      <header className="an-genesis__intro">

        <h2 id="an-genesis-home-title">
          Genesis.
        </h2>

        <p className="an-genesis__statement">
          The Origin of New Possibilities.
        </p>

        <div
          className="an-genesis__rule"
          aria-hidden="true"
        />

        <p className="an-genesis__lead">
          Beyond the boundaries of existing knowledge —
          creating original principles, testable hypotheses,
          and new possibilities for civilization.
        </p>

      </header>


      {/* ==============================================
          ORIGINAL CREATION CAPABILITIES
      ============================================== */}

      <div className="an-genesis__capabilities">

        {GENESIS_CAPABILITIES.map((item) => (
          <article
            key={item.number}
            className="an-genesis__capability"
          >

            <span className="an-genesis__number">
              {item.number}
            </span>

            <h3>{item.title}</h3>

            <p>{item.description}</p>

          </article>
        ))}

      </div>


      {/* ==============================================
          KNOWLEDGE → CREATION → POSSIBILITY
      ============================================== */}

      <div className="an-genesis__transition">

        <span>KNOWLEDGE</span>

        <span aria-hidden="true">→</span>

        <span>CREATION</span>

        <span aria-hidden="true">→</span>

        <span>POSSIBILITY</span>

      </div>


      {/* ==============================================
          INDEPENDENT GENESIS ENVIRONMENT
      ============================================== */}

      <Link
        href="/genesis/"
        className="an-genesis__enter"
      >

        <span>Enter Genesis</span>

        <span aria-hidden="true">↗</span>

      </Link>


      {/* ==============================================
          GENESIS SIGNATURE
      ============================================== */}

      <footer className="an-genesis__signature">
        INDEPENDENT THOUGHT · ORIGINAL CREATION
      </footer>

    </div>
  );
}