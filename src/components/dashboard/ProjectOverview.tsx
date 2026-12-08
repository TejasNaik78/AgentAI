import WorkflowArtifacts from "./WorkflowArtifacts";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

import { useDashboardStore } from "../../store/dashboardStore";

import { getProjects } from "../../services/projectService";

import {
  createWorkflow,
  getAiGenerationActivity,
  getWorkflowTasks,
  getWorkflows,
  retryWorkflow,
  startWorkflow,
} from "../../services/workflowService";

import type { Project as ApiProject } from "../../types/project";

import type {
  WorkflowRun,
  WorkflowTask,
  TaskStage,
  TaskStatus,
  AiGenerationActivity,
} from "../../types/workflow";

import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Code2,
  Database,
  GitBranch,
  Rocket,
  ShieldCheck,
  TestTube2,
} from "lucide-react";

import { Link } from "react-router-dom";

type DisplayStatus =
  | "Draft"
  | "Pending"
  | "Running"
  | "Building"
  | "Testing"
  | "Completed"
  | "Failed"
  | "Cancelled";

interface DisplayProject {
  id: string;
  name: string;
  description: string;
  status: DisplayStatus;
  progress: number;
}

function mapProjectStatus(
  status: ApiProject["status"],
): DisplayStatus {
  switch (status) {
    case "DRAFT":
      return "Draft";

    case "PLANNING":
    case "BUILDING":
      return "Building";

    case "TESTING":
      return "Testing";

    case "COMPLETED":
      return "Completed";

    case "FAILED":
      return "Failed";

    default:
      return "Draft";
  }
}

function getInitialProgress(
  status: ApiProject["status"],
): number {
  switch (status) {
    case "DRAFT":
      return 0;

    case "PLANNING":
      return 10;

    case "BUILDING":
      return 50;

    case "TESTING":
      return 80;

    case "COMPLETED":
      return 100;

    case "FAILED":
      return 0;

    default:
      return 0;
  }
}

function mapWorkflowStatus(
  status: WorkflowRun["status"],
): DisplayStatus {
  switch (status) {
    case "PENDING":
      return "Pending";

    case "RUNNING":
      return "Running";

    case "COMPLETED":
      return "Completed";

    case "FAILED":
    case "CANCELLED":
      return "Failed";

    default:
      return "Draft";
  }
}

/**
 * Calculate real workflow progress from WorkflowTask records.
 *
 * COMPLETED = 100% of one task
 * RUNNING   = 50% of one task
 * WAITING   = 0%
 * FAILED    = 0%
 */
function getTaskProgress(
  tasks: WorkflowTask[],
): number {
  if (tasks.length === 0) {
    return 0;
  }

  const completedWeight = tasks.reduce(
    (total, task) => {
      if (task.status === "COMPLETED") {
        return total + 1;
      }

      if (task.status === "RUNNING") {
        return total + 0.5;
      }

      return total;
    },
    0,
  );

  return Math.round(
    (completedWeight / tasks.length) * 100,
  );
}

function getWorkflowProgress(
  workflow: WorkflowRun | null,
  tasks: WorkflowTask[],
): number {
  if (tasks.length > 0) {
    return getTaskProgress(tasks);
  }

  if (!workflow) {
    return 0;
  }

  switch (workflow.status) {
    case "PENDING":
      return 0;

    case "RUNNING":
      return 50;

    case "COMPLETED":
      return 100;

    case "FAILED":
    case "CANCELLED":
      return 0;

    default:
      return 0;
  }
}

function mapTaskStatus(
  status: TaskStatus,
): TaskStatus {
  return status;
}

function getErrorStatus(error: unknown): number | undefined {
  if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    typeof error.status === "number"
  ) {
    return error.status;
  }

  return undefined;
}

function getUserFacingError(
  error: unknown,
  fallback: string,
): string {
  switch (getErrorStatus(error)) {
    case 401:
      return "Your session has expired. Please sign in again.";

    case 403:
      return "You are not authorized to access this workflow.";

    case 404:
      return "The project or workflow could not be found.";

    case 409:
      return error instanceof Error ? error.message : "This workflow cannot start from its current state.";

    case 500:
      return "The workflow service is temporarily unavailable. Please try again.";

    default:
      return fallback;
  }
}

