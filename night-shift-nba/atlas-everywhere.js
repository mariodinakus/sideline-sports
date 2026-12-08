/* NBA ATLAS · features applied across the whole app:
   - every chart (SVG or canvas) gets a toolbar: zoom/pan, reset, fullscreen, PNG, copy link
   - Ctrl/⌘+K command palette to jump to any page or player
   - share-this-page button keeps the exact URL (incl. filters in the hash) */
(function(){
'use strict';
const CSS=`.ax-wrap{position:relative}.ax-bar{position:absolute;top:6px;right:6px;z-index:4;display:flex;gap:4px;opacity:0;transition:opacity .2s}
.ax-wrap:hover .ax-bar,.ax-wrap:focus-within .ax-bar,.ax-wrap.ax-fs .ax-bar{opacity:1}
@media (hover:none){.ax-bar{opacity:.85}}
.ax-bar button{background:rgba(20,18,26,.88);color:#ffd9a0;border:1px solid #3b3946;border-radius:7px;font:600 12px/1 system-ui,sans-serif;padding:6px 8px;cursor:pointer}
.ax-bar button:hover{border-color:#e0609e;color:#fff}
.ax-wrap svg.ax-on{cursor:grab;touch-action:none}.ax-wrap svg.ax-drag{cursor:grabbing}
.ax-wrap.ax-fs{position:fixed;inset:0;z-index:9999;background:#111115;padding:48px 24px 24px;overflow:auto;display:flex;flex-direction:column;justify-content:center}
.ax-wrap.ax-fs>svg,.ax-wrap.ax-fs>canvas{max-height:calc(100vh - 90px);width:100%}
.ax-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:linear-gradient(135deg,#ff9e7a,#e0609e);color:#17161c;font:700 13px system-ui,sans-serif;padding:10px 16px;border-radius:30px;z-index:10000;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.ax-k{position:fixed;inset:0;z-index:10001;background:rgba(8,8,12,.7);backdrop-filter:blur(4px);display:flex;align-items:flex-start;justify-content:center;padding-top:12vh}
.ax-k-box{width:min(620px,92vw);background:#17161c;border:1px solid #3b3946;border-radius:16px;box-shadow:0 30px 80px rgba(0,0,0,.6);overflow:hidden}
.ax-k input{width:100%;box-sizing:border-box;background:transparent;border:0;border-bottom:1px solid #2f2d38;color:#f5e8cb;font:500 17px system-ui,sans-serif;padding:16px 18px;outline:none}
.ax-k ul{list-style:none;margin:0;padding:6px;max-height:50vh;overflow:auto}
.ax-k li{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:9px;color:#e8ddc4;font:14px system-ui,sans-serif;cursor:pointer}
.ax-k li small{color:#9d93a8}.ax-k li.on{background:linear-gradient(90deg,rgba(255,158,122,.18),rgba(224,96,158,.14));color:#fff}
.ax-k-foot{font:11px system-ui,sans-serif;color:#8a8494;padding:8px 14px;border-top:1px solid #2f2d38}
.ax-fab{position:fixed;right:16px;bottom:16px;z-index:50;display:flex;gap:8px}.ax-fab button{width:42px;height:42px;border-radius:50%;border:1px solid #3b3946;background:#1b1a21;color:#ffd9a0;font-size:17px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.ax-fab button:hover{border-color:#e0609e}`;
const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

const toast=t=>{const d=document.createElement('div');d.className='ax-toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1800);};
const title=()=>((document.querySelector('#view h1,#view h2')||{}).textContent||document.title||'NBA ATLAS').trim().slice(0,80);
async function copyLink(){const u=location.href.replace(/[?&]utm_[^&#]*/g,'');try{await navigator.clipboard.writeText(u);toast('✓ Το link αντιγράφηκε');}catch(e){prompt('Link:',u);}}

/* ---------- PNG export ---------- */
function inlineStyles(src,dst){const cs=getComputedStyle(src);let s='';for(const p of ['fill','stroke','stroke-width','stroke-dasharray','opacity','font-family','font-size','font-weight','color','fill-opacity','stroke-opacity','text-anchor','dominant-baseline'])s+=p+':'+cs.getPropertyValue(p)+';';dst.setAttribute('style',s);for(let i=0;i<src.children.length;i++)if(dst.children[i])inlineStyles(src.children[i],dst.children[i]);}
function brand(img,w,h,name){const pad=Math.round(Math.max(40,w*.06)),c=document.createElement('canvas');c.width=w;c.height=h+pad*2;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,c.height);gr.addColorStop(0,'#17161c');gr.addColorStop(1,'#111115');g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);g.fillStyle='#ffd9a0';g.font='bold '+Math.round(pad*.45)+'px Anton, Impact, sans-serif';g.fillText(title(),pad*.4,pad*.68);g.drawImage(img,0,pad,w,h);g.fillStyle='#ff9e7a';g.font=Math.round(pad*.26)+'px system-ui, sans-serif';g.fillText('NBA ATLAS · nba-atlas.vercel.app',pad*.4,h+pad*1.45);const a=document.createElement('a');a.download=(name||'nba-atlas')+'.png';a.href=c.toDataURL('image/png');a.click();toast('⬇ Η εικόνα κατέβηκε');}
function exportEl(el){
 if(el.tagName==='CANVAS'){brand(el,el.width,el.height,'nba-atlas-chart');return;}
 const vb=el.viewBox.baseVal,r=el.getBoundingClientRect(),scale=2,w=Math.round((r.width||vb.width)*scale),h=Math.round((r.height||vb.height)*scale);
 const clone=el.cloneNode(true);inlineStyles(el,clone);clone.setAttribute('xmlns','http://www.w3.org/2000/svg');clone.setAttribute('width',w);clone.setAttribute('height',h);
 clone.querySelectorAll('image').forEach(i=>i.remove()); // cross-origin logos would taint the canvas
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:'image/svg+xml'}));const img=new Image();img.onload=()=>{brand(img,w,h,'nba-atlas-chart');URL.revokeObjectURL(url);};img.onerror=()=>toast('Η εξαγωγή απέτυχε');img.src=url;}

/* ---------- zoom / pan for SVG charts ---------- */
function zoomable(svg){
 const o=svg.viewBox.baseVal;if(!o||!o.width)return null;const orig=[o.x,o.y,o.width,o.height];let v=orig.slice(),drag=null;
 const set=()=>svg.setAttribute('viewBox',v.map(n=>n.toFixed(2)).join(' '));
 const zoom=(k,fx=.5,fy=.5)=>{const nw=Math.min(orig[2],Math.max(orig[2]/12,v[2]*k)),nh=nw*orig[3]/orig[2];v=[v[0]+(v[2]-nw)*fx,v[1]+(v[3]-nh)*fy,nw,nh];clamp();set();svg.classList.toggle('ax-on',v[2]<orig[2]-.01);};
 const clamp=()=>{v[0]=Math.max(orig[0],Math.min(orig[0]+orig[2]-v[2],v[0]));v[1]=Math.max(orig[1],Math.min(orig[1]+orig[3]-v[3],v[1]));};
 svg.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey&&!svg.classList.contains('ax-on')&&!svg.closest('.ax-fs'))return;e.preventDefault();const r=svg.getBoundingClientRect();zoom(e.deltaY<0?.8:1.25,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);},{passive:false});
 svg.addEventListener('pointerdown',e=>{if(!svg.classList.contains('ax-on'))return;drag={x:e.clientX,y:e.clientY,v:v.slice()};svg.classList.add('ax-drag');svg.setPointerCapture(e.pointerId);});
 svg.addEventListener('pointermove',e=>{if(!drag)return;const r=svg.getBoundingClientRect();v[0]=drag.v[0]-(e.clientX-drag.x)/r.width*v[2];v[1]=drag.v[1]-(e.clientY-drag.y)/r.height*v[3];clamp();set();});
 svg.addEventListener('pointerup',()=>{drag=null;svg.classList.remove('ax-drag');});
 svg.addEventListener('dblclick',()=>{v=orig.slice();set();svg.classList.remove('ax-on');});
 return {zoom,reset:()=>{v=orig.slice();set();svg.classList.remove('ax-on');}};
}

