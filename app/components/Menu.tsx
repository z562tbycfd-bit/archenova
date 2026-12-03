"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";


/* ==========================================================
   ARCHENOVA IMMERSIVE NAVIGATION

   Independent Navigation Environment

   Observe Reality.
   Discover Principles.
   Architect Civilization.

   Independent by Design.
========================================================== */


/* ==========================================================
   01 — HEADER INTEGRATION

   Preserve existing event contracts.
========================================================== */

const ARCHENOVA_MENU_OPEN_EVENT =
  "archenova:menu-open";

const ARCHENOVA_MENU_STATE_EVENT =
  "archenova:menu-state";

const MENU_CLOSE_DURATION = 420;

const MENU_DIALOG_ID =
  "archenova-navigation-dialog";


/* ==========================================================
   02 — NAVIGATION ARCHITECTURE
========================================================== */

type MenuItem = {
  href: string;
  label: string;
  note: string;
  sectionId?: string;
};

const ITEMS: readonly MenuItem[] = [
  {
    href: "/home",
    label: "Home",
    note: "The Architecture of Civilization",
  },
  {
    href: "/civilizational-vision",
    label: "Civilizational Vision",
    note: "Existence · Life · Civilization",
  },
  {
    href: "/works",
    label: "Works",
    note: "Episteme · Aetherion · Framework",
  },
  {
    href: "/intelligence-platform/reports",
    label: "Reports",
    note:
      "Scientific Intelligence & Civilization Engineering",
  },
];


/* ==========================================================
   03 — DETERMINISTIC STELLAR FIELD

   No external images.
   No external services.
   No random hydration differences.
========================================================== */

const STELLAR_FIELD = Array.from(
  { length: 160 },
  (_, index) => {
    const x =
      ((Math.sin((index + 1) * 127.1) *
        43758.5453) %
        1 +
        1) %
      1;

    const y =
      ((Math.sin((index + 1) * 311.7) *
        12345.6789) %
        1 +
        1) %
      1;

    return {
      id: index,
      x: x * 1600,
      y: y * 1000,
      radius: 0.35 + (index % 5) * 0.22,
      opacity: 0.12 + (index % 6) * 0.085,
    };
  },
);


/* ==========================================================
   04 — COSMIC NAVIGATION ENVIRONMENT
========================================================== */

function MenuCosmicEnvironment() {
  return (
    <div
      className="an-menu__cosmos"
      aria-hidden="true"
    >
      <div className="an-menu__deep-space" />

      <div
        className="
          an-menu__nebula
          an-menu__nebula--primary
        "
      />

      <div
        className="
          an-menu__nebula
          an-menu__nebula--secondary
        "
      />

      <div className="an-menu__galactic-plane" />

      <svg
        className="an-menu__starfield"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        {STELLAR_FIELD.map((star) => (
          <circle
            key={star.id}
            cx={star.x}
            cy={star.y}
            r={star.radius}
            opacity={star.opacity}
            fill="#D0D0D0"
          />
        ))}
      </svg>

      <div className="an-menu__vignette" />
    </div>
  );
}


/* ==========================================================
   05 — LIVING CIVILIZATIONAL SYMBOL
========================================================== */

