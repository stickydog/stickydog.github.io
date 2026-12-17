import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const CHECK_BUILDS = process.argv.includes('--check-builds');

const errors = [];
const warnings = [];

function addError(file, msg) {
  errors.push(`${file}: ${msg}`);
}

function addWarning(file, msg) {
  warnings.push(`${file}: ${msg}`);
}

function toRel(absPath) {
  return path.relative(ROOT, absPath).replace(/\\/g, '/');
}

function walkFiles(dir, result = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '_inbox') {
      continue;
    }
    if (entry.isDirectory() && path.relative(ROOT, path.join(dir, entry.name)).replace(/\\/g, '/') === '.agents/runtime') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, result);
    } else if (entry.isFile()) {
      result.push(full);
    }
  }
  return result;
}

function stripTagsForTextCheck(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<pre\b[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code\b[\s\S]*?<\/code>/gi, ' ')
    .replace(/<annotation\b[\s\S]*?<\/annotation>/gi, ' ')
    .replace(/<math\b[\s\S]*?<\/math>/gi, ' ');
}

function stripScriptAndStyle(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ');
}

function stripMarkdownCode(md) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]+`/g, ' ');
}

const BANNED_TERMS = [
  '攻角', '马赫数', 'Mach数', '雷诺数', 'Reynolds数', '无粘', '理想流体',
  '举力', '举力线', '诱生阻力', '翼剖面', '循环量', '附面层', '压强系数',
  '面板法', '涡面板', '亚音速', '跨音速', '超音速', '冲击波',
  '一次矩', '荷载', '结点法', '剪应力', '剪应变', '切力',
  '有限单元', '本征频率', '自然频率', '劲度矩阵', '层压板', '单层板'
];

// 1. Repo-level checks
if (!fs.existsSync(path.join(ROOT, '.nojekyll'))) {
  addError('.nojekyll', 'Missing .nojekyll file in repository root');
}

const robotsPath = path.join(ROOT, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  addError('robots.txt', 'Missing robots.txt');
} else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!/Disallow:\s*\//i.test(robots)) {
    addError('robots.txt', 'robots.txt must contain "Disallow: /"');
  }
}

const allFiles = walkFiles(ROOT);

// File size checks
for (const abs of allFiles) {
  const rel = toRel(abs);
  const size = fs.statSync(abs).size;
  const mb = size / (1024 * 1024);
  if (size > 100 * 1024 * 1024) {
    addError(rel, `File size ${mb.toFixed(2)} MB exceeds GitHub 100 MB hard limit`);
  } else if (size > 50 * 1024 * 1024) {
    addWarning(rel, `File size ${mb.toFixed(2)} MB exceeds 50 MB (consider moving to Google Drive)`);
  }
}

// Categorize HTML files
const htmlFiles = allFiles.filter(f => f.endsWith('.html'));
const managedHtmlFiles = htmlFiles.filter(f => {
  const rel = toRel(f);
  if (rel.includes('/_build/') || rel.startsWith('_templates/')) return false;
  if (/^aerodynamics\/notebooks\/.*\.html$/.test(rel)) return false;
  return true;
});
const notebookHtmlFiles = htmlFiles.filter(f => /^aerodynamics\/notebooks\/.*\.html$/.test(toRel(f)));
const buildSrcHtmlFiles = htmlFiles.filter(f => /\/_build\/(?:exercises|notes|tutorials)\/src\/.*\.html$/.test(toRel(f)));

// Cache IDs per HTML file for anchor validation
const idsCache = new Map();
const driveManifestPath = path.join(ROOT, '.agents/memory/drive-manifest.json');
let driveFileIds = null;
if (fs.existsSync(driveManifestPath)) {
  try {
    const manifest = JSON.parse(fs.readFileSync(driveManifestPath, 'utf8'));
    driveFileIds = new Set(Object.values(manifest.files || {}).map(f => f.id).filter(Boolean));
  } catch (err) {
    addError('.agents/memory/drive-manifest.json', `Invalid JSON: ${err.message}`);
  }
}
function getIdsForHtml(absPath) {
  if (idsCache.has(absPath)) return idsCache.get(absPath);
  const content = fs.readFileSync(absPath, 'utf8');
  const ids = new Set();
  const idRe = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi;
  let m;
  while ((m = idRe.exec(content))) {
    ids.add(m[1] ?? m[2] ?? m[3]);
  }
  idsCache.set(absPath, ids);
  return ids;
}

// 2. Managed HTML checks
for (const abs of managedHtmlFiles) {
  const rel = toRel(abs);
  const raw = fs.readFileSync(abs, 'utf8');

  // <head> checks
  const headMatch = raw.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
  if (!headMatch) {
    addError(rel, 'Missing <head> section');
  } else {
    const head = headMatch[1];
    if (!/<html\b[^>]*\blang\s*=\s*"zh-CN"/i.test(raw)) {
      addError(rel, 'Missing <html lang="zh-CN">');
    }
    if (!/<meta\b[^>]*name\s*=\s*"robots"[^>]*content\s*=\s*"noindex,\s*nofollow"/i.test(head)) {
      addError(rel, 'Missing <meta name="robots" content="noindex, nofollow">');
    }
    if (!/<meta\b[^>]*name\s*=\s*"viewport"/i.test(head)) {
      addError(rel, 'Missing viewport meta tag');
    }
    if (!/<link\b[^>]*rel\s*=\s*"icon"/i.test(head)) {
      addError(rel, 'Missing favicon <link rel="icon">');
    }
    if (!/<title>[^<]+<\/title>/i.test(head)) {
      addError(rel, 'Missing or empty <title>');
    }
  }

  // Formula & template checks on notes and exercises
  const isNotesOrExercises = /\/(course-notes|exercises|tutorials)\.html$/.test(rel);
  const cleanedForText = stripTagsForTextCheck(raw);
  const visibleText = cleanedForText.replace(/<[^>]+>/g, ' ');

  if (isNotesOrExercises) {
    if (raw.includes('katex-error')) {
      addError(rel, 'Found katex-error in rendered HTML');
    }
    if (/\{\{|\}\}/.test(visibleText)) {
      addError(rel, 'Found unrendered template placeholders {{ or }}');
    }
    if (/\\\(|\\\[/.test(visibleText)) {
      addError(rel, 'Found unrendered TeX delimiters \\( or \\[');
    }
    // Check obvious unrendered $...$ math (two $ on same line not starting with digits/currency)
    const dollarMatch = visibleText.match(/\$[^$\n]{1,120}\$/);
    if (dollarMatch) {
      addError(rel, `Found potential unrendered $...$ math: ${dollarMatch[0].slice(0, 60)}`);
    }
  }

  // Typography & banned terms
  if (/[（）]/.test(visibleText)) {
    const idx = visibleText.search(/[（）]/);
    addError(rel, `Found full-width parentheses around: ${visibleText.slice(Math.max(0, idx - 15), idx + 15).trim()}`);
  }
  if (/[“”]/.test(visibleText)) {
    const idx = visibleText.search(/[“”]/);
    addError(rel, `Found curly quotes around: ${visibleText.slice(Math.max(0, idx - 15), idx + 15).trim()}`);
  }
  for (const term of BANNED_TERMS) {
    if (visibleText.includes(term)) {
      addError(rel, `Found banned term "${term}" (see AGENTS.md Section 2)`);
    }
  }

  // Internal link & anchor checks
  const htmlWithoutScripts = stripScriptAndStyle(raw);
  const attrRe = /\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let am;
  while ((am = attrRe.exec(htmlWithoutScripts))) {
    const val = (am[1] ?? am[2] ?? '').trim();
    if (/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i.test(val)) {
      const dm = val.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i);
      if (driveFileIds && !driveFileIds.has(dm[1])) {
        addError(rel, `Google Drive file ID "${dm[1]}" not found in .agents/memory/drive-manifest.json`);
      }
      continue;
    }
    if (!val || val === '#' || /^(?:https?:|mailto:|tel:|data:|javascript:|blob:)/i.test(val)) {
      continue;
    }
    const [rawPathPart, rawHashPart] = val.split('#', 2);
    const pathPart = decodeURIComponent(rawPathPart);
    const hashPart = rawHashPart !== undefined ? decodeURIComponent(rawHashPart) : undefined;

    let targetAbs;
    if (!pathPart) {
      targetAbs = abs;
    } else if (pathPart.startsWith('/')) {
      targetAbs = path.join(ROOT, pathPart.slice(1));
    } else {
      targetAbs = path.resolve(path.dirname(abs), pathPart);
    }

    if (!fs.existsSync(targetAbs)) {
      addError(rel, `Broken link/asset "${val}" -> ${toRel(targetAbs)} not found`);
      continue;
    }
    if (hashPart && fs.statSync(targetAbs).isFile() && targetAbs.endsWith('.html')) {
      const ids = getIdsForHtml(targetAbs);
      if (!ids.has(hashPart)) {
        addError(rel, `Broken anchor "${val}" -> #${hashPart} not found in ${toRel(targetAbs)}`);
      }
    }
  }
}

