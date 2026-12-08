
'use strict';
const n=x=>x==null||x===''||x==='NA'||!Number.isFinite(Number(x))?null:Number(x);
const key=x=>[x.player_id,x.season,x.lg].join('|');
const agg=x=>/^(TOT|[2-9]\d?TM)$/.test(x.team||'');
const div=(a,b)=>a!==null&&b>0?a/b:null;
const round=x=>x===null?null:Math.round(x*1000)/1000;
const terms={pts:1,fg:.4,fga:-.7,ft:-.4,fta:-.4,orb:.7,drb:.3,stl:1,ast:.7,blk:.7,pf:-.4,tov:-1};
// FT term is -0.4*(FTA-FT).
terms.ft=.4;
function build(d,advanced,collapse){
 const byTeam=new Map(d.teams.map(t=>[[t.season,t.league,t.code].join('|'),t])),max=new Map(),stints=new Map(),adv=new Map(),avg=new Map();
 for(const t of d.teams){const k=t.season+'|'+t.league;max.set(k,Math.max(max.get(k)||0,(t.w||0)+(t.l||0)));}
 for(const r of d.all){if(!agg(r)){const k=key(r);if(!stints.has(k))stints.set(k,[]);stints.get(k).push(r);}}
 for(const a of advanced){if(a.lg!=='NBA'&&a.lg!=='BAA')continue;const k=key(a);if(!adv.has(k))adv.set(k,[]);adv.get(k).push(a);}
 const raw=collapse(d.all).map(r=>{
  const g=n(r.g),k=key(r),a=adv.get(k)||[],ar=a.find(agg)||(a.length===1?a[0]:null),stats=Object.keys(terms),gs=g>0&&stats.every(s=>n(r[s])!==null)?stats.reduce((v,s)=>v+terms[s]*n(r[s]),0)/g:null;
  const seasonKey=r.season+'|'+r.lg,ref=avg.get(seasonKey)||[0,0];if(gs!==null){ref[0]+=gs*g;ref[1]+=g;avg.set(seasonKey,ref);}
  let w=0,weight=0;const ss=stints.get(k)||[];for(const s of ss){const t=byTeam.get([s.season,s.lg,s.team].join('|')),games=n(s.g);if(t&&t.w!==null&&t.l!==null&&t.w+t.l>0&&games>0){w+=games*t.w/(t.w+t.l);weight+=games;}}
  return {r,g,gs,seasonKey,bpm:n(ar?.bpm),wp:weight===g&&g>0?w/weight:null,share:div(g,max.get(seasonKey)),ppg:div(n(r.pts),g),mpg:div(n(r.mp),g),fg:div(n(r.fg),n(r.fga)),ts:n(ar?.ts_percent),per:n(ar?.per),ws:n(ar?.ws_48),rpg:div(n(r.trb),g),apg:div(n(r.ast),g),spg:div(n(r.stl),g),bpg:div(n(r.blk),g),tpm:div(n(r.x3p),g),tpp:div(n(r.x3p),n(r.x3pa)),ftp:div(n(r.ft),n(r.fta)),age:n(r.age),usg:n(ar?.usg_percent),vorp:n(ar?.vorp),wst:n(ar?.ws),obpm:n(ar?.obpm),dbpm:n(ar?.dbpm),tpar:n(ar?.x3p_ar)};
 });
 return raw.map(x=>{const r=x.r,b=avg.get(x.seasonKey),mean=b&&b[1]>0?b[0]/b[1]:null;return [r.player_id,r.player,n(r.season),r.pos,r.team,x.g,round(x.mpg),round(x.share),round(x.bpm),round(x.gs),x.gs!==null&&mean>0?round(10*x.gs/mean):null,round(x.wp),round(x.ppg),round(x.fg),round(x.ts),round(x.per),round(x.ws),round(x.rpg),round(x.apg),round(x.spg),round(x.bpg),round(x.tpm),round(x.tpp),round(x.ftp),x.age,round(x.usg),round(x.vorp),round(x.wst),round(x.obpm),round(x.dbpm),round(x.tpar)];});
}
module.exports={build};
