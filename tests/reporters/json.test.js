const fs = require('fs');
const path = require('path');
const os = require('os');
const { writeJsonReport } = require('../../src/reporters/json');

const SUMMARY = {
  scannedAt: '2026-01-01T00:00:00.000Z',
  rootDir: '/project',
  totals: { files: 2, linesOfCode: 100, comments: 10, blanks: 5, functions: 8, classes: 1, duplicationPercentage: 5, score: 80 },
  byExtension: { '.js': { files: 2, linesOfCode: 100, avgScore: 80 } },
  byDirectory: { 'src/': { files: 2, avgScore: 80, score: 80 } },
  files: [],
};

test('writes valid JSON to the given path', async () => {
  const outPath = path.join(os.tmpdir(), `scan-test-${Date.now()}.json`);
  await writeJsonReport(SUMMARY, outPath);
  const raw = fs.readFileSync(outPath, 'utf8');
  const parsed = JSON.parse(raw);
  expect(parsed.totals.files).toBe(2);
  expect(parsed.scannedAt).toBe('2026-01-01T00:00:00.000Z');
  fs.unlinkSync(outPath);
});

test('throws if output directory does not exist', async () => {
  await expect(
    writeJsonReport(SUMMARY, '/nonexistent/dir/out.json')
  ).rejects.toThrow();
});
