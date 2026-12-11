"use client";

import { useEffect, useRef } from "react";

/* ==========================================================
   ARCHENOVA / GENESIS

   LIVING GALAXY CLUSTER

   Continuous creation.
   Independent motion.
   Emerging structure.

   Optical architecture:
   - Obsidian black
   - Translucent cosmic matter
   - Fine stellar particles
   - Quiet galactic motion

   Native Canvas 2D.
   No external dependencies.

   CSS ownership:
   styles/globals.css
========================================================== */


/* ==========================================================
   CONFIGURATION
========================================================== */

const CONFIG = {
  width: 360,
  height: 320,

  backgroundStars: 180,

  maximumPixelRatio: 2,

  frameInterval: 1000 / 30,

  clusterRotation: 0.018,

  galaxyRotation: 0.075,

  stellarBrightness: 0.72,

  connectionOpacity: 0.075,
} as const;

const TAU = Math.PI * 2;


/* ==========================================================
   TYPES
========================================================== */

type GalaxyDefinition = {
  x: number;
  y: number;

  radius: number;

  particles: number;
  arms: number;

  tilt: number;
  flattening: number;

  rotation: number;

  brightness: number;
};

type StellarParticle = {
  radius: number;
  angle: number;

  size: number;
  opacity: number;

  drift: number;
  phase: number;
};

type Galaxy = GalaxyDefinition & {
  stars: StellarParticle[];
};

type BackgroundStar = {
  x: number;
  y: number;

  size: number;
  opacity: number;

  phase: number;
};


/* ==========================================================
   GALACTIC ARCHITECTURE

   One central galaxy.
   Six surrounding galaxies.
   Independent internal motion.
========================================================== */

const GALAXY_DEFINITIONS: GalaxyDefinition[] = [
  {
    x: 0,
    y: 0,

    radius: 105,

    particles: 620,
    arms: 4,

    tilt: -0.42,
    flattening: 0.52,

    rotation: 0.82,

    brightness: 1,
  },

  {
    x: -108,
    y: -52,

    radius: 43,

    particles: 180,
    arms: 3,

    tilt: 0.65,
    flattening: 0.55,

    rotation: -0.72,

    brightness: 0.65,
  },

  {
    x: 104,
    y: 48,

    radius: 49,

    particles: 210,
    arms: 3,

    tilt: -0.85,
    flattening: 0.48,

    rotation: 0.68,

    brightness: 0.75,
  },

  {
    x: 72,
    y: -91,

    radius: 31,

    particles: 125,
    arms: 2,

    tilt: 0.38,
    flattening: 0.58,

    rotation: -0.85,

    brightness: 0.55,
  },

  {
    x: -78,
    y: 91,

    radius: 36,

    particles: 140,
    arms: 3,

    tilt: -0.55,
    flattening: 0.45,

    rotation: 0.75,

    brightness: 0.60,
  },

  {
    x: -128,
    y: 35,

    radius: 22,

    particles: 85,
    arms: 2,

    tilt: 0.92,
    flattening: 0.65,

    rotation: -0.55,

    brightness: 0.42,
  },

  {
    x: 125,
    y: -39,

    radius: 24,

    particles: 90,
    arms: 2,

    tilt: -0.25,
    flattening: 0.58,

    rotation: 0.62,

    brightness: 0.48,
  },
];


/* ==========================================================
   DETERMINISTIC GENERATION

   Stable appearance across renders.
========================================================== */

function random(seed: number): number {
  const value =
    Math.sin(seed * 127.1 + 311.7) *
    43758.5453123;

  return value - Math.floor(value);
}


/* ==========================================================
   STELLAR GENERATION
========================================================== */

function createGalaxies(): Galaxy[] {
  return GALAXY_DEFINITIONS.map(
    (definition, galaxyIndex) => {

      const stars = Array.from(
        { length: definition.particles },
        (_, index): StellarParticle => {

          const seed =
            galaxyIndex * 10000 + index * 17;

          const normalizedRadius =
            Math.pow(
              random(seed + 1),
              0.85,
            );

          const radius =
            normalizedRadius *
            definition.radius;

          const arm =
            index % definition.arms;

          const armAngle =
            (arm / definition.arms) * TAU;

          const spiral =
            normalizedRadius * 4.8;

          const dispersion =
            (random(seed + 2) - 0.5) *
            (0.35 + normalizedRadius * 0.85);

          return {
            radius,

            angle:
              armAngle +
              spiral +
              dispersion,

            size:
              0.20 +
              random(seed + 3) * 0.85,

            opacity:
              0.08 +
              random(seed + 4) * 0.52,

            drift:
              0.85 +
              random(seed + 5) * 0.30,

            phase:
              random(seed + 6) * TAU,
          };
        },
      );

      return {
        ...definition,
        stars,
      };
    },
  );
}


