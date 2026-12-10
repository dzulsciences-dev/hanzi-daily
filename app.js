"use strict";
const ALL=SETS.flatMap((s,i)=>s.w.map(a=>({h:a[0],p:a[1],m:a[2],tip:a[3],ex:a[4],exp:a[5],exm:a[6],set:i})));
const byH=Object.fromEntries(ALL.map(w=>[w.h,w]));
const OVR={"觉得":{"得":["de","(akhiran) dapat"],"觉":["jué","sedar, rasa"]},"没关系":{"系":["xi","ikat; hubung"]}};
const SYN=[["这里","这儿"],["那里","那儿"],["哪里","哪儿"],["星期日","星期天"],["睡","睡觉"],["汉语","中文"],["病","生病"]];
const syn=(a,b)=>a===b||SYN.some(g=>g.includes(a)&&g.includes(b));
const SKILLS=[["card","Ingatan kad"],["meaning","Faham maksud"],["hanzi","Pilih Hanzi"],["pinyin","Pinyin"],["type","Menaip"],["listen","Mendengar"]];

/* ---------- storage ---------- */
const KEY="hanzi-daily-v2";
const blank=()=>({v:2,w:{},sk:{},days:{},xp:0,quiz:null,perfect:0,typed:0});
let S=blank();
const valid=x=>x&&x.v===2&&typeof x.w==="object"&&typeof x.days==="object"&&typeof x.sk==="object";
try{const x=JSON.parse(localStorage.getItem(KEY));if(valid(x))S=Object.assign(blank(),x)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast("Kemajuan tidak dapat disimpan pada peranti ini.")}};
const today=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
const fresh=()=>({learned:false,last:null,streak:0,due:null,lapses:0,n:0,ok:0});
const rec=h=>S.w[h]||(S.w[h]=fresh());
const get=h=>S.w[h]||fresh();
const needs=w=>{const r=get(w.h);return r.learned&&(r.last===0||r.last===1||(r.due!==null&&r.due<=today()))};

/* ---------- game ---------- */
const GOAL=50;
const levelOf=xp=>{let l=1,need=100,base=0;while(xp>=base+need){base+=need;l++;need+=50}return{l,cur:xp-base,need}};
const TITLES=["初学者 Pemula","学徒 Perantis","书童 Penuntut","秀才 Cendekia","举人 Sarjana","进士 Pakar","状元 Juara"];
const title=l=>TITLES[Math.min(TITLES.length-1,Math.floor((l-1)/3))];
function dayStreak(){let d=today(),n=0;if(!S.days[d])d--;while(S.days[d]){n++;d--}return n}
function bestStreak(){let b=0,n=0,p=null;Object.keys(S.days).map(Number).sort((a,b)=>a-b).forEach(d=>{n=p===d-1?n+1:1;p=d;b=Math.max(b,n)});return b}
let toastT;
function toast(m){const t=document.getElementById("toast");t.textContent=m;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),2600)}
function gain(xp){
  const before=levelOf(S.xp).l,d=today(),had=S.days[d]||0,got=BADGES.filter(b=>b[3]()).length;
  S.xp+=xp;S.days[d]=had+xp;save();
  const l=levelOf(S.xp).l;
  if(l>before)toast(`Naik tahap! Tahap ${l} · ${title(l)}`);
  else if(had<GOAL&&S.days[d]>=GOAL)toast("Matlamat harian tercapai!");
  else if(BADGES.filter(b=>b[3]()).length>got)toast("Lencana baharu dibuka!");
}
// Rekod satu cubaan untuk analisis kekuatan dan kelemahan.
function attempt(w,skill,score){
  const s=S.sk[skill]||(S.sk[skill]=[0,0]);s[0]+=score;s[1]++;
  const r=rec(w.h);r.ok+=score;r.n++;
}
const learnedN=()=>ALL.filter(w=>get(w.h).learned).length;
const knownN=()=>ALL.filter(w=>get(w.h).last===2).length;
const mastery=h=>{const r=get(h);if(!r.learned)return 0;if(r.last===0)return .2;if(r.last===1)return .4;if(r.last===2)return r.streak>=3?1:r.streak===2?.8:.6;return .25};
const setMastery=i=>ALL.filter(w=>w.set===i).reduce((a,w)=>a+mastery(w.h),0)/10;
const setStars=i=>{const m=setMastery(i);return m>=.8?3:m>=.5?2:m>=.2?1:0};
const setsDone=()=>SETS.filter((s,i)=>s.w.every(a=>get(a[0]).learned)).length;
const BADGES=[
 ["一","Langkah pertama","1 perkataan",()=>learnedN()>=1],
 ["十","Sepuluh","10 perkataan",()=>learnedN()>=10],
 ["百","Seratus","100 perkataan",()=>learnedN()>=100],
 ["全","Tamat HSK 1","300 perkataan",()=>learnedN()>=300],
 ["组","Set lengkap","1 set habis",()=>setsDone()>=1],
 ["火","3 hari","berturut-turut",()=>bestStreak()>=3],
 ["周","7 hari","berturut-turut",()=>bestStreak()>=7],
 ["月","30 hari","berturut-turut",()=>bestStreak()>=30],
 ["满","Kuiz sempurna","10 / 10",()=>S.perfect>0],
 ["打","Jari pantas","50 taipan betul",()=>S.typed>=50],
 ["记","Ingatan kuat","50 diingat",()=>knownN()>=50],
 ["星","Bintang penuh","1 set 3 bintang",()=>SETS.some((s,i)=>setStars(i)===3)]];
