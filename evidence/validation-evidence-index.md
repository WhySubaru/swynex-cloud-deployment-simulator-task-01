# Validation evidence index

This index maps acceptance checks to retained evidence in this submission. The test outputs were generated from the supplied CSV in the local sandbox.

| Validation case | Expected result | Observed result | Evidence artefact |
|---|---|---|---|
| CSV schema | The five required columns are present | All five columns found | `evidence/validation-run.txt`; `validation/validation-results.json` |
| Required values | No blank required cells | 0 blanks across 24 records | `evidence/validation-run.txt`; `evidence/dashboard-validation.png` |
| Numeric domain | Numeric fields parse and are non-negative | 0 invalid numeric values | `evidence/validation-run.txt`; `evidence/dashboard-validation.png` |
| Categorical domain | Values use the documented component and environment categories | 0 unexpected category combinations | `evidence/validation-run.txt`; `evidence/dashboard-validation.png` |
| Output creation | Processed CSV and summary outputs are written | Processed data and three summaries created | `output/processed-practice-data.csv`; `output/summary-by-component.csv`; `output/summary-by-environment.csv`; `output/summary.json` |
| Browser dashboard | Dashboard renders and displays the supplied dataset | Rendered without observed page errors; KPI values displayed | `evidence/dashboard-validation.png`; `validation/browser-smoke-results.md` |
| Component filter | Selecting compute returns seven records | Seven records returned | `validation/browser-smoke-results.md` |
| CSV export | Export control downloads processed CSV | Downloaded CSV observed | `evidence/processed-practice-data.csv`; `validation/browser-smoke-results.md` |
| Local server endpoints | App and required static resources return HTTP 200 | All five checked routes returned HTTP 200 | `evidence/local-server-check.txt` |

## Evidence interpretation

The dashboard screenshot is a captured UI state. The Python run log and JSON file are direct outputs of the validation script. The local-server check records HTTP responses for the application, CSS, JavaScript, supplied CSV and architecture SVG. The browser smoke checklist records the tested UI interactions. The browser UI interaction test ran in a headless Chromium harness with the supplied CSV loaded into the page; local server route availability was tested separately over loopback. This distinction is documented to avoid implying that every browser interaction was performed through the live local-server URL in the test container.
