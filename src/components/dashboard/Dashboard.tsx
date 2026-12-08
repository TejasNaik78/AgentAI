import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";


import {
  Activity,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Code2,
  Database,
  FolderKanban,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  TestTube2,
  Trash2,
  Zap,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useDashboardStore } from "../../store/dashboardStore";
import Modal from "../common/Modal";

const AGENT_ICONS: Record<string, typeof BrainCircuit> = {
  requirement: BrainCircuit,
  architecture: BrainCircuit,
  frontend: Code2,
  backend: Code2,
  database: Database,
  testing: TestTube2,
  code_review: ShieldCheck,
  devops: Rocket,
};

export default function Dashboard() {
  const stats = useDashboardStore((state) => state.stats);
  const projects = useDashboardStore((state) => state.projects);
  const agents = useDashboardStore((state) => state.agents);
  const activities = useDashboardStore((state) => state.activities);
  const deleteProject = useDashboardStore(
    (state) => state.deleteProject,
  );
  const isBackendOnline = useDashboardStore(
    (state) => state.isBackendOnline,
  );

  const selectedAgent = useDashboardStore(
    (state) => state.selectedAgent,
  );

  const selectAgent = useDashboardStore(
    (state) => state.selectAgent,
  );

  const [projectToDelete, setProjectToDelete] = useState<string | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const projectPendingDeletion = projectToDelete
    ? projects.find((project) => project.id === projectToDelete)
    : null;

  const openProject = (projectId: string) => {
    sessionStorage.setItem(
      "solaraith_selected_project_id",
      projectId,
    );
  };

  const requestProjectDeletion = (projectId: string) => {
    setDeleteError("");
    setProjectToDelete(projectId);
  };

  const closeDeleteModal = () => {
    if (!isDeleting) {
      setProjectToDelete(null);
      setDeleteError("");
    }
  };

  const confirmProjectDeletion = async () => {
    if (!projectToDelete || isDeleting) {
      return;
    }

    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteProject(projectToDelete);
      setProjectToDelete(null);
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Failed to delete project.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    const unsubscribe =
      useDashboardStore.getState().startSimulation();

    return () => unsubscribe();
  }, []);


  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] pb-12">
      <div className="relative min-w-0 flex-1 overflow-hidden">
          {/* Ambient Glow */}
          <div
            className="
              pointer-events-none
              absolute
              left-1/4
              top-0
              h-[400px]
              w-[400px]
              rounded-full
              bg-indigo-500/[0.06]
              blur-[140px]
            "
          />

          <div className="relative mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-10">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="
                relative
                flex
                flex-col
                gap-5
                md:flex-row
                md:items-center
                md:justify-between
              "
            >
              <div>
                <div
                  className="
                    mb-3
                    inline-flex
                    items-center
                    gap-2
                    rounded-full
                    border
                    border-indigo-400/15
                    bg-indigo-400/[0.06]
                    px-3
                    py-1.5
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-[0.16em]
                    text-indigo-500
                  "
                >
                  <Sparkles className="h-3 w-3" />
                  AI Engineering Workspace
                </div>

                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl text-[var(--foreground)]">
                  Welcome back.
                </h1>

                <p className="mt-2 text-sm text-[var(--muted-foreground)] sm:text-base">
                  Manage your projects and monitor your AI engineering team.
                </p>
              </div>

              <Link
                to="/dashboard/new"
                className="
                  group
                  inline-flex
                  items-center
                  justify-center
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
                  shadow-[0_0_30px_rgba(99,102,241,0.18)]
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:shadow-[0_0_40px_rgba(99,102,241,0.32)]
                "
              >
                <Plus className="h-4 w-4" />
                New Project
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>

            {/* Stats */}
            <div className="relative mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={FolderKanban}
                label="Total Projects"
                value={stats.totalProjects}
                detail="From your workspace"
                delay={0.05}
              />

              <StatCard
                icon={Activity}
                label="Active Agents"
                value={stats.activeAgentsCount}
                detail={stats.activeAgentsCount > 0 ? "Currently working" : "Idle"}
                delay={0.1}
              />

              <StatCard
                icon={CheckCircle2}
                label="Completed Tasks"
                value={stats.completedTasks}
                detail="From workflow tasks"
                delay={0.15}
              />

              <StatCard
                icon={Clock3}
                label="Build Time"
                value={stats.buildTime}
                detail={`Success rate: ${stats.successRate}`}
                delay={0.2}
              />
            </div>

            {/* Main Content */}
            <div
              className="
                relative
                mt-6
                grid
                gap-6
                xl:grid-cols-[minmax(0,1fr)_350px]
              "
            >
              {/* Projects */}
              <motion.section
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="
                  rounded-3xl
                  border
                  border-[var(--border)]
                  bg-[var(--surface)]
                  p-5
                  shadow-[0_20px_70px_var(--shadow)]
                  backdrop-blur-2xl
                  sm:p-6
                "
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-[var(--foreground)]">
                      Recent Projects
                    </h2>

                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      Your latest AI-generated applications
                    </p>
                  </div>

                  <Link
                    to="/dashboard/new"
                    className="
                      hidden
                      items-center
                      gap-1
                      text-xs
                      font-medium
                      text-indigo-500
                      transition-colors
                      hover:text-indigo-400
                      sm:flex
                    "
                  >
                    Create project
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-5 space-y-3">
                  {projects.map((project, index) => (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.45,
                        delay: 0.2 + index * 0.08,
                      }}
                      className="
                        group
                        rounded-2xl
                        border
                        border-[var(--border)]
                        bg-[var(--surface-hover)]
                        p-4
                        transition-all
                        duration-300
                        hover:-translate-y-0.5
                        hover:border-indigo-400/20
                        hover:shadow-[0_4px_25px_rgba(99,102,241,0.06)]
                      "
                    >
                      <div
                        className="
                          flex
                          flex-col
                          gap-4
                          sm:flex-row
                          sm:items-center
                          sm:justify-between
                        "
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className="
                              flex
                              h-10
                              w-10
                              shrink-0
                              items-center
                              justify-center
                              rounded-xl
                              border
                              border-[var(--border)]
                              bg-[var(--surface)]
                              text-indigo-500
                            "
                          >
                            <FolderKanban className="h-4 w-4" />
                          </div>

                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-semibold text-[var(--foreground)]">
                              {project.name}
                            </h3>

                            <p className="mt-1 truncate text-xs text-[var(--muted-foreground)]">
                              {project.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 self-start sm:self-auto">
                          <StatusBadge status={project.status} />

                          <span className="hidden text-[10px] text-[var(--subtle-foreground)] sm:block">
                            {project.updated}
                          </span>

                          <button
                            type="button"
                            onClick={() => requestProjectDeletion(project.id)}
                            aria-label={`Delete ${project.name}`}
                            title="Delete project"
                            className="
                              inline-flex
                              h-7
                              w-7
                              items-center
                              justify-center
                              rounded-lg
                              border
                              border-transparent
                              text-[var(--muted-foreground)]
                              transition-colors
                              hover:border-rose-400/20
                              hover:bg-rose-400/10
                              hover:text-rose-400
                            "
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Active Agent Log */}
                      {project.status !== "Completed" && (
                        <div className="mt-3 rounded-xl bg-[var(--surface)] p-2.5 text-xs border border-[var(--border)]">
                          <div className="flex items-center gap-2 text-[10px] font-semibold text-indigo-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
                            Active Agent: {project.currentAgent}
                          </div>
                          <p className="mt-1 text-[11px] text-[var(--muted-foreground)] truncate">
                            {project.lastActivity}
                          </p>
                        </div>
                      )}

                      <div className="mt-4">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-[9px] uppercase tracking-[0.14em] text-[var(--subtle-foreground)]">
                            Build Progress
                          </span>

                          <span className="text-[10px] font-medium text-[var(--muted-foreground)]">
                            {project.progress}%
                          </span>
                        </div>

                        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface)]">
                          <motion.div
                            animate={{
                              width: `${project.progress}%`,
                            }}
                            transition={{
                              duration: 0.5,
                              ease: "easeOut",
                            }}
                            className="
                              h-full
                              rounded-full
                              bg-gradient-to-r
                              from-indigo-500
                              via-purple-500
                              to-cyan-400
                            "
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex justify-end">
                        <Link
                          to="/dashboard/project"
                          onClick={() => openProject(project.id)}
                          className="
                            inline-flex
                            items-center
                            gap-1.5
                            rounded-xl
                            border
                            border-white/5
                            bg-white/[0.02]
                            px-3
                            py-1.5
                            text-[11px]
                            font-semibold
                            text-[var(--foreground-secondary)]
                            transition-all
                            hover:border-indigo-400/20
                            hover:bg-indigo-400/5
                            hover:text-indigo-400
                          "
                        >
                          Open Project
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </motion.article>
                  ))}
                </div>

                {/* Project Overview Link */}
                <Link
                  to="/dashboard/project"
                  onClick={() => {
                    const latestProject = projects[0];

                    if (latestProject) {
                      openProject(latestProject.id);
                    }
                  }}
                  className="
                    group
                    mt-5
                    flex
                    w-full
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    border
                    border-[var(--border)]
                    bg-[var(--surface-hover)]
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    text-[var(--foreground-secondary)]
                    transition-all
                    duration-300
                    hover:-translate-y-0.5
                    hover:border-indigo-400/20
                    hover:text-indigo-500
                  "
                >
                  View Project Overview
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </motion.section>

              {/* Agent Overview */}
              <motion.section
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.6,
                  delay: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="
                  rounded-3xl
                  border
                  border-[var(--border)]
                  bg-[var(--surface)]
                  p-5
                  shadow-[0_20px_70px_var(--shadow)]
                  backdrop-blur-2xl
                "
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-[var(--foreground)]">
                      AI Engineering Team
                    </h2>

                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      Current agent status
                    </p>
                  </div>

                  <div className={`flex items-center gap-1.5 text-[10px] ${isBackendOnline ? "text-emerald-500" : "text-rose-500"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${isBackendOnline ? "animate-pulse bg-emerald-400" : "bg-rose-400"}`} />
                    {isBackendOnline ? "Online" : "Offline"}
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  {agents.map((agent) => {
                    const Icon = AGENT_ICONS[agent.id] || BrainCircuit;
                    const isActive = agent.status === "Running";

                    return (
                      <button
                        key={agent.name}
                        onClick={() => selectAgent(agent)}
                        className="
                          flex
                          w-full
                          items-center
                          justify-between
                          rounded-xl
                          border
                          border-transparent
                          bg-[var(--surface-hover)]
                          px-3
                          py-3
                          text-left
                          transition-all
                          duration-300
                          hover:border-indigo-400/20
                          hover:bg-[var(--surface)]
                          hover:shadow-[0_0_15px_rgba(99,102,241,0.06)]
                          cursor-pointer
                        "
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`
                              flex
                              h-8
                              w-8
                              items-center
                              justify-center
                              rounded-lg
                              bg-indigo-500/10
                              text-indigo-500
                              ${isActive ? "ring-1 ring-indigo-500/30" : ""}
                            `}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </div>

                          <span className="text-xs font-medium text-[var(--foreground)]">
                            {agent.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`
                              h-1.5
                              w-1.5
                              rounded-full
                              ${
                                agent.status === "Waiting"
                                  ? "bg-slate-500"
                                  : agent.status === "Completed" || agent.status === "Failed"
                                    ? "bg-emerald-400"
                                    : "animate-pulse bg-indigo-400"
                              }
                            `}
                          />

                          <span className="text-[9px] text-[var(--muted-foreground)]">
                            {agent.status}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <Link
                  to="/dashboard/agents"
                  className="
                    mt-4
                    flex
                    w-full
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    border
                    border-[var(--border)]
                    bg-[var(--surface-hover)]
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    text-[var(--foreground-secondary)]
                    transition-all
                    duration-300
                    hover:-translate-y-0.5
                    hover:border-indigo-400/20
                    hover:text-indigo-500
                  "
                >
                  Open Command Center
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </motion.section>
            </div>

            {/* Activity */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 0.25,
              }}
              className="
                relative
                mt-6
                rounded-3xl
                border
                border-[var(--border)]
                bg-[var(--surface)]
                p-5
                shadow-[0_20px_70px_var(--shadow)]
                backdrop-blur-2xl
                sm:p-6
              "
            >
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex
                    h-9
                    w-9
                    items-center
                    justify-center
                    rounded-xl
                    bg-cyan-500/10
                    text-cyan-500
                  "
                >
                  <Activity className="h-4 w-4" />
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-[var(--foreground)]">
                    Recent Activity
                  </h2>

                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                    Latest actions from your engineering team
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                <AnimatePresence initial={false}>
                  {activities.slice(0, 4).map((activity) => {
                    const Icon = activity.agentId ? (AGENT_ICONS[activity.agentId] || Activity) : Activity;

                    return (
                      <motion.div
                        key={`${activity.text}-${activity.timestamp.getTime()}`}
                        initial={{ opacity: 0, y: -15, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="
                          flex
                          items-center
                          gap-3
                          rounded-2xl
                          border
                          border-[var(--border)]
                          bg-[var(--surface-hover)]
                          p-4
                          hover:border-indigo-400/20
                          transition-all
                          duration-300
                        "
                      >
                        <div
                          className="
                            flex
                            h-9
                            w-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            bg-indigo-500/10
                            text-indigo-500
                          "
                        >
                          <Icon className="h-4 w-4" />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs leading-5 text-[var(--foreground-secondary)] font-medium">
                            {activity.text}
                          </p>

                          <p className="mt-1 text-[9px] text-[var(--subtle-foreground)]">
                            {activity.time}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.section>

            {/* Quick Start */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.3,
              }}
              className="
                relative
                mt-6
                overflow-hidden
                rounded-3xl
                border
                border-indigo-400/15
                bg-gradient-to-r
                from-indigo-500/[0.08]
                via-purple-500/[0.05]
                to-cyan-500/[0.06]
                p-6
              "
            >
              <div
                className="
                  pointer-events-none
                  absolute
                  -right-20
                  -top-20
                  h-48
                  w-48
                  rounded-full
                  bg-indigo-500/10
                  blur-3xl
                "
              />

              <div
                className="
                  relative
                  flex
                  flex-col
                  gap-5
                  sm:flex-row
                  sm:items-center
                  sm:justify-between
                "
              >
                <div>
                  <div className="flex items-center gap-2 text-indigo-500">
                    <Zap className="h-4 w-4" />

                    <span className="text-[10px] font-semibold uppercase tracking-[0.15em]">
                      Start Building
                    </span>
                  </div>

                  <h2 className="mt-2 text-lg font-semibold text-[var(--foreground)]">
                    Have a new software idea?
                  </h2>

                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Describe it and let your AI engineering team take over.
                  </p>
                </div>

                <Link
                  to="/dashboard/new"
                  className="
                    inline-flex
                    shrink-0
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    bg-[var(--foreground)]
                    px-5
                    py-3
                    text-xs
                    font-semibold
                    text-[var(--background)]
                    transition-all
                    duration-300
                    hover:-translate-y-0.5
                    hover:opacity-90
                  "
                >
                  Create Project
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>
          </div>
      </div>

      <Modal
        isOpen={Boolean(projectPendingDeletion)}
        onClose={closeDeleteModal}
        title="Delete project?"
        description="This action cannot be undone."
        size="sm"
        closeOnOverlayClick={!isDeleting}
        showCloseButton={!isDeleting}
      >
        {deleteError && (
          <p className="mb-4 rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-xs text-rose-300">
            {deleteError}
          </p>
        )}

        <p className="text-sm text-white/70">
          {projectPendingDeletion?.name || "This project"}
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={closeDeleteModal}
            disabled={isDeleting}
            className="rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmProjectDeletion}
            disabled={isDeleting}
            className="rounded-lg bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>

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
                  <span className={`h-1.5 w-1.5 rounded-full bg-indigo-400 ${selectedAgent.status === "Running" ? "animate-pulse" : ""}`} />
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

                {selectedAgent.status === "Running" && (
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

function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  delay,
}: {
  icon: typeof FolderKanban;
  label: string;
  value: string | number;
  detail: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay,
      }}
      className="
        rounded-2xl
        border
        border-[var(--border)]
        bg-[var(--surface)]
        p-5
        shadow-[0_12px_45px_var(--shadow)]
        backdrop-blur-xl
        hover:border-indigo-400/20
        transition-all
        duration-300
      "
    >
      <div className="flex items-center justify-between">
        <div
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
            bg-indigo-500/10
            text-indigo-500
          "
        >
          <Icon className="h-4 w-4" />
        </div>

        <span className="text-[9px] uppercase tracking-wider text-[var(--subtle-foreground)] flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live
        </span>
      </div>

      <motion.p
        key={value}
        initial={{ opacity: 0.6, y: -2 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mt-5 text-2xl font-semibold tracking-tight text-[var(--foreground)]"
      >
        {value}
      </motion.p>

      <p className="mt-1 text-xs font-medium text-[var(--foreground-secondary)]">
        {label}
      </p>

      <p className="mt-1 text-[10px] text-[var(--muted-foreground)]">
        {detail}
      </p>
    </motion.div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const completed = status === "Completed";
  const testing = status === "Testing";

  return (
    <span
      className={`
        inline-flex
        items-center
        gap-1.5
        rounded-full
        border
        px-2.5
        py-1
        text-[9px]
        font-medium
        ${
          completed
            ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-500"
            : testing
              ? "border-amber-400/20 bg-amber-400/10 text-amber-500"
              : "border-indigo-400/20 bg-indigo-400/10 text-indigo-500"
        }
      `}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}