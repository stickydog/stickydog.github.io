// From the repository root: node aerodynamics/_build/revision/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

process.chdir(import.meta.dirname);
const read = file => readFileSync(file, 'utf8');
const x = angle => 55 + angle * 20;
const y = lift => 202 - lift * 92;
let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="242" font-family="sans-serif" font-size="16" fill="#344655"><rect width="100%" height="100%" fill="#fff"/>';
for (const tick of [0, .5, 1, 1.5]) {
  svg += '<path d="M55 '+y(tick)+'h800" stroke="#dae1e6"/><text x="40" y="'+(y(tick)+5)+'" text-anchor="end">'+tick+'</text>';
}
for (let a=0; a<=40; a+=5) svg+='<text x="'+x(a)+'" y="226" text-anchor="middle">'+a+'°</text>';
svg += '<text x="14" y="31">C<tspan dy="4" font-size="12">L</tspan></text>';
for (const [i,color] of ['#1d4f7c','#bd580c','#007766'].entries()) {
  const points = read('../../lab/data_Re'+(i+1)+'.txt').trim().split(/\r?\n/).slice(1).map(row => {
    const [angle,speed,density,lift] = row.split(',').map(Number);
    return [x(angle), y(lift/(.5*density*speed**2*.17*.255)).toFixed(2)];
  });
  const peak = points.reduce((a,b) => +a[1]<+b[1]?a:b);
  const dash = ['none','9 4','3 3'][i];
  svg += '<polyline fill="none" stroke="'+color+'" stroke-width="3" stroke-dasharray="'+dash+'" points="'+points.join(' ')+'"/>';
  svg += '<circle fill="'+color+'" cx="'+peak[0]+'" cy="'+peak[1]+'" r="5"/>';
  svg += '<g transform="translate('+(63+130*i)+' 23)"><path d="M0 0h38" stroke="'+color+'" stroke-width="3" stroke-dasharray="'+dash+'"/><text x="44" y="6">Re'+(i+1)+'</text></g>';
}
mkdirSync('images',{recursive:true});
writeFileSync('images/lift.svg',svg+'</svg>');
const file = resolve('../../exam-revision.html');
execFileSync(process.execPath, ['../../../scripts/build-notes.mjs', '.', file], {stdio:'inherit'});
// The shared template assumes every page is a full course notebook.
const html = read(file).replace('Aerodynamics 课程笔记 · 学习笔记','Aerodynamics 考试复习 · 学习笔记')
  .replace('class="brand-title">课程笔记','class="brand-title">考试复习');
writeFileSync(file,html);
