"use client";

import Link from "next/link";
import GenesisSymbol from "./GenesisSymbol";

/* ==========================================================
   ARCHENOVA / GENESIS

   Open Creation Environment

   Spatial architecture:
   - Quiet openness
   - Generous spacing
   - Translucent black
   - Minimal interaction

   Symbol ownership:
   GenesisSymbol.tsx

   Global design:
   styles/globals.css
========================================================== */

export { GenesisSymbol };


/* ==========================================================
   FOUNDER OPERATIONS
========================================================== */

const GENESIS_OPERATIONS = [
  {
    number: "01",
    id: "discover",
    title: "Discover",
  },
  {
    number: "02",
    id: "invent",
    title: "Invent",
  },
  {
    number: "03",
    id: "construct",
    title: "Construct",
  },
  {
    number: "04",
    id: "simulate",
    title: "Simulate",
  },
  {
    number: "05",
    id: "synthesize",
    title: "Synthesize",
  },
  {
    number: "06",
    id: "archive",
    title: "Archive",
  },
] as const;


/* ==========================================================
   GENESIS / SPACE ENTRANCE
========================================================== */

export default function GenesisEntrance() {
  return (
    <div className="an-genesis__entrance">

      <div className="an-genesis-open">

        {/* IDENTITY */}

        <header className="an-genesis__intro">

          <p className="an-genesis__eyebrow">
            CREATION
          </p>

        </header>


        {/* LIVING GALAXY CLUSTER */}

        <div className="an-genesis-open__symbol">

          <GenesisSymbol />

        </div>


        {/* GENESIS */}

        <header className="an-genesis__intro">

          <h2 id="an-genesis-home-title">
            Genesis.
          </h2>

        </header>


        {/* OPEN CREATION FIELD */}

        <nav
          className="an-genesis-open__operations"
          aria-label="Genesis founder operations"
        >

          {GENESIS_OPERATIONS.map((operation) => (
            <Link
              key={operation.id}
              href={`/genesis/?mode=${operation.id}#genesis-field`}
              className="an-genesis-open__operation"
              prefetch={false}
            >

              <span
                className="an-genesis-open__number"
                aria-hidden="true"
              >
                {operation.number}
              </span>

              <span className="an-genesis-open__title">
                {operation.title}
              </span>

              <span
                className="an-genesis-open__line"
                aria-hidden="true"
              />

            </Link>
          ))}

        </nav>


        {/* CREATION ENVIRONMENT */}

        <div className="an-genesis-open__destination">

          <Link
            href="/genesis/"
            className="an-genesis__enter an-genesis-open__enter"
            prefetch={false}
          >

            <span>Enter Genesis</span>

            <span
              className="an-genesis-open__arrow"
              aria-hidden="true"
            >
              ↗
            </span>

          </Link>

        </div>

      </div>


      {/* ================================================
          LOCAL SPATIAL PRESENTATION

          Global glass and container architecture
          remain unchanged.
      ================================================ */}

      <style jsx>{`

        /* ==============================================
           OPEN CREATION ENVIRONMENT
        ============================================== */

        .an-genesis-open {
          display: flex;
          flex-direction: column;
          align-items: center;

          width: 100%;
          min-width: 0;

          padding:
            clamp(24px, 4vw, 56px)
            0
            clamp(32px, 5vw, 72px);

          gap: clamp(20px, 3vw, 40px);

          box-sizing: border-box;
        }


        /* ==============================================
           LIVING GALAXY CLUSTER
        ============================================== */

        .an-genesis-open__symbol {
          position: relative;

          display: flex;
          align-items: center;
          justify-content: center;

          width: min(100%, 460px);
          min-width: 0;

          margin: 0 auto;

          background: transparent;

          pointer-events: none;
        }


        /* ==============================================
           OPEN FOUNDER OPERATIONS

           No individual cards.
           No enclosing panel.
           Space itself becomes the interface.
        ============================================== */

        .an-genesis-open__operations {
          display: grid;

          grid-template-columns:
            repeat(3, minmax(0, 1fr));

          column-gap:
            clamp(24px, 5vw, 88px);

          row-gap:
            clamp(24px, 4vw, 52px);

          width: min(100%, 960px);
          min-width: 0;

          margin:
            clamp(12px, 2.5vw, 36px)
            auto
            0;

          padding:
            clamp(8px, 1.5vw, 20px)
            clamp(8px, 2vw, 24px);

          box-sizing: border-box;

          background: transparent;

          border: none;
        }


        /* ==============================================
           INDIVIDUAL OPERATION
        ============================================== */

        .an-genesis-open__operations
        :global(.an-genesis-open__operation) {
          position: relative;

          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;

          gap:
            clamp(12px, 1.5vw, 20px);

          min-width: 0;

          min-height:
            clamp(110px, 12vw, 160px);

          padding:
            clamp(20px, 3vw, 36px)
            8px;

          box-sizing: border-box;

          background: transparent;

          border: 1px solid transparent;
          border-radius: 20px;

          color:
            rgba(235, 235, 235, 0.78);

          text-decoration: none;
          text-align: center;

          transition:
            color 280ms ease,
            background 280ms ease,
            border-color 280ms ease;
        }


        /* ==============================================
           OPERATION NUMBER
        ============================================== */

        .an-genesis-open__number {
          display: block;

          color:
            rgba(220, 220, 220, 0.38);

          font-size: 10px;
          font-weight: 400;

          letter-spacing: 0.20em;

          font-variant-numeric:
            tabular-nums;

          line-height: 1;
        }


        /* ==============================================
           OPERATION TITLE
        ============================================== */

        .an-genesis-open__title {
          display: block;

          max-width: 100%;

          font-size:
            clamp(15px, 1.6vw, 19px);

          font-weight: 400;

          letter-spacing: 0.035em;

          line-height: 1.4;

          overflow-wrap: anywhere;
        }


        /* ==============================================
           FINE STRUCTURAL LINE
        ============================================== */

        .an-genesis-open__line {
          display: block;

          width: 24px;
          height: 1px;

          background:
            rgba(220, 220, 220, 0.16);

          transition:
            width 280ms ease,
            background 280ms ease;
        }


        /* ==============================================
           QUIET INTERACTION
        ============================================== */

        @media (hover: hover) {

          .an-genesis-open__operations
          :global(.an-genesis-open__operation:hover) {
            color:
              rgba(255, 255, 255, 0.96);

            background:
              rgba(255, 255, 255, 0.018);

            border-color:
              rgba(255, 255, 255, 0.045);
          }

          .an-genesis-open__operations
          :global(.an-genesis-open__operation:hover)
          .an-genesis-open__line {
            width: 42px;

            background:
              rgba(235, 235, 235, 0.40);
          }

        }

        .an-genesis-open__operations
        :global(.an-genesis-open__operation:active) {
          background:
            rgba(255, 255, 255, 0.035);
        }


        /* ==============================================
           CREATION ENVIRONMENT DESTINATION
        ============================================== */

        .an-genesis-open__destination {
          display: flex;
          align-items: center;
          justify-content: center;

          width: 100%;

          margin-top:
            clamp(16px, 3vw, 42px);
        }

        .an-genesis-open__destination
        :global(.an-genesis-open__enter) {
          display: inline-flex;
          align-items: center;
          justify-content: center;

          gap: 24px;

          width: fit-content;
          max-width: 100%;

          min-height: 52px;

          padding: 14px 34px;

          box-sizing: border-box;

          border:
            1px solid
            rgba(255, 255, 255, 0.12);

          border-radius: 999px;

          background:
            rgba(0, 0, 0, 0.12);

          color:
            rgba(245, 245, 245, 0.84);

          font-size: 13px;
          font-weight: 400;

          letter-spacing: 0.065em;

          text-decoration: none;

          transition:
            background 280ms ease,
            color 280ms ease,
            border-color 280ms ease;
        }

        .an-genesis-open__arrow {
          color:
            rgba(230, 230, 230, 0.42);

          font-size: 15px;

          transition:
            transform 280ms ease,
            color 280ms ease;
        }

        @media (hover: hover) {

          .an-genesis-open__destination
          :global(.an-genesis-open__enter:hover) {
            background:
              rgba(255, 255, 255, 0.025);

            border-color:
              rgba(255, 255, 255, 0.24);

            color: #ffffff;
          }

          .an-genesis-open__destination
          :global(.an-genesis-open__enter:hover)
          .an-genesis-open__arrow {
            transform:
              translate(2px, -2px);

            color:
              rgba(255, 255, 255, 0.80);
          }

        }


        /* ==============================================
           KEYBOARD ACCESSIBILITY
        ============================================== */

        .an-genesis-open__operations
        :global(.an-genesis-open__operation:focus-visible),

        .an-genesis-open__destination
        :global(.an-genesis-open__enter:focus-visible) {
          outline:
            1px solid
            rgba(255, 255, 255, 0.55);

          outline-offset: 4px;
        }


        /* ==============================================
           TABLET
        ============================================== */

        @media (max-width: 900px) {

          .an-genesis-open__operations {
            column-gap: 20px;
            row-gap: 24px;
          }

        }


        /* ==============================================
           MOBILE

           Preserve openness through two columns
           rather than compressing six operations.
        ============================================== */

        @media (max-width: 640px) {

          .an-genesis-open {
            gap: 24px;

            padding:
              24px
              0
              40px;
          }

          .an-genesis-open__symbol {
            width: min(100%, 360px);
          }

          .an-genesis-open__operations {
            grid-template-columns:
              repeat(2, minmax(0, 1fr));

            column-gap: 16px;
            row-gap: 20px;

            margin-top: 12px;

            padding: 0 4px;
          }

          .an-genesis-open__operations
          :global(.an-genesis-open__operation) {
            min-height: 116px;

            gap: 14px;

            padding: 20px 6px;
          }

          .an-genesis-open__title {
            font-size: 15px;
          }

          .an-genesis-open__destination {
            margin-top: 20px;
          }

        }


        /* ==============================================
           REDUCED MOTION
        ============================================== */

        @media (prefers-reduced-motion: reduce) {

          .an-genesis-open__operations
          :global(.an-genesis-open__operation),

          .an-genesis-open__destination
          :global(.an-genesis-open__enter),

          .an-genesis-open__line,

          .an-genesis-open__arrow {
            transition: none;
          }

        }

      `}</style>

    </div>
  );
}