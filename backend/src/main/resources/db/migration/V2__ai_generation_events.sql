CREATE TABLE IF NOT EXISTS ai_generation_events (
    id UUID PRIMARY KEY,
    workflow_run_id UUID NOT NULL,
    workflow_task_id UUID NOT NULL,
    agent_name VARCHAR(40) NOT NULL,
    provider VARCHAR(40) NOT NULL,
    model_name VARCHAR(128) NOT NULL,
    artifact_path VARCHAR(500),
    requested_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITHOUT TIME ZONE,
    duration_ms BIGINT,
    http_status INTEGER,
    input_tokens INTEGER,
    output_tokens INTEGER,
    total_tokens INTEGER,
    outcome VARCHAR(20) NOT NULL DEFAULT 'STARTED',
    error_category VARCHAR(50),
    error_details VARCHAR(600)
);

CREATE INDEX IF NOT EXISTS idx_ai_generation_events_workflow_requested
    ON ai_generation_events (workflow_run_id, requested_at DESC);
