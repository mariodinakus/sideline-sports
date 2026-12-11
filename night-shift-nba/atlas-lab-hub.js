/* NBA ATLAS · redesigned ATLAS Lab hub: categories, search, ready-made shortcuts, recents, random experiment */
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const norm=x=>String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();

/* one-click stories: deep links with ready settings */
const SHORTCUTS=[
 ['🏀','Τι αν υπήρχε 4πόντο;','Ποιοι θα κέρδιζαν περισσότερο αν το τρίποντο μετρούσε 4','#/scatter?x=2&y=12&color=w21&scen=4','#ff9e7a'],
 ['🎯','Η επανάσταση του τριπόντου','Πώς άλλαξε το σουτ από το 1980 ως σήμερα, ανά δεκαετία','#/scatter?x=30&y=14&color=decade','#4cc9f0'],
 ['👑','LeBron vs Jordan vs Kobe','Οι καριέρες τους σε ηλικία × BPM, δίπλα δίπλα','#/scatter?x=24&y=8&name=lebron%2C%20jordan%2C%20kobe&goat=&labels=none','#ffd166'],
 ['🐐','Οι GOAT στον χάρτη','Οι 20 θρύλοι και οι πορείες καριέρας τους','#/scatter?x=8&y=10&goat=2','#c77dff'],
 ['🧬','Αρχέτυπα σκόρερ','4 οικογένειες παικτών με k-means: όγκος vs απόδοση','#/scatter?x=52&y=55&color=cluster','#80ffdb'],
 ['🛡️','Επίθεση × Άμυνα','Ποιοι ήταν two-way σε όλη την ιστορία','#/scatter?x=28&y=29&color=w12','#ef476f'],
 ['⏳','Η ηλικία και το peak','Πότε κορυφώνονται οι παίκτες και ποιοι αντέχουν','#/scatter?x=24&y=8&color=w26&viz=both','#f8961e'],
 ['🔥','Usage × Αποδοτικότητα','Ποιοι σκοράρουν πολύ χωρίς να χαλάνε την απόδοση','#/scatter?x=25&y=14&color=w15','#e0609e']];

