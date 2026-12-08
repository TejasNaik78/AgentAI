import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Code2,
  Database,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  Plus,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Terminal,
  TestTube2,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

const projects = [
  {
    name: "Internship Management System",
    description: "AI-powered platform for managing internships and students.",
    status: "Building",
    progress: 68,
    updated: "12 min ago",
  },
  {
    name: "AI Learning Platform",
    description: "Personalized learning platform with intelligent recommendations.",
    status: "Architecture",
    progress: 34,
    updated: "1 hour ago",
  },
  {
    name: "Task Management SaaS",
    description: "Collaborative task management application for teams.",
    status: "Completed",
    progress: 100,
    updated: "Yesterday",
  },
];

const agents = [
  {
    name: "Requirement Agent",
    description: "Analyzing project requirements",
    icon: BrainCircuit,
    status: "Analyzing",
    progress: 82,
  },
  {
    name: "Backend Agent",
    description: "Generating REST APIs",
    icon: Code2,
    status: "Generating",
    progress: 64,
  },
  {
    name: "Database Agent",
    description: "Designing PostgreSQL schema",
    icon: Database,
    status: "Generating",
    progress: 48,
  },
  {
    name: "Security Agent",
    description: "Scanning application security",
    icon: ShieldCheck,
    status: "Scanning",
    progress: 91,
  },
  {
    name: "Testing Agent",
    description: "Generating automated tests",
    icon: TestTube2,
    status: "Testing",
    progress: 57,
  },
  {
    name: "Deployment Agent",
    description: "Preparing production environment",
    icon: Rocket,
    status: "Waiting",
    progress: 38,
  },
];

const activities = [
  {
    title: "Database schema generated",
    project: "Internship Management System",
    time: "8 min ago",
    icon: Database,
  },
  {
    title: "Security analysis started",
    project: "Internship Management System",
    time: "15 min ago",
    icon: ShieldCheck,
  },
  {
    title: "Architecture approved",
    project: "AI Learning Platform",
    time: "1 hour ago",
    icon: GitBranch,
  },
  {
    title: "Project deployment completed",
    project: "Task Management SaaS",
    time: "Yesterday",
    icon: Rocket,
  },
];

const stats = [
  {
    label: "Active Projects",
    value: "3",
    change: "+1 this week",
    icon: FolderKanban,
  },
  {
    label: "AI Agents Active",
    value: "6",
    change: "All systems online",
    icon: BrainCircuit,
  },
  {
    label: "Projects Completed",
    value: "12",
    change: "+4 this month",
    icon: CheckCircle2,
  },
  {
    label: "AI Tasks Executed",
    value: "248",
    change: "+32 today",
    icon: Zap,
  },
];

const sidebarItems = [
  {
    label: "Overview",
    icon: LayoutDashboard,
    active: true,
  },
  {
    label: "Projects",
    icon: FolderKanban,
  },
  {
    label: "AI Agents",
    icon: BrainCircuit,
  },
  {
    label: "Activity",
    icon: Activity,
  },
];

