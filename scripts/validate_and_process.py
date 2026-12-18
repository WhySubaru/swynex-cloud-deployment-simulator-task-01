#!/usr/bin/env python3
"""Validate supplied practice data and write reproducible demo outputs."""
from __future__ import annotations
import csv, json, statistics, sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INPUT = ROOT / 'input' / 'practice-data.csv'
OUTPUT = ROOT / 'output'
VALIDATION = ROOT / 'validation'
EVIDENCE = ROOT / 'evidence'
REQUIRED = ['component', 'environment', 'requests', 'storage_gb', 'unit_cost']
COMPONENTS = {'compute', 'network', 'storage'}
ENVIRONMENTS = {'local', 'preview'}


def read_csv(path: Path):
    with path.open('r', newline='', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        headers = reader.fieldnames or []
        rows = list(reader)
    return headers, rows


def write_csv(path: Path, headers, rows):
    with path.open('w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=headers)
        writer.writeheader()
        writer.writerows(rows)


def main() -> int:
    for directory in (OUTPUT, VALIDATION, EVIDENCE):
        directory.mkdir(parents=True, exist_ok=True)
    results = []
    def record(name, expected, observed, passed):
        results.append({'test': name, 'expected': expected, 'observed': observed, 'status': 'PASS' if passed else 'FAIL'})

    if not INPUT.exists():
        record('Input file exists', str(INPUT), 'File not found', False)
        return finish(results, [], {}, 1)

    headers, rows = read_csv(INPUT)
    schema_ok = len(headers) == len(REQUIRED) and set(headers) == set(REQUIRED)
    record('CSV schema', ', '.join(REQUIRED), ', '.join(headers), schema_ok)

    no_blanks = bool(rows) and all(all((r.get(k) or '').strip() for k in REQUIRED) for r in rows)
    blank_count = sum(1 for r in rows for k in REQUIRED if not (r.get(k) or '').strip())
    record('Required values are present', '0 blank required cells', f'{blank_count} blank required cells across {len(rows)} records', no_blanks)

    numeric_ok = True
    numeric_errors = []
    for index, row in enumerate(rows, start=2):
        for key in ('requests', 'storage_gb', 'unit_cost'):
            try:
                value = float(row[key])
                if value < 0:
                    raise ValueError('negative')
            except (ValueError, TypeError, KeyError):
                numeric_ok = False
                numeric_errors.append(f'row {index}: {key}={row.get(key)!r}')
    record('Numeric and non-negative values', 'All 3 numeric fields parse and are >= 0', f'{len(numeric_errors)} invalid numeric values', numeric_ok)

    category_errors = [f"row {i}: {r.get('component')}/{r.get('environment')}" for i, r in enumerate(rows, start=2) if r.get('component') not in COMPONENTS or r.get('environment') not in ENVIRONMENTS]
    categories_ok = not category_errors and bool(rows)
    record('Allowed categories', 'component in compute/network/storage; environment in local/preview', f'{len(category_errors)} unexpected category combinations', categories_ok)

    count_ok = len(rows) == 24
    record('Practice sample row count', '24 data records (supplied sample baseline)', f'{len(rows)} data records', count_ok)

    all_valid = all(r['status'] == 'PASS' for r in results)
    metrics = {}
    if all_valid:
        typed = []
        for r in rows:
            typed.append({**r, 'requests': int(r['requests']), 'storage_gb': float(r['storage_gb']), 'unit_cost': float(r['unit_cost'])})
        component_groups = defaultdict(list)
        environment_groups = defaultdict(list)
        for r in typed:
            component_groups[r['component']].append(r)
            environment_groups[r['environment']].append(r)

        processed = [{**r, 'validation_status': 'VALID'} for r in rows]
        write_csv(OUTPUT / 'processed-practice-data.csv', REQUIRED + ['validation_status'], processed)

        by_component = []
        for key in sorted(component_groups):
            group = component_groups[key]
            by_component.append({'component': key, 'records': len(group), 'requests_total': sum(r['requests'] for r in group), 'storage_gb_total': sum(r['storage_gb'] for r in group), 'unit_cost_average_source_value': round(statistics.mean(r['unit_cost'] for r in group), 3)})
        write_csv(OUTPUT / 'summary-by-component.csv', ['component','records','requests_total','storage_gb_total','unit_cost_average_source_value'], by_component)

        by_environment = []
        for key in sorted(environment_groups):
            group = environment_groups[key]
            by_environment.append({'environment': key, 'records': len(group), 'requests_total': sum(r['requests'] for r in group), 'storage_gb_total': sum(r['storage_gb'] for r in group)})
        write_csv(OUTPUT / 'summary-by-environment.csv', ['environment','records','requests_total','storage_gb_total'], by_environment)

        metrics = {
            'source_file': 'input/practice-data.csv', 'record_count': len(typed),
            'requests_total': sum(r['requests'] for r in typed),
            'storage_gb_total': sum(r['storage_gb'] for r in typed),
            'unit_cost_average_source_value': round(statistics.mean(r['unit_cost'] for r in typed), 3),
            'unit_cost_interpretation': 'Source value only; currency and billing period unspecified.',
            'components': by_component, 'environments': by_environment
        }
        (OUTPUT / 'summary.json').write_text(json.dumps(metrics, indent=2), encoding='utf-8')
        outputs_ok = all((OUTPUT / name).exists() for name in ['processed-practice-data.csv','summary-by-component.csv','summary-by-environment.csv','summary.json'])
        record('Output generation', 'Processed CSV and 3 summary artefacts exist', 'All expected output artefacts created' if outputs_ok else 'One or more output files missing', outputs_ok)
    else:
        record('Output generation', 'Outputs created only after successful validation', 'Skipped because validation failed', True)

    return finish(results, rows, metrics, 0 if all(r['status'] == 'PASS' for r in results) else 1)


def finish(results, rows, metrics, exit_code):
    report = {
        'project': 'SWYNEX Cloud Deployment Simulator',
        'task': 'Task 01 - Design architecture',
        'generated_at_utc': datetime.now(timezone.utc).isoformat(),
        'source_file': 'input/practice-data.csv',
        'tests': results,
        'passed': sum(r['status'] == 'PASS' for r in results),
        'failed': sum(r['status'] == 'FAIL' for r in results),
        'metrics': metrics
    }
    VALIDATION.mkdir(parents=True, exist_ok=True)
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    (VALIDATION / 'validation-results.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    lines = ['SWYNEX TASK 01 — VALIDATION RUN', f"Source: {report['source_file']}", f"Generated (UTC): {report['generated_at_utc']}", '', 'TEST RESULTS:']
    for r in results:
        lines.append(f"[{r['status']}] {r['test']} | Expected: {r['expected']} | Observed: {r['observed']}")
    lines.extend(['', f"SUMMARY: {report['passed']} passed; {report['failed']} failed."])
    if metrics:
        lines.extend(['', 'DATA SUMMARY:', f"Records: {metrics['record_count']}", f"Requests total: {metrics['requests_total']}", f"Storage total (GB): {metrics['storage_gb_total']}", f"Average unit_cost (source value): {metrics['unit_cost_average_source_value']}", 'Note: unit_cost currency and billing period are unspecified.'])
    (EVIDENCE / 'validation-run.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')

    md = ['# Validation results', '', f"**Source:** `{report['source_file']}`  ", f"**Observed dataset rows:** {len(rows)}  ", f"**Execution time (UTC):** {report['generated_at_utc']}", '', '| Test | Expected result | Observed result | Status |', '|---|---|---|---|']
    for r in results:
        md.append(f"| {r['test']} | {r['expected']} | {r['observed']} | **{r['status']}** |")
    md.extend(['', f"**Result: {report['passed']} passed, {report['failed']} failed.**", '', '## Notes', '', '- The original CSV is preserved unchanged in `input/`.', '- Processed outputs are derived artefacts in `output/`.', '- `unit_cost` remains a source value; its unit, currency and billing period are not specified.', '- These checks validate the supplied practice file and local processing, not a real cloud service.'])
    (VALIDATION / 'validation-results.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    print('\n'.join(lines))
    return exit_code

if __name__ == '__main__':
    sys.exit(main())