/* every page of the app, grouped */
const GROUPS=[
 ['Σήμερα & live','Τι παίζεται και τι αξίζει να δεις',[['pregame','⏱️','Live Pregame','Πρόβλεψη που ενημερώνεται ως το τζάμπολ'],['watch','🍿','Αξίζει το replay;','Βαθμός 1–10 χωρίς spoilers'],['replay','🎞️','Replay σε 60″','Ο αγώνας σε ένα λεπτό'],['shock','⚡','Shock-o-meter','Οι πιο απίθανες ανατροπές'],['tv','📺','TV Guide','Ποιο κανάλι δείχνει κάθε αγώνα'],['greece','🏛️','Οι Έλληνες του NBA','Νούμερα και επόμενος αγώνας'],['injuries','🩹','Τραυματίες','Ποιος λείπει και πότε γυρίζει']]],
 ['Μοντέλα & προβλέψεις','Τα μοντέλα του Atlas',[['season','🔮','Season Forecast','Θέσεις, playoffs, τίτλος'],['odds','🎲','Playoff Odds','Monte Carlo της σεζόν'],['props','🎯','Πρόβλεψη πόντων','Πόσους θα βάλει απόψε'],['pickem','🤝','Μάντεψε vs μοντέλο','Παίξε ενάντια στο Atlas'],['edge','📈','Μοντέλο vs αγορές','Πού διαφωνεί με τα στοιχήματα'],['daily','✅','Daily Audit','Πόσο έπεσε μέσα χθες'],['model','🧪','Μοντέλο','Έλεγχος ακρίβειας'],['luck','🍀','Δείκτης τύχης','Ποιες ομάδες είναι τυχερές'],['fatigue','😮‍💨','Ραντάρ κούρασης','Back-to-backs και ταξίδια']]],
 ['Παίκτες','Βάθος σε κάθε παίκτη',[['players','🧠','Players Lab','Advanced stats και γραφήματα'],['leaders','📊','Όλα τα στατιστικά','40+ κατηγορίες'],['adv','📐','Advanced stats','Ratings, usage, on/off'],['compare','🆚','Σύγκριση παικτών','Radar και ομοιότητα'],['dna','🧬','Player DNA','Το αποτύπωμα κάθε παίκτη'],['faces','🌟','Faces of the League','Ποιον κοιτάει το κοινό'],['shift','📉','NBA Shift','Ποιος ανεβαίνει, ποιος πέφτει'],['legacy','🕰️','Legacy Clock','Ορόσημα καριέρας']]],
 ['Ομάδες','Πώς παίζει και πού πάει κάθε ομάδα',[['styles','🎨','Στυλ παιχνιδιού','Επίθεση και άμυνα'],['matchup','⚔️','Matchup DNA','Δύο ομάδες απέναντι'],['rotation','🔁','Rotation X-Ray','Πεντάδα και πάγκος'],['whatif','🧩','Roster what-if','Βγάλε παίκτη, δες τι αλλάζει'],['power','⚡','Power','Κατάταξη ισχύος'],['dynasty','🏰','Dynasty Tracker','Δυναστείες ανά franchise'],['teams','🏟️','Ομάδες + ιστορία','Κάθε ομάδα με την ιστορία της']]],
 ['Ιστορία & θρύλοι','Από το 1946 ως σήμερα',[['scatter','✨','All-Time Scatter','45 μεταβλητές, χρόνος, GOAT, σενάρια'],['goat','🐐','GOAT','Ρυθμιζόμενη κατάταξη'],['peak','🏔️','Peak Seasons','Οι καλύτερες σεζόν ever'],['longevity','⏳','Career Longevity','Prime και decline'],['era','🕹️','Era Machine','Σύγκριση εποχών'],['legends','🏆','Θρύλοι','Αρχείο παικτών'],['archive','📚','Αρχείο NBA','Κάθε παίκτης και ομάδα'],['history','📜','Ιστορία','Τελικοί και ρεκόρ']]]];

const CSS=`.lh{--g1:#ff9e7a;--g2:#e0609e}.lh-hero{position:relative;overflow:hidden;border-radius:22px;padding:clamp(20px,4vw,40px);background:radial-gradient(700px 300px at 90% -20%,rgba(224,96,158,.28),transparent 60%),radial-gradient(600px 300px at -10% 120%,rgba(76,201,240,.18),transparent 60%),#15141a;border:1px solid #2f2d38}
.lh-hero h1{margin:6px 0 8px;font:clamp(40px,7vw,78px)/.95 var(--display,Anton),sans-serif;background:linear-gradient(90deg,#ffd9a0,#ff9e7a,#e0609e);-webkit-background-clip:text;background-clip:text;color:transparent;text-transform:uppercase}
.lh-hero p{color:#cfc4ab;max-width:640px;line-height:1.55;margin:0 0 16px}
.lh-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.lh-bar input{flex:1;min-width:220px;background:#1f1e25;border:1px solid #3b3946;border-radius:12px;color:#f5e8cb;padding:12px 14px;font:15px system-ui,sans-serif;outline:none}.lh-bar input:focus{border-color:#e0609e}
.lh-btn{background:#1f1e25;border:1px solid #3b3946;color:#ffd9a0;border-radius:12px;padding:12px 14px;font:600 13px system-ui,sans-serif;cursor:pointer;white-space:nowrap}.lh-btn:hover{border-color:#e0609e}.lh-btn.hot{background:linear-gradient(135deg,#ff9e7a,#e0609e);color:#17161c;border:0}
.lh-kbd{font:11px system-ui,sans-serif;color:#8a8494;margin-top:10px}.lh-kbd kbd{background:#24232b;border:1px solid #3b3946;border-radius:5px;padding:1px 6px;color:#e6d9b8}
.lh-h{display:flex;align-items:baseline;gap:12px;margin:30px 0 12px}.lh-h h2{margin:0;font:clamp(22px,3vw,30px) var(--display,Anton),sans-serif;color:#e6d9b8;letter-spacing:.01em}.lh-h small{color:#8a8494}
.lh-sc{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(240px,1fr);gap:12px;overflow-x:auto;padding-bottom:8px;scroll-snap-type:x mandatory}
.lh-s{scroll-snap-align:start;position:relative;display:block;text-decoration:none;color:inherit;border-radius:16px;padding:16px;min-height:132px;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 22%,#17161c),#17161c 70%);border:1px solid color-mix(in srgb,var(--c) 40%,#2f2d38);transition:transform .15s,box-shadow .15s}
.lh-s:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(0,0,0,.35)}.lh-s i{font-style:normal;font-size:26px}.lh-s b{display:block;margin:8px 0 4px;font:19px var(--display,Anton),sans-serif;color:#fff1d6}.lh-s span{font-size:12.5px;color:#cfc4ab;line-height:1.45}.lh-s em{position:absolute;top:12px;right:12px;font:700 10px system-ui;letter-spacing:.08em;color:var(--c);font-style:normal}
.lh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.lh-t{display:flex;gap:12px;align-items:flex-start;text-decoration:none;color:inherit;background:#18171d;border:1px solid #2a2932;border-radius:14px;padding:13px 14px;transition:border-color .15s,background .15s}.lh-t:hover{border-color:#e0609e;background:#1d1c23}
.lh-t i{font-style:normal;font-size:22px;line-height:1}.lh-t b{display:block;font:600 14px system-ui,sans-serif;color:#f5e8cb}.lh-t small{color:#9d93a8;font-size:12px;line-height:1.4}
.lh-recent{display:flex;gap:8px;flex-wrap:wrap}.lh-recent a{background:#1f1e25;border:1px solid #3b3946;border-radius:30px;padding:7px 12px;color:#e6d9b8;text-decoration:none;font-size:13px}.lh-recent a:hover{border-color:#e0609e}
.lh-empty{color:#8a8494;padding:20px;text-align:center}.lh [hidden]{display:none!important}`;
const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

