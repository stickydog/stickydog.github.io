import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const TEMPLATE_DIR = path.join(REPO_ROOT, '_templates/course-notes');
const require = createRequire(import.meta.url);
const katex = require(path.join(TEMPLATE_DIR, 'node_modules/katex'));

function resolveBuildDir(arg) {
  if (!arg) {
    console.error('Usage: node scripts/build-notes.mjs <courseSlugOrBuildDir> [outputPath]');
    process.exit(1);
  }
  const directCandidate = path.resolve(arg);
  if (fs.existsSync(path.join(directCandidate, 'course.json'))) {
    return directCandidate;
  }
  const slugCandidate = path.join(REPO_ROOT, arg, '_build/notes');
  if (fs.existsSync(path.join(slugCandidate, 'course.json'))) {
    return slugCandidate;
  }
  console.error(`Cannot find course.json in "${directCandidate}" or "${slugCandidate}"`);
  process.exit(1);
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function inlineLocalImages(html, buildDir) {
  const mimeMap = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml'
  };
  return html.replace(/\bsrc=(["'])(images\/[^"']+)\1/gi, (full, q, relImg) => {
    const imgPath = path.resolve(buildDir, relImg);
    if (!fs.existsSync(imgPath)) {
      throw new Error(`Missing image referenced in course-notes src: ${relImg} (expected at ${imgPath})`);
    }
    const ext = path.extname(imgPath).toLowerCase();
    const mime = mimeMap[ext] || 'application/octet-stream';
    const b64 = fs.readFileSync(imgPath).toString('base64');
    return `src="data:${mime};base64,${b64}"`;
  });
}

function renderAllKatex(html) {
  const pres = [];
  let out = html.replace(/<pre\b[\s\S]*?<\/pre>/gi, m => {
    pres.push(m);
    return `@@PRE_${pres.length - 1}@@`;
  });
  let count = 0;
  const errs = [];
  function renderTex(tex, displayMode) {
    count++;
    try {
      return katex.renderToString(tex, {
        displayMode,
        throwOnError: true,
        strict: 'ignore',
        output: 'htmlAndMathml'
      });
    } catch (err) {
      errs.push(`${err.message} :: ${tex.slice(0, 100)}`);
      return `<span class="katex-error">${escapeHtml(tex)}</span>`;
    }
  }
  out = out.replace(/\\\[([\s\S]+?)\\\]/g, (m, tex) => renderTex(tex.trim(), true));
  out = out.replace(/\\\(([\s\S]+?)\\\)/g, (m, tex) => renderTex(tex.trim(), false));
  out = out.replace(/@@PRE_(\d+)@@/g, (m, i) => pres[Number(i)]);
  if (errs.length) {
    throw new Error(`KaTeX render errors (${errs.length}):\n${errs.join('\n')}`);
  }
  return { html: out, count };
}

function parseChapters(renderedHtml) {
  const chapters = new Map();
  const secRe = /<section\b([^>]*\bclass="[^"]*\bchapter\b[^"]*"[^>]*)>([\s\S]*?)<\/section>/gi;
  let m;
  while ((m = secRe.exec(renderedHtml))) {
    const attrs = m[1];
    const body = m[2];
    const idMatch = attrs.match(/\bid="([^"]+)"/i);
    if (!idMatch) continue;
    const id = idMatch[1];
    const isAppendix = /\bappendix\b/i.test(attrs) || /^app/i.test(id);
    const h2Match = body.match(/<h2\b[^>]*class="[^"]*\bch-title\b[^"]*"[^>]*>([\s\S]*?)<\/h2>/i);
    if (!h2Match) continue;
    const h2Inner = h2Match[1];
    const numMatch = h2Inner.match(/<span\b[^>]*class="[^"]*\bch-num\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const srcMatch = h2Inner.match(/<span\b[^>]*class="[^"]*\bch-src\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const chNum = numMatch ? numMatch[1].trim() : '';
    const chSrc = srcMatch ? srcMatch[1].trim() : '';
    const chTitle = h2Inner
      .replace(/<span\b[^>]*class="[^"]*\bch-num\b[^"]*"[^>]*>[\s\S]*?<\/span>/gi, '')
      .replace(/<span\b[^>]*class="[^"]*\bch-src\b[^"]*"[^>]*>[\s\S]*?<\/span>/gi, '')
      .trim();
    const leadMatch = body.match(/<p\b[^>]*class="[^"]*\blead\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
    const lead = leadMatch ? leadMatch[1].trim() : '';

    let navNum = chNum;
    if (/^第\s*(\d+)\s*章$/.test(chNum)) {
      navNum = chNum.match(/^第\s*(\d+)\s*章$/)[1];
    } else if (/^附录\s*([A-Z])$/i.test(chNum)) {
      navNum = chNum.match(/^附录\s*([A-Z])$/i)[1].toUpperCase();
    }

    const sections = [];
    const h3Re = /<h3\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h3>/gi;
    let h3m;
    while ((h3m = h3Re.exec(body))) {
      sections.push({ id: h3m[1], html: h3m[2].trim() });
    }

    chapters.set(id, { id, isAppendix, chNum, navNum, chSrc, chTitle, lead, sections });
  }
  return chapters;
}

