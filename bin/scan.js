#!/usr/bin/env node
'use strict';

const path = require('path');
const fs = require('fs');
const minimist = require('minimist');

const { walkDirectory } = require('../src/traversal');
const { detectLanguage } = require('../src/language');
const { analyzeMetrics } = require('../src/metrics');
const { analyzeAst } = require('../src/ast-analyzer');
const { analyzeRegex } = require('../src/regex-analyzer');
const { detectDuplication } = require('../src/duplication');
const { scoreFile, aggregateScores } = require('../src/scorer');
const { writeJsonReport } = require('../src/reporters/json');
const { writeHtmlReport } = require('../src/reporters/html');

const JS_TS = new Set(['.js', '.ts', '.jsx', '.tsx']);

async function main() {
  const argv = minimist(process.argv.slice(2), {
    string: ['json', 'html', 'exclude'],
    default: { json: './report.json', html: './report.html', 'complexity-threshold': 10 },
  });

  const rootDir = argv._[0];
  if (!rootDir) {
    process.stderr.write('Usage: scan <directory> [--json <path>] [--html <path>] [--complexity-threshold <n>] [--exclude <dirs>]\n');
    process.exit(2);
  }

  const absRoot = path.resolve(rootDir);
  try { fs.accessSync(absRoot); } catch {
    process.stderr.write(`Error: directory not found: ${absRoot}\n`);
    process.exit(1);
  }

  const rawThreshold = Number(argv['complexity-threshold']);
  const threshold = Number.isFinite(rawThreshold) ? rawThreshold : 10;
  const exclude = argv.exclude
    ? (Array.isArray(argv.exclude) ? argv.exclude.flatMap(e => e.split(',')) : argv.exclude.split(',')).map(s => s.trim())
    : [];
  const jsonOut = path.resolve(argv.json);
  const htmlOut = path.resolve(argv.html);

  // Fail fast if output paths are not writable
  for (const outPath of [jsonOut, htmlOut]) {
    try { fs.accessSync(path.dirname(outPath), fs.constants.W_OK); } catch {
      process.stderr.write(`Error: output directory not writable: ${path.dirname(outPath)}\n`);
      process.exit(1);
    }
  }

  console.log(`Scanning ${absRoot} ...`);
  const filePaths = await walkDirectory(absRoot, { exclude });

  // Analyze each file
  const rawFiles = [];
  for (const fp of filePaths) {
    let content;
    try { content = fs.readFileSync(fp, 'utf8'); } catch (e) {
      process.stderr.write(`Warning: cannot read ${fp}: ${e.message}\n`);
      continue;
    }

    const ext = path.extname(fp).toLowerCase();
    const language = detectLanguage(fp);
    const lines = analyzeMetrics(content, language);

    let analysis;
    if (JS_TS.has(ext)) {
      try { analysis = analyzeAst(content, fp, threshold); } catch { analysis = null; }
      if (!analysis) {
        process.stderr.write(`Warning: AST parse failed for ${fp} — function/complexity metrics unavailable for this file\n`);
        analysis = { functions: 0, classes: 0, complexity: { max: 0, avg: 0, flagged: [] } };
      }
    } else {
      analysis = analyzeRegex(content, language, threshold);
    }

    rawFiles.push({ path: path.relative(absRoot, fp), language, lines, ...analysis, content });
  }

  // Duplication
  const dupResult = detectDuplication(rawFiles.map(f => ({ path: f.path, content: f.content, language: f.language })));

  // Assemble file results
  const files = rawFiles.map(f => {
    const duplication = dupResult.byFile.get(f.path) || { duplicateLines: 0, percentage: 0 };
    const fileResult = { path: f.path, language: f.language, lines: f.lines, functions: f.functions, classes: f.classes, complexity: f.complexity, duplication };
    return { ...fileResult, score: scoreFile(fileResult, threshold) };
  });

  // Compute aggregates
  const totalLOC = files.reduce((s, f) => s + f.lines.code, 0);
  const totalComments = files.reduce((s, f) => s + f.lines.comments, 0);
  const totalBlanks = files.reduce((s, f) => s + f.lines.blank, 0);
  const totalFunctions = files.reduce((s, f) => s + f.functions, 0);
  const totalClasses = files.reduce((s, f) => s + f.classes, 0);
  const totalDupLines = files.reduce((s, f) => s + f.duplication.duplicateLines, 0);
  const totalNormLines = files.reduce((s, f) => s + f.lines.code, 0);
  const projectDupPct = totalNormLines > 0
    ? Math.round((totalDupLines / totalNormLines) * 1000) / 10
    : 0;

  // byExtension
  const byExtension = {};
  for (const f of files) {
    const ext = path.extname(f.path).toLowerCase() || '(none)';
    if (!byExtension[ext]) byExtension[ext] = { files: 0, linesOfCode: 0, scores: [] };
    byExtension[ext].files++;
    byExtension[ext].linesOfCode += f.lines.code;
    byExtension[ext].scores.push(f.score);
  }
  for (const [ext, d] of Object.entries(byExtension)) {
    byExtension[ext] = { files: d.files, linesOfCode: d.linesOfCode, avgScore: aggregateScores(d.scores.map(s => ({ score: s }))) };
  }

  // byDirectory
  const byDirectory = {};
  for (const f of files) {
    const dir = path.dirname(f.path) + '/';
    if (!byDirectory[dir]) byDirectory[dir] = { files: 0, scores: [] };
    byDirectory[dir].files++;
    byDirectory[dir].scores.push(f.score);
  }
  for (const [dir, d] of Object.entries(byDirectory)) {
    const avg = aggregateScores(d.scores.map(s => ({ score: s })));
    byDirectory[dir] = { files: d.files, avgScore: avg, score: avg };
  }

  const summary = {
    scannedAt: new Date().toISOString(),
    rootDir: absRoot,
    duplicatePairs: dupResult.pairs.slice(0, 50),
    totals: {
      files: files.length,
      linesOfCode: totalLOC,
      comments: totalComments,
      blanks: totalBlanks,
      functions: totalFunctions,
      classes: totalClasses,
      duplicationPercentage: projectDupPct,
      score: aggregateScores(files),
    },
    byExtension,
    byDirectory,
    files,
  };

  await writeJsonReport(summary, jsonOut);
  await writeHtmlReport(summary, htmlOut);

  console.log(`\nScan complete.`);
  console.log(`  Files scanned : ${files.length}`);
  console.log(`  Lines of code : ${totalLOC.toLocaleString()}`);
  console.log(`  Project score : ${summary.totals.score}`);
  console.log(`  JSON report   : ${jsonOut}`);
  console.log(`  HTML report   : ${htmlOut}`);
}

main().catch(err => {
  process.stderr.write(`Fatal: ${err.message}\n`);
  process.exit(1);
});