/* remember visits for "Πρόσφατα" */
const KEY='atlas-lab-recent';
const all=()=>{const m=new Map();for(const g of GROUPS)for(const t of g[2])m.set(t[0],t);return m;};
function track(){const r=(location.hash.match(/^#\/([a-z]+)/)||[])[1];if(!r||r==='lab'||!all().has(r))return;try{const a=JSON.parse(localStorage.getItem(KEY)||'[]').filter(x=>x!==r);a.unshift(r);localStorage.setItem(KEY,JSON.stringify(a.slice(0,8)));}catch(e){}}
window.addEventListener('hashchange',track);track();

function build(view,extra){
 const M=all();let recent=[];try{recent=JSON.parse(localStorage.getItem(KEY)||'[]').filter(r=>M.has(r));}catch(e){}
 const known=new Set([...M.keys()]);const others=extra.filter(([h])=>!known.has(h.replace('#/','').split('?')[0]));
 const tile=([k,ic,t,d])=>`<a class="lh-t" href="#/${k}" data-s="${esc(norm(t+' '+d+' '+k))}"><i>${ic}</i><div><b>${esc(t)}</b><small>${esc(d)}</small></div></a>`;
 view.innerHTML=`<div class="lh">
 <section class="lh-hero"><div class="eyebrow" style="color:#ff9e7a">NBA ATLAS LAB</div><h1>Το εργαστήριο</h1><p>Όλα τα εργαλεία του Atlas σε ένα σημείο: μοντέλα, advanced stats, ιστορία από το 1946 και έτοιμες «ιστορίες» με ένα κλικ.</p>
 <div class="lh-bar"><input id="lh-q" type="search" placeholder="Τι ψάχνεις; (π.χ. GOAT, τρίποντο, κούραση, πρόβλεψη)" aria-label="Αναζήτηση εργαλείου"><button class="lh-btn hot" id="lh-rand">🎲 Τυχαίο πείραμα</button><button class="lh-btn" id="lh-k">⌘ Γρήγορη μετάβαση</button></div>
 <div class="lh-kbd"><kbd>Ctrl</kbd>+<kbd>K</kbd> ή <kbd>/</kbd> από οποιαδήποτε σελίδα · σε κάθε γράφημα: zoom, πλήρης οθόνη, PNG, link</div></section>
 ${recent.length?`<div class="lh-sec"><div class="lh-h"><h2>Πρόσφατα</h2><small>Συνέχισε από εκεί που σταμάτησες</small></div><div class="lh-recent">${recent.map(r=>{const t=M.get(r);return `<a href="#/${r}">${t[1]} ${esc(t[2])}</a>`;}).join('')}</div></div>`:''}
 <div class="lh-sec" data-short><div class="lh-h"><h2>Έτοιμες ιστορίες</h2><small>Ένα κλικ, έτοιμο γράφημα με τις σωστές ρυθμίσεις</small></div><div class="lh-sc">${SHORTCUTS.map(([ic,t,d,h,c])=>`<a class="lh-s" href="${h}" style="--c:${c}" data-s="${esc(norm(t+' '+d))}"><em>ΙΣΤΟΡΙΑ</em><i>${ic}</i><b>${esc(t)}</b><span>${esc(d)}</span></a>`).join('')}</div></div>
 ${GROUPS.map(([g,sub,items])=>`<div class="lh-sec"><div class="lh-h"><h2>${esc(g)}</h2><small>${esc(sub)}</small></div><div class="lh-grid">${items.map(tile).join('')}</div></div>`).join('')}
 ${others.length?`<div class="lh-sec"><div class="lh-h"><h2>Περισσότερα</h2></div><div class="lh-grid">${others.map(([h,t,d])=>`<a class="lh-t" href="${esc(h)}" data-s="${esc(norm(t+' '+d))}"><i>✦</i><div><b>${esc(t)}</b><small>${esc(d)}</small></div></a>`).join('')}</div></div>`:''}
 <div class="lh-empty" id="lh-none" hidden>Δεν βρέθηκε εργαλείο. Δοκίμασε <b>Ctrl+K</b> για παίκτες και σελίδες.</div></div>`;
 const q=view.querySelector('#lh-q');q.oninput=()=>{const v=norm(q.value.trim());let any=false;view.querySelectorAll('.lh-sec').forEach(sec=>{let vis=0;sec.querySelectorAll('[data-s]').forEach(a=>{const ok=!v||a.dataset.s.includes(v);a.hidden=!ok;if(ok)vis++;});sec.hidden=!!v&&!vis;if(vis)any=true;});view.querySelector('#lh-none').hidden=any||!v;};
 view.querySelector('#lh-rand').onclick=()=>{const pool=[...SHORTCUTS.map(s=>s[3]),...[...M.keys()].map(k=>'#/'+k)];location.hash=pool[Math.floor(Math.random()*pool.length)].slice(1);};
 view.querySelector('#lh-k').onclick=()=>window.AtlasEverywhere?window.AtlasEverywhere.palette():q.focus();
}

function check(){
 if(!/^#\/lab\/?$/.test(location.hash))return;const view=document.getElementById('view');if(!view||view.querySelector('.lh'))return;
 const grid=view.querySelector('.lab-grid');if(!grid)return;
 // wait a moment so other scripts can add their tiles, then absorb them
 clearTimeout(check.t);check.t=setTimeout(()=>{if(!/^#\/lab\/?$/.test(location.hash)||view.querySelector('.lh'))return;const g=view.querySelector('.lab-grid');if(!g)return;
  const extra=[...g.querySelectorAll('a[href^="#/"]')].map(a=>{const p=a.innerText.split('\n').map(s=>s.trim()).filter(Boolean);return [a.getAttribute('href'),p[1]||p[0]||'',p[2]||''];});
  build(view,extra);},250);
}
let p=false;new MutationObserver(()=>{if(p)return;p=true;requestAnimationFrame(()=>{p=false;check();});}).observe(document.body,{childList:true,subtree:true});
window.addEventListener('hashchange',()=>setTimeout(check,30));
window.AtlasLabCatalog={SHORTCUTS,GROUPS};
})();
