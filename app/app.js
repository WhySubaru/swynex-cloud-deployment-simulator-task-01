'use strict';
const REQUIRED_HEADERS = ['component', 'environment', 'requests', 'storage_gb', 'unit_cost'];
const ALLOWED_COMPONENTS = ['compute', 'network', 'storage'];
const ALLOWED_ENVIRONMENTS = ['local', 'preview'];
let records = [];
let sourceName = 'practice-data.csv';
let validationChecks = [];

const $ = (id) => document.getElementById(id);
const fmt = (value) => Number(value).toLocaleString('en-IN', {maximumFractionDigits: 2});

function parseCSV(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n') { row.push(field.replace(/\r$/, '')); if (row.some(v => v.trim() !== '')) rows.push(row); row = []; field = ''; }
    else field += ch;
  }
  if (quoted) throw new Error('CSV contains an unclosed quoted field.');
  if (field.length || row.length) { row.push(field.replace(/\r$/, '')); if (row.some(v => v.trim() !== '')) rows.push(row); }
  if (!rows.length) throw new Error('CSV is empty.');
  const headers = rows.shift().map(h => h.trim().replace(/^\uFEFF/, ''));
  return rows.map((values, index) => {
    if (values.length !== headers.length) throw new Error(`Row ${index + 2} has ${values.length} fields; expected ${headers.length}.`);
    return Object.fromEntries(headers.map((h, i) => [h, (values[i] ?? '').trim()]));
  }).map((record, i) => ({...record, _row: i + 2, _headers: headers}));
}

function validate(data) {
  const headers = data[0]?._headers || [];
  const hasSchema = REQUIRED_HEADERS.every(h => headers.includes(h)) && headers.length === REQUIRED_HEADERS.length;
  const noEmpty = data.length > 0 && data.every(r => REQUIRED_HEADERS.every(h => String(r[h] ?? '').trim() !== ''));
  const numeric = data.length > 0 && data.every(r => ['requests','storage_gb','unit_cost'].every(k => Number.isFinite(Number(r[k])) && Number(r[k]) >= 0));
  const categories = data.length > 0 && data.every(r => ALLOWED_COMPONENTS.includes(r.component) && ALLOWED_ENVIRONMENTS.includes(r.environment));
  const checks = [
    {name:'Required CSV schema', pass:hasSchema, detail:hasSchema ? 'All 5 required columns are present.' : 'Expected exactly: ' + REQUIRED_HEADERS.join(', ')},
    {name:'Required values', pass:noEmpty, detail:noEmpty ? `${data.length} records have no blank required fields.` : 'At least one required value is blank, or the dataset is empty.'},
    {name:'Numeric fields', pass:numeric, detail:numeric ? 'Requests, storage_gb and unit_cost are numeric and non-negative.' : 'A numeric field is invalid or negative.'},
    {name:'Allowed categories', pass:categories, detail:categories ? 'Components and environments match the documented practice values.' : 'An unexpected component or environment was found.'}
  ];
  return checks;
}

function sum(data, key) { return data.reduce((total, row) => total + Number(row[key]), 0); }
function groupBy(data, key) {
  return data.reduce((groups, row) => { const k = row[key]; (groups[k] ||= []).push(row); return groups; }, {});
}

