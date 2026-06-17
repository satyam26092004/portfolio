"use client";

import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

function useReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = useState(() => {
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    return false;
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return prefersReduced;
}

type ReactBitsFadeContentProps<T extends React.ElementType = "div"> = {
  as?: T;
  children: React.ReactNode;
  play?: boolean;
  once?: boolean;
  blur?: boolean;
  delay?: number;
  duration?: number;
  ease?: string;
  initialOpacity?: number;
  y?: number;
  mouseX?: number;
  mouseY?: number;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "children">;

export function ReactBitsFadeContent<T extends React.ElementType = "div">({
  as,
  children,
  play = true,
  once = true,
  blur = false,
  delay = 0,
  duration = 0.8,
  ease = "power3.out",
  initialOpacity = 0,
  y = 22,
  style,
  mouseX,
  mouseY,
  ...props
}: ReactBitsFadeContentProps<T>) {
  const Component = (as || "div") as React.ElementType;
  const ref = useRef<HTMLElement | null>(null);
  const hasPlayedRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion) {
      gsap.set(el, { autoAlpha: 1, clearProps: "transform,filter" });
      hasPlayedRef.current = true;
      return;
    }

    if (!play) {
      if (once && hasPlayedRef.current) return;

      gsap.set(el, {
        autoAlpha: initialOpacity,
        y,
        filter: blur ? "blur(10px)" : "blur(0px)",
      });
      return;
    }

    if (once && hasPlayedRef.current) {
      gsap.set(el, {
        autoAlpha: 1,
        y: 0,
        filter: "blur(0px)",
        clearProps: "filter",
      });
      return;
    }

    const tween = gsap.fromTo(
      el,
      {
        autoAlpha: initialOpacity,
        y,
        filter: blur ? "blur(10px)" : "blur(0px)",
      },
      {
        autoAlpha: 1,
        y: 0,
        filter: "blur(0px)",
        delay,
        duration,
        ease,
        clearProps: "filter",
        onComplete: () => {
          hasPlayedRef.current = true;
        },
      }
    );

    return () => {
      tween.kill();
    };
  }, [blur, delay, duration, ease, initialOpacity, once, play, prefersReducedMotion, y]);

  // Synchronized global 3D mouse tracking tilt driven by CameraRig coordinate flow
  useEffect(() => {
    if (prefersReducedMotion) return;
    const el = ref.current;
    if (!el) return;

    if (mouseX !== undefined && mouseY !== undefined) {
      // Direct Euclidean mapping in sync with R3F CameraRig (4.5 degrees max rotation)
      const angleY = mouseX * 4.5;
      const angleX = -mouseY * 4.5;

      gsap.to(el, {
        rotateX: angleX,
        rotateY: angleY,
        transformPerspective: 1000,
        ease: "power2.out",
        duration: 0.5,
        overwrite: "auto",
      });
    }
  }, [mouseX, mouseY, prefersReducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || (mouseX !== undefined && mouseY !== undefined)) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xc = rect.width / 2;
    const yc = rect.height / 2;
    // Local fallback 3D tilt factor of 3.8 degrees max
    const angleX = -((y - yc) / yc) * 3.8;
    const angleY = ((x - xc) / xc) * 3.8;

    gsap.to(el, {
      rotateX: angleX,
      rotateY: angleY,
      transformPerspective: 1000,
      ease: "power2.out",
      duration: 0.4,
      overwrite: "auto",
    });
  };

  const handleMouseLeave = () => {
    if (prefersReducedMotion || (mouseX !== undefined && mouseY !== undefined)) return;
    const el = ref.current;
    if (!el) return;
    gsap.to(el, {
      rotateX: 0,
      rotateY: 0,
      transformPerspective: 1000,
      ease: "power3.out",
      duration: 0.7,
      overwrite: "auto",
    });
  };

  const mergedOnMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    handleMouseMove(e);
    if (props.onMouseMove) {
      (props.onMouseMove as React.MouseEventHandler<HTMLElement>)(e);
    }
  };

  const mergedOnMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    handleMouseLeave();
    if (props.onMouseLeave) {
      (props.onMouseLeave as React.MouseEventHandler<HTMLElement>)(e);
    }
  };

  return React.createElement(
    Component,
    {
      ref,
      style: { 
        willChange: "opacity, transform, filter", 
        transformStyle: "preserve-3d",
        position: "relative",
        ...style 
      },
      onMouseMove: mergedOnMouseMove,
      onMouseLeave: mergedOnMouseLeave,
      ...props,
    },
    React.createElement("div", { className: "cyberPanelGridSweep", "aria-hidden": "true" }),
    React.createElement("div", { className: "cyberPanelScanSweep", "aria-hidden": "true" }),

    children
  );
}
