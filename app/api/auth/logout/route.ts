/* ==========================================================
   ARCHENOVA
   SOVEREIGN ACCESS ARCHITECTURE

   Phase 01.03
   Session Termination

   - Server-side session cookie removal
   - Same-origin request enforcement
   - Fetch Metadata validation
   - POST-only termination
   - Idempotent logout
   - Strict cookie policy
   - No-cache security responses
   - No external authentication dependency
========================================================== */

import { NextRequest, NextResponse } from "next/server";

import {
  createExpiredSessionCookie,
} from "../../../../lib/auth/session";

/* ==========================================================
   01. RUNTIME CONFIGURATION
========================================================== */

export const runtime = "nodejs";

export const dynamic = "force-dynamic";

export const revalidate = 0;

/* ==========================================================
   02. SECURITY CONSTANTS
========================================================== */

const PRODUCTION_ORIGINS = new Set([
  "https://www.archenova.org",
  "https://archenova.org",
]);

const DEVELOPMENT_ORIGINS = new Set([
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

/* ==========================================================
   03. RESPONSE TYPES
========================================================== */

type SessionTerminationErrorCode =
  | "FORBIDDEN_ORIGIN"
  | "INVALID_REQUEST"
  | "METHOD_NOT_ALLOWED"
  | "SERVICE_UNAVAILABLE";

interface SessionTerminationFailure {
  success: false;

  code: SessionTerminationErrorCode;

  message: string;
}

interface SessionTerminationSuccess {
  success: true;

  redirectTo: "/";
}

/* ==========================================================
   04. SECURITY RESPONSE HEADERS
========================================================== */

function createSecurityHeaders(): Headers {
  return new Headers({
    "Cache-Control":
      "no-store, no-cache, private, max-age=0, must-revalidate",

    Pragma: "no-cache",

    Expires: "0",

    "X-Content-Type-Options": "nosniff",

    "X-Frame-Options": "DENY",

    "Referrer-Policy": "no-referrer",

    "X-Robots-Tag":
      "noindex, nofollow, noarchive, nosnippet",

    "Cross-Origin-Resource-Policy":
      "same-origin",
  });
}

/* ==========================================================
   05. RESPONSE FACTORIES
========================================================== */

function createErrorResponse(
  status: number,
  code: SessionTerminationErrorCode,
  message: string
): NextResponse<SessionTerminationFailure> {
  return NextResponse.json(
    {
      success: false,
      code,
      message,
    },
    {
      status,
      headers: createSecurityHeaders(),
    }
  );
}

function createUnavailableResponse() {
  return createErrorResponse(
    503,
    "SERVICE_UNAVAILABLE",
    "Session termination is temporarily unavailable."
  );
}

/* ==========================================================
   06. ORIGIN VALIDATION
========================================================== */

function getAllowedOrigins(): Set<string> {
  if (process.env.NODE_ENV === "production") {
    return new Set(PRODUCTION_ORIGINS);
  }

  return new Set([
    ...PRODUCTION_ORIGINS,
    ...DEVELOPMENT_ORIGINS,
  ]);
}

function isTrustedRequestOrigin(
  request: NextRequest
): boolean {
  const origin = request.headers.get("origin");

  if (!origin || origin === "null") {
    return false;
  }

  try {
    const parsedOrigin = new URL(origin);

    /*
     * Reject malformed or non-canonical origins.
     */

    if (parsedOrigin.origin !== origin) {
      return false;
    }

    /*
     * Enforce the explicit origin allowlist.
     */

    const allowedOrigins = getAllowedOrigins();

    if (!allowedOrigins.has(parsedOrigin.origin)) {
      return false;
    }

    /*
     * The origin must match the destination.
     */

    if (
      parsedOrigin.origin !== request.nextUrl.origin
    ) {
      return false;
    }

    /*
     * Additional browser-side protection
     * against cross-origin requests.
     */

    const fetchSite =
      request.headers.get("sec-fetch-site");

    if (
      fetchSite !== null &&
      fetchSite !== "same-origin"
    ) {
      return false;
    }

    const fetchMode =
      request.headers.get("sec-fetch-mode");

    if (
      fetchMode !== null &&
      fetchMode !== "cors" &&
      fetchMode !== "same-origin"
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

/* ==========================================================
   07. EMPTY REQUEST BODY VALIDATION
========================================================== */

/*
 * Session termination requires no credentials,
 * session identifier or user-supplied payload.
 *
 * The browser automatically supplies the
 * existing session cookie.
 */

async function hasEmptyRequestBody(
  request: NextRequest
): Promise<boolean> {
  const declaredLength =
    request.headers.get("content-length");

  if (
    declaredLength !== null &&
    declaredLength !== "0"
  ) {
    return false;
  }

  if (!request.body) {
    return true;
  }

  const reader = request.body.getReader();

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        return true;
      }

      if (value && value.byteLength > 0) {
        try {
          await reader.cancel();
        } catch {
          // The request remains rejected.
        }

        return false;
      }
    }
  } catch {
    return false;
  } finally {
    reader.releaseLock();
  }
}

/* ==========================================================
   08. SESSION TERMINATION ENDPOINT
========================================================== */

export async function POST(
  request: NextRequest
) {
  try {
    /*
     * Gate 01
     * Verify the request origin.
     */

    if (!isTrustedRequestOrigin(request)) {
      return createErrorResponse(
        403,
        "FORBIDDEN_ORIGIN",
        "Request not permitted."
      );
    }

    /*
     * Gate 02
     * Reject unnecessary request payloads.
     */

    if (!(await hasEmptyRequestBody(request))) {
      return createErrorResponse(
        400,
        "INVALID_REQUEST",
        "Invalid session termination request."
      );
    }

    /*
     * Gate 03
     * Create an expired session cookie.
     *
     * Session verification is intentionally
     * not required for cookie removal.
     *
     * Expired, malformed or missing session
     * cookies must not prevent logout.
     */

    const expiredCookie =
      createExpiredSessionCookie();

    /*
     * Gate 04
     * Construct a non-cacheable response.
     */

    const response =
      NextResponse.json<SessionTerminationSuccess>(
        {
          success: true,

          redirectTo: "/",
        },
        {
          status: 200,

          headers: createSecurityHeaders(),
        }
      );

    /*
     * Gate 05
     * Instruct the browser to remove the cookie.
     *
     * Cookie name, path and security attributes
     * remain consistent with session issuance.
     */

    response.cookies.set(
      expiredCookie.name,
      expiredCookie.value,
      expiredCookie.options
    );

    return response;
  } catch {
    /*
     * Never expose internal exception details
     * or authentication configuration.
     */

    return createUnavailableResponse();
  }
}

/* ==========================================================
   09. METHOD RESTRICTIONS
========================================================== */

function createMethodNotAllowedResponse() {
  const response = createErrorResponse(
    405,
    "METHOD_NOT_ALLOWED",
    "Method not permitted."
  );

  response.headers.set("Allow", "POST");

  return response;
}

export function GET() {
  return createMethodNotAllowedResponse();
}

export function PUT() {
  return createMethodNotAllowedResponse();
}

export function PATCH() {
  return createMethodNotAllowedResponse();
}

export function DELETE() {
  return createMethodNotAllowedResponse();
}

export function OPTIONS() {
  return createMethodNotAllowedResponse();
}

export function HEAD() {
  const headers = createSecurityHeaders();

  headers.set("Allow", "POST");

  return new NextResponse(null, {
    status: 405,
    headers,
  });
}

/* ==========================================================
   10. SECURITY BOUNDARY

   This endpoint instructs the browser to remove
   its authentication session cookie.

   It does not independently establish:

   - Server-side revocation of copied tokens
   - Individual identity revocation
   - Global session invalidation
   - Route-level authorization
   - Protection of publicly deployed assets
   - Removal of previously downloaded content

   A copied session token may remain valid
   until its cryptographic expiration or
   signing-secret rotation.

   Cookie removal must be combined with
   independent authorization enforcement.

   Access must remain controllable.
   Authority must remain relinquishable.
========================================================== */