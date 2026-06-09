const { detectDuplication } = require('../src/duplication');

const BLOCK = `function validate(x) {
  if (!x) throw new Error('invalid');
  if (x < 0) throw new Error('negative');
  return x * 2;
}
if (true) console.log('ok');`;

const files = [
  { path: 'a.js', content: BLOCK + '\n' + BLOCK, language: 'JavaScript' },
  { path: 'b.js', content: BLOCK, language: 'JavaScript' },
];

test('returns an entry for every input file', () => {
  const result = detectDuplication(files);
  expect(result.byFile.has('a.js')).toBe(true);
  expect(result.byFile.has('b.js')).toBe(true);
});

test('detects duplication in a file with a repeated block', () => {
  const result = detectDuplication(files);
  const stats = result.byFile.get('a.js');
  expect(stats.duplicateLines).toBeGreaterThan(0);
  expect(stats.percentage).toBeGreaterThan(0);
});

test('no duplication in a unique file', () => {
  const unique = [{ path: 'c.js', content: 'const x = 1;\nconst y = 2;', language: 'JavaScript' }];
  const result = detectDuplication(unique);
  expect(result.byFile.get('c.js').duplicateLines).toBe(0);
});

test('pairs list is not empty when duplicates exist', () => {
  const result = detectDuplication(files);
  expect(result.pairs.length).toBeGreaterThan(0);
});
