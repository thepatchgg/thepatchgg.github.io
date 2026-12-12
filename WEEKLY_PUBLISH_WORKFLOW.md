# Weekly Adopt Me publication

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
