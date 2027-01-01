param([string]$Revision = 'HEAD', [switch]$Sftp)
$ErrorActionPreference = 'Stop'
# A UTF-8 BOM piped to curl breaks its config input.
[Console]::InputEncoding = $OutputEncoding = New-Object Text.UTF8Encoding $false
# Windows' own curl has no SFTP; Git's does, and it checks the host key in ~/.ssh/known_hosts.
$curl = if ($Sftp) { Join-Path $env:ProgramFiles 'Git\mingw64\bin\curl.exe' } else { 'curl.exe' }
$projectRoot = Split-Path $PSScriptRoot -Parent
$settings = Get-Content (Join-Path $projectRoot '.vscode/sftp.json') -Raw | ConvertFrom-Json
if ($settings.protocol -ne 'ftp') { throw 'Expected configured FTP host.' }
$remoteDirectory = $settings.remotePath.TrimEnd('/')
if ($remoteDirectory -ne '/www.acusticaspectrum.com/web/content') { throw 'Unexpected remote directory.' }
$revisionId = (& git -C $projectRoot rev-parse --verify $Revision).Trim()
if ($LASTEXITCODE -ne 0) { throw 'Invalid revision.' }
$changes = @(& git -C $projectRoot -c core.quotepath=false diff-tree --no-commit-id --name-only -r --diff-filter=ACM $revisionId)
$uploads = @($changes | Where-Object { $_ -match '^(css/|js/|fonts/|images/|contacto/|ensayo/contacto/|[^/]+\.html$|\.htaccess$|robots\.txt$|sitemap\.xml$)' -and (Test-Path -LiteralPath (Join-Path $projectRoot $_) -PathType Leaf) } | Sort-Object @{Expression={if ($_ -eq 'index.html') {2} elseif ($_ -match '\.html$') {1} else {0}}}, @{Expression={$_}})
if ($uploads.Count -eq 0) { throw 'No public changes in revision.' }
$backupRoot = Join-Path $projectRoot ('source-assets/remote-backups/release-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $backupRoot -Force | Out-Null
function Escape-Curl([string]$value) { return $value.Replace('\', '\\').Replace('"', '\"') }
$auth = 'user = "' + (Escape-Curl ($settings.username + ':' + $settings.password)) + '"'
function Remote-Url([string]$relative) {
    if ($relative.Contains('..') -or $relative.StartsWith('/')) { throw 'Unsafe path.' }
    return $(if ($Sftp) { 'sftp://' + $settings.host + '/' } else { 'ftp://' + $settings.host + '/%2F' }) + $remoteDirectory.TrimStart('/') + '/' + (($relative.Split('/') | ForEach-Object { [Uri]::EscapeDataString($_) }) -join '/')
}
function Transfer([string]$relative, [string]$local, [bool]$upload) {
    $options = @('--config', '-', '--silent', '--show-error', '--connect-timeout', '20', '--max-time', '90', '--retry', '5', '--retry-delay', '5', '--url', (Remote-Url $relative))
    if ($upload) { $options += @('--ftp-create-dirs', '--upload-file', $local) } else { $options += @('--output', $local) }
    # curl --retry ignores dropped SSH handshakes (2) and refused connections (7).
    for ($attempt = 1; $attempt -le 6; $attempt++) {
        $auth | & $curl @options
        if ($LASTEXITCODE -notin 2, 7) { break }
        Start-Sleep -Seconds 5
    }
    return $LASTEXITCODE
}
# Back up the entire release before changing the first remote file.
foreach ($relative in $uploads) {
    $backup = Join-Path $backupRoot $relative
    New-Item -ItemType Directory -Path (Split-Path $backup -Parent) -Force | Out-Null
    $code = Transfer $relative $backup $false
    # FTP code 9 is expected only for a newly introduced directory absent from the previous revision.
    if ($code -eq 9) {
        $parent = (Split-Path $relative -Parent).Replace('\','/')
        $previousFiles = @(& git -C $projectRoot ls-tree -r --name-only ($revisionId + '^') -- ($parent + '/'))
        if ($parent -and $previousFiles.Count -eq 0) { $code = 78 }
    }
    if ($code -ne 0 -and $code -ne 78) { throw "Backup failed: $relative" }
    if ($code -eq 78 -and (Test-Path -LiteralPath $backup)) { Remove-Item -LiteralPath $backup }
    Write-Output "Backed up: $relative"
}
$completed = @()
try {
    foreach ($relative in $uploads) {
        $completed += $relative
        if ((Transfer $relative (Join-Path $projectRoot $relative) $true) -ne 0) { throw "Upload failed: $relative" }
        $verificationFile = Join-Path $backupRoot 'verification.tmp'
        if ((Transfer $relative $verificationFile $false) -ne 0) { throw "Readback failed: $relative" }
        if ((Get-FileHash -LiteralPath $verificationFile).Hash -ne (Get-FileHash -LiteralPath (Join-Path $projectRoot $relative)).Hash) { throw "Hash mismatch: $relative" }
        Write-Output "Published and verified: $relative"
    }
    foreach ($relative in @('index.html','contact.html','laboratorio.html')) {
        $response = Invoke-WebRequest ('https://www.acusticaspectrum.com/' + $relative + '?release=' + $revisionId) -TimeoutSec 30 -UseBasicParsing
        if ($response.StatusCode -ne 200 -or !$response.Content.Contains('design.css?v=20261231b')) { throw "HTTP verification failed: $relative" }
        if ($relative -eq 'contact.html' -and !$response.Content.Contains('maps/embed?pb=')) { throw 'Map missing remotely.' }
        if ($relative -eq 'index.html' -and !$response.Content.Contains('modern-home')) { throw 'New home missing remotely.' }
    }
} catch {
    $failure = $_
    foreach ($relative in $completed) {
        $backup = Join-Path $backupRoot $relative
        if (Test-Path -LiteralPath $backup) {
            if ((Transfer $relative $backup $true) -ne 0) { Write-Warning "Rollback failed: $relative" }
        }
    }
    throw $failure
}
@{ revision=$revisionId; uploaded=$completed; backup=$backupRoot; verified=$true } | ConvertTo-Json -Depth 3 | Set-Content (Join-Path $projectRoot 'reports/redesign-deployment.json')
Write-Output "Release verified: $($completed.Count) files. Backup: $backupRoot"
