const { analyzeMetrics } = require('../src/metrics');

describe('JavaScript', () => {
  test('counts code, comment, blank lines', () => {
    const content = `// a comment\nconst x = 1;\n\nfunction foo() {\n  return x; }`;
    const result = analyzeMetrics(content, 'JavaScript');
    expect(result.comments).toBe(1);
    expect(result.blank).toBe(1);
    expect(result.code).toBe(3);
    expect(result.total).toBe(5);
  });

  test('handles block comments', () => {
    const content = `/* start\n   middle\n   end */\nconst x = 1;`;
    const result = analyzeMetrics(content, 'JavaScript');
    expect(result.comments).toBe(3);
    expect(result.code).toBe(1);
  });
});

describe('Python', () => {
  test('counts # comments', () => {
    const content = `# comment\nx = 1\n\ndef foo():\n    pass`;
    const result = analyzeMetrics(content, 'Python');
    expect(result.comments).toBe(1);
    expect(result.blank).toBe(1);
    expect(result.code).toBe(3);
  });

  test('handles multi-line Python docstring', () => {
    const content = `def foo():\n    """\n    does stuff\n    """\n    return 1`;
    const result = analyzeMetrics(content, 'Python');
    expect(result.comments).toBe(3);
    expect(result.code).toBe(2);
    expect(result.blank).toBe(0);
  });
});

describe('Unknown language', () => {
  test('treats all non-blank lines as code', () => {
    const content = `line1\n\nline3`;
    const result = analyzeMetrics(content, 'Unknown');
    expect(result.code).toBe(2);
    expect(result.blank).toBe(1);
    expect(result.comments).toBe(0);
  });
});
