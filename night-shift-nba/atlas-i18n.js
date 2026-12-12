/* NBA ATLAS — English edition. A language switch (EL / EN) plus a translation layer that rewrites
   Greek interface text, tooltips and titles as pages render. Greek stays the default. */
(()=>{
  const KEY='atlas-lang';
  const q=new URLSearchParams(location.search).get('lang');
  let lang='el';
  try{if(q==='en'||q==='el')localStorage.setItem(KEY,q);lang=localStorage.getItem(KEY)==='en'?'en':'el'}catch(e){if(q==='en')lang='en'}
  window.AtlasLang=lang;
  const GREEK=/[Ͱ-Ͽἀ-῿]/;
  const ATTRS=['placeholder','title','aria-label','alt'];
  let D=null,RE=null;
  const root=document.documentElement;

  const addToggle=()=>{
    const tools=document.querySelector('.nav-tools');if(!tools||document.getElementById('lang-btn'))return;
    const b=document.createElement('button');b.id='lang-btn';b.type='button';b.className='lang-btn';
    b.setAttribute('data-no-i18n','');
    b.title=lang==='en'?'Ελληνικά':'English';b.setAttribute('aria-label',b.title);
    b.innerHTML=lang==='en'?'<span>ΕΛ</span>':'<span>EN</span>';
    b.addEventListener('click',()=>{try{localStorage.setItem(KEY,lang==='en'?'el':'en')}catch(e){}
      const u=new URL(location.href);
      if(u.searchParams.has('lang')){u.searchParams.delete('lang');location.replace(u.toString())}else location.reload()});
    tools.prepend(b);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addToggle);else addToggle();
  if(lang!=='en')return;

  root.lang='en';root.classList.add('i18n-pending');
  const reveal=()=>root.classList.remove('i18n-pending');setTimeout(reveal,1800);

  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const RULES=[[/(\d+)\s+από\s+(\d+)/g,'$1 of $2'],[/(\d+)\s+σε\s+(\d+)\b/g,'$1 of $2']];
  const tr=s=>{
    if(!s||!GREEK.test(s))return s;
    const t=s.trim();if(D[t]!==undefined)return s.replace(t,D[t]);
    let o=s;for(const [re,rep] of RULES)o=o.replace(re,rep);
    o=o.replace(RE,m=>D[m]??m).replace(/ {2,}/g,' ');
    if(!/^\s/.test(s))o=o.replace(/^\s+/,'');
    return o;
  };
  window.AtlasT=s=>D?tr(String(s)):s;

  const skip=el=>!el||el.closest?.('script,style,textarea,[data-no-i18n],[contenteditable="true"]');
  const done=new WeakMap();
  const doText=n=>{const v=n.nodeValue;if(!v||!GREEK.test(v)||done.get(n)===v)return;if(skip(n.parentElement))return;
    const o=tr(v);if(o!==v){n.nodeValue=o}done.set(n,n.nodeValue)};
  const doEl=el=>{if(skip(el))return;for(const a of ATTRS){const v=el.getAttribute?.(a);if(v&&GREEK.test(v)){const o=tr(v);if(o!==v)el.setAttribute(a,o)}}
    if(el.tagName==='INPUT'&&(el.type==='button'||el.type==='submit')&&GREEK.test(el.value))el.value=tr(el.value)};
  const walk=node=>{
    if(node.nodeType===3){doText(node);return}
    if(node.nodeType!==1)return;
    doEl(node);
    const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
    let n;while((n=w.nextNode())){if(n.nodeType===3)doText(n);else doEl(n)}
  };
  const doTitle=()=>{if(GREEK.test(document.title))document.title=tr(document.title)};

  fetch('/i18n-en.json?v=2').then(r=>r.json()).then(dict=>{
    D=dict;
    const keys=Object.keys(D).filter(k=>k.length>=1).sort((a,b)=>b.length-a.length);
    RE=new RegExp('(?<![\\p{L}\\p{N}])(?:'+keys.map(esc).join('|')+')(?![\\p{L}\\p{N}])','gu');
    walk(document.body);doTitle();reveal();
    let queue=new Set(),raf=0;
    const flush=()=>{raf=0;const items=[...queue];queue.clear();items.forEach(n=>{if(n.isConnected)walk(n)});doTitle()};
    new MutationObserver(ms=>{for(const m of ms){
      if(m.type==='characterData')queue.add(m.target);
      else if(m.type==='attributes')queue.add(m.target);
      else m.addedNodes.forEach(n=>queue.add(n));}
      if(!raf)raf=requestAnimationFrame(flush)}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
    new MutationObserver(doTitle).observe(document.querySelector('title')||document.head,{childList:true,subtree:true,characterData:true});
  }).catch(reveal);
})();
