import type { Metadata } from "next";

import ArcheNovaSpaceFrame from "../components/home/ArcheNovaSpaceFrame";
import CivilizationSynthesisPortal from "../components/home/CivilizationSynthesisPortal";
import CivilizationalRelationsPortal from "../components/home/CivilizationalRelationsPortal";
import ArcheNovaWorldGallery from "../components/home/ArcheNovaWorldGallery";

/* ==========================================================
   ARCHENOVA / CIVILIZATIONAL VISION

   INDEPENDENT CIVILIZATIONAL ENVIRONMENT
   2026

   ROUTE

   /civilizational-vision/

   PURPOSE

   Establish an independent environment for exploring
   the direction, principles, relationships, and spatial
   expression of the civilization ArcheNova seeks
   to make possible.

   ARCHITECTURE

   ARCHENOVA CIVILIZATIONAL VISION
   └─ ArcheNovaSpaceFrame
      ├─ 01 / SYNTHESIS
      │      ├─ Civilizational Charter
      │      └─ Civilizational Research
      │
      ├─ 02 / RELATIONS
      │      └─ Civilizational Relations
      │
      └─ 03 / WORLD
             └─ The ArcheNova World

   DESIGN PRINCIPLES

   - Independent from HOME.
   - Full-viewport civilizational environment.
   - Preserve existing three-chapter architecture.
   - Preserve all six constitutional charter articles.
   - Preserve complete original research content.
   - Preserve existing relations and world components.
   - Preserve existing accordion interactions.
   - Preserve existing chapter navigation.
   - Preserve existing visual identity.
   - Maintain a unified obsidian glass surface.
   - Support natural document scrolling.
   - Avoid HOME-specific scroll navigation.
   - Avoid duplicate section identifiers.
   - Reuse the global site header and Menu.
   - Reuse the global SiteBackground.
   - No additional external dependencies.

   CSS ownership:
   styles/globals.css

========================================================== */

/* ==========================================================
   PAGE METADATA
========================================================== */

export const metadata: Metadata = {
  title: "Civilizational Vision | ArcheNova",

  description:
    "Explore the direction of civilization through ArcheNova's civilizational synthesis, constitutional principles, scientific research, civilizational relations, and spatial vision.",
};

/* ==========================================================
   CIVILIZATIONAL VISION PAGE

   Independent route.

   The global RootLayout provides:

   - SiteBackground
   - ArcheNovaHeader
   - Menu
   - Site content infrastructure

   This page owns only its civilizational content.

========================================================== */

export default function CivilizationalVisionPage() {
  return (
    <main
      id="civilizational-vision-top"
      className="an-civilizational-vision"
      aria-label="ArcheNova Civilizational Vision"
    >
      {/* ==================================================
          INDEPENDENT CIVILIZATIONAL ENVIRONMENT

          A single outer environment containing
          all three civilizational chapters.

          Existing chapter content and interactions
          remain owned by their respective components.

      ================================================== */}

      <section
        id="archenova-space"
        className="an-civilizational-vision__environment"
        aria-label="The Direction of Civilization"
      >
        <div className="an-civilizational-vision__surface">

          {/* ==============================================
              ARCHENOVA CIVILIZATIONAL VISION

              01 — SYNTHESIS

              Civilizational principles,
              constitutional charter,
              and original research.

              02 — RELATIONS

              Independence, coexistence,
              and accountable relationships.

              03 — WORLD

              Spatial expression of the
              ArcheNova civilization framework.

          ============================================== */}

          <ArcheNovaSpaceFrame
            synthesis={
              <CivilizationSynthesisPortal />
            }
            relations={
              <CivilizationalRelationsPortal />
            }
            world={
              <ArcheNovaWorldGallery />
            }
          />

        </div>
      </section>
    </main>
  );
}