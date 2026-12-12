"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { flushSync } from "react-dom";

import HomeSectionPager
  from "../components/HomeSectionPager";

import MobileHomeScrollReset
  from "../components/MobileHomeScrollReset";

import TodaysInquiryPortal
  from "../components/TodaysInquiryPortal";

import HumanityResponsibilityPortal
  from "../components/HumanityResponsibilityPortal";

import CivilizationSpacePortal
  from "../components/CivilizationSpacePortal";

import ArcheNovaValleyPortal
  from "../components/ArcheNovaValleyPortal";

import WorkModelsPortal
  from "../components/WorkModelsPortal";

import ContinuityHomePortal
  from "../components/home/ContinuityHomePortal";

import ArcheNovaHomeFooter
  from "../components/home/ArcheNovaHomeFooter";

import OryvanthCivilizationPortal
  from "../components/home/OryvanthCivilizationPortal";

import ArcheNovaInquiryFrame
  from "../components/home/ArcheNovaInquiryFrame";

import ArcheNovaCivilizationOSFrame
  from "../components/home/ArcheNovaCivilizationOSFrame";

import OryvanthConstructionSystem
  from "../components/home/OryvanthConstructionSystem";

import HomeCollapsibleSection, {
  HOME_SECTIONS,
  getHomeContentId,
  getHomeToggleId,
  resolveHomeSectionId,
  type HomeSectionId,
  type ArchitectureMemberId,
} from "../components/home/HomeCollapsibleSection";

import Observatory
  from "../components/observatory/Observatory";

import { getPublishedRecords }
  from "../../lib/observatory/records";

import GenesisEntrance
  from "../components/genesis/GenesisEntrance";

/* ==========================================================
   ARCHENOVA SPACE

   EMBLEM ARCHITECTURE

   ORYVANTH CIVILIZATION
   → Civilization Space
   → ArcheNova Emblem
   → Independent Civilizational Environments

   Existing environments remain mounted.
   Individual visibility states are preserved.

   All visual styles are managed in globals.css.
========================================================== */

/* ==========================================================
   CIVILIZATION ARCHITECTURE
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
   VISIBILITY STATE
========================================================== */

type HomeVisibilityState =
  Record<HomeSectionId, boolean>;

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
   ARCHENOVA SPACE EMBLEM

   Reuses the original civilizational emblem.

   No duplicated image data.
   No independent navigation.
   No additional visual frame.
========================================================== */

type SpaceEmblemProps = {
  open: boolean;

  onToggle: () => void;
};

function ArcheNovaSpaceEmblem({
  open,
  onToggle,
}: SpaceEmblemProps) {
  return (
    <div
      id="archenova-space-emblem"
      className="an-space-emblem"
      data-emblem-open={String(open)}
    >
      <button
        type="button"
        id="archenova-space-toggle"
        className="an-space-emblem__button"
        aria-label={
          open
            ? "Close ArcheNova Space"
            : "Explore ArcheNova Space"
        }
        aria-expanded={open}
        aria-controls={HOME_SECTIONS
          .map((section) => section.id)
          .join(" ")}
        onClick={onToggle}
      >
        <span
          className="an-space-emblem__visual"
          aria-hidden="true"
        >
          <OryvanthConstructionSystem
            mode="emblem"
          />
        </span>

        <span
          className="an-space-emblem__caption"
          aria-hidden="true"
        >
          {open
            ? "CLOSE SPACE"
            : "EXPLORE SPACE"}
        </span>
      </button>
    </div>
  );
}

