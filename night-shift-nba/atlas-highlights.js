/* NBA ATLAS — game page highlights: official ESPN clips (link out to ESPN's player) + NBA YouTube search. Nothing is re-hosted. */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const un=j=>j?.data??j;
  const get=p=>fetch('/api/'+p).then(r=>r.ok?r.json():null).then(un).catch(()=>null);
  const gid=()=>{const m=(location.hash||'').match(/^#\/game\/(\d{4,12})/);return m?m[1]:null};
  const dur=s=>s?`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`:'';
  let busy=null;
  window.AtlasHighlights={yt:(away,home,date)=>{const d=date?new Date(date).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'America/New_York'}):'';return 'https://www.youtube.com/results?search_query='+encodeURIComponent(`${away} vs ${home} full game highlights ${d} NBA`)}};
  const run=async()=>{
    const id=gid();if(!id||busy===id)return;
    const view=document.getElementById('view');if(!view||view.querySelector('#hl-'+id))return;
    busy=id;
    try{
      const d=await get('data?type=game&id='+id);if(gid()!==id||view.querySelector('#hl-'+id))return;
      const comp=d?.header?.competitions?.[0]||{},cs=comp.competitors||[],st=comp.status?.type||{};
      const side=k=>(cs.find(x=>x.homeAway===k)||{}).team||{};
      const H=side('home'),A=side('away');
      const yt=window.AtlasHighlights.yt(A.displayName||A.abbreviation||'',H.displayName||H.abbreviation||'',comp.date||d?.header?.competitions?.[0]?.date);
      const V=(d?.videos||[]);
      if(st.state==='pre'&&!V.length)return; /* πριν το ματς δεν υπάρχει τίποτα να δείξουμε */
      const main=V.find(v=>/highlights/i.test(v.headline))||V[0];
      const rest=V.filter(v=>v!==main).slice(0,8);
      const box=document.createElement('section');box.className='sec hl';box.id='hl-'+id;
      box.innerHTML=`<div class="sec-h"><div><div class="eyebrow">Highlights · επίσημα clips</div><h2 class="h2">Δες τις φάσεις</h2></div><a class="hl-yt" href="${E(yt)}" target="_blank" rel="noopener"><span aria-hidden="true">▶</span> Πλήρη highlights στο YouTube (NBA)</a></div>
      ${main?`<a class="hl-main" href="${E(main.web)}" target="_blank" rel="noopener"><span class="hl-thumb">${main.thumb?`<img src="${E(main.thumb)}" alt="" loading="lazy">`:''}<i class="hl-play" aria-hidden="true">▶</i>${main.duration?`<em>${dur(main.duration)}</em>`:''}</span><span class="hl-txt"><b>${E(main.headline)}</b>${main.description?`<small>${E(main.description)}</small>`:''}<span class="hl-src">ESPN · ανοίγει στο espn.com</span></span></a>`:`<p class="muted">Δεν υπάρχουν ακόμα clips για αυτό το ματς. Δοκίμασε τα highlights στο YouTube.</p>`}
      ${rest.length?`<div class="hl-grid">${rest.map(v=>`<a class="hl-clip" href="${E(v.web)}" target="_blank" rel="noopener"><span class="hl-thumb">${v.thumb?`<img src="${E(v.thumb)}" alt="" loading="lazy">`:''}<i class="hl-play" aria-hidden="true">▶</i>${v.duration?`<em>${dur(v.duration)}</em>`:''}</span><b>${E(v.headline)}</b></a>`).join('')}</div>`:''}
      <p class="ac-note">Τα βίντεο ανήκουν στο ESPN και στο NBA και παίζουν στις δικές τους σελίδες. Κάποια clips μπορεί να μην είναι διαθέσιμα στην Ελλάδα.</p>`;
      const anchor=document.getElementById('ac-game')||document.getElementById('game-insight');
      if(anchor&&anchor.parentElement===view)anchor.before(box);else if(anchor)(anchor.closest('#view>*')||anchor).before(box);else view.append(box);
    }finally{busy=null}
  };
  let raf=0;const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>setTimeout(run,500))};
  const start=()=>{const view=document.getElementById('view');if(!view)return;new MutationObserver(schedule).observe(view,{childList:true});addEventListener('hashchange',schedule);schedule()};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
