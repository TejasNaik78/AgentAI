import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Braces,
  BrainCircuit,
  Cpu,
  Network,
  Rocket,
  ArrowRight,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface SystemNode {
  id: string;
  step: string;
  name: string;
  status: string;
  detail: string;
  icon: LucideIcon;
}

const systemNodes: SystemNode[] = [
  {
    id: "project",
    step: "01",
    name: "PROJECT",
    status: "IDEA INGESTION",
    detail: "User prompt & intent capture",
    icon: Braces,
  },
  {
    id: "requirements",
    step: "02",
    name: "REQUIREMENTS",
    status: "BRIEF PARSED",
    detail: "Structured specs & boundaries",
    icon: BrainCircuit,
  },
  {
    id: "agents",
    step: "03",
    name: "AI AGENTS",
    status: "08 ONLINE",
    detail: "Specialized roles active",
    icon: Cpu,
  },
  {
    id: "workflow",
    step: "04",
    name: "WORKFLOW",
    status: "PIPELINE SYNCED",
    detail: "Connected execution chain",
    icon: Network,
  },
  {
    id: "production",
    step: "05",
    name: "PRODUCTION",
    status: "DEPLOY READY",
    detail: "Verified shippable build",
    icon: Rocket,
  },
];

export default function WorkspaceAccess() {
  const [activeNodeIndex, setActiveNodeIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  // Sequential Lifecycle Motion Loop
  useEffect(() => {
    if (prefersReducedMotion) return;

    const timer = setInterval(() => {
      setActiveNodeIndex((current) => (current + 1) % systemNodes.length);
    }, 2000);

    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  return (
    <section
      id="workspace-access"
      className="relative z-10 scroll-mt-24 border-b border-[var(--border)] bg-[var(--background)] px-4 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28 transition-colors duration-300"
    >
      {/* Background Engineering Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute inset-0 opacity-40 [background-image:var(--grid-pattern)] [background-size:48px_48px]" />
        <div className="absolute left-1/4 top-1/2 h-[400px] w-[600px] -translate-y-1/2 rounded-full bg-indigo-500/5 blur-[140px]" />
      </div>

      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          
          {/* ==========================================================
              LEFT EDITORIAL COLUMN
              ========================================================== */}
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-600 dark:text-cyan-300 sm:text-xs"
            >
              WORKSPACE ACCESS
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className="text-4xl font-medium leading-[0.96] tracking-[-0.04em] text-[var(--foreground)] sm:text-5xl lg:text-6xl"
            >
              One system.<br />
              <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 dark:from-indigo-300 dark:via-purple-300 dark:to-cyan-300 bg-clip-text text-transparent">
                Every stage.
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.16 }}
              className="mt-5 max-w-md text-sm leading-6 text-[var(--muted-foreground)] sm:text-base sm:leading-7"
            >
              Start with the tools your team needs to turn a clear idea into
              dependable software.
            </motion.p>
          </div>

          {/* ==========================================================
              RIGHT WORKSPACE COMMAND SURFACE (Compact Visual System)
              ========================================================== */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-5 sm:p-7 backdrop-blur-xl shadow-xl"
          >
            {/* Header Readout Bar */}
            <div className="mb-6 flex items-center justify-between border-b border-[var(--border)] pb-4 text-[9px] font-mono uppercase tracking-widest text-[var(--subtle-foreground)]">
              <span className="flex items-center gap-2 text-cyan-600 dark:text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                SOLARAITH WORKFLOW SYSTEM
              </span>
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                05 STAGES SYNCED
              </span>
            </div>

            {/* Connected Stage Modules Grid */}
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {systemNodes.map((node, index) => {
                const Icon = node.icon;
                const isActive = activeNodeIndex === index;

                return (
                  <div
                    key={node.id}
                    className={`relative rounded-xl border p-3.5 transition-all duration-400 ${
                      isActive
                        ? "border-cyan-500 bg-cyan-500/10 dark:border-cyan-400/80 dark:bg-[#0d1630] shadow-md"
                        : "border-[var(--border)] bg-[var(--surface-card)] hover:border-cyan-400/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                          isActive
                            ? "border-cyan-400 bg-cyan-500/20 text-cyan-700 dark:text-cyan-200"
                            : "border-[var(--border)] bg-[var(--surface-hover)] text-[var(--muted-foreground)]"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <span className="font-mono text-[9px] font-bold text-cyan-600 dark:text-cyan-300/70">
                        {node.step}
                      </span>
                    </div>

                    <h3 className="mt-3 text-xs font-bold uppercase tracking-wider text-[var(--foreground)]">
                      {node.name}
                    </h3>

                    <div className="mt-1 flex items-center gap-1.5">
                      <span
                        className={`h-1 w-1 rounded-full ${
                          isActive ? "animate-pulse bg-cyan-500 dark:bg-cyan-300" : "bg-[var(--subtle-foreground)]"
                        }`}
                      />
                      <span className="text-[8px] font-mono font-semibold uppercase tracking-wider text-[var(--subtle-foreground)]">
                        {node.status}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[10px] text-[var(--muted-foreground)]">
                      {node.detail}
                    </p>
                  </div>
                );
              })}

              {/* Integrated CTA Module embedded inside right visual surface */}
              <div className="flex flex-col justify-between rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/10 via-indigo-500/10 to-transparent p-3.5 shadow-md">
                <div>
                  <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-cyan-600 dark:text-cyan-300">
                    ACTION REQUIRED
                  </span>
                  <p className="mt-1 text-xs font-bold text-[var(--foreground)]">
                    Start Workspace Session
                  </p>
                </div>

                <Link
                  to="/dashboard/new"
                  className="group mt-3 flex items-center justify-between rounded-lg bg-cyan-500/15 border border-cyan-500/40 px-3.5 py-2 text-xs font-semibold text-cyan-700 dark:text-cyan-200 transition-all hover:bg-cyan-500/25 hover:text-[var(--foreground)]"
                >
                  <span>Launch Workspace</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* Bottom Surface Ticker */}
            <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-3 text-[9px] font-mono uppercase tracking-widest text-[var(--subtle-foreground)]">
              <span>FLOW: IDEA → REQUIREMENTS → AGENTS → WORKFLOW → PRODUCTION</span>
              <span className="text-cyan-600 dark:text-cyan-300/80">ACTIVE</span>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
