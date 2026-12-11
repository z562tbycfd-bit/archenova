"use client";

import Link from "next/link";
import { useId } from "react";

/* ==========================================================
   ARCHENOVA / GENESIS

   AUTONOMOUS FOUNDER ACTIVITY

   Optical architecture:
   - Translucent black
   - Fine structural lines
   - Subtle illumination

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
    radius: index % 8 === 0 ? 0.7 : 0.35,
    opacity: 0.08 + (index % 6) * 0.035,
  }),
);


/* ==========================================================
   GENESIS / LIVING SYMBOL

   Translucent black.
   Fine geometry.
   Quiet structural depth.

   Shared by:
   - GenesisEntrance
   - /genesis/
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
            TRANSLUCENT MATERIALS
        ============================================== */}

        <defs>

          <radialGradient id={ambientId}>

            <stop
              offset="0%"
              stopColor="#555555"
              stopOpacity="0.10"
            />

            <stop
              offset="45%"
              stopColor="#222222"
              stopOpacity="0.055"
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
              stopColor="#383838"
              stopOpacity="0.24"
            />

            <stop
              offset="45%"
              stopColor="#141414"
              stopOpacity="0.18"
            />

            <stop
              offset="100%"
              stopColor="#000000"
              stopOpacity="0.10"
            />

          </radialGradient>


          <radialGradient id={coreId}>

            <stop
              offset="0%"
              stopColor="#888888"
              stopOpacity="0.36"
            />

            <stop
              offset="35%"
              stopColor="#333333"
              stopOpacity="0.22"
            />

            <stop
              offset="100%"
              stopColor="#000000"
              stopOpacity="0.10"
            />

          </radialGradient>

        </defs>


        {/* ==============================================
            QUIET STELLAR ENVIRONMENT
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
              fill="#aaaaaa"
            />
          ))}

        </g>


        {/* ==============================================
            FUNDAMENTAL COORDINATE STRUCTURE
        ============================================== */}

        <g
          fill="none"
          stroke="#999999"
          strokeWidth="0.3"
          opacity="0.18"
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
            PRIMARY ORBITS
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
            stroke="#b0b0b0"
            strokeWidth="0.4"
            opacity="0.48"
          />

          <ellipse
            cx="180"
            cy="160"
            rx="126"
            ry="46"
            transform="rotate(35 180 160)"
            fill="none"
            stroke="#999999"
            strokeWidth="0.35"
            opacity="0.35"
          />

          <circle
            cx="296"
            cy="78"
            r="1.3"
            fill="#b0b0b0"
            opacity="0.65"
          />

        </g>


        {/* ==============================================
            SECONDARY ORBITS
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
            stroke="#a0a0a0"
            strokeWidth="0.35"
            opacity="0.40"
          />

          <ellipse
            cx="180"
            cy="160"
            rx="112"
            ry="55"
            transform="rotate(-12 180 160)"
            fill="none"
            stroke="#888888"
            strokeWidth="0.3"
            opacity="0.28"
          />

        </g>


        {/* ==============================================
            TRANSLUCENT ORIGINAL STRUCTURE
        ============================================== */}

        <g className="an-genesis-symbol__structure">

          <circle
            cx="180"
            cy="160"
            r="51"
            fill={`url(#${surfaceId})`}
            stroke="#999999"
            strokeWidth="0.4"
            strokeOpacity="0.36"
          />


          {/* STRUCTURAL CONNECTIONS */}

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
                    stroke="#999999"
                    strokeWidth="0.3"
                    opacity="0.20"
                  />

                  <circle
                    cx={x}
                    cy={y}
                    r="1.1"
                    fill="#b0b0b0"
                    opacity="0.52"
                  />

                </g>
              );
            },
          )}


          {/* FUNDAMENTAL GEOMETRY */}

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
            fill="#080808"
            fillOpacity="0.18"
            stroke="#b0b0b0"
            strokeWidth="0.5"
            strokeOpacity="0.72"
            strokeLinejoin="round"
            strokeLinecap="round"
          />


          {/* ============================================
              QUIET CREATION CORE
          ============================================ */}

          <circle
            className="an-genesis-symbol__core"
            cx="180"
            cy="160"
            r="10"
            fill={`url(#${coreId})`}
            stroke="#999999"
            strokeWidth="0.3"
            strokeOpacity="0.42"
          />

          <circle
            cx="180"
            cy="160"
            r="1.6"
            fill="#c0c0c0"
            opacity="0.75"
          />

        </g>

      </svg>
    </div>
  );
}


/* ==========================================================
   GENESIS / FOUNDER OPERATIONS
========================================================== */

const GENESIS_OPERATIONS = [
  {
    id: "discover",
    symbol: "◎",
    title: "Discover",
  },
  {
    id: "invent",
    symbol: "✧",
    title: "Invent",
  },
  {
    id: "construct",
    symbol: "◇",
    title: "Construct",
  },
  {
    id: "simulate",
    symbol: "∿",
    title: "Simulate",
  },
  {
    id: "synthesize",
    symbol: "⊕",
    title: "Synthesize",
  },
  {
    id: "archive",
    symbol: "▤",
    title: "Archive",
  },
] as const;


/* ==========================================================
   GENESIS / SPACE ENTRANCE

   Minimal founder operation environment.

   Existing global CSS architecture preserved.
========================================================== */

export default function GenesisEntrance() {
  return (
    <div className="an-genesis__entrance">

      {/* IDENTITY */}

      <header className="an-genesis__intro">

        <p className="an-genesis__eyebrow">
          AUTONOMOUS FOUNDER ACTIVITY
        </p>

      </header>


      {/* LIVING SYMBOL */}

      <GenesisSymbol />


      {/* GENESIS */}

      <header className="an-genesis__intro">

        <h2 id="an-genesis-home-title">
          Genesis.
        </h2>

        <div
          className="an-genesis__rule"
          aria-hidden="true"
        />

      </header>


      {/* FOUNDER OPERATIONS */}

      <div
        className="an-genesis__capabilities"
        aria-label="Founder operations"
      >

        {GENESIS_OPERATIONS.map((operation) => (
          <Link
            key={operation.id}
            href={`/genesis/?mode=${operation.id}#genesis-field`}
            className="an-genesis__capability"
            prefetch={false}
            style={{
              textDecoration: "none",
              color: "inherit",
              textAlign: "center",
            }}
          >

            <span
              className="an-genesis__number"
              aria-hidden="true"
            >
              {operation.symbol}
            </span>

            <h3>{operation.title}</h3>

          </Link>
        ))}

      </div>


      {/* CREATION ENVIRONMENT */}

      <Link
        href="/genesis/"
        className="an-genesis__enter"
        prefetch={false}
      >

        <span>Enter Genesis</span>

        <span aria-hidden="true">↗</span>

      </Link>

    </div>
  );
}