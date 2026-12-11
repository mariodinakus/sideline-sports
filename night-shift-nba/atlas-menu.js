/* NBA ATLAS — compact header: the row of links becomes one "Μενού" button with a grouped panel of every page. */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const MAIN_ICON={tv:'📺',home:'🏠',games:'🏀',standings:'📊',power:'⚡',players:'🧠',legends:'🏆',teams:'🏟️',pregame:'⏱️',season:'🔮',profile:'👤',odds:'🎲',lab:'🧪',goat:'🐐',stats:'📈',leaders:'📈'};
  let panel,btn;
  const route=()=>((location.hash||'#/home').slice(2).split(/[/?]/)[0]||'home');
  const build=()=>{
    const nav=(typeof NAV!=='undefined'&&Array.isArray(NAV))?NAV:[...document.querySelectorAll('#links a')].map(a=>[a.dataset.r||a.getAttribute('href').slice(2),a.textContent,'']);
    const cat=window.AtlasLabCatalog;
    const main=`<div class="am-col am-main"><h3>Κύριες σελίδες</h3><div class="am-list">${nav.map(([k,l,d])=>`<a href="#/${E(k)}" data-r="${E(k)}"><i>${MAIN_ICON[k]||'•'}</i><span><b>${E(l)}</b>${d?`<small>${E(d)}</small>`:''}</span></a>`).join('')}</div></div>`;
    const groups=cat?cat.GROUPS.map(([g,d,items])=>`<div class="am-col"><h3>${E(g)}</h3><div class="am-list">${items.map(([k,ic,t,p])=>`<a href="#/${E(k)}" data-r="${E(k)}" title="${E(p)}"><i>${ic}</i><span><b>${E(t)}</b></span></a>`).join('')}</div></div>`).join(''):'';
    panel.innerHTML=`<div class="am-in">${main}<div class="am-grid">${groups}</div></div>`;
  };
  const mark=()=>{if(!panel)return;const r=route();panel.querySelectorAll('a[data-r]').forEach(a=>a.classList.toggle('on',a.dataset.r===r))};
  const open=v=>{
    if(!panel)return;
    if(v&&!panel.firstChild)build();
    panel.hidden=!v;btn.setAttribute('aria-expanded',v);document.documentElement.classList.toggle('am-open',v);
    if(v){mark();const h=document.querySelector('header.nav');panel.style.top=(h?h.getBoundingClientRect().bottom:64)+'px';panel.querySelector('a.on,a')?.focus({preventScroll:true})}
  };
  const start=()=>{
    const tools=document.querySelector('.nav-tools');if(!tools||document.getElementById('am-btn'))return;
    document.documentElement.classList.add('am-compact');
    btn=document.createElement('button');btn.id='am-btn';btn.type='button';btn.className='am-btn';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','am-panel');
    btn.innerHTML='<span class="am-burger" aria-hidden="true"><i></i><i></i><i></i></span><span class="am-label">Μενού</span>';
    const inner=document.querySelector('.nav-in');if(inner)inner.prepend(btn);else tools.prepend(btn);
    panel=document.createElement('div');panel.id='am-panel';panel.className='am-panel';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Όλες οι σελίδες');
    document.body.append(panel);
    const scrim=document.createElement('div');scrim.className='am-scrim';document.body.append(scrim);
    btn.addEventListener('click',()=>open(panel.hidden));
    scrim.addEventListener('click',()=>open(false));
    panel.addEventListener('click',e=>{if(e.target.closest('a'))open(false)});
    addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){open(false);btn.focus()}});
    addEventListener('hashchange',()=>{open(false);mark()});
    addEventListener('resize',()=>{if(!panel.hidden)open(true)});
  };
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
