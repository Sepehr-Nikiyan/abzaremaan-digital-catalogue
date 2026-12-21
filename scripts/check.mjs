import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const errors = [];
const fail = message => errors.push(message);
const rel = path => relative(root, path).split('\\').join('/');

function walk(directory, files = []) {
  for (const name of readdirSync(directory)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const path = join(directory, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else files.push(path);
  }
  return files;
}

const jsFiles = walk(join(root, 'assets', 'js')).filter(path => extname(path) === '.js');
const cssFiles = walk(join(root, 'assets', 'css')).filter(path => extname(path) === '.css');

for (const file of ['manifest.json', 'catalog.json']) {
  if (!existsSync(join(root, file))) continue;
  try {
    JSON.parse(readFileSync(join(root, file), 'utf8'));
  } catch (error) {
    fail(`${file}: invalid JSON (${error.message})`);
  }
}

const temporaryDirectory = mkdtempSync(join(tmpdir(), 'catalog-check-'));
try {
  let index = 0;
  for (const file of jsFiles) {
    const source = readFileSync(file, 'utf8');
    const temporaryFile = join(temporaryDirectory, `module-${index++}.mjs`);
    writeFileSync(temporaryFile, source);
    if (/\bstyle\s*=\s*["']/.test(source)) {
      fail(`${rel(file)}: inline style attribute found`);
    }
    try {
      execFileSync(process.execPath, ['--check', temporaryFile], { stdio: 'pipe' });
    } catch (error) {
      fail(`${rel(file)}: syntax error\n${String(error.stderr).split('\n').slice(0, 4).join('\n')}`);
    }

    const imports = /(?:from|import)\s*['"](\.{1,2}\/[^'"]+)['"]/g;
    let match;
    while ((match = imports.exec(source))) {
      if (!existsSync(resolve(dirname(file), match[1]))) {
        fail(`${rel(file)}: import not found -> ${match[1]}`);
      }
    }
    if (/\beval\s*\(|new\s+Function\s*\(|document\.write\s*\(/.test(source)) {
      fail(`${rel(file)}: forbidden eval / new Function / document.write`);
    }
  }
} finally {
  rmSync(temporaryDirectory, { recursive: true, force: true });
}

try {
  execFileSync(process.execPath, ['--check', join(root, 'sw.js')], { stdio: 'pipe' });
} catch (error) {
  fail(`sw.js: syntax error\n${String(error.stderr).split('\n').slice(0, 4).join('\n')}`);
}

const serviceWorker = readFileSync(join(root, 'sw.js'), 'utf8');
const assetsMatch = serviceWorker.match(/ASSETS\s*=\s*\[([\s\S]*?)\]/);
if (!assetsMatch) {
  fail('sw.js: ASSETS array not found');
} else {
  const cachedFiles = [...assetsMatch[1].matchAll(/['"`]([^'"`]*)['"`]/g)]
    .map(match => match[1].split('?')[0].replace(/^\.?\//, ''));
  const cachedSet = new Set(cachedFiles);
  for (const file of cachedFiles) {
    if (file && !file.endsWith('/') && !existsSync(join(root, file))) {
      fail(`sw.js ASSETS: file missing -> ${file}`);
    }
  }
  for (const file of [...jsFiles, ...cssFiles]) {
    if (!cachedSet.has(rel(file))) fail(`sw.js ASSETS: not cached -> ${rel(file)}`);
  }
}

const html = readFileSync(join(root, 'index.html'), 'utf8');
if (/\bstyle\s*=\s*["']/.test(html)) fail('index.html: inline style attribute found');
for (const match of html.matchAll(/(?:src|href)\s*=\s*"([^"#]+)"/g)) {
  const url = match[1];
  if (/^(https?:|mailto:|tel:|data:)/.test(url)) {
    if (/^http:/.test(url)) fail(`index.html: insecure http link -> ${url}`);
    continue;
  }
  if (!existsSync(join(root, url.split('?')[0]))) fail(`index.html: file missing -> ${url}`);
}

const csp = html.match(/Content-Security-Policy"\s+content="([^"]+)"/);
if (!csp) {
  fail('index.html: CSP meta missing');
} else {
  const scriptPolicy = (csp[1].match(/script-src([^;]*)/) || [, ''])[1];
  if (/unsafe-inline|unsafe-eval/.test(scriptPolicy)) {
    fail('CSP: script-src must not allow unsafe-*');
  }
  const stylePolicy = (csp[1].match(/style-src([^;]*)/) || [, ''])[1];
  if (/unsafe-inline|unsafe-eval/.test(stylePolicy)) {
    fail('CSP: style-src must not allow unsafe-*');
  }
}

if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

console.log(`OK: ${jsFiles.length} JS, ${cssFiles.length} CSS checked.`);
