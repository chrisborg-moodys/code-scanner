const { detectLanguage, SUPPORTED_EXTENSIONS } = require('../src/language');

test('detects JavaScript', () => expect(detectLanguage('foo.js')).toBe('JavaScript'));
test('detects TypeScript', () => expect(detectLanguage('app.ts')).toBe('TypeScript'));
test('detects JSX', () => expect(detectLanguage('comp.jsx')).toBe('JavaScript'));
test('detects TSX', () => expect(detectLanguage('comp.tsx')).toBe('TypeScript'));
test('detects Python', () => expect(detectLanguage('script.py')).toBe('Python'));
test('detects Go', () => expect(detectLanguage('main.go')).toBe('Go'));
test('detects Ruby', () => expect(detectLanguage('app.rb')).toBe('Ruby'));
test('detects CSS', () => expect(detectLanguage('styles.css')).toBe('CSS'));
test('detects SCSS', () => expect(detectLanguage('styles.scss')).toBe('SCSS'));
test('detects HTML', () => expect(detectLanguage('index.html')).toBe('HTML'));
test('returns Unknown for unrecognized extension', () => expect(detectLanguage('file.xyz')).toBe('Unknown'));
test('SUPPORTED_EXTENSIONS is a Set', () => expect(SUPPORTED_EXTENSIONS).toBeInstanceOf(Set));