function getTaskDescription(
  stage: TaskStage,
  status: TaskStatus,
): string {
  if (status === "COMPLETED") {
    return `${getStageLabel(stage)} completed successfully`;
  }

  if (status === "RUNNING") {
    switch (stage) {
      case "REQUIREMENT":
        return "Analyzing project requirements";

      case "ARCHITECTURE":
        return "Generating system architecture";

      case "FRONTEND":
        return "Producing frontend deliverables";

      case "BACKEND":
        return "Generating backend services and APIs";

      case "DATABASE":
        return "Designing PostgreSQL database schema";

      case "TESTING":
        return "Generating test deliverables";

      case "CODE_REVIEW":
        return "Reviewing generated source code";

      case "DEVOPS":
        return "Preparing deployment configuration";

      default:
        return "Agent is processing this stage";
    }
  }

  if (status === "FAILED") {
    return `${getStageLabel(stage)} failed`;
  }

  switch (stage) {
    case "REQUIREMENT":
      return "Project requirements awaiting analysis";

    case "ARCHITECTURE":
      return "System architecture awaiting generation";

    case "FRONTEND":
      return "Frontend generation awaiting execution";

    case "BACKEND":
      return "Backend API generation awaiting execution";

    case "DATABASE":
      return "Database schema generation awaiting execution";

    case "TESTING":
      return "Automated testing awaiting execution";

    case "CODE_REVIEW":
      return "Code review awaiting execution";

    case "DEVOPS":
      return "Deployment configuration awaiting execution";

    default:
      return "Waiting for workflow execution";
  }
}

function getStageLabel(
  stage: TaskStage,
): string {
  switch (stage) {
    case "REQUIREMENT":
      return "Requirements";

    case "ARCHITECTURE":
      return "Architecture";

    case "FRONTEND":
      return "Frontend";

    case "BACKEND":
      return "Backend";

    case "DATABASE":
      return "Database";

    case "TESTING":
      return "Testing";

    case "CODE_REVIEW":
      return "Code Review";

    case "DEVOPS":
      return "DevOps";

    default:
      return stage;
  }
}

function getStageIcon(stage: TaskStage) {
  switch (stage) {
    case "REQUIREMENT":
      return CheckCircle2;

    case "ARCHITECTURE":
      return GitBranch;

    case "FRONTEND":
      return Code2;

    case "BACKEND":
      return Code2;

    case "DATABASE":
      return Database;

    case "TESTING":
      return TestTube2;

    case "CODE_REVIEW":
      return ShieldCheck;

    case "DEVOPS":
      return Rocket;

    default:
      return Activity;
  }
}