/* ==========================================================
   DEEP SPACE
========================================================== */

function createBackgroundStars(): BackgroundStar[] {
  return Array.from(
    { length: CONFIG.backgroundStars },
    (_, index) => {

      const seed =
        90000 + index * 13;

      return {
        x:
          random(seed + 1) *
          CONFIG.width,

        y:
          random(seed + 2) *
          CONFIG.height,

        size:
          0.15 +
          random(seed + 3) * 0.45,

        opacity:
          0.025 +
          random(seed + 4) * 0.12,

        phase:
          random(seed + 5) * TAU,
      };
    },
  );
}


/* ==========================================================
   GALACTIC POSITION

   Slow independent movement.
========================================================== */

function getGalaxyPosition(
  galaxy: Galaxy,
  index: number,
  time: number,
) {
  if (index === 0) {
    return {
      x: 0,
      y: 0,
    };
  }

  const phase =
    index * 1.37;

  const motion =
    time * 0.035 + phase;

  return {
    x:
      galaxy.x +
      Math.cos(motion) * 3.5,

    y:
      galaxy.y +
      Math.sin(motion) * 2.5,
  };
}


/* ==========================================================
   COSMIC BACKGROUND
========================================================== */

function drawBackground(
  context: CanvasRenderingContext2D,
  stars: BackgroundStar[],
  time: number,
) {
  for (const star of stars) {

    const breathing =
      0.85 +
      Math.sin(
        time * 0.35 + star.phase,
      ) * 0.15;

    context.beginPath();

    context.arc(
      star.x,
      star.y,
      star.size,
      0,
      TAU,
    );

    context.fillStyle =
      `rgba(130,130,130,${
        star.opacity * breathing
      })`;

    context.fill();
  }
}


/* ==========================================================
   OBSIDIAN COSMIC MATTER

   Translucent black nebula.
   No opaque background.
========================================================== */

function drawCosmicMatter(
  context: CanvasRenderingContext2D,
  time: number,
) {
  const breathing =
    0.94 +
    Math.sin(time * 0.18) * 0.06;

  const gradient =
    context.createRadialGradient(
      0,
      0,
      0,
      0,
      0,
      148,
    );

  gradient.addColorStop(
    0,
    `rgba(45,45,45,${0.12 * breathing})`,
  );

  gradient.addColorStop(
    0.35,
    "rgba(25,25,25,0.085)",
  );

  gradient.addColorStop(
    0.7,
    "rgba(10,10,10,0.045)",
  );

  gradient.addColorStop(
    1,
    "rgba(0,0,0,0)",
  );

  context.fillStyle = gradient;

  context.beginPath();

  context.arc(
    0,
    0,
    148,
    0,
    TAU,
  );

  context.fill();
}


/* ==========================================================
   COSMIC WEB

   Fine connections between galaxies.
========================================================== */

function drawCosmicWeb(
  context: CanvasRenderingContext2D,
  galaxies: Galaxy[],
  time: number,
) {
  const positions =
    galaxies.map(
      (galaxy, index) =>
        getGalaxyPosition(
          galaxy,
          index,
          time,
        ),
    );

  context.save();

  context.lineWidth = 0.28;

  for (
    let index = 1;
    index < positions.length;
    index++
  ) {

    const position =
      positions[index];

    const breathing =
      0.8 +
      Math.sin(
        time * 0.25 + index,
      ) * 0.2;

    context.strokeStyle =
      `rgba(100,100,100,${
        CONFIG.connectionOpacity *
        breathing
      })`;

    context.beginPath();

    context.moveTo(0, 0);

    context.quadraticCurveTo(
      position.x * 0.35 -
        position.y * 0.12,

      position.y * 0.65 +
        position.x * 0.12,

      position.x,
      position.y,
    );

    context.stroke();
  }

  context.restore();
}


