"use strict";
/* Misi, sasaran, Drill dan ganjaran. Dimuatkan selepas app.js. */
const THEMES=[["oren","Oren",0,"#bc5008"],["sakura","Sakura",150,"#b8275f"],["matcha","Matcha",250,"#3d6b1f"],["laut","Laut",350,"#0b6c78"],["anggur","Anggur",500,"#6b3aa0"]];
const CHAPTERS=[["Bab 1 · Kenal diri","初识","#c2410c","#ffeadb"],["Bab 2 · Masa & nombor","时光","#a16207","#fdf3c4"],["Bab 3 · Kehidupan","生活","#0f766e","#dcf3ef"],["Bab 4 · Dunia luar","世界","#6d28d9","#eee6fd"],["Bab 5 · Pakar bahasa","高手","#be185d","#fde4ef"]];
// [nama, penerangan, perkataan, cubaan setiap perkataan, saat, nyawa, pendarab ganjaran]
const LEVELS=[["🌶️ Panas","Surih stroke dengan panduan",10,3,20,0,1],["🌶️🌶️ Pedas","Tulis tanpa panduan",15,4,12,0,2],["🔥 Gila","Masa singkat, 5 nyawa sahaja",20,5,8,5,3]];
let drill=null,dlvl=0,dscope="smart",writer=null,tick=null;

const day=()=>{if(!S.q||S.q.day!==today())S.q={day:today(),learn:0,correct:0,drill:0,claimed:false};return S.q};
function quest(k){day()[k]++;save()}
const target=()=>S.goal||(S.goal={date:today()+60,reward:""});
const quota=()=>{const g=target(),left=300-learnedN();return left<=0?0:Math.ceil(left/Math.max(1,g.date-today()))};
const dateInput=d=>new Date(d*864e5).toISOString().slice(0,10);
const quests=()=>{const q=day(),n=Math.max(5,Math.min(20,quota()||5));return[
  ["📖","Belajar "+n+" perkataan baharu",q.learn,n,"learnnext"],
  ["🎯","Jawab 30 soalan dengan betul",q.correct,30,"practice"],
  ["🔥","Tamatkan 1 Drill",q.drill,1,"drill"]]};
function applyTheme(){document.documentElement.dataset.theme=S.theme||"oren";const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()}

