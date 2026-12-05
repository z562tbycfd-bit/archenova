"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

/* ==========================================================
   ARCHENOVA
   ORYVANTH CIVILIZATION GATE

   SOVEREIGN ACCESS ARCHITECTURE
   Phase 01.07 — Sovereign Gate Interface

   2026

   - Original cinematic environment
   - Original civilization identity
   - Optical black-glass architecture
   - Server-side authentication
   - Cryptographic session establishment
   - Independent authorization boundary
   - Responsive and accessible interaction

   No authentication secret is embedded
   in the client-side application.

========================================================== */

/* ==========================================================
   01. INTERFACE TYPES
========================================================== */

type CinematicState =
  | "loading"
  | "playing"
  | "failed";

type AuthenticationState =
  | "idle"
  | "authenticating"
  | "denied"
  | "unavailable"
  | "granted";

/* ==========================================================
   02. INTERFACE CONFIGURATION

   Public interface configuration only.

   Authentication authority remains
   exclusively on the server.

========================================================== */

const LOGIN_ENDPOINT = "/api/auth/login/";

const SPACE_DESTINATION = "/home/";

const MAX_ACCESS_KEY_LENGTH = 1024;

const AUTHENTICATION_TIMEOUT_MS = 15000;

/* ==========================================================
   03. AUTHENTICATION RESPONSE VALIDATION
========================================================== */

function isSuccessfulAuthentication(
  value: unknown,
): boolean {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const response =
    value as Record<string, unknown>;

  return (
    response.success === true &&
    response.redirectTo === SPACE_DESTINATION
  );
}

/* ==========================================================
   04. VISIBILITY ICON
========================================================== */

function VisibilityIcon({
  visible,
}: {
  visible: boolean;
}) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {visible ? (
        <>
          <path d="M3 3L21 21" />

          <path
            d="M10.6 10.6a2 2 0 0 0 2.8 2.8"
          />

          <path
            d="M9.8 5.3A11.4 11.4 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.8"
          />

          <path
            d="M6.2 6.2C3.5 8.1 2 12 2 12s4 7 10 7a10 10 0 0 0 4.3-1"
          />
        </>
      ) : (
        <>
          <path
            d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"
          />

          <circle
            cx="12"
            cy="12"
            r="3"
          />
        </>
      )}
    </svg>
  );
}

/* ==========================================================
   05. SOVEREIGN GATE
========================================================== */

