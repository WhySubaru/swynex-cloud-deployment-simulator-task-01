# SWYNEX Cloud Deployment Simulator (CDS)

**Internship:** Cloud Computing  
**Assignment:** Demo web deployment (simulated) — Task 01: Design architecture  
**Dataset:** `input/practice-data.csv` (supplied practice input)

## 1. Purpose

This project demonstrates a small, reproducible, local-only web deployment workflow. It reads the supplied practice CSV, checks its structure and values, summarizes the sample workload, and exports a processed copy. It is an educational simulation, not a production cloud deployment or a live cloud monitoring system.

## 2. Included working output

- Browser dashboard in `app/` with CSV upload, summary metrics, component/environment charts, filters, validation status and processed CSV export.
- Python pipeline in `scripts/validate_and_process.py` that validates the supplied data and writes processed outputs and a machine-readable validation report.
- Architecture source in `architecture/architecture.mmd` and a viewable SVG in `architecture/architecture.svg`.
- Executed validation evidence in `validation/validation-results.md`, `validation/validation-results.json`, `evidence/validation-run.txt` and the traceable `evidence/validation-evidence-index.md`.
- Original supplied dataset in `input/practice-data.csv`.

## 3. Dataset inspection

The supplied file has 24 data records and these columns: `component`, `environment`, `requests`, `storage_gb`, `unit_cost`.

Observed source values:

- Components: `compute`, `network`, `storage`.
- Environments: `local`, `preview`.
- No blank cells in the five required columns.
- Requests total: 111,757.
- Storage total: 164 GB.
- Mean `unit_cost`: 26.375 source units.

The source does not define the currency, cost basis, or billing period for `unit_cost`. The project therefore displays and summarizes this field as supplied and does **not** calculate a cloud bill or currency amount.

## 4. Architecture and boundaries

See `architecture/architecture.svg` or `architecture/architecture.mmd`.

- **Identity boundary:** a demo operator/reviewer uses a local browser session. This is a documented simulation boundary, not an implemented authentication service. No real account or credential is required.
- **Network boundary:** the static app is served on loopback (`127.0.0.1`). The app makes no external API calls and requires no external network connection after files are present. The optional Google Fonts import in `styles.css` is cosmetic; offline use falls back to local sans-serif fonts. For strict offline/no-egress operation, remove the `@import` line.
- **Storage boundary:** the supplied CSV in `input/` is retained as the original input. The Python pipeline writes derived files to `output/` and validation artefacts to `validation/` and `evidence/`. The browser dashboard processes the selected file in memory and exports through a browser download.

## 5. Assumptions and decisions

1. The input is a fictional practice dataset, not customer or production telemetry.
2. `requests`, `storage_gb` and `unit_cost` must be numeric and non-negative.
3. Only the observed categories `compute`, `network`, `storage` and environments `local`, `preview` are treated as valid for this supplied exercise.
4. `unit_cost` has no defined unit or time basis. It is preserved as a numeric source field; no multiplication or currency conversion is performed.
5. The word “deployment” is demonstrated by serving the static app on a local loopback web server. No cloud provider account, DNS, public endpoint, production storage or paid service is used.
6. Identity permissions are represented as a boundary and access assumption; production-grade authentication/authorization is outside scope.
7. The app's browser export is downloaded by the reviewer. It does not silently write to the user's filesystem.

## 6. Setup and reproduction

Requirements: Python 3.9+ for the validation script and a modern browser for the dashboard. The dashboard itself uses plain HTML, CSS and JavaScript and has no package installation step.

From this project directory:

```bash
python scripts/validate_and_process.py
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/app/` in a browser. The bundled CSV loads automatically. Alternatively, use **Upload CSV** to select a CSV with the same required schema.

The Python command creates:

- `output/processed-practice-data.csv`
- `output/summary-by-component.csv`
- `output/summary-by-environment.csv`
- `output/summary.json`
- `validation/validation-results.json`
- `validation/validation-results.md`
- `evidence/validation-run.txt`

Stop the local server with `Ctrl+C`.

## 7. Validation

The Python pipeline and browser dashboard independently check the required schema, non-empty required values, numeric/non-negative fields, and allowed categories. The Python pipeline also verifies the expected sample count and generated outputs. See the validation results, browser smoke results and run log for actual observed results from this supplied file. The dashboard UI, filtering and export control were smoke-tested in headless Chromium; static-server routes were checked separately over loopback.

## 8. Limitations

- This is a local demonstration, not a public or production deployment.
- No real cloud identity provider, IAM, object storage, VPC, firewall or monitoring service is provisioned. Those are represented conceptually in the architecture.
- There is no backend API or persistent browser-side database.
- The sample is small (24 records) and synthetic/practice-oriented.
- `unit_cost` cannot be interpreted as a currency or total charge without a source definition.
- Browser test evidence is a manual-review checklist; the Python pipeline and static-server HTTP response are automated checks.

## 9. Original-to-output workflow

`input/practice-data.csv` → schema and value validation → aggregation by component/environment → processed CSV and summary files → validation report and evidence.

The original file is not modified by the pipeline.
