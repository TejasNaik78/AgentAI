package com.solaraith.backend.service;

import java.net.URI;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Component;

@Component
final class ContractDrivenApiClientGenerator {
    private static final Pattern API_BASE_PATH = Pattern.compile(
            "(?im)^\\s*(?:\\|\\s*)?API base path\\s*(?:\\|\\s*|:\\s*)(/[^\\s|]*)");
    private static final Pattern BACKEND_ORIGIN = Pattern.compile(
            "(?im)^\\s*\\|\\s*Backend\\s*\\|\\s*(https?://[^\\s|]+)");
    private static final Pattern FRONTEND_ORIGIN = Pattern.compile(
            "(?im)^\\s*\\|\\s*Frontend\\s*\\|\\s*(https?://[^\\s|]+)");
    private static final Pattern ARCHITECTURE_BACKEND_ORIGIN = Pattern.compile(
            "(?im)^\\s*(?:[-*]\\s*)?Backend\\s+origin\\s*[:=]\\s*(https?://[^\\s|]+)");
    private static final Pattern SOURCE_ROUTE_NORMALIZATION = Pattern.compile(
            "(?is)\\b(?!(?:basepath|apibaseurl|baseurl)\\b)"
                    + "(?:route|path|endpoint|[A-Za-z_$][\\w$]*(?:route|path|endpoint))"
                    + "\\s*\\.\\s*replace\\s*\\(\\s*/\\^\\\\?/\\+");
    private static final Pattern CONDITIONAL_ROUTE_NORMALIZATION = Pattern.compile(
            "(?s)\\b([A-Za-z_$][\\w$]*)\\.startsWith\\(\\s*['\"]/['\"]\\s*\\)\\s*\\?\\s*\\1\\.slice\\(\\s*1\\s*\\)");
    private static final Pattern HTTP_FAILURE_CHECK = Pattern.compile(
            "(?s)(?:!\\s*response\\s*\\.\\s*ok|response\\s*\\.\\s*ok\\s*===?\\s*false|"
                    + "response\\s*\\.\\s*status\\s*(?:>=\\s*(?:300|400)|>\\s*399))");
    private static final Pattern RESPONSE_JSON = Pattern.compile(
            "\\bresponse\\s*\\.\\s*json\\s*\\(\\s*\\)");
    private static final Pattern JSON_TEXT_PARSING = Pattern.compile(
            "\\bJSON\\s*\\.\\s*parse\\s*\\(");
    private static final Pattern EXPORT_DECLARATION = Pattern.compile(
            "(?m)\\bexport\\s+(?:async\\s+)?(?:function|const|let|var)\\s+([A-Za-z_$][\\w$]*)");
    private static final List<String> METHODS = ApplicationContractFormat.METHODS;
    private static final Set<String> CLIENT_BINDINGS = Set.of(
            "arguments", "eval", "await", "yield", "let", "delete", "typeof", "function", "class",
            "enum", "implements", "interface", "package", "private", "protected", "public",
            "instanceof", "in", "new", "var", "const", "export", "extends", "import", "debugger",
            "with", "super", "this", "null", "true", "false", "switch", "case", "default", "return",
            "throw", "try", "catch", "finally", "for", "while", "do", "if", "else", "break", "continue", "void",
            "apiRequest", "joinApiRoute", "API_BASE_URL", "ApiRequestOptions", "ContractAuthentication",
            "String", "URL", "Headers", "Object", "JSON", "fetch", "Error", "TextEncoder", "btoa",
            "encodeURIComponent", "undefined", "Array", "Record", "Promise");

    static boolean validOperationId(String name) {
        return name.matches("[A-Za-z_$][A-Za-z0-9_$]*") && !CLIENT_BINDINGS.contains(name);
    }

    static boolean validPathBinding(String name) {
        return validOperationId(name) && !Set.of("body", "options").contains(name);
    }

    static boolean validRoute(String route) {
        return ApplicationContractFormat.ROUTE.matcher(route).matches()
                && java.util.Arrays.stream(route.split("/")).noneMatch(Set.of(".", "..")::contains);
    }

    enum Authentication {
        NONE, BEARER, BASIC, COOKIE, CUSTOM
    }

    record Operation(String method, String route, String name, Authentication authentication,
            String bodyType, String returnType, Map<String, String> pathTypes) {}

    record Contract(String baseUrl, String basePath, List<Operation> operations) {}

