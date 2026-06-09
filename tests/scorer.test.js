const { scoreFile, grade, aggregateScores } = require('../src/scorer');

const PERFECT = {
  lines: { code: 50, comments: 10, blank: 8, total: 68 },
  complexity: { max: 3, avg: 2, flagged: [] },
  duplication: { duplicateLines: 0, percentage: 0 },
};

const TERRIBLE = {
  lines: { code: 800, comments: 2, blank: 0, total: 802 },
  complexity: { max: 45, avg: 20, flagged: [{ name: 'god', line: 1, score: 45 }] },
  duplication: { duplicateLines: 400, percentage: 60 },
};

test('perfect file scores near 100', () => {
  expect(scoreFile(PERFECT, 10)).toBeGreaterThanOrEqual(90);
});

test('terrible file scores below 40', () => {
  expect(scoreFile(TERRIBLE, 10)).toBeLessThan(40);
});

test('score is between 0 and 100', () => {
  expect(scoreFile(PERFECT, 10)).toBeGreaterThanOrEqual(0);
  expect(scoreFile(PERFECT, 10)).toBeLessThanOrEqual(100);
  expect(scoreFile(TERRIBLE, 10)).toBeGreaterThanOrEqual(0);
});

test('grade A for 90+', () => expect(grade(95)).toBe('A'));
test('grade B for 75-89', () => expect(grade(80)).toBe('B'));
test('grade C for 60-74', () => expect(grade(65)).toBe('C'));
test('grade D for 40-59', () => expect(grade(50)).toBe('D'));
test('grade F for below 40', () => expect(grade(30)).toBe('F'));

test('aggregateScores averages scores', () => {
  const files = [{ score: 80 }, { score: 60 }];
  expect(aggregateScores(files)).toBe(70);
});

test('aggregateScores returns 0 for empty array', () => {
  expect(aggregateScores([])).toBe(0);
});
