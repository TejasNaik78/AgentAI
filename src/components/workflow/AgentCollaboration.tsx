import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BrainCircuit,
  Network,
  Layers3,
  Code2,
  Database,
  TestTube2,
  ShieldCheck,
  Rocket,
  Sparkles,
  ArrowRight,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

interface CollaborationNode {
  id: string;
  name: string;
  role: string;
  responsibility: string;
  icon: LucideIcon;
  x: number; // SVG coordinate (0-500)
  y: number; // SVG coordinate (0-500)
  color: string;
  glowColor: string;
}

const nodes: CollaborationNode[] = [
  {
    id: "requirements",
    name: "Requirements",
    role: "SPECIFICATION",
    responsibility: "Streams parsed user intent and technical constraints to the project graph.",
    icon: BrainCircuit,
    x: 250,
    y: 70,
    color: "#06b6d4",
    glowColor: "rgba(6,182,212,0.4)",
  },
  {
    id: "architecture",
    name: "Architecture",
    role: "BLUEPRINT",
    responsibility: "Synchronizes service topologies, boundaries, and system interfaces.",
    icon: Network,
    x: 375,
    y: 122,
    color: "#818cf8",
    glowColor: "rgba(129,140,248,0.4)",
  },
  {
    id: "frontend",
    name: "Frontend",
    role: "INTERFACE",
    responsibility: "Subscribes to schema contracts to build synced UI components and views.",
    icon: Layers3,
    x: 430,
    y: 250,
    color: "#38bdf8",
    glowColor: "rgba(56,189,248,0.4)",
  },
  {
    id: "backend",
    name: "Backend",
    role: "LOGIC & APIS",
    responsibility: "Generates typed endpoints matching architecture models and security rules.",
    icon: Code2,
    x: 375,
    y: 378,
    color: "#a78bfa",
    glowColor: "rgba(167,139,250,0.4)",
  },
  {
    id: "database",
    name: "Database",
    role: "PERSISTENCE",
    responsibility: "Emits database schemas, relationships, and migration scripts.",
    icon: Database,
    x: 250,
    y: 430,
    color: "#60a5fa",
    glowColor: "rgba(96,165,250,0.4)",
  },
  {
    id: "testing",
    name: "Testing",
    role: "VERIFICATION",
    responsibility: "Executes automated test suites across generated code and schemas.",
    icon: TestTube2,
    x: 125,
    y: 378,
    color: "#2dd4bf",
    glowColor: "rgba(45,212,191,0.4)",
  },
  {
    id: "security",
    name: "Security",
    role: "HARDENING",
    responsibility: "Inspects code, packages, and credentials across the shared codebase.",
    icon: ShieldCheck,
    x: 70,
    y: 250,
    color: "#34d399",
    glowColor: "rgba(52,211,153,0.4)",
  },
  {
    id: "devops",
    name: "DevOps",
    role: "DELIVERY",
    responsibility: "Bundles verified artifacts into containers and manages cloud deployment.",
    icon: Rocket,
    x: 125,
    y: 122,
    color: "#c084fc",
    glowColor: "rgba(192,132,252,0.4)",
  },
];

