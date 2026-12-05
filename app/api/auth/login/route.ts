/* ==========================================================
   ARCHENOVA
   SOVEREIGN ACCESS ARCHITECTURE

   Phase 01.02
   Authentication Endpoint

   - Server-side access key verification
   - Cryptographic session issuance
   - Same-origin request enforcement
   - Fetch Metadata validation
   - Bounded request body
   - Strict cookie policy
   - Fail-closed authentication
   - No external authentication dependency
========================================================== */

import { NextRequest, NextResponse } from "next/server";

import {
  AUTH_MAX_ACCESS_KEY_LENGTH,
  authenticateAndCreateSession,
  isAuthConfigured,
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

const MAX_REQUEST_BODY_BYTES = 4096;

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

type AuthenticationErrorCode =
  | "INVALID_REQUEST"
  | "FORBIDDEN_ORIGIN"
  | "UNSUPPORTED_MEDIA_TYPE"
  | "REQUEST_TOO_LARGE"
  | "ACCESS_DENIED"
  | "METHOD_NOT_ALLOWED"
  | "SERVICE_UNAVAILABLE";

interface AuthenticationFailure {
  success: false;

  code: AuthenticationErrorCode;

  message: string;
}

interface AuthenticationSuccess {
  success: true;

  redirectTo: "/home/";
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
  code: AuthenticationErrorCode,
  message: string
): NextResponse<AuthenticationFailure> {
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

function createAccessDeniedResponse() {
  return createErrorResponse(
    401,
    "ACCESS_DENIED",
    "Access denied."
  );
}

function createUnavailableResponse() {
  return createErrorResponse(
    503,
    "SERVICE_UNAVAILABLE",
    "Authentication is temporarily unavailable."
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

    const allowedOrigins = getAllowedOrigins();

    if (!allowedOrigins.has(parsedOrigin.origin)) {
      return false;
    }

    /*
     * The browser origin must match the request
     * destination origin.
     */

    if (
      parsedOrigin.origin !== request.nextUrl.origin
    ) {
      return false;
    }

    /*
     * Fetch Metadata provides an additional
     * browser-side cross-origin defense.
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
   07. CONTENT TYPE VALIDATION
========================================================== */

function hasSupportedContentType(
  request: NextRequest
): boolean {
  const contentType =
    request.headers.get("content-type");

  if (!contentType) {
    return false;
  }

  const mediaType = contentType
    .split(";")[0]
    .trim()
    .toLowerCase();

  return mediaType === "application/json";
}

/* ==========================================================
   08. BOUNDED REQUEST BODY
========================================================== */

class RequestBodyError extends Error {
  constructor(
    public readonly reason:
      | "too-large"
      | "invalid"
  ) {
    super("Invalid authentication request body.");

    this.name = "RequestBodyError";
  }
}

async function readBoundedJson(
  request: NextRequest
): Promise<unknown> {
  const declaredLength =
    request.headers.get("content-length");

  if (declaredLength !== null) {
    if (!/^[0-9]+$/.test(declaredLength)) {
      throw new RequestBodyError("invalid");
    }

    const length = Number(declaredLength);

    if (!Number.isSafeInteger(length)) {
      throw new RequestBodyError("invalid");
    }

    if (length > MAX_REQUEST_BODY_BYTES) {
      throw new RequestBodyError("too-large");
    }
  }

  if (!request.body) {
    throw new RequestBodyError("invalid");
  }

  const reader = request.body.getReader();

  const decoder = new TextDecoder("utf-8", {
    fatal: true,
  });

  let totalBytes = 0;

  let body = "";

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      if (!value) {
        continue;
      }

      totalBytes += value.byteLength;

      if (totalBytes > MAX_REQUEST_BODY_BYTES) {
        try {
          await reader.cancel();
        } catch {
          // The request remains rejected.
        }

        throw new RequestBodyError("too-large");
      }

      body += decoder.decode(value, {
        stream: true,
      });
    }

    body += decoder.decode();

    if (!body) {
      throw new RequestBodyError("invalid");
    }

    return JSON.parse(body) as unknown;
  } catch (error) {
    if (error instanceof RequestBodyError) {
      throw error;
    }

    throw new RequestBodyError("invalid");
  } finally {
    reader.releaseLock();
  }
}

/* ==========================================================
   09. ACCESS KEY EXTRACTION
========================================================== */

function extractAccessKey(
  body: unknown
): string | null {
  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    return null;
  }

  const record =
    body as Record<string, unknown>;

  const keys = Object.keys(record);

  /*
   * The authentication endpoint accepts only
   * the explicitly defined accessKey field.
   */

  if (
    keys.length !== 1 ||
    keys[0] !== "accessKey"
  ) {
    return null;
  }

  const candidate = record.accessKey;

  if (
    typeof candidate !== "string" ||
    candidate.length === 0 ||
    candidate.length >
      AUTH_MAX_ACCESS_KEY_LENGTH
  ) {
    return null;
  }

  /*
   * Do not trim, transform or normalize
   * the submitted credential.
   */

  return candidate;
}

/* ==========================================================
   10. AUTHENTICATION ENDPOINT
========================================================== */

export async function POST(
  request: NextRequest
) {
  try {
    /*
     * Gate 01
     * Request origin verification.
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
     * Content type verification.
     */

    if (!hasSupportedContentType(request)) {
      return createErrorResponse(
        415,
        "UNSUPPORTED_MEDIA_TYPE",
        "Unsupported request format."
      );
    }

    /*
     * Gate 03
     * Authentication configuration.
     */

    if (!isAuthConfigured()) {
      return createUnavailableResponse();
    }

    /*
     * Gate 04
     * Bounded request parsing.
     */

    let body: unknown;

    try {
      body = await readBoundedJson(request);
    } catch (error) {
      if (
        error instanceof RequestBodyError &&
        error.reason === "too-large"
      ) {
        return createErrorResponse(
          413,
          "REQUEST_TOO_LARGE",
          "Request exceeds the permitted size."
        );
      }

      return createErrorResponse(
        400,
        "INVALID_REQUEST",
        "Invalid authentication request."
      );
    }

    /*
     * Gate 05
     * Credential extraction.
     */

    const accessKey = extractAccessKey(body);

    if (accessKey === null) {
      return createErrorResponse(
        400,
        "INVALID_REQUEST",
        "Invalid authentication request."
      );
    }

    /*
     * Gate 06
     * Cryptographic authentication.
     *
     * No session may be issued unless the
     * supplied access key is verified.
     */

    const session =
      await authenticateAndCreateSession(
        accessKey
      );

    if (!session) {
      return createAccessDeniedResponse();
    }

    /*
     * Gate 07
     * Authorized response.
     *
     * The signed token is transmitted only
     * through the protected session cookie.
     */

    const response =
      NextResponse.json<AuthenticationSuccess>(
        {
          success: true,

          redirectTo: "/home/",
        },
        {
          status: 200,

          headers: createSecurityHeaders(),
        }
      );

    response.cookies.set(
      session.cookie.name,
      session.cookie.value,
      session.cookie.options
    );

    return response;
  } catch {
    /*
     * Fail closed.
     *
     * Never expose credentials, signing secrets,
     * session tokens or internal exception details.
     */

    return createUnavailableResponse();
  }
}

/* ==========================================================
   11. METHOD RESTRICTIONS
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
   12. SECURITY BOUNDARY

   This endpoint establishes authenticated
   cryptographic session issuance.

   It does not independently establish:

   - Global route protection
   - Individual identity
   - Distributed request rate limiting
   - Individual session revocation
   - Protection of public static resources
   - Protection against compromised clients

   These responsibilities belong to subsequent
   layers of the Sovereign Access Architecture.

   Authentication must precede authorization.
   Authorization must precede protected access.
========================================================== */