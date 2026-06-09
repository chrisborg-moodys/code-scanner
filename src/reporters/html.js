const fs = require('fs');
const { grade } = require('../scorer');

function scoreColor(s) {
  if (s >= 90) return '#22c55e';
  if (s >= 75) return '#84cc16';
  if (s >= 60) return '#eab308';
  if (s >= 40) return '#f97316';
  return '#ef4444';
}

function fileId(p) { return p.replace(/[^a-zA-Z0-9]/g, '-'); }

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildHtml(summary) {
  const { totals, byExtension, byDirectory, files } = summary;
  const topWorst = [...files].sort((a, b) => a.score - b.score).slice(0, 10);
  const topComplex = [...files].sort((a, b) => b.complexity.max - a.complexity.max).slice(0, 10);

  const extRows = Object.entries(byExtension).map(([ext, d]) =>
    `<tr><td>${escHtml(ext)}</td><td>${d.files}</td><td>${d.linesOfCode}</td><td>${d.avgScore}</td></tr>`
  ).join('');

  const fileRows = files.map(f => `
    <tr id="file-${fileId(f.path)}" data-score="${f.score}">
      <td>${escHtml(f.path)}</td><td>${escHtml(f.language)}</td>
      <td>${f.lines.code}</td>
      <td>${f.complexity.max} / ${f.complexity.avg}</td>
      <td>${f.duplication.percentage}%</td>
      <td style="color:${scoreColor(f.score)};font-weight:bold">${f.score} ${grade(f.score)}</td>
    </tr>
    ${f.complexity.flagged.length ? `<tr class="flagged-row"><td colspan="6"><strong>Flagged functions:</strong> ${
      f.complexity.flagged.map(fn => `${fn.name} (line ${fn.line}, complexity ${fn.score})`).join(', ')
    }</td></tr>` : ''}
  `).join('');

  const worstItems = topWorst.map(f =>
    `<li><a href="#file-${fileId(f.path)}">${escHtml(f.path)}</a> — score <strong>${f.score}</strong></li>`
  ).join('');

  const complexItems = topComplex.map(f =>
    `<li><a href="#file-${fileId(f.path)}">${escHtml(f.path)}</a> — max complexity <strong>${f.complexity.max}</strong></li>`
  ).join('');

  const dirTree = Object.entries(byDirectory).map(([dir, d]) =>
    `<details open><summary><strong>${escHtml(dir)}</strong> — ${d.files} file${d.files !== 1 ? 's' : ''}, score <span style="color:${scoreColor(d.score)}">${d.score}</span></summary></details>`
  ).join('');

  const dupPairs = (summary.duplicatePairs || []).slice(0, 30).map(occ =>
    `<li>${occ.map(o => `<code>${escHtml(o.path)}</code> lines ${o.startLine}–${o.endLine}`).join(' <em>↔</em> ')}</li>`
  ).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Code Scanner Report</title>
<style>
  *{box-sizing:border-box}
  body{font-family:system-ui,sans-serif;margin:0;padding:20px;background:#f8fafc;color:#1e293b}
  h1,h2{margin:0 0 12px}
  .header{background:#1e293b;color:#f8fafc;padding:24px;border-radius:8px;margin-bottom:24px}
  .score-badge{display:inline-block;padding:8px 20px;border-radius:999px;font-size:2rem;font-weight:bold;background:${scoreColor(totals.score)};color:#fff}
  .cards{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:24px}
  .card{background:#fff;border-radius:8px;padding:16px 24px;box-shadow:0 1px 3px rgba(0,0,0,.1);flex:1;min-width:120px}
  .card-value{font-size:1.75rem;font-weight:bold}
  .card-label{font-size:.85rem;color:#64748b}
  section{background:#fff;border-radius:8px;padding:20px;box-shadow:0 1px 3px rgba(0,0,0,.1);margin-bottom:20px}
  table{width:100%;border-collapse:collapse}
  th,td{text-align:left;padding:8px 12px;border-bottom:1px solid #e2e8f0;font-size:.9rem}
  th{background:#f1f5f9;cursor:pointer;user-select:none}
  th:hover{background:#e2e8f0}
  .flagged-row{background:#fff7ed;font-size:.85rem;color:#92400e}
  .hotspots{display:grid;grid-template-columns:1fr 1fr;gap:20px}
  @media(max-width:600px){.hotspots{grid-template-columns:1fr}}
  details summary{cursor:pointer;padding:8px;border-radius:4px}
  details summary:hover{background:#f1f5f9}
</style>
</head>
<body>
<div class="header">
  <h1>Code Scanner Report</h1>
  <p>${escHtml(summary.rootDir)} &mdash; ${summary.scannedAt}</p>
  <span class="score-badge">${totals.score} ${grade(totals.score)}</span>
</div>

<div class="cards">
  <div class="card"><div class="card-value">${totals.files}</div><div class="card-label">Files</div></div>
  <div class="card"><div class="card-value">${totals.linesOfCode.toLocaleString()}</div><div class="card-label">Lines of Code</div></div>
  <div class="card"><div class="card-value">${totals.functions}</div><div class="card-label">Functions</div></div>
  <div class="card"><div class="card-value">${totals.duplicationPercentage}%</div><div class="card-label">Duplication</div></div>
  <div class="card"><div class="card-value" style="color:${scoreColor(totals.score)}">${totals.score}</div><div class="card-label">Project Score</div></div>
</div>

<section>
  <h2>Language Breakdown</h2>
  <table><thead><tr><th>Extension</th><th>Files</th><th>LOC</th><th>Avg Score</th></tr></thead>
  <tbody>${extRows}</tbody></table>
</section>

<div class="hotspots">
  <section>
    <h2>Hotspots — Worst Files</h2>
    <ol>${worstItems}</ol>
  </section>
  <section>
    <h2>Hotspots — Most Complex</h2>
    <ol>${complexItems}</ol>
  </section>
</div>

<section>
  <h2>Directory Tree</h2>
  ${dirTree}
</section>

<section>
  <h2>File Details</h2>
  <table id="file-table">
    <thead><tr>
      <th onclick="sortTable(0)">Path</th>
      <th onclick="sortTable(1)">Language</th>
      <th onclick="sortTable(2)">LOC</th>
      <th onclick="sortTable(3)">Complexity (max/avg)</th>
      <th onclick="sortTable(4)">Duplication</th>
      <th onclick="sortTable(5)">Score</th>
    </tr></thead>
    <tbody>${fileRows}</tbody>
  </table>
</section>

${dupPairs ? `<section>
  <h2>Duplication Panel</h2>
  <ul>${dupPairs}</ul>
</section>` : ''}

<script>
let sortDir = {};
function sortTable(col) {
  const tbody = document.querySelector('#file-table tbody');
  const rows = [...tbody.querySelectorAll('tr:not(.flagged-row)')];
  sortDir[col] = !sortDir[col];
  rows.sort((a, b) => {
    const av = a.cells[col]?.textContent.trim() || '';
    const bv = b.cells[col]?.textContent.trim() || '';
    const n = (v) => parseFloat(v);
    const cmp = isNaN(n(av)) ? av.localeCompare(bv) : n(av) - n(bv);
    return sortDir[col] ? cmp : -cmp;
  });
  rows.forEach(r => {
    const next = r.nextElementSibling;  // capture BEFORE appendChild moves r
    tbody.appendChild(r);
    if (next && next.classList.contains('flagged-row')) tbody.appendChild(next);
  });
}
</script>
</body>
</html>`;
}

async function writeHtmlReport(summary, outputPath) {
  await fs.promises.writeFile(outputPath, buildHtml(summary), 'utf8');
}

module.exports = { writeHtmlReport };
