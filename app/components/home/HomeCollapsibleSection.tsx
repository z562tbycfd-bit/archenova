"use client";

/* ==========================================================
   ARCHENOVA

   OBSIDIAN CIVILIZATION GALLERY

   Silence.
   Depth.
   Spatial Continuity.

   Six independent civilization environments.

========================================================== */

export type HomeSectionId =
  | "archenova-inquiry"
  | "archenova-observatory"
  | "archenova-genesis"
  | "archenova-architecture-of-civilization"
  | "archenova-civilization-os";

export const HOME_SECTIONS = [
  {
    id: "archenova-inquiry",
    identity: "ArcheNova",
    title: "Inquiry.",
    description:
      "The pursuit of fundamental understanding.",
    category: "FUNDAMENTAL UNDERSTANDING",
  },
  {
    id: "archenova-observatory",
    identity: "ArcheNova",
    title: "Observatory.",
    description:
      "Observe Reality. Discover Principles.",
    category: "SCIENTIFIC DISCOVERY",
  },
  {
    id: "archenova-genesis",
    identity: "ArcheNova",
    title: "Genesis.",
    description:
      "The Origin of New Possibilities.",
    category: "ORIGINAL CREATION",
  },
  {
    id: "archenova-architecture-of-civilization",
    identity: "The Architecture",
    title: "of Civilization.",
    description:
      "Designing, building, and sustaining civilization.",
    category: "CIVILIZATION ARCHITECTURE",
  },
  {
    id: "archenova-civilization-os",
    identity: "Oryvanth",
    title: "Civilization OS.",
    description:
      "Architecting Oryvanth Civilization.",
    category: "CIVILIZATION INTELLIGENCE",
  },
] as const satisfies readonly {
  id: HomeSectionId;
  identity: string;
  title: string;
  description: string;
  category: string;
}[];

/* ==========================================================
   ARCHITECTURE MEMBERS

   These environments share a single
   Architecture visibility state.

   Existing section identifiers remain intact.

========================================================== */

export const ARCHITECTURE_MEMBERS = [
  "archenova-continuity",
  "work-models",
  "civilization-space",
  "archenova-valley",
] as const;

export type ArchitectureMemberId =
  (typeof ARCHITECTURE_MEMBERS)[number];

export function isArchitectureMember(
  value: string,
): value is ArchitectureMemberId {
  return ARCHITECTURE_MEMBERS.some(
    (member) => member === value,
  );
}

/* ==========================================================
   SECTION IDENTITY
========================================================== */

export function isHomeSectionId(
  value: string,
): value is HomeSectionId {
  return HOME_SECTIONS.some(
    (section) => section.id === value,
  );
}

export function getHomeContentId(
  id: HomeSectionId,
): string {
  return `${id}-collapsible-content`;
}

export function getHomeToggleId(
  id: HomeSectionId,
): string {
  return `${id}-collapsible-toggle`;
}

/* ==========================================================
   VISIBILITY OWNER

   Architecture members resolve to
   the shared Architecture environment.

========================================================== */

export function resolveHomeSectionId(
  value: string,
): HomeSectionId | null {
  if (isHomeSectionId(value)) {
    return value;
  }

  if (isArchitectureMember(value)) {
    return "archenova-architecture-of-civilization";
  }

  return null;
}

/* ==========================================================
   PROPERTIES
========================================================== */

type HomeCollapsibleSectionProps = {
  id: HomeSectionId;
  open: boolean;
  onToggle: () => void;
};

/* ==========================================================
   GALLERY ENTRANCE
========================================================== */

export default function HomeCollapsibleSection({
  id,
  open,
  onToggle,
}: HomeCollapsibleSectionProps) {
  const section = HOME_SECTIONS.find(
    (item) => item.id === id,
  );

  if (!section) {
    return null;
  }

  const controlledIds =
    id === "archenova-architecture-of-civilization"
      ? [
          getHomeContentId(id),
          ...ARCHITECTURE_MEMBERS,
        ].join(" ")
      : getHomeContentId(id);

  return (
    <h2
      className="an-home-collapse__heading"
      data-home-pager-ignore
    >
      <button
        id={getHomeToggleId(id)}
        type="button"
        className="an-home-collapse__toggle"
        aria-expanded={open}
        aria-controls={controlledIds}
        onClick={onToggle}
      >
        {/* ================================================
            OBSIDIAN SURFACE

            Decorative light and depth.
            No symbols or decorative icons.
        ================================================ */}

        <span
          className="an-home-gallery__atmosphere"
          aria-hidden="true"
        />

        <span
          className="an-home-gallery__reflection"
          aria-hidden="true"
        />

        {/* ================================================
            ENVIRONMENT IDENTITY
        ================================================ */}

        <span className="an-home-gallery__identity">
          <span className="an-home-gallery__category">
            {section.category}
          </span>

          <span className="an-home-gallery__name">
            <span className="an-home-gallery__prefix">
              {section.identity}
            </span>

            <span className="an-home-gallery__title">
              {section.title}
            </span>
          </span>

          <span className="an-home-gallery__description">
            {section.description}
          </span>
        </span>

        {/* ================================================
            QUIET INTERACTION
        ================================================ */}

        <span className="an-home-gallery__action">
          <span className="an-home-gallery__action-line" />

          <span className="an-home-gallery__action-text">
            {open ? "CLOSE" : "EXPLORE"}
          </span>
        </span>
      </button>
    </h2>
  );
}