const skillStat=k=>{const s=S.sk[k]||[0,0];return{n:s[1],pct:s[1]?Math.round(s[0]/s[1]*100):null}};

/* ---------- state & helpers ---------- */
let view="home",setSel=0,scope="auto",lesson=null,cards=null,quiz=null,typ=null,tmode="copy",openWord=null,sure=false,audioNote="",pendingImport=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function curScope(){return scope==="auto"?(learnedN()>=4?"learned":String(setSel)):scope==="learned"&&learnedN()<4?"all":scope}
function pool(){const s=curScope();return s==="all"?ALL:s==="learned"?ALL.filter(w=>get(w.h).learned):ALL.filter(w=>w.set===+s)}
const scopeSelect=()=>{const s=curScope();return`<label class="small muted">Perkataan untuk dilatih<select id="scope">${learnedN()>=4?`<option value="learned" ${s==="learned"?"selected":""}>Yang sudah dipelajari (${learnedN()})</option>`:""}<option value="all" ${s==="all"?"selected":""}>Semua 300</option>${SETS.map((x,i)=>`<option value="${i}" ${s===String(i)?"selected":""}>Set ${i+1}: ${x.n}</option>`).join("")}</select></label>`};
// Utamakan yang perlu diulang, selebihnya rawak.
const pick=n=>shuffle(pool()).sort((a,b)=>needs(b)-needs(a)).slice(0,n);

function audioFail(){if(view==="type"&&$("tf"))fb("warn",audioNote);else render()}
function speak(t){
  audioNote="";
  if(!("speechSynthesis"in window)){audioNote="Peranti ini tidak menyokong sebutan audio.";return audioFail()}
  const vs=speechSynthesis.getVoices(),v=vs.find(v=>/^zh[-_]CN/i.test(v.lang))||vs.find(v=>/^zh/i.test(v.lang));
  if(vs.length&&!v){audioNote="Tiada suara Mandarin dipasang pada peranti ini.";return audioFail()}
  const u=new SpeechSynthesisUtterance(t);u.lang="zh-CN";u.rate=.8;if(v)u.voice=v;
  speechSynthesis.cancel();speechSynthesis.speak(u);
}
const audioBtn=(t,l)=>`<button class="btn" data-a="say" data-v="${esc(t)}">▶ ${l}</button>`;
const note=()=>audioNote?`<p class="small muted" role="status">${audioNote}</p>`:"";
const tian=h=>`<div class="tian"><div class="hz n${Math.min(4,h.length)}" lang="zh-CN">${h}</div></div>`;
const bar=f=>`<div class="bar"><i style="width:${Math.min(100,f*100)}%"></i></div>`;
const stat=a=>`<div class="stats">${a.map(([n,l])=>`<div class="panel"><b>${n}</b><span>${l}</span></div>`).join("")}</div>`;
function pill(h){const r=get(h);if(!r.learned)return'<span class="pill">Baharu</span>';if(r.last===0)return'<span class="pill bad">Lupa</span>';if(r.last===1)return'<span class="pill warn">Ragu-ragu</span>';if(r.last===2)return`<span class="pill good">${r.streak>=3?"Kukuh":"Ingat"}</span>`;return'<span class="pill">Dipelajari</span>'}
const row=w=>`<button class="w" data-a="word" data-v="${w.h}"><span class="hz" lang="zh-CN">${w.h}</span><span class="mid">${w.p}<br><span class="muted small">${w.m}</span></span>${pill(w.h)}</button>`;
const missedList=a=>`<h2>Perlu diulang</h2><div class="panel words">${a.map(row).join("")}</div>`;

function detail(w){
  const cs=[...w.h],more=ALL.filter(x=>x!==w&&cs.some(c=>x.h.includes(c))).slice(0,4);
  return`${tian(w.h)}
<div><p class="py">${w.p}</p><p class="ms">${w.m}</p></div>
<div class="row" style="justify-content:center">${audioBtn(w.h,"Dengar perkataan")}</div>${note()}
${cs.length>1?`<h2>Pecahan aksara</h2><div class="chars">${cs.map(c=>{const d=(OVR[w.h]&&OVR[w.h][c])||CHARS[c];return`<div class="panel"><div class="hz" lang="zh-CN">${c}</div><div>${d[0]}</div><div class="small muted">${d[1]}</div></div>`}).join("")}</div><p class="small muted">Pinyin aksara ialah bacaan asas. Dalam perkataan, nadanya boleh berubah.</p>`:""}
<div class="tip"><h2>Trik ingatan</h2><p>${w.tip}</p><p class="small muted">Alat bantu hafalan sahaja, bukan asal-usul aksara.</p></div>
<div class="panel ex stack tight"><h2>Contoh ayat</h2><p class="hz" lang="zh-CN">${w.ex}</p><p>${w.exp}</p><p class="muted">${w.exm}</p><div>${audioBtn(w.ex,"Dengar ayat")}</div></div>
${more.length?`<div class="panel words"><h2>Berkaitan</h2>${more.map(row).join("")}</div>`:""}`}