function MenuCivilizationalSymbol() {
  return (
    <div
      className="an-menu__symbol"
      aria-hidden="true"
    >
      <svg
        className="an-menu__symbol-svg"
        viewBox="0 0 240 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        <defs>
          <radialGradient
            id="an-menu-symbol-ambient"
          >
            <stop
              offset="0%"
              stopColor="#777777"
              stopOpacity="0.18"
            />

            <stop
              offset="100%"
              stopColor="#080808"
              stopOpacity="0"
            />
          </radialGradient>

          <radialGradient
            id="an-menu-symbol-surface"
            cx="38%"
            cy="32%"
            r="75%"
          >
            <stop
              offset="0%"
              stopColor="#252525"
            />

            <stop
              offset="55%"
              stopColor="#111111"
            />

            <stop
              offset="100%"
              stopColor="#030303"
            />
          </radialGradient>

          <radialGradient
            id="an-menu-symbol-light"
          >
            <stop
              offset="0%"
              stopColor="#D0D0D0"
              stopOpacity="0.9"
            />

            <stop
              offset="100%"
              stopColor="#777777"
              stopOpacity="0"
            />
          </radialGradient>
        </defs>


        {/* AMBIENT LIGHT */}

        <circle
          cx="120"
          cy="100"
          r="96"
          fill="url(#an-menu-symbol-ambient)"
        />


        {/* CELESTIAL COORDINATES */}

        <g
          stroke="#777777"
          strokeWidth="0.55"
        >
          <circle
            cx="120"
            cy="100"
            r="82"
            opacity="0.2"
          />

          <circle
            cx="120"
            cy="100"
            r="72"
            opacity="0.32"
            strokeDasharray="1 6"
          />

          <path
            d="
              M120 8 V18
              M120 182 V192
              M28 100 H38
              M202 100 H212
            "
            opacity="0.35"
          />
        </g>


        {/* OBSIDIAN SPHERE */}

        <circle
          cx="120"
          cy="100"
          r="56"
          fill="url(#an-menu-symbol-surface)"
          stroke="#777777"
          strokeWidth="0.65"
        />


        {/* SPHERICAL GEOMETRY */}

        <g
          stroke="#777777"
          strokeWidth="0.55"
          opacity="0.38"
        >
          <ellipse
            cx="120"
            cy="100"
            rx="56"
            ry="18"
          />

          <ellipse
            cx="120"
            cy="100"
            rx="56"
            ry="40"
          />

          <ellipse
            cx="120"
            cy="100"
            rx="22"
            ry="56"
          />

          <ellipse
            cx="120"
            cy="100"
            rx="40"
            ry="56"
          />

          <path
            d="M64 100 H176 M120 44 V156"
          />
        </g>


        {/* INTERNAL KNOWLEDGE NETWORK */}

        <g
          stroke="#888888"
          strokeWidth="0.55"
          opacity="0.42"
        >
          <path
            d="
              M120 100
              L91 74
              L140 62
              L157 109
              L126 139
              L84 119
              Z
            "
          />

          <path
            d="
              M120 100 L140 62
              M120 100 L157 109
              M120 100 L126 139
              M120 100 L84 119
            "
          />
        </g>

        <g fill="#AAAAAA">
          <circle cx="91" cy="74" r="1.5" />
          <circle cx="140" cy="62" r="1.5" />
          <circle cx="157" cy="109" r="1.5" />
          <circle cx="126" cy="139" r="1.5" />
          <circle cx="84" cy="119" r="1.5" />
        </g>


        {/* PRIMARY ORBIT */}

        <g
          className="
            an-menu__symbol-orbit
            an-menu__symbol-orbit--primary
          "
        >
          <ellipse
            cx="120"
            cy="100"
            rx="100"
            ry="32"
            transform="rotate(-28 120 100)"
            stroke="#999999"
            strokeWidth="0.65"
            opacity="0.55"
          />

          <circle
            cx="220"
            cy="100"
            r="2"
            transform="rotate(-28 120 100)"
            fill="#CCCCCC"
          />

          <circle
            cx="220"
            cy="100"
            r="8"
            transform="rotate(-28 120 100)"
            fill="url(#an-menu-symbol-light)"
          />
        </g>


        {/* SECONDARY ORBIT */}

        <g
          className="
            an-menu__symbol-orbit
            an-menu__symbol-orbit--secondary
          "
        >
          <ellipse
            cx="120"
            cy="100"
            rx="88"
            ry="34"
            transform="rotate(42 120 100)"
            stroke="#777777"
            strokeWidth="0.6"
            opacity="0.42"
          />

          <circle
            cx="208"
            cy="100"
            r="1.6"
            transform="rotate(42 120 100)"
            fill="#AAAAAA"
          />
        </g>


        {/* BREATHING CORE */}

        <circle
          className="an-menu__symbol-core"
          cx="120"
          cy="100"
          r="15"
          fill="url(#an-menu-symbol-light)"
        />

        <circle
          cx="120"
          cy="100"
          r="2.3"
          fill="#D0D0D0"
        />
      </svg>
    </div>
  );
}


/* ==========================================================
   06 — PATH NORMALIZATION
========================================================== */

function normalizePath(path: string) {
  return path.replace(/\/+$/, "") || "/";
}


/* ==========================================================
   07 — GLOBAL NAVIGATION CONTROLLER
========================================================== */

