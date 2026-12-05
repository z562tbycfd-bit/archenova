/* ==========================================================
  ARCHENOVA
  SOVEREIGN ACCESS ARCHITECTURE

  Phase 01.05
  Server-side Authorization

  - Independent cryptographic verification
  - Server Component authorization
  - Route Handler authorization
  - Same-origin mutation enforcement
  - Request-time session validation
  - Protected response construction
  - Fail-closed access decisions
  - No external authentication dependency

  Runtime:
  Next.js 14 App Router

  Authorization must not depend exclusively
  on middleware execution.
========================================================== */

import "server-only";

import { cookies } from "next/headers";

import { redirect } from "next/navigation";

import {
 NextRequest,
 NextResponse,
} from "next/server";

import {
 AUTH_COOKIE_NAME,
 verifySession,
 type AuthSessionPayload,
} from "./session";

/* ==========================================================
  01. AUTHORIZATION CONSTANTS
========================================================== */

export const AUTH_GATE_PATH = "/" as const;

export const AUTH_SPACE_PATH = "/home/" as const;

const PRODUCTION_ORIGINS = new Set([
 "https://www.archenova.org",
 "https://archenova.org",
]);

const DEVELOPMENT_ORIGINS = new Set([
 "http://localhost:3000",
 "http://127.0.0.1:3000",
]);

const SAFE_HTTP_METHODS = new Set([
 "GET",
 "HEAD",
 "OPTIONS",
]);

/* ==========================================================
  02. AUTHORIZATION TYPES
========================================================== */

export type AuthorizationFailureCode =
 | "AUTHENTICATION_REQUIRED"
 | "FORBIDDEN_ORIGIN";

export interface AuthorizationSuccess {
 authorized: true;

 session: AuthSessionPayload;
}

export interface AuthorizationFailure {
 authorized: false;

 status: 401 | 403;

 code: AuthorizationFailureCode;
}

export type AuthorizationResult =
 | AuthorizationSuccess
 | AuthorizationFailure;

export interface AuthorizationErrorBody {
 success: false;

 code: AuthorizationFailureCode;

 message: string;
}

/* ==========================================================
  03. AUTHORIZATION DECISION FACTORIES
========================================================== */

function createAuthenticationRequired():
 AuthorizationFailure {
 return {
   authorized: false,

   status: 401,

   code: "AUTHENTICATION_REQUIRED",
 };
}

function createForbiddenOrigin():
 AuthorizationFailure {
 return {
   authorized: false,

   status: 403,

   code: "FORBIDDEN_ORIGIN",
 };
}

function createAuthorizationSuccess(
 session: AuthSessionPayload
): AuthorizationSuccess {
 return {
   authorized: true,

   session,
 };
}

/* ==========================================================
  04. INDEPENDENT SESSION VERIFICATION

  Never trust a client-supplied authentication
  flag or an upstream authorization header.

  Every authorization decision must originate
  from cryptographic session verification.
========================================================== */

async function verifyAuthorizationToken(
 token: unknown
): Promise<AuthorizationResult> {
 try {
   if (
     typeof token !== "string" ||
     token.length === 0
   ) {
     return createAuthenticationRequired();
   }

   const session =
     await verifySession(token);

   if (!session) {
     return createAuthenticationRequired();
   }

   return createAuthorizationSuccess(
     session
   );
 } catch {
   /*
    * Fail closed.
    */

   return createAuthenticationRequired();
 }
}

/* ==========================================================
  05. SERVER COMPONENT AUTHORIZATION

  This function reads cookies directly from
  the current server-side request.

  It does not depend on middleware headers
  or middleware execution.
========================================================== */

export async function getServerAuthorization():
 Promise<AuthorizationResult> {
 try {
   /*
    * Next.js 14 provides synchronous cookies().
    */

   const cookieStore = cookies();

   const token =
     cookieStore.get(
       AUTH_COOKIE_NAME
     )?.value;

   return await verifyAuthorizationToken(
     token
   );
 } catch {
   return createAuthenticationRequired();
 }
}

/* ==========================================================
  06. OPTIONAL SERVER SESSION

  Use when the application needs to determine
  whether the current request is authenticated
  without automatically redirecting.
========================================================== */

export async function getServerSession():
 Promise<AuthSessionPayload | null> {
 const authorization =
   await getServerAuthorization();

 if (authorization.authorized === false) {
   return null;
 }

 return authorization.session;
}

