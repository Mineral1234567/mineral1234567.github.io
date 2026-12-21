'use strict';

const $ = id => document.getElementById(id);
const icons = {
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  moon: '<path d="M20.8 13.5A9 9 0 0 1 10.5 3.2a9 9 0 1 0 10.3 10.3Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  person: '<circle cx="12" cy="7.5" r="4.1"/><path d="M4 21v-1a8 6 0 0 1 16 0v1"/>',
  school: '<path d="M2 9 12 4l10 5-10 5L2 9zm4 2v6q6 5 12 0v-6m4-2v7"/>',
  medal: '<circle cx="12" cy="9" r="6.6"/><path d="m7.7 14-1.5 8 5.8-3 5.8 3-1.5-8"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 3l-4 18"/>',
  project: '<path d="M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM2 10h20"/>',
  book: '<path d="M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/>',
  print: '<path d="M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM18 11h.2"/>',
  external: '<path d="M6 18 18 6M6 6h12v12"/>',
  globe: '<circle cx="12" cy="12" r="9.2"/><ellipse cx="12" cy="12" rx="4.1" ry="9.2"/><path d="M3 12h18"/>',
  wave: '<path d="M1 12h4l4-9 6 18 4-9h4"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
}
let en, page;
const t = (zh, english) => en ? english : zh;
const tr = v => Array.isArray(v) ? t(...v) : v;
const esc = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const value = v => esc(tr(v));
const join = list => list.map(v => en ? value(v) : '<span class="term">'+value(v)+'</span>').join(t('、',', '));
const href = (id, english=en) => '#' + (english?'en':'zh') + '/' + id;
const external = (url, title) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${title}${icon('external')}</a>`;
const github = () => external('https://github.com/'+profile.github,esc(profile.github));
const email = () => `<a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>`;
const names = {
  about: ['关于我','About'],
  research: ['研究方向','Research'],
  papers: ['论文发表','Publications'],
  projects: ['研究项目','Projects'],
  blog: ['研究笔记','Research Notes'],
  cv: ['简历','CV']
};
const pages = Object.keys(names).filter(id => !['papers','projects'].includes(id) || profile[id].length);
let beamView;
function themeButton() {
  const dark = document.documentElement.dataset.theme==='dark';
  const label = dark?t('切换至浅色','Light mode'):t('切换至深色','Dark mode');
  $('theme').innerHTML=icon(dark?'sun':'moon');
  $('theme').title=label;
  $('theme').setAttribute('aria-label',label);
  if (beamView) beamView.redraw();
  else if (page === 'blog') drawTopicFigures();
  else drawPattern($('pattern'));
}
function header() {
  const searchLabel=t('搜索','Search');
  $('top').innerHTML = `
    <a class="brand" href="${href('about')}"><img src="assets/logo.svg" alt="">${value(profile.name)}</a>
    <nav id="nav" aria-label="${t('主导航','Main navigation')}">
      ${pages.map(id=>`<a ${page===id?'aria-current="page"':''} href="${href(id)}">${value(names[id])}</a>`).join('')}
    </nav>
    <div class="tools">
      <a class="lang" href="${href(page,!en)}" lang="${t('en','zh-CN')}">${icon('globe')}${t('English','中文')}</a>
      <button id="find" title="${searchLabel} (Ctrl K)" aria-label="${searchLabel}">${icon('search')}</button>
      <button id="theme"></button>
      <button id="menu" aria-controls="nav" aria-expanded="false" aria-label="${t('导航菜单','Menu')}">${icon('menu')}</button>
    </div>`;
  $('menu').onclick = () => $('menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
  $('theme').onclick = () => {
    const root=document.documentElement;
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
    try { localStorage.setItem('theme',root.dataset.theme) } catch {}
    themeButton();
  };
  $('find').onclick=openSearch;
}
function section(id, symbol, title, body) {
  return `<section id="${id}"><h2>${icon(symbol)}${title}</h2>${body}</section>`;
}
function fields(rows) {
  return '<dl>'+rows.map(([key,content])=>`<div><dt>${key}</dt><dd>${content}</dd></div>`).join('')+'</dl>';
}
function entries(items) {
  return items.map(item=>`<div class="entry">
    <h3>${item.url?external(item.url,value(item.title)):value(item.title)}</h3>
    ${item.date?`<span>${value(item.date)}</span>`:''}
    ${item.authors?`<p class="authors">${esc(item.authors)}</p>`:""}
    <p>${value(item.detail)}</p>
    ${item.doi?`<a class="doi" href="https://doi.org/${esc(item.doi)}">DOI ${esc(item.doi)}</a>`:""}
    </div>`).join('');
}
function cv() {
  return section('info','person',t('基本信息','Profile'),fields([
    [t('姓名','Name'),value(profile.name)],
    [t('邮箱','Email'),email()],
    [t('研究方向','Research'),join(profile.interests)]
  ])) +
  section('education','school',t('教育经历','Education'),'<div class="timeline">'+entries(profile.education)+'</div>') +
  (profile.papers.length ? section('publications','book',value(names.papers),entries(profile.papers)) : '') +
  section('awards','medal',t('荣誉与奖项','Honors and awards'),'<ul>'+profile.awards.map(item=>'<li>'+value(item)+'</li>').join('')+'</ul>') +
  section('skills','code',t('技能与语言','Skills and languages'),fields([
    [t('专业技能','Skills'),join(profile.skills)],
    [t('语言能力','Languages'),value(profile.languages)]
  ]));
}
function hero() {
  const title = page==='cv' ? t('个人简历','Curriculum Vitae') : page==='about' ? value(profile.name) : value(names[page]);
  const sub = page==='cv' || page==='about' ? value(profile.institution)+'<span class="dot"> · </span>'+value(profile.lab) : value(profile.name)+' · '+value(profile.institution);
  return `<div class="hero"><div class="copy"><h1>${title}</h1><p>${sub}</p>
    ${page==='cv'?`<button class="print" id="print">${icon('print')}${t('打印简历','Print CV')}</button>`:''}
    ${page==='about'?`<div class="contacts">${email()} ${github()}</div>`:''}
    </div><canvas width="1760" height="960" id="pattern" aria-hidden="true"></canvas></div>`;
}
function content(id) {
  if(id==='blog') return noteOverview();
  if(id==='cv') return cv();
  if(id==='about') return section('bio','person',value(names.about),`<p>${value(profile.intro)}</p><p>${t('我的研究方向包括','My research interests include ')}${join(profile.interests)}${t('。','.')}</p>
    <p>${external(profile.labUrl,value(profile.lab))}</p>`)+section('education','school',t('教育经历','Education'),'<div class="timeline">'+entries(profile.education)+'</div>');
  if(id==='research') return section('areas','wave',value(names.research),'<div class="areas">'+profile.interests.map(area=>`<div><h3>${value(area)}</h3></div>`).join('')+'</div>')+
    section('lab','school',t('所在实验室','Laboratory'),`<p>${external(profile.labUrl,value(profile.lab))}</p><p>${value(profile.institution)}</p>`);
  return section('list',id==='papers'?'book':'project',id==='papers'?t('论文列表','Publication list'):t('天线设计','Antenna design'),entries(profile[id]))+
    (id==='projects'?section('github','code','GitHub',entries(profile.repositories)):'');
}
function render() {
  const [lang,id,example] = location.hash.slice(1).split('/');
  // Keep the previous flat-top and PSO links as entry points into the article.
  const detail = id === 'blog' && ['beam-shaping', 'flat-top', 'pso'].includes(example);
  const translating = detail && beamView && en !== (lang !== 'zh');
  const anchor = translating && Array.from(document.querySelectorAll('article section'))
    .reverse().find(el => el.getBoundingClientRect().top < 110)?.id;
  en = lang!=='zh';
  page = pages.includes(id)?id:'cv';
  document.documentElement.lang=t('zh-CN','en');
  document.title = (detail ? noteTitle() : tr(names[page])) + ' | ' + tr(profile.name);
  header();
  beamView?.disconnect();
  $('main').innerHTML = detail ? researchNote() : (page === 'blog' ? '' : hero()) + content(page);
  beamView = detail ? mountExperiment() : null;
  if (page==='cv') $('print').title=t('打印或另存为 PDF','Print or save as PDF');
  if($('print')) $('print').onclick=()=>window.print();
  $('foot').innerHTML=`<span>© ${new Date().getFullYear()} ${value(profile.name)}</span><span>${external('https://github.com/'+profile.github,'GitHub')}</span>`;
  themeButton();
  if (page === 'blog' && example === 'pso') document.querySelector('.pso-link').click();
  else if (anchor) $(anchor)?.scrollIntoView();
  else window.scrollTo(0,0);
}
function results() {
  const q=$('query').value.trim().toLowerCase();
  const matches=[];
  const source=document.createElement('div');
  pages.forEach(id=>{
    source.innerHTML=content(id);
    const nameMatch = tr(names[id]).toLowerCase().includes(q);
    const articleMatch = id === 'blog' && source.querySelector('.topic-card').textContent.toLowerCase().includes(q);
    if (!q || nameMatch) matches.push([id,'',value(names[id])]);
    if (id === 'blog') {
      source.innerHTML = researchNote();
      if (articleMatch || source.querySelector('.note-intro').textContent.toLowerCase().includes(q)) {
        matches.push([notePath,'',value(names[id])+' · '+noteTitle()]);
        return;
      }
    }
    if (!q || nameMatch) return;
    source.querySelectorAll('section').forEach(s=>{
      if(s.textContent.toLowerCase().includes(q)) matches.push([id === 'blog' ? notePath : id,s.id,value(names[id])+' · '+esc(s.querySelector('h2').textContent)]);
    });
  });
  $('results').innerHTML=matches.map(([id,part,label])=>`<a href="${href(id)}" data-part="${part}">${label}${icon('external')}</a>`).join('') || '<p>'+t('没有匹配的内容','No results')+'</p>';
}
function openSearch() {
  $('nav').classList.remove('open');
  $('menu').setAttribute('aria-expanded','false');
  $('glass').innerHTML=icon('search');
  $('query').value='';
  $('query').placeholder=t('搜索姓名、学校、研究方向…','Search name, education, interests…');
  $('query').setAttribute('aria-label',t('站内搜索','Search this site'));
  $('search').setAttribute('aria-label',t('站内搜索','Search this site'));
  results();
  $('search').showModal();
  $('query').focus();
}
$('close').onclick=()=>$('search').close();
$('query').oninput=results;
$('query').onkeydown=e=>{
  if(e.key==='Enter') $('results').querySelector('a')?.click();
  if(e.key==='ArrowDown') $('results').querySelector('a')?.focus();
};
$('results').onclick=e=>{
  const a=e.target.closest('a');
  if(!a) return;
  e.preventDefault();
  $('search').close();
  history.pushState({},'',a.hash);
  render();
  const part = $(a.dataset.part);
  const details = part?.querySelector('details');
  if (details) details.open = true;
  part?.scrollIntoView();
};
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k') {
    e.preventDefault();
    openSearch();
  }
  if(e.key==='Escape' && $('nav').classList.contains('open')) $('menu').click();
});
document.addEventListener('click',e=>{
  if($('nav').classList.contains('open') && !e.target.closest('#menu')) $('menu').click();
  if(e.target===$('search')) $('search').close();
});
window.addEventListener('hashchange',render);
render();
