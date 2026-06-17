"use client";

import React, { useRef, useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

/* ── Skill Config ── */
const SKILLS = [
  // Plane A: Tilted 45 degrees
  { name: "WEB DEVELOPMENT", color: "#00d2ff", dispersedColor: "#19f5aa", radius: 0.72, speed: 0.2, tiltX: 0, tiltZ: Math.PI / 4, phase: 0 },
  { name: "DATA STRUCTURE", color: "#ff0522", dispersedColor: "#ffd500", radius: 0.72, speed: 0.2, tiltX: 0, tiltZ: Math.PI / 4, phase: Math.PI },
  // Plane B: Tilted -45 degrees (Perpendicular to Plane A)
  { name: "ML / AI", color: "#a83eff", dispersedColor: "#00d2ff", radius: 0.72, speed: 0.2, tiltX: 0, tiltZ: -Math.PI / 4, phase: 0 },
  { name: "ALGORITHMS", color: "#19f5aa", dispersedColor: "#a83eff", radius: 0.72, speed: 0.2, tiltX: 0, tiltZ: -Math.PI / 4, phase: Math.PI },
];
type SkillDef = (typeof SKILLS)[number];

/* ── Math & Helpers ── */
function getOrbitalPosition(angle: number, s: SkillDef, spin: number): [number, number, number] {
  const R = s.radius + spin * 0.05;
  const x0 = R * Math.cos(angle), z0 = R * Math.sin(angle);
  const y1 = -z0 * Math.sin(s.tiltX), z1 = z0 * Math.cos(s.tiltX);
  return [
    x0 * Math.cos(s.tiltZ) - y1 * Math.sin(s.tiltZ),
    x0 * Math.sin(s.tiltZ) + y1 * Math.cos(s.tiltZ),
    z1
  ];
}

function fibSphere(n: number) {
  const pts: THREE.Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1 || 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i;
    pts.push(new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r));
  }
  return pts;
}

// Lazy textures for client-side execution to bypass SSR null-baking
let glowTextureInstance: THREE.CanvasTexture | null = null;
function getGlowTexture() {
  if (glowTextureInstance) return glowTextureInstance;
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const center = 64;
  const grad = ctx.createRadialGradient(center, center, 0, center, center, center);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.1, "rgba(255, 255, 255, 0.9)");
  grad.addColorStop(0.3, "rgba(255, 255, 255, 0.4)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  glowTextureInstance = new THREE.CanvasTexture(canvas);
  return glowTextureInstance;
}

let coreTextureInstance: THREE.CanvasTexture | null = null;
function getCoreTexture() {
  if (coreTextureInstance) return coreTextureInstance;
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256; canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const center = 128;
  const grad = ctx.createRadialGradient(center, center, 0, center, center, center);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.8)");
  grad.addColorStop(0.4, "rgba(255, 255, 255, 0.2)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  coreTextureInstance = new THREE.CanvasTexture(canvas);
  return coreTextureInstance;
}

/* Seeded pseudo-random number generator for react render purity and hydration safety */
function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/* ════════════════════════════════════════════════════════════════
   WebGLCyberOrb — 100% Pure WebGL 3D Sphere (No DOM/HTML clipping)
   ════════════════════════════════════════════════════════════════ */
