package com.solaraith.backend.service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

/** Builds the generated React shell from a small UI description and the actual API client. */
final class FrontendTemplateGenerator {
    private static final Pattern API_FUNCTION = Pattern.compile(
            "export\\s+async\\s+function\\s+([A-Za-z_$][\\w$]*)\\s*\\(([^)]*)\\)");
    private final ObjectMapper mapper;

    FrontendTemplateGenerator(ObjectMapper mapper) {
        this.mapper = mapper;
    }

    String app(String projectName, String requirements, String uiSpec, String apiSource) {
        String title = nonblank(projectName, "Project workspace");
        String subtitle = excerpt(requirements, 140);
        List<String> navigation = List.of("Overview", "Records", "Activity");
        List<String> features = List.of("Search records", "Refresh live data", "Responsive workspace");
        String accent = "#7c6cff";
        try {
            JsonNode spec = mapper.readTree(stripFence(uiSpec));
            title = text(spec, "title", title, 60);
            subtitle = text(spec, "subtitle", subtitle, 140);
            navigation = strings(spec.path("navigation"), navigation, 5, 30);
            features = strings(spec.path("features"), features, 5, 48);
            String configuredAccent = text(spec.path("theme"), "accent", "", 20);
            if (configuredAccent.matches("#[0-9a-fA-F]{6}")) accent = configuredAccent;
        } catch (Exception ignored) {
            // The UI remains usable from the deterministic defaults if a model omits valid JSON.
        }

        ApiRead read = firstReadOperation(apiSource);
        String specJson = json(new UiSpec(title, subtitle, navigation, features, accent));
        String operationJson = read == null ? "null" : json(read.name());
        String argsJson = read == null ? "[]" : json(read.arguments());
        return """
                import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
                import * as api from "./api";

                type Row = Record<string, unknown>;
                const spec = %s;
                const readOperation: string | null = %s;
                const readArguments: string[] = %s;
                const client = api as unknown as Record<string, (...args: unknown[]) => Promise<unknown>>;
                const rowsOf = (value: unknown): Row[] => {
                  if (Array.isArray(value)) return value.filter((row): row is Row => !!row && typeof row === "object");
                  if (value && typeof value === "object") {
                    const object = value as Row;
                    if (Array.isArray(object.content)) return rowsOf(object.content);
                    return [object];
                  }
                  return [];
                };
                const labelOf = (value: string) => value.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase());
                const display = (value: unknown) => value == null ? "—" : typeof value === "object" ? JSON.stringify(value) : String(value);

                export default function App() {
                  const [page, setPage] = useState(spec.navigation[0] ?? "Overview");
                  const [records, setRecords] = useState<Row[]>([]);
                  const [query, setQuery] = useState("");
                  const [loading, setLoading] = useState(false);
                  const [error, setError] = useState("");
                  const [lastUpdated, setLastUpdated] = useState("");
                  const loadRecords = useCallback(async () => {
                    if (!readOperation || !client[readOperation]) return;
                    setLoading(true);
                    setError("");
                    try {
                      const result = await client[readOperation](...readArguments);
                      setRecords(rowsOf(result));
                      setLastUpdated(new Date().toLocaleTimeString());
                    } catch (failure) {
                      setError(failure instanceof Error ? failure.message : "Could not load project data.");
                    } finally { setLoading(false); }
                  }, []);
                  useEffect(() => { void loadRecords(); }, [loadRecords]);
                  const visibleRecords = useMemo(() => records.filter(row =>
                    Object.values(row).some(value => display(value).toLowerCase().includes(query.toLowerCase()))), [records, query]);
                  const columns = visibleRecords[0] ? Object.keys(visibleRecords[0]).slice(0, 6) : [];
                  return <div className="workspace" style={{ "--accent": spec.theme.accent } as CSSProperties}>
                    <aside className="sidebar"><div className="brand"><span className="brand-mark">✦</span><span>{spec.title}<small>PROJECT WORKSPACE</small></span></div>
                      <p className="eyebrow">WORKSPACE</p><nav>{spec.navigation.map((item: string) => <button key={item} className={page === item ? "nav-item active" : "nav-item"} onClick={() => setPage(item)}><span className="nav-dot" />{item}</button>)}</nav>
                      <div className="sidebar-bottom"><span className="online-dot" /> API connected</div>
                    </aside>
                    <main className="main"><header className="topbar"><div><span className="eyebrow">SOLARAITH / {page.toUpperCase()}</span><h1>{page === "Overview" ? spec.title : page}</h1><p>{spec.subtitle}</p></div><button className="primary" onClick={() => void loadRecords()} disabled={loading}>{loading ? "Refreshing…" : "↻ Refresh data"}</button></header>
                      <section className="stats"><article className="stat-card"><span>Total records</span><strong>{records.length}</strong><small>From your project API</small></article><article className="stat-card"><span>Visible results</span><strong>{visibleRecords.length}</strong><small>Updated {lastUpdated || "when loaded"}</small></article><article className="stat-card"><span>Workspace status</span><strong className="status">{loading ? "Loading" : error ? "Needs attention" : "Ready"}</strong><small>{readOperation ? "Live API enabled" : "Local preview"}</small></article></section>
                      <section className="panel"><div className="panel-head"><div><h2>{page === "Overview" ? "Project data" : page}</h2><p>Live records from the configured application API</p></div><label className="search"><span>⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search records" /></label></div>
                        {error && <div className="notice" role="alert"><strong>Data could not be loaded</strong><span>{error}</span><button onClick={() => void loadRecords()}>Try again</button></div>}
                        {!error && loading && <div className="empty">Loading project data…</div>}
                        {!error && !loading && visibleRecords.length > 0 && <div className="table-wrap"><table><thead><tr>{columns.map(column => <th key={column}>{labelOf(column)}</th>)}</tr></thead><tbody>{visibleRecords.map((row, index) => <tr key={String(row.id ?? index)}>{columns.map(column => <td key={column}>{display(row[column])}</td>)}</tr>)}</tbody></table></div>}
                        {!error && !loading && visibleRecords.length === 0 && <div className="empty"><span className="empty-icon">⌁</span><strong>{query ? "No matching records" : "Your workspace is ready"}</strong><span>{query ? "Try another search." : readOperation ? "No records yet. Add data through your connected application." : "This project has no read endpoint configured yet."}</span></div>}
                      </section>
                      <section className="feature-grid">{spec.features.map((feature: string, index: number) => <article className="feature" key={feature}><span className="feature-index">0{index + 1}</span><strong>{feature}</strong><span>Included in this workspace</span></article>)}</section>
                    </main>
                  </div>;
                }
                """.formatted(specJson, operationJson, argsJson);
    }

