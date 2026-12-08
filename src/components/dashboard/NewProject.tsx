import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Check,
  ChevronDown,
  Code2,
  Database,
  Globe,
  Rocket,
  Server,
  ShieldCheck,
  Sparkles,
  TestTube2,
  WandSparkles,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createWorkflow, getWorkflows } from "../../services/workflowService";
import { createProject } from "../../services/projectService";

const projectTypes = [
  "Web Application",
  "SaaS Platform",
  "REST API",
  "Mobile Application",
];

const frontendOptions = [
  "React",
  "Next.js",
  "Vue",
  "Angular",
];

const backendOptions = [
  "Node.js",
  "Python",
  "Java",
  "Go",
];

const databaseOptions = [
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "SQLite",
];

const agents = [
  {
    name: "Requirement Agent",
    description: "Understand and structure requirements",
    icon: BrainCircuit,
  },
  {
    name: "Architecture Agent",
    description: "Design scalable system architecture",
    icon: Server,
  },
  {
    name: "Frontend Agent",
    description: "Build the project-specific web interface",
    icon: Code2,
  },
  {
    name: "Backend Agent",
    description: "Generate APIs and business logic",
    icon: Code2,
  },
  {
    name: "Database Agent",
    description: "Design schema and relationships",
    icon: Database,
  },
  {
    name: "Testing Agent",
    description: "Create automated test suites",
    icon: TestTube2,
  },
  {
    name: "Code Review Agent",
    description: "Inspect saved source and report concrete findings",
    icon: ShieldCheck,
  },
  {
    name: "DevOps Agent",
    description: "Prepare production deployment",
    icon: Rocket,
  },
];

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-medium text-[var(--foreground-secondary)]">
        {label}
      </label>

      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 pr-10 text-sm text-[var(--foreground)] outline-none transition-all focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/10"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
      </div>
    </div>
  );
}