    Contract parse(String source) {
        if (source == null || source.isBlank()) {
            throw new IllegalArgumentException("Application contract is missing; the API client cannot be generated.");
        }
        validateRequiredSections(source);
        String basePath = apiBasePath(source);
        String baseUrl = backendOrigin(source) + basePath;
        var backend = parseRoutes(subsection(source, ApplicationContractFormat.ROUTES, "Backend"), true);
        var frontend = parseRoutes(subsection(source, ApplicationContractFormat.ROUTES, "Frontend"), false);
        if (frontend.isEmpty()) {
            throw new IllegalArgumentException(
                    "Application contract is missing frontend HTTP operations; add a Frontend routes table.");
        }
        var backendByRoute = new LinkedHashMap<String, RouteRow>();
        for (RouteRow route : backend) {
            if (!basePath.isEmpty() && (route.route().equals(basePath) || route.route().startsWith(basePath + "/"))) {
                throw new IllegalArgumentException("Backend route " + route.method() + " " + route.route()
                        + " repeats API base path " + basePath + ".");
            }
            backendByRoute.put(route.method() + " " + route.route(), route);
        }

        Map<String, String> signatures = frontendSignatures(source);
        var operations = new ArrayList<Operation>();
        for (RouteRow route : frontend) {
            if (!basePath.isEmpty() && (route.route().equals(basePath) || route.route().startsWith(basePath + "/"))) {
                throw new IllegalArgumentException("Frontend route " + route.method() + " " + route.route()
                        + " repeats API base path " + basePath + ".");
            }
            RouteRow backendRoute = backendByRoute.get(route.method() + " " + route.route());
            if (backendRoute == null) {
                boolean pathParameterMismatch = backend.stream().anyMatch(candidate ->
                        candidate.method().equals(route.method())
                                && routeShape(candidate.route()).equals(routeShape(route.route())));
                if (pathParameterMismatch) {
                    throw new IllegalArgumentException("Frontend and backend path parameters differ for "
                            + route.method() + " " + route.route() + ".");
                }
                boolean methodMismatch = backend.stream()
                        .anyMatch(candidate -> candidate.route().equals(route.route()));
                if (methodMismatch) {
                    throw new IllegalArgumentException("Frontend and backend HTTP methods differ for "
                            + route.route() + ".");
                }
                throw new IllegalArgumentException("Frontend route " + route.method() + " " + route.route()
                        + " is not present in the backend route table; align the contract before generation.");
            }
            Authentication authentication = route.authenticationSpecified()
                    ? route.authentication()
                    : backendRoute.authentication();
            if (route.authenticationSpecified() && route.authentication() != backendRoute.authentication()) {
                throw new IllegalArgumentException("Authentication differs between frontend and backend for "
                        + route.method() + " " + route.route() + ".");
            }
            if (!route.roles().isBlank() && !backendRoute.roles().isBlank()
                    && !normalizeRoles(route.roles()).equals(normalizeRoles(backendRoute.roles()))) {
                throw new IllegalArgumentException("Roles differ between frontend and backend for "
                        + route.method() + " " + route.route() + ".");
            }
            String operationName = route.operationName();
            if (!validOperationId(operationName)) {
                throw new IllegalArgumentException("Frontend route " + route.method() + " " + route.route()
                        + " must declare a valid Operation ID.");
            }
            if (routeParameters(route.route()).keySet().stream().anyMatch(name -> !validPathBinding(name))) {
                throw new IllegalArgumentException("Path parameter conflicts with the TypeScript client for " + operationName + ".");
            }
            String signature = signatures.get(operationName);
            if (signature == null) {
                throw new IllegalArgumentException("Frontend Operation ID " + operationName
                        + " must have a matching Java service signature.");
            }
            for (String parameter : routeParameters(route.route()).keySet()) {
                if (!Pattern.compile("\\b" + Pattern.quote(parameter) + "\\b").matcher(signature).find()) {
                    throw new IllegalArgumentException("Path parameter " + parameter + " for Operation ID "
                            + operationName + " is missing from its frontend service signature.");
                }
            }
            if (!route.bodyType().equals(backendRoute.bodyType()) || !route.returnType().equals(backendRoute.returnType())
                    || !route.pathTypes().equals(backendRoute.pathTypes())) {
                throw new IllegalArgumentException("Parameter, request body, or return type differs for " + route.method() + " " + route.route() + ".");
            }
            String body = route.bodyType().isBlank()
                    ? (Set.of("POST", "PUT", "PATCH").contains(route.method()) ? "unknown" : "none")
                    : route.bodyType();
            operations.add(new Operation(route.method(), route.route(), operationName, authentication,
                    body, route.returnType(), route.pathTypes()));
        }
        var duplicateNames = operations.stream().map(Operation::name).distinct().count() != operations.size();
        if (duplicateNames) {
            throw new IllegalArgumentException("Frontend operation names must be unique in the application contract.");
        }
        operations.sort(Comparator.comparing(Operation::name));
        return new Contract(baseUrl, basePath, List.copyOf(operations));
    }

