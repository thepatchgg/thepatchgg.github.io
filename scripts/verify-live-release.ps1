param([string]$BaseUrl = 'https://thepatchgg.github.io', [string]$BaseRef = 'HEAD^')
$ErrorActionPreference = 'Stop'
& node "$PSScriptRoot/verify-published-release.cjs" $BaseUrl $BaseRef
if ($LASTEXITCODE -ne 0) { throw 'Public artifact verification failed; deployment is not confirmed.' }
