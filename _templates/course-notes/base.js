(function(){

  var body = document.body;
  var btn = document.getElementById('menuBtn');
  var side = document.getElementById('sidebar');
  var tb = document.getElementById('tbTitle');
  var bar = document.querySelector('.topbar');
  var mobile = window.matchMedia('(max-width:960px)');
  var reduced = window.matchMedia('(prefers-reduced-motion:reduce)');
  function syncMenu(){
    var open = mobile.matches ? body.classList.contains('nav-open') : !body.classList.contains('toc-hidden');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? '☰ 收起目录' : '☰ 展开目录';
    btn.setAttribute('aria-label', open ? '收起目录' : '展开目录');
    side.inert = !open;
  }
  function closeMobile(){body.classList.remove('nav-open');syncMenu();}
  btn.addEventListener('click',function(){var gs=document.getElementById('gsearch');if(gs)gs.classList.remove('open');body.classList.toggle(mobile.matches ? 'nav-open' : 'toc-hidden');syncMenu();});
  document.getElementById('scrim').addEventListener('click',closeMobile);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeMobile();}});
  new MutationObserver(syncMenu).observe(body,{attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',syncMenu);syncMenu();
  var chapters = Array.from(document.querySelectorAll('section.chapter'));
  var heads = Array.from(document.querySelectorAll('.chapter h3[id]'));
  var links = {}, chItems = {}, manual = new Set();
  document.querySelectorAll('.nav-ch ul a').forEach(function(a){links[a.dataset.target]=a;});
  function plain(el){var c=el.cloneNode(true);c.querySelectorAll('.katex-mathml,.ch-src').forEach(function(n){n.remove();});return c.textContent.replace(/\s+/g,' ').trim();}
  function expand(li,open){li.classList.toggle('open',open);var b=li.querySelector('.chapter-toggle');b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',(open?'收起':'展开')+' '+b.dataset.label);}
  document.querySelectorAll('.nav-ch').forEach(function(li){
    var a=li.querySelector('a'), id=a.dataset.target, list=li.querySelector('ul');chItems[id]=li;
    list.id='toc-'+id;
    var b=document.createElement('button');b.type='button';b.className='chapter-toggle';b.dataset.label=plain(a);b.setAttribute('aria-controls',list.id);b.innerHTML='<span aria-hidden="true">›</span>';
    li.insertBefore(b,list);expand(li,false);
    b.addEventListener('click',function(){manual.add(id);expand(li,!li.classList.contains('open'));});
  });
  document.getElementById('expandAll').addEventListener('click',function(){Object.keys(chItems).forEach(function(id){manual.add(id);expand(chItems[id],true);});});
  document.getElementById('collapseAll').addEventListener('click',function(){Object.keys(chItems).forEach(function(id){manual.add(id);expand(chItems[id],false);});});
  var back=document.getElementById('jumpBack'), topButton=document.getElementById('backToTop'), jumps=[];
  document.addEventListener('reading-before-search-jump',remember);
  function remember(){
    jumps.push({x:window.scrollX,y:window.scrollY,hash:location.hash,focus:document.activeElement});
    if(jumps.length>100)jumps.shift();
    back.disabled=false;back.title='返回上一次跳转前的阅读位置 (可连续返回)';
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var id;try{id=decodeURIComponent(a.getAttribute('href').slice(1));}catch(err){return;}
    var target=document.getElementById(id);if(!target)return;
    e.preventDefault();remember();closeMobile();
    try{history.pushState(null,'','#'+encodeURIComponent(id));}catch(err){}
    target.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');target.focus({preventScroll:true});
  });
  back.addEventListener('click',function(){
    var p=jumps.pop();if(!p)return;closeMobile();
    try{history.replaceState(null,'',location.pathname+location.search+p.hash);}catch(err){}
    window.scrollTo({left:p.x,top:p.y,behavior:'instant'});
    if(p.focus&&p.focus.isConnected&&!p.focus.closest('[inert]'))p.focus.focus({preventScroll:true});
    back.disabled=!jumps.length;queueSpy();
  });
  topButton.addEventListener('click',function(){remember();closeMobile();try{history.replaceState(null,'','#top');}catch(err){}window.scrollTo({top:0,left:0,behavior:'instant'});});
  var current=null,currentChapter=null,pending=false;
  function onScroll(){
    pending=false;var y=bar.getBoundingClientRect().bottom+24,ch=null,sec=null;
    chapters.forEach(function(c){if(c.getBoundingClientRect().top<=y)ch=c;});
    if(ch)heads.forEach(function(h){if(h.closest('.chapter')===ch&&h.getClientRects().length&&h.getBoundingClientRect().top<=y)sec=h;});
    var id=sec?sec.id:ch?ch.id:'top',cid=ch?ch.id:null;
    topButton.hidden=window.scrollY<240;
    if(id===current)return;current=id;
    Object.keys(links).forEach(function(k){links[k].classList.toggle('active',k===id);if(k===id)links[k].setAttribute('aria-current','location');else links[k].removeAttribute('aria-current');});
    Object.keys(chItems).forEach(function(k){chItems[k].classList.toggle('current-ch',k===cid);if(cid!==currentChapter&&!manual.has(k))expand(chItems[k],k===cid);});
    currentChapter=cid;
    tb.textContent=sec?plain(sec):ch?plain(ch.querySelector('.ch-title')):(tb.dataset.defaultTitle || document.title);
    tb.title=tb.textContent;
    bar.dataset.part=ch?ch.dataset.part:'';
  }
  function queueSpy(){if(!pending){pending=true;requestAnimationFrame(onScroll);}}
  window.addEventListener('scroll',queueSpy,{passive:true});window.addEventListener('resize',queueSpy);window.addEventListener('load',queueSpy);
  if(document.fonts)document.fonts.ready.then(queueSpy);
  new ResizeObserver(queueSpy).observe(document.querySelector('main'));
  document.getElementById('glFilter').addEventListener('input',queueSpy);
  onScroll();

  // ---- fade hint on horizontally scrollable equations ----
  var eqs = Array.prototype.slice.call(document.querySelectorAll('.eq'));
  function fade(e){
    var over = e.scrollWidth - e.clientWidth > 2;
    e.classList.toggle('fade-r', over && e.scrollLeft < e.scrollWidth - e.clientWidth - 2);
    e.classList.toggle('fade-l', over && e.scrollLeft > 2);
  }
  eqs.forEach(function(e){ e.addEventListener('scroll', function(){ fade(e); }, {passive:true}); });
  function fadeAll(){ eqs.forEach(fade); }
  window.addEventListener('resize', fadeAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fadeAll);
  fadeAll();

  // ---- glossary filter ----
  var inp = document.getElementById('glFilter');
  if (inp) {
    var rows = Array.prototype.slice.call(document.querySelectorAll('table.glossary tbody tr'));
    var cnt = document.getElementById('glCount');
    var total = rows.length;
    function filt(){
      var q = inp.value.trim().toLowerCase(), shown = 0;
      rows.forEach(function(r){
        var hit = !q || r.textContent.toLowerCase().indexOf(q) >= 0;
        r.classList.toggle('gl-hidden', !hit); if (hit) shown++;
      });
      document.querySelectorAll('table.glossary').forEach(function(t){
        var any = t.querySelector('tbody tr:not(.gl-hidden)');
        var wrap = t.closest('.table-wrap'); wrap.classList.toggle('gl-hidden', !any);
        var h = wrap.previousElementSibling; if (h && h.tagName === 'H3') h.classList.toggle('gl-hidden', !any);
      });
      cnt.textContent = q ? shown + ' / ' + total : total + ' 个术语';
    }
    inp.addEventListener('input', filt); filt();
  }
})();

