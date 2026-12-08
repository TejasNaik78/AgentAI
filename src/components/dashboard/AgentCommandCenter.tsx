import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDashboardStore } from "../../store/dashboardStore";
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  CircleDot,
  Code2,
  Database,
  LockKeyhole,
  Rocket,
  ShieldCheck,
  Terminal,
  TestTube2,
  Zap,
} from "lucide-react";

const AGENT_ICONS: Record<string, typeof BrainCircuit> = {
  architecture: BrainCircuit,
  backend: Code2,
  database: Database,
  testing: TestTube2,
  security: ShieldCheck,
  deployment: Rocket
};

export default function AgentCommandCenter() {
  const agents = useDashboardStore((state) => state.agents);
  const activities = useDashboardStore((state) => state.activities);
  const selectedAgent = useDashboardStore((state) => state.selectedAgent);
  const selectAgent = useDashboardStore((state) => state.selectAgent);
  
  const consoleLogs = useDashboardStore((state) => state.consoleLogs);
  const isExecutingCommand = useDashboardStore((state) => state.isExecutingCommand);
  const commandProgress = useDashboardStore((state) => state.commandProgress);
  const executeCommand = useDashboardStore((state) => state.executeCommand);

  const [commandInput, setCommandInput] = useState("");
  const [selectedTargetAgent, setSelectedTargetAgent] = useState("");

  // Subscribe to simulation loop
  useEffect(() => {
    const unsubscribe = useDashboardStore.getState().startSimulation();
    return () => unsubscribe();
  }, []);

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim() || isExecutingCommand) return;
    
    executeCommand(commandInput, selectedTargetAgent || undefined);
    setCommandInput("");
  };

  const getOverallProgress = () => {
    const total = agents.reduce((acc, curr) => acc + curr.progress, 0);
    return Math.round(total / agents.length);
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] pb-12">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[10%] top-[5%] h-[420px] w-[420px] rounded-full bg-indigo-500/[0.06] blur-[140px]" />
        <div className="absolute right-[5%] top-[35%] h-[380px] w-[380px] rounded-full bg-cyan-500/[0.05] blur-[130px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/15 bg-cyan-400/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.17em] text-cyan-500">
              <Zap className="h-3.5 w-3.5" />
              Live Agent Command Center
            </div>

            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl text-[var(--foreground)]">
              Watch your AI team
              <br />
              <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 bg-clip-text text-transparent">
                build in real time.
              </span>
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)] sm:text-base">
              Every specialized agent works independently while coordinating
              with the rest of the engineering pipeline.
            </p>
          </div>

          {/* System status */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] px-4 py-2.5">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="text-xs font-semibold text-emerald-500">
                System Online
              </span>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-xs font-medium text-[var(--muted-foreground)]">
              {agents.filter(a => a.status !== "Waiting" && a.status !== "Completed").length} Agents Active
            </div>
          </div>
        </motion.div>

        {/* Main grid */}
        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Agent panel */}
          <motion.section
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_20px_70px_var(--shadow)] backdrop-blur-2xl sm:p-6"
          >
            {/* Panel header */}
            <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.07] text-cyan-500">
                  <BrainCircuit className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-[var(--foreground)]">
                    Solaraith Engineering Core
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    Autonomous software development pipeline
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[10px] text-[var(--muted-foreground)]">
                <Activity className="h-3.5 w-3.5 text-cyan-500" />
                Processing project
              </div>
            </div>

            {/* Command Terminal Section */}
            <div className="mt-5 mb-6 rounded-2xl border border-indigo-500/20 bg-black/45 p-4 md:p-5 font-mono">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-500/80" />
                  <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
                  <span className="h-3 w-3 rounded-full bg-green-500/80" />
                  <span className="ml-2 text-xs font-semibold text-[#9AA3B5]">solaraith-agent-console</span>
                </div>
                <div className="text-[10px] text-cyan-400 font-bold flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-pulse" />
                  READY
                </div>
              </div>

              {/* Console Logs */}
              <div className="mt-3 h-40 overflow-y-auto space-y-1.5 text-xs text-[var(--muted-foreground)] pr-2 scrollbar-thin">
                {consoleLogs.map((log, i) => (
                  <div key={i} className="leading-5 whitespace-pre-wrap">
                    {log.startsWith("solaraith-workspace $") ? (
                      <span className="text-indigo-400 font-bold">{log}</span>
                    ) : log.includes("success") || log.includes("[OK]") ? (
                      <span className="text-emerald-400 font-medium">{log}</span>
                    ) : log.includes("Error") || log.includes("vulnerability") ? (
                      <span className="text-rose-400 font-medium">{log}</span>
                    ) : (
                      <span>{log}</span>
                    )}
                  </div>
                ))}
                {isExecutingCommand && (
                  <div className="text-cyan-400 flex items-center gap-2">
                    <span className="animate-pulse">Executing tasks...</span>
                    <span>[{commandProgress}%]</span>
                  </div>
                )}
              </div>

              {/* Progress bar */}
              {isExecutingCommand && (
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/5">
                  <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400"
                    style={{ width: `${commandProgress}%` }}
                  />
                </div>
              )}

              {/* Input field and Controls */}
              <form onSubmit={handleCommandSubmit} className="mt-4 border-t border-white/5 pt-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                  {/* Select Agent dropdown */}
                  <div className="relative shrink-0">
                    <select
                      value={selectedTargetAgent}
                      onChange={(e) => setSelectedTargetAgent(e.target.value)}
                      className="
                        w-full
                        md:w-44
                        rounded-xl
                        border
                        border-white/10
                        bg-white/[0.03]
                        px-3
                        py-2.5
                        text-xs
                        text-white
                        focus:outline-none
                        focus:border-indigo-500/50
                      "
                    >
                      <option value="" className="bg-[#0C0F22]">Core Coordinator</option>
                      {agents.map((a) => (
                        <option key={a.id} value={a.id} className="bg-[#0C0F22]">
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Input field */}
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-indigo-400 font-bold">$</span>
                    <input
                      type="text"
                      placeholder="Type action command (e.g. Run all tests)..."
                      value={commandInput}
                      onChange={(e) => setCommandInput(e.target.value)}
                      disabled={isExecutingCommand}
                      className="
                        w-full
                        rounded-xl
                        border
                        border-white/10
                        bg-white/[0.02]
                        py-2.5
                        pl-7
                        pr-4
                        text-xs
                        text-white
                        placeholder-white/20
                        focus:outline-none
                        focus:border-indigo-500/50
                        disabled:opacity-50
                      "
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isExecutingCommand || !commandInput.trim()}
                    className="
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      rounded-xl
                      bg-indigo-500
                      px-5
                      py-2.5
                      text-xs
                      font-semibold
                      text-white
                      shadow-md
                      hover:bg-indigo-600
                      disabled:opacity-40
                      transition-all
                      cursor-pointer
                    "
                  >
                    <Zap className="h-3.5 w-3.5" />
                    Execute
                  </button>
                </div>
              </form>

              {/* Suggested actions */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase tracking-wider text-[var(--subtle-foreground)]">Suggested:</span>
                {[
                  { text: "Run all tests", agent: "testing" },
                  { text: "Explain current architecture", agent: "architecture" },
                  { text: "Review backend security", agent: "security" },
                  { text: "Deploy latest build", agent: "deployment" }
                ].map((s) => (
                  <button
                    key={s.text}
                    type="button"
                    onClick={() => {
                      setCommandInput(s.text);
                      setSelectedTargetAgent(s.agent);
                    }}
                    disabled={isExecutingCommand}
                    className="
                      rounded-lg
                      border
                      border-white/5
                      bg-white/[0.03]
                      px-2.5
                      py-1
                      text-[10px]
                      text-[var(--foreground-secondary)]
                      hover:border-indigo-500/30
                      hover:text-indigo-400
                      transition-all
                      cursor-pointer
                      disabled:opacity-40
                    "
                  >
                    {s.text}
                  </button>
                ))}
              </div>
            </div>

            {/* Agents */}
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {agents.map((agent, index) => {
                const Icon = AGENT_ICONS[agent.id] || BrainCircuit;
                const isActive = agent.status !== "Waiting" && agent.status !== "Completed" && agent.status !== "Passed" && agent.status !== "Deployed";

                return (
                  <motion.article
                    key={agent.name}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.15 + index * 0.06,
                    }}
                    onClick={() => selectAgent(agent)}
                    className="
                      group 
                      rounded-2xl 
                      border 
                      border-[var(--border)] 
                      bg-[var(--surface-hover)] 
                      p-4 
                      transition-all 
                      duration-300 
                      hover:-translate-y-1 
                      hover:border-indigo-400/20
                      hover:bg-[var(--surface)]
                      hover:shadow-[0_0_20px_rgba(99,102,241,0.08)]
                      cursor-pointer
                    "
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-indigo-500 group-hover:border-indigo-400/30 transition-all">
                        <Icon className="h-4 w-4" />
                      </div>

                      <div className="flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                        <CircleDot className={`h-3 w-3 ${isActive ? 'text-indigo-400 animate-pulse' : 'text-slate-500'}`} />
                        {agent.status}
                      </div>
                    </div>

                    <h3 className="mt-4 text-xs font-semibold text-[var(--foreground)]">
                      {agent.name}
                    </h3>

                    <p className="mt-1 text-[10px] text-[var(--muted-foreground)] truncate">
                      {agent.description}
                    </p>

                    <div className="mt-5">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[9px] uppercase tracking-wider text-[var(--subtle-foreground)]">
                          Progress
                        </span>

                        <span className="text-[9px] font-medium text-[var(--muted-foreground)]">
                          {agent.progress}%
                        </span>
                      </div>

                      <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.06]">
                        <motion.div
                          animate={{ width: `${agent.progress}%` }}
                          transition={{
                            duration: 0.5,
                            ease: "easeOut",
                          }}
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400"
                        />
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Pipeline summary */}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                <p className="text-[9px] uppercase tracking-[0.15em] text-[var(--subtle-foreground)]">
                  Pipeline
                </p>
                <p className="mt-2 text-xs font-semibold text-[var(--foreground)]">
                  Development
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
                <p className="text-[9px] uppercase tracking-[0.15em] text-[var(--subtle-foreground)]">
                  Current Task
                </p>
                <p className="mt-2 truncate text-xs font-semibold text-[var(--foreground)]">
                  {isExecutingCommand ? "Executing User Console Script" : "Building Application"}
                </p>
              </div>

              <div className="rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.04] p-4">
                <p className="text-[9px] uppercase tracking-[0.15em] text-[var(--subtle-foreground)]">
                  Overall Progress
                </p>
                <p className="mt-2 text-xs font-semibold text-cyan-500">
                  {getOverallProgress()}% Complete
                </p>
              </div>
            </div>
          </motion.section>

          {/* Activity panel */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.2 }}
            className="h-fit rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_20px_70px_var(--shadow)] backdrop-blur-2xl"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
                <Terminal className="h-4 w-4" />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-[var(--foreground)]">
                  Live Activity
                </h2>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  Agent execution stream
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <AnimatePresence initial={false}>
                {activities.slice(0, 6).map((item, index) => (
                  <motion.div
                    key={`${item.text}-${item.timestamp.getTime()}`}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    className="relative flex gap-3"
                  >
                    {index !== Math.min(activities.length, 6) - 1 && (
                      <div className="absolute left-[7px] top-4 h-[calc(100%+8px)] w-px bg-[var(--border)]" />
                    )}

                    <div className="relative z-10 mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-cyan-400/30 bg-[var(--background)]">
                      {index === 0 && (
                        <span className="absolute inset-0 animate-ping rounded-full bg-cyan-400/30" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs leading-5 text-[var(--foreground-secondary)] font-medium">
                        {item.text}
                      </p>

                      <p className="mt-1 text-[9px] text-[var(--subtle-foreground)]">
                        {item.time}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Security */}
            <div className="mt-7 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.04] p-4">
              <div className="flex items-center gap-2">
                <LockKeyhole className="h-3.5 w-3.5 text-emerald-500" />

                <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-emerald-500">
                  Secure Pipeline
                </p>
              </div>

              <p className="mt-2 text-[10px] leading-5 text-[var(--muted-foreground)]">
                Security checks and validation run throughout the engineering
                workflow.
              </p>
            </div>

            {/* Completion */}
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] px-3 py-2.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />

              <span className="text-[10px] text-[var(--muted-foreground)] font-medium">
                Agents coordinating normally
              </span>
            </div>
          </motion.aside>
        </div>

        {/* Footer actions */}
        <div className="mt-8 flex justify-end">
          <Link
            to="/dashboard/project"
            className="
              group
              inline-flex
              items-center
              gap-2
              rounded-xl
              bg-gradient-to-r
              from-indigo-500
              via-purple-500
              to-blue-500
              px-5
              py-3
              text-sm
              font-semibold
              text-white
              shadow-[0_0_25px_rgba(99,102,241,0.18)]
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:shadow-[0_0_35px_rgba(99,102,241,0.35)]
            "
          >
            View Project Overview
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* Agent Detail Modal */}
      <AnimatePresence>
        {selectedAgent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => selectAgent(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.3 }}
              className="
                relative
                w-full
                max-w-md
                overflow-hidden
                rounded-3xl
                border
                border-indigo-500/20
                bg-[var(--surface-solid)]
                p-6
                shadow-[0_20px_60px_rgba(99,102,241,0.25)]
                backdrop-blur-2xl
                z-10
              "
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/10">
                    {(() => {
                      const Icon = AGENT_ICONS[selectedAgent.id] || BrainCircuit;
                      return <Icon className="h-5 w-5" />;
                    })()}
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[var(--foreground)]">
                      {selectedAgent.name}
                    </h3>
                    <p className="text-[11px] text-[var(--muted-foreground)]">
                      {selectedAgent.description}
                    </p>
                  </div>
                </div>
                
                {/* Status indicator */}
                <span className="
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-full
                  border
                  border-indigo-400/20
                  bg-indigo-400/10
                  px-2.5
                  py-1
                  text-[9px]
                  font-semibold
                  text-indigo-400
                ">
                  <span className={`h-1.5 w-1.5 rounded-full bg-indigo-400 ${selectedAgent.status !== 'Waiting' && selectedAgent.status !== 'Completed' && selectedAgent.status !== 'Passed' && selectedAgent.status !== 'Deployed' ? 'animate-pulse' : ''}`} />
                  {selectedAgent.status}
                </span>
              </div>

              {/* Details body */}
              <div className="mt-5 space-y-4">
                <div>
                  <span className="text-[9px] uppercase tracking-wider text-[var(--subtle-foreground)]">
                    Current Task
                  </span>
                  <p className="mt-1 text-xs text-[var(--foreground)] leading-5">
                    {selectedAgent.currentTask}
                  </p>
                </div>

                {selectedAgent.status !== "Waiting" && selectedAgent.status !== "Completed" && selectedAgent.status !== "Passed" && selectedAgent.status !== "Deployed" && (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[9px] uppercase tracking-wider text-[var(--subtle-foreground)]">
                        Task Progress
                      </span>
                      <span className="text-[10px] text-[var(--foreground)]">
                        {selectedAgent.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" 
                        style={{ width: `${selectedAgent.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <span className="text-[9px] uppercase tracking-wider text-[var(--subtle-foreground)]">
                    Last Action
                  </span>
                  <p className="mt-1 text-xs text-[var(--foreground-secondary)] leading-5">
                    {selectedAgent.lastAction}
                  </p>
                </div>

                {selectedAgent.filesAffected.length > 0 && (
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-[var(--subtle-foreground)]">
                      Files / Components Affected
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {selectedAgent.filesAffected.map((file) => (
                        <span 
                          key={file} 
                          className="rounded bg-black/30 px-2 py-0.5 font-mono text-[9px] text-cyan-400 border border-white/[0.02]"
                        >
                          {file}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedAgent.recentActivity.length > 0 && (
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-[var(--subtle-foreground)]">
                      Recent Activity Log
                    </span>
                    <ul className="mt-2 space-y-1.5">
                      {selectedAgent.recentActivity.map((act, i) => (
                        <li key={i} className="text-[11px] text-[var(--muted-foreground)] flex items-start gap-1.5">
                          <span className="mt-1.5 h-1 w-1 rounded-full bg-indigo-500/50" />
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Close button */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => selectAgent(null)}
                  className="
                    rounded-xl
                    bg-indigo-500
                    px-4
                    py-2
                    text-xs
                    font-semibold
                    text-white
                    hover:bg-indigo-600
                    transition-all
                    cursor-pointer
                  "
                >
                  Close Panel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}