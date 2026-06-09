const fs = require('fs');
const path = require('path');

const DEFAULT_SKIP = new Set([
  '.git', 'node_modules', '__pycache__', 'dist', '.next', 'build', 'coverage',
]);

async function walkDirectory(rootDir, options = {}) {
  const skip = new Set([...DEFAULT_SKIP, ...(options.exclude || [])]);
  const files = [];

  async function walk(dir) {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (skip.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile()) files.push(full);
    }
  }

  await walk(rootDir);
  return files;
}

module.exports = { walkDirectory };
