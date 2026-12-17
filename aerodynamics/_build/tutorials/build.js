const fs = require('node:fs');
const path = require('node:path');

function resolveKatexDir() {
  const candidates = [
    path.join(__dirname, 'node_modules/katex'),
    path.resolve(__dirname, '../exercises/node_modules/katex'),
    path.resolve(__dirname, '../../../_templates/course-notes/node_modules/katex')
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'package.json'))) {
      return dir;
    }
  }
  throw new Error('Cannot find katex package in node_modules (checked tutorials, exercises, and _templates/course-notes)');
}

const katexDir = resolveKatexDir();
const katex = require(katexDir);

const outArg = process.argv[2];
if (!outArg) {
  console.error('Usage: node build.js <output.html>');
  process.exit(1);
}

const srcDir = path.join(__dirname, 'src');
let content = '';
if (fs.existsSync(srcDir)) {
  content = fs
    .readdirSync(srcDir)
    .filter(f => f.endsWith('.html'))
    .sort()
    .map(f => fs.readFileSync(path.join(srcDir, f), 'utf8').replace(/\r\n/g, '\n'))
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
    return '<span class="katex-error">' + tex + '</span>';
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

let nav = '<li class="grp">习题课 Tutorials 1–4</li>';
let cards = '';
const secRe = /<section class="set" id="([^"]+)" data-short="([^"]+)" data-meta="([^"]+)">([\s\S]*?)<\/section>/g;
let m;
while ((m = secRe.exec(content))) {
  const [, id, short, meta, body] = m;
  const tm = /<h2 class="set-title"><span class="set-num">([^<]*)<\/span>([\s\S]*?)<span class="set-src">/.exec(body);
  const num = tm ? tm[1].trim() : short;
  const title = tm ? tm[2].trim() : short;

  let sub = '';
  const tr = /<article class="task" id="([^"]+)">\s*<h3><span class="tno">([\s\S]*?)<\/span>([\s\S]*?)<\/h3>/g;
  let a;
  while ((a = tr.exec(body))) {
    const taskId = a[1];
    const tnoText = stripText(a[2]);
    const titleText = stripText(a[3]);
    sub += `<li><a href="#${taskId}">${tnoText} · ${titleText}</a></li>`;
  }

  nav += `<li><a href="#${id}">${short}</a><ul>${sub}</ul></li>`;
  cards += `<a href="#${id}"><b>${num}</b>${title}<br><span>${meta}</span></a>`;
}

// Inline katex.min.css with woff2 fonts encoded as base64 data URIs
const kd = path.join(katexDir, 'dist');
let css = fs.readFileSync(path.join(kd, 'katex.min.css'), 'utf8').replace(/\r\n/g, '\n');
css = css.replace(
  /src:url\(fonts\/([^)]+\.woff2)\) format\("woff2"\)(,url\([^)]+\) format\("[^"]+"\))*/g,
  (mm, f) => `src:url(data:font/woff2;base64,${fs.readFileSync(path.join(kd, 'fonts', f)).toString('base64')}) format("woff2")`
);

const template = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8').replace(/\r\n/g, '\n');
const out = template
  .replace('/*KATEX_CSS*/', () => css)
  .replace('<!--NAV-->', () => nav)
  .replace('<!--CARDS-->', () => cards)
  .replace('<!--CONTENT-->', () => content);

fs.writeFileSync(outArg, out, 'utf8');
console.log('formulas', n, 'bytes', out.length);
