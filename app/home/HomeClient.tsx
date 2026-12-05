"use client";

import {
  useCallback,
  useState,
  type ReactNode,
} from "react";

import { flushSync } from "react-dom";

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

import HomeCollapsibleSection, {
  HOME_SECTIONS,
  getHomeContentId,
  getHomeToggleId,
  resolveHomeSectionId,
  type HomeSectionId,
  type ArchitectureMemberId,
} from "../components/home/HomeCollapsibleSection";

import Observatory from "../components/observatory/Observatory";

import {
  getPublishedRecords,
} from "../../lib/observatory/records";

import GenesisEntrance from "../components/genesis/GenesisEntrance";

/* ==========================================================
   ARCHENOVA / HOME

   OBSIDIAN CIVILIZATION GALLERY
   2026

   SIX CIVILIZATION ENVIRONMENTS

   01 / ORYVANTH CIVILIZATION
   02 / ARCHENOVA INQUIRY
   03 / ARCHENOVA OBSERVATORY
   04 / ARCHENOVA GENESIS

   05 / THE ARCHITECTURE OF CIVILIZATION

        Civilization Continuity
        Work Models
        Civilization Space
        ArcheNova Valley

   06 / CIVILIZATION OS

   DESIGN PRINCIPLES

   - Preserve existing scientific content.
   - Preserve existing glass architecture.
   - Preserve existing component state.
   - Preserve original section identifiers.
   - Preserve existing navigation.
   - Preserve the HOME footer.
   - Preserve the independent vision route.
   - No decorative symbols.
   - No management dashboard controls.
   - No duplicated Architecture entrances.
   - One visibility state for Architecture.

========================================================== */

/* ==========================================================
   ARCHITECTURE PERSPECTIVES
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
   HOME VISIBILITY STATE
========================================================== */

type HomeVisibilityState = Record<
  HomeSectionId,
  boolean
>;

function createVisibilityState(
  open: boolean,
): HomeVisibilityState {
  return Object.fromEntries(
    HOME_SECTIONS.map((section) => [
      section.id,
      open,
    ]),
  ) as HomeVisibilityState;
}

/* ==========================================================
   GALLERY SECTION

   Preserve the original direct-child
   glass frame architecture.

   Content remains mounted when hidden.

========================================================== */

type HomeSectionProps = {
  id: HomeSectionId;
  chapter?: string;
  className: string;
  glassClassName?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
};

