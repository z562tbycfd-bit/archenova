/* ==========================================================
   ARCHENOVA
   SOVEREIGN ACCESS ARCHITECTURE

   Phase 01.01
   Cryptographic Session Engine

   Server-side authentication infrastructure.

   - Web Crypto API
   - HMAC-SHA256
   - Cryptographically secure session identifiers
   - Strict session validation
   - Fail-closed configuration
   - Node.js / Edge Runtime compatibility
   - No external authentication dependency
========================================================== */

import "server-only";

/* ==========================================================
   01. SECURITY CONSTANTS
========================================================== */

export const AUTH_SESSION_VERSION = 1 as const;

export const AUTH_SESSION_ISSUER =
  "archenova.sovereign-access" as const;

export const AUTH_SESSION_AUDIENCE =
  "archenova.space" as const;

export const AUTH_DEFAULT_TTL_SECONDS = 86400;

export const AUTH_MIN_TTL_SECONDS = 300;

export const AUTH_MAX_TTL_SECONDS = 86400 * 7;

export const AUTH_MAX_ACCESS_KEY_LENGTH = 1024;

export const AUTH_MAX_SESSION_TOKEN_LENGTH = 2048;

export const AUTH_CLOCK_TOLERANCE_SECONDS = 30;

export const AUTH_COOKIE_NAME =
  process.env.NODE_ENV === "production"
    ? "__Host-archenova-session"
    : "archenova-session";

/* ==========================================================
   02. TYPES
========================================================== */

export interface AuthSessionPayload {
  version: typeof AUTH_SESSION_VERSION;

  issuer: typeof AUTH_SESSION_ISSUER;

  audience: typeof AUTH_SESSION_AUDIENCE;

  sessionId: string;

  issuedAt: number;

  expiresAt: number;
}

export interface AuthCookieOptions {
  httpOnly: true;

  secure: boolean;

  sameSite: "strict";

  path: "/";

  maxAge: number;

  expires?: Date;
}

export interface IssuedAuthSession {
  token: string;

  payload: AuthSessionPayload;

  cookie: {
    name: string;

    value: string;

    options: AuthCookieOptions;
  };
}

interface AuthConfiguration {
  accessKey: string;

  sessionSecret: string;

  ttlSeconds: number;
}

/* ==========================================================
   03. ENCODING UTILITIES
========================================================== */

const textEncoder = new TextEncoder();

const textDecoder = new TextDecoder("utf-8", {
  fatal: true,
});

function encodeText(
 value: string
): Uint8Array<ArrayBuffer> {
 return textEncoder.encode(value);
}

