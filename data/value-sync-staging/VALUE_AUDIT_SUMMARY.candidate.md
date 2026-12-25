# Value Audit Summary

- Date: 2026-12-25
- Source refresh: fresh
- Mode: audit-only
- Scope: Adopt Me trade calculator long-tail pet values
- Reference source: adoptmevalues.app values index
- Legacy calculator catalog: 738 pets
- Benchmark/editorial pets currently handled outside the override layer: 101
- Comparable non-benchmark pet coverage in this run: 728
- Non-benchmark pets matched to public tracker feed: 723
- Non-benchmark pets manually resolved: 5
- Non-benchmark pets still unmatched: 0
- Current production comparable non-benchmark coverage: 725

## What Changed

- The calculator override layer was refreshed from the latest available tracker source.
- Tracker-backed lanes now update the broad long-tail value catalog without overwriting the editorial benchmark layer.
- Manual edge-case mappings remain in place for pets that do not map cleanly to the public tracker feed.
- Coverage should be judged against the current non-benchmark split, not older override totals from before the benchmark library expanded.
- The detailed calculator audit lives in data/adopt-me-calculator-audit-report.md.

## Benchmark Review Queue

These benchmark pets still deserve human review before any editorial benchmark change:

| Pet | Patch default | Tracker FR | Delta % |
| --- | ---: | ---: | ---: |
| Werewolf | 25.5 | 13 | 96.2% |
| Undead Jousting Horse | 49 | 32 | 53.1% |
| Bush Elephant | 10.5 | 20 | -47.5% |
| Hot Doggo | 27.5 | 48.5 | -43.3% |
| Monkey King | 21.5 | 35 | -38.6% |
| Black-Chested Pheasant | 8 | 13 | -38.5% |
| Orchid Butterfly | 110 | 80 | 37.5% |
| Candyfloss Chick | 16.25 | 26 | -37.5% |

## Recommendation

- Do not auto-update benchmark pets from this workflow.
- Cross-check benchmark and spotlight pets against a second market reference before changing any live value file.
- If audit-only mode was used, review the candidate files in data/value-sync-staging before publishing.
- Only publish calculator override changes after QA passes and the conflict queue looks acceptable.
- Keep the current hybrid model: editorial anchors in the benchmark layer, tracker-backed long tail in the calculator override layer.
