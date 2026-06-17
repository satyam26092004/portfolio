"use client";

const SECTION_BOUNDS: Record<string, { start: number; end: number }> = {
  HERO:    { start: 0.0,  end: 0.30 },
  WORK:    { start: 0.30, end: 0.55 },
  ABOUT:   { start: 0.55, end: 0.78 },
  CONTACT: { start: 0.78, end: 1.0  }
};

let previousScrollY = 0;
let lastTime = 0;
let velocity = 0;
let velocityNormalized = 0;
let rawFraction = 0;
let easedFraction = 0;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const scrollTracker = {
  raw: 0,
  eased: 0,
  speed: 0,

  init: () => {
    if (typeof window === "undefined") return;
    previousScrollY = window.scrollY;
    lastTime = performance.now();
  },

  update: () => {
    if (typeof window === "undefined") return;
    
    const now = performance.now();
    const deltaTime = Math.max(1, now - lastTime); // avoid divide by zero
    lastTime = now;

    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    
    // Fraction tracking
    rawFraction = maxScroll > 0 ? scrollY / maxScroll : 0;
    scrollTracker.raw = rawFraction;
    
    // Simple LERP for basic smoothed exposure
    scrollTracker.eased += (rawFraction - scrollTracker.eased) * 0.14;
    const deltaFraction = rawFraction - scrollTracker.eased;
    scrollTracker.speed = Math.abs(deltaFraction);
    
    if (Math.abs(scrollTracker.eased - rawFraction) < 0.0001) {
      scrollTracker.eased = rawFraction;
      scrollTracker.speed = 0;
    }

    // Mathematical eased fraction using cubic curve
    easedFraction = easeInOutCubic(rawFraction);

    // 1.1 — Velocity Calculation
    const RAW_DELTA = scrollY - previousScrollY;
    previousScrollY = scrollY;

    const VELOCITY_RAW = RAW_DELTA / deltaTime; // px/ms
    const VELOCITY_LERP_FACTOR = 0.08;
    velocity = velocity + (VELOCITY_RAW - velocity) * VELOCITY_LERP_FACTOR;
    velocityNormalized = Math.max(-4.0, Math.min(4.0, velocity * 0.001));
  },

  getVelocity: (): number => {
    return velocityNormalized;
  },

  getRawFraction: (): number => {
    return rawFraction;
  },

  getEasedFraction: (): number => {
    return easedFraction;
  },

  getSectionProgress: (section: string): number => {
    const key = section.toUpperCase();
    const bounds = SECTION_BOUNDS[key];
    if (!bounds) return 0;
    
    const progress = (easedFraction - bounds.start) / (bounds.end - bounds.start);
    return Math.max(0, Math.min(1, progress));
  }
};
