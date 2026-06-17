"use client";

import React, { useMemo } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";

type SplitTextProps = {
  text: string;
  className?: string;
  delay?: number; // ms delay between characters
  duration?: number;
  splitType?: "chars" | "words";
  highlight?: string;
  highlightClassName?: string;
  startDelay?: number;
};

export function SplitText({
  text,
  className,
  delay = 25,
  duration = 0.6,
  splitType = "chars",
  highlight,
  highlightClassName,
  startDelay = 0.1,
}: SplitTextProps) {
  const prefersReducedMotion = useReducedMotion();

  // Splitting helper
  const words = useMemo(() => text.split(/(\s+)/), [text]);

  // If user prefers reduced motion, just render plain text
  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: delay / 1000,
        delayChildren: startDelay,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 15,
      rotateX: 45,
      filter: "blur(4px)",
    },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      filter: "blur(0px)",
      transition: {
        duration: duration,
        ease: [0.16, 1, 0.3, 1], // easeOutExpo
      },
    },
  };

  // Render chars
  const renderChars = (word: string) => {
    return Array.from(word).map((char, index) => (
      <motion.span
        key={index}
        variants={itemVariants}
        style={{ display: "inline-block", originY: 0.8 }}
      >
        {char}
      </motion.span>
    ));
  };

  // Render words
  return (
    <motion.span
      className={className}
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-10%" }}
      style={{ display: "inline-block", perspective: "1000px" }}
    >
      {words.map((part, wordIdx) => {
        // Keep spaces as plain spans
        if (/^\s+$/.test(part)) {
          return <span key={wordIdx}>{part}</span>;
        }

        const isHighlighted = highlight && part.toLowerCase().includes(highlight.toLowerCase());

        return (
          <span
            key={wordIdx}
            className={isHighlighted ? highlightClassName : undefined}
            style={{
              display: "inline-block",
              whiteSpace: "nowrap",
            }}
          >
            {splitType === "chars" ? (
              renderChars(part)
            ) : (
              <motion.span
                variants={itemVariants}
                style={{ display: "inline-block" }}
              >
                {part}
              </motion.span>
            )}
          </span>
        );
      })}
    </motion.span>
  );
}