// 3. Build source HTML checks (_build/exercises/src/*.html)
for (const abs of buildSrcHtmlFiles) {
  const rel = toRel(abs);
  const raw = fs.readFileSync(abs, 'utf8');
  const withoutMath = stripTagsForTextCheck(raw)
    .replace(/\\\[[\s\S]+?\\\]/g, ' ')
    .replace(/\\\([\s\S]+?\\\)/g, ' ');
  const visible = withoutMath.replace(/<[^>]+>/g, ' ');
  if (/\{\{|\}\}/.test(visible)) {
    addError(rel, 'Found template placeholder {{ or }} in source HTML');
  }
  const dollarMatch = visible.match(/\$[^$\n]{1,120}\$/);
  if (dollarMatch) {
    addError(rel, `Found $...$ delimiter in exercises src (must use \\( \\) or \\[ \\]): ${dollarMatch[0].slice(0, 60)}`);
  }
  if (/[（）]/.test(visible)) {
    addError(rel, 'Found full-width parentheses in source HTML');
  }
  if (/[“”]/.test(visible)) {
    addError(rel, 'Found curly quotes in source HTML');
  }
  for (const term of BANNED_TERMS) {
    if (visible.includes(term)) {
      addError(rel, `Found banned term "${term}" in source HTML`);
    }
  }
}

