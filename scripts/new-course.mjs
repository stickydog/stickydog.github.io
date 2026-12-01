import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const TEMPLATE_DIR = path.join(REPO_ROOT, '_templates/course-notes');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--') && i + 1 < argv.length) {
      args[k.slice(2)] = argv[++i];
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const slug = args.slug;
const en = args.en;
const zh = args.zh;
const outRoot = args['out-root'] ? path.resolve(args['out-root']) : REPO_ROOT;

if (!slug || !en || !zh) {
  console.error('Usage: node scripts/new-course.mjs --slug <kebab-slug> --en "<English Name>" --zh "<中文名>" [--out-root <dir>]');
  process.exit(1);
}
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error(`Invalid --slug "${slug}": must be lowercase English letters, digits, and hyphens only.`);
  process.exit(1);
}

const courseDir = path.join(outRoot, slug);
const buildDir = path.join(courseDir, '_build/notes');
const srcDir = path.join(buildDir, 'src');
const imgDir = path.join(buildDir, 'images');

if (fs.existsSync(courseDir)) {
  console.error(`Target directory already exists: ${courseDir}`);
  process.exit(1);
}

fs.mkdirSync(srcDir, { recursive: true });
fs.mkdirSync(imgDir, { recursive: true });

const today = new Date().toISOString().slice(0, 10);
const courseJson = {
  slug,
  englishName: en,
  chineseName: zh,
  kicker: `${en} · Lecture 1`,
  heroTitle: `${zh} 课程笔记`,
  heroLead: `以 ${en} 课件为主线整理的课程笔记，正文以中文为主，英文术语随文标注。末尾附有公式速查与中英术语表。`,
  description: `${zh} 课程笔记：核心概念、公式推导与复习速查。`,
  defaultTbTitle: `${zh} 课程笔记 · 课程总览`,
  footerSource: `内容整理自 ${en} 课件`,
  updatedDate: today,
  parts: [
    {
      id: 'part1',
      no: '第一部分',
      name: '核心基础',
      range: '第 1 章',
      chapters: ['ch1']
    },
    {
      id: 'partA',
      no: '附录',
      name: '复习工具',
      range: '附录 A–B',
      isAppendix: true,
      chapters: ['appA', 'appB']
    }
  ]
};

fs.writeFileSync(path.join(buildDir, 'course.json'), JSON.stringify(courseJson, null, 2) + '\n', 'utf8');

const ch1Html = `<div class="part-banner" id="part1"><span class="pb-no">第一部分</span><span class="pb-name">核心基础</span><span class="pb-range">第 1 章</span></div>
<section class="chapter" id="ch1" data-part="part1">
  <h2 class="ch-title"><span class="ch-num">第 1 章</span>绪论与基本概念<span class="ch-src">Lecture 1</span></h2>
  <p class="lead">本章介绍 ${en} 的研究对象与基本假设，建立全课程的符号与物理框架。</p>
  <h3 id="ch1-1"><span class="sec-no">1.1</span> 基本定义与控制方程</h3>
  <p>待补充正文内容。行内公式示例：\\( E = m c^2 \\)；行间公式示例见下式：</p>
  <div class="eq">\\[ \\vec{F} = m \\vec{a} \\]</div>
  <div class="keypoints">
    <p class="kp-title">本章要点</p>
    <ul>
      <li>明确课程核心物理量与基本假设。</li>
    </ul>
  </div>
</section>
`;

const appAHtml = `<div class="part-banner" id="part-app"><span class="pb-no">附录</span><span class="pb-name">复习工具</span><span class="pb-range">附录 A–B</span></div>
<section class="chapter appendix" id="appA" data-part="partA">
  <h2 class="ch-title"><span class="ch-num">附录 A</span>公式速查<span class="ch-src">Formula Sheet</span></h2>
  <p class="lead">汇总全课程核心公式与适用条件。</p>
  <h3 id="appA-1"><span class="sec-no">A.1</span> 第一部分 · 核心基础</h3>
  <div class="table-wrap">
    <table class="formula cols-3">
      <thead><tr><th>名称</th><th>公式</th><th>说明</th></tr></thead>
      <tbody>
        <tr><td>基本关系</td><td>\\( \\vec{F} = m \\vec{a} \\)</td><td>牛顿第二定律</td></tr>
      </tbody>
    </table>
  </div>
</section>
`;

const appBHtml = `<section class="chapter appendix" id="appB" data-part="partA">
  <h2 class="ch-title"><span class="ch-num">附录 B</span>中英术语表<span class="ch-src">Glossary</span></h2>
  <p class="lead">全课程常用中英专业术语对照，按课程内容顺序排列。</p>
  <div class="gl-search"><input type="search" placeholder="搜索术语..." aria-label="搜索术语"><span class="gl-count"></span></div>
  <h3 id="appB-1"><span class="sec-no">B.1</span> 第一部分 · 核心基础</h3>
  <div class="table-wrap">
    <table class="glossary cols-3">
      <thead><tr><th>中文</th><th>English</th><th>说明</th></tr></thead>
      <tbody>
        <tr><td>控制体</td><td>control volume</td><td>流体或力学分析所选定的空间区域</td></tr>
      </tbody>
    </table>
  </div>
</section>
`;

fs.writeFileSync(path.join(srcDir, '01-ch1.html'), ch1Html, 'utf8');
fs.writeFileSync(path.join(srcDir, '90-appA.html'), appAHtml, 'utf8');
fs.writeFileSync(path.join(srcDir, '91-appB.html'), appBHtml, 'utf8');

let indexHtml = fs.readFileSync(path.join(TEMPLATE_DIR, 'index.template.html'), 'utf8');
indexHtml = indexHtml
  .replace(/<!--ENGLISH_NAME-->/g, en)
  .replace(/<!--CHINESE_NAME-->/g, zh)
  .replace(/<!--SLUG-->/g, slug)
  .replace(/<!--UPDATED_DATE-->/g, today);
fs.writeFileSync(path.join(courseDir, 'index.html'), indexHtml, 'utf8');

execFileSync(process.execPath, [path.join(REPO_ROOT, 'scripts/build-notes.mjs'), buildDir, path.join(courseDir, 'course-notes.html')], {
  stdio: 'inherit'
});

console.log(`Scaffolded new course at ${courseDir}`);