export default function Dashboard() {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[15%] top-[5%] h-[420px] w-[420px] rounded-full bg-indigo-500/[0.06] blur-[140px]" />
        <div className="absolute right-[10%] top-[35%] h-[380px] w-[380px] rounded-full bg-cyan-500/[0.045] blur-[130px]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-[1600px]">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] px-4 py-6 lg:block">
          {/* Brand */}
          <Link
            to="/"
            className="mb-8 flex items-center gap-3 px-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-400 shadow-[0_0_25px_rgba(99,102,241,0.25)]">
              <Sparkles className="h-4 w-4 text-white" />
            </div>

            <div>
              <p className="text-sm font-semibold">
                Solaraith
              </p>
              <p className="text-[10px] uppercase tracking-[0.15em] text-[var(--subtle-foreground)]">
                AI Engineering
              </p>
            </div>
          </Link>

          {/* Workspace */}
          <div className="mb-6 rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-3">
            <p className="px-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--subtle-foreground)]">
              Workspace
            </p>

            <button
              type="button"
              className="mt-2 flex w-full items-center justify-between rounded-xl px-2 py-2 text-left transition-colors hover:bg-[var(--surface)]"
            >
              <span className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                  <BrainCircuit className="h-4 w-4" />
                </span>

                <span className="text-sm font-medium">
                  Personal
                </span>
              </span>

              <ChevronRight className="h-4 w-4 text-[var(--subtle-foreground)]" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.label}
                  type="button"
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                    item.active
                      ? "bg-indigo-500/10 font-medium text-indigo-500"
                      : "text-[var(--muted-foreground)] hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Bottom Navigation */}
          <div className="absolute bottom-6 w-[calc(16rem-2rem)] space-y-1">
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
            >
              <Users className="h-4 w-4" />
              Team
            </button>

            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
            >
              <Settings className="h-4 w-4" />
              Settings
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          {/* Header */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--background)]/80 px-5 backdrop-blur-xl sm:px-8">
            <div>
              <p className="text-xs text-[var(--muted-foreground)]">
                Workspace
              </p>
              <h1 className="text-sm font-semibold sm:text-base">
                Engineering Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="hidden h-9 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-xs text-[var(--muted-foreground)] transition-all hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)] sm:flex"
              >
                <Search className="h-3.5 w-3.5" />
                Search
                <span className="ml-2 rounded-md border border-[var(--border)] px-1.5 py-0.5 text-[10px]">
                  ⌘ K
                </span>
              </button>

              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
              >
                <Activity className="h-4 w-4" />
              </button>

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 text-xs font-semibold text-white">
                R
              </div>
            </div>
          </header>

          <div className="px-5 py-8 sm:px-8 lg:px-10">
            {/* Welcome */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end"
            >
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-cyan-500">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
                  AI Engineering Core Online
                </div>

                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  Build something{" "}
                  <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 bg-clip-text text-transparent">
                    extraordinary.
                  </span>
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
                  Manage your projects and let specialized AI agents
                  handle the engineering lifecycle.
                </p>
              </div>

              <Link
                to="/dashboard/new"
                className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(99,102,241,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_40px_rgba(99,102,241,0.35)]"
              >
                <Plus className="h-4 w-4" />
                New Project
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            {/* Stats */}
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat, index) => {
                const Icon = stat.icon;

                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.07,
                    }}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_10px_40px_var(--shadow)] backdrop-blur-xl"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          {stat.label}
                        </p>

                        <p className="mt-2 text-2xl font-semibold tracking-tight">
                          {stat.value}
                        </p>
                      </div>

                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-400/10 bg-indigo-500/10 text-indigo-500">
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>

                    <p className="mt-3 text-[11px] text-emerald-500">
                      {stat.change}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* Main Grid */}
            <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
              {/* Recent Projects */}
              <motion.section
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_10px_40px_var(--shadow)] backdrop-blur-xl sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold">
                      Recent Projects
                    </h3>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      Continue where you left off.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="text-xs font-medium text-indigo-500 hover:text-indigo-400"
                  >
                    View all
                  </button>
                </div>

                <div className="mt-5 space-y-3">
                  {projects.map((project) => (
                    <motion.div
                      key={project.name}
                      whileHover={{ x: 3 }}
                      className="group rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-4 transition-all duration-300 hover:border-indigo-400/20"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                              <FolderKanban className="h-4 w-4" />
                            </div>

                            <div className="min-w-0">
                              <h4 className="truncate text-sm font-semibold">
                                {project.name}
                              </h4>

                              <p className="mt-0.5 truncate text-xs text-[var(--muted-foreground)]">
                                {project.description}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                              project.status === "Completed"
                                ? "bg-emerald-500/10 text-emerald-500"
                                : "bg-indigo-500/10 text-indigo-500"
                            }`}
                          >
                            {project.status}
                          </span>

                          <span className="text-[10px] text-[var(--subtle-foreground)]">
                            {project.updated}
                          </span>

                          <ChevronRight className="h-4 w-4 text-[var(--subtle-foreground)] transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.07]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 transition-all"
                            style={{
                              width: `${project.progress}%`,
                            }}
                          />
                        </div>

                        <span className="w-9 text-right text-[10px] text-[var(--muted-foreground)]">
                          {project.progress}%
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.section>

              {/* Activity */}
              <motion.section
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28 }}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_10px_40px_var(--shadow)] backdrop-blur-xl sm:p-6"
              >
                <div>
                  <h3 className="text-base font-semibold">
                    Recent Activity
                  </h3>

                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Latest engineering events.
                  </p>
                </div>

                <div className="mt-6 space-y-5">
                  {activities.map((activity, index) => {
                    const Icon = activity.icon;

                    return (
                      <div
                        key={`${activity.title}-${index}`}
                        className="relative flex gap-3"
                      >
                        {index !== activities.length - 1 && (
                          <div className="absolute left-4 top-9 h-[calc(100%+1rem)] w-px bg-[var(--border)]" />
                        )}

                        <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-hover)] text-indigo-500">
                          <Icon className="h-3.5 w-3.5" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-medium">
                            {activity.title}
                          </p>

                          <p className="mt-1 truncate text-[10px] text-[var(--muted-foreground)]">
                            {activity.project}
                          </p>

                          <p className="mt-1 text-[10px] text-[var(--subtle-foreground)]">
                            {activity.time}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            </div>

            {/* AI Agents */}
            <motion.section
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_10px_40px_var(--shadow)] backdrop-blur-xl sm:p-6"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold">
                      AI Engineering Team
                    </h3>

                    <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-1 text-[9px] font-medium text-emerald-500">
                      <CircleDot className="h-2.5 w-2.5" />
                      6 Online
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Specialized agents working across your projects.
                  </p>
                </div>

                <Link
                  to="/agents"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-500 hover:text-indigo-400"
                >
                  Open command center
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {agents.map((agent, index) => {
                  const Icon = agent.icon;

                  return (
                    <motion.div
                      key={agent.name}
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                          <Icon className="h-4 w-4" />
                        </div>

                        <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider text-[var(--muted-foreground)]">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              index === 5
                                ? "bg-amber-400"
                                : "animate-pulse bg-cyan-400"
                            }`}
                          />
                          {agent.status}
                        </span>
                      </div>

                      <h4 className="mt-4 text-sm font-semibold">
                        {agent.name}
                      </h4>

                      <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                        {agent.description}
                      </p>

                      <div className="mt-4">
                        <div className="mb-2 flex items-center justify-between text-[9px] uppercase tracking-wider text-[var(--subtle-foreground)]">
                          <span>Progress</span>
                          <span>{agent.progress}%</span>
                        </div>

                        <div className="h-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.07]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{
                              width: `${agent.progress}%`,
                            }}
                            transition={{
                              duration: 1,
                              delay: 0.5 + index * 0.08,
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400"
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.section>

            {/* Quick Start */}
            <motion.section
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42 }}
              className="mt-6 overflow-hidden rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-indigo-500/[0.08] via-purple-500/[0.05] to-cyan-500/[0.04] p-6"
            >
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-500">
                    <Terminal className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold">
                      Ready to build something new?
                    </p>

                    <p className="mt-1 max-w-xl text-xs leading-5 text-[var(--muted-foreground)]">
                      Describe your software idea and let Solaraith
                      coordinate the entire AI engineering workflow.
                    </p>
                  </div>
                </div>

                <Link
                  to="/dashboard/new"
                  className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-500/10 px-5 py-3 text-xs font-semibold text-indigo-500 transition-all hover:bg-indigo-500/15"
                >
                  Start with an idea
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.section>

            {/* Footer */}
            <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] pt-6 text-[10px] text-[var(--subtle-foreground)] sm:flex-row">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3 w-3" />
                Solaraith AI Engineering Platform
              </div>

              <div className="flex items-center gap-4">
                <span>All systems operational</span>

                <span className="flex items-center gap-1.5 text-emerald-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Online
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}