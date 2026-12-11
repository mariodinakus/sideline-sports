/* ATLAS Courtside — actual feed values only; derived box-score metrics labelled. */
(()=>{
'use strict';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=v=>{if(v===null||v===undefined||String(v).trim()===''||typeof v==='boolean')return null;const x=Number(String(v).replace(/,/g,'').replace(/%$/,''));return Number.isFinite(x)?x:null};
const F=(v,d=1,s='')=>N(v)===null?'—':Number(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})+s;
const pick=(o,...keys)=>{for(const k of keys){const x=N(o?.[k]);if(x!==null)return x}return null};
const ratio=(a,b,k=1)=>a!==null&&b!==null&&b>0?k*a/b:null;
const calc=(fn,...v)=>v.every(x=>x!==null&&Number.isFinite(x))?fn(...v):null;
const pct=(v)=>v===null?null:v*100;
const tile=(label,v,d=1,s='',sub='')=>'<div class="ac-tile"><small>'+E(label)+'</small><strong>'+F(v,d,s)+'</strong>'+(sub?'<span>'+E(sub)+'</span>':'')+'</div>';
const head=(k,t,sub)=>'<div class="sec-h ac-head"><div><div class="eyebrow">'+E(k)+'</div><h2 class="h2">'+E(t)+'</h2></div><small class="muted">'+E(sub||'')+'</small></div>';
const sum=(a,b)=>calc((x,y)=>x+y,a,b);
const shooting=(a,t)=>{let fg=pick(t,'fieldGoalsMade','totalFieldGoalsMade'),fa=pick(t,'fieldGoalsAttempted','totalFieldGoalsAttempted'),three=pick(t,'threePointFieldGoalsMade','threePointFieldGoalsMadeTotal'),fta=pick(t,'freeThrowsAttempted','totalFreeThrowsAttempted'),pts=pick(t,'points','totalPoints');
return {ts:ratio(pts,calc((x,y)=>2*(x+.44*y),fa,fta),100),efg:ratio(calc((x,y)=>x+.5*y,fg,three),fa,100),astTo:ratio(pick(t,'assists','totalAssists'),pick(t,'turnovers','totalTurnovers'))}};
function career(d,peak,rings){
 const hero=document.querySelector('.phero .txt'),anchor=hero?.querySelector('.stats-row');if(!anchor||document.getElementById('ac-career'))return;
 const panel=document.createElement('section');panel.id='ac-career';panel.className='ac-career';anchor.before(panel);
 let mode='regular';
 function render(){
  const r=d[mode]||{},a=r.careerAverages||{},t=r.careerTotals||{},s=shooting(a,t),gp=pick(t,'gamesPlayed','games')??pick(a,'gamesPlayed','games');
  panel.innerHTML='<div class="ac-career-head"><div class="eyebrow">CAREER OVERVIEW</div><div class="ac-tabs"><button type="button" data-mode="regular" aria-pressed="'+(mode==='regular')+'">Κανονική περίοδος</button><button type="button" data-mode="playoffs" aria-pressed="'+(mode==='playoffs')+'">Playoffs</button></div></div>'+
  '<div class="stats-row ac-core">'+[['PTS / αγ.',pick(a,'avgPoints'),1],['REB / αγ.',pick(a,'avgRebounds'),1],['AST / αγ.',pick(a,'avgAssists'),1],['Αγώνες',gp,0]].map(([l,v,z])=>'<div class="st"><b>'+F(v,z)+'</b><small>'+E(l)+'</small></div>').join('')+'</div>'+
  '<div class="ac-career-line"><span><b>'+F(pick(t,'points','totalPoints'),0)+'</b> πόντοι</span><span><b>'+F(pick(t,'rebounds','totalRebounds'),0)+'</b> ριμπάουντ</span><span><b>'+F(pick(t,'assists','totalAssists'),0)+'</b> ασίστ</span></div>'+
  '<details class="ac-more"><summary>Όλα τα στατιστικά καριέρας</summary><div class="ac-grid ac-extra">'+tile('Σεζόν',pick(r,'yearCount'),0)+tile('SPG',pick(a,'avgSteals'))+tile('BPG',pick(a,'avgBlocks'))+tile('MPG',pick(a,'avgMinutes'))+tile('FG%',pick(a,'fieldGoalPct'),1,'%')+tile('3P%',pick(a,'threePointFieldGoalPct'),1,'%')+tile('FT%',pick(a,'freeThrowPct'),1,'%')+tile('TS%',s.ts,1,'%')+tile('eFG%',s.efg,1,'%')+tile('AST/TO',s.astTo,2)+'</div></details>'+
  '<div class="ac-note">'+(mode==='regular'&&peak?'Peak scoring: '+E(peak.seasonLabel)+' · '+F(pick(peak.stats,'avgPoints'))+' PPG · ':'')+'ESPN career totals · — = unavailable</div>';
  panel.querySelectorAll('button').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;render()});
 }
 render();anchor.insertAdjacentHTML('beforebegin','<div class="eyebrow ac-current">ΤΡΕΧΟΥΣΑ / ΤΕΛΕΥΤΑΙΑ ΣΕΖΟΝ</div>');
}
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function box(d,id){
 const item=(d.teamStats||[]).find(x=>String(x.team?.id)===String(id));
 const map=new Map();(item?.statistics||[]).forEach(s=>{map.set(norm(s.name),s.value);map.set(norm(s.label),s.value)});
 const read=(...keys)=>{for(const k of keys){const v=map.get(norm(k));if(v!=null)return v}return null};
 const pair=(...k)=>{const m=String(read(...k)||'').match(/^(\d+)\s*[-/]\s*(\d+)$/);return m?[+m[1],+m[2]]:[null,null]};
 const num=(...keys)=>N(read(...keys));
 const [fgm,fga]=pair('fieldGoalsMade-fieldGoalsAttempted','FG','fieldGoals');
 const [tpm,tpa]=pair('threePointFieldGoalsMade-threePointFieldGoalsAttempted','3PT','threePointFieldGoals');
 const [ftm,fta]=pair('freeThrowsMade-freeThrowsAttempted','FT','freeThrows');
 const orb=num('offensiveRebounds','OREB'),drb=num('defensiveRebounds','DREB'),to=num('totalTurnovers','turnovers','TO');
 return {fgm,fga,tpm,tpa,ftm,fta,orb,drb,to,reb:num('totalRebounds','rebounds','REB'),ast:num('assists','AST'),stl:num('steals','STL'),blk:num('blocks','BLK'),paint:num('pointsInPaint'),fast:num('fastBreakPoints'),offto:num('turnoverPoints','pointsOffTurnovers'),second:num('secondChancePoints'),bench:num('benchPoints'),fouls:num('fouls','personalFouls'),lead:num('largestLead'),poss:calc((a,b,c,e)=>a-b+c+.44*e,fga,orb,to,fta)};
}
function score(d,id){const c=d.header?.competitions?.[0]?.competitors?.find(x=>String(x.team?.id)===String(id));return N(c?.score)}
function gameMetrics(x,y,p,opp){
 const pos=x.poss!==null&&y.poss!==null?(x.poss+y.poss)/2:null;
 const o=ratio(p,pos,100),def=ratio(opp,pos,100);
 return {pts:p,ortg:o,drtg:def,net:calc((a,b)=>a-b,o,def),ts:ratio(p,calc((a,b)=>2*(a+.44*b),x.fga,x.fta),100),efg:ratio(calc((a,b)=>a+.5*b,x.fgm,x.tpm),x.fga,100),fg:ratio(x.fgm,x.fga,100),three:ratio(x.tpm,x.tpa,100),ft:ratio(x.ftm,x.fta,100),tov:ratio(x.to,calc((a,b,c)=>a+.44*b+c,x.fga,x.fta,x.to),100),orb:ratio(x.orb,sum(x.orb,y.drb),100),drb:ratio(x.drb,sum(y.orb,x.drb),100),ftr:ratio(x.ftm,x.fga),astTo:ratio(x.ast,x.to),poss:pos,...Object.fromEntries(['reb','ast','stl','blk','paint','fast','offto','second','bench','fouls','lead','to','fga','tpa','fta'].map(k=>[k,x[k]]))};
}
const groups=[
 ['Βασικά',[['pts','Πόντοι',1,'',0],['fg','FG%',1,'%'],['three','3P%',1,'%'],['ft','FT%',1,'%'],['reb','Ριμπάουντ',1,'',0],['ast','Ασίστ',1,'',0],['to','Λάθη',-1,'',0],['stl','Κλεψίματα',1,'',0],['blk','Τάπες',1,'',0],['paint','Πόντοι ρακέτας',1,'',0],['bench','Πόντοι πάγκου',1,'',0]]],
 ['Efficiency',[['ortg','Επιθετικό rating',1],['drtg','Αμυντικό rating',-1],['net','Net rating',1],['ts','True shooting %',1,'%'],['efg','Effective FG %',1,'%'],['poss','Κατοχές (εκτίμηση)',0]]],
 ['Four factors',[['efg','eFG%',1,'%'],['tov','Λάθη %',-1,'%'],['orb','Επιθ. ριμπάουντ %',1,'%'],['ftr','Βολές / σουτ',1,'',3]]],
 ['Σουτ & έλεγχος',[['fg','FG%',1,'%'],['three','3P%',1,'%'],['ft','FT%',1,'%'],['fga','FGA',0],['tpa','3PA',0],['fta','FTA',0],['astTo','AST / TO',1,'',2],['drb','Αμυντ. ριμπάουντ %',1,'%'],['reb','Ριμπάουντ',1],['ast','Ασίστ',1],['to','Λάθη',-1],['stl','Κλεψίματα',1],['blk','Τάπες',1],['fouls','Φάουλ',-1]]],
 ['Ροή αγώνα',[['paint','Πόντοι στη ρακέτα',1],['fast','Πόντοι αιφνιδιασμού',1],['offto','Πόντοι από λάθη',1],['second','Πόντοι 2ης ευκαιρίας',1],['bench','Πόντοι πάγκου',1],['lead','Μεγαλύτερη διαφορά',1]]]
];
function cmpData(k,a,b){const [key,label,dir,suffix='',digits=1]=k,x=a[key]??null,y=b[key]??null;if(x===null||y===null)return null;const same=x===y;const aw=!same&&dir!==0&&(dir>0?x>y:x<y),hw=!same&&dir!==0&&!aw;const rel=Math.abs(x-y)/Math.max(Math.abs(x),Math.abs(y),1);return{key,label,dir,suffix,digits,x,y,aw,hw,rel}}
function compare(k,a,b,T){
 const [key,label,dir,suffix='',digits=1]=k,x=a[key]??null,y=b[key]??null;
 if(x===null&&y===null)return '';
 const c=cmpData(k,a,b)||{aw:false,hw:false};const tot=Math.abs(x||0)+Math.abs(y||0)||1;
 const share=dir<0?Math.abs(y||0)/tot:Math.abs(x||0)/tot; /* μερίδιο «υπεροχής» του away */
 const pa=Math.round(50+ (share-.5)*100),diff=x!==null&&y!==null?Math.abs(x-y):null;
 const tag=(c.aw||c.hw)&&diff!==null?'<em class="ac-edge" style="--tc:'+(c.aw?T.ac:T.hc)+'">▲ '+E(c.aw?T.aa:T.ha)+' '+(diff<10&&digits>0?F(diff,digits,suffix):F(diff,digits===0?0:(diff>=10?0:1),suffix))+'</em>':'<em class="ac-edge ac-even">'+(dir===0?'':'ισοπαλία')+'</em>';
 return '<div class="ac-compare ac-v2'+(c.aw?' aw':c.hw?' hw':'')+'" style="--ac:'+T.ac+';--hc:'+T.hc+'"><strong class="'+(c.aw?'ac-win':'')+'">'+F(x,digits,suffix)+'</strong><span>'+E(label)+tag+'</span><strong class="'+(c.hw?'ac-win':'')+'">'+F(y,digits,suffix)+'</strong><div class="ac-tug">'+(dir===0?'<i class="n" style="left:0;width:100%"></i>':'<i class="a" style="width:'+pa+'%"></i><i class="h" style="width:'+(100-pa)+'%"></i>')+'<b style="left:50%"></b></div></div>';
}
function scorecard(rows,T){
 const r=rows.filter(Boolean),wa=r.filter(x=>x.aw).length,wh=r.filter(x=>x.hw).length,n=wa+wh;if(!n)return '';
 const lead=wa===wh?null:wa>wh?'a':'h',big=Math.max(wa,wh),name=lead==='a'?T.an:T.hn;
 const verdict=!lead?'Μοιρασμένο ματς: '+wa+'–'+wh+' στους δείκτες':(big/n>=.65?'Οι '+E(name)+' κυριάρχησαν':big/n>=.58?'Οι '+E(name)+' ήταν καλύτεροι':'Οι '+E(name)+' είχαν το μικρό πάνω χέρι')+': καλύτεροι σε <b>'+big+'</b> από '+n+' δείκτες';
 const skip=new Set(['lead','poss','fga','tpa','fta','pts','net','ortg','drtg']);const edges=r.filter(x=>(x.aw||x.hw)&&!skip.has(x.key)).sort((p,q)=>q.rel-p.rel).slice(0,3);
 const fmt=(v,x)=>F(v,x.digits,x.suffix);
 return '<div class="ac-score" style="--ac:'+T.ac+';--hc:'+T.hc+'"><small class="ac-sc-lbl">Σε όλους τους δείκτες του ματς</small><div class="ac-score-top"><div class="ac-sc-team a'+(lead==='a'?' lead':'')+'"><img src="'+E(T.al)+'" alt=""><b>'+wa+'</b></div><div class="ac-sc-mid"><div class="ac-sc-bar"><i class="a" style="width:'+(wa/n*100)+'%"></i><i class="h" style="width:'+(wh/n*100)+'%"></i></div><p>'+verdict+'</p></div><div class="ac-sc-team h'+(lead==='h'?' lead':'')+'"><b>'+wh+'</b><img src="'+E(T.hl)+'" alt=""></div></div>'+
 (edges.length?'<div class="ac-keys"><small>Πού έκρινε το ματς</small><div>'+edges.map(x=>{const A=x.aw;return '<div class="ac-key" style="--tc:'+(A?T.ac:T.hc)+'"><img src="'+E(A?T.al:T.hl)+'" alt=""><span><b>'+E(A?T.aa:T.ha)+' καλύτερη '+(x.dir<0?'(λιγότερα) ':'')+'στο '+E(x.label)+'</b><small>'+fmt(A?x.x:x.y,x)+' έναντι '+fmt(A?x.y:x.x,x)+'</small></span></div>'}).join('')+'</div></div>':'')+'</div>';
}
function probability(d,h,a){
 const p=(d.winProbability||[]).map(x=>N(x.homeWinPercentage)).filter(x=>x!==null&&x>=0&&x<=1);if(!p.length)return '';
 const last=p.at(-1),x=p.map((v,i)=>(12+296*i/Math.max(1,p.length-1)).toFixed(1)+','+(88-76*v).toFixed(1)).join(' ');
 const shift=p.length>1?100*(last-p[Math.max(0,p.length-11)]):null;
 return '<div class="ac-prob"><div><b>'+E(a.abbr)+' '+F(100*(1-last),0,'%')+'</b><span>WIN PROBABILITY · ESPN</span><b>'+E(h.abbr)+' '+F(100*last,0,'%')+'</b></div><div class="ac-split"><i style="width:'+100*(1-last)+'%"></i></div><svg viewBox="0 0 320 100" role="img" aria-label="Home win probability history"><path d="M12 50H308" stroke="currentColor" opacity=".25" stroke-dasharray="4 4"/><polyline points="'+x+'" fill="none" stroke="var(--ice,#76cffb)" stroke-width="2.5" stroke-linejoin="round"/></svg><small>'+E(h.abbr)+' probability change over last 10 observations: '+(shift===null?'—':(shift>0?'+':'')+F(shift,1,' pp'))+'</small></div>';
}
function periods(d,a,h){
 const x=d.periods?.find(p=>p.homeAway==='away')?.linescores||[],y=d.periods?.find(p=>p.homeAway==='home')?.linescores||[];
 const rows=x.map((p,i)=>{const av=N(p.points),hv=N(y[i]?.points);if(av===null||hv===null)return '';const diff=av-hv;return '<div class="ac-period"><span>'+E(p.period>4?'OT'+(p.period-4):'Q'+p.period)+'</span><b>'+av+' : '+hv+'</b><small>'+E(diff===0?'Even':(diff>0?a.abbr:h.abbr)+' +'+Math.abs(diff))+'</small></div>'}).join('');
 return rows?'<div class="ac-periods">'+rows+'</div>':'';
}
function boxRows(d){
 const out=[];(d.players||[]).forEach(t=>{(t.groups||[]).slice(0,1).forEach(g=>{const L=g.labels||[],ix=k=>L.indexOf(k);const get=(r,k)=>{const i=ix(k);return i<0?null:r.stats?.[i]};
  (g.athletes||[]).forEach(r=>{if(!r.athlete?.id)return;const num=k=>N(get(r,k));const pr=k=>{const m=String(get(r,k)||'').match(/^(\d+)-(\d+)$/);return m?[+m[1],+m[2]]:null};
   const p=num('PTS'),reb=num('REB'),ast=num('AST');if(p===null||reb===null||ast===null)return;
   const fg=pr('FG'),ft=pr('FT'),tp=pr('3PT'),min=num('MIN'),pm=N(String(get(r,'+/-')??'').replace('+','')),to=num('TO'),stl=num('STL'),blk=num('BLK');
   const tsa=fg&&ft?2*(fg[1]+.44*ft[1]):null,ts=tsa?p/tsa*100:null;
   out.push({a:r.athlete,team:t.team,t:t.team?.abbr,p,reb,ast,min,pm,to,stl,blk,fg,tp,ft,ts,starter:r.starter,pra:p+reb+ast})})})});
 return out;
}
function impact(d){
 const list=boxRows(d);if(!list.length)return '';
 const teams=[...new Set(list.map(x=>x.t))];
 const card=x=>'<a href="#/player/'+E(x.a.id)+'"><img src="https://a.espncdn.com/i/headshots/nba/players/full/'+E(x.a.id)+'.png" alt="" loading="lazy"><div><b>'+E(x.a.name)+'</b><small>'+x.p+' ΠΟΝ · '+x.reb+' ΡΙΜ · '+x.ast+' ΑΣ'+(x.fg?' · '+x.fg[0]+'/'+x.fg[1]+' σουτ':'')+(x.pm!==null?' · <span class="'+(x.pm>0?'good':x.pm<0?'bad':'')+'">'+(x.pm>0?'+':'')+x.pm+'</span>':'')+'</small></div><strong>'+x.pra+' <small>PRA</small></strong></a>';
 return '<div class="ac-impact-teams">'+teams.map(t=>'<div><div class="ac-it-h">'+E(t)+'</div><div class="ac-impact">'+list.filter(x=>x.t===t).sort((a,b)=>b.pra-a.pra).slice(0,6).map(card).join('')+'</div></div>').join('')+'</div>';
}
function eyeTest(d){
 const L=boxRows(d).filter(x=>(x.min??0)>=12);if(L.length<6)return '';
 const items=[];
 // άδειοι πόντοι: πολλοί πόντοι, κακή ευστοχία ή αρνητικό +/-
 const empty=L.filter(x=>x.p>=18&&((x.ts!==null&&x.ts<50)||(x.pm!==null&&x.pm<=-10))).sort((a,b)=>(a.ts??99)-(b.ts??99))[0];
 if(empty)items.push({ic:'🎈',k:'Άδειοι πόντοι',x:empty,txt:'Οι '+empty.p+' πόντοι φαίνονται ωραία, αλλά '+(empty.ts!==null&&empty.ts<50?'με '+empty.fg[0]+'/'+empty.fg[1]+' σουτ (TS '+empty.ts.toFixed(0)+'%)':'')+(empty.pm!==null&&empty.pm<0?(empty.ts!==null&&empty.ts<50?' και ':'')+'η ομάδα του ήταν '+empty.pm+' όσο έπαιζε':'')+'.'});
 // αθόρυβος ήρωας: λίγοι πόντοι, κορυφαίο +/- ή πολλά stocks/ασίστ
 const quiet=L.filter(x=>x.p<=12&&((x.pm??-99)>=8||(x.stl??0)+(x.blk??0)>=4||(x.ast??0)>=8)).sort((a,b)=>((b.pm??0)+3*((b.stl??0)+(b.blk??0))+b.ast)-((a.pm??0)+3*((a.stl??0)+(a.blk??0))+a.ast))[0];
 if(quiet)items.push({ic:'🕶️',k:'Ο αθόρυβος ήρωας',x:quiet,txt:'Μόνο '+quiet.p+' πόντοι, αλλά '+[quiet.pm!==null&&quiet.pm>0?'+'+quiet.pm+' όσο ήταν στο παρκέ':'',(quiet.stl??0)+(quiet.blk??0)>=3?[quiet.stl?quiet.stl+(quiet.stl===1?' κλέψιμο':' κλεψίματα'):'',quiet.blk?quiet.blk+(quiet.blk===1?' τάπα':' τάπες'):''].filter(Boolean).join(' και '):'',quiet.ast>=6?quiet.ast+' ασίστ':'',quiet.reb>=9?quiet.reb+' ριμπάουντ':''].filter(Boolean).join(', ')+'.'});
 // σούπερ αποδοτικός
 const eff=L.filter(x=>x.p>=15&&x.ts!==null&&x.ts>=68).sort((a,b)=>b.ts-a.ts)[0];
 if(eff&&eff!==quiet)items.push({ic:'🎯',k:'Χειρουργική ακρίβεια',x:eff,txt:eff.p+' πόντοι με '+eff.fg[0]+'/'+eff.fg[1]+' σουτ'+(eff.tp&&eff.tp[0]>=3?' ('+eff.tp[0]+'/'+eff.tp[1]+' τρίποντα)':'')+', TS '+eff.ts.toFixed(0)+'%.'});
 // λάθη που κόστισαν
 const care=L.filter(x=>(x.to??0)>=5).sort((a,b)=>b.to-a.to)[0];
 if(care)items.push({ic:'🧯',k:'Τα λάθη κόστισαν',x:care,txt:care.to+' λάθη'+(care.pm!==null&&care.pm<0?' και '+care.pm+' στο +/-':'')+'.'});
 // ο καλύτερος +/- του ματς
 const best=L.filter(x=>x.pm!==null).sort((a,b)=>b.pm-a.pm)[0];
 if(best&&!items.some(i=>i.x===best))items.push({ic:'📈',k:'Κορυφαίο +/-',x:best,txt:'+'+best.pm+' σε '+(best.min??'—')+' λεπτά, με '+best.p+' πόντους.'});
 if(!items.length)return '';
 return '<div class="ac-eye"><div class="ac-eye-h"><b>Eye test vs Box score</b><small>Τι κρύβουν τα νούμερα πέρα από τους πόντους</small></div><div class="ac-eye-grid">'+items.slice(0,4).map(i=>'<a class="ac-eye-c" href="#/player/'+E(i.x.a.id)+'"><span class="ac-eye-k">'+i.ic+' '+E(i.k)+'</span><span class="ac-eye-p"><img src="https://a.espncdn.com/i/headshots/nba/players/full/'+E(i.x.a.id)+'.png" alt="" loading="lazy"><b>'+E(i.x.a.name)+'<small>'+E(i.x.t)+'</small></b></span><p>'+i.txt+'</p></a>').join('')+'</div></div>';
}

