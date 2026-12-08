# Owner-authorized, conservative promotion of a freshly fetched candidate.
# Large moves and prior spotlight reviews stay in the review queue.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$candidate = Get-Content "$root/data/value-sync-staging/adopt-me-calculator-overrides.candidate.json" -Raw | ConvertFrom-Json
$summary = Get-Content "$root/data/value-sync-staging/VALUE_AUDIT_SUMMARY.candidate.md" -Raw
if ($summary -notmatch 'Source refresh: fresh' -or $candidate.updatedAt -ne (Get-Date -Format yyyy-MM-dd)) { throw 'Fresh current-day candidates required.' }
$production = Get-Content "$root/data/adopt-me-calculator-overrides.json" -Raw | ConvertFrom-Json
$reviewed = @(); $deferred = @()
foreach ($pet in $candidate.pets) {
  $old = $production.pets | Where-Object slug -eq $pet.slug | Select-Object -First 1
  if (-not $old) { continue }
  $changed = $false; $safe = $pet.sourceType -eq 'tracker'
  foreach ($stage in @('default','neon','mega')) {
    foreach ($lane in @('noPotion','fly','ride','flyRide')) {
      $value = [double]$pet.values.$stage.$lane
      $prior = [double]$old.values.$stage.$lane
      if ([double]::IsNaN($value) -or [double]::IsInfinity($value) -or $value -le 0) { $safe = $false }
      if ($value -ne $prior) { $changed = $true }
      if ([math]::Abs($value-$prior)/[math]::Max($prior,0.01) -gt 0.25) { $safe = $false }
    }
  }
  if (-not $changed) { continue }
  if (@('haetyphoon','blue-cat','pink-dog') -contains $pet.slug) { $safe = $false }
  if ($safe) { $old.values = $pet.values; $reviewed += $pet.slug } else { $deferred += $pet.slug }
}
if ($reviewed.Count) {
  $production.updatedAt = Get-Date -Format yyyy-MM-dd
  $production.notes = "Tracker-backed long-tail layer. $(Get-Date -Format yyyy-MM-dd) review promoted modest fresh-source moves; large moves and spotlight pets retain prior values. See data/weekly-market-review.json for exact coverage."
  [System.IO.File]::WriteAllText("$root/data/adopt-me-calculator-overrides.json", ($production | ConvertTo-Json -Depth 16), (New-Object System.Text.UTF8Encoding($false)))
}
[ordered]@{checkedAt=(Get-Date -Format o);source='https://www.adoptmevalues.app/values';sourceStatus='fresh';promoted=$reviewed;deferred=$deferred;benchmarkChanges=0;policy='All twelve lanes positive and finite; no lane moves over 25%; prior spotlights retained.'} | ConvertTo-Json -Depth 8 | Set-Content "$root/data/weekly-market-review.json" -Encoding utf8
if ($reviewed.Count) {
  $pagesPath = "$root/data/adopt-me-pet-pages.json"
  $priorPages = Get-Content $pagesPath -Raw | ConvertFrom-Json
  & "$PSScriptRoot/generate-adopt-pet-pages.ps1" -OnlySlugs $reviewed
  $newPages = Get-Content $pagesPath -Raw | ConvertFrom-Json
  $newPages.pets = @($newPages.pets | ForEach-Object {
    $row = $_
    $prior = $priorPages.pets | Where-Object slug -eq $row.slug | Select-Object -First 1
    if ($prior -and $reviewed -notcontains $row.slug) { $prior } else { $row }
  })
  [System.IO.File]::WriteAllText($pagesPath, ($newPages | ConvertTo-Json -Depth 20), (New-Object System.Text.UTF8Encoding($false)))
}
"Promoted=$($reviewed.Count) Deferred=$($deferred.Count)"
