"use client";

import {
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

/* ==========================================================
   ARCHENOVA / CIVILIZATIONAL VISION

   INDEPENDENT THREE-CHAPTER FRAME
   2026

   CHAPTERS

   01 — CIVILIZATION SYNTHESIS
   02 — CIVILIZATIONAL RELATIONS
   03 — THE ARCHENOVA WORLD

   DESIGN PRINCIPLES

   - Independent civilizational environment.
   - Preserve all existing chapter content.
   - Preserve existing component interactions.
   - Preserve chapter state during navigation.
   - Display exactly one selected chapter.
   - Avoid duplicate section identifiers.
   - Support accessible keyboard navigation.
   - Support natural document scrolling.
   - Preserve the existing obsidian visual identity.
   - No additional external dependencies.

   CSS ownership:
   styles/globals.css

========================================================== */

/* ==========================================================
   TYPES
========================================================== */

type ChapterKey =
  | "synthesis"
  | "relations"
  | "world";

type Props = {
  synthesis: ReactNode;
  relations: ReactNode;
  world: ReactNode;
};

/* ==========================================================
   CHAPTER DEFINITIONS

   Existing chapter content and terminology preserved.
========================================================== */

const CHAPTERS = [
  {
    key: "synthesis",
    number: "01",
    label: "SYNTHESIS",
    title: "Civilization Synthesis",
    description:
      "Principles and the architecture of a correctable civilization.",
  },
  {
    key: "relations",
    number: "02",
    label: "RELATIONS",
    title: "Civilizational Relations",
    description:
      "Independence, coexistence, and accountable relationships.",
  },
  {
    key: "world",
    number: "03",
    label: "WORLD",
    title: "The ArcheNova World",
    description:
      "A spatial expression of the civilization framework.",
  },
] as const;

/* ==========================================================
   ARCHENOVA SPACE FRAME
========================================================== */

export default function ArcheNovaSpaceFrame({
  synthesis,
  relations,
  world,
}: Props) {
  /* ========================================================
     CHAPTER STATE

     Keep all three chapter components mounted.

     Switching chapters does not intentionally reset
     their internal accordion or interaction state.
  ======================================================== */

  const [selected, setSelected] =
    useState<ChapterKey>("synthesis");

  const tabRefs = useRef<
    Record<ChapterKey, HTMLButtonElement | null>
  >({
    synthesis: null,
    relations: null,
    world: null,
  });

  const contents: Record<ChapterKey, ReactNode> = {
    synthesis,
    relations,
    world,
  };

  /* ========================================================
     KEYBOARD NAVIGATION

     ArrowLeft / ArrowRight
     Home / End

     Accessible automatic tab activation.
  ======================================================== */

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    current: ChapterKey
  ) => {
    const currentIndex = CHAPTERS.findIndex(
      (chapter) => chapter.key === current
    );

    if (currentIndex < 0) return;

    let nextIndex = currentIndex;

    switch (event.key) {
      case "ArrowRight":
        nextIndex =
          (currentIndex + 1) % CHAPTERS.length;
        break;

      case "ArrowLeft":
        nextIndex =
          (currentIndex - 1 + CHAPTERS.length) %
          CHAPTERS.length;
        break;

      case "Home":
        nextIndex = 0;
        break;

      case "End":
        nextIndex = CHAPTERS.length - 1;
        break;

      default:
        return;
    }

    event.preventDefault();

    const nextChapter =
      CHAPTERS[nextIndex].key;

    setSelected(nextChapter);

    tabRefs.current[nextChapter]?.focus();
  };

  /* ========================================================
     PRESENTATION
  ======================================================== */

  return (
    <section
      id="an-civilizational-vision-frame"
      className="an-space-frame"
      aria-labelledby="an-space-frame-title"
    >
      {/* ==================================================
          CIVILIZATIONAL VISION INTRODUCTION
      ================================================== */}

      <header className="an-space-frame__intro">
        <span className="an-space-frame__eyebrow">
          ARCHENOVA CIVILIZATIONAL VISION
        </span>

        <h2
          id="an-space-frame-title"
          className="an-space-frame__title"
        >
          The Direction of Civilization.
        </h2>

        <p className="an-space-frame__lead">
          A vision for the civilization ArcheNova seeks
          to make possible.
        </p>

        {/* ================================================
            THREE-CHAPTER NAVIGATION
        ================================================ */}

        <nav
          className="an-space-frame__nav"
          aria-label="ArcheNova Space chapters"
          role="tablist"
          aria-orientation="horizontal"
        >
          {CHAPTERS.map((chapter) => {
            const isSelected =
              selected === chapter.key;

            return (
              <button
                key={chapter.key}
                ref={(element) => {
                  tabRefs.current[chapter.key] =
                    element;
                }}
                type="button"
                id={`an-space-tab-${chapter.key}`}
                className={[
                  "an-space-frame__nav-item",
                  isSelected ? "is-selected" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() =>
                  setSelected(chapter.key)
                }
                onKeyDown={(event) =>
                  handleTabKeyDown(
                    event,
                    chapter.key
                  )
                }
                aria-selected={isSelected}
                aria-controls={`an-space-panel-${chapter.key}`}
                role="tab"
                tabIndex={isSelected ? 0 : -1}
              >
                <span
                  className="an-space-frame__nav-number"
                  aria-hidden="true"
                >
                  {chapter.number}
                </span>

                <span>
                  {chapter.label}
                </span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* ==================================================
          CIVILIZATIONAL CHAPTERS

          All chapters remain mounted.

          The hidden attribute determines
          which chapter is currently visible.
      ================================================== */}

      {CHAPTERS.map((chapter) => (
        <div
          key={chapter.key}
          id={`an-space-panel-${chapter.key}`}
          className="an-space-frame__chapter"
          data-an-space-chapter={chapter.key}
          role="tabpanel"
          aria-labelledby={`an-space-tab-${chapter.key}`}
          hidden={selected !== chapter.key}
          tabIndex={0}
        >
          {/* ==============================================
              CHAPTER IDENTITY
          ============================================== */}

          <div className="an-space-frame__chapter-heading">
            <span className="an-space-frame__chapter-number">
              CHAPTER {chapter.number} / 03
            </span>

            <h3>
              {chapter.title}
            </h3>

            <p>
              {chapter.description}
            </p>
          </div>

          {/* ==============================================
              EXISTING CHAPTER CONTENT

              Preserve original components,
              research, galleries and interactions.
          ============================================== */}

          <div className="an-space-frame__content">
            {contents[chapter.key]}
          </div>
        </div>
      ))}
    </section>
  );
}