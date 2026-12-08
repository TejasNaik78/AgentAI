import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BrainCircuit,
  Network,
  Layers3,
  Code2,
  TestTube2,
  Rocket,
  Cpu,
  Activity,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

interface AgentNode {
  id: string;
  name: string;
  role: string;
  status: string;
  progress: number;
  icon: typeof BrainCircuit;
  color: string;
  coords: { x: number; y: number }; // Percentage positioning in graph
}

const agentNodes: AgentNode[] = [
  {
    id: "req",
    name: "REQUIREMENTS",
    role: "AGENT 01",
    status: "UNDERSTANDING",
    progress: 88,
    icon: BrainCircuit,
    color: "#06b6d4",
    coords: { x: 16, y: 18 },
  },
  {
    id: "arch",
    name: "ARCHITECTURE",
    role: "AGENT 02",
    status: "PLANNING",
    progress: 76,
    icon: Network,
    color: "#6366f1",
    coords: { x: 84, y: 18 },
  },
  {
    id: "fe",
    name: "FRONTEND",
    role: "AGENT 03",
    status: "BUILDING",
    progress: 68,
    icon: Layers3,
    color: "#38bdf8",
    coords: { x: 12, y: 56 },
  },
  {
    id: "be",
    name: "BACKEND",
    role: "AGENT 04",
    status: "BUILDING",
    progress: 68,
    icon: Code2,
    color: "#818cf8",
    coords: { x: 88, y: 56 },
  },
  {
    id: "test",
    name: "TESTING",
    role: "AGENT 06",
    status: "RUNNING",
    progress: 45,
    icon: TestTube2,
    color: "#a855f7",
    coords: { x: 26, y: 88 },
  },
  {
    id: "devops",
    name: "DEVOPS",
    role: "AGENT 08",
    status: "DEPLOYING",
    progress: 25,
    icon: Rocket,
    color: "#c084fc",
    coords: { x: 74, y: 88 },
  },
];

const initialLogs = [
  { id: 1, text: "Requirement specification generated & validated", time: "2s" },
  { id: 2, text: "Architecture service graph updated (12 nodes)", time: "8s" },
  { id: 3, text: "API contract & auth middleware generated", time: "14s" },
  { id: 4, text: "Automated unit test suite passing (99.4%)", time: "21s" },
];

