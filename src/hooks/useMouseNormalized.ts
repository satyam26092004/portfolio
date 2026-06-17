"use client";

import { useEffect, useState, useRef } from "react";

/**
 * High-performance mouse tracking hook.
 * Returns { x, y } state that re-renders React, but heavily throttled
 * to ~15fps and only when there's meaningful mouse movement.
 */
export function useMouseNormalized(damping = 0.08) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const mouseRef = useRef({ rawX: 0, rawY: 0, currentX: 0, currentY: 0 });
  const emittedRef = useRef({ x: 0, y: 0 });
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.rawX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.rawY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    let frameCount = 0;
    const updatePhysics = () => {
      const state = mouseRef.current;

      state.currentX += (state.rawX - state.currentX) * damping;
      state.currentY += (state.rawY - state.currentY) * damping;

      if (Math.abs(state.currentX - state.rawX) < 0.0001) state.currentX = state.rawX;
      if (Math.abs(state.currentY - state.rawY) < 0.0001) state.currentY = state.rawY;

      // Throttle React state updates to every 4th frame (~15fps)
      // and only when there's meaningful change (> 0.005 units)
      frameCount++;
      if (frameCount % 4 === 0) {
        const emitted = emittedRef.current;
        if (
          Math.abs(state.currentX - emitted.x) > 0.005 ||
          Math.abs(state.currentY - emitted.y) > 0.005
        ) {
          emitted.x = state.currentX;
          emitted.y = state.currentY;
          setMouse({ x: state.currentX, y: state.currentY });
        }
      }

      requestRef.current = requestAnimationFrame(updatePhysics);
    };

    requestRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [damping]);

  return mouse;
}
