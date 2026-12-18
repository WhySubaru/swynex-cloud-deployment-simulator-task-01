# Validation results

**Source:** `input/practice-data.csv`  
**Observed dataset rows:** 24  
**Execution time (UTC):** 2026-12-18T06:51:56.704906+00:00

| Test | Expected result | Observed result | Evidence | Status |
|---|---|---|---|
| CSV schema | component, environment, requests, storage_gb, unit_cost | component, environment, requests, storage_gb, unit_cost | `evidence/validation-run.txt` and `validation/validation-results.json` | **PASS** |
| Required values are present | 0 blank required cells | 0 blank required cells across 24 records | `evidence/validation-run.txt`; dashboard screenshot | **PASS** |
| Numeric and non-negative values | All 3 numeric fields parse and are >= 0 | 0 invalid numeric values | `evidence/validation-run.txt`; dashboard screenshot | **PASS** |
| Allowed categories | component in compute/network/storage; environment in local/preview | 0 unexpected category combinations | `evidence/validation-run.txt`; dashboard screenshot | **PASS** |
| Practice sample row count | 24 data records (supplied sample baseline) | 24 data records | `evidence/validation-run.txt`; `output/processed-practice-data.csv` | **PASS** |
| Output generation | Processed CSV and 3 summary artefacts exist | All expected output artefacts created | `output/processed-practice-data.csv`, both grouped summaries, `output/summary.json` | **PASS** |

**Result: 6 passed, 0 failed.**

## Notes

- The original CSV is preserved unchanged in `input/`.
- Processed outputs are derived artefacts in `output/`.
- `unit_cost` remains a source value; its unit, currency and billing period are not specified.
- These checks validate the supplied practice file and local processing, not a real cloud service.