/* ---------- paparan Misi ---------- */
V.home=()=>{
  const q=day(),g=target(),n=learnedN(),left=g.date-today(),list=quests(),done=list.filter(x=>x[2]>=x[3]).length,per=quota();
  return`<header class="row between"><div><p class="small muted">Hanzi Daily — 每日汉字</p><h1 class="hz" lang="zh-CN" style="font-size:2rem">${new Date().getHours()<12?"早上好":new Date().getHours()<18?"下午好":"晚上好"}！</h1></div><span class="coin">🪙 ${S.coins}</span></header>
${stage()}
${heroCard()}
<section class="goal stack tight"><div class="row between"><h2>🏁 Sasaran saya</h2><b>${left>0?left+" hari lagi":left===0?"Hari terakhir":"Tarikh sudah lepas"}</b></div>
<p><b class="huge">${n}</b> / 300 perkataan</p>${bar(n/300)}
<p class="small">${n>=300?"Sasaran tercapai. Tahniah!":`Perlu ${per} perkataan sehari untuk sampai tepat masa.`}</p>
${g.reward?`<p class="small">🎁 Hadiah bila tercapai: <b>${esc(g.reward)}</b></p>`:""}
<details><summary class="small">Ubah sasaran dan hadiah</summary><div class="stack tight"><label class="small">Tamatkan 300 perkataan sebelum<input type="date" id="gdate" value="${dateInput(g.date)}" min="${dateInput(today()+1)}"></label><label class="small">Hadiah untuk diri sendiri<input type="text" id="greward" maxlength="60" value="${esc(g.reward)}" placeholder="contoh: makan sushi"></label></div></details></section>
<section class="stack tight"><div class="row between"><h2>📜 Misi hari ini</h2><span class="muted">${done} / 3</span></div>
${list.map((x,i)=>`<button class="quest q${i}" data-g="${x[4]}"><span class="qi">${x[2]>=x[3]?"✅":x[0]}</span><span class="qt">${x[1]}${bar(x[2]/x[3])}</span><span class="small">${Math.min(x[2],x[3])}/${x[3]}</span></button>`).join("")}
<button class="chest ${done===3&&!q.claimed?"ready":""}" data-g="claim" ${done===3&&!q.claimed?"":"disabled"}><span>${q.claimed?"🎉":"🎁"}</span>${q.claimed?"Ganjaran hari ini sudah dituntut":done===3?"Buka peti: +100 XP, +50 syiling":"Siapkan 3 misi untuk buka peti"}</button></section>
<button class="drillbtn" data-g="drill"><span>⚡</span><b>Masuk Drill</b><small>Semua jenis latihan, all out</small></button>
${ALL.filter(needs).length?`<button class="btn block" data-a="due">Ulang kaji ${ALL.filter(needs).length} perkataan yang tertunggak</button>`:""}
<h2>🗺️ Peta pengembaraan</h2>
${CHAPTERS.map((c,ci)=>{const ids=[0,1,2,3,4,5].map(k=>ci*6+k),st=ids.reduce((a,i)=>a+setStars(i),0);return`<section class="chapter" style="--c:${c[2]};--cb:${c[3]}"><div class="row between"><h2>${c[0]} <span class="hz" lang="zh-CN">${c[1]}</span></h2><span class="small">★ ${st}/18</span></div><div class="map">${ids.map(i=>{const s=SETS[i],k=s.w.filter(a=>get(a[0]).learned).length,x=setStars(i);return`<button class="node ${k===10?"done":k?"started":""}" data-a="pick" data-v="${i}" aria-label="Set ${i+1} ${s.n}, ${k} daripada 10, ${x} bintang"><span class="hz" lang="zh-CN">${s.zh.slice(0,4)}</span><span>${i+1}. ${s.n}</span><span class="stars">${"★".repeat(x)}<i>${"★".repeat(3-x)}</i></span><span>${k}/10</span></button>`}).join("")}</div></section>`}).join("")}
<section class="panel stack tight"><h2>🎨 Kedai tema</h2><p class="small muted">Guna syiling daripada Drill dan misi untuk buka warna baharu.</p><div class="themes">${THEMES.map(([k,l,price,col])=>{const own=S.owned.includes(k),on=(S.theme||"oren")===k;return`<button class="swatch" data-g="theme" data-v="${k}" aria-pressed="${on}" ${!own&&S.coins<price?"disabled":""}><i style="background:${col}"></i>${l}<small>${on?"Dipakai":own?"Pakai":"🪙 "+price}</small></button>`}).join("")}</div></section>`};