function radar(){
  const cx=160,cy=125,R=82,pt=(i,r)=>{const a=-Math.PI/2+i*Math.PI/3;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]},poly=f=>SKILLS.map((s,i)=>pt(i,f(s,i)).map(n=>n.toFixed(1)).join(",")).join(" ");
  const desc=SKILLS.map(([k,l])=>{const s=skillStat(k);return l+" "+(s.pct===null?"belum diuji":s.pct+"%")}).join(", ");
  return`<svg class="radar" viewBox="-16 0 352 250" role="img" aria-label="Carta kemahiran: ${desc}">${[.25,.5,.75,1].map(f=>`<polygon points="${poly(()=>R*f)}" fill="none" stroke="var(--line)"/>`).join("")}${SKILLS.map((s,i)=>`<line x1="${cx}" y1="${cy}" x2="${pt(i,R)[0]}" y2="${pt(i,R)[1]}" stroke="var(--line)"/>`).join("")}<polygon points="${poly(([k])=>R*(skillStat(k).pct||0)/100)}" fill="var(--accent)" fill-opacity=".35" stroke="var(--primary)" stroke-width="2"/>${SKILLS.map(([k,l],i)=>{const[x,y]=pt(i,R+18),s=skillStat(k);return`<text x="${x}" y="${y}" text-anchor="${i===0||i===3?"middle":i<3?"start":"end"}">${l}<tspan x="${x}" dy="13" fill="var(--primary)">${s.pct===null?"–":s.pct+"%"}</tspan></text>`}).join("")}</svg>`}

function analysis(){
  const sk=SKILLS.map(([k,l])=>({k,l,...skillStat(k)})).filter(s=>s.n>=5).sort((a,b)=>b.pct-a.pct);
  const tp=SETS.map((s,i)=>{let n=0,ok=0;s.w.forEach(a=>{const r=get(a[0]);n+=r.n;ok+=r.ok});return{i,l:s.n,n,pct:n?Math.round(ok/n*100):0}}).filter(t=>t.n>=5).sort((a,b)=>b.pct-a.pct);
  const strong=[...sk.filter(s=>s.pct>=80),...tp.filter(t=>t.pct>=80).slice(0,3)];
  const weak=[...sk.filter(s=>s.pct<70).reverse(),...tp.filter(t=>t.pct<70).slice(-3).reverse()];
  return{strong,weak,sk}
}
// Cadangan langkah seterusnya.
function mission(){
  const due=ALL.filter(needs).length;
  if(due)return[`Ulang kaji ${Math.min(due,20)} kad yang perlu diulang`,"cards","due"];
  const w=analysis().sk.slice(-1)[0];
  if(w&&w.pct<70){if(w.k==="type"||w.k==="listen")return[`Kuatkan ${w.l.toLowerCase()}: latihan menaip`,"go","type"];if(w.k!=="card")return[`Kuatkan ${w.l.toLowerCase()}: ambil kuiz`,"quiz",""]}
  const n=SETS.findIndex(s=>s.w.some(a=>!get(a[0]).learned));
  return n>=0?[`Belajar Set ${n+1}: ${SETS[n].n}`,"pick",String(n)]:["Kekalkan prestasi: ambil kuiz","quiz",""];
}
function heroCard(){const L=levelOf(S.xp),t=S.days[today()]||0;return`<div class="hero stack tight">
<div class="row" style="flex-wrap:nowrap"><div class="seal" aria-hidden="true">${L.l}</div><div style="flex:1;min-width:0"><h2>Tahap ${L.l} · ${title(L.l)}</h2><p class="small muted">${L.cur} / ${L.need} XP ke tahap seterusnya</p>${bar(L.cur/L.need)}</div></div>
<div class="row between small"><span>🔥 <b>${dayStreak()}</b> hari berturut</span><span>Hari ini <b>${t}</b> / ${GOAL} XP</span></div>${bar(t/GOAL)}</div>`}
const mapView=()=>`<div class="map">${SETS.map((s,i)=>{const n=s.w.filter(a=>get(a[0]).learned).length,st=setStars(i);return`<button class="node ${n===10?"done":n?"started":""}" data-a="pick" data-v="${i}" aria-label="Set ${i+1} ${s.n}, ${n} daripada 10, ${st} bintang"><span class="hz" lang="zh-CN">${s.zh.slice(0,4)}</span><span>${i+1}. ${s.n}</span><span class="stars">${"★".repeat(st)}<i>${"★".repeat(3-st)}</i></span><span class="muted">${n}/10</span></button>`}).join("")}</div>`;

