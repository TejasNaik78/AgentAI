# Solaraith

Solaraith is a local-first workspace for turning project requirements into versioned software deliverables. Its verified frontend-first workflow can generate an interactive website, compile it, persist the source and preview, and deliver both through the authenticated dashboard.

## Architecture

| Layer | Technology and responsibility |
|---|---|
| Dashboard | React, TypeScript, Vite, and Tailwind CSS. Project and workflow management, stage status, source viewer, ZIP export, and sandboxed preview. |
| API and orchestration | Java 21 or later, Spring Boot, Spring Security, JWT, Spring AI, and a workflow executor. |
| Persistence | PostgreSQL stores projects, tasks, source artifacts, checkpoint fingerprints, revisions, diagnostics, and compiled previews. |
| Generation | Ollama for local models and an optional OpenAI-compatible adapter for separately approved remote workflows, including Gemini. |
| Validation | Structured output validation, strict TypeScript checking, Vite production builds, and artifact validation before persistence. |

The workflow runs Requirements, Architecture, Frontend, Backend, Database, Testing, Code Review, and DevOps in order. **Full-stack application** is the default. **Website** is an explicit frontend-first mode. It keeps all eight stages and records backend and database work as deferred.

## Run locally

Install a current Node.js LTS release supported by the pinned Vite version, Java 21 or later, Maven, PostgreSQL, and Ollama if you plan to use local generation. From the repository root:

```sh
npm ci
npm run dev
```

Create a PostgreSQL database named `solaraith_db` owned by the application’s local database role. In a separate backend terminal, configure the following environment variables through your shell or local secret manager.

| Variable | Local example or purpose |
|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/solaraith_db` |
| `DB_USERNAME` | Your local application database role |
| `DB_PASSWORD` | The password for that database role, supplied privately |
| `JWT_SECRET` | A strong, locally provisioned signing secret |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` |
| `OLLAMA_BASE_URL` | `http://localhost:11434` |
| `OLLAMA_MODEL` | `llama3.2` by default, or another installed model |
| `SOLARAITH_WEBSITE_TOOLING_ROOT` | Absolute repository root containing the installed TypeScript and Vite tools |
| `SOLARAITH_REMOTE_ENABLED` | `false` by default |

The local schema configuration uses Hibernate `update` by default. To run the backend, start at the repository root:

```sh
export SOLARAITH_WEBSITE_TOOLING_ROOT="$PWD"
cd backend
mvn spring-boot:run
```

Open the dashboard at the Vite URL shown in the terminal (usually `http://localhost:5173`). The frontend uses the same-origin `/api` path, which Vite proxies to the backend at `http://127.0.0.1:8081`; set `VITE_API_BASE_URL` only when using a different API origin.

## Generate and preview a website

1. In **New Project**, enter the requirements and select **Website**. Click **Create Website Workflow** and confirm that it is **Pending**.
2. Configure the desired generation route. For a remote run, copy the exact **Workflow approval scope** shown in **Generated deliverables** and review the requirements that will be sent.
3. Start the workflow. After it completes, use **Preview Website**, **View Source Code**, or **Download ZIP** under **Generated deliverables**.

Website mode validates and saves App.tsx separately from the stylesheet. A retry checks the saved dependencies and resumes from the earliest invalid or missing checkpoint. Setting `SOLARAITH_WEBSITE_DETERMINISTIC_STYLING=true` enables local generation of missing or invalid CSS from the validated app structure and classes. A valid App.tsx can be reused with remote inference disabled. The dashboard sandbox blocks credential and privileged API access and scopes demo storage to the preview.

## Ollama and optional Gemini

The backend supports capability-specific settings using `APP_GENERATION_CAPABILITIES_<CAPABILITY>_PROVIDER`, with corresponding model, context, output, and timeout options. Ollama is the default. Remote generation requires explicit enablement, a provider configuration, and an exact project/workflow allowlist. Credentials such as `GEMINI_API_KEY` must be supplied through the environment.

The controlled Gemini route uses the billing-disabled free-tier project, `gemini-3.5-flash-lite`, zero cost settings, and a bounded request and token budget. Quota or billing errors stop generation. Transient HTTP 503 responses defer the next eligible dispatch. The active provider does not fall back to another provider. See the [benchmark and activation runbook](backend/benchmarks/README.md) for configuration, quota confirmation, and local-only checkpoint recovery.

### Run every agent with Gemini (PowerShell)

Start the backend from `backend` with `.\run-gemini.ps1`. The launcher asks for a billing-disabled confirmation, reads the API key without echoing it or saving it to a file, and asks for the daily limit and remaining requests shown for the model in Google AI Studio. It explicitly routes every workflow capability to Gemini 3.5 Flash Lite, uses JSON-object responses with local contract validation, sets zero cost/rate assumptions for the free-tier profile, and caps requests for this backend session (default 50, further bounded by the reported remaining quota). Keep your existing `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` set in that same PowerShell window before starting it. The launcher uses port 8081 by default and clears `GEMINI_API_KEY` when the backend stops.

This profile sends all project requirements and generated workflow content to Gemini. It is opt-in and permits all local workflow scopes only while this launcher is running. Do not use it for confidential project data. The default application configuration continues to use Ollama.

## Verification and current milestone

```sh
# From the repository root
npm run build
npm run lint -- --ignore-pattern node_modules --ignore-pattern dist

# Run in a separate checkout when the local backend is running.
cd backend
mvn test
```

Set `-Dsolaraith.test.website-tooling=/absolute/path/to/repository` for compiler and bundle integration tests. Provider regressions use mocked transports. Benchmarks that contact a model require explicit opt-in.

EventFlow completed all eight stages and was verified through the Solaraith dashboard. Gemini produced the validated App.tsx. Checkpoint recovery preserved it, and deterministic styling completed the build and preview without additional Gemini calls. The browser checks exercised responsive layouts, filtering, event details, registration, duplicate prevention, cancellation, and persistence. The downloadable source archive was checked byte-for-byte against the persisted source and reports.

This milestone covers local frontend-first generation and preview. EventFlow uses browser-local demo data. Generated server integration, production authentication, database migrations, full-stack live readiness, and public deployment still require separate verification. Further validation should cover another website domain and preview retrieval after a separately authorized restart.
