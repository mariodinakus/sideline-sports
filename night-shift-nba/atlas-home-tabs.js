/* NBA ATLAS — home "island" tabs: groups the home sections into floating pill tabs. */
(()=>{
  const TABS=[
    {k:'today',l:'Σήμερα',i:'🏀'},
    {k:'discover',l:'Discover',i:'✦'},
    {k:'players',l:'Παίκτες',i:'⭐'},
    {k:'table',l:'Βαθμολογία',i:'📊'},
    {k:'model',l:'Μοντέλο',i:'🎯'},
    {k:'goat',l:'GOAT',i:'🐐'},
    {k:'news',l:'Ειδήσεις',i:'📰'},
    {k:'tools',l:'Εργαλεία',i:'🧰'},
    {k:'all',l:'Όλα',i:'☰'}
  ];
  const BY_ID={'tv-home':'today',tonight:'today',hout:'today','h-pregame':'today','i-home-teaser':'discover',favsec:'players','h-audit':'model',labhome:'model',hteaser:'tools'};
  const BY_TEXT=[[/^Σήμερα/i,'today'],[/MVP/i,'players'],[/Βαθμολογία|Τίτλος/i,'table'],[/GOAT/i,'goat'],[/Ειδήσεις/i,'news'],[/Εργαλεία/i,'tools'],[/Injury|Επόμενα ματς/i,'today'],[/Intelligence|Discover/i,'discover'],[/αγαπημένα/i,'players'],[/audit|Lab/i,'model']];
  const KEY='atlas-home-tab';
  let cur;try{cur=localStorage.getItem(KEY)}catch(e){}
  if(!TABS.some(t=>t.k===cur))cur='today';

  const isHome=()=>{const h=location.hash||'#/home';return h==='#/'||h==='#'||h.startsWith('#/home')};
  const kindOf=el=>{
    if(el.dataset.htab)return el.dataset.htab;
    let k=BY_ID[el.id];
    if(!k){const txt=(el.querySelector('h2,.h2,.eyebrow,.ix-kicker')?.textContent||'').trim();const m=BY_TEXT.find(([re])=>re.test(txt));k=m?m[1]:'other'}
    el.dataset.htab=k;return k;
  };
  const apply=()=>{
    const view=document.getElementById('view');const bar=document.getElementById('htabs');if(!view||!bar)return;
    const counts={};
    [...view.children].forEach(el=>{
      if(el.id==='hero'||el.id==='htabs'||el.classList.contains('hero'))return;
      const k=kindOf(el);counts[k]=(counts[k]||0)+1;
      el.classList.toggle('htab-hidden',cur!=='all'&&k!==cur);
    });
    bar.querySelectorAll('button').forEach(b=>{
      const on=b.dataset.k===cur;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);
      b.hidden=b.dataset.k!=='all'&&!counts[b.dataset.k];
    });
  };
  const mount=()=>{
    if(!isHome())return;
    const view=document.getElementById('view');const hero=document.getElementById('hero');
    if(!view||!hero)return;
    let bar=document.getElementById('htabs');
    if(!bar){
      bar=document.createElement('nav');bar.id='htabs';bar.className='htabs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Ενότητες αρχικής');
      bar.innerHTML=TABS.map(t=>`<button type="button" role="tab" data-k="${t.k}"><span class="htab-i" aria-hidden="true">${t.i}</span>${t.l}</button>`).join('');
      bar.addEventListener('click',e=>{
        const b=e.target.closest('button');if(!b)return;
        cur=b.dataset.k;try{localStorage.setItem(KEY,cur)}catch(_){}
        apply();
        const hero=document.getElementById('hero');
        const y=hero?hero.getBoundingClientRect().bottom+scrollY-(parseFloat(getComputedStyle(bar).top)||0)+10:0;
        if(scrollY>y)scrollTo({top:y,behavior:'smooth'});
        if(bar.scrollWidth>bar.clientWidth)bar.scrollTo({left:b.offsetLeft-bar.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});
      });
    }
    if(hero.nextElementSibling!==bar)hero.after(bar);
    const head=document.querySelector('header.nav');
    if(head)document.documentElement.style.setProperty('--htabs-top',(head.getBoundingClientRect().height+8)+'px');
    apply();
  };
  let raf=0;const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(mount)};
  const start=()=>{
    const view=document.getElementById('view');if(!view)return;
    new MutationObserver(schedule).observe(view,{childList:true});
    addEventListener('hashchange',schedule);addEventListener('resize',schedule);
    schedule();
  };
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
  window.AtlasHomeTabs={refresh:schedule};
})();
