$ErrorActionPreference = 'Stop'
$backendRoot = $PSScriptRoot
$envFile = Join-Path $backendRoot '.env'

if (-not (Test-Path -LiteralPath $envFile)) {
    throw "Missing backend/.env. Copy .env.example to .env and set GEMINI_API_KEY."
}

foreach ($line in Get-Content -LiteralPath $envFile) {
    $trimmed = $line.Trim()
    if (-not $trimmed -or $trimmed.StartsWith('#')) { continue }
    if ($trimmed -notmatch '^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$') { continue }
    $name = $Matches[1]
    $value = $Matches[2].Trim()
    if (($value.StartsWith('"') -and $value.EndsWith('"')) -or ($value.StartsWith("'") -and $value.EndsWith("'"))) {
        $value = $value.Substring(1, $value.Length - 2)
    }
    [Environment]::SetEnvironmentVariable($name, $value, 'Process')
}

if ([string]::IsNullOrWhiteSpace($env:GEMINI_API_KEY) -or $env:GEMINI_API_KEY -eq 'your_actual_api_key') {
    throw 'GEMINI_API_KEY is missing in backend/.env. Add your key locally; never paste it into source code or chat.'
}
$env:SOLARAITH_REMOTE_MODEL = if ($env:GEMINI_MODEL) { $env:GEMINI_MODEL } else { 'gemini-3.5-flash-lite' }
$env:SOLARAITH_REMOTE_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'
$env:SOLARAITH_REMOTE_OUTPUT_LIMIT_FIELD = 'max_tokens'
$env:SOLARAITH_REMOTE_STRUCTURED_OUTPUT = 'json-object'
$env:SOLARAITH_REMOTE_ENABLED = 'true'
$env:SOLARAITH_REMOTE_ALLOWED_WORKFLOWS = '*'
$env:SOLARAITH_GEMINI_FREE_TIER = 'true'
$env:SOLARAITH_GEMINI_DAILY_LIMIT = if ($env:GEMINI_DAILY_REQUEST_LIMIT) { $env:GEMINI_DAILY_REQUEST_LIMIT } else { '500' }
$dailyLimit = 0
if (-not [int]::TryParse($env:SOLARAITH_GEMINI_DAILY_LIMIT, [ref]$dailyLimit) -or $dailyLimit -le 0) {
    throw 'GEMINI_DAILY_REQUEST_LIMIT must be a positive integer confirmed in Google AI Studio.'
}
$configuredRemaining = if ($env:GEMINI_DAILY_REQUESTS_REMAINING) { $env:GEMINI_DAILY_REQUESTS_REMAINING } else { [string]$dailyLimit }
$remainingPrompt = Read-Host "Current Gemini requests remaining today in AI Studio (1-$dailyLimit) [$configuredRemaining]"
$remaining = 0
if ([string]::IsNullOrWhiteSpace($remainingPrompt)) { $remainingPrompt = $configuredRemaining }
if (-not [int]::TryParse($remainingPrompt, [ref]$remaining) -or $remaining -le 0 -or $remaining -gt $dailyLimit) {
    throw "Enter the current remaining request count from AI Studio, between 1 and $dailyLimit."
}
$env:SOLARAITH_GEMINI_DAILY_REMAINING = [string]$remaining
$env:SOLARAITH_GEMINI_REQUEST_DELAY_SECONDS = if ($env:GEMINI_REQUEST_DELAY_SECONDS) { $env:GEMINI_REQUEST_DELAY_SECONDS } else { '4' }
$env:SOLARAITH_REMOTE_MAX_REQUESTS = if ($env:GEMINI_MAX_REQUESTS_PER_SESSION) { $env:GEMINI_MAX_REQUESTS_PER_SESSION } else { '500' }
$env:SOLARAITH_REMOTE_MAX_TOKENS = if ($env:GEMINI_MAX_TOKENS_PER_SESSION) { $env:GEMINI_MAX_TOKENS_PER_SESSION } else { '40768000' }
$env:APP_GENERATION_DEFAULT_PROVIDER = 'openai-compatible'
$capabilities = @('REQUIREMENTS','ARCHITECTURE','ROUTE_INVENTORY','ENDPOINT_METADATA','FRONTEND','BACKEND','DATABASE','TESTING','CODE_REVIEW','DEVOPS')
foreach ($capability in $capabilities) { Set-Item -Path "Env:APP_GENERATION_CAPABILITIES_${capability}_PROVIDER" -Value 'openai-compatible' }
$env:APP_GENERATION_DETERMINISTIC_SCAFFOLDS = 'true'
$outputCeiling = if ($env:GEMINI_MAX_OUTPUT_TOKENS) { $env:GEMINI_MAX_OUTPUT_TOKENS } else { '65536' }
$parsedOutputCeiling = 0
if (-not [int]::TryParse($outputCeiling, [ref]$parsedOutputCeiling) -or $parsedOutputCeiling -lt 1 -or $parsedOutputCeiling -gt 65536) {
    throw 'GEMINI_MAX_OUTPUT_TOKENS must be between 1 and 65536; it is a ceiling for capability-specific limits.'
}
$capabilityOutputDefaults = @{
    REQUIREMENTS = 65536
    ARCHITECTURE = 65536
    ROUTE_INVENTORY = 65536
    ENDPOINT_METADATA = 65536
    FRONTEND = 512
    BACKEND = 65536
    DATABASE = 65536
    TESTING = 65536
    CODE_REVIEW = 65536
    DEVOPS = 65536
}
foreach ($capability in $capabilities) {
    $specificLimit = [Environment]::GetEnvironmentVariable("GEMINI_${capability}_MAX_OUTPUT_TOKENS")
    $requestedLimit = if ($specificLimit) { $specificLimit } else { [string]$capabilityOutputDefaults[$capability] }
    $parsedLimit = 0
    if (-not [int]::TryParse($requestedLimit, [ref]$parsedLimit) -or $parsedLimit -lt 1) {
        throw "GEMINI_${capability}_MAX_OUTPUT_TOKENS must be a positive integer."
    }
    $effectiveLimit = [Math]::Min($parsedLimit, $parsedOutputCeiling)
    if ($capability -eq 'FRONTEND') { $effectiveLimit = [Math]::Min($effectiveLimit, 512) }
    Set-Item -Path "Env:APP_GENERATION_CAPABILITIES_${capability}_MAX_OUTPUT" -Value ([string]$effectiveLimit)
}
$frontendOutputLimits = @{
    APP_GENERATION_FRONTEND_ARTIFACT_MAX_OUTPUT = 512
    APP_GENERATION_FRONTEND_RETRY_MAX_OUTPUT = 512
}
foreach ($setting in $frontendOutputLimits.Keys) {
    $requestedLimit = [Environment]::GetEnvironmentVariable($setting)
    if (-not $requestedLimit) { $requestedLimit = [string]$frontendOutputLimits[$setting] }
    $parsedLimit = 0
    if (-not [int]::TryParse($requestedLimit, [ref]$parsedLimit) -or $parsedLimit -lt 1) {
        throw "$setting must be a positive integer."
    }
    Set-Item -Path "Env:$setting" -Value ([string][Math]::Min($parsedLimit, $parsedOutputCeiling))
}
$env:PORT = if ($env:SERVER_PORT) { $env:SERVER_PORT } else { '8081' }