    void validateContract(String source) {
        parse(source);
    }

    void validateArchitectureReport(String source) {
        apiBasePath(source);
        architectureBackendOrigin(source);
    }

    String normalizeArchitectureReport(String source) {
        String report = source == null ? "" : source;
        StringBuilder defaults = new StringBuilder();
        if (!API_BASE_PATH.matcher(report).find()) {
            defaults.append("API base path: /api\n");
        }
        if (!ARCHITECTURE_BACKEND_ORIGIN.matcher(report).find()) {
            defaults.append("Backend origin: http://localhost:8080\n");
        }
        return defaults.isEmpty() ? report : defaults + "\n" + report;
    }

    void validateArchitectureConsistency(String architecture, String contractSource) {
        Contract contract = parse(contractSource);
        if (!apiBasePath(architecture).equals(contract.basePath())) {
            throw new IllegalArgumentException("Application contract API base path differs from the architecture proposal.");
        }
        if (!sameOrigin(architectureBackendOrigin(architecture), backendOrigin(contractSource))) {
            throw new IllegalArgumentException("Application contract backend origin differs from the architecture proposal.");
        }
    }

    String generate(String source) {
        Contract contract = parse(source);
        var out = new StringBuilder();
        out.append("export const API_BASE_URL = ").append(quote(contract.baseUrl())).append(";\n\n")
                .append("/** Options for authentication and request customization defined by the application contract. */\n")
                .append("export interface ApiRequestOptions {\n")
                .append("  headers?: HeadersInit;\n")
                .append("  credentials?: RequestCredentials;\n")
                .append("  query?: Record<string, string | number | boolean | undefined>;\n")
                .append("  token?: string;\n")
                .append("  username?: string;\n")
                .append("  password?: string;\n")
                .append("}\n\n")
                .append("type ContractAuthentication = \"none\" | \"bearer\" | \"basic\" | \"cookie\" | \"custom\";\n\n")
                .append("function joinApiRoute(route: string): string {\n")
                .append("  const normalizedRoute = route.replace(/^\\/+/, \"\");\n")
                .append("  const basePath = new URL(API_BASE_URL).pathname.replace(/^\\/+|\\/+$/g, \"\");\n")
                .append("  if (basePath && (normalizedRoute === basePath || normalizedRoute.startsWith(`${basePath}/`))) {\n")
                .append("    throw new Error(`API route must not repeat the base path: ${basePath}`);\n")
                .append("  }\n")
                .append("  return `${API_BASE_URL.replace(/\\/+$/, \"\")}/${normalizedRoute}`;\n")
                .append("}\n\n")
                .append("async function apiRequest<T>(\n")
                .append("  route: string,\n")
                .append("  method: string,\n")
                .append("  authentication: ContractAuthentication,\n")
                .append("  body: unknown,\n")
                .append("  options: ApiRequestOptions = {},\n")
                .append("): Promise<T | undefined> {\n")
                .append("  const headers = new Headers(options.headers);\n")
                .append("  headers.set(\"Accept\", \"application/json\");\n")
                .append("  const serializedBody = body === undefined ? undefined : JSON.stringify(body);\n")
                .append("  if (body !== undefined && serializedBody === undefined) {\n")
                .append("    throw new Error(\"Request body could not be serialized as JSON.\");\n")
                .append("  }\n")
                .append("  if (serializedBody !== undefined) headers.set(\"Content-Type\", \"application/json\");\n")
                .append("  if (authentication === \"bearer\") {\n")
                .append("    if (!options.token) throw new Error(\"A bearer token is required by the API contract.\");\n")
                .append("    headers.set(\"Authorization\", `Bearer ${options.token}`);\n")
                .append("  } else if (authentication === \"basic\") {\n")
                .append("    if (options.username === undefined || options.password === undefined) {\n")
                .append("      throw new Error(\"Username and password are required by the API contract.\");\n")
                .append("    }\n")
                .append("    const bytes = new TextEncoder().encode(`${options.username}:${options.password}`);\n")
                .append("    let binary = \"\";\n")
                .append("    bytes.forEach((value) => { binary += String.fromCharCode(value); });\n")
                .append("    headers.set(\"Authorization\", `Basic ${btoa(binary)}`);\n")
                .append("  }\n")
                .append("  const credentials = authentication === \"cookie\" ? (options.credentials ?? \"include\") : options.credentials;\n")
                .append("  const url = new URL(joinApiRoute(route));\n")
                .append("  for (const [name, value] of Object.entries(options.query ?? {})) {\n")
                .append("    if (value !== undefined) url.searchParams.set(name, String(value));\n")
                .append("  }\n")
                .append("  const response = await fetch(url, {\n")
                .append("    method,\n")
                .append("    headers,\n")
                .append("    ...(credentials ? { credentials } : {}),\n")
                .append("    ...(serializedBody === undefined ? {} : { body: serializedBody }),\n")
                .append("  });\n")
                .append("  if (!response.ok) {\n")
                .append("    const detail = await response.text();\n")
                .append("    throw new Error(detail || `HTTP ${response.status}`);\n")
                .append("  }\n")
                .append("  if (response.status === 204) return undefined;\n")
                .append("  const text = await response.text();\n")
                .append("  if (!text.trim()) return undefined;\n")
                .append("  return JSON.parse(text) as T;\n")
                .append("}\n\n");
        for (Operation operation : contract.operations()) {
            appendOperation(out, operation);
        }
        return out.toString();
    }

