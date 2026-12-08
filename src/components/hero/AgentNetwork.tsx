import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Sparkles } from "@react-three/drei";
import { useRef, useEffect, useState } from "react";
import * as THREE from "three";

/* -------------------------------------------------------
   AGENT DATA
   Each agent has:
   - name / state labels
   - labelStyle: positioned relative to the OUTER wrapper (not the Canvas)
     using inset-based CSS to guarantee labels stay OUTSIDE the sphere zone
   - lineStart / lineEnd: SVG coordinates for the connector line
   ------------------------------------------------------- */
const agents: {
  name: string;
  state: string;
  side: "top" | "left" | "right" | "bottom";
  labelStyle: string;
  lineStart: [number, number];
  lineEnd: [number, number];
}[] = [
  {
    name: "REQUIREMENTS",
    state: "ANALYZING",
    side: "top",
    labelStyle: "top-0 left-1/2 -translate-x-1/2 text-center",
    lineStart: [50, 6],
    lineEnd: [50, 28],
  },
  {
    name: "ARCHITECTURE",
    state: "PLANNING",
    side: "left",
    labelStyle: "top-[14%] left-0 text-left",
    lineStart: [6, 22],
    lineEnd: [30, 36],
  },
  {
    name: "FRONTEND",
    state: "BUILDING",
    side: "right",
    labelStyle: "top-[14%] right-0 text-right",
    lineStart: [94, 22],
    lineEnd: [70, 36],
  },
  {
    name: "TESTING",
    state: "RUNNING",
    side: "left",
    labelStyle: "top-[40%] left-0 text-left",
    lineStart: [4, 48],
    lineEnd: [28, 48],
  },
  {
    name: "CODE REVIEW",
    state: "REVIEWING",
    side: "right",
    labelStyle: "top-[40%] right-0 text-right",
    lineStart: [96, 48],
    lineEnd: [72, 48],
  },
  {
    name: "BACKEND",
    state: "GENERATING",
    side: "left",
    labelStyle: "top-[66%] left-0 text-left",
    lineStart: [6, 74],
    lineEnd: [30, 62],
  },
  {
    name: "DATABASE",
    state: "DESIGNING",
    side: "right",
    labelStyle: "top-[66%] right-0 text-right",
    lineStart: [94, 74],
    lineEnd: [70, 62],
  },
  {
    name: "DEVOPS",
    state: "READY",
    side: "bottom",
    labelStyle: "bottom-0 left-1/2 -translate-x-1/2 text-center",
    lineStart: [50, 94],
    lineEnd: [50, 72],
  },
];

/* -------------------------------------------------------
   THEME-AWARE ORB — watches .dark class on <html>
   and adjusts material properties per frame
   ------------------------------------------------------- */
function ThemeAwareOrb() {
  const orbRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const wireMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const pulseMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ring1MatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ring2MatRef = useRef<THREE.MeshBasicMaterial>(null);

  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const check = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useFrame((state, delta) => {
    if (orbRef.current) {
      orbRef.current.rotation.y += delta * 0.18;
      orbRef.current.rotation.x += delta * 0.06;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.12;
      ringRef.current.rotation.x += delta * 0.08;
    }
    if (pulseRef.current) {
      const pulse = 0.72 + Math.sin(state.clock.elapsedTime * 1.2) * 0.035;
      pulseRef.current.scale.setScalar(pulse);
    }

    /* ---- Theme-dependent material values ---- */
    //                     DARK   LIGHT
    const wireEmissive   = isDark ? 2.0  : 0.45;
    const pulseEmissive  = isDark ? 2.5  : 0.55;
    const pulseOpacity   = isDark ? 0.8  : 0.25;
    const ring1Opacity   = isDark ? 0.7  : 0.22;
    const ring2Opacity   = isDark ? 0.45 : 0.12;

    if (wireMatRef.current) wireMatRef.current.emissiveIntensity = wireEmissive;
    if (pulseMatRef.current) {
      pulseMatRef.current.emissiveIntensity = pulseEmissive;
      pulseMatRef.current.opacity = pulseOpacity;
    }
    if (ring1MatRef.current) ring1MatRef.current.opacity = ring1Opacity;
    if (ring2MatRef.current) ring2MatRef.current.opacity = ring2Opacity;
  });

  return (
    <group>
      {/* Wireframe icosahedron */}
      <mesh ref={orbRef}>
        <icosahedronGeometry args={[1.45, 5]} />
        <meshStandardMaterial
          ref={wireMatRef}
          color="#6366f1"
          emissive="#4f46e5"
          emissiveIntensity={2}
          roughness={0.2}
          metalness={0.7}
          wireframe
        />
      </mesh>

      {/* Inner pulsing sphere */}
      <mesh ref={pulseRef}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial
          ref={pulseMatRef}
          color="#111827"
          emissive="#00e5ff"
          emissiveIntensity={2.5}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Orbital ring 1 — cyan */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.5, 0, 0]}>
        <torusGeometry args={[1.9, 0.018, 16, 100]} />
        <meshBasicMaterial
          ref={ring1MatRef}
          color="#00e5ff"
          transparent
          opacity={0.7}
        />
      </mesh>

      {/* Orbital ring 2 — lavender */}
      <mesh rotation={[0.8, 0.4, 0]}>
        <torusGeometry args={[2.25, 0.01, 16, 100]} />
        <meshBasicMaterial
          ref={ring2MatRef}
          color="#7c3aed"
          transparent
          opacity={0.45}
        />
      </mesh>

      <pointLight position={[2, 2, 3]} intensity={5} distance={8} color="#6366f1" />
      <pointLight position={[-2, -1, 2]} intensity={4} distance={7} color="#00e5ff" />
    </group>
  );
}

