"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import styles from "./LoaderScreen.module.css";

/* ─── SVG path data for the handwritten "SR" logo ─── */
const SR_PATH = "M 7.5,41.7 Q 4,41.7 2,40.52 0,39.35 0,37.2 0,35 1.3,33.13 2.6,31.25 4.67,29.88 6.75,28.5 9.03,27.73 q 2.27,-0.78 4.22,-0.78 1,0 1,0.3 0,0.45 -1.05,0.45 -1.85,0 -4.02,0.9 Q 7,29.5 5.3,31.1 3.95,32.3 3.28,33.52 2.6,34.75 2.6,35.8 q 0,1.55 1.45,2.58 1.45,1.02 4.35,1.02 1.7,0 3.45,-0.27 1.75,-0.28 3.18,-0.63 1.42,-0.35 2.17,-0.55 1.85,-0.6 3.73,-1.45 1.87,-0.85 3.37,-1.92 1.5,-1.08 2.2,-2.18 0.4,-0.6 0.58,-1.15 0.17,-0.55 0.17,-1.05 0,-1.4 -1.25,-2.38 -1.25,-0.97 -3.2,-1.77 -1.95,-0.8 -4.15,-1.53 Q 16.45,23.8 14.5,23 12.55,22.2 11.3,21.18 10.05,20.15 10.05,18.7 q 0,-1.65 1.23,-2.98 1.22,-1.32 3.15,-2.34 1.92,-1.03 4.12,-1.71 2.2,-0.67 4.2,-1.02 2,-0.35 3.3,-0.35 5.5,0 5.5,2.75 0,1.1 -0.9,2.55 -0.4,0.75 -1.15,1.42 -0.75,0.68 -1.15,0.68 -0.3,0 -0.3,-0.35 0,-0.15 0.55,-0.63 0.55,-0.47 1.1,-1.17 0.55,-0.7 0.55,-1.4 0,-1.05 -1.17,-1.6 Q 27.9,12 26,12 q -0.9,0 -2.6,0.27 -1.7,0.28 -3.7,0.88 -2,0.6 -3.85,1.6 -3.45,1.9 -3.45,3.25 0,1 1.95,1.9 1.45,0.65 3.35,1.35 1.9,0.7 3.85,1.5 1.95,0.8 3.63,1.8 1.67,1 2.7,2.22 1.02,1.23 1.02,2.78 0,2.1 -2.3,4.3 -1.8,1.7 -4.17,3.15 -2.38,1.45 -5,2.5 -2.63,1.05 -5.18,1.63 Q 9.7,41.7 7.5,41.7 Z m 57.25,7.4 q -0.5,0 -1,-0.05 Q 63.25,49 62.7,48.9 59.3,48.25 56.55,46.65 53.8,45.05 51.63,42.92 49.45,40.8 47.68,38.45 45.9,36.1 44.45,33.92 43,31.75 41.75,30.1 q -0.1,-0.25 -0.22,-0.15 -0.13,0.1 -0.13,0.1 -1.1,2.1 -2.02,3.93 -0.93,1.82 -1.38,2.92 -0.4,1.1 -0.4,1.55 0,0.7 0.55,0.7 0.7,0 1.5,-0.95 0.55,-0.65 1.03,-1.22 0.47,-0.58 0.82,-0.48 0.05,0.05 0.05,0.15 0,0.25 -0.35,0.68 -0.35,0.42 -0.4,0.47 -0.35,0.5 -0.92,1.35 -0.58,0.85 -1.2,1.52 -0.63,0.68 -1.33,0.68 -0.1,0 -0.57,-0.1 -0.48,-0.1 -0.9,-0.25 -0.43,-0.15 -0.48,-0.35 -0.1,-0.95 0.48,-2.67 0.57,-1.73 1.57,-3.83 1,-2.1 2.05,-4.1 -0.8,-0.2 -1.15,-0.35 -0.5,-0.35 -0.5,-0.95 0,-0.5 0.4,-0.9 0.4,-0.4 1.2,-0.4 0.25,0 0.6,0.1 0.35,0.1 0.55,0.35 0.85,-1.5 1.53,-2.75 0.67,-1.25 0.97,-1.95 0.3,-0.55 0.4,-0.93 0.1,-0.37 0.1,-0.57 0,-0.3 -0.1,-0.5 0.1,-0.6 0.73,-1.6 0.62,-1 1.57,-2 0.95,-1 2.05,-1.68 1.1,-0.67 2.05,-0.67 0.3,0 0.93,0.17 0.62,0.18 1.2,0.53 0.57,0.35 0.72,1 0.05,0.15 0.05,0.3 0,0.15 -0.1,0.15 -0.1,0 -0.27,-0.08 -0.18,-0.07 -0.28,-0.07 -1.4,0 -3.12,1.67 -1.73,1.68 -3.5,4.28 -1.78,2.6 -3.33,5.4 0.25,0.05 0.58,0.13 0.32,0.07 0.77,0.07 0.2,0 0.38,0 0.17,0 0.37,-0.05 3.2,-0.35 6.53,-1.25 3.32,-0.9 6.22,-2.35 2.9,-1.45 4.8,-3.4 1.75,-1.85 1.75,-3.8 0,-1.45 -1.1,-2.7 -1.1,-1.25 -3.45,-1.9 -1.4,-0.4 -3.17,-0.6 -1.78,-0.2 -3.83,-0.2 -3.2,0 -6.57,0.55 -3.38,0.55 -6.33,1.67 -2.95,1.13 -4.95,2.83 -2,1.7 -2.4,4.05 -0.15,1.2 0.45,1.9 0.6,0.7 1.48,1.08 0.87,0.37 1.37,0.67 0.35,0.3 0.35,0.5 0,0.35 -0.65,0.25 -0.7,-0.15 -1.72,-0.7 -1.03,-0.55 -1.8,-1.53 -0.78,-0.97 -0.78,-2.27 0,-0.2 0.03,-0.4 0.02,-0.2 0.07,-0.4 0,-0.05 -0.02,-0.33 -0.03,-0.27 -0.03,-0.47 0.3,-1.55 1.53,-2.93 1.22,-1.37 2.8,-2.45 1.57,-1.07 2.92,-1.72 2.35,-1.15 5.65,-1.83 3.3,-0.67 6.9,-0.67 2.2,0 4.38,0.3 2.17,0.3 4.22,0.95 2.85,0.95 4.43,2.92 1.57,1.98 1.42,4.13 -0.15,2.05 -1.42,3.7 -1.28,1.65 -3.25,2.88 -1.98,1.22 -4.35,2.09 -2.38,0.88 -4.78,1.43 -1.95,0.4 -4.1,0.65 -2.15,0.25 -4.05,0.35 2.15,2.65 4.28,5.33 2.12,2.67 4.55,5.02 2.42,2.35 5.32,4.03 2.9,1.67 6.55,2.37 0.75,0.15 1.55,0.15 1.3,0 2.58,-0.4 1.27,-0.4 2.12,-1.25 0.85,-0.85 0.85,-2.25 0,-0.25 -0.02,-0.5 -0.03,-0.25 -0.08,-0.5 0,-0.1 -0.02,-0.15 -0.03,-0.05 -0.03,-0.1 0,-0.45 0.35,-0.45 0.5,0 0.65,0.75 0.15,0.75 0.15,1.4 0,0.75 -0.12,1.4 -0.13,0.65 -0.33,1.2 -0.45,1.4 -2.27,2.35 -1.83,0.95 -4.18,0.95 z";