export default function ProjectOverview() {
  const stats = useDashboardStore(
    (state) => state.stats,
  );

  const [project, setProject] =
    useState<DisplayProject | null>(null);

  const [workflow, setWorkflow] =
    useState<WorkflowRun | null>(null);

  const [tasks, setTasks] = useState<WorkflowTask[]>(
    [],
  );
  const [aiActivity, setAiActivity] = useState<AiGenerationActivity[]>([]);

  const [isLoadingProject, setIsLoadingProject] =
    useState(true);

  const [projectError, setProjectError] =
    useState("");

  const [isStartingWorkflow, setIsStartingWorkflow] =
    useState(false);

  const refreshWorkflowData = async (
    projectId: string,
  ) => {
    const workflows = await getWorkflows(projectId);

    if (workflows.length === 0) {
      setWorkflow(null);
      setTasks([]);
      return;
    }

    const latestWorkflow = [...workflows].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime(),
    )[0];
    const latestTasks = await getWorkflowTasks(
      projectId,
      latestWorkflow.id,
    );

    setWorkflow(latestWorkflow);
    setTasks(latestTasks);
    setProject((current) => {
      if (!current) {
        return current;
      }

      return {
        ...current,
        status: mapWorkflowStatus(latestWorkflow.status),
        progress: getWorkflowProgress(
          latestWorkflow,
          latestTasks,
        ),
      };
    });
  };

  const canCreateWorkflow = !workflow || workflow.status === "COMPLETED" || workflow.status === "FAILED";

  const handleCreateWorkflow = async () => {
    if (!project || !canCreateWorkflow || isStartingWorkflow) return;

    setIsStartingWorkflow(true);
    setProjectError("");
    try {
      await createWorkflow(project.id);
      await refreshWorkflowData(project.id);
    } catch (error) {
      setProjectError(getUserFacingError(error, "Failed to create workflow."));
    } finally {
      setIsStartingWorkflow(false);
    }
  };

  const handleStartWorkflow = async () => {
    if (
      !project ||
      !workflow ||
      isStartingWorkflow ||
      (workflow.status !== "PENDING" && workflow.status !== "FAILED")
    ) {
      return;
    }

    setIsStartingWorkflow(true);
    setProjectError("");

    try {
      const externalAiConsent = workflow.externalAiConsent || window.confirm(
        "Allow Solaraith to send this project's requirements and workflow content to Google Gemini? Choose Cancel to stop without sending project data."
      );
      if (!externalAiConsent) return;
      const launch = workflow.status === "FAILED" ? retryWorkflow : startWorkflow;
      await launch(project.id, workflow.id, externalAiConsent);
      await refreshWorkflowData(project.id);
    } catch (error) {
      setProjectError(
        getUserFacingError(error, workflow.status === "FAILED" ? "Failed to retry workflow." : "Failed to start workflow."),
      );
    } finally {
      setIsStartingWorkflow(false);
    }
  };

  /**
   * Load the authenticated user's real project,
   * latest WorkflowRun and its real WorkflowTask records.
   */
  useEffect(() => {
    let mounted = true;

    const loadProjectAndWorkflow = async () => {
      setIsLoadingProject(true);
      setProjectError("");

      try {
        const projects = await getProjects();

        if (!mounted) {
          return;
        }

        if (!projects.length) {
          setProject(null);
          setWorkflow(null);
          setTasks([]);
          setProjectError("No projects found.");
          return;
        }

        /*
         * For now the overview displays the first real
         * project returned by the authenticated user's
         * Project API.
         */
        const selectedProjectId = sessionStorage.getItem(
  "solaraith_selected_project_id",
);

const backendProject =
  projects.find((p) => p.id === selectedProjectId) ||
  projects[0];

let backendWorkflow: WorkflowRun | null = null;
let backendTasks: WorkflowTask[] = [];

        try {
          const workflows = await getWorkflows(
            backendProject.id,
          );

          if (workflows.length > 0) {
            /*
             * Use the most recently updated workflow.
             */
            backendWorkflow = [...workflows].sort(
              (a, b) =>
                new Date(b.updatedAt).getTime() -
                new Date(a.updatedAt).getTime(),
            )[0];

            /*
             * Load the actual WorkflowTask records.
             */
            backendTasks = await getWorkflowTasks(
              backendProject.id,
              backendWorkflow.id,
            );
          }
        } catch (workflowError) {
          console.error(
            "Failed to load workflow/tasks:",
            workflowError,
          );
        }

        if (!mounted) {
          return;
        }

        setWorkflow(backendWorkflow);
        setTasks(backendTasks);

        const displayStatus = backendWorkflow
          ? mapWorkflowStatus(backendWorkflow.status)
          : mapProjectStatus(backendProject.status);

        const progress = getWorkflowProgress(
          backendWorkflow,
          backendTasks,
        );

        setProject({
          id: backendProject.id,
          name: backendProject.name,
          description:
            backendProject.description ||
            "No project description available.",
          status: displayStatus,
          progress:
            backendWorkflow || backendTasks.length > 0
              ? progress
              : getInitialProgress(
                  backendProject.status,
                ),
        });
      } catch (error) {
        if (!mounted) {
          return;
        }

        setProjectError(
          getUserFacingError(error, "Failed to load project."),
        );
      } finally {
        if (mounted) {
          setIsLoadingProject(false);
        }
      }
    };

    loadProjectAndWorkflow();

    return () => {
      mounted = false;
    };
  }, []);

  /**
   * Poll the real WorkflowRun and WorkflowTask records only while the
   * workflow is executing. A timeout scheduled after each completed refresh
   * prevents overlapping status cycles when the API is slow.
   */
  useEffect(() => {
    if (
      !project?.id ||
      !workflow ||
      workflow.status !== "RUNNING"
    ) {
      return;
    }

    let cancelled = false;
    let timeoutId: number | undefined;

    const refreshWorkflow = async () => {
      try {
        const workflows = await getWorkflows(
          project.id,
        );

        if (cancelled || workflows.length === 0) {
          return;
        }

        const latestWorkflow = [...workflows].sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() -
            new Date(a.updatedAt).getTime(),
        )[0];

        if (cancelled) {
          return;
        }

        const latestTasks = await getWorkflowTasks(
          project.id,
          latestWorkflow.id,
        );

        if (cancelled) {
          return;
        }

        setWorkflow(latestWorkflow);
        setTasks(latestTasks);

        setProject((current) => {
          if (!current) {
            return current;
          }

          return {
            ...current,
            status: mapWorkflowStatus(
              latestWorkflow.status,
            ),
            progress: getWorkflowProgress(
              latestWorkflow,
              latestTasks,
            ),
          };
        });
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to refresh workflow status:", error);
        }
      } finally {
        if (!cancelled) {
          timeoutId = window.setTimeout(
            refreshWorkflow,
            2000,
          );
        }
      }
    };

    timeoutId = window.setTimeout(refreshWorkflow, 2000);

    return () => {
      cancelled = true;
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [project?.id, workflow?.id, workflow?.status]);

  // Load actual persisted provider events. While a workflow runs, refresh after
  // each response so no simulated request or token counts appear in the UI.
  useEffect(() => {
    if (!project?.id || !workflow?.id) {
      setAiActivity([]);
      return;
    }
    let cancelled = false;
    let timeoutId: number | undefined;
    const refresh = async () => {
      try {
        const events = await getAiGenerationActivity(project.id, workflow.id);
        if (!cancelled) setAiActivity(events);
      } catch (error) {
        if (!cancelled) console.error("Failed to refresh AI generation activity:", error);
      } finally {
        if (!cancelled && workflow.status === "RUNNING") {
          timeoutId = window.setTimeout(refresh, 2000);
        }
      }
    };
    void refresh();
    return () => {
      cancelled = true;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [project?.id, workflow?.id, workflow?.status]);

  /**
   * Find a real WorkflowTask by stage.
   */
  const getTaskForStage = (
    stage: TaskStage,
  ): WorkflowTask | undefined => {
    return tasks.find(
      (task) => task.stage === stage,
    );
  };

  /**
   * Build the pipeline entirely from real backend tasks.
   */
  const pipeline = [
    {
      stage: "REQUIREMENT" as TaskStage,
      icon: CheckCircle2,
    },
    {
      stage: "ARCHITECTURE" as TaskStage,
      icon: GitBranch,
    },
    {
      stage: "FRONTEND" as TaskStage,
      icon: Code2,
    },
    {
      stage: "BACKEND" as TaskStage,
      icon: Code2,
    },
    {
      stage: "DATABASE" as TaskStage,
      icon: Database,
    },
    {
      stage: "TESTING" as TaskStage,
      icon: TestTube2,
    },
    {
      stage: "CODE_REVIEW" as TaskStage,
      icon: ShieldCheck,
    },
    {
      stage: "DEVOPS" as TaskStage,
      icon: Rocket,
    },
  ].map((stageConfig) => {
    const task = getTaskForStage(
      stageConfig.stage,
    );

    const status: TaskStatus =
      task?.status ?? "WAITING";

    return {
      name: getStageLabel(stageConfig.stage),
      description: getTaskDescription(
        stageConfig.stage,
        status,
      ),
      failureReason: task?.failureReason,
      icon:
        stageConfig.icon ||
        getStageIcon(stageConfig.stage),
      status: mapTaskStatus(status),
    };
  });

  const geminiEvents = aiActivity.filter((event) =>
    event.provider === "openai-compatible" && event.model.toLowerCase().includes("gemini"),
  );
  const geminiResponses = geminiEvents.filter((event) => event.httpStatus != null);
  const geminiSuccesses = geminiResponses.filter((event) =>
    event.outcome === "SUCCEEDED" && event.httpStatus! >= 200 && event.httpStatus! < 300,
  );
  const tokenEvents = geminiEvents.filter((event) => event.totalTokens != null);
  const geminiTokens = tokenEvents.reduce((sum, event) => sum + (event.totalTokens ?? 0), 0);
  const agentRequestCounts = geminiResponses.reduce<Record<string, number>>((counts, event) => {
    counts[event.agentName] = (counts[event.agentName] ?? 0) + 1;
    return counts;
  }, {});

  /**
   * Loading state.
   */
  if (isLoadingProject) {
    return (
      <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] pb-12">
        <div className="relative mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-10">
          <div className="animate-pulse">
            <div className="h-6 w-40 rounded-full bg-[var(--surface-hover)]" />

            <div className="mt-5 h-10 w-80 rounded-lg bg-[var(--surface-hover)]" />

            <div className="mt-3 h-5 w-[500px] max-w-full rounded-lg bg-[var(--surface-hover)]" />

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-32 rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                />
              ))}
            </div>

            <div className="mt-6 h-[500px] rounded-3xl border border-[var(--border)] bg-[var(--surface)]" />
          </div>
        </div>
      </main>
    );
  }

  /**
   * Error / no project state.
   */
  if (!project) {
    return (
      <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] pb-12">
        <div className="relative mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-5 sm:px-8">
          <div className="w-full max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-[0_20px_70px_var(--shadow)]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
              <Activity className="h-5 w-5" />
            </div>

            <h1 className="mt-5 text-xl font-semibold">
              Unable to load project
            </h1>

            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              {projectError ||
                "No project is available."}
            </p>

            <Link
              to="/dashboard"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 px-5 py-3 text-sm font-semibold text-white"
            >
              Back to Dashboard

              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)] pb-12">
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
            flex
            flex-col
            gap-5
            lg:flex-row
            lg:items-center
            lg:justify-between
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
              <Activity className="h-3.5 w-3.5" />

              Project Overview
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
              {project.name}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              {project.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {canCreateWorkflow && (
              <button
                type="button"
                onClick={handleCreateWorkflow}
                disabled={isStartingWorkflow}
                className="rounded-xl border border-indigo-400/20 px-5 py-3 text-sm font-semibold text-indigo-500 disabled:opacity-50"
              >
                {isStartingWorkflow ? "Creating…" : "Create Workflow"}
              </button>
            )}
            {(workflow?.status === "PENDING" || workflow?.status === "FAILED") && (
              <button
                type="button"
                onClick={handleStartWorkflow}
                disabled={isStartingWorkflow}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  border
                  border-indigo-400/20
                  bg-indigo-400/[0.06]
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-indigo-500
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:border-indigo-400/40
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {isStartingWorkflow ? "Starting…" : workflow.status === "FAILED" ? "Retry Failed Stage" : "Start Workflow"}
              </button>
            )}

            <Link
              to="/dashboard/agents"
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
              Open Command Center

              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </motion.div>

        {projectError && (
          <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-500">
            {projectError}
          </p>
        )}

        {/* Project Stats */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Activity}
            label="Status"
            value={project.status}
            detail={
              workflow
                ? `Workflow: ${workflow.status}`
                : project.status === "Draft"
                  ? "Ready for AI workflow"
                  : "AI team working"
            }
            delay={0.05}
          />

          <StatCard
            icon={CheckCircle2}
            label="Progress"
            value={`${project.progress}%`}
            detail={
              tasks.length > 0
                ? "Real workflow task state"
                : workflow
                  ? "Real workflow state"
                  : "Current project state"
            }
            delay={0.1}
          />

          <StatCard
            icon={Clock3}
            label="Build Time"
            value={stats.buildTime}
            detail="Current iteration average"
            delay={0.15}
          />

          <StatCard
            icon={Rocket}
            label="Deployment"
            value="Unavailable"
            detail="Live deployment is not configured"
            delay={0.2}
          />
        </div>

        {/* Main Grid */}
        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          {/* Engineering Pipeline */}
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
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-[var(--foreground)]">
                  Engineering Pipeline
                </h2>

                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  AI agents progressing through the development lifecycle
                </p>
              </div>

              <span
                className="
                  rounded-full
                  border
                  border-cyan-400/15
                  bg-cyan-400/[0.06]
                  px-3
                  py-1.5
                  text-[9px]
                  font-semibold
                  text-cyan-500
                "
              >
                {project.progress}% COMPLETE
              </span>
            </div>

            {/* Progress Bar */}
            <div className="mt-6">
              <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-hover)]">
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

            {/* Real Workflow Status */}
            {workflow && (
              <div className="mt-4 rounded-xl border border-indigo-400/15 bg-indigo-400/[0.04] px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-400">
                      Backend Workflow
                    </p>

                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      WorkflowRun is connected to this project.
                    </p>
                  </div>

                  <span className="rounded-full bg-indigo-400/10 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-indigo-400">
                    {workflow.status}
                  </span>
                </div>
              </div>
            )}

            {/* Real WorkflowTask Pipeline */}
            <div className="mt-6 space-y-3">
              {pipeline.map((item, index) => {
                const Icon = item.icon;

                const completed =
                  item.status === "COMPLETED";

                const running =
                  item.status === "RUNNING";

                const failed =
                  item.status === "FAILED";

                return (
                  <motion.div
                    key={item.name}
                    initial={{
                      opacity: 0,
                      x: -15,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    transition={{
                      duration: 0.4,
                      delay: 0.25 + index * 0.06,
                    }}
                    className="
                      relative
                      flex
                      items-center
                      gap-4
                      rounded-2xl
                      border
                      border-[var(--border)]
                      bg-[var(--surface-hover)]
                      p-4
                      transition-all
                      duration-300
                      hover:border-indigo-400/20
                    "
                  >
                    {/* Connector */}
                    {index !== pipeline.length - 1 && (
                      <div
                        className="
                          absolute
                          bottom-[-13px]
                          left-[27px]
                          z-10
                          h-3
                          w-px
                          bg-[var(--border)]
                        "
                      />
                    )}

                    {/* Icon */}
                    <div
                      className={`
                        flex
                        h-11
                        w-11
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        border
                        ${
                          completed
                            ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-500"
                            : running
                              ? "border-indigo-400/20 bg-indigo-400/10 text-indigo-500 ring-1 ring-indigo-500/25"
                              : failed
                                ? "border-red-400/20 bg-red-400/10 text-red-500"
                                : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)]"
                        }
                      `}
                    >
                      <Icon
                        className={`h-5 w-5 ${
                          running
                            ? "animate-pulse"
                            : ""
                        }`}
                      />
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-[var(--foreground)]">
                          {item.name}
                        </h3>

                        <span
                          className={`
                            rounded-full
                            px-2
                            py-0.5
                            text-[8px]
                            font-semibold
                            uppercase
                            tracking-wider
                            ${
                              completed
                                ? "bg-emerald-400/10 text-emerald-500"
                                : running
                                  ? "bg-indigo-400/10 text-indigo-500"
                                  : failed
                                    ? "bg-red-400/10 text-red-500"
                                    : "bg-[var(--surface)] text-[var(--subtle-foreground)]"
                            }
                          `}
                        >
                          {item.status}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                        {item.description}
                      </p>
                      {failed && item.failureReason && (
                        <p
                          className="mt-2 break-words text-xs text-red-400"
                          role="alert"
                        >
                          {item.failureReason}
                        </p>
                      )}
                    </div>

                    {running && (
                      <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-indigo-500" />
                    )}

                    {completed && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    )}

                    {failed && (
                      <span className="text-xs font-semibold text-red-500">
                        !
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.section>

          {/* Recent Activity */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: 0.6,
              delay: 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="
              h-fit
              rounded-3xl
              border
              border-[var(--border)]
              bg-[var(--surface)]
              p-5
              shadow-[0_20px_70px_var(--shadow)]
              backdrop-blur-2xl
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
                  bg-purple-500/10
                  text-purple-500
                "
              >
                <Activity className="h-4 w-4" />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-[var(--foreground)]">
                  Gemini API Activity
                </h2>

                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  Provider responses recorded for this workflow
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-3">
                <p className="text-lg font-semibold text-[var(--foreground)]">{geminiEvents.length}</p>
                <p className="text-[10px] text-[var(--muted-foreground)]">Generation attempts logged</p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-3">
                <p className="text-lg font-semibold text-[var(--foreground)]">{geminiResponses.length}</p>
                <p className="text-[10px] text-[var(--muted-foreground)]">HTTP responses received</p>
              </div>
              <div className="col-span-2 rounded-xl border border-[var(--border)] bg-[var(--surface-hover)] p-3">
                <p className="text-sm font-semibold text-[var(--foreground)]">
                  {tokenEvents.length ? geminiTokens.toLocaleString() : "Unavailable"}
                </p>
                <p className="text-[10px] text-[var(--muted-foreground)]">
                  Reported tokens{tokenEvents.length ? " (input + output)" : "; provider did not report usage yet"}
                </p>
              </div>
            </div>

            <p className="mt-2 text-[10px] text-[var(--muted-foreground)]">
              HTTP 2xx generations: {geminiSuccesses.length}. Last success: {geminiSuccesses[0]
                ? new Date(geminiSuccesses[0].completedAt ?? geminiSuccesses[0].requestedAt).toLocaleString()
                : "none recorded"}
            </p>

            <div className="mt-4 space-y-1">
              {Object.entries(agentRequestCounts).length ? Object.entries(agentRequestCounts).map(([agent, count]) => (
                <div key={agent} className="flex justify-between text-[10px] text-[var(--muted-foreground)]">
                  <span>{agent}</span><span>{count} response{count === 1 ? "" : "s"}</span>
                </div>
              )) : <p className="text-xs text-[var(--muted-foreground)]">No Gemini HTTP responses recorded for this workflow yet.</p>}
            </div>

            <div className="mt-5 space-y-4 border-t border-[var(--border)] pt-4">
              {geminiEvents.slice(0, 5).map((event) => (
                <div key={event.requestId} className="flex gap-3">
                  <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${event.outcome === "SUCCEEDED" ? "bg-emerald-500" : event.outcome === "FAILED" ? "bg-red-500" : "bg-amber-400"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-2">
                      <p className="text-xs font-medium text-[var(--foreground-secondary)]">{event.agentName}</p>
                      <span className="text-[9px] text-[var(--subtle-foreground)]">{event.httpStatus ? `HTTP ${event.httpStatus}` : "No HTTP response"}</span>
                    </div>
                    <p className="mt-1 break-words text-[10px] text-[var(--muted-foreground)]">{event.model} · {event.durationMs == null ? "duration unavailable" : `${event.durationMs} ms`}</p>
                    <p className="mt-1 break-all font-mono text-[9px] text-[var(--subtle-foreground)]">Request ID: {event.requestId}</p>
                    {event.totalTokens != null && <p className="mt-1 text-[10px] text-[var(--muted-foreground)]">{event.totalTokens.toLocaleString()} reported tokens</p>}
                    {event.errorDetails && <p role="alert" className="mt-1 break-words text-[10px] text-red-400">{event.errorCategory}: {event.errorDetails}</p>}
                    <p className="mt-1 text-[9px] text-[var(--subtle-foreground)]">{new Date(event.requestedAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Project Health */}
            <div
              className={`
                mt-7
                rounded-2xl
                border
                p-4
                transition-all
                duration-500
                ${
                  project.status === "Completed"
                    ? "border-emerald-400/15 bg-emerald-400/[0.04]"
                    : "border-indigo-400/15 bg-indigo-400/[0.04]"
                }
              `}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-4 w-4 ${
                    project.status === "Completed"
                      ? "text-emerald-500"
                      : "animate-pulse text-indigo-400"
                  }`}
                />

                <p
                  className={`text-[10px] font-semibold uppercase tracking-[0.13em] ${
                    project.status === "Completed"
                      ? "text-emerald-500"
                      : "text-indigo-400"
                  }`}
                >
                  {project.status === "Completed"
                    ? "Workflow Finished"
                    : "Workflow Status"}
                </p>
              </div>

              <p className="mt-2 text-[10px] leading-5 text-[var(--muted-foreground)]">
                {project.status === "Completed"
                  ? "All workflow stages are marked complete. Saved files appear under Generated deliverables."
                  : workflow
                    ? `Current backend workflow status: ${workflow.status}.`
                    : "Create a workflow to begin generating deliverables."}
              </p>
            </div>

            {/* Agent Activity */}
            <Link
              to="/dashboard/agents"
              className="
                mt-3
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
              View Agent Activity

              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.aside>
        </div>
        {workflow && (
          <WorkflowArtifacts
            key={workflow.id}
            projectId={project.id}
            workflow={workflow}
            taskRevision={tasks.map(task => task.updatedAt).join("|")}
          />
        )}
      </div>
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
  icon: typeof Activity;
  label: string;
  value: string;
  detail: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="
        rounded-2xl
        border
        border-[var(--border)]
        bg-[var(--surface)]
        p-5
        shadow-[0_12px_45px_var(--shadow)]
        backdrop-blur-xl
      "
    >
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

      <motion.p
        key={value}
        initial={{
          opacity: 0.6,
          y: -2,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.3,
        }}
        className="mt-5 text-xl font-semibold tracking-tight text-[var(--foreground)]"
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