// ---- global search ----
(function(){
  var wrap = document.getElementById('gsearch'), inp = document.getElementById('gsInput'), box = document.getElementById('gsResults');
  if (!inp) return;
  function txt(el){
    var c = el.cloneNode(true);
    c.querySelectorAll('.katex-html, annotation, .gs-results, .gl-search, svg').forEach(function(x){ x.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }
  var idx = null;
  function build(){
    idx = [];
    document.querySelectorAll('section.chapter').forEach(function(sec){
      var chNum = (sec.querySelector('.ch-num') || {}).textContent || '';
      var h2 = sec.querySelector('.ch-title'), t = h2.cloneNode(true);
      t.querySelectorAll('.ch-num,.ch-src,.katex-html').forEach(function(x){ x.remove(); });
      var chTitle = t.textContent.trim();
      idx.push({id: sec.id, loc: chNum, title: chTitle, body: txt(sec.querySelector('.lead') || h2), el: sec, w: 3});
      var hs = sec.querySelectorAll('h3[id]');
      hs.forEach(function(h){
        var parts = [], n = h.nextElementSibling;
        while (n && !(n.tagName === 'H3') && !n.classList.contains('keypoints')) { parts.push(txt(n)); n = n.nextElementSibling; }
        idx.push({id: h.id, loc: chNum + ' · ' + txt(h.querySelector('.sec-no') || h), title: txt(h).replace(/^\S+\s/, ''), body: parts.join(' '), el: h, w: 2});
      });
      var kp = sec.querySelector('.keypoints');
      if (kp) idx.push({id: sec.id, loc: chNum + ' · 本章要点', title: chTitle, body: txt(kp), el: kp, w: 1});
    });
    document.querySelectorAll('figure').forEach(function(f){
      var cap = f.querySelector('figcaption'); if (!cap) return;
      idx.push({id: null, loc: (cap.querySelector('.fig-no') || {}).textContent || '图', title: txt(cap).replace(/^图\s*\S+\s*/, ''), body: '', el: f, w: 1});
    });
  }
  function esc(s){ return s.replace(/[&<>]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }); }
  function hl(s, terms){
    var out = esc(s);
    terms.forEach(function(t){ if (!t) return; var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'); out = out.replace(re, '<mark>$1</mark>'); });
    return out;
  }
  function snippet(body, terms){
    var low = body.toLowerCase(), pos = -1;
    for (var i = 0; i < terms.length; i++) { pos = low.indexOf(terms[i]); if (pos >= 0) break; }
    if (pos < 0) return body.slice(0, 90) + (body.length > 90 ? '…' : '');
    var a = Math.max(0, pos - 36), b = Math.min(body.length, pos + 80);
    return (a > 0 ? '…' : '') + body.slice(a, b) + (b < body.length ? '…' : '');
  }
  var results = [], sel = 0;
  function run(){
    if (!idx) build();
    var q = inp.value.trim().toLowerCase();
    if (!q) { wrap.classList.remove('open'); box.innerHTML = ''; return; }
    var terms = q.split(/\s+/).filter(Boolean);
    results = [];
    idx.forEach(function(e){
      var T = (e.title + ' ' + e.loc).toLowerCase(), B = e.body.toLowerCase(), score = 0, ok = true;
      terms.forEach(function(t){
        var inT = T.indexOf(t) >= 0, inB = B.indexOf(t) >= 0;
        if (!inT && !inB) ok = false;
        score += (inT ? 10 : 0) + (inB ? 1 + Math.min(4, B.split(t).length - 1) * 0.3 : 0);
      });
      if (ok) results.push({e: e, s: score * e.w});
    });
    results.sort(function(a, b){ return b.s - a.s; });
    var shown = results.slice(0, 30); sel = 0;
    if (!shown.length) { box.innerHTML = '<div class="gs-empty">没有找到 "' + esc(inp.value) + '"</div>'; document.body.classList.remove('nav-open'); document.body.classList.remove('nav-open'); place(); wrap.classList.add('open'); return; }
    box.innerHTML = shown.map(function(r, i){
      var e = r.e;
      return '<a class="gs-item' + (i === 0 ? ' sel' : '') + '" data-i="' + i + '"><div class="gs-loc">' + hl(e.loc + (e.w === 3 ? '' : ' · ') + (e.w === 3 ? ' ' + e.title : e.title), terms) + '</div>' +
        (e.body ? '<div class="gs-snip">' + hl(snippet(e.body, terms), terms) + '</div>' : '') + '</a>';
    }).join('') + (results.length > 30 ? '<div class="gs-more">另有 ' + (results.length - 30) + ' 条结果，请输入更多关键词缩小范围</div>' : '');
    results = shown;
    place(); wrap.classList.add('open');
  }
  function place(){
    var r = inp.getBoundingClientRect();
    box.style.top = (r.bottom + 6) + 'px';
    box.style.left = Math.max(12, r.left) + 'px';
    var width = Math.min(600, window.innerWidth - 24);
    box.style.width = width + 'px';
    box.style.left = Math.max(12, Math.min(r.left, window.innerWidth - width - 12)) + 'px';
  }
  window.addEventListener('resize', function(){ if (wrap.classList.contains('open')) place(); });
  function go(i){
    var r = results[i]; if (!r) return;
    var el = r.e.el;
    // find the first matching text node inside the target region to land on
    var terms = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean), target = el;
    if (r.e.w === 2) {
      var n = el.nextElementSibling;
      while (n && n.tagName !== 'H3') { if (txt(n).toLowerCase().indexOf(terms[0]) >= 0) { target = n; break; } n = n.nextElementSibling; }
    }
    document.dispatchEvent(new Event('reading-before-search-jump'));
    wrap.classList.remove('open'); document.body.classList.remove('nav-open');
    target.scrollIntoView({behavior: 'smooth', block: target === el ? 'start' : 'center'});
    target.classList.remove('flash'); void target.offsetWidth; target.classList.add('flash');
    if (el.id) history.replaceState(null, '', '#' + el.id);
  }
  inp.addEventListener('input', run);
  inp.addEventListener('focus', function(){ if (inp.value.trim()) run(); });
  inp.addEventListener('keydown', function(ev){
    var items = box.querySelectorAll('.gs-item');
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault(); if (!items.length) return;
      items[sel].classList.remove('sel'); sel = (sel + (ev.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
      items[sel].classList.add('sel'); items[sel].scrollIntoView({block: 'nearest'});
    } else if (ev.key === 'Enter') { ev.preventDefault(); go(sel); }
    else if (ev.key === 'Escape') { wrap.classList.remove('open'); inp.blur(); }
  });
  box.addEventListener('mousedown', function(ev){ var a = ev.target.closest('.gs-item'); if (a) { ev.preventDefault(); go(+a.dataset.i); } });
  document.addEventListener('click', function(ev){ if (!wrap.contains(ev.target)) wrap.classList.remove('open'); });
  document.addEventListener('keydown', function(ev){
    if (ev.key === '/' && document.activeElement !== inp && !/input|textarea/i.test(document.activeElement.tagName)) { ev.preventDefault(); inp.focus(); inp.select(); }
  });
  new ResizeObserver(function(){ if (wrap.classList.contains('open')) place(); }).observe(document.querySelector('.topbar'));
})();

(function(){
 const dialog=document.getElementById('figureImageDialog');
 const title=document.getElementById('figureImageTitle');
 const body=dialog.querySelector('.image-dialog-body');
 let opener=null;
 function openImage(frame){
  opener=frame;const clone=frame.cloneNode(true);
  clone.removeAttribute('role');clone.removeAttribute('tabindex');clone.removeAttribute('title');clone.removeAttribute('aria-label');
  clone.style.setProperty('--zoom-width',frame.dataset.fullWidth+'px');
  clone.querySelector('img').loading='eager';
  title.textContent=frame.closest('figure')?.querySelector('figcaption')?.textContent||frame.querySelector('img').alt;
  body.replaceChildren(clone);dialog.showModal();dialog.scrollTop=0;document.body.classList.add('image-modal-open');
 }
 document.querySelectorAll('main .image-viewport').forEach(frame=>{
  frame.addEventListener('click',()=>openImage(frame));
  frame.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openImage(frame)}});
 });
 dialog.querySelector('.image-dialog-close').addEventListener('click',()=>dialog.close());
 const colorToggle=dialog.querySelector('.image-original-toggle');
 colorToggle.addEventListener('click',()=>{const original=dialog.classList.toggle('show-original');colorToggle.setAttribute('aria-pressed',String(original));colorToggle.textContent=original?'恢复柔和配色':'查看原色'});
 dialog.addEventListener('close',()=>{dialog.classList.remove('show-original');colorToggle.setAttribute('aria-pressed','false');colorToggle.textContent='查看原色'});
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{document.body.classList.remove('image-modal-open');body.replaceChildren();opener?.focus({preventScroll:true})});
})();