function encodeBase64Url(
  bytes: Uint8Array
): string {
  let binary = "";

  for (let index = 0; index < bytes.length; index++) {
    binary += String.fromCharCode(bytes[index]);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function decodeBase64Url(
 value: string
): Uint8Array<ArrayBuffer> {
  if (
    !value ||
    !/^[A-Za-z0-9_-]+$/.test(value)
  ) {
    throw new Error("Invalid base64url encoding.");
  }

  if (value.length % 4 === 1) {
    throw new Error("Invalid base64url length.");
  }

  const base64 = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padded =
    base64 +
    "=".repeat((4 - (base64.length % 4)) % 4);

  const binary = atob(padded);

  const bytes = new Uint8Array(binary.length);

  for (
    let index = 0;
    index < binary.length;
    index++
  ) {
    bytes[index] = binary.charCodeAt(index);
  }

  /*
   * Reject non-canonical encodings.
   */

  if (encodeBase64Url(bytes) !== value) {
    throw new Error(
      "Non-canonical base64url encoding."
    );
  }

  return bytes;
}

function bytesToHex(
  bytes: Uint8Array
): string {
  return Array.from(bytes)
    .map((byte) =>
      byte.toString(16).padStart(2, "0")
    )
    .join("");
}

/* ==========================================================
   04. CONFIGURATION
========================================================== */

function getAuthConfiguration():
  AuthConfiguration {
  const accessKey =
    process.env.ARCHENOVA_ACCESS_KEY;

  const sessionSecret =
    process.env.ARCHENOVA_SESSION_SECRET;

  const rawTTL =
    process.env.ARCHENOVA_SESSION_TTL;

  /*
   * Access key:
   * 24 random bytes encoded as 48 hexadecimal characters.
   */

  if (
    !accessKey ||
    !/^[a-fA-F0-9]{48,128}$/.test(accessKey) ||
    accessKey.length % 2 !== 0
  ) {
    throw new Error(
      "ArcheNova access key configuration is invalid."
    );
  }

  /*
   * Session secret:
   * At least 32 random bytes encoded as hexadecimal.
   */

  if (
    !sessionSecret ||
    !/^[a-fA-F0-9]{64,128}$/.test(
      sessionSecret
    ) ||
    sessionSecret.length % 2 !== 0
  ) {
    throw new Error(
      "ArcheNova session secret configuration is invalid."
    );
  }

  /*
   * Reject obvious repeated-character credentials.
   *
   * This is not an entropy test.
   * Credentials must still be generated securely.
   */

  if (
    /^([a-fA-F0-9])\1+$/i.test(accessKey) ||
    /^([a-fA-F0-9])\1+$/i.test(sessionSecret)
  ) {
    throw new Error(
      "ArcheNova authentication credentials are invalid."
    );
  }

  /*
   * The access key and signing secret must remain
   * independent.
   */

  const normalizedAccessKey =
    accessKey.toLowerCase();

  const normalizedSessionSecret =
    sessionSecret.toLowerCase();

  if (
    normalizedSessionSecret.includes(
      normalizedAccessKey
    ) ||
    normalizedAccessKey.includes(
      normalizedSessionSecret
    )
  ) {
    throw new Error(
      "ArcheNova authentication credentials must be independent."
    );
  }

  if (
    rawTTL !== undefined &&
    !/^[0-9]+$/.test(rawTTL)
  ) {
    throw new Error(
      "ArcheNova session lifetime is invalid."
    );
  }

  const ttlSeconds =
    rawTTL === undefined
      ? AUTH_DEFAULT_TTL_SECONDS
      : Number(rawTTL);

  if (
    !Number.isSafeInteger(ttlSeconds) ||
    ttlSeconds < AUTH_MIN_TTL_SECONDS ||
    ttlSeconds > AUTH_MAX_TTL_SECONDS
  ) {
    throw new Error(
      "ArcheNova session lifetime is outside the permitted range."
    );
  }

  return {
    accessKey,
    sessionSecret,
    ttlSeconds,
  };
}

export function isAuthConfigured(): boolean {
  try {
    getAuthConfiguration();

    return true;
  } catch {
    return false;
  }
}

/* ==========================================================
   05. CRYPTOGRAPHIC PRIMITIVES
========================================================== */

function getWebCrypto(): Crypto {
  const crypto = globalThis.crypto;

  if (
    !crypto ||
    !crypto.subtle ||
    typeof crypto.getRandomValues !== "function"
  ) {
    throw new Error(
      "Cryptographic runtime is unavailable."
    );
  }

  return crypto;
}

async function sha256(
  value: string
): Promise<Uint8Array> {
  const crypto = getWebCrypto();

  const digest = await crypto.subtle.digest(
    "SHA-256",
    encodeText(value)
  );

  return new Uint8Array(digest);
}

/*
 * Fixed-length comparison.
 *
 * No early exit based on individual byte differences.
 *
 * JavaScript does not provide a formal guarantee of
 * constant-time execution across every runtime.
 */

function fixedLengthEqual(
  left: Uint8Array,
  right: Uint8Array
): boolean {
  if (left.length !== right.length) {
    return false;
  }

  let difference = 0;

  for (
    let index = 0;
    index < left.length;
    index++
  ) {
    difference |= left[index] ^ right[index];
  }

  return difference === 0;
}

async function importSigningKey(
  secret: string
): Promise<CryptoKey> {
  const crypto = getWebCrypto();

  return crypto.subtle.importKey(
    "raw",
    encodeText(secret),
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign", "verify"]
  );
}

async function signSessionPayload(
 encodedPayload: string,
 secret: string
): Promise<Uint8Array<ArrayBuffer>> {
  const crypto = getWebCrypto();

  const key = await importSigningKey(secret);

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encodeText(encodedPayload)
  );

  return new Uint8Array(signature);
}

async function verifySessionSignature(
 encodedPayload: string,
 signature: Uint8Array<ArrayBuffer>,
 secret: string
): Promise<boolean> {
  if (signature.length !== 32) {
    return false;
  }

  const crypto = getWebCrypto();

  const key = await importSigningKey(secret);

  return crypto.subtle.verify(
    "HMAC",
    key,
    signature,
    encodeText(encodedPayload)
  );
}

function createSessionIdentifier(): string {
  const crypto = getWebCrypto();

  const randomBytes = new Uint8Array(32);

  crypto.getRandomValues(randomBytes);

  return bytesToHex(randomBytes);
}

/* ==========================================================
   06. ACCESS KEY VERIFICATION
========================================================== */

export async function verifyAccessKey(
  candidate: unknown
): Promise<boolean> {
  try {
    if (
      typeof candidate !== "string" ||
      candidate.length === 0 ||
      candidate.length >
        AUTH_MAX_ACCESS_KEY_LENGTH
    ) {
      return false;
    }

    const configuration =
      getAuthConfiguration();

    /*
     * Do not trim or normalize the submitted key.
     * Authentication requires an exact match.
     */

    const [expectedDigest, candidateDigest] =
      await Promise.all([
        sha256(configuration.accessKey),
        sha256(candidate),
      ]);

    return fixedLengthEqual(
      expectedDigest,
      candidateDigest
    );
  } catch {
    /*
     * Fail closed.
     *
     * Never expose credential or cryptographic
     * configuration details to the requester.
     */

    return false;
  }
}

/* ==========================================================
   07. COOKIE POLICY
========================================================== */

export function getSessionCookieOptions(
  maxAge: number
): AuthCookieOptions {
  if (
    !Number.isSafeInteger(maxAge) ||
    maxAge < 0 ||
    maxAge > AUTH_MAX_TTL_SECONDS
  ) {
    throw new Error(
      "Invalid session cookie lifetime."
    );
  }

  return {
    httpOnly: true,

    secure:
      process.env.NODE_ENV === "production",

    sameSite: "strict",

    path: "/",

    maxAge,
  };
}

export function createExpiredSessionCookie(): {
  name: string;

  value: string;

  options: AuthCookieOptions;
} {
  return {
    name: AUTH_COOKIE_NAME,

    value: "",

    options: {
      ...getSessionCookieOptions(0),

      expires: new Date(0),
    },
  };
}

/* ==========================================================
   08. SESSION ISSUANCE
========================================================== */

/*
 * Internal issuance function.
 *
 * A session may only be issued through the
 * authenticated entry point defined below.
 */

async function issueSession(
  configuration: AuthConfiguration
): Promise<IssuedAuthSession> {
  const now = Math.floor(Date.now() / 1000);

  const payload: AuthSessionPayload = {
    version: AUTH_SESSION_VERSION,

    issuer: AUTH_SESSION_ISSUER,

    audience: AUTH_SESSION_AUDIENCE,

    sessionId: createSessionIdentifier(),

    issuedAt: now,

    expiresAt:
      now + configuration.ttlSeconds,
  };

  const encodedPayload = encodeBase64Url(
    encodeText(JSON.stringify(payload))
  );

  const signature = await signSessionPayload(
    encodedPayload,
    configuration.sessionSecret
  );

  const token =
    encodedPayload +
    "." +
    encodeBase64Url(signature);

  return {
    token,

    payload,

    cookie: {
      name: AUTH_COOKIE_NAME,

      value: token,

      options: getSessionCookieOptions(
        configuration.ttlSeconds
      ),
    },
  };
}

/* ==========================================================
   09. AUTHENTICATED SESSION CREATION
========================================================== */

export async function authenticateAndCreateSession(
  candidate: unknown
): Promise<IssuedAuthSession | null> {
  try {
    const valid = await verifyAccessKey(
      candidate
    );

    if (!valid) {
      return null;
    }

    const configuration =
      getAuthConfiguration();

    return await issueSession(configuration);
  } catch {
    return null;
  }
}

/* ==========================================================
   10. SESSION PAYLOAD VALIDATION
========================================================== */

function isSessionPayload(
  value: unknown
): value is AuthSessionPayload {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const payload =
    value as Record<string, unknown>;

  if (
    payload.version !== AUTH_SESSION_VERSION
  ) {
    return false;
  }

  if (
    payload.issuer !== AUTH_SESSION_ISSUER
  ) {
    return false;
  }

  if (
    payload.audience !== AUTH_SESSION_AUDIENCE
  ) {
    return false;
  }

  if (
    typeof payload.sessionId !== "string" ||
    !/^[a-f0-9]{64}$/.test(
      payload.sessionId
    )
  ) {
    return false;
  }

  if (
    typeof payload.issuedAt !== "number" ||
    !Number.isSafeInteger(payload.issuedAt) ||
    payload.issuedAt <= 0
  ) {
    return false;
  }

  if (
    typeof payload.expiresAt !== "number" ||
    !Number.isSafeInteger(payload.expiresAt)
  ) {
    return false;
  }

  if (
    payload.expiresAt <= payload.issuedAt
  ) {
    return false;
  }

  const lifetime =
    payload.expiresAt - payload.issuedAt;

  if (
    lifetime < AUTH_MIN_TTL_SECONDS ||
    lifetime > AUTH_MAX_TTL_SECONDS
  ) {
    return false;
  }

  return true;
}

/* ==========================================================
   11. SESSION VERIFICATION
========================================================== */

export async function verifySession(
  token: unknown
): Promise<AuthSessionPayload | null> {
  try {
    if (
      typeof token !== "string" ||
      token.length === 0 ||
      token.length >
        AUTH_MAX_SESSION_TOKEN_LENGTH
    ) {
      return null;
    }

    const configuration =
      getAuthConfiguration();

    const parts = token.split(".");

    if (parts.length !== 2) {
      return null;
    }

    const [
      encodedPayload,
      encodedSignature,
    ] = parts;

    if (
      !encodedPayload ||
      !encodedSignature ||
      !/^[A-Za-z0-9_-]+$/.test(
        encodedPayload
      ) ||
      encodedSignature.length !== 43
    ) {
      return null;
    }

    const signature = decodeBase64Url(
      encodedSignature
    );

    /*
     * Verify authenticity before interpreting
     * the session payload.
     */

    const signatureValid =
      await verifySessionSignature(
        encodedPayload,
        signature,
        configuration.sessionSecret
      );

    if (!signatureValid) {
      return null;
    }

    const decodedPayload = textDecoder.decode(
      decodeBase64Url(encodedPayload)
    );

    const parsed: unknown = JSON.parse(
      decodedPayload
    );

    if (!isSessionPayload(parsed)) {
      return null;
    }

    const now = Math.floor(
      Date.now() / 1000
    );

    /*
     * Reject expired sessions.
     */

    if (parsed.expiresAt <= now) {
      return null;
    }

    /*
     * Reject sessions issued excessively far
     * into the future.
     */

    if (
      parsed.issuedAt >
      now + AUTH_CLOCK_TOLERANCE_SECONDS
    ) {
      return null;
    }

    /*
     * Respect a subsequently reduced session
     * lifetime configuration.
     */

    const lifetime =
      parsed.expiresAt - parsed.issuedAt;

    if (
      lifetime > configuration.ttlSeconds
    ) {
      return null;
    }

    return parsed;
  } catch {
    /*
     * Malformed, expired, tampered or otherwise
     * unverifiable sessions are never accepted.
     */

    return null;
  }
}

/* ==========================================================
   12. AUTHORIZATION CHECK
========================================================== */

export async function isSessionAuthenticated(
  token: unknown
): Promise<boolean> {
  const session = await verifySession(token);

  return session !== null;
}

/* ==========================================================
   13. SECURITY BOUNDARY

   This module establishes cryptographic session validity.

   It does not independently establish:

   - Individual human identity
   - Per-session server-side revocation
   - Request rate limiting
   - Route-level authorization
   - CSRF protection for application endpoints
   - Protection against stolen session tokens
   - Protection of publicly deployed static assets

   Those responsibilities belong to subsequent layers
   of the Sovereign Access Architecture.

   Cryptographic validity is necessary,
   but not sufficient, for secure authorization.
========================================================== */