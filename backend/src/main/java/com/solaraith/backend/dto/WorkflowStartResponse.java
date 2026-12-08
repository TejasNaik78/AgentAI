package com.solaraith.backend.dto;

public class WorkflowStartResponse {

    private WorkflowResponse workflow;
    private WorkflowTaskResponse firstTask;

    public WorkflowStartResponse() {
    }

    public WorkflowStartResponse(
            WorkflowResponse workflow,
            WorkflowTaskResponse firstTask
    ) {
        this.workflow = workflow;
        this.firstTask = firstTask;
    }

    public WorkflowResponse getWorkflow() {
        return workflow;
    }

    public void setWorkflow(WorkflowResponse workflow) {
        this.workflow = workflow;
    }

    public WorkflowTaskResponse getFirstTask() {
        return firstTask;
    }

    public void setFirstTask(WorkflowTaskResponse firstTask) {
        this.firstTask = firstTask;
    }
}
