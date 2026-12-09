"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { site } from "@/config/site";
import { endIntro } from "./Intro";
import { LOGO_BOX, LOGO_MASK_STROKE, LOGO_PATHS, LOGO_SRC, LOGO_VIEWBOX } from "./logo-paths";

export type IntroAnimationProps = {
  skipLabel: string;
  /** Arabic tagline under the full name (Arabic locale only). */
  tagline?: string;
};

const TOTAL_MS = 1800; // reveal starts at 1.8 s, fade lasts 0.7 s → ~2.5 s total
const FADE_S = 0.7;

export function IntroAnimation({ skipLabel, tagline }: IntroAnimationProps) {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const leavingRef = useRef(false);

  const leave = useCallback(() => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    endIntro(); // hide the cover so the page shows through the fading overlay
    setLeaving(true);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(leave, TOTAL_MS);
    const onAny = () => leave();
    window.addEventListener("keydown", onAny);
    window.addEventListener("pointerdown", onAny);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onAny);
      window.removeEventListener("pointerdown", onAny);
    };
  }, [leave]);

  if (gone) return null;

  const draw = (delay: number, duration: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: {
      pathLength: { delay, duration, ease: [0.65, 0, 0.35, 1] as const },
      opacity: { delay, duration: 0.01 },
    },
  });

  return (
    <motion.div
      className="fixed inset-0 z-[110] flex flex-col items-center justify-center overflow-y-auto bg-bg-alt px-6 py-10 text-center"
      style={{ minHeight: "100dvh" }}
      initial={{ opacity: 1 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: FADE_S, ease: "easeOut" }}
      onAnimationComplete={() => {
        if (!leavingRef.current) return;
        setGone(true);
        document.getElementById("main")?.focus({ preventScroll: true });
      }}
      aria-hidden={leaving}
    >
      <div className="flex w-[min(78vw,440px)] items-center justify-center md:w-[min(52vw,440px)]">
        {/* The real logo image, revealed by wide strokes along the ribbons: X first, then O. */}
        <svg viewBox={LOGO_VIEWBOX} className="relative h-auto w-[60%]" role="img" aria-label={site.name}>
          <mask id="xo-intro-mask" maskUnits="userSpaceOnUse" {...LOGO_BOX}>
            <g fill="none" stroke="#fff" strokeWidth={LOGO_MASK_STROKE} strokeLinecap="round" strokeLinejoin="round">
              <motion.path d={LOGO_PATHS.x2} {...draw(0, 0.45)} />
              <motion.path d={LOGO_PATHS.x1} {...draw(0.3, 0.35)} />
              <motion.path d={LOGO_PATHS.o} {...draw(0.55, 0.65)} />
            </g>
          </mask>
          <image href={LOGO_SRC.light} {...LOGO_BOX} mask="url(#xo-intro-mask)" />
        </svg>
      </div>

      <motion.p
        lang="en"
        dir="ltr"
        className="mt-8 max-w-[26ch] font-heading text-xl font-bold leading-tight tracking-[0.04em] text-text sm:max-w-none md:text-2xl"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0, duration: 0.6, ease: "easeOut" }}
      >
        {site.fullName}
      </motion.p>
      {tagline ? (
        <motion.p
          className="mt-3 text-lg text-muted"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.15, duration: 0.6, ease: "easeOut" }}
        >
          {tagline}
        </motion.p>
      ) : null}

      {/* Progress bar: fills until the page is revealed. */}
      <div aria-hidden="true" className="mt-7 h-1 w-[min(60vw,290px)] overflow-hidden rounded-full bg-border">
        <motion.div
          className="h-full origin-left rounded-full bg-[linear-gradient(90deg,#0B6CFF,#19C3F5)] rtl:origin-right"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.2, duration: TOTAL_MS / 1000 - 0.2, ease: "easeInOut" }}
        />
      </div>

      <button
        type="button"
        onClick={leave}
        className="btn btn-secondary btn-sm absolute bottom-[calc(24px+env(safe-area-inset-bottom))] end-6"
      >
        {skipLabel}
      </button>
    </motion.div>
  );
}
