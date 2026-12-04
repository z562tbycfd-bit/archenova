"use client";

import HomeSectionPager from "../components/HomeSectionPager";
import MobileHomeScrollReset from "../components/MobileHomeScrollReset";

import TodaysInquiryPortal from "../components/TodaysInquiryPortal";
import HumanityResponsibilityPortal from "../components/HumanityResponsibilityPortal";

import CivilizationSpacePortal from "../components/CivilizationSpacePortal";
import ArcheNovaValleyPortal from "../components/ArcheNovaValleyPortal";
import WorkModelsPortal from "../components/WorkModelsPortal";

import ContinuityHomePortal from "../components/home/ContinuityHomePortal";
import ArcheNovaHomeFooter from "../components/home/ArcheNovaHomeFooter";
import OryvanthCivilizationPortal from "../components/home/OryvanthCivilizationPortal";

import ArcheNovaInquiryFrame from "../components/home/ArcheNovaInquiryFrame";
import ArcheNovaCivilizationOSFrame from "../components/home/ArcheNovaCivilizationOSFrame";

import Observatory from "../components/observatory/Observatory";

import {
  getPublishedRecords,
} from "../../lib/observatory/records";

import GenesisEntrance from "../components/genesis/GenesisEntrance";

/* ==========================================================
   ARCHENOVA / HOME

   INDEPENDENT CIVILIZATIONAL ENVIRONMENT
   2026

   HOME ARCHITECTURE

   00 / ORYVANTH CIVILIZATION

   01 / ARCHENOVA INQUIRY
        └─ ArcheNovaInquiryFrame
           ├─ Today's Inquiry
           └─ Permanent Inquiry

   02 / THE ARCHITECTURE OF CIVILIZATION

   03 / CIVILIZATION CONTINUITY
   04 / WORK MODELS
   05 / CIVILIZATION SPACE
   06 / ARCHENOVA VALLEY
   07 / CIVILIZATION OS

   HOME FOOTER

   INDEPENDENT CIVILIZATIONAL VISION

   /civilizational-vision/

   Accessible through the global Menu.

   └─ ArcheNovaSpaceFrame
      ├─ Civilization Synthesis
      ├─ Civilizational Relations
      └─ The ArcheNova World

   DESIGN RULES

   - Preserve existing HOME glass design.
   - Preserve existing HOME section order.
   - Preserve existing HOME navigation behavior.
   - Preserve HomeSectionPager.
   - Preserve MobileHomeScrollReset.
   - Preserve Oryvanth Civilization.
   - Preserve ArcheNova Inquiry.
   - Preserve the Architecture of Civilization.
   - Preserve all existing civilization portals.
   - Preserve the Civilization Operating System.
   - Preserve the existing HOME footer.
   - Inquiry remains an independent HOME section.
   - Inquiry is not nested inside Architecture.
   - Civilizational Vision is an independent route.
   - Avoid duplicate HOME section identifiers.
   - Avoid duplicated civilizational research content.

   Existing global CSS ownership:
   styles/globals.css

========================================================== */


/* ==========================================================
   THE ARCHITECTURE OF CIVILIZATION

   Inquiry remains an independent HOME section.

   Architecture focuses on:

   - Continuity
   - Work Models
   - Civilization Space
   - ArcheNova Valley

   Existing navigation behavior preserved.
========================================================== */

const CIVILIZATION_ARCHITECTURE = [
  {
    number: "01",
    label: "CONTINUITY",
    title: "Civilization Continuity",
    description:
      "Consider what must endure, evolve, and remain correctable.",
    target: "archenova-continuity",
  },
  {
    number: "02",
    label: "WORK MODELS",
    title: "Civilization Engineering",
    description:
      "Connect inquiry with models and practical capability.",
    target: "work-models",
  },
  {
    number: "03",
    label: "CIVILIZATION SPACE",
    title: "Civilization Systems",
    description:
      "Understand interdependent systems at civilization scale.",
    target: "civilization-space",
  },
  {
    number: "04",
    label: "ARCHENOVA VALLEY",
    title: "Civilization Implementation",
    description:
      "Explore the path from architecture to implementation.",
    target: "archenova-valley",
  },
] as const;


/* ==========================================================
   ARCHITECTURE ENTRANCE

   Independent from ArcheNova Inquiry.

   Preserves:

   - Existing CSS classes
   - Existing black glass design
   - Existing navigation interaction
   - Existing HOME section identity
   - Existing responsive behavior
   - Existing reduced-motion support

========================================================== */

