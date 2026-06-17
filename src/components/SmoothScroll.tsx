"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lenis = new Lenis({
      duration: prefersReducedMotion.matches ? 0.2 : 1.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: !prefersReducedMotion.matches,
      wheelMultiplier: 1.1,
      touchMultiplier: 2,
      syncTouch: true,
      infinite: false,
    });

    // Expose lenis instance globally for GSAP navigation coordination
    (window as unknown as { lenis?: Lenis }).lenis = lenis;

    // Link Lenis to ScrollTrigger so animations remain synced in real-time
    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.lagSmoothing(0);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      const win = window as unknown as { lenis?: Lenis };
      if (win.lenis === lenis) {
        win.lenis = undefined;
      }
    };
  }, []);

  return null;
}