$javaCandidates = @()
if ($env:JAVA_HOME) { $javaCandidates += $env:JAVA_HOME }
$javaCandidates += (Join-Path $env:ProgramFiles 'Java\jdk-21')
$javaCandidates += Get-ChildItem (Join-Path $env:ProgramFiles 'Java') -Directory -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -match '^jdk-21' } | Select-Object -ExpandProperty FullName
$javaHome = $null
foreach ($candidate in ($javaCandidates | Select-Object -Unique)) {
    $java = Join-Path $candidate 'bin\java.exe'
    $releaseFile = Join-Path $candidate 'release'
    if ((Test-Path -LiteralPath $java) -and (Test-Path -LiteralPath $releaseFile)) {
        $releaseInfo = Get-Content -LiteralPath $releaseFile -Raw
        if ($releaseInfo -match '(?m)^JAVA_VERSION="21(?:\.|"|-)') { $javaHome = $candidate; break }
    }
}
if (-not $javaHome) { throw 'JDK 21 was not found. Install JDK 21 or set JAVA_HOME to its installation directory.' }
$env:JAVA_HOME = $javaHome
$env:PATH = "$javaHome\bin;$env:PATH"

$maven = (Get-Command mvn.cmd -ErrorAction SilentlyContinue).Source
if (-not $maven) {
    $knownMaven = Join-Path $HOME 'Downloads\apache-maven-3.10.2-bin\apache-maven-3.10.2\bin\mvn.cmd'
    if (Test-Path -LiteralPath $knownMaven) { $maven = $knownMaven }
}
if (-not $maven) { throw 'Maven was not found. Install Maven 3.10.2 and add mvn.cmd to PATH.' }

Write-Host "Starting Solaraith with JDK 21 from $javaHome"
Write-Host "Gemini model: $env:SOLARAITH_REMOTE_MODEL; API key loaded (hidden). Request cap: $env:SOLARAITH_REMOTE_MAX_REQUESTS"
Push-Location $backendRoot
try {
    & $maven spring-boot:run
    if ($LASTEXITCODE -ne 0) { throw "Spring Boot stopped with exit code $LASTEXITCODE." }
} finally { Pop-Location }
