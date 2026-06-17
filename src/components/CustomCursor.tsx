"use client";

import React, { useEffect, useRef, useState } from "react";
import styles from "./CustomCursor.module.css";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(true);
  const [clicked, setClicked] = useState(false);
  const [linkHovered, setLinkHovered] = useState(false);
  const hiddenRef = useRef(true);
  const clickedRef = useRef(false);
  const linkHoveredRef = useRef(false);

  useEffect(() => {
    // Check if device supports hover (not touch device)
    const mediaQuery = window.matchMedia("(hover: none)");
    if (mediaQuery.matches) {
      return;
    }

    const mousePos = { x: 0, y: 0 };
    const ringPos = { x: 0, y: 0 };
    const setHiddenState = (nextHidden: boolean) => {
      if (hiddenRef.current === nextHidden) return;
      hiddenRef.current = nextHidden;
      setHidden(nextHidden);
    };
    const setClickedState = (nextClicked: boolean) => {
      if (clickedRef.current === nextClicked) return;
      clickedRef.current = nextClicked;
      setClicked(nextClicked);
    };
    const setLinkHoveredState = (nextLinkHovered: boolean) => {
      if (linkHoveredRef.current === nextLinkHovered) return;
      linkHoveredRef.current = nextLinkHovered;
      setLinkHovered(nextLinkHovered);
    };

    const onMouseMove = (e: MouseEvent) => {
      mousePos.x = e.clientX;
      mousePos.y = e.clientY;
      setHiddenState(false);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mousePos.x}px, ${mousePos.y}px, 0)`;
      }
    };

    const onMouseDown = () => setClickedState(true);
    const onMouseUp = () => setClickedState(false);
    const onMouseLeave = () => setHiddenState(true);
    const onMouseEnter = () => setHiddenState(false);

    // Event delegation for links and interactive hover states
    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "A" ||
        target.tagName === "BUTTON" ||
        target.closest("a") ||
        target.closest("button") ||
        target.getAttribute("role") === "button" ||
        target.classList.contains("interactive")
      ) {
        setLinkHoveredState(true);
      } else {
        setLinkHoveredState(false);
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    window.addEventListener("mouseover", onMouseOver);

    // Lerp animation for trailing ring
    let rafId: number;
    const lerp = (start: number, end: number, amt: number) => (1 - amt) * start + amt * end;

    const animateRing = () => {
      ringPos.x = lerp(ringPos.x, mousePos.x, 0.15);
      ringPos.y = lerp(ringPos.y, mousePos.y, 0.15);

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      }

      rafId = requestAnimationFrame(animateRing);
    };

    rafId = requestAnimationFrame(animateRing);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      window.removeEventListener("mouseover", onMouseOver);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className={`${styles.cursorDot} ${hidden ? styles.cursorHidden : ""} ${
          clicked ? styles.cursorClicked : ""
        } ${linkHovered ? styles.cursorLinkHovered : ""}`}
      />
      <div
        ref={ringRef}
        className={`${styles.cursorRing} ${hidden ? styles.cursorHidden : ""} ${
          clicked ? styles.cursorClicked : ""
        } ${linkHovered ? styles.cursorLinkHovered : ""}`}
      />
    </>
  );
}