    void validate(String content, String contractSource) {
        Contract contract = parse(contractSource);
        if (!Pattern.compile("\\b(?:window\\s*\\.\\s*)?fetch\\s*\\(").matcher(content).find()
                || Pattern.compile("\\b(?:function|const|let|var|class)\\s+fetch\\b").matcher(content).find()) {
            fail("api.ts must use the native browser fetch API.");
        }
        if (!HTTP_FAILURE_CHECK.matcher(content).find() || !Pattern.compile("\\bthrow\\b").matcher(content).find()) {
            fail("api.ts must reject non-successful HTTP responses using response.ok or an equivalent status check.");
        }
        if (!RESPONSE_JSON.matcher(content).find()
                && !(Pattern.compile("\\bresponse\\s*\\.\\s*text\\s*\\(").matcher(content).find()
                        && JSON_TEXT_PARSING.matcher(content).find())) {
            fail("api.ts must parse successful JSON responses.");
        }
        if (!Pattern.compile("\\bresponse\\s*\\.\\s*status\\s*===?\\s*204\\b").matcher(content).find()
                && !(Pattern.compile("\\bresponse\\s*\\.\\s*text\\s*\\(").matcher(content).find()
                        && Pattern.compile("!\\s*[A-Za-z_$][\\w$]*\\s*\\.\\s*trim\\s*\\(").matcher(content).find())) {
            fail("api.ts must handle HTTP 204 or empty response bodies.");
        }
        Matcher base = Pattern.compile(
                "(?m)\\b(?:export\\s+)?const\\s+API_BASE_URL\\s*=\\s*['\"]([^'\"]+)['\"]").matcher(content);
        if (!base.find()) {
            fail("api.ts must declare API_BASE_URL from the application contract.");
        }
        if (!sameApiBase(base.group(1), contract.baseUrl())) {
            fail("API_BASE_URL does not match the backend origin and API base path in the application contract.");
        }
        if (!SOURCE_ROUTE_NORMALIZATION.matcher(content).find()
                && !CONDITIONAL_ROUTE_NORMALIZATION.matcher(content).find()) {
            fail("API routes must normalize leading slashes before joining with API_BASE_URL.");
        }
        if (!Pattern.compile("(?s)basePath[\\s\\S]{0,200}normalizedRoute[\\s\\S]{0,100}basePath"
                + "[\\s\\S]{0,100}(?:startsWith|indexOf|includes)").matcher(content).find()) {
            fail("API routes must prevent repeating the API base path.");
        }
        Matcher exports = EXPORT_DECLARATION.matcher(content);
        var names = new java.util.HashSet<String>();
        while (exports.find()) {
            names.add(exports.group(1));
        }
        for (Operation operation : contract.operations()) {
            if (!names.contains(operation.name())) {
                fail("api.ts must export contract operation " + operation.name() + ".");
            }
        }
        validateAuthentication(content, contract);
    }