/* ==========================================================
   GALACTIC HALO
========================================================== */

function drawGalaxyHalo(
  context: CanvasRenderingContext2D,
  galaxy: Galaxy,
  time: number,
) {
  context.save();

  context.rotate(galaxy.tilt);

  context.scale(
    1,
    galaxy.flattening,
  );

  const breathing =
    0.94 +
    Math.sin(time * 0.22) * 0.06;

  const gradient =
    context.createRadialGradient(
      0,
      0,
      0,
      0,
      0,
      galaxy.radius,
    );

  gradient.addColorStop(
    0,
    `rgba(75,75,75,${
      0.19 *
      galaxy.brightness *
      breathing
    })`,
  );

  gradient.addColorStop(
    0.18,
    `rgba(45,45,45,${
      0.13 *
      galaxy.brightness
    })`,
  );

  gradient.addColorStop(
    0.5,
    "rgba(20,20,20,0.065)",
  );

  gradient.addColorStop(
    1,
    "rgba(0,0,0,0)",
  );

  context.fillStyle = gradient;

  context.beginPath();

  context.arc(
    0,
    0,
    galaxy.radius,
    0,
    TAU,
  );

  context.fill();

  context.restore();
}


/* ==========================================================
   FINE SPIRAL STRUCTURE
========================================================== */

function drawSpiralStructure(
  context: CanvasRenderingContext2D,
  galaxy: Galaxy,
  time: number,
) {
  context.save();

  context.rotate(galaxy.tilt);

  context.scale(
    1,
    galaxy.flattening,
  );

  context.lineWidth = 0.25;

  context.strokeStyle =
    `rgba(105,105,105,${
      0.10 * galaxy.brightness
    })`;

  for (
    let arm = 0;
    arm < galaxy.arms;
    arm++
  ) {

    context.beginPath();

    for (
      let step = 0;
      step <= 80;
      step++
    ) {

      const progress =
        step / 80;

      const radius =
        progress *
        galaxy.radius;

      const angle =
        (arm / galaxy.arms) * TAU +
        progress * 4.8 +
        time *
          CONFIG.galaxyRotation *
          galaxy.rotation /
          (0.65 + progress * 1.7);

      const x =
        Math.cos(angle) * radius;

      const y =
        Math.sin(angle) * radius;

      if (step === 0) {
        context.moveTo(x, y);
      } else {
        context.lineTo(x, y);
      }
    }

    context.stroke();
  }

  context.restore();
}


/* ==========================================================
   LIVING STELLAR MATTER

   Differential rotation.
   Quiet brightness variation.
========================================================== */

function drawGalaxyStars(
  context: CanvasRenderingContext2D,
  galaxy: Galaxy,
  time: number,
) {
  const cosine =
    Math.cos(galaxy.tilt);

  const sine =
    Math.sin(galaxy.tilt);

  for (const star of galaxy.stars) {

    const normalizedRadius =
      star.radius /
      galaxy.radius;

    const angularVelocity =
      CONFIG.galaxyRotation *
      galaxy.rotation /
      (0.65 + normalizedRadius * 1.7);

    const angle =
      star.angle +
      time *
        angularVelocity *
        star.drift;

    const x =
      Math.cos(angle) *
      star.radius;

    const y =
      Math.sin(angle) *
      star.radius *
      galaxy.flattening;

    const projectedX =
      x * cosine -
      y * sine;

    const projectedY =
      x * sine +
      y * cosine;

    const breathing =
      0.88 +
      Math.sin(
        time * 0.45 +
        star.phase,
      ) * 0.12;

    const opacity =
      star.opacity *
      galaxy.brightness *
      CONFIG.stellarBrightness *
      breathing;

    const shade =
      Math.round(
        115 +
        (1 - normalizedRadius) * 45,
      );

    context.fillStyle =
      `rgba(${shade},${shade},${shade},${opacity})`;

    context.beginPath();

    context.arc(
      projectedX,
      projectedY,
      star.size,
      0,
      TAU,
    );

    context.fill();
  }
}


/* ==========================================================
   GALACTIC CORE

   A quiet nucleus.
   No geometric cube.
   No metallic outline.
========================================================== */

