/* NBA ATLAS — hero stage: the top of the home page as a big tabbed "stage" with live spotlights. */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const N=(v,d=1)=>Number.isFinite(+v)&&v!==null&&v!==''?(+v).toFixed(d):'—';
  const un=j=>j?.data&&!j.players&&!j.teams?j.data:j;
  const get=p=>fetch('/api/'+p).then(r=>r.ok?r.json():null).then(un).catch(()=>null);
  const HS=id=>`https://a.espncdn.com/i/headshots/nba/players/full/${id}.png`;
  const isHome=()=>{const h=location.hash||'#/home';return h==='#/'||h==='#'||h.startsWith('#/home')};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ROTATE=9000;
  let data=null,loading=null,timer=0,idx=0,paused=false;

  const load=()=>loading||(loading=Promise.all([get('power'),get('data?type=scoreboard'),get('intel?type=forecast')]).then(([p,s,f])=>{data={p,s,f};return data}).finally(()=>setTimeout(()=>{loading=null},60000)));

  const slides=({p,s,f})=>{
    const out=[];
    const games=s?.games||[];
    const col={};games.forEach(g=>[g.home,g.away].forEach(t=>{if(t?.id&&t.color)col[t.id]='#'+t.color}));
    const C=id=>col[id]||'#ff5a1f';
    const P=(p?.players||[]).filter(x=>x.eligible!==false);
    const T=(p?.teams||[]).filter(x=>x.id);

    // 0 · Απόψε: τα επόμενα ματς σε ώρα Ελλάδας (live + προγραμματισμένα, έως ~40 ώρες μπροστά)
    {const byAbbr={},byId={};T.forEach(t=>{byAbbr[t.abbr]=t;byId[t.id]=t});
      const FR=(f?.records||f?.data?.records||[]);const FP={};FR.forEach(r=>{FP[String(r.id).split(':').pop()]=r});
      const now=Date.now(),seen=new Set(),U=[];
      games.filter(x=>x.state==='in'||x.state==='pre').forEach(x=>{seen.add(String(x.id));U.push({id:x.id,date:x.date,state:x.state,home:x.home,away:x.away,p:FP[x.id]?.forecast?.homeWinProb})});
      FR.forEach(r=>{const id=String(r.id).split(':').pop(),t=new Date(r.tip).getTime();if(seen.has(id)||r.actual||!(t>now-3*3600e3&&t<now+40*3600e3))return;seen.add(id);
        const h=byAbbr[r.homeCode]||{abbr:r.homeCode,name:r.home},a=byAbbr[r.awayCode]||{abbr:r.awayCode,name:r.away};
        U.push({id,date:r.tip,state:'pre',home:h,away:a,p:r.forecast?.homeWinProb})});
      U.sort((a,b)=>new Date(a.date)-new Date(b.date));
      if(U.length){
        const ath=d=>new Date(d).toLocaleString('el-GR',{weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Europe/Athens'});
        const ab=x=>E(x.abbr||x.short||'');const lg=x=>x.logo||byId[x.id]?.logo||'';
        const pow=x=>(byAbbr[x.abbr]||byId[x.id]||{}).power||50;
        const best=U.slice().sort((a,b)=>{const sc=g=>(g.p==null?.5:1-Math.abs(g.p-.5)*2)*.55+((pow(g.home)+pow(g.away))/200)*.45;return sc(b)-sc(a)})[0];
        const day=new Date(U[0].date).toLocaleDateString('el-GR',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Athens'});
        const team=x=>`<div class="hs-team"><img src="${E(lg(x))}" alt=""><b>${ab(x)}</b><small>${E(x.record||'')}</small></div>`;
        out.push({k:'tonight',tab:'Απόψε',ic:'🌙',color:C(best.home.id)||'#ff5a1f',color2:C(best.away.id),href:'#/games',
          eyebrow:`${U.length} ${U.length===1?'αγώνας':'αγώνες'} · ώρα Ελλάδας · ${E(day)}`,title:'Απόψε στο NBA',
          sub:`Το ματς που ξεχωρίζει: <b>${ab(best.away)} @ ${ab(best.home)}</b> στις ${E(ath(best.date))}${best.p!=null?` · μοντέλο ${Math.round(best.p*100)}% γηπεδούχος`:''}`,stats:null,
          art:`<div class="hs-duel">${team(best.away)}<span class="hs-vs">VS</span>${team(best.home)}</div>`,
          side:`<div class="hs-sched">${U.slice(0,8).map(g=>`<a href="#/game/${E(g.id)}"><time>${g.state==='in'?'<em>LIVE</em>':E(new Date(g.date).toLocaleTimeString('el-GR',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Europe/Athens'}))}</time><span><img src="${E(lg(g.away))}" alt="">${ab(g.away)}</span><i>@</i><span><img src="${E(lg(g.home))}" alt="">${ab(g.home)}</span>${g.p!=null?`<span class="hs-pb" title="Πιθανότητα γηπεδούχου"><b style="width:${Math.round(g.p*100)}%"></b></span><small>${Math.round(g.p*100)}%</small>`:'<small></small>'}</a>`).join('')}${U.length>8?`<a class="hs-more" href="#/games">+${U.length-8} ακόμα →</a>`:''}</div>`})}}

    // 1 · MVP
    const mvp=P.slice().sort((a,b)=>b.index-a.index);
    if(mvp[0]){const m=mvp[0];out.push({k:'mvp',tab:'MVP Race',ic:'⭐',color:C(m.teamId),href:`#/player/${m.id}`,
      eyebrow:`MVP ladder · #1 · ${E(m.teamName||m.team)}`,title:E(m.name),
      sub:`Atlas Index <b>${N(m.index)}</b> · ${N(m.games,0)} αγώνες · η ομάδα του ${N((m.teamWinPct||0)*100,0)}% νίκες`,
      stats:[[N(m.ppg),'Πόντοι'],[N(m.rpg),'Ριμπάουντ'],[N(m.apg),'Ασίστ'],[N(m.tsPct)+'%','TS%']],
      art:`<img class="hs-photo" src="${E(m.headshot||HS(m.id))}" alt="${E(m.name)}" loading="lazy">`,
      side:mvp.slice(1,4).map((x,i)=>`<a href="#/player/${x.id}"><i>#${i+2}</i><img src="${E(x.headshot||HS(x.id))}" alt=""><span>${E(x.name)}<small>${N(x.ppg)} PTS · ${N(x.index)}</small></span></a>`).join('')})}

    // 2 · Ματς: live → αλλιώς το πιο δυνατό επόμενο → αλλιώς το πιο αμφίρροπο τελικό
    const live=games.filter(g=>g.state==='in'),pre=games.filter(g=>g.state==='pre'),post=games.filter(g=>g.state==='post');
    const rec=t=>{const[w,l]=String(t?.record||'0-0').split('-').map(Number);return w/((w+l)||1)};
    const diff=g=>Math.abs((+g.home.score||0)-(+g.away.score||0));
    let g=null,label='';
    if(live.length){g=live.slice().sort((a,b)=>diff(a)-diff(b))[0];label='🔴 Live τώρα'}
    else if(post.length){g=post.slice().sort((a,b)=>diff(a)-diff(b))[0];label='Το θρίλερ της νύχτας'}
    if(g){const t=new Date(g.date);const when=g.state==='pre'?t.toLocaleString('el-GR',{weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Europe/Athens'}):g.state==='in'?`${g.period}η περίοδος · ${E(g.clock)}`:'Τελικό · διαφορά '+diff(g);
      const team=(x)=>`<div class="hs-team"><img src="${E(x.logo)}" alt=""><b>${E(x.short||x.abbr)}</b><small>${E(x.record||'')}</small>${g.state!=='pre'?`<strong class="${x.winner?'w':''}">${E(x.score)}</strong>`:''}</div>`;
      out.push({k:'game',hl:window.AtlasHighlights?window.AtlasHighlights.yt(g.away.name,g.home.name,g.date):null,tab:g.state==='in'?'Live':'Χθες βράδυ',ic:g.state==='in'?'🔴':'🔥',color:C(g.home.id),color2:C(g.away.id),href:`#/game/${E(g.id)}`,
        eyebrow:label,title:`${E(g.away.short||g.away.abbr)} <em>@</em> ${E(g.home.short||g.home.abbr)}`,
        sub:`${when} · ${E(g.venue||'')}`,stats:null,
        art:`<div class="hs-duel">${team(g.away)}<span class="hs-vs">${g.state==='pre'?'VS':'–'}</span>${team(g.home)}</div>`,
        side:`<p class="hs-note">${games.length} αγώνες σήμερα · ${live.length} live · ${post.length} τελικά</p>`})}

    // 2b · Μεγάλη έκπληξη: ο νικητής που το μοντέλο έδινε λιγότερες πιθανότητες / ήταν πιο χαμηλά
    {const FR=(f?.records||f?.data?.records||[]);const FP={};FR.forEach(r=>{FP[String(r.id).split(':').pop()]=r});
      const tm={};T.forEach(t=>{tm[t.id]=t});
      const byPow=T.slice().sort((a,b)=>(+b.power||0)-(+a.power||0));const rank=id=>{const i=byPow.findIndex(t=>String(t.id)===String(id));return i<0?null:i+1};
      const cands=post.map(g=>{const hw=!!g.home.winner,W=hw?g.home:g.away,L=hw?g.away:g.home;const pr=FP[g.id]?.forecast?.homeWinProb;const pw=pr==null?null:(hw?pr:1-pr);
        const tw=tm[W.id]||{},tl=tm[L.id]||{};const gap=(+tl.power||0)-(+tw.power||0);
        const score=pw!=null?(0.5-pw)*2+gap/100:gap/40;return{g,W,L,pw,tw,tl,gap,score}}).filter(x=>(x.pw!=null&&x.pw<0.45)||(x.pw==null&&x.gap>5)).sort((a,b)=>b.score-a.score);
      const u=cands[0];
      if(u){const rW=rank(u.W.id),rL=rank(u.L.id);const fw=u.tw.recent||'',fl=u.tl.recent||'';
        const team=(x,t)=>`<div class="hs-team"><img src="${E(x.logo)}" alt=""><b>${E(x.short||x.abbr)}</b><small>${E(x.record||'')}${rank(x.id)?` · #${rank(x.id)} Power`:''}</small><strong class="${x.winner?'w':''}">${E(x.score)}</strong></div>`;
        const why=[u.pw!=null?`το μοντέλο του έδινε μόλις <b>${Math.round(u.pw*100)}%</b>`:'',rW&&rL?`ήταν <b>#${rW}</b> στο Power απέναντι στο <b>#${rL}</b>`:'',fw?`ερχόταν με <b>${E(fw)}</b> στα τελευταία 10${fl?` (ο αντίπαλος ${E(fl)})`:''}`:''].filter(Boolean).join(' · ');
        out.push({k:'upset',hl:window.AtlasHighlights?window.AtlasHighlights.yt(u.g.away.name,u.g.home.name,u.g.date):null,tab:'Έκπληξη',ic:'😱',color:C(u.W.id),color2:C(u.L.id),href:`#/game/${E(u.g.id)}`,
          eyebrow:'Η μεγάλη έκπληξη της νύχτας',title:`${E(u.W.short||u.W.abbr)} <em>νίκησε</em> ${E(u.L.short||u.L.abbr)}`,
          sub:`${E(u.W.name)}: ${why}.`,
          stats:[[u.pw!=null?Math.round(u.pw*100)+'%':'—','Πιθανότητα πριν το τζάμπολ'],[`${E(u.W.score)}–${E(u.L.score)}`,'Τελικό'],[rW?'#'+rW:'—','Θέση στο Power']],
          art:`<div class="hs-duel">${team(u.W)}<span class="hs-vs">–</span>${team(u.L)}</div>`,side:cands.length>1?`<p class="hs-note">Άλλες εκπλήξεις: ${cands.slice(1,3).map(c=>`<a href="#/game/${E(c.g.id)}">${E(c.W.abbr)} ${E(c.W.score)}–${E(c.L.score)} ${E(c.L.abbr)}${c.pw!=null?` (${Math.round(c.pw*100)}%)`:''}</a>`).join(' · ')}</p>`:''})}}

    // 3 · Τίτλος
    const fav=T.slice().sort((a,b)=>(+b.titleShare||0)-(+a.titleShare||0));
    if(fav[0]&&fav[0].titleShare!=null){const f=fav[0];out.push({k:'title',tab:'Τίτλος',ic:'🏆',color:C(f.id),href:`#/team/${f.id}`,
      eyebrow:'Το φαβορί για το δαχτυλίδι 2027',title:E(f.name),
      sub:`${E(f.conference||'')} · Power <b>${N(f.power)}</b>`,
      stats:[[N(f.titleShare)+'%','Πιθανότητα τίτλου'],[`${f.wins}-${f.losses}`,'Ρεκόρ'],[(f.margin>0?'+':'')+N(f.margin),'Διαφορά πόντων']],
      art:`<img class="hs-logo" src="${E(f.logo)}" alt="">`,
      side:fav.slice(1,4).map((x,i)=>`<a href="#/team/${x.id}"><i>#${i+2}</i><img class="sm" src="${E(x.logo)}" alt=""><span>${E(x.name)}<small><span class="hs-bar"><b style="width:${Math.min(100,(+x.titleShare||0)/(+f.titleShare||1)*100)}%"></b></span>${N(x.titleShare)}%</small></span></a>`).join('')})}

    // 4 · Φόρμα
    const form=T.filter(x=>x.recent).slice().sort((a,b)=>(+b.recentWinPct||0)-(+a.recentWinPct||0)||(+b.margin||0)-(+a.margin||0));
    if(form[0]){const h=form[0],c=form[form.length-1];out.push({k:'form',tab:'Φόρμα',ic:'📈',color:C(h.id),href:`#/team/${h.id}`,
      eyebrow:'Η πιο καυτή ομάδα · τελευταία 10',title:E(h.name),
      sub:`Σεζόν ${h.wins}-${h.losses} · ${N(h.pointsFor)} πόντοι υπέρ / ${N(h.pointsAgainst)} κατά`,
      stats:[[E(h.recent),'Τελευταία 10'],[N((+h.recentWinPct||0)*100,0)+'%','Νίκες στη φόρμα'],[(h.margin>0?'+':'')+N(h.margin),'Διαφορά']],
      art:`<img class="hs-logo" src="${E(h.logo)}" alt="">`,
      side:form.slice(1,3).map(x=>`<a href="#/team/${x.id}"><img class="sm" src="${E(x.logo)}" alt=""><span>${E(x.name)}<small>${E(x.recent)} στα 10</small></span></a>`).join('')+(c&&c!==h?`<a class="cold" href="#/team/${c.id}"><img class="sm" src="${E(c.logo)}" alt=""><span>🧊 ${E(c.name)}<small>${E(c.recent)} · η πιο κρύα</small></span></a>`:'')})}

    // 5 · Ηγέτες κατηγοριών
    const cats=[['ppg','Πόντοι'],['rpg','Ριμπάουντ'],['apg','Ασίστ'],['spg','Κλεψίματα']];
    const L=cats.map(([k,l])=>{const x=P.filter(y=>Number.isFinite(+y[k])).sort((a,b)=>b[k]-a[k])[0];return x&&{x,k,l}}).filter(Boolean);
    if(L.length){out.push({k:'leaders',tab:'Ηγέτες',ic:'👑',color:C(L[0].x.teamId),href:'#/players',
      eyebrow:'Οι βασιλιάδες κάθε κατηγορίας',title:'League leaders',
      sub:'Μέσοι όροι ανά αγώνα, μόνο παίκτες που πληρούν το όριο συμμετοχής.',stats:null,
      art:`<div class="hs-leaders">${L.map(({x,k,l})=>`<a href="#/player/${x.id}"><img src="${E(x.headshot||HS(x.id))}" alt=""><strong>${N(x[k])}</strong><small>${l}</small><b>${E(x.name)}</b></a>`).join('')}</div>`,
      side:''})}
    return out;
  };

  const render=(stage,L)=>{list=L;
    stage.innerHTML=`<div class="hs-slides">${list.map((x,i)=>`<article class="hs-slide hs-s-${x.k}" data-i="${i}" style="--sc:${x.color};--sc2:${x.color2||x.color}" role="tabpanel">
      <div class="hs-txt"><span class="hs-eyebrow">${x.eyebrow}</span><h2 class="hs-title"><a href="${x.href}">${x.title}</a></h2><p class="hs-sub">${x.sub}</p>
      ${x.stats?`<div class="hs-stats">${x.stats.map(([v,l])=>`<div><b>${v}</b><small>${l}</small></div>`).join('')}</div>`:''}
      ${x.side?`<div class="hs-side">${x.side}</div>`:''}<div class="hs-ctas"><a class="hs-cta" href="${x.href}">Δες περισσότερα →</a>${x.hl?`<a class="hs-cta hs-hl" href="${x.hl}" target="_blank" rel="noopener">▶ Highlights</a>`:''}</div></div>
      <div class="hs-art">${x.art}</div></article>`).join('')}</div>
    <div class="hs-ctrl"><div class="hs-dots" role="tablist" aria-label="Spotlight">${list.map((x,i)=>`<button type="button" role="tab" data-i="${i}" aria-label="${x.tab}" title="${x.tab}"><i class="hs-prog"></i></button>`).join('')}</div><span class="hs-now"></span><div class="hs-arrows"><button type="button" data-d="-1" aria-label="Προηγούμενο">‹</button><button type="button" data-d="1" aria-label="Επόμενο">›</button></div></div>`;
    const tabs=stage.querySelector('.hs-dots');
    stage.querySelector('.hs-arrows').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=list.length;show(stage,(idx+ +b.dataset.d+n)%n,true)});
    let sx=null;const sl=stage.querySelector('.hs-slides');sl.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});sl.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50){const n=list.length;show(stage,(idx+(dx<0?1:n-1))%n,true)}},{passive:true});
    tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b){show(stage,+b.dataset.i,true)}});
    tabs.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=list.length;show(stage,(idx+(e.key==='ArrowRight'?1:n-1))%n,true);stage.querySelector('.hs-dots button.on')?.focus()}});
    stage.addEventListener('mouseenter',()=>{paused=true;stage.classList.add('paused')});
    stage.addEventListener('mouseleave',()=>{paused=false;stage.classList.remove('paused')});
    show(stage,Math.min(idx,list.length-1),false);
  };
  let list=[];
  const show=(stage,i,user)=>{
    idx=i;
    const lab=list[i];const now=stage.querySelector('.hs-now');if(now)now.innerHTML=`${lab.ic} ${lab.tab} <small>${i+1}/${list.length}</small>`;
    stage.querySelectorAll('.hs-dots button').forEach(b=>{const on=+b.dataset.i===i;b.classList.toggle('on',on);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});
    stage.querySelectorAll('.hs-slide').forEach(s=>s.classList.toggle('on',+s.dataset.i===i));
    const cur=stage.querySelector('.hs-slide.on');if(cur)document.getElementById('hero')?.style.setProperty('--tc',cur.style.getPropertyValue('--sc'));
    clearInterval(timer);
    if(reduce||user===true&&false)return;
    const n=stage.querySelectorAll('.hs-slide').length;if(n<2)return;
    stage.style.setProperty('--rot',ROTATE+'ms');
    const prog=stage.querySelector('.hs-dots button.on .hs-prog');if(prog){prog.style.animation='none';void prog.offsetWidth;prog.style.animation=''}
    timer=setInterval(()=>{if(!paused&&document.visibilityState==='visible'&&document.body.contains(stage))show(stage,(idx+1)%n,false)},ROTATE);
  };

  const mount=async()=>{
    if(!isHome())return;
    const hero=document.getElementById('hero');if(!hero||hero.classList.contains('hstage-on'))return;
    hero.classList.add('hstage-on');
    const stage=document.createElement('div');stage.className='hs-stage';
    stage.innerHTML='<div class="hs-loading"><div class="ix-skel" style="height:44px;width:60%"></div><div class="ix-skel" style="height:240px;margin-top:18px"></div></div>';
    hero.prepend(stage);
    const kpis=document.getElementById('kpis');if(kpis){kpis.classList.add('hs-kpis');stage.after(kpis)}
    const d=await load();
    if(!document.body.contains(stage))return;
    const list=d?slides(d):[];
    if(!list.length){hero.classList.remove('hstage-on');stage.remove();const txt=hero.querySelector('.hero-txt');if(kpis&&txt)txt.append(kpis);return}
    render(stage,list);
  };
  let raf=0;const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(mount)};
  const start=()=>{const view=document.getElementById('view');if(!view)return;new MutationObserver(schedule).observe(view,{childList:true});addEventListener('hashchange',schedule);schedule()};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
