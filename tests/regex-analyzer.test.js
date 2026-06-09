const { analyzeRegex } = require('../src/regex-analyzer');

const PY = `
def greet(name):
    if name:
        return "Hello " + name
    return "Hello"

class Greeter:
    def __init__(self):
        pass
`;

test('counts Python functions', () => {
  const r = analyzeRegex(PY, 'Python', 10);
  expect(r.functions).toBeGreaterThanOrEqual(2);
});

test('counts Python classes', () => {
  const r = analyzeRegex(PY, 'Python', 10);
  expect(r.classes).toBe(1);
});

test('calculates complexity for Python', () => {
  const r = analyzeRegex(PY, 'Python', 10);
  expect(r.complexity.max).toBeGreaterThanOrEqual(2);
});

test('flags functions above threshold', () => {
  const r = analyzeRegex(PY, 'Python', 1);
  expect(r.complexity.flagged.length).toBeGreaterThan(0);
});

test('returns zero counts for unknown language', () => {
  const r = analyzeRegex('some text\n', 'Unknown', 10);
  expect(r.functions).toBe(0);
  expect(r.classes).toBe(0);
});
