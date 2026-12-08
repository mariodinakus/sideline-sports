/* NBA ATLAS · "Ιστορία ομάδας" section on every team page (#/team/:id).
   Data: Basketball-Reference team summaries via /api/history (encyclopedia) + ATLAS_DATA finals. */
(function(){
'use strict';
const FR={ATL:['TRI','MLH','STL','ATL'],BOS:['BOS'],BRK:['NYN','NJN','BRK'],CHO:['CHH','CHA','CHO'],CHI:['CHI'],CLE:['CLE'],DAL:['DAL'],DEN:['DEN'],DET:['FTW','DET'],GSW:['PHW','SFW','GSW'],HOU:['SDR','HOU'],IND:['IND'],LAC:['BUF','SDC','LAC'],LAL:['MNL','LAL'],MEM:['VAN','MEM'],MIA:['MIA'],MIL:['MIL'],MIN:['MIN'],NOP:['NOH','NOK','NOP'],NYK:['NYK'],OKC:['SEA','OKC'],ORL:['ORL'],PHI:['SYR','PHI'],PHO:['PHO'],POR:['POR'],SAC:['ROC','CIN','KCO','KCK','SAC'],SAS:['SAS'],TOR:['TOR'],UTA:['NOJ','UTA'],WAS:['CHP','CHZ','BAL','CAP','WSB','WAS']};
const ALIAS={GS:'GSW',NO:'NOP',NY:'NYK',SA:'SAS',UTAH:'UTA',WSH:'WAS',PHX:'PHO',BKN:'BRK',CHA:'CHO',NJN:'BRK',NOH:'NOP',SEA:'OKC',MPL:'LAL',MNL:'LAL',PHW:'GSW',SFW:'GSW',SYR:'PHI',STL:'ATL',ROC:'SAC',CIN:'SAC',FTW:'DET',BUF:'LAC',SDR:'HOU',BAL:'WAS',BBU:'WAS',BUL:'WAS',WSB:'WAS',CAP:'WAS',CHH:'CHO',VAN:'MEM',KCK:'SAC',NOJ:'UTA',SDC:'LAC',MLH:'ATL',TRI:'ATL'};
const fr=c=>{c=String(c||'').toUpperCase();if(FR[c])return c;if(ALIAS[c])return ALIAS[c];const A=window.ATLAS_DATA||{};const cur=A.teams&&A.teams[c]&&A.teams[c][1];return cur?(FR[cur]?cur:ALIAS[cur]||cur):c;};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const sea=y=>(y-1)+'–'+String(y).slice(-2);
const pct=(w,l)=>w+l?w/(w+l):0;
const cache={};
async function load(code){if(cache[code])return cache[code];const out=[];await Promise.all(FR[code].map(async c=>{try{const r=await fetch('/api/history?type=encyclopedia&mode=team&code='+c);const j=await r.json();const t=(j.data&&j.data.teams)||j.teams||[];out.push(...t.filter(x=>x.league==='NBA'||x.league==='BAA'));}catch(e){}}));const m=new Map();for(const t of out)m.set(t.season,t);return cache[code]=[...m.values()].sort((a,b)=>a.season-b.season);}

const CSS=`.th{--a:#ff9e7a;--b:#e0609e}.th-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin:14px 0}.th-kpi{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:12px}.th-kpi b{display:block;font:30px/1 var(--display,Anton),sans-serif;color:#ffd9a0}.th-kpi small{color:#a99f87;font-size:11px;letter-spacing:.06em;text-transform:uppercase}
.th-tl{width:100%;height:auto;display:block}.th-tl text{fill:#a99f87;font-size:10px}.th-leg{display:flex;flex-wrap:wrap;gap:12px;font-size:11.5px;color:#c8bda2;margin:6px 0 2px}.th-leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}
.th-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin-top:14px}.th-box{background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:14px}.th-box h4{margin:0 0 8px;font:18px var(--display,Anton),sans-serif;color:#e6d9b8;letter-spacing:.02em}
.th-row{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:13px}.th-row:last-child{border:0}.th-row span:last-child{color:#ffd9a0;font-variant-numeric:tabular-nums;text-align:right}
.th-era{display:flex;flex-wrap:wrap;gap:6px}.th-era span{background:rgba(255,158,122,.1);border:1px solid rgba(255,158,122,.3);border-radius:20px;padding:4px 10px;font-size:12px}
.th-story p{font-size:14px;line-height:1.65;margin:6px 0;color:#e4dac3}.th-story b{color:#ffd9a0}`;
const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

function timeline(rows,titles,finals){
 const W=900,H=230,L=34,R=8,T=14,B=26,n=rows.length,bw=(W-L-R)/n;
 let g='';for(const v of [.25,.5,.75]){const y=T+(1-v)*(H-T-B);g+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,${v===.5?.18:.06})" ${v===.5?'stroke-dasharray="4 4"':''}/><text x="${L-6}" y="${y+3}" text-anchor="end">${v*100}%</text>`;}
 rows.forEach((t,i)=>{const p=pct(t.w,t.l),h=p*(H-T-B),x=L+i*bw,y=H-B-h,ti=titles.has(t.season),fi=finals.has(t.season);
  const col=ti?'#ffd166':fi?'#c77dff':t.playoffs?'#4cc9f0':'#4a4756';
  g+=`<rect x="${(x+bw*.12).toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(1,bw*.76).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${col}" data-tip="<b>${esc(t.name)} · ${sea(t.season)}</b>${t.w}-${t.l} (${(p*100).toFixed(1)}%)${t.srs!=null?' · SRS '+t.srs:''}${ti?' · 🏆 Πρωταθλητής':fi?' · Τελικοί':t.playoffs?' · Playoffs':''}"/>`;
  if(ti)g+=`<text x="${(x+bw/2).toFixed(1)}" y="${(y-3).toFixed(1)}" text-anchor="middle" style="font-size:9px;fill:#ffd166">★</text>`;
  if(t.season%10===0||i===0)g+=`<text x="${(x+bw/2).toFixed(1)}" y="${H-8}" text-anchor="middle">${t.season-1}</text>`;});
 // 5-season rolling line
 let d='';rows.forEach((t,i)=>{const s=rows.slice(Math.max(0,i-4),i+1),p=s.reduce((a,x)=>a+pct(x.w,x.l),0)/s.length;d+=(i?'L':'M')+(L+i*bw+bw/2).toFixed(1)+' '+(T+(1-p)*(H-T-B)).toFixed(1);});
 g+=`<path d="${d}" fill="none" stroke="#ff9e7a" stroke-width="2" opacity=".9"/>`;
 return `<svg class="chart th-tl" viewBox="0 0 ${W} ${H}">${g}</svg><div class="th-leg"><span><i style="background:#ffd166"></i>Πρωτάθλημα</span><span><i style="background:#c77dff"></i>Τελικοί</span><span><i style="background:#4cc9f0"></i>Playoffs</span><span><i style="background:#4a4756"></i>Εκτός playoffs</span><span><i style="background:#ff9e7a;height:3px"></i>Μέσος όρος 5 ετών</span></div>`;
}
function rateLine(rows){
 const W=900,H=200,L=34,R=8,T=12,B=24,ok=rows.filter(t=>t.ortg!=null&&t.drtg!=null);if(ok.length<5)return'';
 const vals=ok.flatMap(t=>[t.ortg,t.drtg]),lo=Math.min(...vals)-1,hi=Math.max(...vals)+1,X=i=>L+i/(ok.length-1)*(W-L-R),Y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
 const path=k=>ok.map((t,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(t[k]).toFixed(1)).join('');
 let g='';for(let i=0;i<=4;i++){const v=lo+(hi-lo)*i/4;g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,.06)"/><text x="${L-6}" y="${Y(v)+3}" text-anchor="end">${v.toFixed(0)}</text>`;}
 ok.forEach((t,i)=>{if(t.season%10===0)g+=`<text x="${X(i)}" y="${H-7}" text-anchor="middle">${t.season-1}</text>`;});
 g+=`<path d="${path('ortg')}" fill="none" stroke="#80ffdb" stroke-width="2"/><path d="${path('drtg')}" fill="none" stroke="#ef476f" stroke-width="2"/>`;
 ok.forEach((t,i)=>{g+=`<circle cx="${X(i)}" cy="${Y(t.ortg)}" r="6" fill="transparent" data-tip="<b>${sea(t.season)}</b>ORtg ${t.ortg} · DRtg ${t.drtg} · Net ${t.net??(t.ortg-t.drtg).toFixed(1)}"/>`;});
 return `<svg class="chart th-tl" viewBox="0 0 ${W} ${H}">${g}</svg><div class="th-leg"><span><i style="background:#80ffdb"></i>Επίθεση (ORtg)</span><span><i style="background:#ef476f"></i>Άμυνα (DRtg, χαμηλότερο = καλύτερο)</span></div>`;
}

async function render(code){
 const host=document.getElementById('team-history');if(!host)return;
 const rows=await load(code);if(!document.getElementById('team-history'))return;
 if(!rows.length){host.innerHTML='<div class="empty">Δεν βρέθηκε ιστορικό για αυτή την ομάδα.</div>';return;}
 const A=window.ATLAS_DATA||{finals:[]},fin=(A.finals||[]).map(f=>({y:+f[0],w:fr(f[1]),l:fr(f[2]),s:f[3],mvp:f[4]}));
 const titles=new Map(fin.filter(f=>f.w===code).map(f=>[f.y,f])),lost=new Map(fin.filter(f=>f.l===code).map(f=>[f.y,f]));
 const finals=new Set([...titles.keys(),...lost.keys()]);
 const W=rows.reduce((a,t)=>a+(t.w||0),0),Lo=rows.reduce((a,t)=>a+(t.l||0),0),po=rows.filter(t=>t.playoffs).length;
 const best=rows.reduce((a,b)=>pct(b.w,b.l)>pct(a.w,a.l)?b:a),worst=rows.reduce((a,b)=>pct(b.w,b.l)<pct(a.w,a.l)?b:a);
 const bySrs=rows.filter(t=>t.srs!=null).sort((a,b)=>b.srs-a.srs).slice(0,5);
 // streaks
 let cur=0,bestStreak=[0,0,0],drought=[0,0,0],dr=0;rows.forEach((t,i)=>{if(t.playoffs){cur++;dr=0;if(cur>bestStreak[0])bestStreak=[cur,rows[i-cur+1].season,t.season];}else{cur=0;dr++;if(dr>drought[0])drought=[dr,rows[i-dr+1].season,t.season];}});
 // eras (names)
 const eras=[];for(const t of rows){const e=eras.at(-1);if(!e||e.name!==t.name)eras.push({name:t.name,from:t.season,to:t.season});else e.to=t.season;}
 // decades
 const dec=new Map();for(const t of rows){const d=Math.floor((t.season-1)/10)*10,a=dec.get(d)||{w:0,l:0,po:0,ti:0,n:0};a.w+=t.w||0;a.l+=t.l||0;a.po+=t.playoffs?1:0;a.ti+=titles.has(t.season)?1:0;a.n++;dec.set(d,a);}
 const decs=[...dec.entries()].sort((a,b)=>a[0]-b[0]),bd=decs.reduce((a,b)=>pct(b[1].w,b[1].l)>pct(a[1].w,a[1].l)?b:a);
 // story
 const lastTitle=[...titles.keys()].sort((a,b)=>b-a)[0],thr=rows.filter(t=>t.three!=null);
 const story=[];
 story.push(`Η franchise παίζει από το <b>${sea(rows[0].season)}</b>${eras.length>1?' και έχει αλλάξει <b>'+(eras.length-1)+'</b> φορές όνομα ή πόλη':''}: <b>${rows.length}</b> σεζόν, ρεκόρ <b>${W}-${Lo}</b> (${(pct(W,Lo)*100).toFixed(1)}%).`);
 story.push(titles.size?`Έχει κατακτήσει <b>${titles.size}</b> ${titles.size===1?'πρωτάθλημα':'πρωταθλήματα'} σε <b>${finals.size}</b> τελικούς· το τελευταίο το <b>${sea(lastTitle)}</b>${A.finals&&titles.get(lastTitle).mvp?' (Finals MVP: '+esc(titles.get(lastTitle).mvp)+')':''}.`:finals.size?`Έχει φτάσει <b>${finals.size}</b> ${finals.size===1?'φορά':'φορές'} στους τελικούς χωρίς να πάρει ακόμα τίτλο.`:'Δεν έχει φτάσει ποτέ ακόμα στους τελικούς.');
 story.push(`Η χρυσή της δεκαετία ήταν τα <b>${bd[0]}s</b> (${(pct(bd[1].w,bd[1].l)*100).toFixed(1)}% νίκες${bd[1].ti?', '+bd[1].ti+' τίτλοι':''}). Καλύτερη σεζόν: <b>${sea(best.season)}</b> με ${best.w}-${best.l}· χειρότερη: <b>${sea(worst.season)}</b> με ${worst.w}-${worst.l}.`);
 if(bestStreak[0]>1)story.push(`Μεγαλύτερο σερί συμμετοχών στα playoffs: <b>${bestStreak[0]}</b> σεζόν (${sea(bestStreak[1])} – ${sea(bestStreak[2])}).${drought[0]>2?' Μεγαλύτερη ξηρασία: <b>'+drought[0]+'</b> σεζόν εκτός ('+sea(drought[1])+' – '+sea(drought[2])+').':''}`);
 if(thr.length>10){const a=thr[0],b=thr.at(-1);story.push(`Το στυλ άλλαξε: το ${(b.three*100).toFixed(0)}% των σουτ είναι πλέον τρίποντα, από ${(a.three*100).toFixed(0)}% το ${sea(a.season)}.`);}
 host.innerHTML=`<div class="th">
  <div class="th-kpis"><div class="th-kpi"><b>${titles.size}</b><small>Πρωταθλήματα</small></div><div class="th-kpi"><b>${finals.size}</b><small>Τελικοί</small></div><div class="th-kpi"><b>${po}</b><small>Playoffs</small></div><div class="th-kpi"><b>${rows.length}</b><small>Σεζόν</small></div><div class="th-kpi"><b>${(pct(W,Lo)*100).toFixed(1)}%</b><small>Νίκες όλων των εποχών</small></div><div class="th-kpi"><b>${W}-${Lo}</b><small>Ρεκόρ</small></div></div>
  <div class="th-story">${story.map(s=>'<p>'+s+'</p>').join('')}</div>
  <h4 style="margin:18px 0 4px;font:20px var(--display,Anton),sans-serif;color:#e6d9b8">Κάθε σεζόν</h4>${timeline(rows,titles,finals)}
  ${rateLine(rows)?'<h4 style="margin:18px 0 4px;font:20px var(--display,Anton),sans-serif;color:#e6d9b8">Επίθεση και άμυνα στον χρόνο</h4>'+rateLine(rows):''}
  <div class="th-grid">
   <div class="th-box"><h4>🏆 Τελικοί</h4>${[...finals].sort((a,b)=>b-a).map(y=>{const t=titles.get(y),l=lost.get(y);return `<div class="th-row"><span>${sea(y)} · ${t?'Νίκη':'Ήττα'} ${esc((t||l).s||'')}</span><span>${t?'🏆':'—'}${t&&t.mvp?' '+esc(t.mvp):''}</span></div>`;}).join('')||'<div class="th-row"><span>Καμία συμμετοχή ακόμα</span><span></span></div>'}</div>
   <div class="th-box"><h4>Κορυφαίες ομάδες (SRS)</h4>${bySrs.map(t=>`<div class="th-row"><span>${sea(t.season)} · ${t.w}-${t.l}${titles.has(t.season)?' 🏆':''}</span><span>${t.srs>0?'+':''}${t.srs}</span></div>`).join('')}</div>
   <div class="th-box"><h4>Ανά δεκαετία</h4>${decs.map(([d,a])=>`<div class="th-row"><span>${d}s · ${a.po}/${a.n} playoffs${a.ti?' · '+'🏆'.repeat(a.ti):''}</span><span>${(pct(a.w,a.l)*100).toFixed(1)}%</span></div>`).join('')}</div>
   <div class="th-box"><h4>Ονόματα & πόλεις</h4><div class="th-era">${eras.map(e=>`<span>${esc(e.name)} · ${e.from-1}–${String(e.to).slice(-2)}</span>`).join('')}</div>${rows.at(-1).arena?'<p style="font-size:12px;color:#a99f87;margin-top:10px">Γήπεδο: '+esc(rows.at(-1).arena)+'</p>':''}</div>
  </div>
  <p style="font-size:11px;color:#8a8494;margin-top:12px">Πηγή: Basketball-Reference (snapshot 1/11/2026) · τελικοί από το αρχείο ATLAS. Η τρέχουσα σεζόν είναι μερική.</p></div>`;
}

function hook(){
 if(typeof V==='undefined'||!V.team||V.team._th)return false;
 const orig=V.team;V.team=async function(q,id){const r=await orig.apply(this,arguments);try{const abbr=(document.querySelector('.phero .logo-big')||{}).src||'';let code=null;const m=abbr.match(/teamlogos\/nba\/500\/([a-z]+)\.png/i);if(m)code=fr(m[1]);if(!code||!FR[code])return r;if(document.getElementById('team-history'))return r;
  const sec=document.createElement('section');sec.className='sec card';sec.innerHTML='<div class="eyebrow">FRANCHISE HISTORY</div><h2 class="h2" style="margin:4px 0 0">Ιστορία ομάδας</h2><div id="team-history"><div class="empty">Φόρτωση ιστορικού…</div></div>';
  const anchor=document.getElementById('sf-team-embed')||document.querySelector('.phero');anchor?anchor.after(sec):document.getElementById('view').append(sec);render(code);}catch(e){console.warn('team history',e);}return r;};V.team._th=1;return true;}
if(!hook())document.addEventListener('DOMContentLoaded',hook);
})();
