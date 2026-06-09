const { parse } = require('@typescript-eslint/typescript-estree');

const FUNC_TYPES = new Set([
  'FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression',
]);
const CLASS_TYPES = new Set(['ClassDeclaration', 'ClassExpression']);
const COMPLEXITY_NODES = new Set([
  'IfStatement', 'ConditionalExpression',
  'ForStatement', 'ForInStatement', 'ForOfStatement',
  'WhileStatement', 'DoWhileStatement', 'CatchClause',
]);

function getFuncName(node) {
  if (node.type === 'FunctionDeclaration' && node.id) return node.id.name;
  return '<anonymous>';
}

function calcComplexity(funcNode) {
  let cc = 1;

  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (COMPLEXITY_NODES.has(node.type)) cc++;
    if (node.type === 'SwitchCase' && node.test !== null) cc++;
    if (node.type === 'LogicalExpression' &&
        (node.operator === '&&' || node.operator === '||' || node.operator === '??')) cc++;

    for (const key of Object.keys(node)) {
      if (key === 'parent' || key === 'tokens' || key === 'comments') continue;
      const child = node[key];
      if (Array.isArray(child)) {
        child.forEach(c => { if (c && c.type && !FUNC_TYPES.has(c.type)) walk(c); });
      } else if (child && child.type && !FUNC_TYPES.has(child.type)) {
        walk(child);
      }
    }
  }

  const body = funcNode.body ?? funcNode.expression;
  if (body) walk(body);
  return cc;
}

function collectNodes(ast) {
  const funcs = [];
  let classes = 0;

  function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (FUNC_TYPES.has(node.type)) {
      funcs.push({ name: getFuncName(node), line: node.loc.start.line, cc: calcComplexity(node) });
    }
    if (CLASS_TYPES.has(node.type)) classes++;
    // Visit class methods via MethodDefinition
    if (node.type === 'MethodDefinition' && node.value) {
      funcs.push({ name: node.key?.name || '<method>', line: node.loc.start.line, cc: calcComplexity(node.value) });
    }
    for (const key of Object.keys(node)) {
      if (key === 'parent' || key === 'tokens' || key === 'comments') continue;
      const child = node[key];
      if (Array.isArray(child)) child.forEach(c => c && c.type && visit(c));
      else if (child && child.type) visit(child);
    }
  }

  visit(ast);
  return { funcs, classes };
}

function analyzeAst(content, filePath, threshold = 10) {
  let ast;
  try {
    ast = parse(content, {
      jsx: filePath.endsWith('.jsx') || filePath.endsWith('.tsx'),
      loc: true,
      filePath,
    });
  } catch {
    return null;
  }

  const { funcs, classes } = collectNodes(ast);

  // Deduplicate: MethodDefinition and its FunctionExpression both get visited; keep MethodDefinition entry
  const methodLines = new Set(funcs.filter(f => f.name !== '<anonymous>').map(f => f.line));
  const deduped = funcs.filter(f => {
    if (f.name !== '<anonymous>') return true;
    return !methodLines.has(f.line);
  });

  const complexities = deduped.map(f => f.cc);
  const max = complexities.length ? Math.max(...complexities) : 0;
  const avg = complexities.length
    ? Math.round((complexities.reduce((a, b) => a + b, 0) / complexities.length) * 10) / 10
    : 0;
  const flagged = deduped
    .filter(f => f.cc > threshold)
    .map(f => ({ name: f.name, line: f.line, score: f.cc }));

  return { functions: deduped.length, classes, complexity: { max, avg, flagged } };
}

module.exports = { analyzeAst };