/* -------------------------------------------------------
   AGENT NETWORK — Exported Component

   Layout strategy:
   ┌──────────────────────────────────────────────┐
   │  OUTER wrapper  (full width, relative)       │
   │                                              │
   │  ┌──────────┐                                │
   │  │ LABELS   │     positioned at outer edges  │
   │  └──────────┘                                │
   │         ┌───────────────────┐                │
   │         │   CANVAS          │ centered       │
   │         │   (3D sphere)     │ max-w-[460px]  │
   │         │                   │ h-full         │
   │         └───────────────────┘                │
   │  ┌──────────┐                                │
   │  │ LABELS   │                                │
   │  └──────────┘                                │
   └──────────────────────────────────────────────┘

   Labels use the outer wrapper's coordinate system so they
   NEVER overlap the Canvas/sphere.
   ------------------------------------------------------- */
export default function AgentNetwork() {
  return (
    <div className="relative w-full h-[520px] sm:h-[580px] lg:h-[640px]">
      {/* Soft glow behind sphere — subtle in light, visible in dark */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-400/8 dark:bg-indigo-500/15 blur-[100px]" />

      {/* ---- SVG connector lines ---- */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {agents.map((agent, i) => (
          <g key={agent.name}>
            <line
              x1={agent.lineStart[0]}
              y1={agent.lineStart[1]}
              x2={agent.lineEnd[0]}
              y2={agent.lineEnd[1]}
              className="stroke-indigo-300/30 dark:stroke-cyan-300/18"
              strokeWidth="0.18"
              strokeDasharray="2 2"
              vectorEffect="non-scaling-stroke"
            />
            {/* Traveling dot */}
            <circle r="0.55" className="fill-cyan-500/80 dark:fill-cyan-300">
              <animateMotion
                dur={`${8 + i * 1.5}s`}
                repeatCount="indefinite"
                path={`M${agent.lineStart[0]} ${agent.lineStart[1]} L${agent.lineEnd[0]} ${agent.lineEnd[1]}`}
              />
            </circle>
            {/* Endpoint dot at the sphere side */}
            <circle
              cx={agent.lineEnd[0]}
              cy={agent.lineEnd[1]}
              r="0.45"
              className="fill-indigo-400/40 dark:fill-cyan-300/30"
            />
          </g>
        ))}
      </svg>

      {/* ---- 3D Canvas — centered, constrained ---- */}
      <div className="absolute inset-x-0 top-[12%] bottom-[12%] z-[2] mx-auto max-w-[420px] sm:max-w-[460px] lg:max-w-[500px]">
        <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.5]}>
          <ambientLight intensity={0.4} />
          <Float speed={0.8} rotationIntensity={0.12} floatIntensity={0.3}>
            <ThemeAwareOrb />
          </Float>
          <Sparkles count={36} scale={5.5} size={1} speed={0.1} color="#7df9ff" />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.12}
          />
        </Canvas>
      </div>

      {/* ---- Center core label ---- */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-[3] -translate-x-1/2 -translate-y-1/2 text-center">
        <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400 dark:text-slate-500">
          Solaraith
        </p>
        <p className="mt-0.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-cyan-600 dark:text-cyan-300">
          Core
        </p>
      </div>

      {/* ---- Desktop labels (sm and up) ---- */}
      <div className="hidden sm:block">
        {agents.map((agent) => (
          <div
            key={agent.name}
            className={`absolute z-[4] whitespace-nowrap ${agent.labelStyle}`}
          >
            {/* Pulsing dot */}
            <span className="mr-1.5 inline-block h-[5px] w-[5px] rounded-full bg-cyan-500 dark:bg-cyan-300 shadow-[0_0_6px_rgba(6,182,212,0.5)] animate-pulse" />
            {/* Agent name */}
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-700 dark:text-white/90">
              {agent.name}
            </span>
            {/* Separator */}
            <span className="mx-1 text-[10px] font-mono text-cyan-600/80 dark:text-cyan-400/60">
              /
            </span>
            {/* Status */}
            <span className="text-[9px] font-mono font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {agent.state}
            </span>
          </div>
        ))}
      </div>

      {/* ---- Mobile labels (below sm) — only 4 key agents ---- */}
      <div className="block sm:hidden">
        {agents
          .filter((a) =>
            ["REQUIREMENTS", "TESTING", "BACKEND", "DEVOPS"].includes(a.name)
          )
          .map((agent) => (
            <div
              key={agent.name}
              className={`absolute z-[4] whitespace-nowrap ${agent.labelStyle}`}
            >
              <span className="mr-1 inline-block h-1 w-1 rounded-full bg-cyan-500 dark:bg-cyan-300" />
              <span className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-600 dark:text-white/80">
                {agent.name}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}
