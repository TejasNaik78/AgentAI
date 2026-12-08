import { getToken } from "./authService";

import type {
  TaskStatus as WorkflowTaskStatus,
  WorkflowRun,
  WorkflowStatus,
  WorkflowTask,
  AiGenerationActivity,
} from "../types/workflow";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

function getHeaders(): HeadersInit {
  const token = getToken();

  return {
    "Content-Type": "application/json",
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {}),
  };
}

async function handleResponse<T>(
  response: Response,
): Promise<T> {
  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const error = await response.json();

      if (error?.message) {
        message = error.message;
      }
    } catch {
      // Keep default error message.
    }

    const error = new Error(message) as Error & {
      status?: number;
    };
    error.status = response.status;
    throw error;
  }

  return response.json() as Promise<T>;
}

/**
 * Start a workflow.
 *
 * Backend:
 * POST /api/projects/{projectId}/workflows/{workflowId}/start
 */
export async function startWorkflow(
  projectId: string,
  workflowId: string,
  externalAiConsent = false,
): Promise<{
  workflow: WorkflowRun;
  firstTask: WorkflowTask;
}> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows/${workflowId}/start?externalAiConsent=${externalAiConsent}`,
    {
      method: "POST",
      headers: getHeaders(),
    },
  );

  return handleResponse<{
    workflow: WorkflowRun;
    firstTask: WorkflowTask;
  }>(response);
}

/**
 * Create a workflow for a project.
 *
 * Backend:
 * POST /api/projects/{projectId}/workflows
 */
export async function createWorkflow(
  projectId: string,
): Promise<WorkflowRun> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows`,
    {
      method: "POST",
      headers: getHeaders(),
    },
  );

  return handleResponse<WorkflowRun>(response);
}

/**
 * Get all workflows for a project.
 *
 * Backend:
 * GET /api/projects/{projectId}/workflows
 */
export async function getWorkflows(
  projectId: string,
): Promise<WorkflowRun[]> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows`,
    {
      method: "GET",
      headers: getHeaders(),
    },
  );

  return handleResponse<WorkflowRun[]>(response);
}

/**
 * Get one workflow for a project.
 *
 * Backend:
 * GET /api/projects/{projectId}/workflows/{workflowId}
 */
export async function getWorkflow(
  projectId: string,
  workflowId: string,
): Promise<WorkflowRun> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows/${workflowId}`,
    {
      method: "GET",
      headers: getHeaders(),
    },
  );

  return handleResponse<WorkflowRun>(response);
}

export async function getAiGenerationActivity(projectId: string, workflowId: string, signal?: AbortSignal) {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows/${workflowId}/ai-activity`,
    { headers: getHeaders(), signal },
  );
  return handleResponse<AiGenerationActivity[]>(response);
}

/**
 * Get all tasks belonging to a workflow.
 *
 * Backend:
 * GET /api/projects/{projectId}/workflows/{workflowId}/tasks
 */
export async function getWorkflowTasks(
  projectId: string,
  workflowId: string,
): Promise<WorkflowTask[]> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows/${workflowId}/tasks`,
    {
      method: "GET",
      headers: getHeaders(),
    },
  );

  return handleResponse<WorkflowTask[]>(response);
}

/**
 * Update the status of a workflow task.
 *
 * Backend:
 * PUT /api/projects/{projectId}/workflows/{workflowId}/tasks/{taskId}/status?status=RUNNING
 */
export async function updateWorkflowTaskStatus(
  projectId: string,
  workflowId: string,
  taskId: string,
  status: WorkflowTaskStatus,
): Promise<WorkflowTask> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows/${workflowId}/tasks/${taskId}/status?status=${encodeURIComponent(status)}`,
    {
      method: "PUT",
      headers: getHeaders(),
    },
  );

  return handleResponse<WorkflowTask>(response);
}

/**
 * Update workflow status.
 *
 * Backend:
 * PUT /api/projects/{projectId}/workflows/{workflowId}/status?status=RUNNING
 */
export async function updateWorkflowStatus(
  projectId: string,
  workflowId: string,
  status: WorkflowStatus,
): Promise<WorkflowRun> {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows/${workflowId}/status?status=${encodeURIComponent(status)}`,
    {
      method: "PUT",
      headers: getHeaders(),
    },
  );

  return handleResponse<WorkflowRun>(response);
}
export async function retryWorkflow(projectId: string, workflowId: string, externalAiConsent = false) {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows/${workflowId}/retry?externalAiConsent=${externalAiConsent}`,
    { method: "POST", headers: getHeaders() },
  );
  return handleResponse<{ workflow: WorkflowRun; firstTask: WorkflowTask }>(response);
}

export interface WorkflowArtifact {
  path: string;
  content: string;
  generationSource?: "AI" | "DETERMINISTIC";
}

export async function getWorkflowArtifacts(projectId: string, workflowId: string, signal: AbortSignal) {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows/${workflowId}/artifacts`,
    { headers: getHeaders(), signal },
  );
  return handleResponse<WorkflowArtifact[]>(response);
}

export async function downloadWorkflowArtifacts(projectId: string, workflowId: string) {
  const response = await fetch(
    `${API_BASE_URL}/projects/${projectId}/workflows/${workflowId}/artifacts/zip`,
    { headers: getHeaders() },
  );
  if (!response.ok) {
    await handleResponse(response);
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = `solaraith-${workflowId}.zip`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