function WebGLCyberOrb({ skill, robotSpinSpeedRef }: { skill: SkillDef; index: number; robotSpinSpeedRef: React.RefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const sphereRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const dataParticlesRef = useRef<THREE.Points>(null);
  const angleRef = useRef(skill.phase);
  
  const [hovered, setHovered] = useState(false);
  const particleCount = 600; // Increased for a denser look

  // Memoize geometry to avoid rebuilding every frame
  const { positions, linePositions, lineIndices, dataPositions } = useMemo(() => {
    // 1. Sphere Particles
    const pts = fibSphere(particleCount);
    const pos = new Float32Array(particleCount * 3);
    pts.forEach((p, i) => {
      pos[i * 3] = p.x * 0.12;
      pos[i * 3 + 1] = p.y * 0.12;
      pos[i * 3 + 2] = p.z * 0.12;
    });

    // 2. Geodesic Lines (connecting close neighbors)
    const maxDist = 0.045;
    const maxDistSq = maxDist * maxDist;
    const lPos: number[] = [];
    const lInd: number[] = [];
    let idx = 0;
    
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < Math.min(i + 12, pts.length); j++) {
        const dx = pos[i*3] - pos[j*3];
        const dy = pos[i*3+1] - pos[j*3+1];
        const dz = pos[i*3+2] - pos[j*3+2];
        if (dx*dx + dy*dy + dz*dz < maxDistSq) {
          lPos.push(pos[i*3], pos[i*3+1], pos[i*3+2]);
          lPos.push(pos[j*3], pos[j*3+1], pos[j*3+2]);
          lInd.push(idx++, idx++);
        }
      }
    }

    // 3. Fast-moving data stream particles (Matrix ring)
    const dataCount = 150;
    const dataPos = new Float32Array(dataCount * 3);
    for (let i = 0; i < dataCount; i++) {
      const angle = seededRandom(i * 3 + 1) * Math.PI * 2;
      const radius = 0.08 + seededRandom(i * 3 + 2) * 0.02;
      dataPos[i * 3] = Math.cos(angle) * radius;
      dataPos[i * 3 + 1] = (seededRandom(i * 3 + 3) - 0.5) * 0.2; // Vertical spread
      dataPos[i * 3 + 2] = Math.sin(angle) * radius;
    }

    return { 
      positions: pos, 
      linePositions: new Float32Array(lPos), 
      lineIndices: new Uint16Array(lInd),
      dataPositions: dataPos
    };
  }, [particleCount]);

  const activeGlowTexture = useMemo(() => getGlowTexture(), []);
  const activeCoreTexture = useMemo(() => getCoreTexture(), []);

  // Color objects for smooth interpolation and intense bloom
  const baseColor = useMemo(() => new THREE.Color(skill.color), [skill.color]);
  const activeColor = useMemo(() => new THREE.Color(skill.dispersedColor), [skill.dispersedColor]);

  // Animation Loop
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Orbital motion around the robot
    const robotSpinSpeed = robotSpinSpeedRef.current ?? 0;
    angleRef.current += skill.speed * 0.016 * (1 + robotSpinSpeed * 0.35);
    const [ox, oy, oz] = getOrbitalPosition(angleRef.current, skill, robotSpinSpeed);
    if (groupRef.current) groupRef.current.position.set(ox, 0.9 + oy, oz);

    // Self-rotation of the 3D particle sphere
    if (sphereRef.current) {
      sphereRef.current.rotation.y = time * 0.4 * (hovered ? 2.5 : 1);
      sphereRef.current.rotation.x = Math.sin(time * 0.3) * 0.15;
    }

    // Rings rotation
    if (ringsRef.current) {
      ringsRef.current.rotation.x = Math.PI / 2 + Math.sin(time * 0.5) * 0.1;
      ringsRef.current.rotation.y = Math.sin(time * 0.4) * 0.1;
      ringsRef.current.rotation.z = -time * 0.5;
    }

    // Data particles swirling effect
    if (dataParticlesRef.current) {
      dataParticlesRef.current.rotation.y = time * 1.5;
      const positions = dataParticlesRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3 + 1] += 0.002 * (hovered ? 2 : 1); // Move up
        if (positions[i * 3 + 1] > 0.1) {
          positions[i * 3 + 1] = -0.1; // Reset to bottom
        }
      }
      dataParticlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} scale={[1.35, 1.35, 1.35]}>
      
      {/* Invisible hover hitbox */}
      <mesh
        visible={false}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshBasicMaterial />
      </mesh>

      <group ref={sphereRef}>
        {/* Central Soft Glow Core (Sprite facing camera) */}
        {activeCoreTexture && (
          <sprite scale={[0.25, 0.25, 1]}>
            <spriteMaterial
              map={activeCoreTexture}
              color={hovered ? activeColor : baseColor}
              blending={THREE.AdditiveBlending}
              transparent={true}
              opacity={hovered ? 0.8 : 0.4}
              depthWrite={false}
            />
          </sprite>
        )}

        {/* 3D Particles - Main Sphere */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={particleCount} args={[positions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={0.035}
            color={hovered ? activeColor : baseColor}
            map={activeGlowTexture || undefined}
            transparent={true}
            opacity={hovered ? 1.0 : 0.75}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            sizeAttenuation={true}
          />
        </points>

        {/* 3D Geodesic Lines */}
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={linePositions.length / 3} args={[linePositions, 3]} />
            <bufferAttribute attach="index" count={lineIndices.length} args={[lineIndices, 1]} />
          </bufferGeometry>
          <lineBasicMaterial
            color={hovered ? activeColor : baseColor}
            transparent={true}
            opacity={hovered ? 0.8 : 0.25}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
      </group>

      {/* Holographic Portal Rings */}
      <group ref={ringsRef}>
        {/* Outer Ring */}
        <mesh>
          <torusGeometry args={[0.15, 0.0015, 8, 64]} />
          <meshBasicMaterial color={baseColor} transparent={true} opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        
        {/* Middle Dashed Ring (Using segmented Torus) */}
        <mesh>
          <torusGeometry args={[0.13, 0.003, 4, 32, Math.PI * 2 * 0.9]} /> {/* 90% arc for a techy gap */}
          <meshBasicMaterial color={activeColor} transparent={true} opacity={hovered ? 0.8 : 0.3} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>

        {/* Inner Glowing Ring */}
        <mesh>
          <torusGeometry args={[0.11, 0.005, 8, 64]} />
          <meshBasicMaterial color={hovered ? activeColor : baseColor} transparent={true} opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>

      {/* Matrix Data Stream Particles */}
      <points ref={dataParticlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={dataPositions.length / 3} args={[dataPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.02}
          color={new THREE.Color(0xffffff)}
          map={activeGlowTexture || undefined}
          transparent={true}
          opacity={hovered ? 0.9 : 0.4}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation={true}
        />
      </points>

      {/* Floating Center Text (HTML overlay purely for crisp text) */}
      <Html center distanceFactor={2.2} style={{ pointerEvents: "none", userSelect: "none", zIndex: 10 }}>
        <div style={{
          fontFamily: "'GlitchGoblin', 'JetBrains Mono', monospace",
          fontWeight: 700,
          fontSize: "16px",
          letterSpacing: "2px",
          color: "#ffffff",
          textAlign: "center",
          padding: "8px 18px",
          background: `rgba(0, 0, 0, ${hovered ? 0.6 : 0.25})`,
          border: `1px solid ${hovered ? skill.dispersedColor : skill.color}`,
          borderRadius: "2px",
          boxShadow: `0 0 12px ${skill.color}60, inset 0 0 8px ${skill.color}40`,
          textShadow: `0 0 8px ${skill.color}`,
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)",
          textTransform: "uppercase",
          opacity: hovered ? 1 : 0.85,
          transform: hovered ? "scale(1.15)" : "scale(1)",
          transition: "all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)"
        }}>
          {skill.name}
        </div>
      </Html>
    </group>
  );
}

/* ── Main Export ── */
export function SkillOrbs({ robotSpinSpeedRef }: { robotSpinSpeedRef: React.RefObject<number> }) {
  return (
    <group>
      {SKILLS.map((skill, i) => (
        <WebGLCyberOrb key={skill.name} skill={skill} index={i} robotSpinSpeedRef={robotSpinSpeedRef} />
      ))}
    </group>
  );
}
