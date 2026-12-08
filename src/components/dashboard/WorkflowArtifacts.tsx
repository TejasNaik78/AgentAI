import { useEffect, useState } from "react";
import {
  downloadWorkflowArtifacts,
  getWorkflowArtifacts,
  type WorkflowArtifact,
} from "../../services/workflowService";
import type { WorkflowRun } from "../../types/workflow";

export default function WorkflowArtifacts({
  projectId,
  workflow,
  taskRevision,
}: {
  projectId: string;
  workflow: WorkflowRun;
  taskRevision: string;
}) {
  const [files, setFiles] = useState<WorkflowArtifact[]>();
  const [selectedPath, setSelectedPath] = useState("");
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const matchingFile = files?.find(file => file.path === selectedPath) ?? files?.[0];

  useEffect(() => {
    const controller = new AbortController();
    let timer: number | undefined;
    const refresh = async () => {
      try {
        const result = await getWorkflowArtifacts(projectId, workflow.id, controller.signal);
        setFiles(result);
        setError("");
      } catch (failure) {
        if (!controller.signal.aborted) {
          setError(failure instanceof Error ? failure.message : "Unable to load deliverables.");
        }
      } finally {
        if (!controller.signal.aborted && workflow.status === "RUNNING") {
          timer = window.setTimeout(refresh, 5000);
        }
      }
    };
    void refresh();
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [projectId, workflow.id, workflow.status, taskRevision]);

  async function download() {
    setDownloading(true);
    setError("");
    try {
      await downloadWorkflowArtifacts(projectId, workflow.id);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to download artifacts.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Generated deliverables</h2>
        {!!files?.length && (
          <button type="button" onClick={download} disabled={downloading}
            className="rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
            {downloading ? "Downloading…" : "Download ZIP"}
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-500">{error}</p>}
      {!error && !files && <p className="mt-3 text-sm">Loading deliverables…</p>}
      {!!files?.length && workflow.status !== "COMPLETED" && (
        <p className="mt-3 text-sm">This ZIP contains only the files saved so far.</p>
      )}
      {!error && files?.length === 0 && <p className="mt-3 text-sm">No files have been saved for this workflow.</p>}
      {matchingFile && (
        <>
          <label htmlFor="workflow-artifact" className="mt-4 block text-sm">
            File
            {matchingFile.generationSource === "DETERMINISTIC" && (
              <span className="ml-2 text-xs text-[var(--muted-foreground)]">deterministic generation</span>
            )}
          </label>
          <select id="workflow-artifact" value={matchingFile.path}
            onChange={event => setSelectedPath(event.target.value)}
            className="mt-2 max-w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-sm">
            {files?.map(file => <option key={file.path}>{file.path}</option>)}
          </select>
          <pre className="mt-4 max-h-96 overflow-auto rounded-lg bg-[var(--background)] p-4 text-xs">
            {matchingFile.content}
          </pre>
        </>
      )}
    </section>
  );
}
