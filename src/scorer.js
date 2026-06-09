function scoreFile(fileResult, threshold = 10) {
  const { lines, complexity, duplication } = fileResult;
  let deductions = 0;

  // Cyclomatic complexity — 35 pts
  if (complexity.max > threshold) {
    const ratio = Math.min(1, (complexity.max - threshold) / (2 * threshold));
    deductions += 35 * ratio;
  }

  // Duplication — 25 pts (1pt per 2%)
  deductions += Math.min(25, duplication.percentage / 2);

  // Comment ratio — 20 pts
  const sig = lines.code + lines.comments;
  if (sig > 0) {
    const cr = lines.comments / sig;
    if (cr < 0.10) deductions += 20 * (0.10 - cr) / 0.10;
    else if (cr > 0.40) deductions += 20 * Math.min(1, (cr - 0.40) / 0.60);
  }

  // Blank ratio — 10 pts
  if (lines.total > 0) {
    const br = lines.blank / lines.total;
    if (br < 0.05) deductions += 10 * (0.05 - br) / 0.05;
    else if (br > 0.30) deductions += 10 * Math.min(1, (br - 0.30) / 0.70);
  }

  // File size — 10 pts
  if (lines.code > 600) {
    deductions += 10;
  } else if (lines.code > 300) {
    deductions += 10 * (lines.code - 300) / 300;
  }

  return Math.max(0, Math.round(100 - deductions));
}

function grade(score) {
  if (score >= 90) return 'A';
  if (score >= 75) return 'B';
  if (score >= 60) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

function aggregateScores(fileResults) {
  if (!fileResults.length) return 0;
  const sum = fileResults.reduce((acc, f) => acc + f.score, 0);
  return Math.round(sum / fileResults.length);
}

module.exports = { scoreFile, grade, aggregateScores };