/* ---------- Drill: bina giliran ---------- */
function drillWords(n){
  const s=dscope==="smart"?null:dscope==="all"?ALL:ALL.filter(w=>w.set===+dscope);
  if(s)return shuffle(s).sort((a,b)=>mastery(a.h)-mastery(b.h)).slice(0,n);
  // Pintar: lemah dahulu, kemudian perkataan baharu mengikut urutan peta.
  const weak=shuffle(ALL.filter(w=>get(w.h).learned&&mastery(w.h)<.8)).sort((a,b)=>needs(b)-needs(a)||get(b.h).lapses-get(a.h).lapses).slice(0,Math.ceil(n*.6));
  const fresh=ALL.filter(w=>!get(w.h).learned).slice(0,n-weak.length);
  const rest=shuffle(ALL.filter(w=>get(w.h).learned&&!weak.includes(w))).slice(0,n-weak.length-fresh.length);
  return shuffle([...weak,...fresh,...rest]);
}
function startDrill(){
  const L=LEVELS[dlvl],words=drillWords(L[2]),pickOf=a=>a[Math.random()*a.length|0];
  const useType=S.dtype!==false,useWrite=S.dwrite!==false;
  const plans=words.map(()=>{
    const p=[pickOf([0,3]),pickOf([1,2,5]),useWrite?"w":pickOf([1,5])];
    if(L[3]>=4)p.push(useType?"t":pickOf([0,2]));
    if(L[3]>=5)p.push(audioOn()?4:pickOf([3,5]));
    if(L[3]===3&&useType&&Math.random()<.5)p[1]="t";
    return p;
  });
  // Pusingan demi pusingan: kenal dahulu, kemudian hasilkan sendiri.
  const queue=[];for(let r=0;r<L[3];r++)queue.push(...shuffle(words.map((w,i)=>({w,t:plans[i][r]}))));
  drill={lvl:dlvl,queue,total:queue.length,cleared:0,lives:L[5],combo:0,best:0,score:0,tries:0,first:0,seen:new Set(),missed:[],state:"ask",left:0,begin:Date.now(),words};
  go("drill");nextQ();
}
const secsFor=q=>{const b=LEVELS[drill.lvl][4];return q.t==="w"?Math.max(30,b*3)*q.w.h.length:q.t==="t"?Math.max(20,b*3):b};
function nextQ(){
  const q=drill.queue[0];
  if(!q)return finishDrill(true);
  drill.state="ask";drill.pick=null;drill.ci=0;drill.miss=0;
  q.o=typeof q.t==="number"?options(q.w):null;
  drill.max=drill.left=secsFor(q);
  render();window.scrollTo(0,0);
  if(q.t===4)speak(q.w.h);
}
// Dipanggil sekali bagi setiap soalan.
function judge(good,why){
  if(!drill||drill.state!=="ask")return;
  const q=drill.queue.shift(),w=q.w,id=drill.tries,key=w.h+":"+q.t,first=!drill.seen.has(key);
  drill.seen.add(key);drill.tries=id+1;drill.state="fb";drill.last={q,good,why};
  const sk=q.t==="w"?"write":q.t==="t"?"type":QT[q.t].sk;
  if(first){attempt(w,sk,good?1:0);if(good)drill.first++}
  const r=rec(w.h);if(!r.learned){r.learned=true;quest("learn")}
  if(good){
    drill.cleared++;drill.combo++;drill.best=Math.max(drill.best,drill.combo);
    drill.score+=10*Math.min(3,1+Math.floor(drill.combo/5));quest("correct");gain(2*LEVELS[drill.lvl][6]);
  }else{
    drill.combo=0;if(LEVELS[drill.lvl][5])drill.lives--;
    if(!drill.missed.includes(w)){drill.missed.push(w);lapse(w)}
    drill.queue.splice(Math.min(4,drill.queue.length),0,{w,t:q.t});save();
  }
  if(writer){writer.cancelQuiz();writer=null}
  render();const b=$("dn");if(b){b.scrollIntoView({block:"nearest"});}
}
function afterFb(){
  if(LEVELS[drill.lvl][5]&&drill.lives<=0)return finishDrill(false);
  nextQ();
}
function finishDrill(won){
  const L=LEVELS[drill.lvl],answered=drill.seen.size,acc=answered?Math.round(drill.first/answered*100):0,n=drill.words.length;
  let medal="",coins=0,xp=0;
  if(won){
    medal=acc>=90?"🥇":acc>=75?"🥈":"🥉";
    coins=Math.round((n*L[6]+(acc>=90?30:acc>=75?15:5))*(1+heroBonus()/100));xp=n*5*L[6];
    S.coins+=coins;S.drills.push({d:today(),l:drill.lvl,acc,m:medal,s:drill.score});S.drills=S.drills.slice(-60);quest("drill");gain(xp);
  }
  S.bestScore=Math.max(S.bestScore,drill.score);save();
  drill.state="end";drill.result={won,acc,medal,coins,xp,open:false,mins:Math.max(1,Math.round((Date.now()-drill.begin)/6e4))};
  render();window.scrollTo(0,0);
}