// 4. Notebook HTML local asset checks (warnings for known legacy issues)
for (const abs of notebookHtmlFiles) {
  const rel = toRel(abs);
  const raw = fs.readFileSync(abs, 'utf8');
  const htmlWithoutScripts = stripScriptAndStyle(raw);
  const attrRe = /\b(?:href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let am;
  while ((am = attrRe.exec(htmlWithoutScripts))) {
    const val = (am[1] ?? am[2] ?? '').trim();
    if (!val || val === '#' || /^(?:https?:|mailto:|tel:|data:|javascript:|blob:|command:)/i.test(val)) {
      continue;
    }
    const [rawPathPart] = val.split('#', 2);
    const pathPart = decodeURIComponent(rawPathPart);
    if (!pathPart) continue;
    const targetAbs = pathPart.startsWith('/')
      ? path.join(ROOT, pathPart.slice(1))
      : path.resolve(path.dirname(abs), pathPart);
    if (!fs.existsSync(targetAbs)) {
      addWarning(rel, `Missing local notebook asset "${val}"`);
    }
  }
  // Also check explicit require/src strings for jupyter-matplotlib.js in notebook scripts
  if (/\.\/jupyter-matplotlib\.js/.test(raw) && !fs.existsSync(path.join(path.dirname(abs), 'jupyter-matplotlib.js'))) {
    addWarning(rel, 'References ./jupyter-matplotlib.js which is missing from aerodynamics/notebooks/');
  }
}

// 5. Markdown docs checks (AGENTS.md, README.md, .agents/memory/*.md, .agents/skills/*/SKILL.md)
const mdFiles = allFiles.filter(f => {
  const rel = toRel(f);
  return rel === 'AGENTS.md' || rel === 'README.md' || /^\.agents\/(memory|skills)\/.*\.md$/.test(rel) || /^docs\/.*\.md$/.test(rel);
});
for (const abs of mdFiles) {
  const rel = toRel(abs);
  const raw = fs.readFileSync(abs, 'utf8');
  const text = stripMarkdownCode(raw);
  if (/[（）]/.test(text)) {
    const idx = text.search(/[（）]/);
    addError(rel, `Found full-width parentheses around: ${text.slice(Math.max(0, idx - 15), idx + 15).trim()}`);
  }
  if (/[“”]/.test(text)) {
    const idx = text.search(/[“”]/);
    addError(rel, `Found curly quotes around: ${text.slice(Math.max(0, idx - 15), idx + 15).trim()}`);
  }
  if (rel !== 'AGENTS.md') {
    for (const term of BANNED_TERMS) {
      if (text.includes(term)) {
        addError(rel, `Found banned term "${term}"`);
      }
    }
  }
}

// 6. Optional --check-builds check
if (CHECK_BUILDS) {
  const buildTargets = allFiles
    .filter(f => /\/_build\/(exercises|tutorials)\/build\.js$/.test(toRel(f)))
    .map(f => ({
      bdir: path.dirname(f),
      outName: toRel(f).includes('/_build/tutorials/') ? 'tutorials.html' : 'exercises.html'
    }));

  for (const { bdir, outName } of buildTargets) {
    const relDir = toRel(bdir);
    const outPath = path.resolve(bdir, `../../${outName}`);
    const tmpFile = path.join(os.tmpdir(), `verify-${outName.replace('.html', '')}-${Date.now()}-${Math.random().toString(36).slice(2)}.html`);
    try {
      execFileSync(process.execPath, ['build.js', tmpFile], { cwd: bdir, stdio: 'pipe' });
      const builtNorm = fs.readFileSync(tmpFile, 'utf8').replace(/\r\n/g, '\n');
      const committedNorm = fs.readFileSync(outPath, 'utf8').replace(/\r\n/g, '\n');
      if (builtNorm !== committedNorm) {
        addError(toRel(outPath), `Build output from ${relDir} differs from committed ${outName}`);
      } else {
        console.log(`BUILD OK: ${toRel(outPath)} matches ${relDir}`);
      }
    } catch (err) {
      addError(relDir, `Build failed: ${err.stderr?.toString() || err.message}`);
    } finally {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    }
  }

  const notesBuildDirs = allFiles
    .filter(f => /\/_build\/notes\/course\.json$/.test(toRel(f)))
    .map(f => path.dirname(f));

  for (const ndir of notesBuildDirs) {
    const relDir = toRel(ndir);
    const outPath = path.resolve(ndir, '../../course-notes.html');
    const tmpFile = path.join(os.tmpdir(), `verify-notes-${Date.now()}-${Math.random().toString(36).slice(2)}.html`);
    try {
      execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-notes.mjs'), ndir, tmpFile], { cwd: ROOT, stdio: 'pipe' });
      const builtNorm = fs.readFileSync(tmpFile, 'utf8').replace(/\r\n/g, '\n');
      const committedNorm = fs.readFileSync(outPath, 'utf8').replace(/\r\n/g, '\n');
      if (builtNorm !== committedNorm) {
        addError(toRel(outPath), `Build output from ${relDir} differs from committed course-notes.html`);
      } else {
        console.log(`BUILD OK: ${toRel(outPath)} matches ${relDir}`);
      }
    } catch (err) {
      addError(relDir, `Notes build failed: ${err.stderr?.toString() || err.message}`);
    } finally {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    }
  }
}

console.log(`\nChecked ${managedHtmlFiles.length} managed HTML files, ${buildSrcHtmlFiles.length} build src files, ${notebookHtmlFiles.length} notebook HTML files, ${mdFiles.length} Markdown docs.`);
if (warnings.length) {
  console.log(`\nWARNINGS (${warnings.length}):`);
  for (const w of warnings) console.log(`  [WARN] ${w}`);
}
if (errors.length) {
  console.error(`\nERRORS (${errors.length}):`);
  for (const e of errors) console.error(`  [ERR]  ${e}`);
  process.exit(1);
}
console.log('\nALL CHECKS PASSED (0 errors).');