    private void validateAuthentication(String content, Contract contract) {
        for (Operation operation : contract.operations()) {
            switch (operation.authentication()) {
                case NONE -> { }
                case BEARER -> {
                    if (!Pattern.compile("(?is)Authorization[\\s\\S]{0,80}Bearer").matcher(content).find()
                            || !Pattern.compile("(?is)(?:token|accessToken)").matcher(content).find()) {
                        fail("api.ts must apply contract-defined Bearer authentication using a caller-supplied token.");
                    }
                }
                case BASIC -> {
                    if (!Pattern.compile("(?is)Authorization[\\s\\S]{0,80}Basic").matcher(content).find()
                            || !Pattern.compile("(?is)username").matcher(content).find()
                            || !Pattern.compile("(?is)password").matcher(content).find()) {
                        fail("api.ts must apply contract-defined Basic authentication using caller-supplied credentials.");
                    }
                }
                case COOKIE -> {
                    if (!Pattern.compile("(?is)credentials\\s*(?:\\?\\?|\\|\\|)\\s*['\"]include['\"]")
                            .matcher(content).find()) {
                        fail("api.ts must include credentials for contract-defined cookie authentication.");
                    }
                }
                case CUSTOM -> {
                    if (!Pattern.compile("(?is)headers\\s*\\??\\s*:").matcher(content).find()
                            || !Pattern.compile("(?is)options\\s*\\.\\s*headers").matcher(content).find()) {
                        fail("api.ts must accept caller-managed headers for the contract's custom authentication.");
                    }
                }
            }
        }
    }

    private record RouteRow(String method, String route, String operationName,
            Authentication authentication, boolean authenticationSpecified, String roles,
            String bodyType, String returnType, Map<String, String> pathTypes) {}

    private List<RouteRow> parseRoutes(String table, boolean backend) {
        if (table.isBlank()) {
            return List.of();
        }
        String[] lines = table.split("\\R");
        List<String> headers = null;
        List<RouteRow> routes = new ArrayList<>();
        for (String line : lines) {
            if (!line.contains("|")) continue;
            List<String> cells = cells(line);
            if (cells.stream().allMatch(cell -> cell.matches(":?-{2,}:?"))) continue;
            List<String> candidateHeaders = cells.stream().map(this::normalizeHeader).toList();
            if (column(candidateHeaders, "route", "path") >= 0
                    && column(candidateHeaders, "http method", "method") >= 0) {
                headers = candidateHeaders;
                continue;
            }
            if (headers == null) continue;
            if (cells.size() != headers.size()) continue;
            String method = value(cells, headers, "http method", "method").toUpperCase(Locale.ROOT);
            String route = value(cells, headers, "route", "path");
            if (!METHODS.contains(method)) {
                throw new IllegalArgumentException("Application contract contains an unsupported HTTP method.");
            }
            if (!validRoute(route)) {
                throw new IllegalArgumentException("Application contract contains an invalid API route.");
            }
            String operationName = value(cells, headers, "operation id", "operation", "client operation");
            String authText = value(cells, headers, "authentication scheme", "authentication", "auth scheme");
            String roles = value(cells, headers, "roles", "role");
            boolean authSpecified = !authText.isBlank();
            if (backend && !authSpecified) {
                throw new IllegalArgumentException("Application contract must state an authentication scheme for "
                        + method + " " + route + " (use none when the route is public).");
            }
            Authentication authentication = authSpecified ? authentication(authText) : Authentication.NONE;
            if (!backend && operationName.isBlank()) {
                throw new IllegalArgumentException("Frontend route " + method + " " + route
                        + " is missing its Operation ID.");
            }
            String body = value(cells, headers, "request body type");
            String returns = value(cells, headers, "return type");
            if ((!body.isBlank() && !ApplicationContractFormat.validDataType(body))
                    || (!returns.isBlank() && !ApplicationContractFormat.validDataType(returns))
                    || (!body.isBlank() && !body.equals("none") && Set.of("GET", "HEAD").contains(method))) {
                throw new IllegalArgumentException("Invalid request body or return type for " + method + " " + route + ".");
            }
            Map<String, String> pathTypes = parsePathTypes(route, value(cells, headers, "path parameter types"));
            routes.add(new RouteRow(method, route, operationName, authentication, authSpecified, roles, body, returns, pathTypes));
        }
        var distinctRoutes = routes.stream()
                .map(route -> route.method() + " " + route.route()).distinct().count();
        if (distinctRoutes != routes.size()) {
            throw new IllegalArgumentException((backend ? "Backend" : "Frontend")
                    + " route table contains a duplicate method and route.");
        }
        return routes;
    }

