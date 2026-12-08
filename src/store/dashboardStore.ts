import { create } from "zustand";

import {
  deleteProject as deleteProjectRequest,
  getProjects,
} from "../services/projectService";
import {
  getWorkflowTasks,
  getWorkflows,
} from "../services/workflowService";

import type { Project as ApiProject } from "../types/project";
import type {
  WorkflowRun,
  WorkflowTask,
} from "../types/workflow";

export interface Agent {
  id: string;
  name: string;
  description: string;
  status: string;
  progress: number;
  currentTask: string;
  lastAction: string;
  filesAffected: string[];
  recentActivity: string[];
}

export interface ActivityLog {
  text: string;
  time: string;
  agentId?: string;
  timestamp: Date;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  progress: number;
  currentAgent: string;
  lastActivity: string;
  updated: string;
}

export interface DashboardState {
  stats: {
    totalProjects: number;
    activeAgentsCount: number;
    completedTasks: number;
    buildTime: string;
    successRate: string;
  };

  projects: Project[];
  agents: Agent[];
  activities: ActivityLog[];
  isBackendOnline: boolean;

  selectedAgent: Agent | null;

  consoleCommands: string[];
  consoleLogs: string[];
  isExecutingCommand: boolean;
  commandProgress: number;

  loadDashboard: () => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  selectAgent: (agent: Agent | null) => void;

  executeCommand: (
    command: string,
    targetAgentId?: string,
  ) => void;

  clearConsole: () => void;

  startSimulation: () => () => void;
}

const AGENT_CONFIG: Record<
  string,
  {
    name: string;
    description: string;
  }
> = {
  REQUIREMENT: {
    name: "Requirement Agent",
    description: "Requirement analysis and specification",
  },
  ARCHITECTURE: {
    name: "Architecture Agent",
    description: "System architecture design and blueprinting",
  },
  FRONTEND: {
    name: "Frontend Agent",
    description: "Frontend interface and component generation",
  },
  BACKEND: {
    name: "Backend Agent",
    description: "Server-side routing and business logic",
  },
  DATABASE: {
    name: "Database Agent",
    description: "Database schema and persistence",
  },
  TESTING: {
    name: "Testing Agent",
    description: "Unit and integration testing",
  },
  CODE_REVIEW: {
    name: "Code Review Agent",
    description: "Code quality and review",
  },
  DEVOPS: {
    name: "DevOps Agent",
    description: "Deployment and infrastructure automation",
  },
};

function getAgentProgress(
  tasks: WorkflowTask[],
  stage: string,
): number {
  const task = getLatestTask(tasks, stage);

  if (!task) {
    return 0;
  }

  switch (task.status) {
    case "COMPLETED":
      return 100;

    case "RUNNING":
      return 50;

    case "FAILED":
      return 0;

    default:
      return 0;
  }
}

function getAgentStatus(
  tasks: WorkflowTask[],
  stage: string,
): string {
  const task = getLatestTask(tasks, stage);

  if (!task) {
    return "Waiting";
  }

  switch (task.status) {
    case "RUNNING":
      return "Running";

    case "COMPLETED":
      return "Completed";

    case "FAILED":
      return "Failed";

    default:
      return "Waiting";
  }
}

function getTaskDescription(
  task: WorkflowTask | undefined,
): string {
  if (!task) {
    return "Waiting for workflow execution";
  }

  const agentName = AGENT_CONFIG[task.stage]?.name || task.stage;

  return `${agentName} ${task.status.toLowerCase()}`;
}

function getLatestTask(
  tasks: WorkflowTask[],
  stage: string,
): WorkflowTask | undefined {
  return [...tasks]
    .filter((task) => task.stage === stage)
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime(),
    )[0];
}

function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes <= 0) {
    return "Just now";
  }

  if (diffMinutes === 1) {
    return "1 min ago";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);

  if (diffHours === 1) {
    return "1 hour ago";
  }

  if (diffHours < 24) {
    return `${diffHours} hours ago`;
  }

  return `${Math.floor(diffHours / 24)} days ago`;
}