/* ---------- enhance every chart ---------- */
function enhance(el){
 if(el.dataset.ax)return;el.dataset.ax='1';
 if(el.closest('.sc-poster,.ax-skip,nav,header,button,a'))return; // scatter page has its own tools
 const r=el.getBoundingClientRect(),isSvg=el.tagName==='svg';
 if(isSvg){const vb=el.viewBox&&el.viewBox.baseVal;if(!vb||vb.width<260||vb.height<140)return;}else if(el.width<260)return;
 if(r.width&&r.width<220)return;
 const wrap=document.createElement('div');wrap.className='ax-wrap';el.parentNode.insertBefore(wrap,el);wrap.appendChild(el);
 const bar=document.createElement('div');bar.className='ax-bar';const z=isSvg?zoomable(el):null;
 const btn=(t,lab,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.title=lab;b.setAttribute('aria-label',lab);b.onclick=e=>{e.stopPropagation();fn();};bar.appendChild(b);};
 if(z){btn('＋','Μεγέθυνση',()=>z.zoom(.75));btn('－','Σμίκρυνση',()=>z.zoom(1.33));btn('⟲','Επαναφορά',z.reset);}
 btn('⛶','Πλήρης οθόνη',()=>{wrap.classList.toggle('ax-fs');document.body.style.overflow=wrap.classList.contains('ax-fs')?'hidden':'';});
 btn('⬇','Εικόνα PNG',()=>exportEl(el));
 btn('🔗','Αντιγραφή link',copyLink);
 wrap.appendChild(bar);
}
const scan=root=>root.querySelectorAll&&root.querySelectorAll('svg.chart,svg[viewBox],canvas').forEach(enhance);
let pending=false;new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;scan(document.getElementById('view')||document.body);});}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const fs=document.querySelector('.ax-fs');if(fs){fs.classList.remove('ax-fs');document.body.style.overflow='';}}});

