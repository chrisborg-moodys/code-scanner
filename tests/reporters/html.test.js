const fs = require('fs');
const path = require('path');
const os = require('os');
const { writeHtmlReport } = require('../../src/reporters/html');

const SUMMARY = {
  scannedAt: '2026-01-01T00:00:00.000Z',
  rootDir: '/project',
  duplicatePairs: [],
  totals: { files: 2, linesOfCode: 100, comments: 10, blanks: 5, functions: 8, classes: 1, duplicationPercentage: 5, score: 80 },
  byExtension: { '.js': { files: 2, linesOfCode: 100, avgScore: 80 } },
  byDirectory: { 'src/': { files: 2, avgScore: 80, score: 80 } },
  files: [
    {
      path: 'src/foo.js', language: 'JavaScript',
      lines: { code: 100, comments: 10, blank: 5, total: 115 },
      functions: 4, classes: 0,
      complexity: { max: 5, avg: 3, flagged: [] },
      duplication: { duplicateLines: 0, percentage: 0 },
      score: 80,
    },
  ],
};

test('writes an HTML file with expected sections', async () => {
  const outPath = path.join(os.tmpdir(), `scan-test-${Date.now()}.html`);
  await writeHtmlReport(SUMMARY, outPath);
  const html = fs.readFileSync(outPath, 'utf8');
  expect(html).toContain('<!DOCTYPE html>');
  expect(html).toContain('src/foo.js');
  expect(html).toContain('80'); // score
  expect(html).toContain('Language Breakdown');
  expect(html).toContain('Hotspots');
  fs.unlinkSync(outPath);
});