/* ---------- views ---------- */
const V={
home(){const h=new Date().getHours(),g=h<12?["早上好","Zǎoshang hǎo","Selamat pagi"]:h<18?["下午好","Xiàwǔ hǎo","Selamat petang"]:["晚上好","Wǎnshang hǎo","Selamat malam"],m=mission(),n=learnedN();
return`<header><p class="small muted">Hanzi Daily — 每日汉字</p><h1><span class="hz" lang="zh-CN" style="font-size:2.4rem">${g[0]}！</span></h1><p class="muted">${g[1]} · ${g[2]}</p></header>
${heroCard()}
<div class="panel stack tight"><h2>Misi seterusnya</h2><button class="btn primary block" data-a="${m[1]}" data-v="${m[2]}">${m[0]}</button></div>
${stat([[n,"Dipelajari"],[knownN(),"Diingat"],[ALL.filter(needs).length,"Perlu ulang kaji"]])}
<div class="panel stack tight"><div class="row between"><h2>HSK 1</h2><span class="muted">${n} / 300</span></div>${bar(n/300)}</div>
<h2>Peta perjalanan</h2>${mapView()}`},
learn(){
  if(openWord)return`<button class="btn" data-a="close" style="align-self:flex-start">← Kembali</button>${detail(byH[openWord])}`;
  if(lesson){const w=lesson.words[lesson.i],n=lesson.words.length;return`
<div class="row between"><button class="btn" data-a="exit">← Set</button><span class="muted">${lesson.i+1} / ${n}</span></div>${bar((lesson.i+1)/n)}${detail(w)}
<div class="row" style="flex-wrap:nowrap"><button class="btn" data-a="prev" ${lesson.i?"":"disabled"}>Sebelum</button><button class="btn primary block" data-a="next">${lesson.i<n-1?"Faham, seterusnya":"Selesai, mula kad imbas"}</button></div>`}
  const s=SETS[setSel];return`<h1>Belajar</h1>
<label class="small muted">Pilih set (30 set)<select id="setsel">${SETS.map((x,i)=>`<option value="${i}" ${i===setSel?"selected":""}>Set ${i+1}: ${x.n}</option>`).join("")}</select></label>
<div><p class="hz muted" lang="zh-CN">${s.zh}</p><h2>${s.n} · 10 perkataan</h2></div>
<div class="panel"><h2>Selepas set ini anda boleh</h2><p>${s.g}.</p></div>
<button class="btn primary block" data-a="start">Mula belajar</button>
<div class="panel words">${ALL.filter(w=>w.set===setSel).map(row).join("")}</div>`},
review(){
  if(cards)return cardView();
  if(quiz)return quizView();
  const due=ALL.filter(needs).length;return`<h1>Ulang kaji</h1>${scopeSelect()}
<div class="panel stack tight"><h2>Kad imbas</h2><p class="muted small">Lihat Hanzi, ingat maksudnya, kemudian buka jawapan.</p>
<button class="btn primary block" data-a="cards" data-v="scope">Mula ${Math.min(20,pool().length)} kad</button>
<button class="btn block" data-a="cards" data-v="due" ${due?"":"disabled"}>Hanya yang perlu diulang (${due})</button></div>
<div class="panel stack tight"><h2>Kuiz</h2><p class="muted small">10 soalan, empat pilihan: Hanzi, maksud dan pinyin.</p>
<button class="btn primary block" data-a="quiz">Mula kuiz</button>${S.quiz?`<p class="small muted">Skor terakhir: ${esc(S.quiz)}</p>`:""}</div>`},
type(){
  if(typ)return typeShell();
  return`<h1>Latihan menaip</h1><p class="muted small">Taip jawapan dalam aksara Cina menggunakan keyboard Pinyin (Simplified) di telefon.</p>${scopeSelect()}
<div class="panel stack tight"><h2>Apa yang dipaparkan?</h2>
<div class="seg">${[["copy","Hanzi"],["pinyin","Pinyin"],["meaning","Maksud"],["audio","Audio"]].map(([v,l])=>`<button data-a="tmode" data-v="${v}" aria-pressed="${tmode===v}">${l}</button>`).join("")}</div>
<p class="small muted">${{copy:"Paling mudah: lihat Hanzi dan taip semula.",pinyin:"Lihat pinyin dan maksud, pilih aksara yang betul.",meaning:"Lihat maksud Melayu sahaja, ingat dan taip perkataannya.",audio:"Dengar sebutan, kemudian taip apa yang didengar."}[tmode]}</p>
<button class="btn primary block" data-a="tstart">Mula menaip ${Math.min(10,pool().length)} perkataan</button></div>
<div class="panel"><h2>Belum ada keyboard Cina?</h2>
<details><summary>iPhone</summary><ol><li>Buka Settings › General › Keyboard › Keyboards.</li><li>Pilih Add New Keyboard › Chinese, Simplified.</li><li>Pilih Pinyin – Simplified.</li><li>Semasa menaip, tekan ikon 🌐 untuk tukar keyboard.</li></ol></details>
<details><summary>Android (Gboard)</summary><ol><li>Buka tetapan Gboard › Languages › Add keyboard.</li><li>Pilih Chinese (Simplified, China).</li><li>Pilih Pinyin.</li><li>Semasa menaip, tekan ikon 🌐 untuk tukar keyboard.</li></ol></details>
<p class="small muted">Contoh: taip <b>pengyou</b>, kemudian pilih 朋友 daripada senarai calon. Tanda nada tidak perlu ditaip.</p></div>`},
progress(){
  if(openWord)return V.learn();
  const n=learnedN(),A=analysis(),att=Object.values(S.sk).reduce((a,s)=>[a[0]+s[0],a[1]+s[1]],[0,0]);
  const overall=Math.round(ALL.reduce((a,w)=>a+mastery(w.h),0)/3),acc=att[1]?Math.round(att[0]/att[1]*100)+"%":"–";
  const active=[...Array(14)].map((_,i)=>S.days[today()-13+i]||0),max=Math.max(GOAL,...active);
  const hard=ALL.filter(w=>get(w.h).lapses>0).sort((a,b)=>get(b.h).lapses-get(a.h).lapses).slice(0,8);
  const item=x=>`<li>${x.l}: <b>${x.pct}%</b></li>`,list=(a,e)=>a.length?`<ul style="margin:4px 0 0;padding-left:20px">${a.map(item).join("")}</ul>`:`<p class="small muted">${e}</p>`;
  return`<h1>Prestasi</h1>${heroCard()}
${stat([[overall+"%","Penguasaan HSK 1"],[acc,"Ketepatan"],[active.filter(Boolean).length+"/14","Hari aktif"]])}
<div class="panel"><h2>Peta kemahiran</h2>${radar()}</div>
<div class="panel"><h2>💪 Kekuatan</h2>${list(A.strong,"Belum ada. Kemahiran atau topik dengan ketepatan 80% ke atas akan muncul selepas sekurang-kurangnya 5 cubaan.")}</div>
<div class="panel"><h2>🎯 Perlu diperbaiki</h2>${list(A.weak,att[1]<5?"Cuba beberapa kad, kuiz atau taipan dahulu.":"Tiada yang bawah 70% setakat ini.")}</div>
<div class="panel stack tight"><h2>XP 14 hari</h2><div class="chart" role="img" aria-label="XP 14 hari lepas: ${active.join(", ")}">${active.map((x,i)=>`<div><i style="height:${x/max*70}px"></i>${new Date((today()-13+i)*864e5).getUTCDate()}</div>`).join("")}</div></div>
${hard.length?`<div class="panel words"><h2>Perkataan paling kerap silap</h2>${hard.map(row).join("")}</div>`:""}
<h2>Lencana</h2><div class="badges">${BADGES.map(([c,l,d,f])=>`<div class="badge ${f()?"on":""}"><b>${c}</b>${l}<br>${d}</div>`).join("")}</div>
<div class="panel stack tight"><h2>Sandaran kemajuan</h2><p class="small muted">Kemajuan disimpan pada peranti ini sahaja. Muat turun sandaran sekali-sekala.</p>
<button class="btn" data-a="export">Eksport kemajuan</button>
<label class="btn filebtn">Import sandaran<input type="file" id="imp" accept=".json,application/json" hidden></label>
${pendingImport?'<button class="btn primary" data-a="doimport">Ganti kemajuan sekarang dengan sandaran ini</button>':""}
<button class="btn" data-a="reset">${sure?"Ketik sekali lagi untuk padam semua":"Padam kemajuan"}</button></div>
<div class="panel small"><h2>Pasang di telefon</h2><p>iPhone: buka dalam Safari › Share › Add to Home Screen.<br>Android: buka dalam Chrome › menu ⋮ › Install app.</p></div>`}
};

