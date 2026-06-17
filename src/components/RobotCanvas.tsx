"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Html } from "@react-three/drei";
import { RobotModel } from "./RobotModel";

interface RobotCanvasProps {
  mouseX: number;
  mouseY: number;
}

function CanvasLoader() {
  return (
    <Html center>
      <div style={{
        color: '#dfff00',
        fontFamily: "'GlitchGoblin', monospace",
        fontSize: '11px',
        fontWeight: 'bold',
        letterSpacing: '2px',
        whiteSpace: 'nowrap',
        textTransform: 'uppercase',
        background: 'rgba(5, 5, 5, 0.85)',
        padding: '12px 20px',
        border: '1px solid rgba(223, 255, 0, 0.25)',
        boxShadow: '0 0 20px rgba(223, 255, 0, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '6px',
        zIndex: 1000,
        pointerEvents: 'none',
      }}>
        <div style={{ fontSize: '9px', opacity: 0.6 }}>SYSTEM STATUS</div>
        <div style={{ color: '#00f0ff' }}>LOADING 3D ASSETS</div>
      </div>
    </Html>
  );
}

export function RobotCanvas({ mouseX, mouseY }: RobotCanvasProps) {
  return (
    <Canvas
      camera={{ fov: 38, position: [0, 0, 8.5], near: 0.1, far: 100 }}
      dpr={typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 2) : 2}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 5]} color="#ffffff" intensity={2.0} />
      <pointLight position={[-2, 3, 3]} color="#00f0ff" intensity={3.5} decay={1.5} />
      <pointLight position={[3, 2, -2]} color="#ff00ff" intensity={2.5} decay={1.5} />
      <pointLight position={[0, -2, 4]} color="#dfff00" intensity={2.0} decay={1.5} />

      <Suspense fallback={<CanvasLoader />}>
        <RobotModel mouseX={mouseX} mouseY={mouseY} />
        <Environment preset="city" environmentIntensity={0.8} />
      </Suspense>
    </Canvas>
  );
}
