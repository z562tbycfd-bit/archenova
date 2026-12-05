/* ==========================================================
  ARCHENOVA
  SOVEREIGN ACCESS ARCHITECTURE

  Phase 01.04
  Global Access Boundary

  - Default-deny access architecture
  - Explicit public resource allowlist
  - Cryptographic session verification
  - Protected page access
  - Protected API access
  - Protected data access
  - Fail-closed authorization
  - No external authentication dependency

  Runtime:
  Next.js 14 Middleware / Edge Runtime

  IMPORTANT:
  Middleware is an early authorization boundary,
  not the sole security authority.
========================================================== */

import {
 NextRequest,
 NextResponse,
} from "next/server";

import {
 AUTH_COOKIE_NAME,
 verifySession,
 createExpiredSessionCookie,
} from "./lib/auth/session";

/* ==========================================================
  01. PUBLIC ACCESS POLICY

  Everything not explicitly classified as public
  is treated as protected.
========================================================== */

const PUBLIC_EXACT_PATHS = new Set<string>([
 /*
  * Sovereign Gate
  */

 "/",

 /*
  * Authentication endpoints
  */

 "/api/auth/login",

 "/api/auth/logout",

 /*
  * Essential Gate visual resources
  */

 "/images/archenova-gate-poster.jpg",

 "/videos/archenova-cosmos.mp4",

 /*
  * Browser metadata
  */

 "/favicon.ico",

 "/robots.txt",
]);

/*
* Next.js framework assets required for rendering.
*
* IMPORTANT:
* These assets must not contain confidential
* research data, credentials or private records.
*/

const PUBLIC_FRAMEWORK_PREFIXES = [
 "/_next/static/",
] as const;

/* ==========================================================
  02. PATH NORMALIZATION
========================================================== */

function normalizePathname(
 pathname: string
): string {
 if (pathname === "/") {
   return "/";
 }

 const normalized =
   pathname.replace(/\/+$/, "");

 return normalized || "/";
}

/* ==========================================================
  03. PATH CLASSIFICATION
========================================================== */

function isPublicPath(
 pathname: string
): boolean {
 const normalized =
   normalizePathname(pathname);

 if (
   PUBLIC_EXACT_PATHS.has(normalized)
 ) {
   return true;
 }

 return PUBLIC_FRAMEWORK_PREFIXES.some(
   (prefix) =>
     pathname.startsWith(prefix)
 );
}

function isApiPath(
 pathname: string
): boolean {
 const normalized =
   normalizePathname(pathname);

 return (
   normalized === "/api" ||
   normalized.startsWith("/api/")
 );
}

function isProtectedResourcePath(
 pathname: string
): boolean {
 const normalized =
   normalizePathname(pathname);

 /*
  * Direct data and resource requests must
  * receive an authorization error rather
  * than an HTML redirect.
  */

 const resourcePrefixes = [
   "/data/",
   "/images/",
   "/videos/",
   "/fonts/",
   "/assets/",
   "/documents/",
   "/downloads/",
   "/_next/",
 ];

 if (
   resourcePrefixes.some(
     (prefix) =>
       normalized.startsWith(prefix)
   )
 ) {
   return true;
 }

 const resourceRoots = [
   "/data",
   "/images",
   "/videos",
   "/fonts",
   "/assets",
   "/documents",
   "/downloads",
   "/_next",
 ];

 if (
   resourceRoots.includes(normalized)
 ) {
   return true;
 }

 /*
  * File-like paths are also treated as
  * resource requests.
  *
  * This classification does not grant access.
  */

 return /\/[^/]+\.[^/]+$/.test(
   normalized
 );
}

/* ==========================================================
  04. SECURITY RESPONSE HEADERS
========================================================== */

function applySecurityHeaders(
 response: NextResponse
): NextResponse {
 response.headers.set(
   "Cache-Control",
   "private, no-store, no-cache, max-age=0, must-revalidate"
 );

 response.headers.set(
   "Pragma",
   "no-cache"
 );

 response.headers.set(
   "Expires",
   "0"
 );

 response.headers.set(
   "X-Content-Type-Options",
   "nosniff"
 );

 response.headers.set(
   "X-Frame-Options",
   "DENY"
 );

 response.headers.set(
   "Referrer-Policy",
   "no-referrer"
 );

 response.headers.set(
   "X-Robots-Tag",
   "noindex, nofollow, noarchive, nosnippet"
 );

 response.headers.set(
   "Cross-Origin-Resource-Policy",
   "same-origin"
 );

 /*
  * Preserve existing Next.js Vary values
  * while distinguishing cookie-dependent
  * responses.
  */

 const existingVary =
   response.headers.get("Vary");

 if (existingVary !== "*") {
   const values = (
     existingVary || ""
   )
     .split(",")
     .map((value) => value.trim())
     .filter(Boolean);

   if (
     !values.some(
       (value) =>
         value.toLowerCase() === "cookie"
     )
   ) {
     values.push("Cookie");
   }

   response.headers.set(
     "Vary",
     values.join(", ")
   );
 }

 return response;
}

/* ==========================================================
  05. SESSION COOKIE CLEANUP
========================================================== */

function clearInvalidSession(
 response: NextResponse
): NextResponse {
 const expiredCookie =
   createExpiredSessionCookie();

 response.cookies.set(
   expiredCookie.name,
   expiredCookie.value,
   expiredCookie.options
 );

 return response;
}

/* ==========================================================
  06. PUBLIC ACCESS RESPONSE
========================================================== */