/* ---------- command palette ---------- */
let pages=null,players=null;
function pageList(){if(pages)return pages;pages=[];try{for(const g of (window.MENU_GROUPS||(typeof MENU_GROUPS!=='undefined'?MENU_GROUPS:[])))for(const it of g[3])pages.push({t:it[1],s:it[2],h:'#/'+it[0]});}catch(e){}
 if(!pages.length)document.querySelectorAll('a[href^="#/"]').forEach(a=>{const t=a.textContent.trim();if(t&&!pages.some(p=>p.h===a.getAttribute('href')))pages.push({t,s:'',h:a.getAttribute('href')});});return pages;}
const norm=x=>String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
async function searchPlayers(q){if(q.length<2)return[];try{const r=await fetch('/api/history?type=encyclopedia&mode=players&q='+encodeURIComponent(q));const j=await r.json();return ((j.data&&j.data.rows)||j.rows||[]).slice(0,8).map(p=>({t:p.name,s:'Παίκτης · αρχείο'+(p.pts?' · '+p.pts+' πόντοι καριέρας':''),h:'#/archive?player='+encodeURIComponent(p.id)}));}catch(e){return[];}}
function palette(){
 if(document.querySelector('.ax-k'))return;const k=document.createElement('div');k.className='ax-k';k.innerHTML='<div class="ax-k-box" role="dialog" aria-label="Γρήγορη μετάβαση"><input placeholder="Πήγαινε σε σελίδα ή παίκτη… (π.χ. scatter, GOAT, Jokić)" aria-label="Αναζήτηση"><ul></ul><div class="ax-k-foot">↑↓ επιλογή · Enter άνοιγμα · Esc κλείσιμο · Ctrl/⌘+K από οπουδήποτε</div></div>';document.body.appendChild(k);
 const inp=k.querySelector('input'),ul=k.querySelector('ul');let items=[],on=0,seq=0;
 const close=()=>k.remove();const go=it=>{if(!it)return;close();location.hash=it.h.replace(/^#/,'');};
 const render=()=>{ul.replaceChildren(...items.map((it,i)=>{const li=document.createElement('li');if(i===on)li.className='on';const a=document.createElement('span');a.textContent=it.t;const b=document.createElement('small');b.textContent=it.s;li.append(a,b);li.onclick=()=>go(it);return li;}));const o=ul.children[on];o&&o.scrollIntoView({block:'nearest'});};
 const update=async()=>{const q=norm(inp.value.trim()),my=++seq;const ps=pageList().filter(p=>!q||norm(p.t+' '+p.s+' '+p.h).includes(q)).slice(0,10);items=ps;on=0;render();const pl=await searchPlayers(inp.value.trim());if(my!==seq)return;items=ps.concat(pl);render();};
 inp.oninput=update;inp.onkeydown=e=>{if(e.key==='ArrowDown'){on=Math.min(items.length-1,on+1);render();e.preventDefault();}else if(e.key==='ArrowUp'){on=Math.max(0,on-1);render();e.preventDefault();}else if(e.key==='Enter')go(items[on]);else if(e.key==='Escape')close();};
 k.onclick=e=>{if(e.target===k)close();};update();inp.focus();
}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palette();}else if(e.key==='/'&&!/input|textarea|select/i.test((document.activeElement||{}).tagName||'')){e.preventDefault();palette();}});

/* ---------- floating buttons ---------- */
const fab=document.createElement('div');fab.className='ax-fab';fab.innerHTML='<button type="button" title="Γρήγορη μετάβαση (Ctrl+K)" aria-label="Γρήγορη μετάβαση">⌘</button><button type="button" title="Αντιγραφή link σελίδας" aria-label="Αντιγραφή link σελίδας">🔗</button>';
fab.children[0].onclick=palette;fab.children[1].onclick=copyLink;
const addFab=()=>document.body.appendChild(fab);document.readyState==='loading'?document.addEventListener('DOMContentLoaded',addFab):addFab();
window.AtlasEverywhere={palette,copyLink,exportEl};
})();
