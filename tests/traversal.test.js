const fs = require('fs');
const path = require('path');
const os = require('os');
const { walkDirectory } = require('../src/traversal');

describe('walkDirectory', () => {
  let tmp;

  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'scan-test-'));
    fs.mkdirSync(path.join(tmp, 'src'));
    fs.mkdirSync(path.join(tmp, 'node_modules'));
    fs.mkdirSync(path.join(tmp, '.git'));
    fs.writeFileSync(path.join(tmp, 'index.js'), '');
    fs.writeFileSync(path.join(tmp, 'src', 'utils.js'), '');
    fs.writeFileSync(path.join(tmp, 'node_modules', 'lib.js'), '');
    fs.writeFileSync(path.join(tmp, '.git', 'config'), '');
  });

  afterEach(() => fs.rmSync(tmp, { recursive: true }));

  test('returns files recursively', async () => {
    const files = await walkDirectory(tmp);
    expect(files).toContain(path.join(tmp, 'index.js'));
    expect(files).toContain(path.join(tmp, 'src', 'utils.js'));
  });

  test('skips built-in skip list', async () => {
    const files = await walkDirectory(tmp);
    expect(files.some(f => f.includes('node_modules'))).toBe(false);
    expect(files.some(f => f.includes('.git'))).toBe(false);
  });

  test('respects additional excludes', async () => {
    fs.mkdirSync(path.join(tmp, 'dist'));
    fs.writeFileSync(path.join(tmp, 'dist', 'bundle.js'), '');
    const files = await walkDirectory(tmp, { exclude: ['dist'] });
    expect(files.some(f => f.includes('dist'))).toBe(false);
  });

  test('throws on missing directory', async () => {
    await expect(walkDirectory('/nonexistent/path')).rejects.toThrow();
  });

  test('returns absolute paths even for relative input', async () => {
    const relative = path.relative(process.cwd(), tmp);
    const files = await walkDirectory(relative);
    expect(files.every(f => path.isAbsolute(f))).toBe(true);
  });
});
