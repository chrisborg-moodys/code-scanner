// Patterns per language: func regex (capture group 1 = name), class regex, complexity keywords
const LANG_PATTERNS = {
  Python: {
    func: /^\s*def\s+(\w+)\s*\(/,
    cls:  /^\s*class\s+\w+/,
    complexity: ['if ', 'elif ', 'for ', 'while ', ' and ', ' or ', 'except'],
  },
  Go: {
    func: /^\s*func\s+(?:\(\w+\s+\*?\w+\)\s+)?(\w+)\s*\(/,
    cls:  /^\s*type\s+\w+\s+struct\s*\{/,
    complexity: ['if ', 'else if ', 'for ', 'case ', ' && ', ' || ', 'select '],
  },
  Ruby: {
    func: /^\s*def\s+(\w+)/,
    cls:  /^\s*class\s+\w+/,
    complexity: ['if ', 'elsif ', 'unless ', 'while ', 'until ', 'for ', '&&', '||'],
  },
  Java: {
    func: /(?:public|private|protected|static|\s)+[\w<>\[\]]+\s+(\w+)\s*\(/,
    cls:  /\b(?:class|interface|enum)\s+\w+/,
    complexity: ['if (', 'else if (', 'for (', 'while (', 'case ', '&&', '||'],
  },
};

function analyzeRegex(content, language, threshold = 10) {
  const patterns = LANG_PATTERNS[language];
  if (!patterns) return { functions: 0, classes: 0, complexity: { max: 0, avg: 0, flagged: [] } };

  const lines = content.split('\n');
  let classes = 0;
  const funcs = [];
  let currentFunc = null;
  let currentCC = 1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const funcMatch = line.match(patterns.func);
    if (funcMatch) {
      if (currentFunc) funcs.push({ name: currentFunc.name, line: currentFunc.line, cc: currentCC });
      currentFunc = { name: funcMatch[1], line: i + 1 };
      currentCC = 1;
    }
    if (patterns.cls.test(line)) classes++;
    if (currentFunc) {
      for (const kw of patterns.complexity) {
        if (line.includes(kw)) currentCC++;
      }
    }
  }
  if (currentFunc) funcs.push({ name: currentFunc.name, line: currentFunc.line, cc: currentCC });

  const complexities = funcs.map(f => f.cc);
  const max = complexities.length ? Math.max(...complexities) : 0;
  const avg = complexities.length
    ? Math.round((complexities.reduce((a, b) => a + b, 0) / complexities.length) * 10) / 10
    : 0;
  const flagged = funcs.filter(f => f.cc > threshold)
    .map(f => ({ name: f.name, line: f.line, score: f.cc }));

  return { functions: funcs.length, classes, complexity: { max, avg, flagged } };
}

module.exports = { analyzeRegex };