function getProjectProgress(tasks: WorkflowTask[]): number {
  if (tasks.length === 0) {
    return 0;
  }

  const completed = tasks.filter(
    (task) => task.status === "COMPLETED",
  ).length;

  const running = tasks.filter(
    (task) => task.status === "RUNNING",
  ).length;

  return Math.round(
    ((completed + running * 0.5) / tasks.length) * 100,
  );
}

function getProjectStatus(
  project: ApiProject,
  workflow: WorkflowRun | null,
): string {
  if (workflow) {
    switch (workflow.status) {
      case "PENDING":
        return "Pending";

      case "RUNNING":
        return "Running";

      case "COMPLETED":
        return "Completed";

      case "FAILED":
        return "Failed";

      case "CANCELLED":
        return "Cancelled";
    }
  }

  switch (project.status) {
    case "DRAFT":
      return "Draft";

    case "PLANNING":
      return "Planning";

    case "BUILDING":
      return "Building";

    case "TESTING":
      return "Testing";

    case "COMPLETED":
      return "Completed";

    case "FAILED":
      return "Failed";
  }
}

export const useDashboardStore = create<DashboardState>(
  (set, get) => ({
    stats: {
      totalProjects: 0,
      activeAgentsCount: 0,
      completedTasks: 0,
      buildTime: "—",
      successRate: "—",
    },

    projects: [],
    agents: [],
    activities: [],
    isBackendOnline: false,

    selectedAgent: null,

    consoleCommands: [],

    consoleLogs: [
      "Solaraith Core OS initialized.",
      "Dashboard connected to backend.",
      "Workspace ready.",
    ],

    isExecutingCommand: false,
    commandProgress: 0,

    loadDashboard: async () => {
      try {
        const apiProjects = await getProjects();

        const sortedProjects = [...apiProjects].sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() -
            new Date(a.updatedAt).getTime(),
        );

        const projectData = await Promise.all(
          sortedProjects.map(async (project) => {
            let workflows: WorkflowRun[] = [];

            try {
              workflows = await getWorkflows(project.id);
            } catch {
              workflows = [];
            }

            const latestWorkflow =
              workflows.length > 0
                ? [...workflows].sort(
                    (a, b) =>
                      new Date(b.updatedAt).getTime() -
                      new Date(a.updatedAt).getTime(),
                  )[0]
                : null;

            let tasks: WorkflowTask[] = [];

            if (latestWorkflow) {
              try {
                tasks = await getWorkflowTasks(
                  project.id,
                  latestWorkflow.id,
                );
              } catch {
                tasks = [];
              }
            }

            return {
              project,
              workflow: latestWorkflow,
              tasks,
            };
          }),
        );

        const dashboardProjects: Project[] =
          projectData.map(
            ({ project, workflow, tasks }) => {
              const runningTask = tasks.find(
                (task) => task.status === "RUNNING",
              );

              const latestTask = [...tasks].sort(
                (a, b) =>
                  new Date(b.updatedAt).getTime() -
                  new Date(a.updatedAt).getTime(),
              )[0];

              const progress =
                getProjectProgress(tasks);

              const currentAgent = runningTask
                ? AGENT_CONFIG[runningTask.stage]?.name ||
                  runningTask.stage
                : "None";

              const lastActivity = latestTask
                ? getTaskDescription(latestTask)
                : "No workflow activity yet";

              const updated = latestTask
                ? getRelativeTime(latestTask.updatedAt)
                : getRelativeTime(project.updatedAt);

              return {
                id: project.id,
                name: project.name,
                description:
                  project.description || "No description",
                status: getProjectStatus(
                  project,
                  workflow,
                ),
                progress,
                currentAgent,
                lastActivity,
                updated,
              };
            },
          );

        const allTasks = projectData.flatMap(
          (item) => item.tasks,
        );

        const runningTasks = allTasks.filter(
          (task) => task.status === "RUNNING",
        );

        const completedTasks = allTasks.filter(
          (task) => task.status === "COMPLETED",
        );

        const activities: ActivityLog[] =
          projectData
            .flatMap(({ project, tasks }) =>
              tasks.length > 0
                ? tasks.map((task) => ({
                    text: getTaskDescription(task),
                    time: getRelativeTime(task.updatedAt),
                    agentId: task.stage.toLowerCase(),
                    timestamp: new Date(task.updatedAt),
                  }))
                : [{
                    text: "No workflow activity yet",
                    time: getRelativeTime(project.updatedAt),
                    timestamp: new Date(project.updatedAt),
                  }],
            )
            .sort(
              (a, b) =>
                b.timestamp.getTime() -
                a.timestamp.getTime(),
            )
            .slice(0, 20);

        const agents: Agent[] = Object.entries(
          AGENT_CONFIG,
        ).map(([stage, config]) => {
          const latestTask = getLatestTask(allTasks, stage);

          return {
            id: stage.toLowerCase(),
            name: config.name,
            description: config.description,
            status: getAgentStatus(
              allTasks,
              stage,
            ),
            progress: getAgentProgress(
              allTasks,
              stage,
            ),
            currentTask: latestTask
              ? getTaskDescription(latestTask)
              : "Waiting for workflow execution",
            lastAction: latestTask
              ? `${latestTask.status} at ${new Date(
                  latestTask.updatedAt,
                ).toLocaleString()}`
              : "No activity yet",
            filesAffected: [],
            recentActivity: latestTask
              ? [
                  `${latestTask.stage} task ${latestTask.status.toLowerCase()}`,
                ]
              : [],
          };
        });

        const selectedAgent =
          get().selectedAgent;

        const refreshedSelectedAgent =
          selectedAgent
            ? agents.find(
                (agent) =>
                  agent.id === selectedAgent.id,
              ) || null
            : null;

        set({
          stats: {
            totalProjects: apiProjects.length,
            activeAgentsCount: runningTasks.length,
            completedTasks: completedTasks.length,

            // Build time and success rate are not
            // currently provided by the backend.
            buildTime: "—",
            successRate: "—",
          },

          projects: dashboardProjects,
          agents,
          activities,
          isBackendOnline: true,
          selectedAgent: refreshedSelectedAgent,
        });
      } catch (error) {
        set({
          stats: {
            totalProjects: 0,
            activeAgentsCount: 0,
            completedTasks: 0,
            buildTime: "—",
            successRate: "—",
          },
          projects: [],
          agents: [],
          activities: [],
          selectedAgent: null,
          isBackendOnline: false,
        });

        console.error(
          "Failed to load dashboard data:",
          error,
        );
      }
    },

    deleteProject: async (projectId) => {
      await deleteProjectRequest(projectId);

      if (
        sessionStorage.getItem(
          "solaraith_selected_project_id",
        ) === projectId
      ) {
        sessionStorage.removeItem(
          "solaraith_selected_project_id",
        );
      }

      await get().loadDashboard();
    },

    selectAgent: (agent) =>
      set({
        selectedAgent: agent,
      }),

    clearConsole: () =>
      set({
        consoleLogs: [],
      }),

    executeCommand: (
      command,
      targetAgentId,
    ) => {
      const {
        isExecutingCommand,
        consoleCommands,
        consoleLogs,
      } = get();

      if (isExecutingCommand) {
        return;
      }

      const newCommands = [
        ...consoleCommands,
        command,
      ];

      const targetAgent =
        targetAgentId
          ? get().agents.find(
              (agent) =>
                agent.id === targetAgentId,
            )
          : null;

      const targetName =
        targetAgent?.name || "Core Coordinator";

      set({
        isExecutingCommand: true,
        commandProgress: 0,
        consoleCommands: newCommands,
        consoleLogs: [
          ...consoleLogs,
          `solaraith-workspace $ ${command}`,
          `Command queued for ${targetName}.`,
        ],
      });

      let progress = 0;

      const interval = setInterval(() => {
        progress += 10;

        if (progress >= 100) {
          clearInterval(interval);

          set({
            isExecutingCommand: false,
            commandProgress: 100,
            consoleLogs: [
              ...get().consoleLogs,
              `Command completed: ${command}`,
            ],
          });

          return;
        }

        set({
          commandProgress: progress,
        });
      }, 300);
    },

    startSimulation: () => {
      const interval = setInterval(() => {
        get().loadDashboard();
      }, 5000);

      get().loadDashboard();

      return () => {
        clearInterval(interval);
      };
    },

  }),
);