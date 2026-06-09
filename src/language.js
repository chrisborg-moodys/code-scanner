const path = require('path');

const EXT_MAP = {
  '.js': 'JavaScript', '.jsx': 'JavaScript',
  '.ts': 'TypeScript', '.tsx': 'TypeScript',
  '.py': 'Python',
  '.go': 'Go',
  '.rb': 'Ruby',
  '.java': 'Java',
  '.cs': 'C#',
  '.cpp': 'C++', '.cc': 'C++', '.cxx': 'C++',
  '.c': 'C',
  '.rs': 'Rust',
  '.php': 'PHP',
  '.swift': 'Swift',
  '.kt': 'Kotlin',
  '.css': 'CSS',
  '.scss': 'SCSS',
  '.html': 'HTML', '.htm': 'HTML',
  '.json': 'JSON',
  '.md': 'Markdown',
  '.sh': 'Shell',
  '.yaml': 'YAML', '.yml': 'YAML',
};

const SUPPORTED_EXTENSIONS = new Set(Object.keys(EXT_MAP));

function detectLanguage(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return EXT_MAP[ext] || 'Unknown';
}

module.exports = { detectLanguage, SUPPORTED_EXTENSIONS };