export default function NewProject() {
  const navigate = useNavigate();

  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [additionalInstructions, setAdditionalInstructions] = useState("");
  const [projectType, setProjectType] = useState(projectTypes[0]);
  const [frontend, setFrontend] = useState(frontendOptions[0]);
  const [backend, setBackend] = useState(backendOptions[0]);
  const [database, setDatabase] = useState(databaseOptions[0]);

  const [savedDraft, setSavedDraft] = useState<{ id: string; name: string; description: string }>();
  const [generated, setGenerated] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  const canGenerate =
    projectName.trim().length > 2 &&
    description.trim().length > 10;

  const handleGenerate = async () => {
    if (!canGenerate || isGenerating) {
      return;
    }

    setIsGenerating(true);
    setError("");

    try {
      const name = projectName.trim();
      const requirements = [
        description.trim(),
        additionalInstructions.trim() && `Additional instructions:\n${additionalInstructions.trim()}`,
        `Selected project type: ${projectType}. Preferred frontend: ${frontend}. Preferred backend: ${backend}. Preferred database: ${database}.`,
      ].filter(Boolean).join("\n\n");
      const retry = savedDraft?.name === name && savedDraft.description === requirements;
      const project = retry ? savedDraft : await createProject({ name, description: requirements });

      setSavedDraft({ id: project.id, name, description: requirements });
      sessionStorage.setItem("solaraith_selected_project_id", project.id);

      if (!retry || (await getWorkflows(project.id)).length === 0) {
        await createWorkflow(project.id);
      }
      setGenerated(true);

      setTimeout(() => {
        navigate("/dashboard/project");
      }, 900);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to create project.";

      setError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Ambient Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[15%] top-[5%] h-[450px] w-[450px] rounded-full bg-indigo-500/[0.06] blur-[140px]" />

        <div className="absolute bottom-[10%] right-[10%] h-[400px] w-[400px] rounded-full bg-cyan-500/[0.045] blur-[130px]" />
      </div>

      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)] transition-all hover:bg-[var(--surface-hover)] hover:text-[var(--foreground)]"
              aria-label="Back to dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>

            <div>
              <p className="text-sm font-semibold">
                New Project
              </p>

              <p className="hidden text-[10px] text-[var(--muted-foreground)] sm:block">
                AI Engineering Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-1.5">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />

            <span className="text-[10px] font-medium text-emerald-500">
              AI Core Online
            </span>
          </div>
        </div>
      </header>

      <div className="relative mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/[0.06] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.17em] text-indigo-500">
            <WandSparkles className="h-3.5 w-3.5" />
            AI Project Generator
          </div>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Turn your idea into{" "}
            <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 bg-clip-text text-transparent">
              software.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)] sm:text-base">
            Describe what you want to build. Solaraith will transform
            your requirements into an organized AI engineering workflow.
          </p>
        </motion.div>

        {/* Main Workspace */}
        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Form */}
          <motion.section
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_20px_70px_var(--shadow)] backdrop-blur-2xl sm:p-7"
          >
            {/* Project Details */}
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                  <FolderIcon />
                </div>

                <div>
                  <h2 className="text-sm font-semibold">
                    Project Details
                  </h2>

                  <p className="text-xs text-[var(--muted-foreground)]">
                    Start with the core idea.
                  </p>
                </div>

              </div>

              <div className="mt-6 space-y-5">
                {/* Project Name */}
                <div>
                  <label className="mb-2 block text-xs font-medium text-[var(--foreground-secondary)]">
                    Project Name
                  </label>

                  <input
                    value={projectName}
                    onChange={(e) => {
                      setProjectName(e.target.value);
                      setError("");
                    }}
                    placeholder="e.g. Internship Management System"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--subtle-foreground)] transition-all focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/10"
                  />
                </div>

                {/* Description */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="block text-xs font-medium text-[var(--foreground-secondary)]">
                      Project Description
                    </label>

                    <span className="text-[10px] text-[var(--subtle-foreground)]">
                      {description.length} characters
                    </span>
                  </div>

                  <textarea
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      setError("");
                    }}
                    rows={7}
                    placeholder="Describe the application you want to build. Include its purpose, main users, important features, integrations, and technical requirements..."
                    className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm leading-6 text-[var(--foreground)] outline-none placeholder:text-[var(--subtle-foreground)] transition-all focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/10"
                  />

                  {/* Example */}
                  <button
                    type="button"
                    onClick={() => {
                      setProjectName(
                        "AI Internship Management System",
                      );

                      setDescription(
                        "Build an AI-powered internship management platform where students can discover internships, companies can post opportunities, and administrators can manage applications. Include authentication, student profiles, internship recommendations, application tracking, notifications, dashboards, and a PostgreSQL database.",
                      );

                      setError("");
                    }}
                    className="mt-2 text-[10px] text-indigo-500 transition-colors hover:text-indigo-400"
                  >
                    Try an example →
                  </button>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[var(--foreground-secondary)]">
                    Additional Instructions <span className="text-[var(--muted-foreground)]">(optional)</span>
                  </label>
                  <textarea
                    value={additionalInstructions}
                    onChange={(e) => {
                      setAdditionalInstructions(e.target.value);
                      setError("");
                    }}
                    rows={3}
                    placeholder="Constraints, preferred behavior, or details Gemini should follow..."
                    className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm leading-6 text-[var(--foreground)] outline-none placeholder:text-[var(--subtle-foreground)] transition-all focus:border-indigo-400/40 focus:ring-2 focus:ring-indigo-500/10"
                  />
                </div>

                {/* Project Type */}
                <SelectField
                  label="Project Type"
                  value={projectType}
                  options={projectTypes}
                  onChange={setProjectType}
                />
              </div>
            </div>

            {/* Technology */}
            <div className="mt-9 border-t border-[var(--border)] pt-7">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                  <Code2 className="h-4 w-4" />
                </div>

                <div>
                  <h2 className="text-sm font-semibold">
                    Technology Stack
                  </h2>

                  <p className="text-xs text-[var(--muted-foreground)]">
                    Choose your preferred technologies.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <SelectField
                  label="Frontend"
                  value={frontend}
                  options={frontendOptions}
                  onChange={setFrontend}
                />

                <SelectField
                  label="Backend"
                  value={backend}
                  options={backendOptions}
                  onChange={setBackend}
                />

                <SelectField
                  label="Database"
                  value={database}
                  options={databaseOptions}
                  onChange={setDatabase}
                />
              </div>
            </div>

            {/* Selected Stack */}
            <div className="mt-7 rounded-2xl border border-[var(--border)] bg-[var(--surface-hover)] p-4">
              <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--subtle-foreground)]">
                Selected Stack
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {[projectType, frontend, backend, database].map(
                  (item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/15 bg-indigo-500/[0.07] px-3 py-1.5 text-[10px] font-medium text-indigo-500"
                    >
                      <Check className="h-3 w-3" />
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>

            {/* Generate */}
            <div className="mt-7 border-t border-[var(--border)] pt-6">
              <button
                type="button"
                disabled={!canGenerate || isGenerating}
                onClick={handleGenerate}
                className={`group flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all duration-300 ${
                  canGenerate && !isGenerating
                    ? "bg-gradient-to-r from-indigo-500 via-purple-500 to-blue-500 text-white shadow-[0_0_35px_rgba(99,102,241,0.2)] hover:-translate-y-0.5 hover:shadow-[0_0_45px_rgba(99,102,241,0.35)]"
                    : "cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-white/[0.06] dark:text-white/25"
                }`}
              >
                <Sparkles className="h-4 w-4" />

                {generated
                  ? "Project Generation Started"
                  : isGenerating
                    ? "Creating Project..."
                    : "Generate Project"}

                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              {/* Backend Error */}
              {error && (
                <p className="mt-3 text-center text-xs text-red-500">
                  {error}
                </p>
              )}

              {!canGenerate && (
                <p className="mt-3 text-center text-[10px] text-[var(--subtle-foreground)]">
                  Enter a project name and a detailed description to
                  continue.
                </p>
              )}
            </div>
          </motion.section>

          {/* Agent Pipeline */}
          <motion.aside
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.2 }}
            className="h-fit rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_20px_70px_var(--shadow)] backdrop-blur-2xl sm:p-6 lg:sticky lg:top-24"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold">
                  AI Engineering Team
                </h2>

                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {agents.length} specialized agents
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
                <BrainCircuit className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-6 space-y-2">
              {agents.map((agent, index) => {
                const Icon = agent.icon;

                return (
                  <motion.div
                    key={agent.name}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: 0.3 + index * 0.06,
                    }}
                    className={`group relative flex items-center gap-3 rounded-xl border p-3 transition-all duration-300 ${
                      generated && index === 0
                        ? "border-cyan-400/20 bg-cyan-400/[0.05]"
                        : "border-[var(--border)] bg-[var(--surface-hover)] hover:border-indigo-400/20"
                    }`}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-indigo-500">
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold">
                        {agent.name}
                      </p>

                      <p className="mt-0.5 truncate text-[10px] text-[var(--muted-foreground)]">
                        {agent.description}
                      </p>
                    </div>

                    <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                      {generated && index === 0 ? (
                        <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.7)]" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--subtle-foreground)]" />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Pipeline */}
            <div className="mt-6 rounded-2xl border border-indigo-400/10 bg-indigo-500/[0.04] p-4">
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-indigo-500" />

                <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-indigo-500">
                  Autonomous Pipeline
                </p>
              </div>

              <p className="mt-2 text-[10px] leading-5 text-[var(--muted-foreground)]">
                Agents analyze, build, validate, review, secure, and
                prepare your application for deployment.
              </p>
            </div>
          </motion.aside>
        </div>

        {/* Generation Status */}
        {generated && (
          <motion.section
            initial={{ opacity: 0, y: 20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            transition={{ duration: 0.5 }}
            className="mt-6 overflow-hidden rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.04] p-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500">
                  <Sparkles className="h-4 w-4" />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Engineering workflow initialized
                  </p>

                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Requirement Agent is analyzing your project.
                  </p>
                </div>
              </div>

              <Link
                to="/dashboard/agents"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.07] px-4 py-2.5 text-xs font-semibold text-cyan-500 transition-all hover:bg-cyan-400/[0.12]"
              >
                Open Agent Center
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.section>
        )}
      </div>
    </main>
  );
}

function FolderIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4 w-4"
    >
      <path
        d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5v-9Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