/* ==========================================================
  07. SERVER PAGE AUTHORIZATION

  Use before rendering protected page content
  or retrieving protected server-side data.

  Next.js redirect() throws an internal
  control-flow exception.

  Do not place redirect() inside a catch
  block that suppresses that exception.
========================================================== */

export async function requirePageAuthorization():
 Promise<AuthSessionPayload> {
 const authorization =
   await getServerAuthorization();

 if (authorization.authorized === false) {
   redirect(AUTH_GATE_PATH);
 }

 return authorization.session;
}

/* ==========================================================
  08. SERVER DATA AUTHORIZATION

  Protected data functions may require an
  authenticated session without introducing
  navigation-specific redirect behavior.
========================================================== */

export class ServerAuthorizationError
 extends Error {
 public readonly code =
   "AUTHENTICATION_REQUIRED" as const;

 public readonly status = 401 as const;

 constructor() {
   super(
     "A valid ArcheNova session is required."
   );

   this.name =
     "ServerAuthorizationError";
 }
}

export async function requireServerAuthorization():
 Promise<AuthSessionPayload> {
 const authorization =
   await getServerAuthorization();

 if (authorization.authorized === false) {
   throw new ServerAuthorizationError();
 }

 return authorization.session;
}

export function isServerAuthorizationError(
 error: unknown
): error is ServerAuthorizationError {
 return (
   error instanceof ServerAuthorizationError
 );
}

/* ==========================================================
  09. TRUSTED ORIGIN POLICY
========================================================== */

function getAllowedOrigins(): Set<string> {
 if (
   process.env.NODE_ENV === "production"
 ) {
   return new Set(
     PRODUCTION_ORIGINS
   );
 }

 return new Set([
   ...PRODUCTION_ORIGINS,
   ...DEVELOPMENT_ORIGINS,
 ]);
}

function isSafeHttpMethod(
 method: string
): boolean {
 return SAFE_HTTP_METHODS.has(
   method.toUpperCase()
 );
}

/* ==========================================================
  10. SAME-ORIGIN REQUEST VERIFICATION

  Origin validation is required for
  state-changing requests.

  Read-only GET and HEAD requests must
  never perform state-changing operations.
========================================================== */

