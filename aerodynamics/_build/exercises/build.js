const fs = require('fs');
const path = require('path');
const katex = require('katex');

const outArg = process.argv[2];
if (!outArg) {
  console.error('Usage: node build.js <output.html>');
  process.exit(1);
}

const dir = path.join(__dirname, 'src');
let content = '';
if (fs.existsSync(dir)) {
  content = fs
    .readdirSync(dir)
    .filter(f => f.endsWith('.html'))
    .sort()
    .map(f => fs.readFileSync(path.join(dir, f), 'utf8'))
    .join('\n');
}

let n = 0;
const errs = [];
function render(tex, display) {
  n++;
  try {
    return katex.renderToString(tex, {
      displayMode: display,
      throwOnError: true,
      strict: 'ignore',
      output: 'html'
    });
  } catch (e) {
    errs.push(e.message + ' :: ' + tex.slice(0, 80));
    return '<span style="color:red">' + tex + '</span>';
  }
}

// Protect <pre> blocks before rendering KaTeX
const pres = [];
content = content.replace(/<pre[\s\S]*?<\/pre>/g, m => {
  pres.push(m);
  return `@@PRE${pres.length - 1}@@`;
});
content = content.replace(/\\\[([\s\S]+?)\\\]/g, (m, t) => render(t.trim(), true));
content = content.replace(/\\\(([\s\S]+?)\\\)/g, (m, t) => render(t.trim(), false));
content = content.replace(/@@PRE(\d+)@@/g, (m, i) => pres[+i]);

if (errs.length) {
  console.error(errs.join('\n'));
  process.exit(1);
}

// Cleanly strip any KaTeX spans without truncating trailing text, then strip HTML tags
function stripKatex(s) {
  let out = '';
  let i = 0;
  while (i < s.length) {
    const idx = s.indexOf('<span class="katex">', i);
    if (idx === -1) {
      out += s.slice(i);
      break;
    }
    out += s.slice(i, idx);
    let depth = 0;
    let j = idx;
    while (j < s.length) {
      if (s.startsWith('<span', j)) {
        depth++;
        j += 5;
      } else if (s.startsWith('</span>', j)) {
        depth--;
        j += 7;
        if (depth === 0) break;
      } else {
        j++;
      }
    }
    i = j;
  }
  return out;
}

const stripText = s =>
  stripKatex(s)
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

// Sidebar + Hero Cards grouped by the 5 Parts of aerodynamics/course-notes.html
const groups = {
  p1: '第一部分 · 势流基础 (Ch. 1–4)',
  p2: '第二部分 · 二维翼型理论 (Ch. 5–8)',
  p3: '第三部分 · 黏性效应与失速 (Ch. 9–10)',
  p4: '第四部分 · 有限翼展机翼 (Ch. 11–13)',
  p5: '第五部分 · 可压缩流 (Ch. 14–15)'
};

let nav = '';
let cards = '';
let lastg = '';
const secRe = /<section class="set" id="([^"]+)" data-short="([^"]+)">([\s\S]*?)<\/section>/g;
let m;
while ((m = secRe.exec(content))) {
  const [, id, short, body] = m;
  const g = id.slice(0, 2);
  if (g !== lastg) {
    nav += `<li class="grp">${groups[g] || g}</li>`;
    lastg = g;
  }
  const tm = /<h2 class="set-title"><span class="set-num">[^<]*<\/span>([\s\S]*?)<span class="set-src">/.exec(body);
  const title = tm ? tm[1].trim() : short;

  let sub = '';
  let cnt = 0;
  let coreCnt = 0;
  const tr = /<article class="task" id="([^"]+)" data-level="(core|practice)">\s*<h3><span class="tno">([\s\S]*?)<\/span>([\s\S]*?)<\/h3>/g;
  let a;
  while ((a = tr.exec(body))) {
    cnt++;
    const taskId = a[1];
    const level = a[2];
    if (level === 'core') coreCnt++;
    const tnoText = stripText(a[3]);
    const titleText = stripText(a[4]);
    sub += `<li${level === 'practice' ? ' class="nav-practice"' : ''}><a href="#${taskId}">${tnoText} · ${titleText}</a></li>`;
  }

  nav += `<li><a href="#${id}">${short}</a><ul>${sub}</ul></li>`;
  cards += `<a href="#${id}"><b>${short}</b>${title}<br><span class="card-cnt" data-total="${cnt}" data-core="${coreCnt}">${cnt} 题 (核心 ${coreCnt})</span></a>`;
}

// Inline katex.min.css with woff2 fonts encoded as base64 data URIs
const kd = path.join(__dirname, 'node_modules/katex/dist');
let css = fs.readFileSync(path.join(kd, 'katex.min.css'), 'utf8');
css = css.replace(
  /src:url\(fonts\/([^)]+\.woff2)\) format\("woff2"\)(,url\([^)]+\) format\("[^"]+"\))*/g,
  (mm, f) => `src:url(data:font/woff2;base64,${fs.readFileSync(path.join(kd, 'fonts', f)).toString('base64')}) format("woff2")`
);

const out = fs
  .readFileSync(path.join(__dirname, 'template.html'), 'utf8')
  .replace('/*KATEX_CSS*/', () => css)
  .replace('<!--NAV-->', () => nav)
  .replace('<!--CARDS-->', () => cards)
  .replace('<!--CONTENT-->', () => content);

fs.writeFileSync(outArg, out);
console.log('formulas', n, 'bytes', out.length);