/* ==========================================================
   HOME COLLAPSIBLE SECTION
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

   Preserve original section identities and
   independent environment implementations.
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
   THE ARCHITECTURE OF CIVILIZATION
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
    <HomeSection
      id="archenova-architecture-of-civilization"
      chapter="architecture"
      className="
        an-home-2026__section
        an-architecture-home
      "
      glassClassName="an-architecture-home__glass"
      open={open}
      onToggle={onToggle}
    >
      <div className="an-architecture-home__layout">

        <header className="an-architecture-home__intro">

          <h2 id="an-architecture-home-title">
            The Architecture
            <span>of Civilization.</span>
          </h2>

          <p className="an-architecture-home__lead">
            Four connected perspectives on how
            humanity designs, builds, and
            sustains civilization.
          </p>

          <div
            className="an-architecture-home__signature"
            aria-hidden="true"
          >
            <span
              className="an-architecture-home__signature-line"
            />

            <span>
              EXPLORE THE ARCHITECTURE
            </span>
          </div>

        </header>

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
                <span
                  className="an-architecture-home__item-number"
                >
                  {item.number}
                </span>

                <span
                  className="an-architecture-home__item-content"
                >
                  <span
                    className="an-architecture-home__item-label"
                  >
                    {item.label}
                  </span>

                  <span
                    className="an-architecture-home__item-title"
                  >
                    {item.title}
                  </span>

                  <span
                    className="an-architecture-home__item-description"
                  >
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
  );
}

/* ==========================================================
   ARCHENOVA SPACE — HOME
========================================================== */

