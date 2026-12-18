# SWYNEX Cloud Computing Internship — Task 01 Report

**Project:** Demo Web Deployment (Simulated)  
**Output:** Architecture design and local demonstration  
**Input:** Supplied `practice-data.csv`

## Objective

Design and demonstrate a reproducible, local-only architecture for inspecting and processing the supplied fictional cloud practice dataset. The architecture explicitly identifies identity, network and storage boundaries.

## Architecture summary

The demo operator opens a static dashboard served by a Python web server bound to `127.0.0.1`. The browser application reads the supplied CSV, validates its required fields and values, and displays summaries. A Python pipeline independently validates the original input and writes processed data, component/environment aggregates and validation evidence. No public cloud or production system is used.

**Boundary decisions**

- **Identity:** local demo operator and browser session; no real account, credential or authentication provider. The access-policy box is a documented logical boundary, not a production IAM implementation.
- **Network:** loopback-only static web serving; no external API or cloud endpoint is called.
- **Storage:** original CSV is preserved under `input/`; derived results are written separately under `output/`; records of checks are stored under `validation/` and `evidence/`.

See `architecture/architecture.png` for the diagram and `architecture/architecture.mmd` for editable Mermaid source.

## Dataset observations

The supplied CSV contains 24 rows and five columns: `component`, `environment`, `requests`, `storage_gb`, and `unit_cost`. The 24 records contain no blank required values. Observed categories are `compute`, `network`, `storage` and `local`, `preview`.

- Total requests: **111,757**
- Total storage: **164 GB**
- Average `unit_cost` source value: **26.375**

The input does not specify a currency, unit basis or billing period for `unit_cost`. It is therefore not treated as a currency amount or used to estimate a cloud invoice.

## Original-to-output workflow

1. Preserve and read `input/practice-data.csv`.
2. Check the exact schema, required values, numeric fields and allowed categories.
3. Summarize records by component and environment.
4. Write `output/processed-practice-data.csv`, component and environment summaries, and `output/summary.json`.
5. Record actual validation results in `validation/` and the execution log in `evidence/`.
6. Use the browser dashboard to inspect the dataset, filter rows and download a processed CSV.

## Validation outcome

**Python pipeline: 6/6 checks passed.** These include schema, missing-value, numeric-domain, categorical-domain, sample row-count and output-generation checks.

**Browser/local smoke checks: 5/5 passed.** Dashboard rendering, KPI consistency, component filtering, CSV export and five local-server resource routes were checked. See `validation/browser-smoke-results.md` and `evidence/`.

## Assumptions and limitations

- The supplied dataset is a fictional practice input, not live customer data or real infrastructure telemetry.
- The only permitted data used is the supplied CSV; no additional external dataset or unlicensed asset is included.
- The demo is local and does not provision cloud infrastructure, public DNS, an internet-facing endpoint, object storage, a VPC, a firewall or monitoring service.
- Identity and network boundaries are demonstrated conceptually; there is no production authentication or authorization implementation.
- `unit_cost` cannot be interpreted as currency or billed cost without further source documentation.
- The browser app processes data in memory and exports via browser download; the Python script performs reproducible local file output.

## Reproduction

From the project directory run:

```bash
python scripts/validate_and_process.py
python -m http.server 8000 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8000/app/`. The bundled CSV loads automatically. See `README.md` for setup details and generated output filenames.
