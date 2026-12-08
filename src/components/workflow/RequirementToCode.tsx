import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BrainCircuit,
  Network,
  Layers3,
  Code2,
  Database,
  TestTube2,
  GitBranch,
  Rocket,
  Sparkles,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export interface WorkflowStage {
  id: string;
  name: string;
  detail: string;
  status: string;
  icon: LucideIcon;
  step: string;
}

const stages: WorkflowStage[] = [
  {
    id: "requirement",
    name: "Requirement Agent",
    detail: "Turns intent into structured requirements.",
    status: "ANALYZING",
    icon: BrainCircuit,
    step: "01",
  },
  {
    id: "architecture",
    name: "Architecture Agent",
    detail: "Maps systems, services, and boundaries.",
    status: "MAPPING",
    icon: Network,
    step: "02",
  },
  {
    id: "frontend",
    name: "Frontend Agent",
    detail: "Shapes responsive product interfaces.",
    status: "BUILDING UI",
    icon: Layers3,
    step: "03",
  },
  {
    id: "backend",
    name: "Backend Agent",
    detail: "Generates APIs and business logic.",
    status: "BUILDING API",
    icon: Code2,
    step: "04",
  },
  {
    id: "database",
    name: "Database Agent",
    detail: "Designs durable data foundations.",
    status: "SCHEMA",
    icon: Database,
    step: "05",
  },
  {
    id: "testing",
    name: "Testing Agent",
    detail: "Verifies behavior before release.",
    status: "VERIFYING",
    icon: TestTube2,
    step: "06",
  },
  {
    id: "code_review",
    name: "Code Review Agent",
    detail: "Inspects quality, security, and risks.",
    status: "AUDITING",
    icon: GitBranch,
    step: "07",
  },
  {
    id: "devops",
    name: "DevOps Agent",
    detail: "Moves finished builds to production.",
    status: "DEPLOYING",
    icon: Rocket,
    step: "08",
  },
];

export default function RequirementToCode() {
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  // Sequential data flow animation loop
  useEffect(() => {
    if (prefersReducedMotion) return;

    const timer = setInterval(() => {
      setActiveStageIndex((current) => (current + 1) % stages.length);
    }, 2200);

    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  const activeStage = stages[activeStageIndex];

  return (
    <section className="relative z-10 border-b border-[var(--border)] bg-[var(--background)] px-4 py-16 sm:px-8 sm:py-24 lg:px-12 lg:py-28 overflow-hidden transition-colors duration-300">
      {/* Background Engineering Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 opacity-40 [background-image:var(--grid-pattern)] [background-size:40px_40px]" />
        <div className="absolute right-0 top-1/2 h-[450px] w-[450px] -translate-y-1/2 rounded-full bg-cyan-500/5 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
          
          {/* ==========================================================
              LEFT EDITORIAL COLUMN
              ========================================================== */}
          <div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-3.5 text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-600 dark:text-cyan-300 sm:text-xs"
            >
              REQUIREMENT TO CODE
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.06 }}
              className="text-3xl font-medium leading-[0.98] tracking-[-0.04em] text-[var(--foreground)] sm:text-5xl lg:text-6xl"
            >
              Watch the team<br />
              <span className="bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 dark:from-cyan-300 dark:via-indigo-300 dark:to-purple-300 bg-clip-text text-transparent">
                take it from here.
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.12 }}
              className="mt-5 max-w-lg text-sm leading-6 text-[var(--muted-foreground)] sm:text-base sm:leading-7"
            >
              One requirement becomes a coordinated chain of engineering decisions,
              implementations, and checks.
            </motion.p>

            {/* Input Prompt Spec Badge */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.18 }}
              className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-4 backdrop-blur-md max-w-md shadow-md"
            >
              <div className="flex items-center justify-between text-[9px] font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-300">
                <span className="flex items-center gap-1.5">
                  <Terminal className="h-3 w-3 text-cyan-500 dark:text-cyan-400" />
                  INPUT SPECIFICATION
                </span>
                <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                  LIVE RUN
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-5 font-mono text-[var(--foreground)]">
                "Build a secure employee management API with authentication and PostgreSQL."
              </p>
              <div className="mt-3 flex items-center gap-2 text-[9px] font-mono text-cyan-600 dark:text-cyan-300/60">
                <span>ACTIVE STAGE:</span>
                <span className="font-semibold uppercase text-[var(--foreground)]">{activeStage.name}</span>
              </div>
            </motion.div>
          </div>

          {/* ==========================================================
              RIGHT CONNECTED WORKFLOW VISUALIZATION (Desktop Grid)
              ========================================================== */}
          <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-5 sm:p-6 lg:p-8 backdrop-blur-xl shadow-xl">
            
            {/* Top User Requirement Node */}
            <div className="mb-6 flex items-center justify-between rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-700 dark:text-cyan-200">
              <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest font-bold">
                <Sparkles className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-300" />
                USER REQUIREMENT INPUT
              </span>
              <span className="font-mono text-[9px] uppercase tracking-widest text-cyan-600 dark:text-cyan-300/70">
                START →
              </span>
            </div>

            {/* 8 Connected Execution Stage Modules (2 Columns x 4 Rows Layout) */}
            <div className="grid gap-3.5 sm:grid-cols-2">
              {stages.map((stage, index) => {
                const Icon = stage.icon;
                const isActive = activeStageIndex === index;

                return (
                  <motion.div
                    key={stage.id}
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                    className={`relative flex flex-col justify-between rounded-xl border p-3.5 backdrop-blur-md transition-all duration-400 ${
                      isActive
                        ? "border-cyan-500 bg-cyan-500/10 dark:border-cyan-400/80 dark:bg-[#0d1630] shadow-md"
                        : "border-[var(--border)] bg-[var(--surface-card)] hover:border-cyan-400/40"
                    }`}
                  >
                    {/* Header: Icon + Step + Status */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                            isActive
                              ? "border-cyan-400 bg-cyan-500/20 text-cyan-700 dark:text-cyan-200"
                              : "border-[var(--border)] bg-[var(--surface-hover)] text-[var(--muted-foreground)]"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <span className="font-mono text-[10px] font-bold text-cyan-600 dark:text-cyan-300/70">
                          {stage.step}
                        </span>
                      </div>

                      <span
                        className={`rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase tracking-wider transition-colors ${
                          isActive
                            ? "border-cyan-400/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-200"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--subtle-foreground)]"
                        }`}
                      >
                        {isActive ? stage.status : "QUEUED"}
                      </span>
                    </div>

                    {/* Stage Name */}
                    <h3 className="mt-2.5 text-xs font-bold uppercase tracking-[0.06em] text-[var(--foreground)]">
                      {stage.name}
                    </h3>

                    {/* Detail */}
                    <p className="mt-1 text-[10px] leading-4 text-[var(--muted-foreground)]">
                      {stage.detail}
                    </p>

                    {/* Active State Indicator Dot */}
                    {isActive && (
                      <div className="mt-2.5 flex items-center gap-1.5 text-[8px] font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-300">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-500 dark:bg-cyan-300" />
                        PROCESSING TASK
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom Status Footer */}
            <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3 text-[9px] font-mono uppercase tracking-widest text-[var(--subtle-foreground)]">
              <span>AUTONOMOUS EXECUTION LOOP</span>
              <span className="text-cyan-600 dark:text-cyan-300/80">SOLARAITH AI // PIPELINE ACTIVE</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