/* ---------- Drill: paparan ---------- */
V.drill=()=>{
  if(!drill){const t=S.drills.slice(-8).reverse();return`<h1>⚡ Drill</h1><p class="muted small">Pengecaman, maksud, pinyin, audio, ayat, menaip dan menulis dalam satu sesi. Jawapan salah akan kembali sehingga anda betul.</p>
<div class="stack tight">${LEVELS.map((L,i)=>`<button class="lvl l${i}" data-g="lvl" data-v="${i}" aria-pressed="${dlvl===i}"><b>${L[0]}</b><span>${L[2]} perkataan · ${L[2]*L[3]} soalan · ${L[4]}s</span><small>${L[1]} · ganjaran ×${L[6]}</small></button>`).join("")}</div>
<label class="small muted">Perkataan untuk dilatih<select id="dscope"><option value="smart" ${dscope==="smart"?"selected":""}>Pintar: yang lemah + perkataan baharu</option><option value="all" ${dscope==="all"?"selected":""}>Rawak daripada semua 300</option>${SETS.map((x,i)=>`<option value="${i}" ${dscope===String(i)?"selected":""}>Set ${i+1}: ${x.n}</option>`).join("")}</select></label>
<div class="panel stack tight small"><label class="row"><input type="checkbox" id="dwrite" ${S.dwrite!==false?"checked":""}> ✍️ Menulis dengan jari</label><label class="row"><input type="checkbox" id="dtype" ${S.dtype!==false?"checked":""}> ⌨️ Menaip dengan keyboard Pinyin</label><label class="row"><input type="checkbox" id="audioq" ${S.audio!==false?"checked":""}> 🔊 Soalan audio (tahap Gila)</label></div>
<button class="drillbtn" data-g="start"><span>⚡</span><b>Mula Drill</b><small>${LEVELS[dlvl][0]}</small></button>
<section class="panel stack tight"><h2>🏆 Bilik trofi</h2><p class="small">Skor terbaik: <b>${S.bestScore}</b> · Drill ditamatkan: <b>${S.drills.length}</b></p>${t.length?`<div class="trophies">${t.map(x=>`<div><b>${x.m}</b>${LEVELS[x.l][0].split(" ")[0]}<br>${x.acc}%</div>`).join("")}</div>`:'<p class="small muted">Tamatkan drill pertama untuk dapat pingat.</p>'}</section>`}
  if(drill.state==="end"){const r=drill.result;return`<div class="result ${r.won?"win":""}"><div class="battle ${r.won?"cheer":"hurt"}">${heroArt()}</div><p class="medal">${r.won?r.medal:"💔"}</p><h1>${r.won?"Drill tamat!":"Nyawa habis"}</h1><p>${r.won?"Anda siapkan semua "+drill.total+" soalan.":"Anda siapkan "+drill.cleared+" daripada "+drill.total+" soalan. Cuba lagi!"}</p></div>
${stat([[r.acc+"%","Betul kali pertama"],[drill.best,"Kombo terbaik"],[drill.score,"Skor"]])}
${r.won?(r.open?`<div class="reward"><p>🪙 +${r.coins} syiling</p><p>✨ +${r.xp} XP</p><p class="small">${r.mins} minit usaha. Padu!</p></div>`:'<button class="chest ready" data-g="open"><span>🎁</span>Ketik untuk buka ganjaran</button>'):""}
${drill.missed.length?missedList(drill.missed):""}
<button class="btn primary block" data-g="start">Drill sekali lagi</button><button class="btn block" data-g="quit">Selesai</button>`}
  const L=LEVELS[drill.lvl],fbk=drill.state==="fb",q=fbk?drill.last.q:drill.queue[0],{w,t}=q;
  const head=`<div class="row between"><button class="btn" data-g="quit">← Henti</button><span>${L[5]?"❤️".repeat(Math.max(0,drill.lives))+"🖤".repeat(L[5]-Math.max(0,drill.lives)):"✅ "+drill.cleared+"/"+drill.total}</span><b class="combo">🔥 ${drill.combo}</b></div>${bar(drill.cleared/drill.total)}
<div class="timer"><i id="tm" style="width:${drill.left/drill.max*100}%"></i></div><p class="small muted row between"><span id="ts">${Math.ceil(drill.left)}s</span><span>Skor ${drill.score}${drill.combo>=5?" · ×"+Math.min(3,1+Math.floor(drill.combo/5)):""}</span></p>`;
  const big=x=>`<div class="panel center" style="padding:20px 12px"><p style="font-size:1.6rem;font-weight:600">${x}</p></div>`;
  if(fbk){const g=drill.last.good;return head+`<div class="fb ${g?"ok":"bad"} center" role="status"><b>${g?"✓ Betul!":"✗ "+(drill.last.why||"Salah")+". Jawapan:"}</b><br><span class="hz" lang="zh-CN">${w.h}</span><br>${w.p} · ${w.m}</div><div class="duo"><div class="battle ${g?"attack":"hurt"}">${heroArt()}</div>${pic(w)}</div><button class="btn primary block" id="dn" data-g="next">Seterusnya</button>`}
  if(t==="w")return head+`<h2>✍️ Tulis perkataan ini</h2>${big(w.p+"<br><small>"+w.m+"</small>")}<p class="center muted small" id="wc"></p><div class="pad" id="pad" aria-label="Ruang menulis"></div><div class="row" style="flex-wrap:nowrap"><button class="btn block" data-g="hint">💡 Tunjuk stroke</button><button class="btn block" data-g="giveup">Tak ingat</button></div>`;
  if(t==="t")return head+`<h2>⌨️ Taip dalam aksara Cina</h2>${big(w.m+"<br><small>"+w.p+"</small>")}<form id="dform" class="stack tight"><input id="din" class="hzin" type="text" lang="zh-CN" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="Jawapan dalam aksara Cina" placeholder="在这里打字"><p id="dw" class="small muted center"></p><button class="btn primary block">Semak</button></form><button class="btn" data-g="giveup">Tak ingat</button>`;
  const T=QT[t],prompt=t===0||t===3?`<div class="dtian">${tian(w.h)}</div>`:t===1?big(w.m):t===2?big(w.p):t===4?`<div class="panel prompt"><button class="btn" data-a="say" data-v="${w.h}">▶ Main sebutan</button><button class="btn" data-g="skipaudio">Langkau audio ⏭</button></div>`:`<div class="panel center"><p class="hz" lang="zh-CN" style="font-size:1.5rem">${w.ex.split(w.h).join("＿＿")}</p><p class="muted small">${w.exm}</p></div>`;
  return head+`<h2>${T.ask}</h2>${prompt}<div class="opts two">${q.o.map((x,k)=>`<button class="${T.opt==="h"?"hz":""}" ${T.opt==="h"?'lang="zh-CN"':""} data-g="mc" data-v="${k}">${x[T.opt]}</button>`).join("")}</div>`;
};

