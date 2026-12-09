import { useEffect, useMemo, useRef, useState } from "react";
import { Code2, Eye, File, Folder, FolderOpen, X } from "lucide-react";
import {
  downloadWorkflowArtifacts,
  getWorkflowArtifacts,
  type WorkflowArtifact,
} from "../../services/workflowService";
import type { WorkflowRun } from "../../types/workflow";

type FileNode = { name: string; path: string; folder: boolean; children: FileNode[] };

function buildFileTree(files: WorkflowArtifact[]): FileNode[] {
  const root: FileNode[] = [];
  for (const file of files) {
    let level = root;
    const parts = file.path.split("/");
    parts.forEach((name, index) => {
      const path = parts.slice(0, index + 1).join("/");
      const folder = index < parts.length - 1;
      let node = level.find(item => item.name === name);
      if (!node) {
        node = { name, path, folder, children: [] };
        level.push(node);
      }
      level = node.children;
    });
  }
  const sort = (nodes: FileNode[]) => {
    nodes.sort((a, b) => Number(b.folder) - Number(a.folder) || a.name.localeCompare(b.name));
    nodes.forEach(node => sort(node.children));
  };
  sort(root);
  return root;
}

async function sharedOptimizedReactUrl(origin: string) {
  const dependencyFiles = ["react_jsx-runtime.js", "react-dom_client.js"];
  const sharedUrls = await Promise.all(dependencyFiles.map(async file => {
    const response = await fetch(`${origin}/node_modules/.vite/deps/${file}`);
    if (!response.ok) throw new Error(`Vite could not load its optimized ${file} dependency (HTTP ${response.status}). Restart the frontend dev server and reload the preview.`);
    const source = await response.text();
    const reactImport = source.match(/["']([^"']*\/node_modules\/.vite\/deps\/react\.js\?v=[^"']+)["']/);
    if (!reactImport) throw new Error(`Vite's optimized ${file} does not expose its shared React dependency URL.`);
    return new URL(reactImport[1], origin).href;
  }));
  if (sharedUrls[0] !== sharedUrls[1]) {
    throw new Error("Vite resolved separate React instances for JSX and React DOM. Restart the frontend dev server to rebuild its dependency cache.");
  }
  return sharedUrls[0];
}

async function makeReactPreview(files: WorkflowArtifact[]) {
  const app = files.find(file => file.path === "frontend/src/App.tsx")?.content;
  const api = files.find(file => file.path === "frontend/src/api.ts")?.content;
  const main = files.find(file => file.path === "frontend/src/main.tsx")?.content;
  const index = files.find(file => file.path === "frontend/index.html")?.content;
  const css = files.find(file => file.path === "frontend/src/styles.css")?.content ?? "";
  if (!app || !api || !main || !index) throw new Error("React preview needs the generated App.tsx, api.ts, main.tsx, and index.html files.");
  const indexDocument = new DOMParser().parseFromString(index, "text/html");
  if (!indexDocument.getElementById("root")) throw new Error("Generated frontend index.html is missing the #root mount element.");

  const baseMatch = api.match(/\b(?:export\s+)?const\s+API_BASE_URL\s*=\s*["']([^"']+)["']/);
  if (!baseMatch) throw new Error("Generated frontend API client does not declare API_BASE_URL.");
  let apiBase: URL;
  try { apiBase = new URL(baseMatch[1]); }
  catch { throw new Error("Generated API_BASE_URL is not a valid absolute URL."); }
  const supportedHost = apiBase.hostname === "localhost" || apiBase.hostname === "127.0.0.1";
  const port = apiBase.port === "8080" ? 8080 : apiBase.port === "8081" ? 8081 : undefined;
  if (!supportedHost || !port || apiBase.protocol !== "http:" || apiBase.search || apiBase.hash) {
    throw new Error("Live preview can connect only to a generated backend on localhost or 127.0.0.1 port 8080 or 8081. The generated backend must be started separately.");
  }
  const ts = await import("typescript");

  const options = {
    compilerOptions: {
      jsx: ts.JsxEmit.React,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
    fileName: "Preview.tsx",
    reportDiagnostics: true,
  };
  const compiledApp = ts.transpileModule(app, options);
  const compiledApi = ts.transpileModule(api, { ...options, fileName: "api.ts" });
  const compiledMain = ts.transpileModule(main, { ...options, fileName: "main.tsx" });
  const diagnostics = [...(compiledApp.diagnostics ?? []), ...(compiledApi.diagnostics ?? []), ...(compiledMain.diagnostics ?? [])]
    .filter(item => item.category === ts.DiagnosticCategory.Error);
  if (diagnostics.length) {
    const message = ts.flattenDiagnosticMessageText(diagnostics[0].messageText, " ");
    throw new Error(`Could not prepare the generated React preview: ${message}`);
  }

  const previewApiBase = `${window.location.origin}/__solaraith_preview_api/${port}${apiBase.pathname.replace(/\/$/, "")}`;
  const previewApi = compiledApi.outputText.replace(
    /((?:export\s+)?const\s+API_BASE_URL\s*=\s*)["'][^"']+["']/, `$1${JSON.stringify(previewApiBase)}`,
  );
  const origin = window.location.origin;
  const optimizedReactUrl = await sharedOptimizedReactUrl(origin);
  const sharedReactQuery = new URL(optimizedReactUrl).search;
  const optimizedReact = `${origin}/node_modules/.vite/deps/react.js${sharedReactQuery}`;
  const optimizedReactDom = `${origin}/node_modules/.vite/deps/react-dom_client.js${sharedReactQuery}`;
  const apiExports = [...previewApi.matchAll(/\bexport\s+(?:async\s+)?(?:function|const|let|var)\s+([A-Za-z_$][\w$]*)/g)]
    .map(match => match[1]);
  if (!apiExports.length) throw new Error("Generated API client has no exported operations to preview.");
  const apiSource = previewApi.replace(/\bexport\s+(?=(?:async\s+)?(?:function|const|let|var)\b)/g, "");
  const appSource = compiledApp.outputText
    .replace(/import\s+\*\s+as\s+api\s+from\s+["']\.\/api["'];?\s*/g, "const api = generatedApi;\n")
    .replace(/import\s*\{([^}]+)\}\s*from\s*["']\.\/api["'];?\s*/g,
      (_match, bindings: string) => `const { ${bindings} } = generatedApi;\n`)
    .replace(/import\s*\{([^}]+)\}\s*from\s*["']react["'];?\s*/g,
      (_match, bindings: string) => `const { ${bindings.replace(/\s+as\s+/g, ": ")} } = React;\n`)
    .replace(/import\s+(?:React\s*,\s*)?\*\s+as\s+React\s+from\s*["']react["'];?\s*/g, "")
    .replace(/import\s+React\s+from\s*["']react["'];?\s*/g, "")
    .replace(/\bexport\s+default\s+function\s+App\b/, "function App");
  const mainSource = compiledMain.outputText
    .replace(/import\s*\{([^}]+)\}\s*from\s*["']react-dom\/client["'];?\s*/g,
      (_match, bindings: string) => `const { ${bindings.replace(/\s+as\s+/g, ": ")} } = ReactDOMClient;\n`)
    .replace(/import\s+App\s+from\s*["']\.\/App["'];?\s*/g, "")
    .replace(/import\s+["']\.\/styles\.css["'];?\s*/g, "")
    .replace(/import\s+React\s+from\s*["']react["'];?\s*/g, "");
  const entryModule = `import React from ${JSON.stringify(optimizedReact)};\n` +
    `import ReactDOMClient from ${JSON.stringify(optimizedReactDom)};\n` +
    apiSource + `\nconst generatedApi = { ${apiExports.join(", ")} };\n` +
    appSource + `\n` + mainSource;
  const safeCss = `data:text/css;charset=utf-8,${encodeURIComponent(css)}`;
  const csp = [
    "default-src 'none'",
    `script-src 'unsafe-inline' ${origin}/node_modules/.vite/deps/`,
    "style-src 'unsafe-inline' data:",
    "img-src data: blob:",
    "font-src data:",
    `connect-src ${origin}/__solaraith_preview_api/8080 ${origin}/__solaraith_preview_api/8081`,
    "form-action 'none'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-src 'none'",
  ].join("; ");
  const diagnosticsScript = `<script>
    const reportPreviewError = (message) => { const raw = String(message); const safe = raw.includes("data:text/javascript") ? "The browser blocked a generated JavaScript module. Reload Solaraith and reopen the preview." : raw.slice(0, 500); parent.postMessage({ type: "solaraith-preview-error", message: safe }, "*"); };
    addEventListener("error", event => reportPreviewError(event.message || "Generated app runtime error"));
    addEventListener("unhandledrejection", event => reportPreviewError(event.reason?.message || event.reason || "Generated app rejected a promise"));
  </script>`;
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="${safeCss}">${diagnosticsScript}</head><body><div id="root"></div><script type="module">${entryModule}</script></body></html>`;
}

function safeHtmlPreview(html: string) {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  parsed.querySelectorAll("script[src], iframe, object, embed, base").forEach(element => element.remove());
  parsed.querySelectorAll("*").forEach(element => {
    for (const name of element.getAttributeNames()) {
      const value = element.getAttribute(name) ?? "";
      if (/^on/i.test(name) || ((name === "href" || name === "src")
        && !/^(#|data:image\/|\/)/i.test(value))) {
        element.removeAttribute(name);
      }
    }
  });
  const styles = [...parsed.querySelectorAll("style")].map(style => style.textContent ?? "").join("\n");
  const body = parsed.body.innerHTML;
  const csp = "default-src 'none'; img-src data: blob:; style-src 'unsafe-inline' data:; script-src 'unsafe-inline' data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'";
  const diagnosticsScript = `<script>const reportPreviewError=m=>parent.postMessage({type:"solaraith-preview-error",message:String(m).slice(0,1000)},"*");addEventListener("error",e=>reportPreviewError(e.message||"HTML preview runtime error"));addEventListener("unhandledrejection",e=>reportPreviewError(e.reason?.message||e.reason||"HTML preview rejected a promise"));</script>`;
  return `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><style>${styles}</style>${diagnosticsScript}${body}`;
}

function Tree({ nodes, depth, selectedPath, onSelect, expanded, toggle }: {
  nodes: FileNode[];
  depth: number;
  selectedPath: string;
  onSelect: (path: string) => void;
  expanded: Set<string>;
  toggle: (path: string) => void;
}) {
  return <ul className="space-y-1">{nodes.map(node => <li key={node.path}>
    <button type="button" onClick={() => node.folder ? toggle(node.path) : onSelect(node.path)}
      className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-[var(--surface-hover)] ${selectedPath === node.path ? "bg-indigo-500/15 text-indigo-300" : ""}`}
      style={{ paddingLeft: `${8 + depth * 12}px` }} aria-expanded={node.folder ? expanded.has(node.path) : undefined}>
      {node.folder ? (expanded.has(node.path) ? <FolderOpen size={14} /> : <Folder size={14} />) : <File size={14} />}
      <span className="truncate">{node.name}</span>
    </button>
    {node.folder && expanded.has(node.path) && <Tree nodes={node.children} depth={depth + 1}
      selectedPath={selectedPath} onSelect={onSelect} expanded={expanded} toggle={toggle} />}
  </li>)}</ul>;
}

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
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<"source" | "app">("source");
  const [livePreview, setLivePreview] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewReloadKey, setPreviewReloadKey] = useState(0);
  const [previewRuntimeError, setPreviewRuntimeError] = useState("");
  const previewFrame = useRef<HTMLIFrameElement>(null);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const matchingFile = files?.find(file => file.path === selectedPath) ?? files?.[0];
  const htmlFile = files?.find(file => file.path === "frontend/index.html") ?? files?.find(file => file.path.toLowerCase().endsWith(".html"));
  const fileTree = useMemo(() => buildFileTree(files ?? []), [files]);

  useEffect(() => {
    let current = true;
    if (!workspaceOpen || previewMode !== "app" || !files) { setPreviewLoading(false); return; }
    const hasApp = files.some(file => file.path === "frontend/src/App.tsx")
      && files.some(file => file.path === "frontend/src/api.ts");
    if (!hasApp) { setPreviewLoading(false); return; }
    setPreviewRuntimeError("");
    setLivePreview("");
    setPreviewLoading(true);
    void makeReactPreview(files).then(result => {
      if (current) setLivePreview(result);
    }).catch(failure => {
      if (current) setLivePreview(failure instanceof Error ? failure.message : "Could not prepare preview.");
    }).finally(() => {
      if (current) setPreviewLoading(false);
    });
    return () => { current = false; };
  }, [files, previewMode, previewReloadKey, workspaceOpen]);

  useEffect(() => {
    const controller = new AbortController();
    let timer: number | undefined;
    const refresh = async () => {
      try {
        const result = await getWorkflowArtifacts(projectId, workflow.id, controller.signal);
        setFiles(result);
        setError("");
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Unable to load deliverables.");
      } finally {
        if (!controller.signal.aborted && workflow.status === "RUNNING") timer = window.setTimeout(refresh, 5000);
      }
    };
    void refresh();
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [projectId, workflow.id, workflow.status, taskRevision]);

  useEffect(() => {
    if (!workspaceOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setWorkspaceOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [workspaceOpen]);

  async function download() {
    setDownloading(true);
    setError("");
    try { await downloadWorkflowArtifacts(projectId, workflow.id); }
    catch (failure) { setError(failure instanceof Error ? failure.message : "Unable to download artifacts."); }
    finally { setDownloading(false); }
  }

  function toggleFolder(path: string) {
    setExpanded(previous => {
      const next = new Set(previous);
      if (next.has(path)) next.delete(path); else next.add(path);
      return next;
    });
  }

  const hasReactApp = !!files?.some(file => file.path === "frontend/src/App.tsx")
    && !!files?.some(file => file.path === "frontend/src/api.ts");
  const appPreviewAvailable = hasReactApp || !!htmlFile;

  useEffect(() => {
    if (!workspaceOpen) return;
    const receivePreviewError = (event: MessageEvent) => {
      if (event.source !== previewFrame.current?.contentWindow || event.data?.type !== "solaraith-preview-error") return;
      setPreviewRuntimeError(String(event.data.message || "Generated preview failed at runtime."));
    };
    window.addEventListener("message", receivePreviewError);
    return () => window.removeEventListener("message", receivePreviewError);
  }, [workspaceOpen]);

  return (
    <>
      <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Generated deliverables</h2>
          <div className="flex items-center gap-2">
            {!!files?.length && <button type="button" onClick={() => { setWorkspaceOpen(true); setPreviewMode("source"); }}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm hover:bg-[var(--surface-hover)]">
              <Eye size={15} /> Preview
            </button>}
            {!!files?.length && <button type="button" onClick={download} disabled={downloading}
              className="rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
              {downloading ? "Downloading…" : "Download ZIP"}
            </button>}
          </div>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-500">{error}</p>}
        {!error && !files && <p className="mt-3 text-sm">Loading deliverables…</p>}
        {!!files?.length && workflow.status !== "COMPLETED" && <p className="mt-3 text-sm">This ZIP contains only the files saved so far.</p>}
        {!error && files?.length === 0 && <p className="mt-3 text-sm">No files have been saved for this workflow.</p>}
        {matchingFile && <>
          <label htmlFor="workflow-artifact" className="mt-4 block text-sm">File
            {matchingFile.generationSource === "DETERMINISTIC" && <span className="ml-2 text-xs text-[var(--muted-foreground)]">deterministic generation</span>}
          </label>
          <select id="workflow-artifact" value={matchingFile.path} onChange={event => setSelectedPath(event.target.value)}
            className="mt-2 max-w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-sm">
            {files?.map(file => <option key={file.path}>{file.path}</option>)}
          </select>
          <pre className="mt-4 max-h-96 overflow-auto rounded-lg bg-[var(--background)] p-4 text-xs">{matchingFile.content}</pre>
        </>}
      </section>

      {workspaceOpen && files?.length && <div className="fixed inset-3 z-[100] flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] shadow-2xl md:inset-6"
        role="dialog" aria-modal="true" aria-labelledby="artifact-workspace-title">
        <header className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
          <div className="min-w-0"><h2 id="artifact-workspace-title" className="font-semibold">Generated project workspace</h2>
            <p className="truncate text-xs text-[var(--muted-foreground)]">Saved files from workflow {workflow.id}</p></div>
          <button type="button" onClick={() => setWorkspaceOpen(false)} aria-label="Close preview workspace"
            className="rounded-lg p-2 hover:bg-[var(--surface-hover)]"><X size={18} /></button>
        </header>
        <div className="flex min-h-0 flex-1">
          <aside className="w-56 shrink-0 overflow-auto border-r border-[var(--border)] p-2 md:w-72" aria-label="Generated project files">
            <div className="mb-2 flex items-center gap-2 px-2 py-2 text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]"><Folder size={14} /> Project files</div>
            <Tree nodes={fileTree} depth={0} selectedPath={selectedPath} onSelect={path => { setSelectedPath(path); setPreviewMode("source"); }} expanded={expanded} toggle={toggleFolder} />
          </aside>
          <main className="flex min-w-0 flex-1 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-3 py-2">
              <span className="min-w-0 truncate text-xs text-[var(--muted-foreground)]">{previewMode === "app" ? "Interactive app preview" : matchingFile?.path ?? "Select a file"}</span>
              <div className="flex gap-1">
                <button type="button" onClick={() => setPreviewMode("source")} aria-pressed={previewMode === "source"}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs ${previewMode === "source" ? "bg-indigo-500/15 text-indigo-300" : "hover:bg-[var(--surface-hover)]"}`}><Code2 size={14} /> Source</button>
                <button type="button" onClick={() => setPreviewMode("app")} disabled={!appPreviewAvailable}
                  aria-pressed={previewMode === "app"} title={!appPreviewAvailable ? "Preview requires generated frontend files" : undefined}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-40 ${previewMode === "app" ? "bg-indigo-500/15 text-indigo-300" : "hover:bg-[var(--surface-hover)]"}`}><Eye size={14} /> App preview</button>
                {previewMode === "app" && <button type="button" onClick={() => { setPreviewRuntimeError(""); setLivePreview(""); setPreviewReloadKey(key => key + 1); }}
                  className="rounded-md px-2 py-1.5 text-xs hover:bg-[var(--surface-hover)]">Reload preview</button>}
              </div>
            </div>
            {previewMode === "source" && matchingFile && <pre className="min-h-0 flex-1 overflow-auto p-4 text-xs leading-5">{matchingFile.content}</pre>}
            {previewMode === "source" && !matchingFile && <div className="m-auto p-6 text-sm text-[var(--muted-foreground)]">Choose a generated file from the project tree.</div>}
            {previewMode === "app" && previewLoading && <div className="m-auto p-6 text-sm text-[var(--muted-foreground)]">Preparing the isolated application preview…</div>}
            {previewMode === "app" && livePreview && !livePreview.startsWith("<!doctype") && <div role="alert" className="m-6 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm">{livePreview}</div>}
            {previewMode === "app" && livePreview.startsWith("<!doctype") && <>
              <p className="border-b border-[var(--border)] px-3 py-2 text-xs text-[var(--muted-foreground)]">Sandboxed frontend preview. Solaraith does not start the generated backend; run it separately on its configured local API port (8080 or 8081). API requests pass through the local Vite proxy. Dashboard credentials and storage are not shared with this frame.</p>
              {previewRuntimeError && <p role="alert" className="border-b border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">Preview runtime error: {previewRuntimeError}</p>}
              <iframe ref={previewFrame} title="Sandboxed generated application preview" sandbox="allow-scripts" srcDoc={livePreview} key={previewReloadKey}
                className="min-h-0 flex-1 bg-white" referrerPolicy="no-referrer" />
            </>}
            {previewMode === "app" && !livePreview && htmlFile && <>
              <p className="border-b border-[var(--border)] px-3 py-2 text-xs text-[var(--muted-foreground)]">HTML is shown in an isolated sandbox. Inline interactions are enabled; outbound network requests and external resources are blocked.</p>
              {previewRuntimeError && <p role="alert" className="border-b border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">Preview runtime error: {previewRuntimeError}</p>}
              <iframe ref={previewFrame} title="Sandboxed generated HTML preview" sandbox="allow-scripts" srcDoc={safeHtmlPreview(htmlFile.content)} key={previewReloadKey} className="min-h-0 flex-1 bg-white" referrerPolicy="no-referrer" />
            </>}
            {previewMode === "app" && !livePreview && !htmlFile && <div className="m-auto p-6 text-sm text-[var(--muted-foreground)]">No supported web application files are available for live preview yet.</div>}
          </main>
        </div>
      </div>}
    </>
  );
}
