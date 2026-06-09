const { analyzeAst } = require('../src/ast-analyzer');

const SIMPLE = `
function add(a, b) { return a + b; }
class Foo { bar() { return 1; } }
`;

const COMPLEX = `
function decide(x) {
  if (x > 0 && x < 10) {
    for (let i = 0; i < x; i++) {
      if (i % 2 === 0) console.log(i);
    }
  } else if (x === 0) {
    return null;
  }
  return x;
}
`;

test('counts functions', () => {
  const r = analyzeAst(SIMPLE, 'simple.js', 10);
  expect(r.functions).toBe(2); // add + bar
});

test('counts classes', () => {
  const r = analyzeAst(SIMPLE, 'simple.js', 10);
  expect(r.classes).toBe(1);
});

test('simple function has complexity 1', () => {
  const r = analyzeAst(`function f() { return 1; }`, 'f.js', 10);
  expect(r.complexity.max).toBe(1);
});

test('calculates cyclomatic complexity', () => {
  const r = analyzeAst(COMPLEX, 'complex.js', 10);
  // 1 base + if + && + for + if (inner) + else if = 6
  expect(r.complexity.max).toBeGreaterThanOrEqual(5);
});

test('flags functions above threshold', () => {
  const r = analyzeAst(COMPLEX, 'complex.js', 3);
  expect(r.complexity.flagged.length).toBeGreaterThan(0);
  expect(r.complexity.flagged[0]).toMatchObject({ name: 'decide', score: expect.any(Number) });
});

test('returns null on parse error', () => {
  const r = analyzeAst('const x = {{{{', 'bad.js', 10);
  expect(r).toBeNull();
});
