/* NBA ATLAS — player role tags (Superstar, Franchise player, All-Star, Starter …) from the Atlas Index ranking. */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const TIERS={
    superstar:{l:'Superstar',ic:'🏆',c:'#ffd23f',d:'Top 5 της λίγκας στον Atlas Index'},
    franchise:{l:'Franchise player',ic:'👑',c:'#ff8a3d',d:'Ο κορυφαίος παίκτης της ομάδας του'},
    allstar:{l:'All-Star',ic:'⭐',c:'#7cc4ff',d:'Top 25 της λίγκας'},
    second:{l:'Second star',ic:'✦',c:'#a98bff',d:'Το νούμερο 2 της ομάδας του, σε επίπεδο σταρ'},
    starter:{l:'Quality starter',ic:'🟢',c:'#22d39a',d:'Top 60 της λίγκας'},
    rotation:{l:'Starter',ic:'🔵',c:'#8fb3d9',d:'Βασικός ή σταθερός παίκτης ροτέισον (top 150)'},
    role:{l:'Role player',ic:'⚙️',c:'#9aa3b2',d:'Συγκεκριμένος ρόλος στο ροτέισον'},
    bench:{l:'Bench',ic:'🪑',c:'#6b7383',d:'Παίκτης πάγκου'},
    few:{l:'Λίγα ματς',ic:'⏳',c:'#6b7383',d:'Δεν έχει αρκετά ματς για κατάταξη'}
  };
  let map=null,loading=null;
  const load=()=>loading||(loading=fetch('/api/power').then(r=>r.ok?r.json():null).then(j=>{
    const P=(j?.players)||(j?.data?.players)||[];map={};
    const el=P.filter(p=>p.eligible!==false&&Number.isFinite(+p.index)).sort((a,b)=>b.index-a.index);
    const teamRank={};el.forEach(p=>{const t=String(p.teamId||p.team);teamRank[t]=(teamRank[t]||0)+1;p._tr=teamRank[t]});
    el.forEach((p,i)=>{const r=i+1,tr=p._tr;let k;
      if(r<=5)k='superstar';else if(tr===1&&r<=60)k='franchise';else if(r<=25)k='allstar';else if(tr===2&&r<=45)k='second';
      else if(r<=60)k='starter';else if(r<=150)k='rotation';else if(r<=280)k='role';else k='bench';
      map[String(p.id)]={k,r,tr,team:p.teamName||p.team,n:el.length,franchise:tr===1}});
    P.filter(p=>p.eligible===false).forEach(p=>{if(!map[String(p.id)])map[String(p.id)]={k:'few'}});
    return map}).catch(()=>null));
  const chip=(t,small)=>{const T=TIERS[t.k];return `<span class="role-chip${small?' sm':''}" style="--rc:${T.c}" title="${E(T.d)}"><i aria-hidden="true">${T.ic}</i>${E(T.l)}</span>`};
  const idOf=a=>{const m=(a.getAttribute('href')||'').match(/#\/player\/(\d+)/);return m?m[1]:null};
  const decorate=()=>{
    if(!map)return;
    // κάρτες παικτών (MVP race, λίστες, κορυφαίοι ματς)
    document.querySelectorAll('#view a.pc[href^="#/player/"]:not([data-role]),#view .ac-impact a[href^="#/player/"]:not([data-role]),#view .hs-side a[href^="#/player/"]:not([data-role]),#view .ac-eye-c:not([data-role])').forEach(a=>{
      a.dataset.role='1';const t=map[idOf(a)];if(!t)return;
      const host=a.querySelector('.info')||a.querySelector('div')||a.querySelector('span');if(!host)return;
      host.insertAdjacentHTML('afterbegin',chip(t,true));
    });
    // σελίδα παίκτη
    const m=(location.hash||'').match(/^#\/player\/(\d+)/);
    if(m){const txt=document.querySelector('.phero .txt');const t=map[m[1]];
      if(txt&&t&&!txt.querySelector('.role-hero')){
        const why=t.r?`#${t.r} στη λίγκα στον Atlas Index · #${t.tr} ${t.franchise?'(ο καλύτερος) ':''}στους ${E(t.team)}`:TIERS[t.k].d;
        const h=txt.querySelector('h1,.h1');const html=`<div class="role-hero">${chip(t)}${t.franchise&&t.k!=='franchise'?chip({k:'franchise'}):''}<small>${why}</small></div>`;
        if(h)h.insertAdjacentHTML('afterend',html);else txt.insertAdjacentHTML('afterbegin',html)}}
  };
  let raf=0;const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(map)decorate();else load().then(decorate)})};
  const start=()=>{const view=document.getElementById('view');if(!view)return;new MutationObserver(schedule).observe(view,{childList:true,subtree:true});addEventListener('hashchange',schedule);schedule()};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
  window.AtlasRoles={get:id=>map?.[String(id)]||null,TIERS};
})();
