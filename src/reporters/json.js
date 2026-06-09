const fs = require('fs');

async function writeJsonReport(summary, outputPath) {
  await fs.promises.writeFile(outputPath, JSON.stringify(summary, null, 2), 'utf8');
}

module.exports = { writeJsonReport };