function game(c){
 const anchor=document.getElementById('game-insight');if(!anchor||document.getElementById('ac-game'))return;
 const old=document.getElementById('ac-existing-compare');
 const el=document.createElement('section');el.id='ac-game';el.className='card ac-panel ac-game-panel';
 if(old)old.replaceWith(el);else {const feed=document.getElementById('atlas-play-feed')?.closest('section');if(feed)feed.before(el);else anchor.append(el)}
 let timer=null,active=c.state,mode=0,last=c.d,stamp=null,failed=false;
 const on=()=>el.isConnected&&c.token();
 function paint(){if(!on())return;
  const a=c.a,h=c.h,d=last,pa=score(d,a.id),ph=score(d,h.id),x=gameMetrics(box(d,a.id),box(d,h.id),pa,ph),y=gameMetrics(box(d,h.id),box(d,a.id),ph,pa);
  const tc=id=>{const t=(d.header?.competitions?.[0]?.competitors||[]).find(q=>String(q.team?.id)===String(id))?.team;const col=t?.color&&t.color!=='000000'&&t.color!=='ffffff'?'#'+t.color:null;return col},T={aa:a.abbr,ha:h.abbr,an:a.name||a.abbr,hn:h.name||h.abbr,al:a.logo,hl:h.logo,ac:'color-mix(in srgb,'+(tc(a.id)||'#7cc4ff')+' 70%,#fff 30%)',hc:'color-mix(in srgb,'+(tc(h.id)||'#ff8a3d')+' 70%,#fff 30%)'};
  const rows=groups[mode][1].map(k=>compare(k,x,y,T)).join(''),sc=scorecard((()=>{const seen=new Set();return groups.flatMap(g=>g[1]).filter(k=>!seen.has(k[0])&&seen.add(k[0])).map(k=>cmpData(k,x,y))})(),T),best=groups[1][1].filter(k=>['ortg','ts','efg'].includes(k[0])).map(k=>({k,x:x[k[0]],y:y[k[0]]})).filter(k=>k.x!==null&&k.y!==null&&k.x!==k.y).sort((a,b)=>Math.abs(b.x-b.y)-Math.abs(a.x-a.y))[0];
  el.innerHTML='<div class="sec-h ac-head"><div><div class="eyebrow">MATCH DNA</div><h3 class="h3">Σύγκριση ομάδων</h3></div><small class="muted">'+(active==='in'?'LIVE · ενημέρωση 30″':active==='post'?'Τελικό':'Πριν τον αγώνα')+(failed?' · παλιότερα δεδομένα':'')+'</small></div>'+
  '<div class="ix-mhead ac-match-head"><a href="#/team/'+E(a.id)+'"><img src="'+E(a.logo)+'" alt=""><b>'+E(a.abbr)+'</b></a><span class="lbl">VS</span><a href="#/team/'+E(h.id)+'"><img src="'+E(h.logo)+'" alt=""><b>'+E(h.abbr)+'</b></a></div>'+
  (best?'<div class="ac-observation"><b>'+E(best.x>best.y?a.abbr:h.abbr)+'</b> υπερέχει σε '+E(best.k[1])+' · '+F(Math.abs(best.x-best.y),1)+(best.k[3]?' π.μ.':'')+'</div>':'')+
  sc+'<div class="ac-tabs ac-game-tabs">'+groups.map((g,i)=>'<button type="button" data-i="'+i+'" aria-pressed="'+(mode===i)+'">'+E(g[0])+'</button>').join('')+'</div><div class="ac-comphead"><b>'+E(a.abbr)+'</b><span>TEAM COMPARISON</span><b>'+E(h.abbr)+'</b></div>'+
  (rows||'<p class="ac-note">No team box-score data yet.</p>')+
  eyeTest(d)+(mode===0&&impact(d)?'<details class="ac-more" open><summary>Οι κορυφαίοι κάθε ομάδας · PRA</summary>'+impact(d)+'</details>':'')+
  '<p class="ac-note">ESPN team box score (unofficial). Ratings use estimated shared possessions; FT rate = FTM/FGA. Missing fields stay blank. PRA = points + rebounds + assists; not an impact model. '+(stamp?'Updated '+E(stamp.toLocaleTimeString('el-GR')):'')+'</p>';
  el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{mode=+b.dataset.i;paint()});
  const wp=(d.winProbability||[]).filter(p=>N(p.homeWinPercentage)!==null&&p.homeWinPercentage>=0&&p.homeWinPercentage<=1);
  if(wp.length>5&&c.chart){let host=document.getElementById('ac-native-wp');if(!host){host=document.createElement('section');host.id='ac-native-wp';host.className='sec card';anchor.after(host)}host.innerHTML='<div class="lbl">Win probability (ESPN) · '+E(h.abbr)+'</div>'+c.chart(wp);}
  if(stamp){const hero=document.querySelector('.hero .h1');if(hero&&pa!==null&&ph!==null)hero.innerHTML=F(pa,0)+'<span class="dim"> : </span>'+F(ph,0);const pill=document.querySelector('.hero .pill');if(pill){const st=d.header?.competitions?.[0]?.status?.type||{};pill.textContent=st.detail||st.shortDetail||'';pill.classList.toggle('live',active==='in')}}

 }
 async function refresh(){if(!on())return;if(document.hidden){timer=setTimeout(refresh,30000);return}try{const r=await fetch('/api/data?type=game&id='+encodeURIComponent(c.id),{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(!j.data)throw Error('Missing data');if(!on())return;last=j.data;active=last.header?.competitions?.[0]?.status?.type?.state||active;stamp=new Date(j.updatedAt||Date.now());failed=false}catch{failed=true}if(!on())return;paint();if(active==='in'||active==='pre')timer=setTimeout(refresh,30000)}
 paint();if(active==='in'||active==='pre')timer=setTimeout(refresh,30000);
}
const seasonFields=[['net','Net rating',1],['ortg','Επιθετικό rating',1],['drtg','Αμυντικό rating',-1],['pace','Pace',0],['efg','eFG%',1,100,'%'],['tovPct','Λάθη %',-1,100,'%'],['orbPct','OREB%',1,100,'%'],['drbPct','DREB%',1,100,'%'],['ftr','FTM / FGA',1,1,'',3],['oefg','Opponent eFG%',-1,100,'%'],['otovPct','Opponent TOV%',1,100,'%'],['oftr','Opponent FTM / FGA',-1,1,'',3],['tpPct','3P%',1,100,'%'],['tpaPg','3PA / game',0],['opp3Pct','Opponent 3P%',-1,100,'%'],['opp3paPg','Opponent 3PA / game',0],['ppg','Points / game',1],['oppg','Opponent points / game',-1],['margin','Margin / game',1],['closePct','Close-game win %',1,100,'%']];
const seValue=(x,k)=>k==='net'?calc((a,b)=>a-b,N(x.ortg),N(x.drtg)):k==='closePct'?ratio(N(x.closeW),sum(N(x.closeW),N(x.closeL))):N(x[k]);
async function team(id,promise,valid){
 const anchor=document.getElementById('team-schedule')?.closest('section');if(!anchor)return;
 const el=document.createElement('section');el.id='ac-team';el.className='sec card ac-panel';anchor.before(el);el.innerHTML=head('TEAM ANALYTICS','Advanced dashboard','Loading');
 const s=await promise;if(!valid()||!el.isConnected)return;const list=s?.teams||[],x=list.find(t=>String(t.id)===String(id));if(!x){el.innerHTML=head('TEAM ANALYTICS','Advanced dashboard','Unavailable');return}
 const vals=(k)=>list.map(t=>seValue(t,k)).filter(v=>v!==null);
 const rows=seasonFields.map(([k,l,dir,m=1,suffix='',digits=1])=>{const v=seValue(x,k),a=vals(k),mean=a.length?a.reduce((q,w)=>q+w,0)/a.length:null,rank=dir&&v!==null?1+a.filter(y=>dir>0?y>v:y<v).length:null;return tile(l,v===null?null:v*m,digits,suffix,(rank?'#'+rank+'/'+a.length+' · ':'')+'NBA avg '+F(mean===null?null:mean*m,digits,suffix))}).join('');
 const form=(x.log||[]).slice(-10),max=Math.max(1,...form.map(g=>Math.abs(N(g.m)||0)));
 el.innerHTML=head('TEAM ANALYTICS','Advanced dashboard',E(s.season||'')+' · '+(x.boxGames??'—')+'/'+(x.g??'—')+' box scores')+'<div class="ac-grid ac-team-grid">'+rows+'</div>'+
 (form.length?'<h3 class="ac-subtitle">Last '+form.length+' games · point differential</h3><div class="ac-form">'+form.map(g=>'<a href="#/game/'+E(g.id)+'" title="'+E(g.date)+'"><b class="'+(g.m>0?'ac-win':'')+'">'+(g.m>0?'+':'')+F(N(g.m),0)+'</b><i style="height:'+Math.max(4,Math.abs(g.m)/max*45)+'px;background:'+(g.m>0?'var(--good)':'var(--bad)')+'"></i><small>'+E(g.opp)+'</small></a>').join('')+'</div>':'')+
 '<div class="ac-team-meta"><b>Ρεκόρ '+E(x.w??'—')+'–'+E(x.l??'—')+'</b><span>Αναμενόμενες νίκες '+F(N(x.pythW))+' · Luck index '+F(N(x.luckWins))+' · Κλειστοί αγώνες '+E(x.closeW??'—')+'–'+E(x.closeL??'—')+'</span><a class="more" href="#/adv">Όλες οι ομάδες →</a></div><p class="ac-note">ESPN box-score sample. Rankings among teams with observations; NBA avg = unweighted team mean. Net rating = ORtg − DRtg. Close games are as defined by the season feed. Tracking / lineup statistics are not inferred from box scores.</p>';
}
window.AtlasCourt={career,game,team};
})();