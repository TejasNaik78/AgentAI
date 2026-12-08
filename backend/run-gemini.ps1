$ErrorActionPreference = "Stop"

function Read-PositiveInteger([string]$Prompt) {
    while ($true) {
        $value = Read-Host $Prompt
        $parsed = 0
        if ([int]::TryParse($value, [ref]$parsed) -and $parsed -gt 0) { return $parsed }
        Write-Host "Enter a positive whole number."
    }
}

Write-Host "This starts a Gemini-only generation session for all workflow agents."
Write-Host "Every project's requirements and generated workflow content will be sent to Google Gemini."
Write-Host "Use a Google AI Studio project with billing disabled. Do not paste the key into a source file."
$dataConsent = Read-Host 'Type SEND to approve sending all workflow content to Google Gemini'
if ($dataConsent -cne "SEND") { throw "Gemini startup cancelled; external data transmission was not approved." }
$confirm = Read-Host 'Type YES after confirming billing is disabled for this Google project'
if ($confirm -cne "YES") { throw "Gemini startup cancelled; billing-disabled confirmation is required." }

$dailyLimit = Read-PositiveInteger "Gemini daily request limit shown for this model in AI Studio"
$dailyRemaining = Read-PositiveInteger "Gemini requests remaining today shown in AI Studio"
if ($dailyRemaining -gt $dailyLimit) { throw "Remaining requests cannot exceed the daily request limit." }
$defaultSessionCap = [Math]::Min(50, $dailyRemaining)
$sessionCapText = Read-Host "Maximum Gemini requests for this backend session (press Enter for $defaultSessionCap)"
$sessionCap = $defaultSessionCap
if (-not [string]::IsNullOrWhiteSpace($sessionCapText)) {
    $parsedCap = 0
    if (-not [int]::TryParse($sessionCapText, [ref]$parsedCap) -or $parsedCap -lt 1 -or $parsedCap -gt $dailyRemaining) {
        throw "Session cap must be a positive whole number no greater than requests remaining today."
    }
    $sessionCap = $parsedCap
}

$mavenCommand = Get-Command mvn.cmd -ErrorAction SilentlyContinue
if ($mavenCommand) {
    $mavenPath = $mavenCommand.Source
} else {
    $mavenPath = Join-Path $HOME "Downloads\apache-maven-3.10.2-bin\apache-maven-3.10.2\bin\mvn.cmd"
    if (-not (Test-Path -LiteralPath $mavenPath)) {
        throw "Maven was not found. Install Maven or add mvn.cmd to PATH."
    }
}

# Gemini routing is opt-in to this launcher. The wildcard scope is explicit user
# consent for sending every project's workflow inputs and generated artifacts to Gemini.
$capabilities = @("REQUIREMENTS", "ARCHITECTURE", "ROUTE_INVENTORY", "ENDPOINT_METADATA", "FRONTEND", "WEBSITE", "BACKEND", "DATABASE", "TESTING", "CODE_REVIEW", "DEVOPS")
$profileEnvironmentNames = @(
    "GEMINI_API_KEY", "JWT_SECRET", "JAVA_HOME", "PATH",
    "APP_GENERATION_DEFAULT_PROVIDER", "SOLARAITH_REMOTE_ENABLED",
    "SOLARAITH_REMOTE_ALLOWED_WORKFLOWS", "SOLARAITH_GEMINI_FREE_TIER",
    "SOLARAITH_GEMINI_FREE_PROJECT_CONFIRMED", "SOLARAITH_GEMINI_DAILY_LIMIT",
    "SOLARAITH_GEMINI_DAILY_REMAINING", "SOLARAITH_REMOTE_ENDPOINT", "SOLARAITH_REMOTE_MODEL",
    "SOLARAITH_REMOTE_OUTPUT_LIMIT_FIELD", "SOLARAITH_REMOTE_STRUCTURED_OUTPUT",
    "SOLARAITH_REMOTE_MAX_REQUESTS", "SOLARAITH_REMOTE_MAX_TOKENS",
    "SOLARAITH_REMOTE_MAX_ESTIMATED_COST_USD", "SOLARAITH_REMOTE_INPUT_USD_PER_MILLION_TOKENS",
    "SOLARAITH_REMOTE_OUTPUT_USD_PER_MILLION_TOKENS", "PORT"
) + @($capabilities | ForEach-Object { "APP_GENERATION_CAPABILITIES_${_}_PROVIDER" }) + @(
    "APP_GENERATION_CAPABILITIES_FRONTEND_MAX_OUTPUT", "APP_GENERATION_CAPABILITIES_BACKEND_MAX_OUTPUT",
    "APP_GENERATION_CAPABILITIES_DATABASE_MAX_OUTPUT", "APP_GENERATION_DETERMINISTIC_SCAFFOLDS"
)
$previousProfileEnvironment = @{}
foreach ($name in $profileEnvironmentNames) {
    $previousProfileEnvironment[$name] = [Environment]::GetEnvironmentVariable($name, "Process")
}

