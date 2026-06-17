"use client";

import React, { useRef, useEffect, useState } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { SkillOrbs } from "./SkillOrbs";

interface RobotModelProps {
  mouseX: number;
  mouseY: number;
}

export function RobotModel({ mouseX, mouseY }: RobotModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF("/resources/teal_v.2.glb");
  const { actions } = useAnimations(animations, groupRef);

  const [hovered, setHovered] = useState(false);
  const spinRotationRef = useRef(0);
  const spinSpeedRef = useRef(0);

  useEffect(() => {
    // Play first available animation (idle/walk etc.)
    const actionList = Object.values(actions);
    if (actionList.length > 0 && actionList[0]) {
      actionList[0].play();
    }
  }, [actions]);

  // Click spin trigger
  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    spinSpeedRef.current = 8.0;
  };

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const group = groupRef.current;
    
    if (group) {
      // Robot centered in its column — CSS handles horizontal positioning
      group.position.x = 0;

      // Gentle floating bobbing - faster when hovered
      const bobHeight = hovered ? 0.12 : 0.08;
      const bobSpeed = hovered ? 1.8 : 1.2;
      group.position.y = -1.8 + Math.sin(time * bobSpeed) * bobHeight;
      
      // Update spin rotation speed with decay
      if (spinSpeedRef.current > 0.01) {
        spinRotationRef.current += spinSpeedRef.current * 0.04;
        spinSpeedRef.current *= 0.94;
      } else if (spinSpeedRef.current !== 0) {
        spinSpeedRef.current = 0;
      }
      
      // Track mouse with smoothing and add active spin rotation
      const mouseRotY = mouseX * 0.6;
      const targetRotationY = (hovered ? mouseRotY * 1.5 : mouseRotY) + (time * 0.1) + spinRotationRef.current;
      const targetRotationX = mouseY * 0.3;
      
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotationY, 0.035);
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotationX, 0.035);
    }
  });

  return (
    <group 
      ref={groupRef} 
      position={[0, -1.6, 0]} 
      scale={[2.717, 2.717, 2.717]} 
      dispose={null}
    >
      <primitive object={scene} />
      
      {/* Skill Orbs tracking robot's center and interactive state */}
      <SkillOrbs robotSpinSpeedRef={spinSpeedRef} />
      
      {/* Invisible raycast hit box for 100% interactive accuracy */}
      <mesh
        position={[0, 0.9, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
        onPointerDown={handlePointerDown}
      >
        <boxGeometry args={[1.2, 2.2, 1.2]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}

// Preload the model
useGLTF.preload("/resources/teal_v.2.glb");