export default function HomePage() {
  /* ======================================================
     MASTER VISIBILITY

     Closed by default.
     Individual environments remain mounted.
  ====================================================== */

  const [galleryOpen, setGalleryOpen] =
    useState(false);

  const [visibility, setVisibility] =
    useState<HomeVisibilityState>(() =>
      createVisibilityState(false),
    );

  const architectureOpen =
    visibility[
      "archenova-architecture-of-civilization"
    ];

  /* ======================================================
     SPACE EMBLEM CONTROL
  ====================================================== */

  const toggleGallery = useCallback(() => {
    setGalleryOpen((current) => !current);
  }, []);

  /* ======================================================
     INDIVIDUAL ENVIRONMENT CONTROL
  ====================================================== */

  const toggleSection = useCallback(
    (id: HomeSectionId) => {
      setVisibility((current) => ({
        ...current,

        [id]: !current[id],
      }));
    },
    [],
  );

  /* ======================================================
     INTERNAL NAVIGATION

     Reveal the master environment before
     navigating to an individual section.
  ====================================================== */

  const navigateToSection = useCallback(
    (id: string): boolean => {
      const owner = resolveHomeSectionId(id);

      if (!owner) return false;

      const element =
        document.getElementById(id);

      if (!element) return false;

      flushSync(() => {
        setGalleryOpen(true);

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

  /* ======================================================
     DIRECT SECTION ACCESS

     Preserve access through existing HOME
     section URLs and hash navigation.

     Examples:
     /home/#archenova-genesis
     /home/#archenova-observatory
     /home/#archenova-continuity
  ====================================================== */

  useEffect(() => {
    let frame: number | null = null;

    const revealHashSection = () => {
      const hash = window.location.hash;

      if (!hash || hash === "#home-top") {
        return;
      }

      let id: string;

      try {
        id = decodeURIComponent(
          hash.slice(1),
        );
      } catch {
        return;
      }

      const owner = resolveHomeSectionId(id);

      if (!owner) return;

      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }

      frame = window.requestAnimationFrame(
        () => {
          frame = null;

          navigateToSection(id);
        },
      );
    };

    revealHashSection();

    window.addEventListener(
      "hashchange",
      revealHashSection,
    );

    return () => {
      window.removeEventListener(
        "hashchange",
        revealHashSection,
      );

      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [navigateToSection]);

  /* ======================================================
     HOME ENVIRONMENT
  ====================================================== */

  return (
    <main
      id="home-top"
      data-gallery-open={String(galleryOpen)}
      className={[
        "home-snap",
        "archenova-twin-home",
        "an-home-2026",
        "an-home-collapsible",
        "an-home-obsidian-gallery",
        "an-home-emblem-architecture",
      ].join(" ")}
    >

      {/* ==================================================
          EXISTING NAVIGATION
      ================================================== */}

      <MobileHomeScrollReset />

      {galleryOpen && (
        <HomeSectionPager />
      )}

      {/* ==================================================
          ORYVANTH CIVILIZATION

          Always visible.
          Existing independent civilization portal.
      ================================================== */}

      <OryvanthCivilizationPortal />

      {/* ==================================================
          ARCHENOVA SPACE — INTRODUCTION
      ================================================== */}

      <header className="an-home-gallery__intro">

        <div
          className="an-home-gallery__intro-line"
        />

        <p className="an-home-gallery__intro-eyebrow">
          ARCHENOVA
        </p>

        <h1 className="an-home-gallery__intro-title">
          Civilization
          <span>Space.</span>
        </h1>

        <p className="an-home-gallery__intro-lead">
          An independent environment for
          understanding, creating, and
          architecting civilization.
        </p>

        <div
          className="an-home-gallery__intro-signature"
          aria-hidden="true"
        >
          INDEPENDENT BY DESIGN
        </div>

      </header>

      {/* ==================================================
          ARCHENOVA SPACE EMBLEM

          Master entrance.
          Original emblem and rotation.
          Transparent environment.
      ================================================== */}

      <ArcheNovaSpaceEmblem
        open={galleryOpen}
        onToggle={toggleGallery}
      />

      {/* ==================================================
          ARCHENOVA INQUIRY
      ================================================== */}

      <HomeSection
        id="archenova-inquiry"
        chapter="inquiry"
        className="
          home-page
          an-home-2026__section
          archenova-inquiry-page
        "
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
          ARCHENOVA OBSERVATORY
      ================================================== */}

      <HomeSection
        id="archenova-observatory"
        chapter="observatory"
        className="
          home-page
          an-home-2026__section
          an-observatory
        "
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
          ARCHENOVA GENESIS
      ================================================== */}

      <HomeSection
        id="archenova-genesis"
        chapter="genesis"
        className="
          home-page
          an-home-2026__section
          an-genesis-home
        "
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
          THE ARCHITECTURE OF CIVILIZATION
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

      {/* ==================================================
          CIVILIZATION CONTINUITY
      ================================================== */}

      <ArchitectureMember
        id="archenova-continuity"
        label="ArcheNova Continuity"
        className="
          home-page
          twin-page
          continuity-home-page
          an-home-2026__section
        "
        open={architectureOpen}
      >
        <ContinuityHomePortal />
      </ArchitectureMember>

      {/* ==================================================
          CIVILIZATION ENGINEERING
      ================================================== */}

      <ArchitectureMember
        id="work-models"
        label="Work Models"
        className="
          home-page
          twin-page
          work-models-page
          an-home-2026__section
        "
        open={architectureOpen}
      >
        <WorkModelsPortal />
      </ArchitectureMember>

      {/* ==================================================
          CIVILIZATION SYSTEMS
      ================================================== */}

      <ArchitectureMember
        id="civilization-space"
        label="Civilization Space"
        className="
          home-page
          twin-page
          civilization-space-page
          an-home-2026__section
        "
        open={architectureOpen}
      >
        <CivilizationSpacePortal />
      </ArchitectureMember>

      {/* ==================================================
          CIVILIZATION IMPLEMENTATION
      ================================================== */}

      <ArchitectureMember
        id="archenova-valley"
        label="ArcheNova Valley"
        className="
          home-page
          twin-page
          archenova-valley-page
          an-home-2026__section
        "
        open={architectureOpen}
      >
        <ArcheNovaValleyPortal />
      </ArchitectureMember>

      {/* ==================================================
          ARCHENOVA CIVILIZATION OS
      ================================================== */}

      <HomeSection
        id="archenova-civilization-os"
        chapter="civilization-os"
        className="
          home-page
          an-home-2026__section
          archenova-civilization-os-page
        "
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
          ARCHENOVA SIGNATURE
      ================================================== */}

      <ArcheNovaHomeFooter />

    </main>
  );
}