    private Authentication authentication(String value) {
        String normalized = value.toLowerCase(Locale.ROOT);
        if (normalized.contains("bearer") || normalized.contains("jwt")) return Authentication.BEARER;
        if (normalized.contains("basic")) return Authentication.BASIC;
        if (normalized.contains("cookie") || normalized.contains("session")) return Authentication.COOKIE;
        if (normalized.equals("none") || normalized.equals("public") || normalized.equals("no auth")) {
            return Authentication.NONE;
        }
        if (normalized.contains("custom") || normalized.contains("caller-managed")) return Authentication.CUSTOM;
        throw new IllegalArgumentException("Unsupported or ambiguous authentication scheme \"" + value
                + "\"; explicitly choose none, Bearer, Basic, cookie, or caller-managed custom.");
    }

    private Map<String, String> frontendSignatures(String source) {
        String signatures = subsection(source, ApplicationContractFormat.SIGNATURES, "Frontend");
        Matcher methods = Pattern.compile("\\b([A-Za-z_$][A-Za-z0-9_$]*)\\s*\\(([^()]*)\\)").matcher(signatures);
        var result = new LinkedHashMap<String, String>();
        while (methods.find()) {
            String name = methods.group(1);
            if (!Set.of("String", "Integer", "Long", "List", "ResponseEntity", "Optional").contains(name))
                result.putIfAbsent(name, methods.group(2));
        }
        return result;
    }

    private String routeShape(String route) {
        return route.replaceAll("\\{[A-Za-z][A-Za-z0-9_]*}", "{}");
    }

    private String normalizeRoles(String roles) {
        return java.util.Arrays.stream(roles.toLowerCase(Locale.ROOT).split("[,;/ ]+"))
                .filter(role -> !role.isBlank()).sorted().collect(java.util.stream.Collectors.joining(","));
    }

    private void validateRequiredSections(String source) {
        var missing = new ArrayList<String>();
        for (String section : ApplicationContractFormat.SECTIONS) {
            if (section(source, section).isBlank()) {
                missing.add("Application contract is missing the required " + section + " section.");
            }
        }
        if (!API_BASE_PATH.matcher(source).find()) {
            missing.add("Application contract must declare an explicit API base path.");
        }
        if (!missing.isEmpty()) throw new IllegalArgumentException(String.join(" ", missing));
        String database = section(source, ApplicationContractFormat.DATABASE);
        if (!hasDatabaseTable(database)) {
            throw new IllegalArgumentException("PostgreSQL Database Schema must declare at least one table and its columns.");
        }
        String backendSignatures = subsection(source, ApplicationContractFormat.SIGNATURES, "Backend");
        if (backendSignatures.isBlank() || !Pattern.compile("\\b[A-Za-z_$][A-Za-z0-9_$]*\\s*\\([^()]*\\)")
                .matcher(backendSignatures).find()) {
            throw new IllegalArgumentException("Java Service Signatures must include backend service methods.");
        }
        var frontendOrigin = FRONTEND_ORIGIN.matcher(section(source, ApplicationContractFormat.ORIGINS));
        if (!frontendOrigin.find()) {
            throw new IllegalArgumentException("Frontend and Backend Origins must declare a frontend origin.");
        }
        validateOrigin("frontend", frontendOrigin.group(1));
        if (backendOrigin(source).isBlank()) {
            throw new IllegalArgumentException("Frontend and Backend Origins must declare a backend origin.");
        }
    }

    private String section(String source, String heading) {
        StringBuilder result = new StringBuilder();
        boolean inSection = false;
        for (String line : source.split("\\R")) {
            String trimmed = line.strip();
            if (trimmed.startsWith("## ") && !trimmed.startsWith("### ")) {
                if (inSection) break;
                inSection = trimmed.substring(3).strip().equalsIgnoreCase(heading);
            } else if (inSection) {
                result.append(line).append('\n');
            }
        }
        return result.toString();
    }

    private boolean hasDatabaseTable(String section) {
        List<String> headers = null;
        for (String line : section.split("\\R")) {
            if (!line.contains("|")) continue;
            List<String> cells = cells(line);
            if (cells.stream().allMatch(cell -> cell.matches(":?-{2,}:?"))) continue;
            List<String> normalized = cells.stream().map(this::normalizeHeader).toList();
            if (column(normalized, "table", "table name") >= 0
                    && column(normalized, "columns", "column names") >= 0) {
                headers = normalized;
                continue;
            }
            if (headers != null && cells.size() == headers.size()) {
                String table = value(cells, headers, "table", "table name");
                String columns = value(cells, headers, "columns", "column names");
                if (table.matches("[A-Za-z_][A-Za-z0-9_]*") && !columns.isBlank()) return true;
            }
        }
        return false;
    }

