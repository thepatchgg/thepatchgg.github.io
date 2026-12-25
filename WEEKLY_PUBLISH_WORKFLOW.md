# Weekly Adopt Me publication

## First check for the local jobs

From the project directory, run `node _weekly_release/scripts/run-weekly-check.cjs` with network access. The command verifies the release checkout, current official posts, directory, weekly evidence, calculator and egg coverage, live routes and GitHub QA and Pages results. The Friday publisher requires current reviews at run time even before the evening monitor deadline.

Exit 0 means the automated checks passed. Check the outstanding price list and any dated follow-ups. Exit 1 identifies gaps to fix during the run. Exit 2 indicates a checkout or execution problem. Retry network failures with network access. Stop for a wrong or dirty release path. Keep the release checkout clean until the path check passes.

For an official launch without supported estimates, keep a dated catalog entry with `marketStatus` set to `official-pending`, its official source, a matching unpriced page and a null value. The audit still searches for it. When a reliable listing is reviewed and promoted, remove that status, regenerate the pages and rerun the audits. Never let a missing estimate produce a trade verdict.

## Independent publication monitor

[GitHub Actions](https://github.com/thepatchgg/thepatchgg.github.io/actions/workflows/weekly-monitor.yml) checks main every day at 7:17 p.m. Eastern and again on Saturday at 11:23 a.m. Eastern. The hosted runner needs no local machine or Codex session. The Friday publisher and Saturday recovery task still need the local computer. Only those tasks publish content.

The monitor checks official notes, dated review evidence and the public deployment. It runs the calculator and egg checks and compares the live homepage, hub, guides, sitemap, featured script, calculator and egg data, and linked pet pages and images with main. It cannot establish market accuracy or discover an unmentioned pet solely from the calculator. Continue the source review every week.

The weekly deadline starts Friday at 6 p.m. Eastern. A Thursday release counts for the following Friday, including holiday weeks. Market and egg reviews still need Friday or later dates. A confirmed later release in the current cycle allows three hours for publication. Missing countdown text does not suspend the checks. An unconfirmed release, missing fresh review, failed coverage test or mismatched deployment needs investigation. The live check makes three attempts before reporting failure.

For each cycle, include the direct official news URL in the guide, update both hero links and cards plus the first featured entry and sitemap, and commit these records even in a week with no price changes.

- `data/value-sync-staging/VALUE_AUDIT_SUMMARY.candidate.md` from a fresh tracker download
- `data/weekly-market-review.json` with an ISO timestamp in `checkedAt`, `sourceStatus` set to `fresh` only after review, and `promoted` and `deferred` arrays
- `data/new-egg-coverage-audit.md` from the egg coverage script

Run `node scripts/test-weekly-release.cjs` to check the rules offline. Run `node scripts/monitor-weekly-release.cjs` against the public site after Pages deploys.

### Responding to alerts

The alert job assigns one public GitHub issue to the repository owner, updates it on repeat failures and closes it after a successful check. See the linked job log for the failing step. A failure of the alert job itself appears in Actions. GitHub notification settings determine email and mobile delivery. Keep private data out of public issues.

After repairing a release, use **Run workflow** on main with the test option off to check recovery immediately. To test the alert path, enable the test option for one manual run. After the real checks pass, a simulated stale review causes an intentional failure and opens a separate test issue. Run again with the option off to close it. Neither check can change release files.

## December 12 reliability repair

The December 11 check fired at 10:04 Eastern and deferred. Its 11:10 follow-up ran but was projectless with cwd `~`, so the release checkout was outside its writable project. Official notes also lagged the countdown announcement. Neither run published or completed the value/egg maintenance.

The recurring publisher now uses a plain device-local Friday 15:00 rule. A separate Saturday 09:00 recovery job verifies actual public coverage and performs the full workflow when Friday is incomplete. Both are bound to project `e8a01603-3d84-4723-892f-9b5fbb545bcf`. Verify saved target/cwds for every dated follow-up; never use projectless defaults. Pause completed/failed superseded follow-ups. If the release is live but official notes are delayed, schedule one deduplicated project-bound retry in 60 minutes. Do not silently abandon the release.

The Saturday job must check live content, fresh-source maintenance evidence, QA and Pages deployment, not merely whether Friday started. It does no duplicate publication when the release is already complete. These are device-local jobs and require this computer to be available.

Owner authorization on December 8, 2026 consolidates the report-only jobs into the Friday 3 p.m. America/New_York publisher. Scoped content, pet and egg coverage, reviewed fresh-source long-tail values, normal main pushes, and public deployment verification are authorized.

Use the independent `_weekly_release` clone beneath the configured project. Require the expected GitHub remote, clean main, fetch and fast-forward. Preserve the parent feature checkout and all unrelated work. If the release clone is dirty, create a fresh dated independent clone; never reset user work or publish from old sibling worktrees.

Check official news and the linked Next Update/countdown before editing. Record the announced timestamp and timezone. If the run precedes that release, schedule exactly one dated follow-up through the Automations action at release plus ten minutes, deduplicated by source and timestamp. Pass the full publisher workflow to it; pause it after completion. Recheck reschedules. Never label preview content released or assume Friday noon. If timing cannot be verified, report that limitation.

Compare recent official posts to public and repository coverage. Update article, static homepage/hub fallback, featured JavaScript and cache version together. Cover new pets with official names, rarity, acquisition, local artwork, catalog, unpriced pet pages and calculator search. Unknown values must remain null. Run the pet and egg coverage audits.

Keep egg datasets and guide supplements aligned. A tier percentage is not an individual pet probability. Remove outdated individual chances when a new pool lacks confirmed rates.

Run the fresh value audit, inspect identity, units, lane completeness and conflicts. The owner permits evidence-backed long-tail promotions; benchmarks and spotlights require two independent current references. The conservative promotion helper retains moves over 25% and prior spotlights for further review; its thresholds are screening rules, not market evidence. Never promote stale candidates or claim all values were reviewed when some were retained.

Run both required QA scripts plus existing calculator/egg tests and browser smoke checks. Commit only scoped files and push normally to main. Inspect Pages status, then run `scripts/verify-live-release.ps1`: it compares every changed public artifact with the actual HTTP response. Also verify rendered homepage and hub hero/tile destinations, new articles, pet search, calculator pending behavior and artwork.

A push is not a deployment. Retry boundedly when Pages is still building and report deployment lag/failure if content does not match. Report exact commit, sources, QA, live routes, retained values and follow-up schedule.