/* ---------- flashcards ---------- */
function nextStreak(h){const r=get(h);return r.last!==2||r.due<=today()?r.streak+1:r.streak}
const gap=h=>[7,7,14,30][Math.min(nextStreak(h),3)];
function startCards(words){quiz=null;cards={q:words,shown:false,tally:[0,0,0],seen:new Set()}}
function cardView(){
  if(!cards.q.length){const t=cards.tally;return`<h1>Sesi selesai</h1>${stat([[t[2],"Ingat"],[t[1],"Ragu-ragu"],[t[0],"Kali lupa"]])}<button class="btn primary block" data-a="exit">Selesai</button><button class="btn block" data-a="go" data-v="progress">Lihat prestasi</button>`}
  const w=cards.q[0];return`<div class="row between"><button class="btn" data-a="exit">← Tamat</button><span class="muted">${cards.q.length} kad lagi</span></div>
<button class="flip" data-a="flip" aria-label="${cards.shown?"Kad":"Buka jawapan"}">${tian(w.h)}</button>
${cards.shown?`<div><p class="py">${w.p}</p><p class="ms">${w.m}</p></div><div class="panel ex"><p class="hz" lang="zh-CN">${w.ex}</p><p>${w.exp}</p><p class="muted">${w.exm}</p></div><div class="row">${audioBtn(w.h,"Sebutan")}</div>${note()}
<div class="rate"><button class="r0" data-a="rate" data-v="0">Lupa<small>sesi ini juga</small></button><button class="r1" data-a="rate" data-v="1">Ragu-ragu<small>esok</small></button><button class="r2" data-a="rate" data-v="2">Ingat<small>${gap(w.h)} hari</small></button></div>`:'<p class="muted center">Apa maksudnya? Ketik kad untuk semak.</p>'}`}
function rate(v){
  const w=cards.q.shift(),g=gap(w.h),s=nextStreak(w.h),r=rec(w.h),first=!cards.seen.has(w.h);cards.seen.add(w.h);cards.tally[v]++;
  // Hanya cubaan pertama dalam sesi dikira dalam analisis.
  if(first)attempt(w,"card",v/2);
  r.learned=true;
  if(v===0){r.streak=0;r.lapses++;r.due=today();cards.q.splice(Math.min(3,cards.q.length),0,w)}
  else if(v===1){r.streak=0;r.due=today()+1}
  else{r.streak=s;r.due=today()+g}
  r.last=v;cards.shown=false;gain(first?[2,5,10][v]:1);
}

