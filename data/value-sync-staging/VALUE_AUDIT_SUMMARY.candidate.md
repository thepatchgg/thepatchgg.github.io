# Value Audit Summary

- Date: 2026-12-12
- Source refresh: fresh
- Mode: audit-only
- Scope: Adopt Me trade calculator long-tail pet values
- Reference source: adoptmevalues.app values index
- Legacy calculator catalog: 738 pets
- Benchmark/editorial pets currently handled outside the override layer: 101
- Comparable non-benchmark pet coverage in this run: 664
- Non-benchmark pets matched to public tracker feed: 655
- Non-benchmark pets manually resolved: 9
- Non-benchmark pets still unmatched: 0
- Current production comparable non-benchmark coverage: 664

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
| Frostbite Bear | 34 | 11.5 | 195.7% |
| Velocirooster | 10 | 3.5 | 185.7% |
| Alpaca | 12 | 43.5 | -72.4% |
| Siamese Cat | 12.5 | 27.5 | -54.5% |
| Frost Unicorn | 26 | 17 | 52.9% |
| Bush Elephant | 10.5 | 20.5 | -48.8% |
| Orchid Butterfly | 59 | 110 | -46.4% |
| Dragonfruit Fox | 3.2 | 2.2 | 45.5% |

## Recommendation

- Do not auto-update benchmark pets from this workflow.
- Cross-check benchmark and spotlight pets against a second market reference before changing any live value file.
- If audit-only mode was used, review the candidate files in data/value-sync-staging before publishing.
- Only publish calculator override changes after QA passes and the conflict queue looks acceptable.
- Keep the current hybrid model: editorial anchors in the benchmark layer, tracker-backed long tail in the calculator override layer.