export default function Menu() {
  const pathname = usePathname();

  const [open, setOpen] = useState(false);

  const [closing, setClosing] =
    useState(false);

  const [menuQuiet, setMenuQuiet] =
    useState(false);

  const [menuIntent, setMenuIntent] =
    useState(false);

  const [activeHash, setActiveHash] =
    useState("");

  const [portalReady, setPortalReady] =
    useState(false);

  const panelRef =
    useRef<HTMLDivElement | null>(null);

  const closeButtonRef =
    useRef<HTMLButtonElement | null>(null);

  const triggerRef =
    useRef<HTMLButtonElement | null>(null);

  const previousFocusRef =
    useRef<HTMLElement | null>(null);

  const closeTimerRef =
    useRef<number | null>(null);

  const restoreFocusRef = useRef(true);

  const openRef = useRef(false);

  const closingRef = useRef(false);

  const currentPath = normalizePath(
    pathname ?? "",
  );


  /* ========================================================
     PORTAL INITIALIZATION

     Render overlay directly under document.body.
     Avoid parent stacking-context restrictions.
  ======================================================== */

  useEffect(() => {
    setPortalReady(true);
  }, []);


  /* ========================================================
     TIMER MANAGEMENT
  ======================================================== */

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(
        closeTimerRef.current,
      );

      closeTimerRef.current = null;
    }
  }, []);


  /* ========================================================
     OPEN NAVIGATION
  ======================================================== */

  const requestOpen = useCallback(() => {
    clearCloseTimer();

    if (!openRef.current) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
    }

    restoreFocusRef.current = true;

    openRef.current = true;
    closingRef.current = false;

    setClosing(false);
    setOpen(true);
    setMenuQuiet(false);
    setMenuIntent(true);
  }, [clearCloseTimer]);


  /* ========================================================
     CLOSE NAVIGATION
  ======================================================== */

  const requestClose = useCallback(() => {
    if (
      !openRef.current ||
      closingRef.current
    ) {
      return;
    }

    clearCloseTimer();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    function finishClose() {
      openRef.current = false;
      closingRef.current = false;

      setOpen(false);
      setClosing(false);
      setMenuIntent(false);

      closeTimerRef.current = null;
    }

    if (reducedMotion) {
      finishClose();
      return;
    }

    closingRef.current = true;

    setClosing(true);

    closeTimerRef.current =
      window.setTimeout(
        finishClose,
        MENU_CLOSE_DURATION,
      );
  }, [clearCloseTimer]);


  /* ========================================================
     TIMER CLEANUP
  ======================================================== */

  useEffect(() => {
    return () => {
      clearCloseTimer();
    };
  }, [clearCloseTimer]);


  /* ========================================================
     DIRECT HEADER CONTROL

     Preserve ArcheNovaHeader integration.
  ======================================================== */

  useEffect(() => {
    window.addEventListener(
      ARCHENOVA_MENU_OPEN_EVENT,
      requestOpen,
    );

    return () => {
      window.removeEventListener(
        ARCHENOVA_MENU_OPEN_EVENT,
        requestOpen,
      );
    };
  }, [requestOpen]);


  /* ========================================================
     REPORT MENU STATE TO HEADER
  ======================================================== */

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent(
        ARCHENOVA_MENU_STATE_EVENT,
        {
          detail: {
            open: open || closing,
          },
        },
      ),
    );
  }, [open, closing]);


  /* ========================================================
     FOCUS AND BACKGROUND SCROLL LOCK
  ======================================================== */

  useEffect(() => {
    if (!open || !portalReady) {
      return;
    }

    const previousBodyOverflow =
      document.body.style.overflow;

    const previousHtmlOverflow =
      document.documentElement.style.overflow;

    document.body.style.overflow =
      "hidden";

    document.documentElement.style.overflow =
      "hidden";

    const frame = window.requestAnimationFrame(
      () => {
        if (closeButtonRef.current) {
          closeButtonRef.current.focus({
            preventScroll: true,
          });
        } else {
          panelRef.current?.focus({
            preventScroll: true,
          });
        }
      },
    );

    return () => {
      window.cancelAnimationFrame(frame);

      document.body.style.overflow =
        previousBodyOverflow;

      document.documentElement.style.overflow =
        previousHtmlOverflow;
    };
  }, [open, portalReady]);


  /* ========================================================
     RESTORE FOCUS AFTER CLOSING
  ======================================================== */

  useEffect(() => {
    if (open || closing) {
      return;
    }

    const previous =
      previousFocusRef.current;

    previousFocusRef.current = null;

    if (
      !previous ||
      !restoreFocusRef.current
    ) {
      return;
    }

    const frame = window.requestAnimationFrame(
      () => {
        if (previous.isConnected) {
          previous.focus({
            preventScroll: true,
          });

          if (
            document.activeElement === previous
          ) {
            return;
          }
        }

        triggerRef.current?.focus({
          preventScroll: true,
        });
      },
    );

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [open, closing]);


  /* ========================================================
     KEYBOARD CONTROL AND FOCUS TRAP
  ======================================================== */

  function handlePanelKeyDown(
    event: ReactKeyboardEvent<HTMLDivElement>,
  ) {
    if (event.key === "Escape") {
      event.preventDefault();

      requestClose();

      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const panel = panelRef.current;

    if (!panel) {
      return;
    }

    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        [
          "a[href]",
          "button:not([disabled])",
          '[tabindex]:not([tabindex="-1"])',
        ].join(","),
      ),
    ).filter(
      (element) =>
        element.tabIndex >= 0 &&
        element.getClientRects().length > 0,
    );

    if (focusable.length === 0) {
      event.preventDefault();

      panel.focus();

      return;
    }

    const first = focusable[0];

    const last =
      focusable[focusable.length - 1];

    const active = document.activeElement;

    if (
      event.shiftKey &&
      (
        active === first ||
        !panel.contains(active)
      )
    ) {
      event.preventDefault();

      last.focus();

      return;
    }

    if (
      !event.shiftKey &&
      (
        active === last ||
        !panel.contains(active)
      )
    ) {
      event.preventDefault();

      first.focus();
    }
  }


  /* ========================================================
     QUIET NAVIGATION
  ======================================================== */

  useEffect(() => {
    if (open) {
      setMenuQuiet(false);
      return;
    }

    setMenuQuiet(false);

    const quietTimer =
      window.setTimeout(() => {
        setMenuQuiet(true);
      }, 3200);

    return () => {
      window.clearTimeout(quietTimer);
    };
  }, [pathname, open]);


  /* ========================================================
     ROUTE CHANGE

     Preserve navigation lifecycle.
  ======================================================== */

  useEffect(() => {
    if (openRef.current) {
      restoreFocusRef.current = false;
    }

    clearCloseTimer();

    openRef.current = false;
    closingRef.current = false;

    setOpen(false);
    setClosing(false);
    setMenuIntent(false);
  }, [pathname, clearCloseTimer]);


  /* ========================================================
     HOME HASH TRACKING
  ======================================================== */

  useEffect(() => {
    const updateHash = () => {
      setActiveHash(window.location.hash);
    };

    updateHash();

    window.addEventListener(
      "hashchange",
      updateHash,
    );

    return () => {
      window.removeEventListener(
        "hashchange",
        updateHash,
      );
    };
  }, [pathname]);


  /* ========================================================
     ACTIVE DESTINATION
  ======================================================== */

  function isActive(item: MenuItem) {
    const itemPath =
      normalizePath(item.href);

    if (item.sectionId) {
      return (
        currentPath === "/home" &&
        activeHash === `#${item.sectionId}`
      );
    }

    if (itemPath === "/home") {
      return currentPath === "/home";
    }

    return (
      currentPath === itemPath ||
      currentPath.startsWith(
        `${itemPath}/`,
      )
    );
  }


  /* ========================================================
     DESTINATION NAVIGATION
  ======================================================== */

  function handleItemClick(item: MenuItem) {
    const itemPath =
      normalizePath(item.href);

    if (itemPath !== currentPath) {
      restoreFocusRef.current = false;
    }

    if (
      item.sectionId &&
      currentPath === "/home"
    ) {
      const section =
        document.getElementById(
          item.sectionId,
        );

      if (section) {
        const reducedMotion =
          window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;

        section.scrollIntoView({
          behavior: reducedMotion
            ? "auto"
            : "smooth",

          block: "start",
        });

        window.history.replaceState(
          window.history.state,
          "",
          `#${item.sectionId}`,
        );

        setActiveHash(
          `#${item.sectionId}`,
        );
      }
    }

    requestClose();
  }

  const showOverlay = open || closing;


  /* ========================================================
     08 — FULL SCREEN NAVIGATION PORTAL
  ======================================================== */

  const overlay = (
    <div
      className={[
        "an-menu",
        "an-menu--portal",
        "is-open",
        closing ? "is-closing" : "",
      ].join(" ")}
    >
      <div className="an-menu__overlay">

        <div
          className="an-menu__backdrop"
          aria-hidden="true"
        />

        <div
          id={MENU_DIALOG_ID}
          ref={panelRef}
          className="an-menu__panel"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="ArcheNova navigation"
          onKeyDown={handlePanelKeyDown}
        >

          {/* COSMIC ENVIRONMENT */}

          <MenuCosmicEnvironment />


          {/* ==============================================
              TOP NAVIGATION HEADER
          ============================================== */}

          <header className="an-menu__top">

            <div className="an-menu__brand">
              <span>ARCHENOVA</span>

              <small>
                SCIENCE · TECHNOLOGY · CIVILIZATION
              </small>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              className="an-menu__close"
              aria-label="Close navigation"
              onClick={requestClose}
            >
              <span className="an-menu__close-label">
                CLOSE
              </span>

              <span
                className="an-menu__close-icon"
                aria-hidden="true"
              >
                <i />
                <i />
              </span>
            </button>

          </header>


          {/* ==============================================
              IMMERSIVE SCROLL ENVIRONMENT
          ============================================== */}

          <div className="an-menu__scroll">

            <div className="an-menu__content">

              {/* LIVING SYMBOL */}

              <MenuCivilizationalSymbol />


              {/* INTRODUCTION */}

              <div className="an-menu__intro">

                <div className="an-menu__eyebrow">
                  EXPLORE ARCHENOVA
                </div>

                <div className="an-menu__title">
                  Navigation.
                </div>

                <div
                  className="an-menu__rule"
                  aria-hidden="true"
                />

              </div>


              {/* NAVIGATION CONTEXT */}

              <div className="an-menu__context">

                <span>
                  ARCHENOVA CIVILIZATION NAVIGATION
                </span>

                <span>
                  {String(ITEMS.length).padStart(
                    2,
                    "0",
                  )}{" "}
                  DESTINATIONS
                </span>

              </div>


              {/* PRIMARY DESTINATIONS */}

              <nav
                className="an-menu__nav"
                aria-label="Primary navigation"
              >
                {ITEMS.map((item, index) => {
                  const active =
                    isActive(item);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={[
                        "an-menu__item",
                        active
                          ? "is-active"
                          : "",
                      ].join(" ")}
                      style={
                        {
                          "--menu-index": index,
                        } as CSSProperties
                      }
                      aria-current={
                        active
                          ? "page"
                          : undefined
                      }
                      onClick={() =>
                        handleItemClick(item)
                      }
                    >

                      <span className="an-menu__item-index">
                        {String(
                          index + 1,
                        ).padStart(2, "0")}
                      </span>

                      <span className="an-menu__item-copy">
                        <strong>
                          {item.label}
                        </strong>

                        <small>
                          {item.note}
                        </small>
                      </span>

                      <span
                        className="an-menu__item-arrow"
                        aria-hidden="true"
                      >
                        ↗
                      </span>

                    </Link>
                  );
                })}
              </nav>


              {/* ==========================================
                  FOUNDER-CONTROLLED PUBLIC SIGNAL
              ========================================== */}

              <div className="an-menu__external">

                <a
                  href="https://x.com/ArcheNova_X"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={requestClose}
                >
                  <span className="an-menu__external-copy">

                    <small>
                      PUBLIC SIGNAL
                    </small>

                    <strong>
                      @ArcheNova_X
                    </strong>

                  </span>

                  <span
                    className="an-menu__external-arrow"
                    aria-hidden="true"
                  >
                    ↗
                  </span>

                </a>

              </div>


              {/* ==========================================
                  CIVILIZATIONAL SIGNATURE
              ========================================== */}

              <footer className="an-menu__signature">

                <div
                  className="an-menu__signature-rule"
                  aria-hidden="true"
                />

                <div className="an-menu__signature-brand">
                  ARCHENOVA
                </div>

                <div className="an-menu__signature-title">
                  Independent by Design.
                </div>

                <p className="an-menu__signature-description">
                  Observe Reality.
                  Discover Principles.
                  Architect Civilization.
                </p>

                <div className="an-menu__foot">

                  <span>
                    CIVILIZATION ENGINEERING
                  </span>

                </div>

              </footer>

            </div>

          </div>

        </div>

      </div>
    </div>
  );


  /* ========================================================
     09 — ORIGINAL TRIGGER + PORTAL
  ======================================================== */

  return (
    <div
      className={[
        "an-menu",
        open ? "is-open" : "",
        closing ? "is-closing" : "",
        menuQuiet ? "is-quiet" : "",
        menuIntent ? "has-intent" : "",
      ].join(" ")}
    >

      {/* ORIGINAL FLOATING TRIGGER */}

      {!showOverlay && (
        <button
          ref={triggerRef}
          type="button"
          className="an-menu__trigger"
          aria-label="Open navigation"
          aria-expanded={showOverlay}
          aria-haspopup="dialog"
          onPointerEnter={() =>
            setMenuIntent(true)
          }
          onPointerLeave={() =>
            setMenuIntent(false)
          }
          onFocus={() =>
            setMenuIntent(true)
          }
          onBlur={() =>
            setMenuIntent(false)
          }
          onPointerDown={() =>
            setMenuIntent(true)
          }
          onClick={requestOpen}
        >
          <span className="an-menu__trigger-lines">
            <i />
            <i />
            <i />
          </span>
        </button>
      )}


      {/* FULL SCREEN NAVIGATION */}

      {portalReady &&
        showOverlay &&
        createPortal(
          overlay,
          document.body,
        )}

    </div>
  );
}