export function isTrustedMutationOrigin(
 request: NextRequest
): boolean {
 const origin =
   request.headers.get("origin");

 if (!origin || origin === "null") {
   return false;
 }

 try {
   const parsedOrigin =
     new URL(origin);

   /*
    * Reject malformed and non-canonical
    * origin representations.
    */

   if (
     parsedOrigin.origin !== origin
   ) {
     return false;
   }

   const allowedOrigins =
     getAllowedOrigins();

   if (
     !allowedOrigins.has(
       parsedOrigin.origin
     )
   ) {
     return false;
   }

   /*
    * Enforce same-origin requests.
    */

   if (
     parsedOrigin.origin !==
     request.nextUrl.origin
   ) {
     return false;
   }

   /*
    * Additional Fetch Metadata validation.
    */

   const fetchSite =
     request.headers.get(
       "sec-fetch-site"
     );

   if (
     fetchSite !== null &&
     fetchSite !== "same-origin"
   ) {
     return false;
   }

   const fetchMode =
     request.headers.get(
       "sec-fetch-mode"
     );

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
  11. API ROUTE AUTHORIZATION

  Route Handlers must independently verify
  the session before executing protected
  operations.

  Mutation requests additionally require
  a trusted same-origin request.
========================================================== */

export async function authorizeApiRequest(
 request: NextRequest
): Promise<AuthorizationResult> {
 try {
   /*
    * Gate 01
    *
    * Read the original session cookie.
    */

   const token =
     request.cookies.get(
       AUTH_COOKIE_NAME
     )?.value;

   /*
    * Gate 02
    *
    * Independently verify cryptographic
    * session validity.
    */

   const authorization =
     await verifyAuthorizationToken(
       token
     );

   if (authorization.authorized === false) {
     return authorization;
   }

   /*
    * Gate 03
    *
    * Enforce same-origin protection for
    * non-safe HTTP methods.
    */

   if (
     !isSafeHttpMethod(
       request.method
     ) &&
     !isTrustedMutationOrigin(
       request
     )
   ) {
     return createForbiddenOrigin();
   }

   /*
    * Gate 04
    *
    * Return the verified session.
    */

   return authorization;
 } catch {
   return createAuthenticationRequired();
 }
}

/* ==========================================================
  12. PROTECTED RESPONSE HEADERS
========================================================== */

export function applyProtectedResponseHeaders<T extends Response>(
 response: T
): T {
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
  * Preserve existing Vary values.
  */

 const existingVary =
   response.headers.get("Vary");

 if (existingVary !== "*") {
   const values = (
     existingVary || ""
   )
     .split(",")
     .map((value) =>
       value.trim()
     )
     .filter(Boolean);

   if (
     !values.some(
       (value) =>
         value.toLowerCase() ===
         "cookie"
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
  13. AUTHORIZATION FAILURE RESPONSE
========================================================== */

export function createAuthorizationErrorResponse(
 failure: AuthorizationFailure
): NextResponse<AuthorizationErrorBody> {
 const message =
   failure.code ===
   "FORBIDDEN_ORIGIN"
     ? "Request not permitted."
     : "A valid ArcheNova session is required.";

 const response =
   NextResponse.json<AuthorizationErrorBody>(
     {
       success: false,

       code: failure.code,

       message,
     },
     {
       status: failure.status,
     }
   );

 return applyProtectedResponseHeaders(
   response
 );
}

/* ==========================================================
  14. PROTECTED JSON RESPONSE

  Use only after successful authorization.

  This response factory does not itself
  perform an authorization decision.
========================================================== */

export function createProtectedJsonResponse<T>(
 data: T,
 init?: ResponseInit
): NextResponse<T> {
 const response =
   NextResponse.json<T>(
     data,
     init
   );

 return applyProtectedResponseHeaders(
   response
 );
}

/* ==========================================================
   15. PROTECTED ROUTE HANDLER

   Independent request-time authorization.

   Authorization must complete before
   any protected operation begins.
========================================================== */

export type ProtectedRouteHandler<Context = unknown> = (
 request: NextRequest,
 session: AuthSessionPayload,
 context: Context
) => Response | Promise<Response>;

export function withApiAuthorization<Context = unknown>(
 handler: ProtectedRouteHandler<Context>
): (request: NextRequest, context: Context) => Promise<Response> {

 return async (
   request: NextRequest,
   context: Context
 ): Promise<Response> => {

   /*
    * Gate 01
    * Independent authorization.
    */

   const authorization =
     await authorizeApiRequest(request);

   if (authorization.authorized === false) {
 return createAuthorizationErrorResponse(
   authorization
 );
}

   try {

     /*
      * Gate 02
      * Execute the authorized operation.
      */

     const response = await handler(
       request,
       authorization.session,
       context
     );

     /*
      * Gate 03
      * Preserve the response body and status
      * while applying protected headers.
      */

     const protectedResponse = new Response(
       response.body,
       {
         status: response.status,
         statusText: response.statusText,
         headers: new Headers(response.headers),
       }
     );

     return applyProtectedResponseHeaders(
       protectedResponse
     );

   } catch (error) {

     /*
      * Gate 04
      * Handle authorization failures.
      */

     if (isServerAuthorizationError(error)) {
       return createAuthorizationErrorResponse(
         createAuthenticationRequired()
       );
     }

     /*
      * Gate 05
      * Prevent disclosure of internal errors.
      */

     return createProtectedJsonResponse(
       {
         success: false,
         code: "INTERNAL_ERROR",
         message:
           "The requested operation could not be completed.",
       },
       {
         status: 500,
       }
     );
   }
 };
}

/* ==========================================================
  16. SECURITY BOUNDARY

  This module establishes independent
  request-time authorization primitives.

  It does not automatically protect routes
  merely by existing in the project.

  Every protected page, Route Handler,
  Server Action and sensitive data function
  must explicitly enforce authorization.

  Layout-level checks alone are insufficient
  because layouts may be reused during
  client-side navigation.

  Protected data must not be embedded in
  publicly accessible client bundles.

  Shared caches must not disclose
  authenticated responses.

  This module does not establish:

  - Individual human identity
  - Role-based authorization
  - Individual session revocation
  - Distributed request rate limiting
  - Confidential static asset storage
  - Framework-level vulnerability remediation

  Middleware is an early boundary.

  Server authorization is an independent
  enforcement layer.

  Protected data access is the final
  disclosure boundary.

  No valid authorization.
  No protected operation.

  Reality retains veto.
========================================================== */