const STATUS_MSGS = [
  "Initializing...",
  "Loading neural matrix...",
  "Calibrating systems...",
  "Synchronizing sectors...",
  "System online",
];

/* ── Timeline constants (ms) ── */
const DRAW_DURATION = 1400;   // How long the pen draws the SR logo
const FILL_START    = 1100;   // When the solid fill begins fading in
const HOLD_AFTER    = 350;    // Pause after complete before fade-out
const EXIT_DURATION = 400;    // Fade-out transition length

interface LoaderScreenProps {
  onComplete: () => void;
}

export function LoaderScreen({ onComplete }: LoaderScreenProps) {
  const [phase, setPhase] = useState<"active" | "exiting" | "done">("active");

  const overlayRef        = useRef<HTMLDivElement>(null);
  const starCanvasRef     = useRef<HTMLCanvasElement>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement>(null);
  const mainPathRef       = useRef<SVGPathElement>(null);
  const fillPathRef       = useRef<SVGPathElement>(null);
  const penTipRef         = useRef<SVGCircleElement>(null);
  const tipSvgRef         = useRef<SVGSVGElement>(null);
  const barFillRef        = useRef<HTMLDivElement>(null);
  const statusRef         = useRef<HTMLDivElement>(null);
  const animIdRef         = useRef<number>(0);
  const doneRef           = useRef(false);

  /* ── Draw decorative background stars once ── */
  const drawStars = useCallback(() => {
    const c = starCanvasRef.current;
    if (!c) return;
    const parent = c.parentElement;
    if (!parent) return;
    c.width = parent.offsetWidth;
    c.height = parent.offsetHeight;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    for (let i = 0; i < 100; i++) {
      const px = Math.random() * c.width;
      const py = Math.random() * c.height;
      const r = Math.random() * 1.1;
      const a = 0.1 + Math.random() * 0.5;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200,220,255,${a})`;
      ctx.fill();
    }
  }, []);

  /* ── Burst particles on complete ── */
  const spawnParticles = useCallback(() => {
    const c = particleCanvasRef.current;
    if (!c) return;
    const parent = c.parentElement;
    if (!parent) return;
    c.width = parent.offsetWidth;
    c.height = parent.offsetHeight;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const cx = c.width / 2;
    const cy = c.height / 2 - 20;
    type P = { x: number; y: number; vx: number; vy: number; sz: number; life: number; decay: number };
    let parts: P[] = [];

    for (let i = 0; i < 48; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.5 + Math.random() * 2.2;
      parts.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: cy + (Math.random() - 0.5) * 45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.9,
        sz: 1.0 + Math.random() * 2.5,
        life: 1,
        decay: 0.007 + Math.random() * 0.012,
      });
    }

    function draw() {
      if (!c || !ctx) return;
      ctx.clearRect(0, 0, c.width, c.height);
      parts = parts.filter((p) => p.life > 0);
      parts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.015;
        p.life -= p.decay;
        ctx.beginPath();
        const radius = Math.max(0, p.sz * p.life);
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 240, 255,${Math.max(0, p.life * 0.8).toFixed(2)})`;
        ctx.shadowBlur = 8;
        ctx.shadowColor = "#00f0ff";
        ctx.fill();
        ctx.shadowBlur = 0;
      });
      if (parts.length > 0) requestAnimationFrame(draw);
    }
    draw();
  }, []);

  /* ═══════════════════════════════════════════════════════
     MAIN ANIMATION LOOP — pure rAF, zero React re-renders
     ═══════════════════════════════════════════════════════ */
  useEffect(() => {
    drawStars();

    const mainPath = mainPathRef.current;
    const fillPath = fillPathRef.current;
    const penTip   = penTipRef.current;
    const tipSvg   = tipSvgRef.current;
    const barFill  = barFillRef.current;
    const statusEl = statusRef.current;

    if (!mainPath || !penTip || !tipSvg) return;

    // Measure path length once and set initial dash state
    const totalLen = mainPath.getTotalLength();
    mainPath.style.strokeDasharray  = String(totalLen);
    mainPath.style.strokeDashoffset = String(totalLen);

    // Cubic ease-in-out for buttery drawing
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const t0 = performance.now();
    let lastMsgIdx = -1;

    function tick(now: number) {
      const elapsed = now - t0;
      const rawT = Math.min(elapsed / DRAW_DURATION, 1);
      const easedT = easeInOutCubic(rawT);

      // ── 1. Stroke draw ──
      const offset = totalLen * (1 - easedT);
      mainPath!.style.strokeDashoffset = String(offset);

      // ── 2. Pen tip follows the drawn edge ──
      const pt = mainPath!.getPointAtLength(easedT * totalLen);
      penTip!.setAttribute("cx", String(pt.x));
      penTip!.setAttribute("cy", String(pt.y));

      // Show tip only while actively drawing
      tipSvg!.style.opacity = (rawT > 0.01 && rawT < 0.99) ? "1" : "0";

      // ── 3. Solid fill fades in near the end ──
      if (fillPath) {
        const fillT = Math.max(0, (elapsed - FILL_START) / (DRAW_DURATION - FILL_START));
        fillPath.style.opacity = String(Math.min(fillT, 1));
      }

      // ── 4. Progress bar ──
      if (barFill) {
        barFill.style.width = `${(easedT * 100).toFixed(1)}%`;
      }

      // ── 5. Status text (direct DOM write, no setState) ──
      if (statusEl) {
        const msgIdx = Math.min(
          Math.floor(easedT * STATUS_MSGS.length),
          STATUS_MSGS.length - 1
        );
        if (msgIdx !== lastMsgIdx) {
          lastMsgIdx = msgIdx;
          statusEl.textContent = STATUS_MSGS[msgIdx];
        }
      }

      // ── 6. Fade stroke out once fill is in ──
      if (rawT >= 1) {
        mainPath!.style.strokeOpacity = "0";
      }

      // ── Continue or finish ──
      if (rawT < 1) {
        animIdRef.current = requestAnimationFrame(tick);
      } else if (!doneRef.current) {
        // Drawing complete — spawn particles, then schedule exit
        doneRef.current = true;
        spawnParticles();

        setTimeout(() => {
          setPhase("exiting");
          setTimeout(() => {
            setPhase("done");
            onComplete();
          }, EXIT_DURATION);
        }, HOLD_AFTER);
      }
    }

    // Kick off on next frame
    animIdRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animIdRef.current);
    };
  }, [drawStars, spawnParticles, onComplete]);

  if (phase === "done") return null;

  return (
    <div
      ref={overlayRef}
      className={`${styles.loader}${phase === "exiting" ? ` ${styles.exiting}` : ""}`}
      aria-live="polite"
      aria-label="Loading portfolio"
    >
      {/* Canvases */}
      <canvas ref={starCanvasRef} className={styles.starCanvas} />
      <canvas ref={particleCanvasRef} className={styles.particleCanvas} />

      {/* Nebula blurs */}
      <div className={`${styles.neb} ${styles.n1}`} />
      <div className={`${styles.neb} ${styles.n2}`} />
      <div className={`${styles.neb} ${styles.n3}`} />
      <div className={styles.scan} />

      {/* Grid lines */}
      <div className={styles.hlineWrap}>
        <div className={`${styles.hline} ${styles.hl1}`} />
        <div className={`${styles.hline} ${styles.hl2}`} />
        <div className={`${styles.hline} ${styles.hl3}`} />
        <div className={`${styles.hline} ${styles.hl4}`} />
        <div className={`${styles.hline} ${styles.hl5}`} />
      </div>
      <div className={styles.vlineWrap}>
        <div className={`${styles.vline} ${styles.vl1}`} />
        <div className={`${styles.vline} ${styles.vl2}`} />
        <div className={`${styles.vline} ${styles.vl3}`} />
        <div className={`${styles.vline} ${styles.vl4}`} />
        <div className={`${styles.vline} ${styles.vl5}`} />
      </div>

      {/* Corner brackets */}
      <div className={`${styles.bracket} ${styles.brTl}`} />
      <div className={`${styles.bracket} ${styles.brTr}`} />
      <div className={`${styles.bracket} ${styles.brBl}`} />
      <div className={`${styles.bracket} ${styles.brBr}`} />

      {/* HUD Labels */}
     
      <div className={styles.hudBl}>Core v8.1</div>
      <div className={styles.hudBr}>Portfolio System</div>

      {/* Logo Wrapper */}
      <div className={styles.logoWrap}>
        <div className={`${styles.aring} ${styles.ar1}`} />
        <div className={`${styles.aring} ${styles.ar2}`} />

        <svg className={styles.logoSvg} viewBox="0 10.3 71.65 38.8" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="shimG" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="white" stopOpacity={0} />
              <stop offset="50%" stopColor="white" stopOpacity={0.6} />
              <stop offset="100%" stopColor="white" stopOpacity={0} />
            </linearGradient>
            <clipPath id="srClip">
              <path transform="matrix(0.9203959,0,0,0.91876262,0,0.83674477)" d={SR_PATH} />
            </clipPath>
            <filter id="tipGlow" x="-200%" y="-200%" width="500%" height="500%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g transform="matrix(0.9203959,0,0,0.91876262,0,0.83674477)">
            <path ref={fillPathRef} className={styles.fillPath} fill="#00f0ff" d={SR_PATH} />
            <path ref={mainPathRef} className={styles.mainPath} d={SR_PATH} />
          </g>
        </svg>

        {/* Pen tip overlay SVG */}
        <svg ref={tipSvgRef} className={styles.tipSvg} viewBox="0 10.3 71.65 38.8">
          <defs>
            <filter id="tipGlow2" x="-300%" y="-300%" width="700%" height="700%">
              <feGaussianBlur stdDeviation="1" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <g transform="matrix(0.9203959,0,0,0.91876262,0,0.83674477)">
            <circle ref={penTipRef} cx="7.5" cy="41.7" r="0.8" fill="#00f0ff" filter="url(#tipGlow2)" />
          </g>
        </svg>

        <div className={styles.brandBlock}>
          <div className={styles.brandRule} />
          <div className={styles.brandName}>Satyam Rathore</div>
          <div className={styles.brandSub}>{"/ Creative Engineer"}</div>
          <div className={styles.brandRule} />
        </div>

        <div className={styles.barWrap}>
          <div className={styles.barTrack}>
            <div ref={barFillRef} className={styles.barFill} />
            <div className={styles.barDot} />
          </div>
          <div ref={statusRef} className={styles.statusTxt}>{STATUS_MSGS[0]}</div>
        </div>
      </div>
    </div>
  );
}