function drawGalaxyCore(
  context: CanvasRenderingContext2D,
  galaxy: Galaxy,
  time: number,
) {
  const radius =
    galaxy.radius * 0.105;

  const breathing =
    0.92 +
    Math.sin(time * 0.32) * 0.08;

  const gradient =
    context.createRadialGradient(
      0,
      0,
      0,
      0,
      0,
      radius,
    );

  gradient.addColorStop(
    0,
    `rgba(120,120,120,${
      0.38 *
      galaxy.brightness *
      breathing
    })`,
  );

  gradient.addColorStop(
    0.22,
    `rgba(75,75,75,${
      0.24 *
      galaxy.brightness
    })`,
  );

  gradient.addColorStop(
    0.65,
    "rgba(30,30,30,0.08)",
  );

  gradient.addColorStop(
    1,
    "rgba(0,0,0,0)",
  );

  context.fillStyle = gradient;

  context.beginPath();

  context.arc(
    0,
    0,
    radius,
    0,
    TAU,
  );

  context.fill();

  context.fillStyle =
    `rgba(145,145,145,${
      0.42 *
      galaxy.brightness
    })`;

  context.beginPath();

  context.arc(
    0,
    0,
    galaxy.radius > 80
      ? 1.3
      : 0.65,
    0,
    TAU,
  );

  context.fill();
}


/* ==========================================================
   GALAXY RENDERER
========================================================== */

function drawGalaxy(
  context: CanvasRenderingContext2D,
  galaxy: Galaxy,
  index: number,
  time: number,
) {
  const position =
    getGalaxyPosition(
      galaxy,
      index,
      time,
    );

  context.save();

  context.translate(
    position.x,
    position.y,
  );

  drawGalaxyHalo(
    context,
    galaxy,
    time,
  );

  drawSpiralStructure(
    context,
    galaxy,
    time,
  );

  drawGalaxyStars(
    context,
    galaxy,
    time,
  );

  drawGalaxyCore(
    context,
    galaxy,
    time,
  );

  context.restore();
}


/* ==========================================================
   GENESIS / LIVING GALAXY CLUSTER
========================================================== */