    static void validateOrigin(String label, String origin) {
        try {
            URI uri = URI.create(origin);
            if (!Set.of("http", "https").contains(uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT))
                    || uri.getHost() == null || uri.getUserInfo() != null
                    || (uri.getRawPath() != null && !uri.getRawPath().isEmpty() && !uri.getRawPath().equals("/"))
                    || uri.getQuery() != null || uri.getFragment() != null) {
                throw new IllegalArgumentException("Application contract contains an invalid " + label + " origin.");
            }
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Application contract contains an invalid " + label + " origin.");
        }
    }

    String architectureBackendOrigin(String architecture) {
        Matcher matcher = ARCHITECTURE_BACKEND_ORIGIN.matcher(architecture == null ? "" : architecture);
        if (!matcher.find()) {
            throw new IllegalArgumentException("Architecture proposal must state an explicit backend origin.");
        }
        String origin = matcher.group(1).replaceAll("/+$", "");
        validateOrigin("backend", origin);
        return origin;
    }

    private boolean sameOrigin(String first, String second) {
        try {
            URI firstUri = URI.create(first);
            URI secondUri = URI.create(second);
            return firstUri.getScheme().equalsIgnoreCase(secondUri.getScheme())
                    && firstUri.getHost().equalsIgnoreCase(secondUri.getHost())
                    && effectivePort(firstUri) == effectivePort(secondUri);
        } catch (IllegalArgumentException exception) {
            return false;
        }
    }

    private void appendOperation(StringBuilder out, Operation operation) {
        Map<String, String> parameters = routeParameters(operation.route());
        boolean hasBody = !operation.bodyType().equals("none");
        out.append("/** Calls the contract's ").append(operation.method()).append(" ")
                .append(operation.route()).append(" operation. */\n")
                .append("export async function ").append(operation.name()).append("(")
                .append(String.join(", ", clientArguments(operation.route(), operation.pathTypes(), operation.bodyType(),
                        operation.authentication().name()))).append(") {\n");
        String routeExpression = operation.route();
        for (String parameter : parameters.keySet()) {
            routeExpression = routeExpression.replace("{" + parameter + "}",
                    "${encodeURIComponent(String(" + parameter + "))}");
        }
        out.append("  return apiRequest");
        if (!operation.returnType().isBlank()) {
            out.append('<').append(ApplicationContractFormat.typeScriptType(operation.returnType())).append('>');
        }
        out.append("(`").append(routeExpression).append("`, ")
                .append(quote(operation.method())).append(", ")
                .append(quote(operation.authentication().name().toLowerCase(Locale.ROOT))).append(", ")
                .append(hasBody ? "body" : "undefined").append(", options);\n")
                .append("}\n\n");
    }

    static List<String> clientArguments(String route, Map<String, String> pathTypes, String bodyType, String authentication) {
        var arguments = new ArrayList<String>();
        routeParameters(route).keySet().forEach(name -> arguments.add(name + ": "
                + (pathTypes.containsKey(name) ? ApplicationContractFormat.typeScriptType(pathTypes.get(name)) : "string | number")));
        if (!bodyType.equals("none")) arguments.add("body: " + ApplicationContractFormat.typeScriptType(bodyType));
        boolean authRequired = Set.of("bearer", "basic", "custom", "caller-managed custom")
                .contains(authentication.toLowerCase(Locale.ROOT));
        arguments.add(authRequired ? "options: ApiRequestOptions" : "options: ApiRequestOptions = {}");
        return arguments;
    }

    private Map<String, String> parsePathTypes(String route, String metadata) {
        if (metadata.isBlank()) return Map.of();
        var types = new LinkedHashMap<String, String>();
        Map<String, String> parameters = routeParameters(route);
        for (String entry : metadata.split(",", -1)) {
            String[] pair = entry.strip().split(":", -1);
            if (pair.length != 2 || !parameters.containsKey(pair[0].strip())
                    || !ApplicationContractFormat.validScalarType(pair[1].strip())
                    || types.putIfAbsent(pair[0].strip(), pair[1].strip()) != null) {
                throw new IllegalArgumentException("Path parameter types must match route " + route + ".");
            }
        }
        if (!types.keySet().equals(parameters.keySet())) {
            throw new IllegalArgumentException("Path parameter types must cover every parameter in " + route + ".");
        }
        return Map.copyOf(types);
    }

    static Map<String, String> routeParameters(String route) {
        var parameters = new LinkedHashMap<String, String>();
        Matcher matcher = Pattern.compile("\\{([A-Za-z][A-Za-z0-9_]*)}").matcher(route);
        while (matcher.find()) parameters.putIfAbsent(matcher.group(1), matcher.group(1));
        return parameters;
    }

    private String subsection(String source, String majorHeading, String minorHeading) {
        boolean inMajor = false;
        boolean inMinor = false;
        StringBuilder result = new StringBuilder();
        for (String line : source.split("\\R")) {
            String trimmed = line.strip();
            if (trimmed.startsWith("## ") && !trimmed.startsWith("### ")) {
                if (inMinor) break;
                inMajor = trimmed.substring(3).strip().equalsIgnoreCase(majorHeading);
            } else if (trimmed.startsWith("### ")) {
                String heading = trimmed.substring(4).strip();
                if (inMinor) {
                    if (!heading.equalsIgnoreCase(minorHeading)) break;
                } else {
                    inMinor = inMajor && heading.equalsIgnoreCase(minorHeading);
                }
            } else if (inMinor) {
                result.append(line).append('\n');
            }
        }
        return result.toString();
    }

    private List<String> cells(String line) {
        String stripped = line.strip();
        if (stripped.startsWith("|")) stripped = stripped.substring(1);
        if (stripped.endsWith("|")) stripped = stripped.substring(0, stripped.length() - 1);
        return java.util.Arrays.stream(stripped.split("\\|", -1)).map(String::strip).toList();
    }

    private String normalizeHeader(String header) {
        return header.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9 ]", "").replaceAll("\\s+", " ").strip();
    }

    private int column(List<String> headers, String... names) {
        for (int index = 0; index < headers.size(); index++) {
            for (String name : names) {
                if (headers.get(index).equals(normalizeHeader(name))) return index;
            }
        }
        return -1;
    }

    private String value(List<String> cells, List<String> headers, String... names) {
        int index = column(headers, names);
        return index < 0 ? "" : cells.get(index).strip();
    }

    String apiBasePath(String contract) {
        Matcher matcher = API_BASE_PATH.matcher(contract);
        if (!matcher.find()) {
            throw new IllegalArgumentException("Application contract must declare an explicit API base path.");
        }
        String path = matcher.group(1);
        if (!path.startsWith("/") || path.contains("..") || path.contains("//")
                || !path.matches("(?:/[A-Za-z0-9._~-]+)*")) {
            throw new IllegalArgumentException("Application contract contains an invalid API base path.");
        }
        return path.equals("/") ? "" : path.replaceAll("/+$", "");
    }

    private String backendOrigin(String contract) {
        Matcher matcher = BACKEND_ORIGIN.matcher(contract);
        if (!matcher.find()) {
            throw new IllegalArgumentException("Frontend and Backend Origins must declare a backend origin.");
        }
        String origin = matcher.group(1).replaceAll("/+$", "");
        validateOrigin("backend", origin);
        return origin;
    }

    private boolean sameApiBase(String actual, String expected) {
        try {
            URI actualUri = URI.create(actual).normalize();
            URI expectedUri = URI.create(expected).normalize();
            return actualUri.isAbsolute() && actualUri.getUserInfo() == null && actualUri.getQuery() == null
                    && actualUri.getFragment() == null && actualUri.getHost() != null
                    && actualUri.getScheme().equalsIgnoreCase(expectedUri.getScheme())
                    && actualUri.getHost().equalsIgnoreCase(expectedUri.getHost())
                    && effectivePort(actualUri) == effectivePort(expectedUri)
                    && normalizePath(actualUri.getPath()).equals(normalizePath(expectedUri.getPath()));
        } catch (IllegalArgumentException exception) {
            return false;
        }
    }

    private String normalizePath(String path) {
        return path == null || path.equals("/") ? "" : path.replaceAll("/+$", "");
    }

    private int effectivePort(URI uri) {
        if (uri.getPort() >= 0) return uri.getPort();
        return uri.getScheme().equalsIgnoreCase("https") ? 443 : 80;
    }

    private String quote(String value) {
        return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
    }

    private void fail(String message) {
        throw new IllegalArgumentException(message);
    }
}
