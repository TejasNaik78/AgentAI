export type WorkflowStatus =
  | "PENDING"
  | "RUNNING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export type TaskStage =
  | "REQUIREMENT"
  | "ARCHITECTURE"
  | "FRONTEND"
  | "BACKEND"
  | "DATABASE"
  | "TESTING"
  | "CODE_REVIEW"
  | "DEVOPS";

export type TaskStatus =
  | "WAITING"
  | "RUNNING"
  | "COMPLETED"
  | "FAILED";

export interface WorkflowRun {
  id: string;
  projectId: string;
  status: WorkflowStatus;
  externalAiConsent?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowTask {
  id: string;
  workflowId: string;
  stage: TaskStage;
  status: TaskStatus;
  failureReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AiGenerationActivity {
  requestId: string;
  workflowTaskId: string;
  agentName: string;
  provider: string;
  model: string;
  artifactPath?: string | null;
  requestedAt: string;
  completedAt?: string | null;
  durationMs?: number | null;
  httpStatus?: number | null;
  inputTokens?: number | null;
  outputTokens?: number | null;
  totalTokens?: number | null;
  outcome: "STARTED" | "SUCCEEDED" | "FAILED";
  errorCategory?: string | null;
  errorDetails?: string | null;
}