export default function AgentCollaboration() {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const activeNode = nodes.find((n) => n.id === hoveredNodeId) || nodes[0];

  return (
    <section
      id="agent-collaboration"
      className="relative z-10 scroll-mt-28 border-b border-[var(--border)] bg-[var(--background)] px-4 py-20 sm:px-8 sm:py-28 lg:px-16 lg:py-36 transition-colors duration-300 overflow-hidden"
    >
      {/* Ambient background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 opacity-35 [background-image:var(--grid-pattern)] [background-size:48px_48px]" />
        <div className="absolute right-1/4 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-indigo-500/5 blur-[140px] dark:bg-indigo-500/10" />
        <div className="absolute left-1/3 bottom-10 h-[350px] w-[350px] rounded-full bg-cyan-500/5 blur-[120px] dark:bg-cyan-500/8" />
      </div>

      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16 lg:items-center">
          
          {/* ==========================================================
              LEFT EDITORIAL COLUMN
              ========================================================== */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.25em] text-cyan-600 dark:text-cyan-300 sm:text-xs">
                ONE SHARED CONTEXT
              </p>

              <h2 className="text-3xl font-medium leading-[0.98] tracking-[-0.045em] text-[var(--foreground)] sm:text-5xl lg:text-6xl">
                AI agents that work<br />
                <span className="bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 dark:from-cyan-300 dark:via-indigo-300 dark:to-purple-300 bg-clip-text text-transparent">
                  as one system.
                </span>
              </h2>

              <p className="mt-6 max-w-lg text-sm leading-6 text-[var(--muted-foreground)] sm:text-base sm:leading-7">
                Every specialized agent contributes to the same project context, passing decisions,
                artifacts, and feedback forward automatically.
              </p>
            </motion.div>

            {/* Dynamic Active Agent Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15, duration: 0.55 }}
              className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-5 backdrop-blur-xl shadow-md transition-all duration-300 max-w-lg hover:border-cyan-500/40"
            >
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-400/10 text-cyan-600 dark:text-cyan-300"
                    style={{ borderColor: activeNode.color + "55", color: activeNode.color }}
                  >
                    <activeNode.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">
                      {activeNode.name} AGENT
                    </h3>
                    <span className="text-[9px] font-mono tracking-widest text-[var(--subtle-foreground)]">
                      {activeNode.role}
                    </span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-[9px] font-mono font-bold text-cyan-600 dark:text-cyan-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
                  CONNECTED
                </span>
              </div>

              <p className="mt-3.5 text-xs leading-5 text-[var(--muted-foreground)]">
                {activeNode.responsibility}
              </p>

              <div className="mt-4 flex items-center justify-between text-[9px] font-mono text-[var(--subtle-foreground)]">
                <span className="flex items-center gap-1.5">
                  <RefreshCw className="h-3 w-3 text-cyan-500 animate-spin" style={{ animationDuration: "6s" }} />
                  REAL-TIME GRAPH SYNC
                </span>
                <span className="text-cyan-600 dark:text-cyan-400">AGENT ↔ CORE</span>
              </div>
            </motion.div>

            {/* Quick action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Link
                to="/dashboard/new"
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 px-5 py-3 text-xs font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                Launch Multi-Agent Workspace
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#agents"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-4 py-3 text-xs font-medium text-[var(--foreground-secondary)] transition-colors hover:text-[var(--foreground)]"
              >
                View Agent Timeline
              </a>
            </motion.div>
          </div>

          {/* ==========================================================
              RIGHT COLLABORATION CONSTELLATION VISUALIZATION
              ========================================================== */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative flex items-center justify-center p-2 sm:p-4"
          >
            {/* Background container glow */}
            <div className="relative aspect-square w-full max-w-[500px]">
              
              {/* Outer boundary ring */}
              <div className="pointer-events-none absolute inset-4 rounded-full border border-[var(--border)] opacity-60" />
              <div className="pointer-events-none absolute inset-16 rounded-full border border-[var(--border)] border-dashed opacity-40 animate-spin" style={{ animationDuration: "120s" }} />

              {/* Interactive SVG Connection Web */}
              <svg
                viewBox="0 0 500 500"
                className="absolute inset-0 h-full w-full pointer-events-none z-0"
              >
                <defs>
                  <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#00e5ff" stopOpacity="0.4" />
                    <stop offset="70%" stopColor="#6366f1" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Ambient Core Radial Glow */}
                <circle cx="250" cy="250" r="110" fill="url(#coreGlow)" />

                {/* Connection lines from Outer Nodes to Central Core (250, 250) */}
                {nodes.map((node, i) => {
                  const isHovered = hoveredNodeId === node.id;
                  const isAnyHovered = hoveredNodeId !== null;

                  return (
                    <g key={`line-${node.id}`}>
                      {/* Base Connection Line */}
                      <line
                        x1={node.x}
                        y1={node.y}
                        x2="250"
                        y2="250"
                        stroke={isHovered ? node.color : "currentColor"}
                        strokeWidth={isHovered ? "2" : "1"}
                        strokeDasharray={isHovered ? "none" : "3 3"}
                        className={`transition-all duration-300 ${
                          isHovered
                            ? "opacity-100"
                            : isAnyHovered
                            ? "opacity-15 text-slate-400 dark:text-slate-600"
                            : "opacity-40 text-indigo-400 dark:text-cyan-400"
                        }`}
                      />

                      {/* Animated Traveling Pulse Dot */}
                      {!prefersReducedMotion && (
                        <circle r={isHovered ? "2.5" : "1.8"} fill={node.color}>
                          <animateMotion
                            dur={`${5 + (i % 3) * 1.5}s`}
                            repeatCount="indefinite"
                            path={`M${node.x} ${node.y} L250 250`}
                          />
                        </circle>
                      )}

                      {/* Reverse traveling feedback pulse */}
                      {!prefersReducedMotion && (
                        <circle r={isHovered ? "2" : "1.2"} fill="#6366f1">
                          <animateMotion
                            dur={`${6 + ((i + 1) % 3) * 1.5}s`}
                            repeatCount="indefinite"
                            path={`M250 250 L${node.x} ${node.y}`}
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* ==========================================================
                  CENTRAL "SOLARAITH CORE" NODE (Centered at 50%, 50%)
                  ========================================================== */}
              <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
                <motion.div
                  animate={{
                    boxShadow: [
                      "0 0 30px rgba(6,182,212,0.25)",
                      "0 0 50px rgba(99,102,241,0.4)",
                      "0 0 30px rgba(6,182,212,0.25)",
                    ],
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="flex h-28 w-28 sm:h-32 sm:w-32 flex-col items-center justify-center rounded-full border-2 border-cyan-400/50 bg-[var(--surface-solid)] p-3 text-center backdrop-blur-2xl shadow-xl transition-transform duration-300 hover:scale-105"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-500 dark:text-cyan-300">
                    <Sparkles className="h-4 w-4 animate-spin" style={{ animationDuration: "12s" }} />
                  </div>
                  <span className="mt-1 text-[8px] font-bold uppercase tracking-[0.2em] text-[var(--subtle-foreground)]">
                    SOLARAITH
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-cyan-600 dark:text-cyan-300">
                    PROJECT CORE
                  </span>
                  <span className="mt-0.5 text-[7px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <span className="h-1 w-1 rounded-full bg-emerald-400 animate-pulse" />
                    SHARED CONTEXT
                  </span>
                </motion.div>
              </div>

              {/* ==========================================================
                  8 SURROUNDING AGENT NODES (Positioned by Percentage)
                  ========================================================== */}
              {nodes.map((node, index) => {
                const Icon = node.icon;
                const isHovered = hoveredNodeId === node.id;
                const leftPercent = (node.x / 500) * 100;
                const topPercent = (node.y / 500) * 100;

                return (
                  <div
                    key={node.id}
                    style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                  >
                    <motion.button
                      type="button"
                      onMouseEnter={() => setHoveredNodeId(node.id)}
                      onMouseLeave={() => setHoveredNodeId(null)}
                      onFocus={() => setHoveredNodeId(node.id)}
                      onBlur={() => setHoveredNodeId(null)}
                      initial={{ scale: 0, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.1 + index * 0.05, duration: 0.4 }}
                      whileHover={{ scale: 1.15 }}
                      aria-label={`${node.name} Agent`}
                      className={`group relative flex h-11 w-11 sm:h-13 sm:w-13 items-center justify-center rounded-2xl border transition-all duration-300 cursor-pointer ${
                        isHovered
                          ? "border-cyan-400 bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.6)]"
                          : "border-[var(--border)] bg-[var(--surface-solid)] text-[var(--foreground)] hover:border-cyan-400/60 shadow-md"
                      }`}
                    >
                      <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />

                      {/* Tooltip Tag */}
                      <span className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--surface-solid)] px-2 py-0.5 text-[8px] font-mono font-bold uppercase tracking-wider text-[var(--foreground)] border border-[var(--border)] shadow-sm">
                        {node.name}
                      </span>
                    </motion.button>
                  </div>
                );
              })}

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