$secureKey = Read-Host "Paste your Gemini API key (input is hidden)" -AsSecureString
if ($secureKey.Length -eq 0) { throw "A Gemini API key is required." }
$keyPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
try {
    $keyText = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($keyPointer).Trim()
    if ([string]::IsNullOrWhiteSpace($keyText) -or $keyText.Length -lt 20) {
        throw "The Gemini API key was empty or too short. Run the launcher again and paste the full key value."
    }
    if ($keyText -match '\s' -or $keyText -match '[^\x21-\x7E]') {
        throw "The Gemini API key contains whitespace or unsupported characters. Paste only the key value."
    }
    $env:GEMINI_API_KEY = $keyText
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($keyPointer)
    $secureKey.Dispose()
}
if ([string]::IsNullOrWhiteSpace($env:GEMINI_API_KEY)) {
    throw "The Gemini API key did not load into the backend environment. Run the launcher again."
}
Write-Host "Gemini API key loaded for this backend session (value hidden)."

$env:APP_GENERATION_DEFAULT_PROVIDER = "openai-compatible"
foreach ($capability in $capabilities) {
    Set-Item -Path "Env:APP_GENERATION_CAPABILITIES_${capability}_PROVIDER" -Value "openai-compatible"
}
$env:SOLARAITH_REMOTE_ENABLED = "true"
$env:SOLARAITH_REMOTE_ALLOWED_WORKFLOWS = "*"
$env:SOLARAITH_GEMINI_FREE_TIER = "true"
$env:SOLARAITH_GEMINI_FREE_PROJECT_CONFIRMED = "true"
$env:SOLARAITH_GEMINI_DAILY_LIMIT = "$dailyLimit"
$env:SOLARAITH_GEMINI_DAILY_REMAINING = "$dailyRemaining"
$env:SOLARAITH_REMOTE_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
$env:SOLARAITH_REMOTE_MODEL = "gemini-3.5-flash-lite"
$env:SOLARAITH_REMOTE_OUTPUT_LIMIT_FIELD = "max_tokens"
$env:SOLARAITH_REMOTE_STRUCTURED_OUTPUT = "json-object"
$env:APP_GENERATION_CAPABILITIES_FRONTEND_MAX_OUTPUT = "7600"
$env:APP_GENERATION_CAPABILITIES_BACKEND_MAX_OUTPUT = "2400"
$env:APP_GENERATION_CAPABILITIES_DATABASE_MAX_OUTPUT = "1800"
$env:APP_GENERATION_DETERMINISTIC_SCAFFOLDS = "true"
$env:SOLARAITH_REMOTE_MAX_REQUESTS = "$sessionCap"
$env:SOLARAITH_REMOTE_MAX_TOKENS = "800000"
$env:SOLARAITH_REMOTE_MAX_ESTIMATED_COST_USD = "0"
$env:SOLARAITH_REMOTE_INPUT_USD_PER_MILLION_TOKENS = "0"
$env:SOLARAITH_REMOTE_OUTPUT_USD_PER_MILLION_TOKENS = "0"
$env:PORT = if ($env:PORT) { $env:PORT } else { "8081" }

# The project targets Java 21. Select it explicitly so a newer JDK earlier on
# PATH cannot change the runtime used by Maven.
$javaHome = Join-Path $env:ProgramFiles "Java\jdk-21"
$javaExecutable = Join-Path $javaHome "bin\java.exe"
if (-not (Test-Path -LiteralPath $javaExecutable)) {
    throw "JDK 21 was not found at $javaHome. Install JDK 21 before starting Solaraith."
}

# JwtService rejects an empty key during Spring startup. Generate a fresh
# 256-bit local signing key when the user has not supplied one; never persist it.
if ([string]::IsNullOrWhiteSpace($env:JWT_SECRET)) {
    $jwtBytes = New-Object byte[] 32
    $random = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $random.GetBytes($jwtBytes)
        $env:JWT_SECRET = [Convert]::ToBase64String($jwtBytes)
    } finally {
        $random.Dispose()
        [Array]::Clear($jwtBytes, 0, $jwtBytes.Length)
    }
    Write-Host "Generated a temporary JWT signing key for this backend session."
} elseif ($env:JWT_SECRET.Length -lt 32) {
    throw "JWT_SECRET is configured but too short. Use at least 32 characters or clear it to let the launcher generate a temporary key."
}
$env:JAVA_HOME = $javaHome
$env:PATH = "$javaHome\bin;$env:PATH"

Push-Location $PSScriptRoot
try {
    & $mavenPath spring-boot:run
    if ($LASTEXITCODE -ne 0) { throw "Spring Boot stopped with exit code $LASTEXITCODE." }
} finally {
    Pop-Location
    foreach ($name in $profileEnvironmentNames) {
        $oldValue = $previousProfileEnvironment[$name]
        [Environment]::SetEnvironmentVariable($name, $oldValue, "Process")
    }
}
