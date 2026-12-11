/* NBA ATLAS — game page: head-to-head history (last 4 seasons, regular season + playoffs) */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const un=j=>j?.data??j;
  const get=p=>fetch('/api/'+p).then(r=>r.ok?r.json():null).then(un).catch(()=>null);
  const LOGO=a=>`https://a.espncdn.com/i/teamlogos/nba/500/${String(a||'').toLowerCase()}.png`;
  const gid=()=>{const m=(location.hash||'').match(/^#\/game\/(\d{4,12})/);return m?m[1]:null};
  let busy=null;
  const seasonLabel=y=>`${y-1}–${String(y).slice(2)}`;
  const run=async()=>{
    const id=gid();if(!id)return;
    const view=document.getElementById('view');if(!view||view.querySelector('#h2h-'+id))return;
    if(busy===id)return;busy=id;
    try{
      const d=await get('data?type=game&id='+id);
      const cs=d?.header?.competitions?.[0]?.competitors||[];
      const side=k=>{const c=cs.find(x=>x.homeAway===k)||{};const t=c.team||{};return{id:String(t.id||''),abbr:t.abbreviation||'',name:t.displayName||t.shortDisplayName||'',logo:t.logos?.[0]?.href||LOGO(t.abbreviation)}};
      const H=side('home'),A=side('away');if(!H.id||!A.id)return;
      if(gid()!==id)return;
      const box=document.createElement('section');box.className='sec h2h';box.id='h2h-'+id;
      box.innerHTML=`<div class="sec-h"><div><div class="eyebrow">Προϊστορία · τελευταίες 4 σεζόν</div><h2 class="h2">${E(A.abbr)} – ${E(H.abbr)}: οι προηγούμενες μάχες</h2></div></div><div class="ix-skel" style="height:160px"></div>`;
      view.append(box);
      const h=await get(`data?type=h2h&a=${H.id}&b=${A.id}`);
      if(gid()!==id||!document.body.contains(box))return;
      const G=(h?.games||[]).filter(g=>g.id!==id);
      if(!G.length){box.querySelector('.ix-skel').outerHTML='<div class="empty">Δεν βρέθηκαν αγώνες ανάμεσά τους τις τελευταίες σεζόν.</div>';return}
      const wins=t=>G.filter(g=>(g.home.winner&&g.home.id===t.id)||(g.away.winner&&g.away.id===t.id)).length;
      const wH=wins(H),wA=wins(A),n=G.length;
      const pts=t=>{let s=0,c=0;G.forEach(g=>{const x=g.home.id===t.id?g.home:g.away.id===t.id?g.away:null;if(x&&x.score!=null){s+=x.score;c++}});return c?s/c:null};
      const pH=pts(H),pA=pts(A);
      const last5=G.slice(0,5).map(g=>{const w=g.home.winner?g.home:g.away;return`<i class="${w.id===H.id?'h':'a'}" title="${E(w.abbr)}">${E(w.abbr)}</i>`}).join('');
      let streak='';{const first=G[0];const w=first.home.winner?first.home.id:first.away.id;let k=0;for(const g of G){const x=g.home.winner?g.home.id:g.away.id;if(x===w)k++;else break}const t=w===H.id?H:A;streak=k>1?`${E(t.abbr)} κερδίζει ${k} σερί`:`Τελευταίο: ${E(t.abbr)}`}
      const big=G.slice().sort((a,b)=>Math.abs(b.home.score-b.away.score)-Math.abs(a.home.score-a.away.score))[0];
      const close=G.filter(g=>Math.abs((g.home.score||0)-(g.away.score||0))<=5).length;
      const date=d=>new Date(d).toLocaleDateString('el-GR',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Athens'});
      box.innerHTML=`<div class="sec-h"><div><div class="eyebrow">Προϊστορία · ${n} αγώνες τις τελευταίες 4 σεζόν</div><h2 class="h2">${E(A.abbr)} – ${E(H.abbr)}: οι προηγούμενες μάχες</h2></div></div>
      <div class="h2h-top card">
        <div class="h2h-team"><img src="${E(A.logo)}" alt=""><b>${wA}</b><small>${E(A.name)}</small></div>
        <div class="h2h-mid"><div class="h2h-bar"><span style="width:${n?wA/n*100:50}%" class="a"></span><span style="width:${n?wH/n*100:50}%" class="h"></span></div>
          <div class="h2h-facts"><div><b>${streak}</b><small>Σερί</small></div><div><b>${pA!=null?pA.toFixed(1):'—'} – ${pH!=null?pH.toFixed(1):'—'}</b><small>Μ.Ο. πόντων</small></div><div><b>${close}/${n}</b><small>Κρίθηκαν στους ≤5</small></div></div>
          <div class="h2h-last5"><small>Τελευταίοι ${Math.min(5,n)}</small>${last5}</div></div>
        <div class="h2h-team"><img src="${E(H.logo)}" alt=""><b>${wH}</b><small>${E(H.name)}</small></div>
      </div>
      <div class="h2h-list">${G.slice(0,12).map(g=>{const diff=Math.abs((g.home.score||0)-(g.away.score||0));const w=g.home.winner?g.home:g.away;return`<a href="#/game/${E(g.id)}" class="${w.id===H.id?'wh':'wa'}${g===big?' big':''}"><time>${date(g.date)}</time><span class="s">${seasonLabel(g.season)}${g.playoffs?' · <em>Playoffs</em>':''}</span><span class="m"><img src="${LOGO(g.away.abbr)}" alt=""><b class="${g.away.winner?'w':''}">${E(g.away.abbr)} ${g.away.score??''}</b><i>@</i><b class="${g.home.winner?'w':''}">${g.home.score??''} ${E(g.home.abbr)}</b><img src="${LOGO(g.home.abbr)}" alt=""></span><span class="d">${g===big?'μεγαλύτερη διαφορά · ':''}${diff} π.</span></a>`}).join('')}</div>`;
    }finally{busy=null}
  };
  let raf=0;const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>setTimeout(run,400))};
  const start=()=>{const view=document.getElementById('view');if(!view)return;new MutationObserver(schedule).observe(view,{childList:true});addEventListener('hashchange',schedule);schedule()};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
