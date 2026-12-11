"use client";

import { useId } from "react";

/* ==========================================================
   ARCHENOVA / GENESIS

   LIVING SYMBOL

   Translucent Obsidian.
   Fine Structural Geometry.
   Quiet Optical Depth.

   CSS ownership:
   styles/globals.css
========================================================== */

const STARS = Array.from(
  { length: 96 },
  (_, index) => ({
    x: (index * 137.508) % 360,
    y: (index * 79.731) % 320,
    radius: index % 8 === 0 ? 0.7 : 0.3,
    opacity: 0.06 + (index % 6) * 0.035,
  }),
);


/* ==========================================================
   GENESIS / LIVING SYMBOL
========================================================== */

export default function GenesisSymbol() {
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
            TRANSLUCENT OBSIDIAN MATERIALS
        ============================================== */}

        <defs>

          <radialGradient id={ambientId}>

            <stop
              offset="0%"
              stopColor="#383838"
              stopOpacity="0.08"
            />

            <stop
              offset="45%"
              stopColor="#181818"
              stopOpacity="0.045"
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
              stopColor="#303030"
              stopOpacity="0.20"
            />

            <stop
              offset="45%"
              stopColor="#151515"
              stopOpacity="0.13"
            />

            <stop
              offset="100%"
              stopColor="#000000"
              stopOpacity="0.07"
            />

          </radialGradient>


          <radialGradient id={coreId}>

            <stop
              offset="0%"
              stopColor="#454545"
              stopOpacity="0.28"
            />

            <stop
              offset="35%"
              stopColor="#252525"
              stopOpacity="0.17"
            />

            <stop
              offset="100%"
              stopColor="#000000"
              stopOpacity="0.06"
            />

          </radialGradient>

        </defs>


        {/* ==============================================
            QUIET DEEP SPACE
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
              fill="#888888"
            />
          ))}

        </g>


        {/* ==============================================
            FINE COORDINATE STRUCTURE
        ============================================== */}

        <g
          fill="none"
          stroke="#777777"
          strokeWidth="0.25"
          opacity="0.20"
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

        <g className="an-genesis-symbol__orbit an-genesis-symbol__orbit--primary">

          <ellipse
            cx="180"
            cy="160"
            rx="142"
            ry="38"
            transform="rotate(-35 180 160)"
            fill="none"
            stroke="#888888"
            strokeWidth="0.35"
            opacity="0.46"
          />

          <ellipse
            cx="180"
            cy="160"
            rx="126"
            ry="46"
            transform="rotate(35 180 160)"
            fill="none"
            stroke="#777777"
            strokeWidth="0.30"
            opacity="0.36"
          />

          <circle
            cx="296"
            cy="78"
            r="1.1"
            fill="#888888"
            opacity="0.52"
          />

        </g>


        {/* ==============================================
            SECONDARY POSSIBILITY ORBITS
        ============================================== */}

        <g className="an-genesis-symbol__orbit an-genesis-symbol__orbit--secondary">

          <ellipse
            cx="180"
            cy="160"
            rx="138"
            ry="30"
            transform="rotate(85 180 160)"
            fill="none"
            stroke="#808080"
            strokeWidth="0.30"
            opacity="0.38"
          />

          <ellipse
            cx="180"
            cy="160"
            rx="112"
            ry="55"
            transform="rotate(-12 180 160)"
            fill="none"
            stroke="#707070"
            strokeWidth="0.25"
            opacity="0.28"
          />

        </g>


        {/* ==============================================
            TRANSLUCENT ORIGINAL STRUCTURE
        ============================================== */}

        <g className="an-genesis-symbol__structure">

          {/* Translucent spherical surface */}

          <circle
            cx="180"
            cy="160"
            r="51"
            fill={`url(#${surfaceId})`}
            stroke="#707070"
            strokeWidth="0.30"
            strokeOpacity="0.32"
          />


          {/* Fine structural connections */}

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
                    stroke="#707070"
                    strokeWidth="0.25"
                    opacity="0.22"
                  />

                  <circle
                    cx={x}
                    cy={y}
                    r="0.9"
                    fill="#888888"
                    opacity="0.45"
                  />

                </g>
              );
            },
          )}


          {/* ============================================
              CENTRAL OBSIDIAN GEOMETRY

              Translucent black surface.
              Fine charcoal-black outlines.
              No bright metallic borders.
          ============================================ */}

          <path
            d="
              M180 131
              L205 145
              L205 175
              L180 189
              L155 175
              L155 145
              Z
            "
            fill="#080808"
            fillOpacity="0.06"
            stroke="#484848"
            strokeWidth="0.35"
            strokeOpacity="0.85"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Internal structural geometry */}

          <path
            d="
              M180 131
              L180 160
              L205 175

              M180 160
              L155 175
            "
            fill="none"
            stroke="#484848"
            strokeWidth="0.30"
            strokeOpacity="0.75"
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
            stroke="#484848"
            strokeWidth="0.25"
            strokeOpacity="0.48"
          />

          <circle
            cx="180"
            cy="160"
            r="1.2"
            fill="#606060"
            opacity="0.55"
          />

        </g>

      </svg>
    </div>
  );
}