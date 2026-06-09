const LINE_COMMENT = {
  JavaScript: '//', TypeScript: '//', JSX: '//', TSX: '//',
  Python: '#', Go: '//', Ruby: '#', Rust: '//',
  Java: '//', 'C#': '//', 'C++': '//', C: '//', Swift: '//', Kotlin: '//',
  SCSS: '//', Shell: '#',
};

const BLOCK_START = {
  JavaScript: '/*', TypeScript: '/*', JSX: '/*', TSX: '/*',
  Go: '/*', Java: '/*', 'C#': '/*', 'C++': '/*', C: '/*',
  CSS: '/*', SCSS: '/*',
};

const BLOCK_END = {
  JavaScript: '*/', TypeScript: '*/', JSX: '*/', TSX: '*/',
  Go: '*/', Java: '*/', 'C#': '*/', 'C++': '*/', C: '*/',
  CSS: '*/', SCSS: '*/',
};

function analyzeMetrics(content, language) {
  const lines = content.split('\n');
  let code = 0, comments = 0, blank = 0;
  let inBlock = false;
  let pyBlockDelim = null;
  const lc = LINE_COMMENT[language];
  const bs = BLOCK_START[language];
  const be = BLOCK_END[language];

  for (const raw of lines) {
    const line = raw.trim();
    if (line === '') { blank++; continue; }

    if (inBlock) {
      comments++;
      if (be && line.includes(be)) {
        inBlock = false;
      } else if (language === 'Python' && pyBlockDelim && line.includes(pyBlockDelim)) {
        inBlock = false;
        pyBlockDelim = null;
      }
      continue;
    }

    if (bs && line.startsWith(bs)) {
      comments++;
      if (!line.includes(be)) inBlock = true;
      continue;
    }

    if (lc && line.startsWith(lc)) { comments++; continue; }

    // Python triple-quote docstrings (simple heuristic)
    if (language === 'Python' && (line.startsWith('"""') || line.startsWith("'''"))) {
      const delim = line.startsWith('"""') ? '"""' : "'''";
      comments++;
      const closeIdx = line.indexOf(delim, 3);
      if (closeIdx === -1) {
        inBlock = true;
        pyBlockDelim = delim;
      }
      continue;
    }

    code++;
  }

  return { code, comments, blank, total: lines.length };
}

module.exports = { analyzeMetrics };