    String styles() {
        return """
                :root{font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:#f4f5fb;background:#080a13;font-synthesis:none;text-rendering:optimizeLegibility}*{box-sizing:border-box}body{margin:0;min-width:320px;min-height:100vh}.workspace{--accent:#7c6cff;min-height:100vh;display:grid;grid-template-columns:250px 1fr;background:radial-gradient(ellipse at 78% -15%,color-mix(in srgb,var(--accent) 16%,transparent),transparent 38%),#080a13}.sidebar{border-right:1px solid #202333;background:#0b0d18;padding:28px 18px;display:flex;flex-direction:column;min-height:100vh}.brand{display:flex;align-items:center;gap:12px;font:700 14px ui-sans-serif,system-ui,sans-serif}.brand-mark{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;color:white;background:linear-gradient(135deg,var(--accent),#a44dff);font-size:20px}.brand small{display:block;margin-top:4px;color:#757b92;font:600 9px ui-sans-serif,sans-serif;letter-spacing:1.4px}.eyebrow{font-size:10px;font-weight:700;letter-spacing:1.5px;color:#858ba3}.sidebar>.eyebrow{margin:46px 10px 14px}nav{display:grid;gap:6px}.nav-item{border:0;background:transparent;color:#a9aec1;text-align:left;padding:12px;border-radius:10px;display:flex;align-items:center;gap:11px;cursor:pointer;font:600 13px ui-sans-serif,sans-serif}.nav-item:hover,.nav-item.active{color:#fff;background:color-mix(in srgb,var(--accent) 17%,#151726)}.nav-dot{width:7px;height:7px;border-radius:50%;background:#555b70}.active .nav-dot{background:var(--accent);box-shadow:0 0 10px var(--accent)}.sidebar-bottom{margin-top:auto;color:#a8aec2;font-size:12px;display:flex;align-items:center;gap:9px;padding:12px}.online-dot{width:8px;height:8px;border-radius:50%;background:#20d49a}.main{max-width:1440px;width:100%;padding:48px clamp(22px,5vw,76px);margin:auto}.topbar{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-bottom:30px}.topbar h1{font:800 clamp(27px,3vw,38px) ui-sans-serif,system-ui,sans-serif;margin:10px 0 6px;letter-spacing:-1.3px}.topbar p,.panel-head p{margin:0;color:#9298ad;font-size:14px}.primary{border:0;border-radius:10px;padding:12px 17px;color:white;background:var(--accent);font-weight:700;cursor:pointer;box-shadow:0 7px 24px color-mix(in srgb,var(--accent) 27%,transparent)}.primary:disabled{opacity:.65;cursor:wait}.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;margin-bottom:20px}.stat-card,.panel,.feature{background:linear-gradient(145deg,#141725,#10121e);border:1px solid #25293a;border-radius:16px}.stat-card{padding:21px}.stat-card span,.stat-card small{display:block;color:#9298ad;font-size:12px}.stat-card strong{display:block;margin:10px 0 6px;font:800 27px ui-sans-serif,system-ui,sans-serif}.stat-card .status{font-size:18px;color:#48d6a5}.panel{padding:23px;min-height:280px}.panel-head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:20px}.panel-head h2{font:700 18px ui-sans-serif,system-ui,sans-serif;margin:0 0 6px}.search{display:flex;align-items:center;gap:8px;border:1px solid #2a2e40;background:#0c0e18;border-radius:9px;padding:9px 12px;color:#949ab0}.search input{border:0;outline:0;background:transparent;color:white;font:13px ui-sans-serif,sans-serif;width:170px}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;text-align:left}th{padding:11px 12px;color:#848ba3;font-size:10px;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #292d3c}td{padding:14px 12px;color:#d9dcec;font-size:13px;border-bottom:1px solid #202333;max-width:300px;overflow-wrap:anywhere}.empty{min-height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#9198af;text-align:center;font-size:13px}.empty strong{color:#f3f4fb;font-size:15px}.empty-icon{font-size:28px;color:var(--accent)}.notice{display:grid;gap:8px;border:1px solid #743b49;background:#281821;border-radius:12px;padding:16px;color:#ffc4ce;font-size:13px}.notice button{justify-self:start;border:0;background:transparent;color:#fff;text-decoration:underline;cursor:pointer}.feature-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:16px}.feature{padding:17px;display:grid;gap:8px}.feature-index{color:var(--accent);font-size:11px;font-weight:700}.feature strong{font-size:13px}.feature>span:last-child{font-size:11px;color:#858ba3}@media(max-width:760px){.workspace{grid-template-columns:1fr}.sidebar{min-height:auto;padding:14px 16px;border-right:0;border-bottom:1px solid #202333}.sidebar>.eyebrow,.sidebar-bottom{display:none}nav{display:flex;overflow:auto;margin-top:14px}.nav-item{white-space:nowrap;padding:9px}.main{padding:28px 16px}.topbar{align-items:flex-start;flex-direction:column}.stats{grid-template-columns:1fr}.feature-grid{grid-template-columns:1fr}.panel{padding:16px}.panel-head{align-items:flex-start;flex-direction:column}.search,.search input{width:100%}}
                """;
    }

