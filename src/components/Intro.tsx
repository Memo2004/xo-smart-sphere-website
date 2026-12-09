"use client";

import { type ComponentType, useEffect, useState } from "react";
import type { IntroAnimationProps } from "./IntroAnimation";
import { LOGO_SRC } from "./logo-paths";

/** Resolves when the intro logo is decoded (or after 1.5 s, so a slow image never blocks the intro). */
function preloadLogo(): Promise<void> {
  const img = new Image();
  img.src = LOGO_SRC.light;
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, 1500));
  return Promise.race([img.decode().catch(() => undefined), timeout]);
}

/**
 * Inline script for <head>: decides before first paint whether the intro plays.
 * Plays once per session, never with reduced motion. Without JS nothing happens and the page shows as normal.
 * A safety timer reveals the page if the animation never loads.
 */
export const INTRO_HEAD_SCRIPT = `(function(){var d=document.documentElement;try{if(!sessionStorage.getItem('xo-intro-seen')&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.setAttribute('data-intro','play');setTimeout(function(){if(d.getAttribute('data-intro')==='play')d.setAttribute('data-intro','done')},4500)}else{d.setAttribute('data-intro','skip')}}catch(e){d.setAttribute('data-intro','skip')}})();`;

export function endIntro() {
  document.documentElement.setAttribute("data-intro", "done");
}

/** Loads the animation code only when the intro actually plays (first visit of the session). */
export function Intro(props: IntroAnimationProps) {
  const [Animation, setAnimation] = useState<ComponentType<IntroAnimationProps> | null>(null);

  useEffect(() => {
    if (document.documentElement.getAttribute("data-intro") !== "play") return;
    try {
      sessionStorage.setItem("xo-intro-seen", "1");
    } catch {
      // ignore
    }
    let cancelled = false;
    Promise.all([import("./IntroAnimation"), preloadLogo()])
      .then(([mod]) => {
        if (!cancelled) setAnimation(() => mod.IntroAnimation);
      })
      .catch(endIntro);
    return () => {
      cancelled = true;
    };
  }, []);

  return Animation ? <Animation {...props} /> : null;
}