function showNotice(message, type='info') {
  const el = $('notice'); el.textContent = message; el.className = `notice show ${type}`;
}
function render() {
  const requests = sum(records, 'requests');
  const storage = sum(records, 'storage_gb');
  const avgCost = records.length ? sum(records, 'unit_cost') / records.length : 0;
  $('metricRecords').textContent = fmt(records.length);
  $('metricRequests').textContent = fmt(requests);
  $('metricStorage').textContent = `${fmt(storage)} GB`;
  $('metricCost').textContent = fmt(avgCost);
  renderComponents(); renderEnvironments(); renderTable(); renderValidation();
  $('tableDescription').textContent = `${sourceName} · ${records.length} source records`;
  $('downloadProcessed').disabled = !records.length || validationChecks.some(c => !c.pass);
}
function renderComponents() {
  const groups = groupBy(records, 'component');
  const colors = {compute:'var(--blue)',network:'var(--purple)',storage:'var(--teal)'};
  const max = Math.max(1, ...Object.values(groups).map(g => g.length));
  $('componentChart').innerHTML = ALLOWED_COMPONENTS.filter(k => groups[k]).map(k => {
    const g = groups[k], width = (g.length / max) * 100;
    return `<div><div class="bar-row"><span class="bar-label">${k}</span><div class="bar-track"><div class="bar-fill" style="width:${width}%;background:${colors[k]}"></div></div><span class="bar-value">${g.length} rows</span><span class="bar-sub">${fmt(sum(g,'requests'))} requests · ${fmt(sum(g,'storage_gb'))} GB storage</span></div></div>`;
  }).join('') || '<div class="empty-state">No valid records to summarize.</div>';
}
function renderEnvironments() {
  const groups = groupBy(records, 'environment');
  const local = groups.local?.length || 0, preview = groups.preview?.length || 0, total = records.length || 1;
  const localPct = (local / total) * 100;
  $('environmentDonut').style.background = `conic-gradient(#4c78f6 0 ${localPct}%,#23a995 ${localPct}% 100%)`;
  $('environmentTotal').textContent = records.length;
  $('environmentLegend').innerHTML = `<div class="env-legend-row"><i style="background:#4c78f6"></i> Local <b>${local} (${Math.round(localPct)}%)</b></div><div class="env-legend-row"><i style="background:#23a995"></i> Preview <b>${preview} (${Math.round(100-localPct)}%)</b></div>`;
}
function renderTable() {
  const component = $('componentFilter').value, environment = $('environmentFilter').value;
  const visible = records.filter(r => (component === 'all' || r.component === component) && (environment === 'all' || r.environment === environment));
  $('dataRows').innerHTML = visible.map(r => `<tr><td><span class="component-badge ${escapeHTML(r.component)}">${escapeHTML(r.component)}</span></td><td><span class="environment-badge">${escapeHTML(r.environment)}</span></td><td>${fmt(r.requests)}</td><td>${fmt(r.storage_gb)}</td><td>${fmt(r.unit_cost)}</td><td><span class="status-badge">Valid</span></td></tr>`).join('') || '<tr><td colspan="6" class="empty-cell">No records match these filters.</td></tr>';
  $('rowCount').textContent = `${visible.length} of ${records.length} records`;
}
function renderValidation() {
  const passed = validationChecks.filter(c => c.pass).length;
  $('validationSummary').textContent = `${passed}/${validationChecks.length} checks passed`;
  $('validationList').innerHTML = validationChecks.map(c => `<div class="validation-item ${c.pass ? '' : 'fail'}"><div class="check-title"><span class="check-icon">${c.pass ? '✓' : '!'}</span>${escapeHTML(c.name)}</div><small>${escapeHTML(c.detail)}</small></div>`).join('');
}
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function download(filename, content, type='text/csv;charset=utf-8') {
  const blob = new Blob([content], {type}); const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
function csvEscape(value) { const s = String(value ?? ''); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s; }
function exportProcessed() {
  if (!records.length || validationChecks.some(c => !c.pass)) return;
  const headers = REQUIRED_HEADERS.concat('validation_status');
  const lines = [headers.join(','), ...records.map(r => headers.map(h => csvEscape(h === 'validation_status' ? 'VALID' : r[h])).join(','))];
  download('processed-practice-data.csv', lines.join('\r\n'));
}
async function loadDefault() {
  try {
    const response = await fetch('../input/practice-data.csv', {cache:'no-store'});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    loadText(text, 'practice-data.csv');
  } catch (error) {
    showNotice('Could not auto-load the bundled CSV. Use “Upload CSV” to select practice-data.csv. For auto-load, start the local server from the project root.', 'info');
  }
}
function loadText(text, filename) {
  try {
    const parsed = parseCSV(text);
    records = parsed;
    sourceName = filename;
    validationChecks = validate(records);
    const allPass = validationChecks.every(c => c.pass);
    render();
    showNotice(allPass ? `${filename} loaded · ${records.length} records passed all browser validation checks.` : `${filename} loaded, but one or more validation checks failed. Review the validation panel.`, allPass ? 'success' : 'error');
  } catch (error) {
    records = []; validationChecks = [{name:'CSV parsing', pass:false, detail:error.message}];
    render(); showNotice(`Unable to read CSV: ${error.message}`, 'error');
  }
}

$('csvFile').addEventListener('change', async (event) => {
  const file = event.target.files?.[0]; if (!file) return;
  if (!file.name.toLowerCase().endsWith('.csv')) { showNotice('Please choose a .csv file.', 'error'); return; }
  loadText(await file.text(), file.name); event.target.value = '';
});
$('componentFilter').addEventListener('change', renderTable);
$('environmentFilter').addEventListener('change', renderTable);
$('downloadProcessed').addEventListener('click', exportProcessed);
loadDefault();
