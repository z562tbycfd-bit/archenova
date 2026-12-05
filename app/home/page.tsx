/* ==========================================================
   ARCHENOVA
   SOVEREIGN ACCESS ARCHITECTURE

   Phase 01.05.1-A
   Space Authorization

   PROTECTED CIVILIZATION SPACE
   2026

   - Independent server-side authorization
   - Request-time cryptographic verification
   - Default-deny access policy
   - Fail-closed authorization
   - Dynamic protected rendering
   - Preservation of the original HOME interface
   - No external authentication dependency

   The original Obsidian Civilization Gallery
   is preserved in HomeClient.tsx.

   Middleware is an early access boundary.

   This page independently verifies the
   current session before rendering Space.

========================================================== */

import {
  requirePageAuthorization,
} from "../../lib/auth/authorization";

import HomeClient from "./HomeClient";

/* ==========================================================
   01. SERVER RUNTIME

   Execute the independent authorization
   boundary in the Node.js server runtime.

========================================================== */

export const runtime = "nodejs";

/* ==========================================================
   02. REQUEST-TIME RENDERING

   Protected Space must not be served as
   an unconditional static page.

   Authorization is evaluated during
   server-side request rendering.

========================================================== */

export const dynamic = "force-dynamic";

export const revalidate = 0;

/* ==========================================================
   03. PROTECTED CIVILIZATION SPACE

   The original client-side interface
   remains unchanged.

   No session token or authentication
   secret is passed to the client.

========================================================== */

export default async function HomePage() {
  /*
   * Gate 01
   *
   * Independently verify the current
   * cryptographic session.
   *
   * This verification does not rely on
   * middleware authorization headers.
   *
   * Missing, expired or invalid sessions
   * are redirected to the Sovereign Gate.
   */

  await requirePageAuthorization();

  /*
   * Gate 02
   *
   * Render the original ArcheNova Space
   * only after successful authorization.
   *
   * Preserve:
   *
   * - HomeSectionPager
   * - MobileHomeScrollReset
   * - Oryvanth Civilization
   * - ArcheNova Inquiry
   * - ArcheNova Observatory
   * - ArcheNova Genesis
   * - Architecture of Civilization
   * - Civilization Continuity
   * - Work Models
   * - Civilization Space
   * - ArcheNova Valley
   * - Civilization OS
   * - Existing HOME footer
   * - Existing visibility states
   * - Existing navigation and scrolling
   * - Existing glass architecture
   */

  return <HomeClient />;
}

/* ==========================================================
   04. SECURITY BOUNDARY

   This page establishes an independent
   server-side authorization boundary
   for the /home/ route.

   It does not independently protect:

   - Other application routes
   - Public JavaScript bundles
   - Public static resources
   - Protected API operations
   - Previously disclosed information
   - Previously cached client-side content

   Every protected route and sensitive
   data operation requires its own
   authorization enforcement.

   No valid session.
   No protected Space rendering.

   Reality retains veto.

========================================================== */