export default function GenesisSymbol() {
  const canvasRef =
    useRef<HTMLCanvasElement | null>(
      null,
    );

  useEffect(() => {

    const canvas =
      canvasRef.current;

    if (!canvas) {
      return;
    }

    const context =
      canvas.getContext("2d", {
        alpha: true,
      });

    if (!context) {
      return;
    }

    const galaxies =
      createGalaxies();

    const backgroundStars =
      createBackgroundStars();

    const motionPreference =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      );

    let animationFrame = 0;

    let previousFrame = 0;

    let previousTimestamp = 0;

    let elapsedTime = 0;

    let visible = true;

    let disposed = false;

    let reducedMotion =
      motionPreference.matches;

    let width: number = CONFIG.width;

let height: number = CONFIG.height;

let pixelRatio: number = 1;


    /* ==============================================
       RESPONSIVE CANVAS
    ============================================== */

    function resize() {

      if (!canvas) {
        return;
      }

      const bounds =
        canvas.getBoundingClientRect();

      width =
        bounds.width ||
        CONFIG.width;

      height =
        bounds.height ||
        CONFIG.height;

      pixelRatio =
        Math.min(
          window.devicePixelRatio || 1,
          CONFIG.maximumPixelRatio,
        );

      canvas.width =
        Math.round(
          width * pixelRatio,
        );

      canvas.height =
        Math.round(
          height * pixelRatio,
        );

      render(elapsedTime);
    }


    /* ==============================================
       GALACTIC SCENE
    ============================================== */

    function render(time: number) {

      if (!context) {
        return;
      }

      context.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0,
      );

      context.clearRect(
        0,
        0,
        width,
        height,
      );

      const scale =
        Math.min(
          width / CONFIG.width,
          height / CONFIG.height,
        );

      context.save();

      context.translate(
        width / 2,
        height / 2,
      );

      context.scale(
        scale,
        scale,
      );

      /* Deep space */

      context.save();

      context.translate(
        -CONFIG.width / 2,
        -CONFIG.height / 2,
      );

      drawBackground(
        context,
        backgroundStars,
        time,
      );

      context.restore();


      /* Slowly rotating galaxy cluster */

      context.rotate(
        time *
        CONFIG.clusterRotation,
      );

      const breathing =
        1 +
        Math.sin(time * 0.16) *
        0.012;

      context.scale(
        breathing,
        breathing,
      );

      drawCosmicMatter(
        context,
        time,
      );

      drawCosmicWeb(
        context,
        galaxies,
        time,
      );


      /* Surrounding galaxies */

      for (
        let index = 1;
        index < galaxies.length;
        index++
      ) {

        drawGalaxy(
          context,
          galaxies[index],
          index,
          time,
        );
      }


      /* Central founder galaxy */

      drawGalaxy(
        context,
        galaxies[0],
        0,
        time,
      );

      context.restore();
    }


    /* ==============================================
       ANIMATION CONTROL
    ============================================== */

    function animate(timestamp: number) {

      animationFrame = 0;

      if (
        disposed ||
        !visible ||
        document.hidden ||
        reducedMotion
      ) {
        return;
      }

      if (
        previousTimestamp !== 0
      ) {

        const delta =
          Math.min(
            (timestamp -
              previousTimestamp) /
              1000,
            0.1,
          );

        elapsedTime += delta;
      }

      previousTimestamp =
        timestamp;

      if (
        timestamp -
          previousFrame >=
        CONFIG.frameInterval
      ) {

        previousFrame =
          timestamp;

        render(elapsedTime);
      }

      animationFrame =
        window.requestAnimationFrame(
          animate,
        );
    }


    function stopAnimation() {

      if (animationFrame) {

        window.cancelAnimationFrame(
          animationFrame,
        );

        animationFrame = 0;
      }

      previousTimestamp = 0;

      previousFrame = 0;
    }


    function startAnimation() {

      if (
        disposed ||
        animationFrame ||
        !visible ||
        document.hidden ||
        reducedMotion
      ) {
        return;
      }

      previousTimestamp = 0;

      animationFrame =
        window.requestAnimationFrame(
          animate,
        );
    }


    /* ==============================================
       VISIBILITY CONTROL

       Suspend rendering outside the viewport.
    ============================================== */

    const intersectionObserver =
      typeof IntersectionObserver !==
      "undefined"
        ? new IntersectionObserver(
            (entries) => {

              const entry =
                entries[0];

              if (!entry) {
                return;
              }

              visible =
                entry.isIntersecting;

              if (visible) {

                render(elapsedTime);

                startAnimation();

              } else {

                stopAnimation();
              }
            },
            {
              threshold: 0.01,
            },
          )
        : null;


    /* ==============================================
       RESIZE CONTROL
    ============================================== */

    const resizeObserver =
      typeof ResizeObserver !==
      "undefined"
        ? new ResizeObserver(
            resize,
          )
        : null;


    function handleVisibility() {

      if (document.hidden) {

        stopAnimation();

      } else {

        startAnimation();
      }
    }


    function handleMotionPreference() {

      reducedMotion =
        motionPreference.matches;

      if (reducedMotion) {

        stopAnimation();

        render(elapsedTime);

      } else {

        startAnimation();
      }
    }


    /* ==============================================
       INITIALIZATION
    ============================================== */

    resize();

    intersectionObserver?.observe(
      canvas,
    );

    resizeObserver?.observe(
      canvas,
    );

    window.addEventListener(
      "resize",
      resize,
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibility,
    );

    motionPreference.addEventListener(
      "change",
      handleMotionPreference,
    );

    startAnimation();


    /* ==============================================
       CLEANUP
    ============================================== */

    return () => {

      disposed = true;

      stopAnimation();

      intersectionObserver?.disconnect();

      resizeObserver?.disconnect();

      window.removeEventListener(
        "resize",
        resize,
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibility,
      );

      motionPreference.removeEventListener(
        "change",
        handleMotionPreference,
      );
    };

  }, []);


  /* ==================================================
     PRESENTATION

     Preserve existing global CSS ownership.
  ================================================== */

  return (
    <div
      className="an-genesis-symbol"
      aria-hidden="true"
    >

      <canvas
        ref={canvasRef}
        className="an-genesis-symbol__svg"
        width={CONFIG.width}
        height={CONFIG.height}
        style={{
          display: "block",
          width: "100%",
          height: "auto",
          aspectRatio: "360 / 320",
          background: "transparent",
          pointerEvents: "none",
        }}
      />

    </div>
  );
}