/* ---------- menulis ---------- */
let strokeData=null;
const loadStrokes=()=>strokeData||(strokeData=fetch("strokes.json").then(r=>{if(!r.ok)throw 0;return r.json()}).catch(e=>{strokeData=null;throw e}));
function paintDrill(){
  if(!drill||drill.state!=="ask")return;
  const q=drill.queue[0];
  if(q.t==="t"){$("din").focus();return}
  if(q.t!=="w"||!$("pad"))return;
  const chars=[...q.w.h],c=chars[drill.ci],pad=$("pad"),size=Math.min(pad.clientWidth||300,300);
  $("wc").textContent=chars.map((x,i)=>i<drill.ci?x:i===drill.ci?"◉":"○").join("  ");
  pad.innerHTML="";pad.style.height=size+"px";pad.style.width=size+"px";
  const css=getComputedStyle(document.documentElement),col=n=>css.getPropertyValue(n).trim();
  const wr=HanziWriter.create(pad,c,{width:size,height:size,padding:14,showCharacter:false,showOutline:drill.lvl===0,strokeColor:col("--ink"),outlineColor:col("--grid"),drawingColor:col("--primary"),highlightColor:col("--accent"),drawingWidth:22,
    charDataLoader:(ch,ok,fail)=>loadStrokes().then(d=>ok(d[ch]),e=>{fail(e);toast("Data menulis belum dimuat turun. Soalan dilangkau.");if(drill&&drill.queue[0]===q){drill.queue.shift();drill.total--;nextQ()}})});
  writer=wr;
  wr.quiz({showHintAfterMisses:3,onMistake:()=>{drill.miss++},onComplete:()=>{
    if(writer!==wr||!drill||drill.queue[0]!==q)return;
    if(drill.ci<chars.length-1){drill.ci++;setTimeout(()=>{if(writer===wr)paintDrill()},350)}
    else judge(drill.miss<=2*chars.length,"Terlalu banyak stroke silap");
  }});
}

