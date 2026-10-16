"use client";

import { useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Float,
  MeshDistortMaterial,
  Points,
  PointMaterial,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";

/* ─── Star field ──────────────────────────────────── */
function Stars() {
  const ref = useRef<THREE.Points>(null!);

  const positions = useMemo(() => {
    const arr = new Float32Array(6000 * 3);
    for (let i = 0; i < 6000; i++) {
      arr[i * 3 + 0] = (Math.random() - 0.5) * 80;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 80;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 80;
    }
    return arr;
  }, []);

  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.rotation.y += dt * 0.015;
      ref.current.rotation.x += dt * 0.008;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled>
      <PointMaterial
        transparent
        color="#93c5fd"
        size={0.025}
        sizeAttenuation
        depthWrite={false}
        opacity={0.6}
      />
    </Points>
  );
}

/* ─── Orbiting coloured lights ───────────────────── */
function OrbitalLights() {
  const r1 = useRef<THREE.PointLight>(null!);
  const r2 = useRef<THREE.PointLight>(null!);
  const r3 = useRef<THREE.PointLight>(null!);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    r1.current.position.set(Math.sin(t * 0.6) * 4, Math.cos(t * 0.4) * 2, Math.cos(t * 0.6) * 4);
    r2.current.position.set(Math.cos(t * 0.5) * 4, Math.sin(t * 0.7) * 2, Math.sin(t * 0.5) * 4);
    r3.current.position.set(Math.sin(t * 0.3 + 2) * 5, -1.5, Math.cos(t * 0.3 + 2) * 5);
  });

  return (
    <>
      <pointLight ref={r1} color="#a78bfa" intensity={6} distance={10} />
      <pointLight ref={r2} color="#2dd4bf" intensity={6} distance={10} />
      <pointLight ref={r3} color="#60a5fa" intensity={4} distance={10} />
    </>
  );
}

/* ─── Central orb ─────────────────────────────────── */
function CentralOrb() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const wireRef = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    meshRef.current.rotation.x = t * 0.12;
    meshRef.current.rotation.y = t * 0.18;
    wireRef.current.rotation.x = -t * 0.08;
    wireRef.current.rotation.z = t * 0.1;
  });

  return (
    <Float speed={2} rotationIntensity={0.3} floatIntensity={0.6}>
      {/* Distorted inner sphere */}
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[1.6, 5]} />
        <MeshDistortMaterial
          color="#0f1729"
          distort={0.45}
          speed={3}
          roughness={0.05}
          metalness={0.9}
          envMapIntensity={1}
        />
      </mesh>

      {/* Wireframe cage */}
      <mesh ref={wireRef} scale={1.04}>
        <icosahedronGeometry args={[1.6, 1]} />
        <meshBasicMaterial color="#60a5fa" wireframe transparent opacity={0.2} />
      </mesh>

      {/* Inner glow core */}
      <mesh scale={0.4}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          color="#60a5fa"
          emissive="#60a5fa"
          emissiveIntensity={8}
          roughness={0}
          metalness={0}
        />
      </mesh>

      {/* Sparkles around orb */}
      <Sparkles
        count={60}
        scale={5}
        size={1.5}
        speed={0.4}
        color="#a78bfa"
        opacity={0.7}
      />
    </Float>
  );
}

/* ─── Rings ───────────────────────────────────────── */
function Rings() {
  const r1 = useRef<THREE.Mesh>(null!);
  const r2 = useRef<THREE.Mesh>(null!);
  const r3 = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    r1.current.rotation.x = t * 0.25;
    r1.current.rotation.z = t * 0.08;
    r2.current.rotation.y = t * 0.35;
    r2.current.rotation.x = Math.PI * 0.3 + t * 0.18;
    r3.current.rotation.z = t * 0.2;
    r3.current.rotation.y = Math.PI * 0.5 + t * 0.12;
  });

  return (
    <>
      <mesh ref={r1}>
        <torusGeometry args={[2.8, 0.018, 16, 120]} />
        <meshBasicMaterial color="#a78bfa" transparent opacity={0.55} />
      </mesh>
      <mesh ref={r2}>
        <torusGeometry args={[3.4, 0.012, 16, 120]} />
        <meshBasicMaterial color="#2dd4bf" transparent opacity={0.4} />
      </mesh>
      <mesh ref={r3}>
        <torusGeometry args={[4, 0.008, 16, 120]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.3} />
      </mesh>
    </>
  );
}

/* ─── Floating micro-orbs ─────────────────────────── */
function MicroOrbs() {
  const specs = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        angle: (i / 8) * Math.PI * 2,
        radius: 3.8 + Math.random() * 1.5,
        y: (Math.random() - 0.5) * 4,
        size: Math.random() * 0.12 + 0.04,
        color: ["#a78bfa", "#2dd4bf", "#60a5fa", "#f472b6", "#34d399"][i % 5],
        speed: Math.random() * 0.4 + 0.2,
      })),
    []
  );

  return (
    <>
      {specs.map((s, i) => (
        <Float key={i} speed={s.speed} floatIntensity={1.2} rotationIntensity={0}>
          <mesh position={[Math.cos(s.angle) * s.radius, s.y, Math.sin(s.angle) * s.radius]}>
            <sphereGeometry args={[s.size, 12, 12]} />
            <meshStandardMaterial
              color={s.color}
              emissive={s.color}
              emissiveIntensity={3}
              roughness={0}
              metalness={0.3}
            />
          </mesh>
        </Float>
      ))}
    </>
  );
}

/* ─── Main canvas ─────────────────────────────────── */
export default function HeroCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 55 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ background: "transparent" }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.05} />
        <OrbitalLights />
        <Stars />
        <CentralOrb />
        <Rings />
        <MicroOrbs />
        <fog attach="fog" args={["#1E2025", 15, 40]} />
      </Suspense>
    </Canvas>
  );
}