function CivilizationArchitectureEntrance() {
  const navigate = (target: string) => {
    const element = document.getElementById(target);

    if (!element) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    element.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <section
      id="archenova-architecture-of-civilization"
      data-home-section
      data-home-chapter="architecture"
      className="an-home-2026__section an-architecture-home"
      aria-labelledby="an-architecture-home-title"
    >
      <div className="an-home-2026__glass an-architecture-home__glass">
        <div className="an-architecture-home__layout">

          {/* ==============================================
              ARCHITECTURE IDENTITY
          ============================================== */}

          <header className="an-architecture-home__intro">
            <h2 id="an-architecture-home-title">
              The Architecture
              <span>of Civilization.</span>
            </h2>

            <p className="an-architecture-home__lead">
              Four connected perspectives on how humanity
              designs, builds, and sustains civilization.
            </p>

            <div
              className="an-architecture-home__signature"
              aria-hidden="true"
            >
              <span className="an-architecture-home__signature-line" />

              <span>
                EXPLORE THE ARCHITECTURE
              </span>
            </div>
          </header>

          {/* ==============================================
              ARCHITECTURE NAVIGATION

              Existing four perspectives.
              Existing target identifiers.
          ============================================== */}

          <nav
            className="an-architecture-home__nav"
            aria-label="Explore the Architecture of Civilization"
          >
            {CIVILIZATION_ARCHITECTURE.map((item) => (
              <button
                key={item.target}
                type="button"
                className="an-architecture-home__item"
                onClick={() => navigate(item.target)}
                aria-label={`Explore ${item.title}`}
              >
                <span className="an-architecture-home__item-number">
                  {item.number}
                </span>

                <span className="an-architecture-home__item-content">
                  <span className="an-architecture-home__item-label">
                    {item.label}
                  </span>

                  <span className="an-architecture-home__item-title">
                    {item.title}
                  </span>

                  <span className="an-architecture-home__item-description">
                    {item.description}
                  </span>
                </span>

                <span
                  className="an-architecture-home__item-arrow"
                  aria-hidden="true"
                >
                  ↗
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* ================================================
          EXISTING ARCHITECTURE LAYOUT COMPATIBILITY

          Preserve original styles without modification.
      ================================================ */}

      <style jsx global>{`
        main.an-home-2026.home-snap.archenova-twin-home
        > section#archenova-architecture-of-civilization {
          min-height: 0 !important;
          padding-bottom: clamp(16px, 2.5vw, 36px) !important;
        }

        main.an-home-2026
        > section#archenova-architecture-of-civilization
        > .an-architecture-home__glass {
          min-height: 0 !important;
        }

        @media (max-width: 700px) {
          main.an-home-2026.home-snap.archenova-twin-home
          > section#archenova-architecture-of-civilization {
            padding-bottom: 14px !important;
          }
        }
      `}</style>
    </section>
  );
}


/* ==========================================================
   ARCHENOVA / HOME PAGE

   FINAL ORDER

   00 — Oryvanth Civilization

   01 — ArcheNova Inquiry
        └─ ArcheNovaInquiryFrame

   02 — The Architecture of Civilization

   03 — Civilization Continuity
   04 — Work Models
   05 — Civilization Space
   06 — ArcheNova Valley

   07 — Civilization Operating System
        └─ ArcheNovaCivilizationOSFrame

   HOME Footer

   CIVILIZATIONAL VISION

   Now available independently through:

   Menu → Civilizational Vision

   /civilizational-vision/

========================================================== */

export default function HomePage() {
  return (
    <main
      className="home-snap archenova-twin-home an-home-2026"
      id="home-top"
    >

      {/* ==================================================
          HOME SYSTEMS

          Existing mobile scroll reset.
          Existing HOME section navigation.
      ================================================== */}

      <MobileHomeScrollReset />

      <HomeSectionPager />


      {/* ==================================================
          00 — ORYVANTH CIVILIZATION

          Existing independent civilization portal.

          Preserve original presentation,
          interactions and navigation.
      ================================================== */}

      <OryvanthCivilizationPortal />


      {/* ==================================================
          01 — ARCHENOVA INQUIRY

          Independent HOME section.

          NOT inside ArcheNovaSpaceFrame.
          NOT inside CivilizationArchitectureEntrance.

          Two inquiry experiences:

          TODAY'S INQUIRY
          PERMANENT INQUIRY

          Existing HOME glass design preserved.
      ================================================== */}

      <section
        id="archenova-inquiry"
        data-home-section
        data-home-chapter="inquiry"
        className="home-page an-home-2026__section archenova-inquiry-page"
        aria-label="ArcheNova Inquiry"
      >
        <div className="an-home-2026__glass">
          <ArcheNovaInquiryFrame
            today={<TodaysInquiryPortal />}
            permanent={<HumanityResponsibilityPortal />}
          />
        </div>
      </section>

{/* ==================================================
    ARCHENOVA OBSERVATORY

    Independent Knowledge Environment.

    Observation
    Discovery
    Analysis
    Creation
    Publication
    Continuity

    Integrated into ArcheNova Space.
================================================== */}

<section
  id="archenova-observatory"
  data-home-section
  data-home-chapter="observatory"
  className="home-page an-home-2026__section an-observatory"
  aria-label="ArcheNova Observatory"
>
  <div className="an-home-2026__glass an-observatory-home__glass">
    <div id="observatory-top">
      <Observatory
        records={getPublishedRecords()}
      />
    </div>
  </div>
</section>

{/* ==================================================
    ARCHENOVA GENESIS

    Independent Original Creation Environment.

    Principle Discovery
    Knowledge Synthesis
    Original Creation
    Reality Validation
    Possibility Architecture

    The Origin of New Possibilities.

    Positioned between Observatory
    and the Architecture of Civilization.
================================================== */}

<section
  id="archenova-genesis"
  data-home-section
  data-home-chapter="genesis"
  className="home-page an-home-2026__section an-genesis-home"
  aria-labelledby="an-genesis-home-title"
>
  <div className="an-home-2026__glass an-genesis-home__glass">

    <GenesisEntrance />

  </div>
</section>


      {/* ==================================================
          02 — THE ARCHITECTURE OF CIVILIZATION

          Independent from ArcheNova Inquiry.

          Four connected perspectives:

          CONTINUITY
          WORK MODELS
          CIVILIZATION SPACE
          ARCHENOVA VALLEY
      ================================================== */}

      <CivilizationArchitectureEntrance />


      {/* ==================================================
          03 — CIVILIZATION CONTINUITY

          Existing continuity portal.

          Preserve original section identity,
          glass design and functionality.
      ================================================== */}

      <section
        id="archenova-continuity"
        data-home-section
        className="home-page twin-page continuity-home-page an-home-2026__section"
        aria-label="ArcheNova Continuity"
      >
        <div className="an-home-2026__glass">
          <ContinuityHomePortal />
        </div>
      </section>


      {/* ==================================================
          04 — WORK MODELS

          Existing civilization engineering portal.

          Preserve original section identity,
          glass design and functionality.
      ================================================== */}

      <section
        id="work-models"
        data-home-section
        className="home-page twin-page work-models-page an-home-2026__section"
        aria-label="Work Models"
      >
        <div className="an-home-2026__glass">
          <WorkModelsPortal />
        </div>
      </section>


      {/* ==================================================
          05 — CIVILIZATION SPACE

          Existing civilization systems portal.

          This is distinct from the independent
          ArcheNova Civilizational Vision page.

          Preserve original section identity,
          glass design and functionality.
      ================================================== */}

      <section
        id="civilization-space"
        data-home-section
        className="home-page twin-page civilization-space-page an-home-2026__section"
        aria-label="Civilization Space"
      >
        <div className="an-home-2026__glass">
          <CivilizationSpacePortal />
        </div>
      </section>


      {/* ==================================================
          06 — ARCHENOVA VALLEY

          Existing civilization implementation portal.

          Preserve original section identity,
          glass design and functionality.
      ================================================== */}

      <section
        id="archenova-valley"
        data-home-section
        className="home-page twin-page archenova-valley-page an-home-2026__section"
        aria-label="ArcheNova Valley"
      >
        <div className="an-home-2026__glass">
          <ArcheNovaValleyPortal />
        </div>
      </section>


      {/* ==================================================
          07 — ARCHENOVA CIVILIZATION OS

          Independent integrated frame.

          Preserve the existing Oryvanth
          civilization construction environment.

          Existing component behavior,
          visual identity and transitions preserved.
      ================================================== */}

      <section
        id="archenova-civilization-os"
        data-home-section
        data-home-chapter="civilization-os"
        className="home-page an-home-2026__section archenova-civilization-os-page"
        aria-label="ArcheNova Civilization OS"
      >
        <div className="an-home-2026__glass">
          <ArcheNovaCivilizationOSFrame />
        </div>
      </section>


      {/* ==================================================
          HOME FOOTER

          Existing footer preserved.
      ================================================== */}

      <ArcheNovaHomeFooter />

    </main>
  );
}