function HomeSection({
  id,
  chapter,
  className,
  glassClassName = "",
  open,
  onToggle,
  children,
}: HomeSectionProps) {
  return (
    <section
      id={id}
      data-home-section
      data-home-chapter={chapter}
      data-home-collapsible="true"
      data-home-open={String(open)}
      className={className}
      aria-labelledby={getHomeToggleId(id)}
    >
      <HomeCollapsibleSection
        id={id}
        open={open}
        onToggle={onToggle}
      />

      <div
        id={getHomeContentId(id)}
        hidden={!open}
        className={[
          "an-home-2026__glass",
          glassClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
      </div>
    </section>
  );
}

/* ==========================================================
   ARCHITECTURE MEMBER

   No independent collapse control.

   All four members are governed by
   the Architecture visibility state.

   Existing section identity and
   direct-child glass structure preserved.

========================================================== */

type ArchitectureMemberProps = {
  id: ArchitectureMemberId;
  label: string;
  className: string;
  open: boolean;
  children: ReactNode;
};

function ArchitectureMember({
  id,
  label,
  className,
  open,
  children,
}: ArchitectureMemberProps) {
  return (
    <section
      id={id}
      data-home-section
      data-home-architecture-member="true"
      data-home-open={String(open)}
      className={className}
      aria-label={label}
      hidden={!open}
    >
      <div className="an-home-2026__glass">
        {children}
      </div>
    </section>
  );
}

/* ==========================================================
   ARCHITECTURE ENTRANCE

   One gallery entrance.
   Four interconnected perspectives.

========================================================== */

type ArchitectureEntranceProps = {
  open: boolean;
  onToggle: () => void;
  onNavigate: (id: string) => boolean;
};

function CivilizationArchitectureEntrance({
  open,
  onToggle,
  onNavigate,
}: ArchitectureEntranceProps) {
  return (
    <>
      <HomeSection
        id="archenova-architecture-of-civilization"
        chapter="architecture"
        className="an-home-2026__section an-architecture-home"
        glassClassName="an-architecture-home__glass"
        open={open}
        onToggle={onToggle}
      >
        <div className="an-architecture-home__layout">
          {/* EXISTING ARCHITECTURE IDENTITY */}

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

          {/* EXISTING ARCHITECTURE NAVIGATION */}

          <nav
            className="an-architecture-home__nav"
            aria-label="Explore the Architecture of Civilization"
          >
            {CIVILIZATION_ARCHITECTURE.map(
              (item) => (
                <button
                  key={item.target}
                  type="button"
                  className="an-architecture-home__item"
                  onClick={() =>
                    onNavigate(item.target)
                  }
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
              ),
            )}
          </nav>
        </div>
      </HomeSection>

      {/* EXISTING ARCHITECTURE LAYOUT COMPATIBILITY */}

      <style jsx global>{`
        main.an-home-2026.home-snap.archenova-twin-home
        > section#archenova-architecture-of-civilization[data-home-open="true"] {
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
          > section#archenova-architecture-of-civilization[data-home-open="true"] {
            padding-bottom: 14px !important;
          }
        }
      `}</style>
    </>
  );
}

/* ==========================================================
   HOME PAGE
========================================================== */

export default function HomePage() {
  /* ========================================================
     SIX INDEPENDENT VISIBILITY STATES
  ======================================================== */

  const [visibility, setVisibility] =
    useState<HomeVisibilityState>(
      () => createVisibilityState(false),
    );

  const architectureOpen =
    visibility[
      "archenova-architecture-of-civilization"
    ];

  /* ========================================================
     INDIVIDUAL VISIBILITY CONTROL
  ======================================================== */

  const toggleSection = useCallback(
    (id: HomeSectionId) => {
      setVisibility((current) => ({
        ...current,
        [id]: !current[id],
      }));
    },
    [],
  );

  /* ========================================================
     INTEGRATED NAVIGATION

     Architecture member destinations
     automatically open Architecture.

     Existing IDs and scrolling preserved.

  ======================================================== */

  const navigateToSection = useCallback(
    (id: string): boolean => {
      const owner = resolveHomeSectionId(id);

      if (!owner) {
        return false;
      }

      const element =
        document.getElementById(id);

      if (!element) {
        return false;
      }

      flushSync(() => {
        setVisibility((current) =>
          current[owner]
            ? current
            : {
                ...current,
                [owner]: true,
              },
        );
      });

      const reducedMotion =
        window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

      element.scrollIntoView({
        behavior: reducedMotion
          ? "auto"
          : "smooth",
        block: "start",
      });

      return true;
    },
    [],
  );

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <main
      id="home-top"
      className={[
        "home-snap",
        "archenova-twin-home",
        "an-home-2026",
        "an-home-collapsible",
        "an-home-obsidian-gallery",
      ].join(" ")}
    >
      {/* EXISTING HOME SYSTEMS */}

      <MobileHomeScrollReset />

      <HomeSectionPager
      />

      {/* ==================================================
          01 — ORYVANTH CIVILIZATION
      ================================================== */}

      <OryvanthCivilizationPortal
      />

      {/* ==================================================
          GALLERY INTRODUCTION

          Quiet spatial identity.
          No dashboard controls.
      ================================================== */}

      <header className="an-home-gallery__intro">
        <div className="an-home-gallery__intro-line" />

        <p className="an-home-gallery__intro-eyebrow">
          ARCHENOVA
        </p>

        <h1 className="an-home-gallery__intro-title">
          Civilization
          <span>Space.</span>
        </h1>

        <p className="an-home-gallery__intro-lead">
          An independent environment for understanding,
          creating, and architecting civilization.
        </p>

        <div
          className="an-home-gallery__intro-signature"
          aria-hidden="true"
        >
          INDEPENDENT BY DESIGN
        </div>
      </header>

      {/* ==================================================
          02 — ARCHENOVA INQUIRY
      ================================================== */}

      <HomeSection
        id="archenova-inquiry"
        chapter="inquiry"
        className="home-page an-home-2026__section archenova-inquiry-page"
        open={
          visibility["archenova-inquiry"]
        }
        onToggle={() =>
          toggleSection("archenova-inquiry")
        }
      >
        <ArcheNovaInquiryFrame
          today={<TodaysInquiryPortal />}
          permanent={
            <HumanityResponsibilityPortal />
          }
        />
      </HomeSection>

      {/* ==================================================
          03 — ARCHENOVA OBSERVATORY
      ================================================== */}

      <HomeSection
        id="archenova-observatory"
        chapter="observatory"
        className="home-page an-home-2026__section an-observatory"
        glassClassName="an-observatory-home__glass"
        open={
          visibility["archenova-observatory"]
        }
        onToggle={() =>
          toggleSection(
            "archenova-observatory",
          )
        }
      >
        <div id="observatory-top">
          <Observatory
            records={getPublishedRecords()}
          />
        </div>
      </HomeSection>

      {/* ==================================================
          04 — ARCHENOVA GENESIS
      ================================================== */}

      <HomeSection
        id="archenova-genesis"
        chapter="genesis"
        className="home-page an-home-2026__section an-genesis-home"
        glassClassName="an-genesis-home__glass"
        open={
          visibility["archenova-genesis"]
        }
        onToggle={() =>
          toggleSection("archenova-genesis")
        }
      >
        <GenesisEntrance />
      </HomeSection>

      {/* ==================================================
          05 — THE ARCHITECTURE OF CIVILIZATION

          One integrated environment.

          All four member sections share
          the same visibility state.
      ================================================== */}

      <CivilizationArchitectureEntrance
        open={architectureOpen}
        onToggle={() =>
          toggleSection(
            "archenova-architecture-of-civilization",
          )
        }
        onNavigate={navigateToSection}
      />

      {/* ARCHITECTURE / CONTINUITY */}

      <ArchitectureMember
        id="archenova-continuity"
        label="ArcheNova Continuity"
        className="home-page twin-page continuity-home-page an-home-2026__section"
        open={architectureOpen}
      >
        <ContinuityHomePortal />
      </ArchitectureMember>

      {/* ARCHITECTURE / WORK MODELS */}

      <ArchitectureMember
        id="work-models"
        label="Work Models"
        className="home-page twin-page work-models-page an-home-2026__section"
        open={architectureOpen}
      >
        <WorkModelsPortal />
      </ArchitectureMember>

      {/* ARCHITECTURE / CIVILIZATION SPACE */}

      <ArchitectureMember
        id="civilization-space"
        label="Civilization Space"
        className="home-page twin-page civilization-space-page an-home-2026__section"
        open={architectureOpen}
      >
        <CivilizationSpacePortal />
      </ArchitectureMember>

      {/* ARCHITECTURE / ARCHENOVA VALLEY */}

      <ArchitectureMember
        id="archenova-valley"
        label="ArcheNova Valley"
        className="home-page twin-page archenova-valley-page an-home-2026__section"
        open={architectureOpen}
      >
        <ArcheNovaValleyPortal />
      </ArchitectureMember>

      {/* ==================================================
          06 — CIVILIZATION OS
      ================================================== */}

      <HomeSection
        id="archenova-civilization-os"
        chapter="civilization-os"
        className="home-page an-home-2026__section archenova-civilization-os-page"
        open={
          visibility["archenova-civilization-os"]
        }
        onToggle={() =>
          toggleSection(
            "archenova-civilization-os",
          )
        }
      >
        <ArcheNovaCivilizationOSFrame />
      </HomeSection>

      {/* ==================================================
          EXISTING HOME FOOTER
      ================================================== */}

      <ArcheNovaHomeFooter />
    </main>
  );
}