    private ApiRead firstReadOperation(String api) {
        if (api == null) return null;
        Matcher matcher = API_FUNCTION.matcher(api);
        ApiRead fallback = null;
        while (matcher.find()) {
            String name = matcher.group(1);
            List<String> args = new ArrayList<>();
            for (String raw : matcher.group(2).split(",")) {
                String argument = raw.strip();
                if (argument.isBlank() || argument.startsWith("options") || argument.contains("=")) continue;
                String identifier = argument.split(":", 2)[0].strip();
                args.add(identifier.equalsIgnoreCase("id") ? "1" : "demo");
            }
            ApiRead candidate = new ApiRead(name, args);
            if (fallback == null) fallback = candidate;
            if (name.matches("(?i)(get|list|fetch|find).*")) return candidate;
        }
        return fallback;
    }

    private String json(Object value) {
        try { return mapper.writeValueAsString(value); }
        catch (Exception exception) { throw new IllegalStateException("Could not serialize frontend template data", exception); }
    }

    private static String stripFence(String value) {
        if (value == null) return "{}";
        return value.strip().replaceFirst("^```(?:json)?\\s*", "").replaceFirst("\\s*```$", "");
    }

    private static String text(JsonNode node, String field, String fallback, int max) {
        String value = node.path(field).asText("").replaceAll("[\\r\\n\\t]+", " ").strip();
        if (value.isBlank()) return fallback;
        return value.substring(0, Math.min(max, value.length()));
    }

    private static List<String> strings(JsonNode node, List<String> fallback, int count, int max) {
        if (!node.isArray()) return fallback;
        List<String> values = new ArrayList<>();
        node.forEach(item -> {
            if (item.isTextual() && !item.asText().isBlank() && values.size() < count) {
                String value = item.asText().replaceAll("[\\r\\n\\t]+", " ").strip();
                values.add(value.substring(0, Math.min(max, value.length())));
            }
        });
        return values.isEmpty() ? fallback : List.copyOf(values);
    }

    private static String excerpt(String value, int max) {
        if (value == null || value.isBlank()) return "A focused workspace for your project.";
        String compact = value.replaceAll("\\s+", " ").strip();
        return compact.substring(0, Math.min(max, compact.length()));
    }

    private static String nonblank(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value.strip();
    }

    private record ApiRead(String name, List<String> arguments) {}
    private record UiSpec(String title, String subtitle, List<String> navigation, List<String> features, Theme theme) {
        UiSpec(String title, String subtitle, List<String> navigation, List<String> features, String accent) {
            this(title, subtitle, navigation, features, new Theme(accent));
        }
    }
    private record Theme(String accent) {}
}
