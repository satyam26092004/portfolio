"use client";

import React from "react";
import styles from "./HookstepHero.module.css";

export function ScrollScrubBackground({ loading = false }: { loading?: boolean }) {
  if (loading) {
    return <div className={styles.scrollBackgroundContainer} />;
  }
  return (
    <div className={styles.scrollBackgroundContainer}>
      <video
        src="/resources/176963-856267342.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        className={styles.scrollBackgroundCanvas}
      />
      {/* Visual scanline/grid overlay matching retro tech theme */}
      <div className={styles.scrollBackgroundOverlay} />
    </div>
  );
}