/* ---------- quiz ---------- */
function makeQuiz(){
  const p=pool(),first=pick(10),types=shuffle([0,1,2,0,1,2,0,1,2,0]);
  quiz={i:0,score:0,pick:null,missed:[],qs:shuffle(first).map((w,i)=>{
    const src=p.length>=8?p:ALL;
    const o=[w];for(const x of shuffle(src)){if(o.length===4)break;if(o.every(y=>!syn(x.h,y.h)&&x.m!==y.m&&x.p!==y.p))o.push(x)}
    return{w,t:types[i],o:shuffle(o)}})};
}
function quizView(){
  const n=quiz.qs.length;
  if(quiz.i>=n)return`<h1>Keputusan kuiz</h1><div class="panel center"><p style="font-size:3rem;font-weight:700;color:var(--primary)">${quiz.score} / ${n}</p><p class="muted">${quiz.score===n?"Semua betul!":quiz.score>=n*.7?"Bagus, tinggal sikit lagi.":"Ulang sekali lagi, anda boleh."}</p></div>${quiz.missed.length?missedList(quiz.missed):""}<button class="btn primary block" data-a="quiz">Cuba lagi</button><button class="btn block" data-a="exit">Selesai</button>`;
  const{w,t,o}=quiz.qs[quiz.i],done=quiz.pick!==null,ask=["Apakah maksud perkataan ini?","Perkataan Cina yang manakah bermaksud:","Hanzi yang manakah dibaca:"][t];
  return`<div class="row between"><button class="btn" data-a="exit">← Tamat</button><span class="muted">Soalan ${quiz.i+1} / ${n} · Skor ${quiz.score}</span></div>${bar((quiz.i+(done?1:0))/n)}<h2>${ask}</h2>
${t===0?tian(w.h):`<div class="panel center" style="padding:32px 16px"><p style="font-size:1.8rem;font-weight:600">${t===1?w.m:w.p}</p></div>`}
<div class="opts">${o.map((x,k)=>`<button class="${t?"hz":""} ${done?(x===w?"ok":x.h===quiz.pick?"no":""):""}" data-a="ans" data-v="${k}" ${done?"disabled":""}>${t?x.h:x.m}${done&&x===w?" ✓":done&&x.h===quiz.pick?" ✗":""}</button>`).join("")}</div>
${done?`<div class="tip" role="status"><b>${quiz.pick===w.h?"Betul!":"Kurang tepat. Jawapan betul:"}</b><br><span class="hz" style="font-size:1.4rem">${w.h}</span> · ${w.p} · ${w.m}</div><button class="btn primary block" data-a="qnext">${quiz.i<n-1?"Soalan seterusnya":"Lihat keputusan"}</button>`:""}`}
function lapse(w){const r=rec(w.h);r.lapses++;if(r.learned){r.last=0;r.streak=0;r.due=today()}}