function buildNavAndHero(courseMeta, chaptersMap) {
  let navHtml = '';
  let heroCardsHtml = '';

  for (const part of courseMeta.parts || []) {
    navHtml += `<li class="nav-part" data-part="${escapeHtml(part.id)}"><span>${escapeHtml(part.no)}</span>${escapeHtml(part.name)}</li>`;
    const isAppendixPart = Boolean(part.isAppendix) || /^part-?app/i.test(part.id) || part.id === 'partA';
    let cards = '';
    for (const chId of part.chapters || []) {
      const ch = chaptersMap.get(chId);
      if (!ch) {
        throw new Error(`Chapter "${chId}" listed in course.json part "${part.id}" not found in src/*.html`);
      }
      const subLinks = ch.sections
        .map(s => `<li><a data-target="${escapeHtml(s.id)}" href="#${escapeHtml(s.id)}">${s.html}</a></li>`)
        .join('');
      const cls = ch.isAppendix ? 'nav-ch app' : 'nav-ch';
      navHtml += `<li class="${cls}" data-part="${escapeHtml(part.id)}"><a data-target="${escapeHtml(ch.id)}" href="#${escapeHtml(ch.id)}"><span class="nav-num">${escapeHtml(ch.navNum)}</span><span>${ch.chTitle}</span></a><ul>${subLinks}</ul></li>`;

      if (!isAppendixPart) {
        cards += `<a class="card" href="#${escapeHtml(ch.id)}"><div class="card-top"><span class="card-num">${escapeHtml(ch.chNum)}</span><span class="card-src">${escapeHtml(ch.chSrc)}</span></div><div class="card-title">${ch.chTitle}</div><div class="card-keys">${ch.lead}</div></a>\n`;
      }
    }
    if (!isAppendixPart) {
      heroCardsHtml += `<section class="home-part" data-part="${escapeHtml(part.id)}"><h2 class="part-title"><span>${escapeHtml(part.no)}</span>${escapeHtml(part.name)}<small>${escapeHtml(part.range)}</small></h2><div class="cards">\n${cards}</div></section>\n`;
    }
  }

  return { navHtml, heroCardsHtml: heroCardsHtml.trim() };
}

function loadKatexCssInlined() {
  const katexDist = path.join(TEMPLATE_DIR, 'node_modules/katex/dist');
  let css = fs.readFileSync(path.join(katexDist, 'katex.min.css'), 'utf8');
  css = css.replace(
    /src:url\(fonts\/([^)]+\.woff2)\) format\("woff2"\)(,url\([^)]+\) format\("[^"]+"\))*/g,
    (mm, fontFile) => `src:url(data:font/woff2;base64,${fs.readFileSync(path.join(katexDist, 'fonts', fontFile)).toString('base64')}) format("woff2")`
  );
  return css;
}

const buildDir = resolveBuildDir(process.argv[2]);
const outputPath = process.argv[3]
  ? path.resolve(process.argv[3])
  : path.resolve(buildDir, '../../course-notes.html');

const courseMeta = JSON.parse(fs.readFileSync(path.join(buildDir, 'course.json'), 'utf8'));
const srcDir = path.join(buildDir, 'src');
const srcFiles = fs.readdirSync(srcDir).filter(f => f.endsWith('.html')).sort();
if (!srcFiles.length) {
  console.error(`No .html source files found in ${srcDir}`);
  process.exit(1);
}

const rawContent = srcFiles.map(f => fs.readFileSync(path.join(srcDir, f), 'utf8')).join('\n');
const withImages = inlineLocalImages(rawContent, buildDir);
const { html: renderedContent, count: formulaCount } = renderAllKatex(withImages);
const chaptersMap = parseChapters(renderedContent);
const { navHtml, heroCardsHtml } = buildNavAndHero(courseMeta, chaptersMap);

const katexCss = loadKatexCssInlined();
const baseCss = fs.readFileSync(path.join(TEMPLATE_DIR, 'base.css'), 'utf8');
const baseJs = fs.readFileSync(path.join(TEMPLATE_DIR, 'base.js'), 'utf8');
const extraCssPath = path.join(buildDir, 'extra.css');
const extraStyle = fs.existsSync(extraCssPath)
  ? `<style>\n${fs.readFileSync(extraCssPath, 'utf8')}\n</style>`
  : '';

const title = `${courseMeta.englishName} 课程笔记 · 学习笔记`;
const defaultTbTitle = courseMeta.defaultTbTitle || `${courseMeta.chineseName} 课程笔记 · 课程总览`;

let out = fs.readFileSync(path.join(TEMPLATE_DIR, 'template.html'), 'utf8');
out = out
  .replace('<!--DESCRIPTION-->', () => escapeHtml(courseMeta.description || ''))
  .replace('<!--TITLE-->', () => escapeHtml(title))
  .replace('/*KATEX_CSS*/', () => katexCss)
  .replace('/*BASE_CSS*/', () => baseCss)
  .replace('<!--EXTRA_STYLE-->', () => extraStyle)
  .replace(/<!--DEFAULT_TB_TITLE-->/g, () => escapeHtml(defaultTbTitle))
  .replace('<!--ENGLISH_NAME-->', () => escapeHtml(courseMeta.englishName))
  .replace('<!--NAV-->', () => navHtml)
  .replace('<!--KICKER-->', () => escapeHtml(courseMeta.kicker || courseMeta.englishName))
  .replace('<!--HERO_TITLE-->', () => escapeHtml(courseMeta.heroTitle || `${courseMeta.chineseName} 课程笔记`))
  .replace('<!--HERO_LEAD-->', () => courseMeta.heroLead || '')
  .replace('<!--HERO_CARDS-->', () => heroCardsHtml)
  .replace('<!--CONTENT-->', () => renderedContent)
  .replace('<!--UPDATED_DATE-->', () => escapeHtml(courseMeta.updatedDate || new Date().toISOString().slice(0, 10)))
  .replace('<!--FOOTER_SOURCE-->', () => courseMeta.footerSource || `内容整理自 ${courseMeta.englishName} 课件`)
  .replace('/*BASE_JS*/', () => baseJs);

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, out, 'utf8');
console.log(`Built ${outputPath} (formulas: ${formulaCount}, bytes: ${out.length})`);