function createPublicResponse(
 pathname: string
): NextResponse {
 const response = NextResponse.next();

 /*
  * Preserve normal framework asset caching.
  *
  * These resources are explicitly public.
  */

 if (
   PUBLIC_FRAMEWORK_PREFIXES.some(
     (prefix) =>
       pathname.startsWith(prefix)
   )
 ) {
   return response;
 }

 return applySecurityHeaders(response);
}

/* ==========================================================
  07. AUTHORIZED ACCESS RESPONSE
========================================================== */

function createAuthorizedResponse():
 NextResponse {
 const response = NextResponse.next();

 /*
  * Authorization decisions must not be
  * reused through shared response caches.
  */

 return applySecurityHeaders(response);
}

/* ==========================================================
  08. UNAUTHORIZED API RESPONSE
========================================================== */

function createUnauthorizedApiResponse():
 NextResponse {
 return applySecurityHeaders(
   NextResponse.json(
     {
       success: false,

       code: "AUTHENTICATION_REQUIRED",

       message:
         "A valid ArcheNova session is required.",
     },
     {
       status: 401,
     }
   )
 );
}

/* ==========================================================
  09. UNAUTHORIZED RESOURCE RESPONSE
========================================================== */

function createUnauthorizedResourceResponse():
 NextResponse {
 return applySecurityHeaders(
   new NextResponse(
     "Authentication required.",
     {
       status: 401,

       headers: {
         "Content-Type":
           "text/plain; charset=utf-8",
       },
     }
   )
 );
}

/* ==========================================================
  10. UNAUTHORIZED PAGE RESPONSE
========================================================== */

function createGateRedirect(
 request: NextRequest
): NextResponse {
 /*
  * Redirect only to the fixed Gate location.
  *
  * Do not accept an externally supplied
  * redirect destination.
  */

 const gateUrl =
   request.nextUrl.clone();

 gateUrl.pathname = "/";

 gateUrl.search = "";

 gateUrl.hash = "";

 /*
  * A 303 redirect prevents an unauthorized
  * POST body from being forwarded to Gate.
  */

 const response =
   NextResponse.redirect(
     gateUrl,
     303
   );

 return applySecurityHeaders(response);
}

/* ==========================================================
  11. UNAUTHORIZED ACCESS DECISION
========================================================== */

function createUnauthorizedResponse(
 request: NextRequest,
 hadSessionCookie: boolean
): NextResponse {
 const pathname =
   request.nextUrl.pathname;

 let response: NextResponse;

 /*
  * API clients receive a structured
  * authentication error.
  */

 if (isApiPath(pathname)) {
   response =
     createUnauthorizedApiResponse();
 }

 /*
  * Resource requests must not receive
  * the public Gate HTML document.
  */

 else if (
   isProtectedResourcePath(pathname)
 ) {
   response =
     createUnauthorizedResourceResponse();
 }

 /*
  * Non-navigation methods receive an
  * authorization error.
  */

 else if (
   request.method !== "GET" &&
   request.method !== "HEAD"
 ) {
   response =
     createUnauthorizedResourceResponse();
 }

 /*
  * Unauthorized page navigation returns
  * the visitor to the public Gate.
  */

 else {
   response =
     createGateRedirect(request);
 }

 /*
  * Remove malformed or expired cookies
  * when they are present.
  */

 if (hadSessionCookie) {
   return clearInvalidSession(response);
 }

 return response;
}

/* ==========================================================
  12. GLOBAL ACCESS BOUNDARY
========================================================== */

export async function middleware(
 request: NextRequest
): Promise<NextResponse> {
 const pathname =
   request.nextUrl.pathname;

 /*
  * Gate 01
  *
  * Explicit public resource classification.
  */

 if (isPublicPath(pathname)) {
   return createPublicResponse(
     pathname
   );
 }

 /*
  * Gate 02
  *
  * Retrieve the protected session cookie.
  */

 const sessionCookie =
   request.cookies.get(
     AUTH_COOKIE_NAME
   );

 const token =
   sessionCookie?.value;

 /*
  * Gate 03
  *
  * Missing credentials never grant access.
  */

 if (!token) {
   return createUnauthorizedResponse(
     request,
     sessionCookie !== undefined
   );
 }

 /*
  * Gate 04
  *
  * Cryptographically verify the session.
  *
  * Cookie presence alone is not sufficient.
  */

 try {
   const session =
     await verifySession(token);

   if (!session) {
     return createUnauthorizedResponse(
       request,
       true
     );
   }

   /*
    * Gate 05
    *
    * A valid session may proceed to
    * subsequent authorization layers.
    */

   return createAuthorizedResponse();
 } catch {
   /*
    * Fail closed.
    *
    * Unexpected verification errors
    * never grant protected access.
    */

   return createUnauthorizedResponse(
     request,
     true
   );
 }
}

/* ==========================================================
  13. GLOBAL MATCHER

  Apply the access boundary to all routes.

  Do not exclude:
  - API routes
  - JSON files
  - public/data
  - dynamic routes
  - research resources
  - paths containing file extensions

  Public access is determined by the
  explicit allowlist above.
========================================================== */

export const config = {
 matcher: [
   "/:path*",
 ],
};

/* ==========================================================
  14. SECURITY BOUNDARY

  This middleware establishes an early
  global authorization boundary.

  It does not independently establish:

  - Complete application confidentiality
  - Protection against framework-level bypasses
  - Independent server-side authorization
  - Protection of confidential client bundles
  - Distributed request rate limiting
  - Individual identity or session revocation
  - Protection of historical deployments
  - Removal of previously public content

  Next.js security updates, independent
  server-side checks and protected data
  architecture remain mandatory.

  No valid session.
  No protected access.

  Reality retains veto.
========================================================== */