/* ---------- typing ---------- */
function typeShell(){
  if(typ.i>=typ.q.length){const n=typ.q.length;return`<h1>Latihan selesai</h1><div class="panel center"><p style="font-size:3rem;font-weight:700;color:var(--primary)">${n-typ.missed.length} / ${n}</p><p class="muted">betul pada cubaan pertama</p></div>${typ.missed.length?missedList(typ.missed)+'<button class="btn primary block" data-a="tagain">Ulang yang tersilap</button>':""}<button class="btn ${typ.missed.length?"":"primary"} block" data-a="tstart">Latihan baharu</button><button class="btn block" data-a="exit">Selesai</button>`}
  return`<div class="row between"><button class="btn" data-a="exit">← Tamat</button><span class="muted" id="tn"></span></div><div class="bar"><i id="tb"></i></div><div class="panel prompt" id="tp"></div>
<form id="tform" class="stack tight"><input id="tin" type="text" lang="zh-CN" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Jawapan dalam aksara Cina" placeholder="在这里打字"><div id="tf" role="status" aria-live="polite"></div><button class="btn primary block" id="tgo">Semak</button></form>
<button class="btn" data-a="treveal" id="trv">Tunjuk jawapan</button>`}
// Kemas kini di tempat supaya keyboard telefon kekal terbuka.
function paintType(){
  if(!typ||typ.i>=typ.q.length||!$("tp"))return;
  const w=typ.q[typ.i],n=typ.q.length,same=ALL.some(x=>x!==w&&x.p===w.p);
  $("tn").textContent=`${typ.i+1} / ${n}`;$("tb").style.width=(typ.i+(typ.done?1:0))/n*100+"%";
  $("tp").innerHTML=tmode==="copy"?`<div class="hz" lang="zh-CN">${w.h}</div><div class="muted small">Taip semula perkataan ini</div>`
   :tmode==="pinyin"?`<div class="big">${w.p}</div><div class="muted">${w.m}</div>`
   :tmode==="meaning"?`<div class="big">${w.m}</div><div class="muted small">Taip dalam bahasa Cina (${w.h.length} aksara)</div>`
   :`<button type="button" class="btn" data-a="say" data-v="${w.h}">▶ Main sebutan</button><div class="muted small">${same?"Petunjuk: "+w.m:"Taip apa yang anda dengar"}</div>`;
  $("tgo").textContent=typ.done?(typ.i<n-1?"Seterusnya":"Lihat keputusan"):"Semak";$("trv").hidden=typ.done;
}
const answer=w=>`<span class="hz" lang="zh-CN">${w.h}</span><br>${w.p} · ${w.m}`;
const skillOf=()=>tmode==="audio"?"listen":"type";
function miss(w){if(typ.tried)return;typ.tried=true;typ.missed.push(w);attempt(w,skillOf(),0);lapse(w);save()}
const fb=(c,h)=>{$("tf").innerHTML=`<div class="fb ${c}">${h}</div>`};
function nextType(){
  typ.i++;typ.done=typ.tried=false;
  if(typ.i>=typ.q.length){render();window.scrollTo(0,0);return}
  $("tin").value="";$("tin").readOnly=false;$("tf").innerHTML="";paintType();$("tin").focus();
  if(tmode==="audio")speak(typ.q[typ.i].h);
}
function checkType(){
  if(typ.done)return nextType();
  const w=typ.q[typ.i],v=$("tin").value.replace(/[\s。，？！.,?!'’]/g,"");
  if(!v)return fb("warn","Taip jawapan dahulu.");
  if(/[a-zA-Z]/.test(v))return fb("warn","Masih ada huruf rumi. Tukar ke keyboard Pinyin dan pilih aksara daripada senarai calon.");
  if(v===w.h||(tmode==="meaning"&&syn(v,w.h))){
    typ.done=true;$("tin").readOnly=true;fb("ok",`<b>✓ Betul!</b><br>${answer(w)}`);paintType();
    if(!typ.tried){attempt(w,skillOf(),1);S.typed++;gain(tmode==="copy"?5:15)}else gain(2);
    return}
  miss(w);
  fb("bad",`<b>Belum tepat.</b> Anda taip:<br><span class="hz" lang="zh-CN">${[...v].map((c,i)=>`<span class="ch ${c===w.h[i]?"":"x"}">${esc(c)}</span>`).join("")}</span><br>Cuba lagi, atau tunjuk jawapan.`);
}
function startType(words){typ={q:words,i:0,done:false,tried:false,missed:[]};render();window.scrollTo(0,0);$("tin").focus();if(tmode==="audio")speak(typ.q[0].h)}

/* ---------- render & events ---------- */
function render(){
  document.body.classList.remove("typing");
  $("app").innerHTML=V[view]();
  $("nav").innerHTML=[["home","家","Utama"],["learn","学","Belajar"],["review","练","Ulang kaji"],["type","打","Taip"],["progress","进","Prestasi"]].map(([v,i,l])=>`<button data-a="go" data-v="${v}" ${view===v?'aria-current="page"':""}><span aria-hidden="true">${i}</span>${l}</button>`).join("");
  if(view==="type")paintType();
}
function go(v){view=v;openWord=null;sure=false;audioNote="";pendingImport=null;if(location.hash!=="#"+v)history.replaceState(null,"","#"+v)}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-a]");if(!b||b.disabled)return;
  const a=b.dataset.a,v=b.dataset.v;let top=true;
  if(a==="say")return speak(v);
  if(a==="go"){if(v===view)lesson=cards=quiz=typ=null;go(v)}
  else if(a==="pick"){setSel=+v;lesson=null;go("learn")}
  else if(a==="start")lesson={words:ALL.filter(w=>w.set===setSel),i:0};
  else if(a==="prev")lesson.i--;
  else if(a==="next"){const r=rec(lesson.words[lesson.i].h);if(!r.learned){r.learned=true;gain(5)}
    if(lesson.i<lesson.words.length-1)lesson.i++;else{startCards(lesson.words.slice());lesson=null;go("review")}}
  else if(a==="word")openWord=v;
  else if(a==="close")openWord=null;
  else if(a==="exit"){lesson=cards=quiz=null;if(view==="type")typ=null}
  else if(a==="cards"){const q=(v==="due"?ALL.filter(needs):pick(20)).sort((x,y)=>get(y.h).lapses-get(x.h).lapses).slice(0,20);startCards(q);go("review")}
  else if(a==="flip"){if(cards.shown)return;cards.shown=true;top=false}
  else if(a==="rate")rate(+v);
  else if(a==="quiz"){cards=null;makeQuiz();go("review")}
  else if(a==="ans"){if(quiz.pick!==null)return;const q=quiz.qs[quiz.i],x=q.o[+v],good=x===q.w;quiz.pick=x.h;
    attempt(q.w,["meaning","hanzi","pinyin"][q.t],good?1:0);
    if(good){quiz.score++;gain(10)}else{quiz.missed.push(q.w);lapse(q.w);gain(1)}top=false}
  else if(a==="qnext"){quiz.i++;quiz.pick=null;if(quiz.i>=quiz.qs.length){S.quiz=quiz.score+" / "+quiz.qs.length;if(quiz.score===10)S.perfect++;save()}}
  else if(a==="tmode"){tmode=v;top=false}
  else if(a==="tstart")return startType(pick(10));
  else if(a==="tagain")return startType(shuffle(typ.missed));
  else if(a==="treveal"){const w=typ.q[typ.i];miss(w);typ.done=true;$("tin").readOnly=true;fb("warn",`<b>Jawapan:</b><br>${answer(w)}`);return paintType()}
  else if(a==="export"){const name="hanzi-daily-"+new Date().toISOString().slice(0,10)+".json",f=new File([JSON.stringify(S)],name,{type:"application/json"});
    if(/iPhone|iPad/.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]}).catch(()=>{});return}
    const u=URL.createObjectURL(f),l=document.createElement("a");l.href=u;l.download=name;l.click();setTimeout(()=>URL.revokeObjectURL(u),5000);return}
  else if(a==="doimport"){S=Object.assign(blank(),pendingImport);pendingImport=null;save();toast("Sandaran dipulihkan.")}
  else if(a==="reset"){if(sure){S=blank();cards=quiz=lesson=typ=null;sure=false;save()}else sure=true;top=false}
  if(a!=="reset")sure=false;
  render();if(top)window.scrollTo(0,0);
});
// Terima hanya struktur yang dikenali daripada fail sandaran.
function clean(x){
  if(!valid(x))return null;const out=blank(),num=n=>Number.isFinite(n)?n:0;
  for(const h in x.w)if(byH[h]){const r=x.w[h]||{};out.w[h]={learned:!!r.learned,last:[0,1,2].includes(r.last)?r.last:null,streak:num(r.streak),due:Number.isFinite(r.due)?r.due:null,lapses:num(r.lapses),n:num(r.n),ok:num(r.ok)}}
  for(const[k]of SKILLS)if(Array.isArray(x.sk[k]))out.sk[k]=[num(x.sk[k][0]),num(x.sk[k][1])];
  for(const d in x.days)out.days[num(+d)]=num(x.days[d]);
  out.xp=num(x.xp);out.perfect=num(x.perfect);out.typed=num(x.typed);out.quiz=typeof x.quiz==="string"?x.quiz.slice(0,12):null;return out;
}
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.id==="setsel"){setSel=+t.value;render()}
  else if(t.id==="scope"){scope=t.value;render()}
  else if(t.id==="imp"&&t.files[0])t.files[0].text().then(s=>{pendingImport=clean(JSON.parse(s));if(!pendingImport)throw 0;render()}).catch(()=>toast("Fail itu bukan sandaran Hanzi Daily."));
});
let composing=false;
document.addEventListener("compositionstart",()=>composing=true);
document.addEventListener("compositionend",()=>composing=false);
document.addEventListener("keydown",e=>{if(e.target.id==="tin"&&e.key==="Enter"&&(e.isComposing||composing||e.keyCode===229))e.preventDefault()});
document.addEventListener("submit",e=>{e.preventDefault();if(typ&&!composing)checkType()});
document.addEventListener("pointerdown",e=>{if(document.activeElement&&document.activeElement.id==="tin"&&e.target.closest("#tgo,#trv,#tp button"))e.preventDefault()});
document.addEventListener("focusin",e=>{if(e.target.id==="tin")document.body.classList.add("typing")});
document.addEventListener("focusout",e=>{if(e.target.id==="tin")setTimeout(()=>{if(!document.activeElement||document.activeElement.id!=="tin")document.body.classList.remove("typing")},150)});
const fromHash=()=>{const h=location.hash.slice(1);if(V.hasOwnProperty(h)&&h!==view){view=h;openWord=null}render()};
addEventListener("hashchange",fromHash);
fromHash();
if("serviceWorker"in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("sw.js").catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
