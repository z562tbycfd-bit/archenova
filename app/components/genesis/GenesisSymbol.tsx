"use client";

import { useId } from "react";

/* ==========================================================
   ARCHENOVA / GENESIS

   LIVING SYMBOL

   The emergence of new possibilities
   from fundamental structures.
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

        {/* Deep space */}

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

        {/* Fundamental coordinate structure */}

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

        {/* Primary possibility orbits */}

        <g className="an-genesis-symbol__orbit an-genesis-symbol__orbit--primary">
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

        {/* Secondary possibility orbits */}

        <g className="an-genesis-symbol__orbit an-genesis-symbol__orbit--secondary">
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

        {/* Original structure */}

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