export default function GatePage() {
  /* ========================================================
     CINEMATIC ENVIRONMENT
  ======================================================== */

  const videoRef =
    useRef<HTMLVideoElement | null>(null);

  const [
    cinematicState,
    setCinematicState,
  ] = useState<CinematicState>("loading");

  const [
    reducedMotion,
    setReducedMotion,
  ] = useState(false);

  /* ========================================================
     AUTHENTICATION INTERFACE
  ======================================================== */

  const [
    accessKey,
    setAccessKey,
  ] = useState("");

  const [
    keyVisible,
    setKeyVisible,
  ] = useState(false);

  const [
    authenticationState,
    setAuthenticationState,
  ] = useState<AuthenticationState>("idle");

  const [
    authenticationMessage,
    setAuthenticationMessage,
  ] = useState("");

  const inputRef =
    useRef<HTMLInputElement | null>(null);

  const requestInProgressRef =
    useRef(false);

  const requestControllerRef =
    useRef<AbortController | null>(null);

  const mountedRef =
    useRef(false);

  const authenticationBusy =
    authenticationState === "authenticating" ||
    authenticationState === "granted";

  /* ========================================================
     CINEMATIC FAILURE FALLBACK
  ======================================================== */

  const failCinematic = useCallback(() => {
    setCinematicState("failed");

    videoRef.current?.pause();
  }, []);

  /* ========================================================
     REDUCED MOTION
  ======================================================== */

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const update = () => {
      setReducedMotion(media.matches);
    };

    update();

    media.addEventListener(
      "change",
      update,
    );

    return () => {
      media.removeEventListener(
        "change",
        update,
      );
    };
  }, []);

  /* ========================================================
     CINEMATIC PLAYBACK
  ======================================================== */

  useEffect(() => {
    if (reducedMotion) {
      videoRef.current?.pause();

      return;
    }

    if (cinematicState === "failed") {
      return;
    }

    const video = videoRef.current;

    if (!video) {
      return;
    }

    let active = true;

    const timeout = window.setTimeout(() => {
      if (!active) {
        return;
      }

      setCinematicState((current) =>
        current === "playing"
          ? current
          : "failed",
      );
    }, 6000);

    const attemptPlayback = async () => {
      try {
        await video.play();
      } catch {
        if (active) {
          failCinematic();
        }
      }
    };

    void attemptPlayback();

    return () => {
      active = false;

      window.clearTimeout(timeout);
    };
  }, [
    cinematicState,
    failCinematic,
    reducedMotion,
  ]);

  /* ========================================================
     AUTHENTICATION LIFECYCLE
  ======================================================== */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      requestControllerRef.current?.abort();
    };
  }, []);

  /* ========================================================
     AUTHENTICATION INTERFACE RESET
  ======================================================== */

  const resetAuthenticationMessage =
    useCallback(() => {
      if (requestInProgressRef.current) {
        return;
      }

      setAuthenticationState("idle");

      setAuthenticationMessage("");
    }, []);

  /* ========================================================
     06. SERVER-SIDE AUTHENTICATION

     The browser submits the supplied key.

     The server independently determines
     whether access is permitted.

     The browser never generates or signs
     its own authentication session.

  ======================================================== */

  const authenticate = useCallback(
    async (
      event: FormEvent<HTMLFormElement>,
    ) => {
      event.preventDefault();

      /*
       * Prevent concurrent authentication
       * requests, including rapid submissions.
       */

      if (requestInProgressRef.current) {
        return;
      }

      /*
       * Local input validation is only
       * an interface convenience.
       *
       * The server performs authoritative
       * validation independently.
       */

      if (
        accessKey.length === 0 ||
        accessKey.length > MAX_ACCESS_KEY_LENGTH
      ) {
        setAuthenticationState("denied");

        setAuthenticationMessage(
          "Enter your private access key.",
        );

        inputRef.current?.focus();

        return;
      }

      requestInProgressRef.current = true;

      setAuthenticationState(
        "authenticating",
      );

      setAuthenticationMessage(
        "Verifying access.",
      );

      setKeyVisible(false);

      const controller =
        new AbortController();

      requestControllerRef.current =
        controller;

      let navigationStarted = false;

      const timeout = window.setTimeout(
        () => {
          controller.abort();
        },
        AUTHENTICATION_TIMEOUT_MS,
      );

      try {
        /*
         * Authentication request.
         *
         * No access key is written to
         * localStorage, sessionStorage,
         * URL parameters or console logs.
         */

        const response = await fetch(
          LOGIN_ENDPOINT,
          {
            method: "POST",

            credentials: "same-origin",

            cache: "no-store",

            redirect: "error",

            headers: {
              "Content-Type":
                "application/json",

              Accept:
                "application/json",
            },

            body: JSON.stringify({
              accessKey,
            }),

            signal: controller.signal,
          },
        );

        if (!mountedRef.current) {
          return;
        }

        /*
         * Remove the submitted key from
         * the visible interface.
         */

        setAccessKey("");

        /*
         * Authentication denied.
         */

        if (
          response.status === 400 ||
          response.status === 401 ||
          response.status === 403
        ) {
          setAuthenticationState(
            "denied",
          );

          setAuthenticationMessage(
            "Access denied. Please verify your access key.",
          );

          return;
        }

        /*
         * Rate-limited response.
         *
         * This interface supports HTTP 429
         * when server-side rate limiting
         * is introduced.
         */

        if (response.status === 429) {
          setAuthenticationState(
            "unavailable",
          );

          setAuthenticationMessage(
            "Too many attempts. Please try again later.",
          );

          return;
        }

        /*
         * Authentication service failure.
         */

        if (!response.ok) {
          setAuthenticationState(
            "unavailable",
          );

          setAuthenticationMessage(
            "Access verification is temporarily unavailable.",
          );

          return;
        }

        /*
         * Validate the expected server
         * response contract.
         */

        const result: unknown =
          await response.json();

        if (
          !mountedRef.current ||
          controller.signal.aborted
        ) {
          if (mountedRef.current) {
            setAuthenticationState(
              "unavailable",
            );

            setAuthenticationMessage(
              "Verification timed out. Please try again.",
            );
          }

          return;
        }

        if (
          !isSuccessfulAuthentication(
            result,
          )
        ) {
          setAuthenticationState(
            "unavailable",
          );

          setAuthenticationMessage(
            "Access verification could not be completed.",
          );

          return;
        }

        /*
         * Authentication accepted.
         *
         * The server has returned its
         * signed session cookie.
         *
         * Actual access remains subject
         * to middleware and independent
         * server-side authorization.
         */

        setAuthenticationState(
          "granted",
        );

        setAuthenticationMessage(
          "Access granted. Entering Space.",
        );

        /*
         * Use a full document navigation.
         *
         * Do not rely on a previously
         * prefetched client-side route.
         *
         * Use a fixed local destination,
         * never an arbitrary response URL.
         */

        window.location.replace(
          SPACE_DESTINATION,
        );

        navigationStarted = true;
      } catch {
        if (!mountedRef.current) {
          return;
        }

        setAccessKey("");

        setAuthenticationState(
          "unavailable",
        );

        setAuthenticationMessage(
          controller.signal.aborted
            ? "Verification timed out. Please try again."
            : "Unable to verify access. Please try again.",
        );
      } finally {
        window.clearTimeout(timeout);

        if (
          requestControllerRef.current ===
          controller
        ) {
          requestControllerRef.current =
            null;
        }

        if (!navigationStarted) {
          requestInProgressRef.current =
            false;
        }
      }
    },
    [accessKey],
  );

  /* ========================================================
     RETURN FOCUS AFTER AUTHENTICATION FAILURE
  ======================================================== */

  useEffect(() => {
    if (
      authenticationState === "denied" ||
      authenticationState === "unavailable"
    ) {
      inputRef.current?.focus();
    }
  }, [authenticationState]);

  /* ========================================================
     07. GATE RENDERING
  ======================================================== */

  return (
    <main className="an-gate">

      {/* ==================================================
          ORIGINAL CINEMATIC ENVIRONMENT
      ================================================== */}

      <div
        className="an-gate__cinema"
        aria-hidden="true"
      >
        <div className="an-gate__poster" />

        {!reducedMotion &&
          cinematicState !== "failed" && (
            <video
              ref={videoRef}
              className={[
                "an-gate__video",
                cinematicState === "playing"
                  ? "is-playing"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/images/archenova-gate-poster.jpg"
              onPlaying={() =>
                setCinematicState("playing")
              }
              onError={failCinematic}
            >
              <source
                src="/videos/archenova-cosmos.mp4"
                type="video/mp4"
              />
            </video>
          )}

        <div className="an-gate__cinema-shade" />

        <div className="an-gate__cinema-vignette" />

        <div className="an-gate__cinema-grain" />
      </div>

      {/* ==================================================
          CIVILIZATION GATE
      ================================================== */}

      <section
        className="an-gate__viewport"
        aria-labelledby="an-gate-title"
      >

        {/* ORIGINAL HEADER */}

        <header className="an-gate__header">
          <div className="an-gate__brand-copy">
            <small>
              FROM FIRST PRINCIPLES TO CIVILIZATION
            </small>
          </div>

          <div
            className="an-gate__edition"
            aria-label="Oryvanth Civilization architecture"
          >
            <span className="an-gate__edition-dot" />

            <span>
              ORYVANTH CIVILIZATION
            </span>
          </div>
        </header>

        {/* ==================================================
            ORIGINAL CIVILIZATION IDENTITY
        ================================================== */}

        <div className="an-gate__gallery">
          <div className="an-gate__main">
            <div className="an-gate__intro">
              <h1
                id="an-gate-title"
                className="an-gate__title"
              >
                Arche<span>Nova</span>
              </h1>

              <p className="an-gate__headline">
                Engineering Civilization
                <br className="an-gate__desktop-break" />
                {" "}as One Coherent Whole.
              </p>

              <p className="an-gate__introduction">
                ArcheNova architects and builds the
                foundations of Oryvanth Civilization—an
                independent scientific civilization
                conceived in relation to the full diversity
                of cosmic existence, from matter, energy,
                space, and time to life, intelligence,
                information, and the physical systems that
                connect them.
              </p>

              <p className="an-gate__introduction an-gate__introduction--secondary">
                Its architecture unites diverse systems
                without erasing their autonomy, sustains
                the conditions of existence, evolves through
                discovery and correction, and regenerates
                the knowledge, capabilities, and
                institutions essential to continuity across
                worlds, generations, transformations,
                and epochs.
              </p>
            </div>

            {/* ==============================================
                SOVEREIGN ACCESS INTERFACE
            ============================================== */}

            <div className="an-gate__actions">
              <form
                className="an-gate__access an-optical-glass"
                onSubmit={authenticate}
                method="post"
                autoComplete="off"
                aria-labelledby="an-gate-access-title"
                aria-busy={authenticationBusy}
                data-authentication-state={
                  authenticationState
                }
              >

                {/* ACCESS IDENTITY */}

                <header className="an-gate__access-header">
                  <div className="an-gate__access-heading">
                    <span
                      className="an-gate__access-lock"
                      aria-hidden="true"
                    >
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        focusable="false"
                      >
                        <rect
                          x="5"
                          y="10"
                          width="14"
                          height="11"
                          rx="2"
                        />

                        <path
                          d="M8 10V7a4 4 0 0 1 8 0v3"
                        />

                        <path d="M12 14v3" />
                      </svg>
                    </span>

                    <h2 id="an-gate-access-title">
                      SOVEREIGN ACCESS
                    </h2>
                  </div>

                  <span
                    className="an-gate__access-indicator"
                    aria-hidden="true"
                  />
                </header>

                <p
                  id="an-gate-access-description"
                  className="an-gate__access-description"
                >
                  Access to ArcheNova Space is reserved
                  for authorized individuals.
                </p>

                {/* PRIVATE ACCESS KEY */}

                <div className="an-gate__credential">
                  <label
                    htmlFor="an-gate-access-key"
                    className="an-gate__credential-label"
                  >
                    PRIVATE ACCESS KEY
                  </label>

                  <div className="an-gate__credential-field">
                    <input
                      ref={inputRef}
                      id="an-gate-access-key"
                      className="an-gate__credential-input"
                      type={
                        keyVisible
                          ? "text"
                          : "password"
                      }
                      value={accessKey}
                      onChange={(event) => {
                        setAccessKey(
                          event.target.value,
                        );

                        resetAuthenticationMessage();
                      }}
                      placeholder="Enter your access key"
                      autoComplete="off"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={
                        MAX_ACCESS_KEY_LENGTH
                      }
                      disabled={
                        authenticationBusy
                      }
                      required
                      aria-invalid={
                        authenticationState ===
                        "denied"
                      }
                      aria-describedby="an-gate-access-description an-gate-access-status"
                    />

                    <button
                      type="button"
                      className="an-gate__credential-toggle"
                      onClick={() =>
                        setKeyVisible(
                          (current) => !current,
                        )
                      }
                      disabled={
                        authenticationBusy
                      }
                      aria-label={
                        keyVisible
                          ? "Hide access key"
                          : "Show access key"
                      }
                      title={
                        keyVisible
                          ? "Hide access key"
                          : "Show access key"
                      }
                    >
                      <VisibilityIcon
                        visible={keyVisible}
                      />
                    </button>
                  </div>
                </div>

                {/* AUTHENTICATION SUBMISSION */}

                <button
                  type="submit"
                  className="an-gate__enter an-optical-glass"
                  disabled={
                    authenticationBusy ||
                    accessKey.length === 0
                  }
                >
                  <span>
                    {authenticationState ===
                    "authenticating"
                      ? "VERIFYING ACCESS"
                      : authenticationState ===
                          "granted"
                        ? "ENTERING SPACE"
                        : "ARCHENOVA SPACE"}
                  </span>

                  {authenticationState ===
                  "authenticating" ? (
                    <span
                      className="an-gate__access-spinner"
                      aria-hidden="true"
                    />
                  ) : (
                    <span
                      className="an-gate__enter-arrow"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  )}
                </button>

                {/* AUTHENTICATION STATUS */}

                <div
                  id="an-gate-access-status"
                  className="an-gate__access-status"
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {authenticationMessage}
                </div>

                {/* PRIVATE ENVIRONMENT IDENTITY */}

                <footer className="an-gate__access-footer">
                  <span>
                    PRIVATE CIVILIZATION ENVIRONMENT
                  </span>
                </footer>
              </form>
            </div>
          </div>
        </div>

        {/* ORIGINAL FOOTER */}

        <footer className="an-gate__footer">
          <span className="an-gate__footer-left">
            REALITY RETAINS VETO
          </span>
        </footer>
      </section>

      {/* ==================================================
          08. OPTICAL BLACK-GLASS ARCHITECTURE
      ================================================== */}

      <style jsx global>{`

        /* ==================================================
           FOUNDATION
        ================================================== */

        .an-gate,
        .an-gate *,
        .an-gate *::before,
        .an-gate *::after {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          padding: 0;
        }

        .an-gate {
          position: relative;
          isolation: isolate;

          width: 100%;
          min-width: 0;
          max-width: none !important;

          min-height: 100vh;
          min-height: 100svh;

          margin: 0 !important;
          padding: 0 !important;

          overflow-x: clip;

          background: #020304;
          color: #f5f7f9;

          font-family:
            -apple-system,
            BlinkMacSystemFont,
            "SF Pro Display",
            "SF Pro Text",
            "Segoe UI",
            sans-serif;

          -webkit-font-smoothing: antialiased;

          text-rendering: optimizeLegibility;
        }

        .an-gate a {
          text-decoration: none;
        }

        .an-gate button,
        .an-gate input {
          font: inherit;
        }

        /* ==================================================
           ORIGINAL OPTICAL GLASS
        ================================================== */

        .an-optical-glass {
          position: relative;
          isolation: isolate;

          background:
            radial-gradient(
              circle at 18% 0%,
              rgba(255,255,255,.080),
              transparent 38%
            ),
            linear-gradient(
              145deg,
              rgba(255,255,255,.065) 0%,
              rgba(255,255,255,.025) 44%,
              rgba(255,255,255,.009) 100%
            );

          border:
            1px solid rgba(255,255,255,.13);

          -webkit-backdrop-filter:
            blur(28px) saturate(112%);

          backdrop-filter:
            blur(28px) saturate(112%);

          box-shadow:
            inset 0 1px 0 rgba(255,255,255,.11),
            inset 0 -1px 0 rgba(255,255,255,.018),
            0 28px 90px rgba(0,0,0,.15);
        }

        .an-optical-glass::before {
          content: "";

          position: absolute;
          inset: 0;

          z-index: -1;

          border-radius: inherit;

          pointer-events: none;

          background:
            linear-gradient(
              115deg,
              rgba(255,255,255,.060),
              transparent 21%,
              transparent 76%,
              rgba(255,255,255,.018)
            );
        }

        /* ==================================================
           ORIGINAL CINEMATIC ENVIRONMENT
        ================================================== */

        .an-gate__cinema {
          position: fixed;
          inset: 0;

          z-index: -3;

          overflow: hidden;

          background: #020304;

          pointer-events: none;
        }

        .an-gate__poster,
        .an-gate__video {
          position: absolute;
          inset: 0;

          display: block;

          width: 100%;
          height: 100%;
        }

        .an-gate__poster {
          background:
            #020304
            url("/images/archenova-gate-poster.jpg")
            center center / cover no-repeat;

          opacity: .72;
        }

        .an-gate__video {
          border: 0;

          object-fit: cover;
          object-position: center;

          opacity: 0;

          transition:
            opacity 1.5s
            cubic-bezier(.22,1,.36,1);
        }

        .an-gate__video.is-playing {
          opacity: .69;
        }

        .an-gate__cinema-shade {
          position: absolute;
          inset: 0;

          background:
            linear-gradient(
              90deg,
              rgba(0,0,0,.70),
              rgba(0,0,0,.30) 50%,
              rgba(0,0,0,.58)
            ),
            linear-gradient(
              180deg,
              rgba(0,0,0,.42),
              rgba(0,0,0,.08) 30%,
              rgba(0,0,0,.18) 68%,
              rgba(0,0,0,.80)
            );
        }

        .an-gate__cinema-vignette {
          position: absolute;
          inset: 0;

          background:
            radial-gradient(
              ellipse at 50% 44%,
              transparent 13%,
              rgba(0,0,0,.20) 56%,
              rgba(0,0,0,.72) 100%
            );
        }

        .an-gate__cinema-grain {
          position: absolute;
          inset: 0;

          opacity: .08;

          background-image:
            radial-gradient(
              circle,
              rgba(255,255,255,.34) 0 .42px,
              transparent .78px
            );

          background-size: 71px 71px;
        }

        /* ==================================================
           ORIGINAL SPATIAL ARCHITECTURE
        ================================================== */

        .an-gate__viewport {
          position: relative;

          display: grid;

          grid-template-rows:
            auto 1fr auto;

          width: 100%;
          min-width: 0;

          min-height: 100vh;
          min-height: 100svh;

          padding:
            max(25px,env(safe-area-inset-top))
            clamp(24px,4vw,74px)
            max(21px,env(safe-area-inset-bottom));
        }

        .an-gate__header {
          position: relative;

          z-index: 10;

          display: flex;

          align-items: center;
          justify-content: space-between;

          gap: 24px;

          width: min(100%,1440px);

          margin-inline: auto;
        }

        .an-gate__brand-copy small,
        .an-gate__edition {
          color: rgba(235,243,248,.52);

          font-size: 7px;
          font-weight: 570;

          letter-spacing: .17em;
        }

        .an-gate__edition {
          display: flex;

          align-items: center;

          gap: 9px;

          white-space: nowrap;
        }

        .an-gate__edition-dot {
          width: 4px;
          height: 4px;

          flex: 0 0 4px;

          border-radius: 50%;

          background:
            rgba(246,250,253,.82);

          box-shadow:
            0 0 14px rgba(246,250,253,.26);

          animation:
            an-status-breathe
            6s ease-in-out infinite;
        }

        /* ==================================================
           CIVILIZATION GALLERY

           One coherent composition.

           The unused second desktop column
           is removed to center the current
           civilization identity.

        ================================================== */

        .an-gate__gallery {
          position: relative;

          z-index: 4;

          display: grid;

          grid-template-columns:
            minmax(0,720px);

          align-items: center;
          justify-content: center;

          width: min(100%,1320px);

          margin-inline: auto;

          padding:
            clamp(42px,5svh,76px) 0;
        }

        .an-gate__main {
          display: flex;

          flex-direction: column;

          align-items: center;

          gap:
            clamp(26px,3.5svh,44px);

          width: 100%;
          min-width: 0;

          margin-inline: auto;

          text-align: center;
        }

        .an-gate__intro {
          display: flex;

          flex-direction: column;

          align-items: center;

          width: 100%;

          animation:
            an-intro-appear
            1.35s
            cubic-bezier(.22,1,.36,1)
            both;
        }

        .an-gate__title {
          margin: 0;

          color:
            rgba(251,252,253,.98);

          font-size:
            clamp(68px,7.7vw,126px);

          font-weight: 220;

          line-height: .98;

          letter-spacing: -.078em;

          white-space: nowrap;

          text-align: center;

          text-shadow:
            0 0 70px rgba(220,239,251,.06);
        }

        .an-gate__title span {
          color:
            rgba(225,237,245,.82);
        }

        .an-gate__headline {
          max-width: 620px;

          margin:
            clamp(19px,2.4svh,29px) 0 0;

          color:
            rgba(247,250,252,.94);

          font-size:
            clamp(23px,2.15vw,35px);

          font-weight: 290;

          line-height: 1.3;

          letter-spacing: -.038em;

          text-align: center;

          text-wrap: balance;
        }

        .an-gate__introduction {
          width: min(100%,570px);

          margin: 19px auto 0;

          color:
            rgba(232,240,246,.76);

          font-size:
            clamp(12px,1vw,14px);

          font-weight: 350;

          line-height: 1.83;

          text-align: center;

          text-wrap: pretty;
        }

        .an-gate__introduction--secondary {
          margin-top: 13px;

          color:
            rgba(225,235,242,.65);
        }

        /* ==================================================
           SOVEREIGN ACCESS ENVIRONMENT
        ================================================== */

        .an-gate__actions {
          display: flex;

          align-items: center;
          justify-content: center;

          width: 100%;

          animation:
            an-panel-appear
            1.4s .38s
            cubic-bezier(.22,1,.36,1)
            both;
        }

         .an-gate__access {
          display: flex;

          flex-direction: column;

          gap: 18px;

          width: min(100%,440px);

          min-width: 0;

          margin: 0;

          padding:
            clamp(21px,2.2vw,29px);

          border-radius: 25px;

          text-align: left;

          background:
            rgba(0,0,0,.18);

          border-color:
            rgba(235,244,251,.10);

          -webkit-backdrop-filter:
            blur(12px) saturate(100%);

          backdrop-filter:
            blur(12px) saturate(100%);

          box-shadow:
            inset 0 1px 0 rgba(255,255,255,.025),
            0 12px 40px rgba(0,0,0,.12);
        }

        .an-gate__access.an-optical-glass::before {
          background:
            linear-gradient(
              145deg,
              rgba(255,255,255,.012),
              transparent 38%,
              transparent 100%
            );
        }

        .an-gate__access-header {
          display: flex;

          align-items: center;
          justify-content: space-between;

          gap: 14px;
        }

        .an-gate__access-heading {
          display: flex;

          align-items: center;

          gap: 10px;

          min-width: 0;
        }

        .an-gate__access-lock {
          display: inline-flex;

          align-items: center;
          justify-content: center;

          flex-shrink: 0;

          color:
            rgba(235,243,249,.75);
        }

        .an-gate__access-heading h2 {
          margin: 0;

          color:
            rgba(242,247,251,.84);

          font-size: 10px;

          font-weight: 570;

          letter-spacing: .17em;

          line-height: 1.5;
        }

        .an-gate__access-indicator {
          width: 5px;
          height: 5px;

          flex: 0 0 5px;

          border-radius: 50%;

          background:
            rgba(226,237,246,.64);

          box-shadow:
            0 0 14px rgba(226,237,246,.20);
        }

        .an-gate__access-description {
          margin: -5px 0 0;

          color:
            rgba(224,234,242,.69);

          font-size: 12px;

          font-weight: 350;

          line-height: 1.7;
        }

        /* ==================================================
           PRIVATE CREDENTIAL FIELD
        ================================================== */

        .an-gate__credential {
          display: flex;

          flex-direction: column;

          gap: 9px;

          min-width: 0;
        }

        .an-gate__credential-label {
          color:
            rgba(228,239,246,.59);

          font-size: 8px;

          font-weight: 570;

          letter-spacing: .15em;

          line-height: 1.5;
        }

         .an-gate__credential-field {
          display: flex;

          align-items: center;

          width: 100%;

          min-width: 0;
          min-height: 53px;

          border:
            1px solid rgba(235,245,251,.14);

          border-radius: 13px;

          background:
            rgba(0,0,0,.10);

          -webkit-backdrop-filter:
            blur(8px) saturate(105%);

          backdrop-filter:
            blur(8px) saturate(105%);

          box-shadow:
            inset 0 1px 0 rgba(255,255,255,.045),
            inset 0 1px 7px rgba(0,0,0,.035);

          transition:
            border-color .25s ease,
            box-shadow .25s ease,
            background .25s ease;
        }

        .an-gate__credential-field:focus-within {
          border-color:
            rgba(235,245,251,.42);

          background:
            rgba(0,0,0,.15);

          box-shadow:
            0 0 0 3px rgba(235,245,251,.055),
            inset 0 1px 0 rgba(255,255,255,.065),
            inset 0 1px 7px rgba(0,0,0,.045);
        }

        .an-gate__credential-input {
          display: block;

          flex: 1 1 0;

          width: 0;
          min-width: 0;
          min-height: 51px;

          margin: 0;

          padding: 0 0 0 15px;

          border: 0;
          outline: 0;

          border-radius: 12px;

          background: transparent;

          color:
            rgba(248,251,253,.95);

          font-size: 16px;

          font-weight: 350;

          line-height: normal;

          letter-spacing: .035em;

          caret-color: #f5f7f9;

          color-scheme: dark;
        }

        .an-gate__credential-input::placeholder {
          color:
            rgba(223,234,242,.42);

          font-size: 12px;

          font-weight: 350;

          letter-spacing: .01em;
        }

        .an-gate__credential-input:disabled {
          opacity: .60;
        }

        .an-gate__credential-toggle {
          display: inline-flex;

          align-items: center;
          justify-content: center;

          flex: 0 0 48px;

          width: 48px;
          min-height: 48px;

          padding: 0;

          border: 0;

          border-radius: 10px;

          background: transparent;

          color:
            rgba(227,237,245,.56);

          cursor: pointer;

          transition:
            color .25s ease,
            background .25s ease;

          -webkit-tap-highlight-color:
            transparent;
        }

        .an-gate__credential-toggle:focus-visible {
          outline:
            1px solid rgba(247,251,253,.70);

          outline-offset: -4px;
        }

        .an-gate__credential-toggle:disabled {
          opacity: .40;

          cursor: default;
        }

        /* ==================================================
           ORIGINAL SPACE ENTRY

           The original optical-glass entry
           is now an authentication action.

        ================================================== */

        .an-gate__enter {
          display: inline-flex;

          align-items: center;
          justify-content: space-between;

          gap: 20px;

          width: 100%;
          min-width: 0;
          min-height: 52px;

          margin: 0;

          padding: 0 20px;

          border-radius: 999px;

          color:
            rgba(248,251,253,.95);

          font-size: 10px;

          font-weight: 600;

          letter-spacing: .15em;

          white-space: nowrap;

          cursor: pointer;

          transition:
            transform .3s ease,
            background .3s ease,
            border-color .3s ease,
            color .3s ease,
            box-shadow .3s ease,
            opacity .3s ease;

          -webkit-tap-highlight-color:
            transparent;
        }

        .an-gate__enter-arrow {
          font-size: 19px;

          font-weight: 350;

          line-height: 1;
        }

        .an-gate__enter:focus-visible {
          outline:
            2px solid rgba(247,251,253,.85);

          outline-offset: 4px;
        }

        .an-gate__enter:disabled {
          opacity: .46;

          cursor: default;

          transform: none;
        }

        /* ==================================================
           AUTHENTICATION FEEDBACK
        ================================================== */

        .an-gate__access-status {
          min-height: 18px;

          margin-top: -8px;

          color:
            rgba(226,237,245,.64);

          font-size: 11px;

          font-weight: 400;

          line-height: 1.6;

          overflow-wrap: anywhere;
        }

        .an-gate__access[
          data-authentication-state="denied"
        ] .an-gate__access-status {
          color:
            rgba(247,182,182,.94);
        }

        .an-gate__access[
          data-authentication-state="denied"
        ] .an-gate__credential-field {
          border-color:
            rgba(231,151,151,.40);
        }

        .an-gate__access[
          data-authentication-state="unavailable"
        ] .an-gate__access-status {
          color:
            rgba(235,213,180,.88);
        }

        .an-gate__access[
          data-authentication-state="granted"
        ] .an-gate__access-status {
          color:
            rgba(188,228,205,.92);
        }

        .an-gate__access[
          data-authentication-state="granted"
        ] .an-gate__access-indicator {
          background:
            rgba(188,228,205,.92);

          box-shadow:
            0 0 15px rgba(188,228,205,.25);
        }

        .an-gate__access[
          data-authentication-state="authenticating"
        ] .an-gate__access-indicator {
          animation:
            an-status-breathe
            1.5s ease-in-out infinite;
        }

        .an-gate__access[
          data-authentication-state="authenticating"
        ] .an-gate__enter,
        .an-gate__access[
          data-authentication-state="granted"
        ] .an-gate__enter {
          opacity: .85;
        }

        .an-gate__access-spinner {
          display: block;

          width: 15px;
          height: 15px;

          flex: 0 0 15px;

          border:
            1px solid rgba(240,248,253,.18);

          border-top-color:
            rgba(240,248,253,.90);

          border-radius: 50%;

          animation:
            an-access-spin
            .9s linear infinite;
        }

        .an-gate__access-footer {
          display: flex;

          align-items: center;
          justify-content: center;

          padding-top: 13px;

          border-top:
            1px solid rgba(235,245,251,.08);

          color:
            rgba(227,237,245,.44);

          font-size: 7px;

          font-weight: 550;

          letter-spacing: .13em;

          line-height: 1.6;

          text-align: center;
        }

        /* ==================================================
           ORIGINAL CIVILIZATION FOOTER
        ================================================== */

        .an-gate__footer {
          position: relative;

          z-index: 5;

          display: flex;

          align-items: center;
          justify-content: space-between;

          gap: 20px;

          width: min(100%,1440px);

          margin-inline: auto;

          padding-top: 13px;

          border-top:
            1px solid rgba(239,247,252,.11);

          color:
            rgba(230,240,247,.43);

          font-size: 7px;

          font-weight: 550;

          letter-spacing: .15em;
        }

        /* ==================================================
           MOTION ARCHITECTURE
        ================================================== */

        @keyframes an-status-breathe {
          0%,100% {
            opacity: .4;
          }

          50% {
            opacity: 1;
          }
        }

        @keyframes an-intro-appear {
          from {
            opacity: 0;

            transform: translateY(20px);

            filter: blur(5px);
          }

          to {
            opacity: 1;

            transform: translateY(0);

            filter: blur(0);
          }
        }

        @keyframes an-panel-appear {
          from {
            opacity: 0;

            transform: translateY(14px);
          }

          to {
            opacity: 1;

            transform: translateY(0);
          }
        }

        @keyframes an-access-spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }

        /* ==================================================
           DESKTOP INTERACTION
        ================================================== */

        @media (hover: hover) and (pointer: fine) {

          .an-gate__enter:not(:disabled):hover {
            transform: translateY(-2px);

            border-color:
              rgba(255,255,255,.27);

            background:
              radial-gradient(
                circle at 20% 0%,
                rgba(255,255,255,.12),
                transparent 42%
              ),
              linear-gradient(
                145deg,
                rgba(255,255,255,.10),
                rgba(255,255,255,.035) 50%,
                rgba(255,255,255,.014)
              );

            color: #fff;

            box-shadow:
              inset 0 1px 0 rgba(255,255,255,.15),
              0 24px 72px rgba(0,0,0,.17);
          }

          .an-gate__credential-toggle:not(:disabled):hover {
            color:
              rgba(248,251,253,.95);

            background:
              rgba(255,255,255,.035);
          }
        }

        /* ==================================================
           TABLET
        ================================================== */

        @media (max-width: 1180px) {

          .an-gate__gallery {
            width: min(100%,1060px);
          }

          .an-gate__title {
            font-size:
              clamp(64px,8.8vw,104px);
          }
        }

        @media (max-width: 900px) {

          .an-gate__gallery {
            grid-template-columns:
              minmax(0,1fr);

            width: min(100%,700px);

            padding: 58px 0;
          }

          .an-gate__main {
            width: min(100%,620px);

            margin-inline: auto;
          }
        }

        /* ==================================================
           MOBILE CIVILIZATION GATE
        ================================================== */

        @media (max-width: 700px) {

          .an-gate__viewport {
            display: block;

            min-height: 100svh;

            padding:
              max(18px,env(safe-area-inset-top))
              18px
              max(17px,env(safe-area-inset-bottom));
          }

          .an-gate__header {
            margin-bottom: 26px;

            gap: 12px;
          }

          .an-gate__brand-copy small,
          .an-gate__edition {
            font-size: 5px;

            letter-spacing: .12em;
          }

          .an-gate__edition {
            gap: 6px;
          }

          .an-gate__cinema-shade {
            background:
              linear-gradient(
                180deg,
                rgba(0,0,0,.68),
                rgba(0,0,0,.40) 22%,
                rgba(0,0,0,.52) 58%,
                rgba(0,0,0,.84)
              );
          }

          .an-gate__gallery {
            display: flex;

            flex-direction: column;

            align-items: center;

            width: 100%;

            padding: 27px 0 45px;
          }

          .an-gate__main {
            align-items: center;

            gap:
              clamp(25px,4svh,35px);

            width: 100%;

            text-align: center;
          }

          .an-gate__title {
            font-size:
              clamp(54px,15.5vw,94px);

            letter-spacing: -.075em;
          }

          .an-gate__headline {
            margin-top: 20px;

            font-size:
              clamp(22px,5.4vw,30px);

            line-height: 1.34;
          }

          .an-gate__desktop-break {
            display: none;
          }

          .an-gate__introduction {
            max-width: 540px;

            margin-top: 16px;

            font-size: 12px;

            line-height: 1.75;
          }

          .an-gate__introduction--secondary {
            margin-top: 12px;
          }

          .an-gate__actions {
            width: min(100%,420px);
          }

          .an-gate__access {
            gap: 17px;

            padding: 22px;

            border-radius: 22px;
          }

          .an-gate__credential-input {
            font-size: 16px;
          }

          .an-gate__footer {
            justify-content: center;

            width: 100%;

            padding-top: 16px;

            font-size: 6px;
          }
        }

        /* ==================================================
           COMPACT MOBILE
        ================================================== */

        @media (max-width: 430px) {

          .an-gate__viewport {
            padding-right: 14px;
            padding-left: 14px;
          }

          .an-gate__header {
            margin-bottom: 21px;
          }

          .an-gate__gallery {
            padding-top: 22px;
          }

          .an-gate__title {
            font-size:
              clamp(49px,15.5vw,67px);
          }

          .an-gate__headline {
            font-size:
              clamp(20px,5.6vw,25px);
          }

          .an-gate__introduction {
            max-width: 350px;

            font-size: 11px;
          }

          .an-gate__access {
            width: 100%;

            padding: 19px;

            border-radius: 21px;
          }

          .an-gate__access-description {
            font-size: 11px;
          }

          .an-gate__enter {
            width: 100%;

            min-width: 0;

            justify-content: space-between;

            gap: 20px;

            padding-inline: 17px;
          }

          .an-gate__access-footer {
            font-size: 6px;
          }
        }

        /* ==================================================
           COMPACT DESKTOP

           Natural scrolling remains
           available when content exceeds
           the viewport height.

        ================================================== */

        @media
          (min-width: 901px)
          and (max-height: 780px) {

          .an-gate__gallery {
            padding: 30px 0;
          }

          .an-gate__main {
            gap: 24px;
          }

          .an-gate__headline {
            margin-top: 13px;
          }

          .an-gate__introduction {
            margin-top: 10px;

            line-height: 1.65;
          }

          .an-gate__introduction--secondary {
            margin-top: 7px;
          }

          .an-gate__access {
            gap: 14px;

            padding: 21px 24px;
          }
        }

        /* ==================================================
           REDUCED MOTION
        ================================================== */

        @media (prefers-reduced-motion: reduce) {

          .an-gate__video {
            display: none !important;
          }

          .an-gate__edition-dot,
          .an-gate__intro,
          .an-gate__actions,
          .an-gate__access-indicator,
          .an-gate__access-spinner {
            animation: none !important;
          }

          .an-gate__intro,
          .an-gate__actions {
            opacity: 1 !important;

            transform: none !important;

            filter: none !important;
          }

          .an-gate__video,
          .an-gate__enter,
          .an-gate__credential-field,
          .an-gate__credential-toggle {
            transition: none !important;
          }
        }

      `}</style>
    </main>
  );
}

/* ==========================================================
   SECURITY BOUNDARY

   This component is an authentication
   interface, not an authorization authority.

   All authoritative authentication
   decisions remain on the server.

   The client never receives the signing
   secret and does not generate sessions.

   Access to protected resources remains
   subject to independent server-side
   authorization.

   Reality retains veto.

========================================================== */