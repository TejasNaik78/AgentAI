import { motion, type Variants } from "framer-motion";

import {
  BrainCircuit,
  CheckCircle2,
  Code2,
  Database,
  GitPullRequest,
  Loader2,
  Rocket,
  ShieldCheck,
} from "lucide-react";

const activeAgents = [
  {
    name: "Requirement Agent",
    task: "Analyzing project requirements",
    status: "Thinking",
    progress: 82,
    icon: BrainCircuit,
    color: "from-indigo-400 to-blue-400",
  },
  {
    name: "Backend Agent",
    task: "Generating REST APIs",
    status: "Generating",
    progress: 64,
    icon: Code2,
    color: "from-purple-400 to-indigo-400",
  },
  {
    name: "Database Agent",
    task: "Building PostgreSQL schema",
    status: "Generating",
    progress: 48,
    icon: Database,
    color: "from-cyan-300 to-blue-400",
  },
  {
    name: "Code Review Agent",
    task: "Reviewing generated modules",
    status: "Reviewing",
    progress: 76,
    icon: GitPullRequest,
    color: "from-violet-300 to-purple-400",
  },
  {
    name: "Security Agent",
    task: "Scanning application security",
    status: "Scanning",
    progress: 91,
    icon: ShieldCheck,
    color: "from-emerald-300 to-cyan-300",
  },
  {
    name: "Deployment Agent",
    task: "Preparing production environment",
    status: "Deploying",
    progress: 38,
    icon: Rocket,
    color: "from-fuchsia-300 to-purple-400",
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 25,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut",
    },
  },
};

export default function AgentCommandCenter() {
  return (
    <section className="relative overflow-hidden bg-[var(--background)] py-28 sm:py-36">
      {/* Ambient Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[650px] w-[650px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-500/[0.06] blur-[150px]" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-14 max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-400/20 bg-purple-400/[0.07] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-purple-500 dark:text-purple-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-purple-400 shadow-[0_0_10px_rgba(168,85,247,0.8)]" />
            Live Agent Command Center
          </div>

          <h2 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-5xl">
            Watch your AI team
            <br />
            <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 bg-clip-text text-transparent">
              build in real time.
            </span>
          </h2>

          <p className="mt-5 text-base leading-7 text-[var(--muted-foreground)] sm:text-lg">
            Every agent has a specific responsibility, works independently,
            and coordinates with the rest of the engineering team.
          </p>
        </motion.div>

        {/* Command Center */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8 }}
          className="
            relative
            overflow-hidden
            rounded-3xl
            border
            border-[var(--border)]
            bg-[var(--surface)]
            p-4
            shadow-[0_30px_100px_var(--shadow)]
            backdrop-blur-2xl
            sm:p-6
          "
        >
          {/* Top Bar */}
          <div className="mb-6 flex flex-col gap-4 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/[0.07]">
                <BrainCircuit className="h-5 w-5 text-cyan-500 dark:text-cyan-300" />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[var(--foreground)]">
                  Solaraith Engineering Core
                </h3>

                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  Autonomous development pipeline
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* System Status */}
              <div className="flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-1.5">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />

                <span className="text-xs text-emerald-500 dark:text-emerald-300">
                  System Online
                </span>
              </div>

              {/* Agent Count */}
              <div className="hidden rounded-full border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-1.5 text-xs text-[var(--muted-foreground)] sm:block">
                6 Agents Active
              </div>
            </div>
          </div>

          {/* Agent Cards */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            {activeAgents.map((agent) => {
              const Icon = agent.icon;

              return (
                <motion.article
                  key={agent.name}
                  variants={cardVariants}
                  whileHover={{
                    y: -4,
                    transition: { duration: 0.2 },
                  }}
                  className="
                    group
                    relative
                    overflow-hidden
                    rounded-2xl
                    border
                    border-[var(--border)]
                    bg-[var(--surface)]
                    p-5
                    transition-colors
                    duration-300
                    hover:border-[var(--border-strong)]
                    hover:bg-[var(--surface-hover)]
                  "
                >
                  {/* Glow */}
                  <div
                    className={`pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full bg-gradient-to-br ${agent.color} opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-20`}
                  />

                  <div className="relative z-10">
                    {/* Agent Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-hover)]">
                        <Icon className="h-4.5 w-4.5 text-[var(--foreground-secondary)] transition-colors group-hover:text-cyan-500 dark:group-hover:text-cyan-300" />
                      </div>

                      <div className="flex items-center gap-1.5">
                        {agent.status === "Generating" ||
                        agent.status === "Thinking" ? (
                          <Loader2 className="h-3 w-3 animate-spin text-cyan-500 dark:text-cyan-300" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3 text-emerald-500 dark:text-emerald-400" />
                        )}

                        <span className="text-[10px] uppercase tracking-wider text-[var(--subtle-foreground)]">
                          {agent.status}
                        </span>
                      </div>
                    </div>

                    {/* Agent Info */}
                    <div className="mt-5">
                      <h4 className="text-sm font-semibold text-[var(--foreground)]">
                        {agent.name}
                      </h4>

                      <p className="mt-1.5 truncate text-xs text-[var(--muted-foreground)]">
                        {agent.task}
                      </p>
                    </div>

                    {/* Progress */}
                    <div className="mt-5">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-wider text-[var(--subtle-foreground)]">
                          Progress
                        </span>

                        <span className="font-mono text-[10px] text-[var(--muted-foreground)]">
                          {agent.progress}%
                        </span>
                      </div>

                      <div className="h-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.06]">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${agent.progress}%` }}
                          viewport={{ once: true }}
                          transition={{
                            delay: 0.35,
                            duration: 1,
                            ease: "easeOut",
                          }}
                          className={`h-full rounded-full bg-gradient-to-r ${agent.color}`}
                        />
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>

          {/* Bottom Pipeline */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--background-secondary)] p-4">
              <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--subtle-foreground)]">
                Pipeline
              </p>

              <p className="mt-2 text-sm font-medium text-[var(--foreground-secondary)]">
                Development
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--background-secondary)] p-4">
              <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--subtle-foreground)]">
                Current Task
              </p>

              <p className="mt-2 truncate text-sm font-medium text-[var(--foreground-secondary)]">
                Building Internship Management System
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--background-secondary)] p-4">
              <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--subtle-foreground)]">
                Overall Progress
              </p>

              <p className="mt-2 text-sm font-medium text-cyan-500 dark:text-cyan-300">
                68% Complete
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}