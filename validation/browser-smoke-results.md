# Browser and local-server smoke checks

These checks were performed after the Python data-validation run. The dashboard's HTML, CSS and JavaScript were rendered in headless Chromium with the supplied CSV loaded into the page. The local static-server endpoints were separately requested over loopback using an HTTP client.

| Test | Expected result | Observed result | Evidence | Status |
|---|---|---|---|---|
| Dashboard rendering | Main dashboard renders without JavaScript page errors | Dashboard rendered; no page errors observed | `evidence/dashboard-validation.png` | PASS |
| KPI consistency | 24 rows, 111,757 requests, 164 GB and average unit-cost source value 26.38 displayed | 24; 1,11,757 (Indian digit grouping); 164 GB; 26.38 | `evidence/dashboard-validation.png` | PASS |
| Component filter | Selecting compute returns 7 records | 7 records returned | Browser smoke run | PASS |
| Processed-data export | Export control downloads a processed CSV | `processed-practice-data.csv` downloaded (837 bytes) | `evidence/processed-practice-data.csv` | PASS |
| Local server routes | App, CSS, JS, input CSV and architecture SVG return HTTP 200 | All five routes returned HTTP 200 | `evidence/local-server-check.txt` | PASS |

**Test method note:** The execution container restricts Chromium navigation to loopback URLs, so the UI was tested using the actual HTML/CSS/JS with the supplied CSV loaded into the page harness. Local HTTP route availability was checked separately against a Python static server. When reproducing on a normal machine, use the README's `python -m http.server` command; the app then fetches the bundled CSV automatically.
