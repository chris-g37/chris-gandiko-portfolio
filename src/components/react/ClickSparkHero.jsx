// Source: chrisg-toolkit/ui-elements/rb-click-spark/ClickSpark.jsx
// (react-bits, MIT + Commons Clause, private/personal use — see toolkit
// README). Unmodified logic from the toolkit copy; only the Tailwind
// utility classNames were ported to plain inline styles (this project
// doesn't use Tailwind), default props recolored to the site's terracotta
// accent, and a prefers-reduced-motion bypass added (upstream has none) —
// under reduced motion this renders as a plain pass-through wrapper with no
// canvas, no rAF loop, no click handler.
//
// IMPORTANT: {children} must render at the exact same position in every
// possible output of this component. It wraps plain Astro-rendered content
// (the hero's headline/subline/buttons, including main.js's proximity-type
// and word-rotate targets) passed in through Astro's slot mechanism — that
// content is not real React state, so if {children}'s index among its
// siblings ever shifts (e.g. a conditionally-rendered <canvas> appearing
// *before* it in JSX), React's keyless reconciliation unmounts and remounts
// the whole subtree once the condition flips. That orphans any DOM
// references/intervals main.js already attached to the original nodes —
// exactly what broke the word-rotate cycling after this component shipped.
// Keep the canvas conditional *after* {children} in JSX so toggling it can
// never move {children}'s position.
import { useRef, useEffect, useCallback, useState } from "react";

const ClickSparkHero = ({
  sparkColor = "#C0683C",
  sparkSize = 9,
  sparkRadius = 20,
  sparkCount = 7,
  duration = 450,
  easing = "ease-out",
  extraScale = 1.0,
  children,
}) => {
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);
  const startTimeRef = useRef(null);
  // Starts false (matches what SSR renders, since the server can't know the
  // media query) rather than null/three-way — see the note above on why the
  // number of distinct render shapes matters here.
  const [allowMotion, setAllowMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setAllowMotion(!mq.matches);
    const onChange = (e) => setAllowMotion(!e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!allowMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    let resizeTimeout;

    const resizeCanvas = () => {
      const { width, height } = parent.getBoundingClientRect();
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(resizeCanvas, 100);
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(parent);

    resizeCanvas();

    return () => {
      ro.disconnect();
      clearTimeout(resizeTimeout);
    };
  }, [allowMotion]);

  const easeFunc = useCallback(
    (t) => {
      switch (easing) {
        case "linear":
          return t;
        case "ease-in":
          return t * t;
        case "ease-in-out":
          return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        default:
          return t * (2 - t);
      }
    },
    [easing]
  );

  useEffect(() => {
    if (!allowMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationId;

    const draw = (timestamp) => {
      if (!startTimeRef.current) {
        startTimeRef.current = timestamp;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = timestamp - spark.startTime;
        if (elapsed >= duration) {
          return false;
        }

        const progress = elapsed / duration;
        const eased = easeFunc(progress);

        const distance = eased * sparkRadius * extraScale;
        const lineLength = sparkSize * (1 - eased);

        const x1 = spark.x + distance * Math.cos(spark.angle);
        const y1 = spark.y + distance * Math.sin(spark.angle);
        const x2 = spark.x + (distance + lineLength) * Math.cos(spark.angle);
        const y2 = spark.y + (distance + lineLength) * Math.sin(spark.angle);

        ctx.strokeStyle = sparkColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        return true;
      });

      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [allowMotion, sparkColor, sparkSize, sparkRadius, sparkCount, duration, easeFunc, extraScale]);

  const handleClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return; // no-ops harmlessly when motion is off — canvas never mounted
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const now = performance.now();
    const newSparks = Array.from({ length: sparkCount }, (_, i) => ({
      x,
      y,
      angle: (2 * Math.PI * i) / sparkCount,
      startTime: now,
    }));

    sparksRef.current.push(...newSparks);
  };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }} onClick={handleClick}>
      {children}
      {allowMotion && (
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "block",
            userSelect: "none",
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );
};

export default ClickSparkHero;