/* ---------- acara ---------- */
const baseRender=render;
render=function(){
  if(writer){writer.cancelQuiz();writer=null}
  baseRender();applyTheme();
  if(view==="drill")paintDrill();
};
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-g]");if(!b||b.disabled)return;
  const a=b.dataset.g,v=b.dataset.v;
  if(a==="drill"){if(drill&&drill.state==="end")drill=null;go("drill")}
  else if(a==="practice"){scope="auto";quiz=null;go("review")}
  else if(a==="learnnext"){const i=SETS.findIndex(s=>s.w.some(x=>!get(x[0]).learned));setSel=i<0?0:i;lesson=null;go("learn")}
  else if(a==="claim"){const q=day();if(q.claimed||quests().some(x=>x[2]<x[3]))return;q.claimed=true;S.coins+=50;gain(100);toast("🎁 +100 XP dan +50 syiling!")}
  else if(a==="theme"){const t=THEMES.find(x=>x[0]===v);if(!S.owned.includes(v)){if(S.coins<t[2])return;S.coins-=t[2];S.owned.push(v)}S.theme=v;save();render();return}
  else if(a==="lvl"){dlvl=+v;render();return}
  else if(a==="start")return startDrill();
  else if(a==="quit"){drill=null}
  else if(a==="mc"){const q=drill.queue[0];return judge(q.o[+v]===q.w)}
  else if(a==="next")return afterFb();
  else if(a==="giveup")return judge(false,"Tak ingat");
  else if(a==="hint"){if(writer){drill.miss++;const s=writer._quiz&&writer._quiz._currentStrokeIndex||0;writer.highlightStroke(s)}return}
  else if(a==="skipaudio"){const q=drill.queue[0];q.t=[0,1,2,3,5][Math.random()*5|0];if("speechSynthesis"in window)speechSynthesis.cancel();q.o=options(q.w);drill.max=drill.left=secsFor(q)}
  render();window.scrollTo(0,0);
});
document.addEventListener("submit",e=>{
  if(e.target.id!=="dform"||composing||!drill||drill.state!=="ask")return;
  const w=drill.queue[0].w,v=$("din").value.replace(/[\s。，？！.,?!'’]/g,"");
  if(!v)return;
  if(/[a-zA-Z]/.test(v)){$("dw").textContent="Tukar ke keyboard Pinyin dan pilih aksara.";return}
  judge(v===w.h);
});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.id==="dscope"){dscope=t.value;return}
  if(t.id==="dwrite")S.dwrite=t.checked;
  else if(t.id==="dtype")S.dtype=t.checked;
  else if(t.id==="gdate"){const d=Math.floor(Date.parse(t.value)/864e5);if(!(d>today()))return;target().date=d;save();render();return}
  else if(t.id==="greward"){target().reward=t.value.slice(0,60);save();render();return}
  else return;
  save();
});
tick=setInterval(()=>{
  if(!drill||drill.state!=="ask"||view!=="drill"||document.hidden)return;
  drill.left-=.25;
  if($("tm")){$("tm").style.width=Math.max(0,drill.left/drill.max*100)+"%";$("ts").textContent=Math.max(0,Math.ceil(drill.left))+"s"}
  if(drill.left<=0)judge(false,"Masa tamat");
},250);

/* ---------- mula ---------- */
const fromHash=()=>{const h=location.hash.slice(1);if(V.hasOwnProperty(h)&&h!==view){view=h;openWord=null}render()};
addEventListener("hashchange",fromHash);
loadStrokes().catch(()=>{});
fromHash();
