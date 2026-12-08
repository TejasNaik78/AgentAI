import { Canvas, useFrame } from "@react-three/fiber";
import {
  Float,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function Orb({ isDark }: { isDark: boolean }) {
  const orbRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (orbRef.current) {
      orbRef.current.rotation.y += delta * 0.35;
      orbRef.current.rotation.x += delta * 0.12;
    }

    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.25;
      ringRef.current.rotation.x += delta * 0.15;
    }
  });

  const coreColor = isDark ? "#6366f1" : "#7c3aed";
  const coreEmissive = isDark ? "#4f46e5" : "#6366f1";

  const innerColor = isDark ? "#111827" : "#e0e7ff";
  const innerEmissive = isDark ? "#00e5ff" : "#06b6d4";

  const cyan = isDark ? "#00e5ff" : "#06b6d4";
  const purple = isDark ? "#7c3aed" : "#8b5cf6";

  return (
    <group>
      {/* Core */}
      <mesh ref={orbRef}>
        <icosahedronGeometry args={[1.45, 5]} />

        <meshStandardMaterial
          color={coreColor}
          emissive={coreEmissive}
          emissiveIntensity={isDark ? 2 : 1.4}
          roughness={0.2}
          metalness={0.7}
          wireframe
        />
      </mesh>

      {/* Inner Energy Core */}
      <mesh scale={0.72}>
        <sphereGeometry args={[1, 32, 32]} />

        <meshStandardMaterial
          color={innerColor}
          emissive={innerEmissive}
          emissiveIntensity={isDark ? 2.5 : 1.8}
          transparent
          opacity={isDark ? 0.8 : 0.7}
        />
      </mesh>

      {/* Cyan Rotating Ring */}
      <mesh
        ref={ringRef}
        rotation={[Math.PI / 2.5, 0, 0]}
      >
        <torusGeometry args={[1.9, 0.018, 16, 100]} />

        <meshBasicMaterial
          color={cyan}
          transparent
          opacity={isDark ? 0.7 : 0.55}
        />
      </mesh>

      {/* Purple Rotating Ring */}
      <mesh rotation={[0.8, 0.4, 0]}>
        <torusGeometry args={[2.25, 0.01, 16, 100]} />

        <meshBasicMaterial
          color={purple}
          transparent
          opacity={isDark ? 0.45 : 0.4}
        />
      </mesh>

      {/* Lighting */}
      <pointLight
        position={[2, 2, 3]}
        intensity={isDark ? 5 : 3}
        distance={8}
        color="#6366f1"
      />

      <pointLight
        position={[-2, -1, 2]}
        intensity={isDark ? 4 : 2.5}
        distance={7}
        color="#06b6d4"
      />
    </group>
  );
}

export default function AIOrb() {
  const [isDark, setIsDark] = useState(false);

  /*
   * Detect the application's .dark class.
   * This works with the existing ThemeToggle implementation.
   */
  useEffect(() => {
    const checkTheme = () => {
      setIsDark(
        document.documentElement.classList.contains("dark")
      );
    };

    checkTheme();

    const observer = new MutationObserver(checkTheme);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative h-[480px] w-full max-w-[620px] sm:h-[560px]">

      {/* Ambient Glow */}
      <div
        className={`pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px] transition-all duration-500 ${
          isDark
            ? "bg-indigo-500/20"
            : "bg-indigo-400/15"
        }`}
      />

      {/* Three.js Orb */}
      <Canvas
        camera={{
          position: [0, 0, 6],
          fov: 45,
        }}
        dpr={[1, 2]}
      >
        <ambientLight
          intensity={isDark ? 0.4 : 0.7}
        />

        <Float
          speed={1.5}
          rotationIntensity={0.35}
          floatIntensity={0.6}
        >
          <Orb isDark={isDark} />
        </Float>

        {/* Particles */}
        <Sparkles
          count={100}
          scale={5}
          size={1.5}
          speed={0.25}
          color={isDark ? "#7df9ff" : "#06b6d4"}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.4}
        />
      </Canvas>

      {/* Architecture Agent */}
      <div
        className={`absolute left-[8%] top-[18%] rounded-xl border px-3 py-2 text-xs font-medium shadow-[0_8px_30px_var(--shadow)] backdrop-blur-xl transition-all duration-500 ${
          isDark
            ? "border-white/10 bg-white/[0.05] text-white/60"
            : "border-slate-300/70 bg-white/75 text-slate-700"
        }`}
      >
        <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />

        Architecture Agent
      </div>

      {/* AI Engineering Core */}
      <div
        className={`absolute bottom-[18%] right-[5%] rounded-xl border px-3 py-2 text-xs font-medium shadow-[0_8px_30px_var(--shadow)] backdrop-blur-xl transition-all duration-500 ${
          isDark
            ? "border-white/10 bg-white/[0.05] text-white/60"
            : "border-slate-300/70 bg-white/75 text-slate-700"
        }`}
      >
        <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />

        AI Engineering Core
      </div>
    </div>
  );
}