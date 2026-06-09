const BLOCK_SIZE = 6;

function detectDuplication(files) {
  // Normalize each file's lines, preserving original line numbers
  const normalized = files.map(f => {
    const lines = [];
    f.content.split('\n').forEach((raw, idx) => {
      const t = raw.trim();
      if (t.length > 0) lines.push({ text: t, lineNum: idx + 1 });
    });
    return { path: f.path, lines };
  });

  // Hash every BLOCK_SIZE-line window -> [{ path, startLine, startIdx }]
  const hashMap = new Map();
  for (const file of normalized) {
    for (let i = 0; i <= file.lines.length - BLOCK_SIZE; i++) {
      const key = file.lines.slice(i, i + BLOCK_SIZE).map(l => l.text).join('\n');
      if (!hashMap.has(key)) hashMap.set(key, []);
      hashMap.get(key).push({ path: file.path, startLine: file.lines[i].lineNum, startIdx: i });
    }
  }

  // Collect duplicate blocks
  const dupLinesByFile = new Map(normalized.map(f => [f.path, new Set()]));
  const pairs = [];

  for (const [, occurrences] of hashMap) {
    if (occurrences.length < 2) continue;
    pairs.push(occurrences.map(o => ({ path: o.path, startLine: o.startLine, endLine: o.startLine + BLOCK_SIZE - 1 })));
    for (const occ of occurrences) {
      const set = dupLinesByFile.get(occ.path);
      if (set) {
        for (let j = occ.startIdx; j < occ.startIdx + BLOCK_SIZE; j++) set.add(j);
      }
    }
  }

  // Compute per-file stats
  const byFile = new Map();
  for (const file of normalized) {
    const dupLines = dupLinesByFile.get(file.path).size;
    const pct = file.lines.length > 0
      ? Math.round((dupLines / file.lines.length) * 1000) / 10
      : 0;
    byFile.set(file.path, { duplicateLines: dupLines, percentage: pct });
  }

  return { byFile, pairs };
}

module.exports = { detectDuplication };