export default function ControlPlane() {
  const prefersReducedMotion = useReducedMotion();
  const [activeNodeId, setActiveNodeId] = useState<string | null>("be");
  const [logs] = useState(initialLogs);

  return (
    <motion.div
      animate={
        prefersReducedMotion
          ? {}
          : {
              y: [0, -6, 0],
            }
      }
      transition={{
        duration: 9,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="relative mx-auto w-full max-w-[680px] select-none"
    >
      {/* ── Soft Ambient Glows behind the Panel ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 -z-10 rounded-[40px] opacity-75 blur-[70px]"
      >
        <div className="absolute left-0 top-1/4 h-64 w-64 rounded-full bg-cyan-500/15" />
        <div className="absolute left-1/3 top-1/3 h-72 w-72 rounded-full bg-indigo-500/18" />
        <div className="absolute right-0 bottom-1/4 h-64 w-64 rounded-full bg-purple-500/15" />
      </div>

      {/* ── Main Control Panel Glass Container ── */}
      <div className="relative overflow-hidden rounded-[28px] border border-indigo-500/25 bg-gradient-to-br from-[#0e142e]/95 via-[#080d20]/95 to-[#04060f]/98 p-5 sm:p-6 shadow-[0_30px_100px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
        
        {/* Subtle Top Glass Reflection Highlight */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

        {/* ── 1. TOP HEADER BAR ── */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.3)]">
              <Activity className="h-3.5 w-3.5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] font-bold tracking-[0.16em] text-white">
                  SOLARAITH ENGINE
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.2 text-[8px] font-mono font-semibold text-emerald-400">
                  <span className="h-1 w-1 rounded-full bg-emerald-400 animate-ping" />
                  LIVE
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block font-mono text-[9px] font-semibold uppercase tracking-widest text-white/40">
              ORCHESTRATION
            </span>
            <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-mono font-medium text-white/80">
              <Sparkles className="h-2.5 w-2.5 text-cyan-400" />
              <span>08 AGENTS ACTIVE</span>
            </div>
          </div>
        </div>

        {/* ── 2. AI ORCHESTRATION GRAPH (CENTRAL PLATFORM) ── */}
        <div className="relative my-4 h-[270px] sm:h-[300px] w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-[#060814]/80 p-2">
          
          {/* Subtle graph background grid */}
          <div className="pointer-events-none absolute inset-0 opacity-15 [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:24px_24px]" />

          {/* SVG Connection Lines from Nodes to Center Core */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 500 300">
            <defs>
              <linearGradient id="cyanIndigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="purpleIndigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.2" />
              </linearGradient>
            </defs>

            {/* Connecting lines from 6 nodes to center (x: 250, y: 150) */}
            {/* Top Left (Req: ~90, 60) -> Center (250, 150) */}
            <path d="M 120 70 Q 180 100 250 150" stroke="url(#cyanIndigoGrad)" strokeWidth="1.2" fill="none" strokeDasharray="3 4" opacity="0.6" />
            
            {/* Top Right (Arch: ~410, 60) -> Center (250, 150) */}
            <path d="M 380 70 Q 320 100 250 150" stroke="url(#cyanIndigoGrad)" strokeWidth="1.2" fill="none" strokeDasharray="3 4" opacity="0.6" />
            
            {/* Mid Left (Frontend: ~80, 160) -> Center (250, 150) */}
            <path d="M 110 160 L 250 150" stroke="#06b6d4" strokeWidth="1.2" fill="none" strokeDasharray="4 4" opacity="0.5" />
            
            {/* Mid Right (Backend: ~420, 160) -> Center (250, 150) */}
            <path d="M 390 160 L 250 150" stroke="#6366f1" strokeWidth="1.5" fill="none" strokeDasharray="4 4" opacity="0.7" />
            
            {/* Bottom Left (Testing: ~140, 250) -> Center (250, 150) */}
            <path d="M 150 240 Q 190 200 250 150" stroke="url(#purpleIndigoGrad)" strokeWidth="1.2" fill="none" strokeDasharray="3 4" opacity="0.6" />
            
            {/* Bottom Right (DevOps: ~360, 250) -> Center (250, 150) */}
            <path d="M 350 240 Q 310 200 250 150" stroke="url(#purpleIndigoGrad)" strokeWidth="1.2" fill="none" strokeDasharray="3 4" opacity="0.6" />

            {/* Animated data pulses flowing along paths */}
            {!prefersReducedMotion && (
              <>
                <motion.circle
                  r="2.5"
                  fill="#06b6d4"
                  animate={{
                    cx: [120, 250],
                    cy: [70, 150],
                    opacity: [0, 1, 0],
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.circle
                  r="2.5"
                  fill="#6366f1"
                  animate={{
                    cx: [390, 250],
                    cy: [160, 150],
                    opacity: [0, 1, 0],
                  }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
                />
                <motion.circle
                  r="2.5"
                  fill="#a855f7"
                  animate={{
                    cx: [350, 250],
                    cy: [240, 150],
                    opacity: [0, 1, 0],
                  }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
                />
              </>
            )}
          </svg>

          {/* ── CENTER CORE NODE: SOLARAITH CORE ── */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center">
            {/* Pulsing ring aura */}
            <div className="absolute -inset-3 rounded-full bg-gradient-to-r from-cyan-500/25 via-indigo-500/25 to-purple-500/25 blur-md animate-pulse" />
            
            {/* Core Orb Container */}
            <div className="relative flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border border-indigo-400/40 bg-gradient-to-br from-[#121b3e] to-[#080d24] shadow-[0_0_25px_rgba(99,102,241,0.45)]">
              <Cpu className="h-6 w-6 sm:h-7 sm:w-7 text-cyan-400" />
            </div>

            <div className="mt-1.5 flex items-center gap-1 rounded-full border border-white/10 bg-[#080d24]/90 px-2 py-0.5 shadow-sm">
              <span className="h-1 w-1 rounded-full bg-cyan-400" />
              <span className="font-mono text-[8px] sm:text-[9px] font-bold tracking-wider text-white">
                SOLARAITH CORE
              </span>
            </div>
          </div>

          {/* ── 6 SURROUNDING AGENT NODES ── */}
          {agentNodes.map((agent) => {
            const Icon = agent.icon;
            const isActive = activeNodeId === agent.id;

            return (
              <motion.div
                key={agent.id}
                onClick={() => setActiveNodeId(agent.id)}
                whileHover={{ scale: 1.05 }}
                className="absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                style={{
                  left: `${agent.coords.x}%`,
                  top: `${agent.coords.y}%`,
                }}
              >
                <div
                  className={`flex flex-col rounded-xl border p-2 sm:p-2.5 transition-all duration-300 backdrop-blur-md ${
                    isActive
                      ? "border-cyan-400/60 bg-[#10183b]/95 shadow-[0_0_18px_rgba(6,182,212,0.35)]"
                      : "border-white/10 bg-[#090e24]/80 hover:border-white/20 hover:bg-[#0e1638]/90"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-5 w-5 items-center justify-center rounded-md border border-white/10 bg-white/[0.04]"
                      style={{ color: agent.color }}
                    >
                      <Icon className="h-3 w-3" />
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[8px] sm:text-[9px] font-bold text-white tracking-wide">
                          {agent.name}
                        </span>
                      </div>
                      <span className="block font-mono text-[7px] sm:text-[8px] text-white/50">
                        {agent.status}
                      </span>
                    </div>
                  </div>

                  {/* Micro Progress Bar */}
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${agent.progress}%`,
                        backgroundColor: agent.color,
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ── 3. LIVE ACTIVITY STREAM (LOWER PORTION) ── */}
        <div className="rounded-xl border border-white/[0.07] bg-[#060814]/60 p-3">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-white/60">
              LIVE ACTIVITY STREAM
            </span>
            <span className="font-mono text-[8px] text-cyan-400/80">REAL-TIME TELEMETRY</span>
          </div>

          <div className="space-y-1.5 font-mono text-[9px] sm:text-[10px]">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between text-white/70 py-0.5 px-1.5 rounded bg-white/[0.02] border border-white/[0.03]"
              >
                <div className="flex items-center gap-2 truncate">
                  <CheckCircle2 className="h-3 w-3 text-cyan-400 shrink-0" />
                  <span className="truncate">{log.text}</span>
                </div>
                <span className="text-[8px] text-white/40 shrink-0 ml-2 font-semibold">
                  {log.time}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
