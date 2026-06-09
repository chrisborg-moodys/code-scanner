const path = require('path');
const fs = require('fs');
const os = require('os');
const { execSync } = require('child_process');

const FIXTURE = path.join(__dirname, 'fixtures', 'sample');
const BIN = path.join(__dirname, '..', 'bin', 'scan.js');

test('CLI produces JSON and HTML reports for fixture directory', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-int-'));
  const jsonOut = path.join(tmpDir, 'report.json');
  const htmlOut = path.join(tmpDir, 'report.html');

  execSync(`node "${BIN}" "${FIXTURE}" --json "${jsonOut}" --html "${htmlOut}"`, { stdio: 'pipe' });

  expect(fs.existsSync(jsonOut)).toBe(true);
  expect(fs.existsSync(htmlOut)).toBe(true);

  const report = JSON.parse(fs.readFileSync(jsonOut, 'utf8'));
  expect(report.totals.files).toBe(2);
  expect(report.totals.linesOfCode).toBeGreaterThan(0);
  expect(report.totals.score).toBeGreaterThanOrEqual(0);
  expect(report.totals.score).toBeLessThanOrEqual(100);
  expect(report.files.some(f => f.path.endsWith('index.js'))).toBe(true);
  expect(report.files.some(f => f.path.endsWith('utils.py'))).toBe(true);

  const html = fs.readFileSync(htmlOut, 'utf8');
  expect(html).toContain('<!DOCTYPE html>');

  fs.rmSync(tmpDir, { recursive: true });
});

test('CLI exits with code 2 when no directory given', () => {
  let code = 0;
  try { execSync(`node "${BIN}"`, { stdio: 'pipe' }); }
  catch (e) { code = e.status; }
  expect(code).toBe(2);
});

test('CLI exits with code 1 when directory does not exist', () => {
  let code = 0;
  try { execSync(`node "${BIN}" /nonexistent/path`, { stdio: 'pipe' }); }
  catch (e) { code = e.status; }
  expect(code).toBe(1);
});
