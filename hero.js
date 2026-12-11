"use strict";
/* Wira (adventurer asal) dan senjata. Semua lukisan SVG buatan sendiri. */
const WEAPONS={
  sword:{n:"Pedang",zh:"剑",py:"jiàn",price:0},
  bow:{n:"Busur",zh:"弓",py:"gōng",price:100},
  polearm:{n:"Tombak",zh:"枪",py:"qiāng",price:150},
  claymore:{n:"Pedang Besar",zh:"大剑",py:"dàjiàn",price:200},
  book:{n:"Kitab Sakti",zh:"法书",py:"fǎshū",price:250}};
// [nama tahap, logam, hulu, permata]
const TIERS=[["Latihan","#c3cad2","#8a6a4a","#8a6a4a"],["Perantau","#e0bd8a","#7a4a22","#3b9a46"],["Jed","#a8e6d9","#16766a","#22d3b6"],["Bulan","#d6c3ff","#5b2f99","#c026d3"],["Naga Emas","#ffd84d","#b4380b","#ef2b2b"]];
const UPCOST=[40,80,150,250];

function heroState(){
  const h=S.hero||(S.hero={name:"小云",look:"a",eq:"sword",w:{sword:1}});
  return h;
}
function cleanHero(x){
  if(!x||typeof x!=="object")return null;
  const w={sword:1};
  for(const k in WEAPONS){const l=x.w&&x.w[k];if(Number.isInteger(l)&&l>=1&&l<=5)w[k]=l}
  return{name:String(x.name||"小云").slice(0,16),look:x.look==="b"?"b":"a",eq:w[x.eq]?x.eq:"sword",w};
}
const heroBonus=()=>{const h=heroState();return(h.w[h.eq]-1)*5};

const INK="#3a2418";
const path=(d,fill,extra="")=>`<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const gem=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.8"/><circle cx="${x-r/3}" cy="${y-r/3}" r="${r/3.2}" fill="#fff"/>`;
const star=(x,y,s,c)=>`<path class="spark" d="M${x} ${y-s}Q${x} ${y} ${x+s} ${y}Q${x} ${y} ${x} ${y+s}Q${x} ${y} ${x-s} ${y}Q${x} ${y} ${x} ${y-s}Z" fill="${c}"/>`;

// Senjata dilukis dengan titik genggaman pada (0,0), mata menghala ke atas.
function weaponArt(type,lv){
  const [,metal,hilt,jewel]=TIERS[lv-1],gold=lv===5;
  const wings=(y,s)=>lv>=3?path(`M-6 ${y}Q${-22*s} ${y-2} ${-26*s} ${y-18}Q${-14*s} ${y-8} -4 ${y-10}Z`,gold?"#ffd84d":metal)+path(`M6 ${y}Q${22*s} ${y-2} ${26*s} ${y-18}Q${14*s} ${y-8} 4 ${y-10}Z`,gold?"#ffd84d":metal):"";
  if(type==="sword")return path("M-7 -14L-7 -88L0 -104L7 -88L7 -14Z",metal)+`<path d="M0 -20V-90" stroke="${lv>=3?jewel:"#fff"}" stroke-width="2.5" opacity=".8"/>`+wings(-12,1)+path("M-17 -16H17L13 -8H-13Z",hilt)+path("M-4 -8H4V18H-4Z",hilt)+gem(0,22,5,lv>1?jewel:hilt)+(lv>1?gem(0,-12,4.5,jewel):"");
  if(type==="claymore")return path("M-14 -16L-16 -96L0 -122L16 -96L14 -16Z",metal)+path("M-4 -26L-5 -90L0 -100L5 -90L4 -26Z",lv>=3?jewel:"#e9edf1")+wings(-12,1.35)+path("M-24 -18H24L18 -6H-18Z",hilt)+path("M-5 -6H5V30H-5Z",hilt)+gem(0,34,6,lv>1?jewel:hilt)+(lv>1?gem(0,-13,5.5,jewel):"");
  if(type==="polearm")return path("M-3.5 -96H3.5V72H-3.5Z",hilt)+path("M-4 -92Q-18 -80 -12 -62Q-8 -74 0 -76Q8 -74 12 -62Q18 -80 4 -92Z","#e0402f",'class="tassel"')+path("M0 -134L13 -108L5 -92H-5L-13 -108Z",metal)+wings(-92,1)+(lv>=4?path("M-5 -104Q-30 -112 -24 -132Q-18 -116 -8 -114Z",metal)+path("M5 -104Q30 -112 24 -132Q18 -116 8 -114Z",metal):"")+(lv>1?gem(0,-106,5,jewel):"")+path("M-6 72H6L0 86Z",metal);
  if(type==="bow")return `<path d="M-4 -78L-18 0L-4 78" fill="none" stroke="${lv>=3?jewel:"#8b8f96"}" stroke-width="1.8"/>`+`<path d="M-4 -78Q10 -70 20 -42Q28 -18 0 -8V8Q28 18 20 42Q10 70 -4 78" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4 -78Q10 -70 20 -42Q28 -18 0 -8V8Q28 18 20 42Q10 70 -4 78" fill="none" stroke="${lv===1?hilt:metal}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`+(lv>=3?path("M16 -48Q36 -52 40 -70Q26 -64 14 -62Z",metal)+path("M16 48Q36 52 40 70Q26 64 14 62Z",metal):"")+path("M-5 -11H5V11H-5Z",hilt)+(lv>1?gem(22,-38,5,jewel)+gem(22,38,5,jewel):"")+(lv>=4?`<path d="M-30 0H34" stroke="${jewel}" stroke-width="3.5"/><path d="M44 0L30 -7V7Z" fill="${jewel}"/>`:"");
  // kitab terapung
  return`<g class="float" transform="translate(8 -44)">`+(lv>=3?`<ellipse rx="40" ry="38" fill="${jewel}" opacity=".18"/>`:"")+path("M0 -18Q-16 -28 -32 -20V20Q-16 12 0 22Q16 12 32 20V-20Q16 -28 0 -18Z",hilt)+path("M0 -13Q-14 -22 -27 -16V14Q-14 8 0 16Q14 8 27 14V-16Q14 -22 0 -13Z","#fffaf0")+`<path d="M0 -13V16" stroke="${INK}" stroke-width="2"/><text x="-13" y="4" text-anchor="middle" font-size="14" fill="${INK}">书</text><text x="13" y="4" text-anchor="middle" font-size="14" fill="${lv>1?jewel:INK}">法</text>`+(lv>1?gem(0,-26,5,jewel):"")+(lv>=4?star(-36,-24,8,metal)+star(36,24,8,metal):"")+(gold?path("M-32 -20Q-46 -34 -44 -48Q-34 -32 -22 -26Z","#ffd84d")+path("M32 -20Q46 -34 44 -48Q34 -32 22 -26Z","#ffd84d"):"")+"</g>";
}

function weaponIcon(type,lv){
  const box={sword:"-34 -108 68 136",claymore:"-40 -126 80 168",polearm:"-60 -138 120 228",bow:"-40 -84 90 168",book:"-48 -100 112 112"}[type];
  return`<svg class="wicon t${lv}" viewBox="${box}" aria-hidden="true">${weaponArt(type,lv)}</svg>`;
}

function heroArt(label){
  const h=heroState(),type=h.eq,lv=h.w[type],[,metal,,jewel]=TIERS[lv-1],b=h.look==="b";
  const hair=b?"#5a2d52":"#6b3a1e",tip=b?"#e46a9a":"#f08a24",coat=b?"#2f6f8f":"#1f6f68",skin="#ffd9b8";
  const pose={sword:"translate(176 176) rotate(16)",claymore:"translate(178 174) rotate(24)",polearm:"translate(182 168) rotate(6)",bow:"translate(178 168)",book:"translate(176 172)"}[type];
  let s=`<svg class="art t${lv}" viewBox="0 0 250 260" role="img" aria-label="${label||esc(h.name)+" dengan "+WEAPONS[type].n+" tahap "+lv}">`;
  if(lv>=4)s+=`<g class="aura"><circle cx="118" cy="140" r="104" fill="${jewel}" opacity=".12"/><circle cx="118" cy="140" r="82" fill="${metal}" opacity=".2"/>${lv===5?`<circle cx="118" cy="140" r="104" fill="none" stroke="#f5b700" stroke-width="3" stroke-dasharray="4 12"/>`:""}</g>`;
  s+=`<ellipse cx="116" cy="243" rx="62" ry="9" fill="#000" opacity=".14"/>`;
  // rambut belakang
  if(b)s+=path("M150 62Q206 66 200 126Q196 160 214 178Q176 178 170 140Q166 110 146 100Z",hair)+path("M196 160Q202 174 214 178Q196 178 186 168Z",tip);
  else s+=path("M64 96Q50 130 66 142L78 128L92 146L112 134L134 148L146 130L166 140Q176 118 166 94Z",hair);
  // jubah
  s+=path("M88 140Q58 178 50 226Q78 218 92 230Q110 214 132 228Q150 214 180 224Q170 172 144 140Z",b?"#a8325f":"#c8481a")+(lv===5?`<path d="M54 221Q78 214 92 224Q110 209 132 222Q150 209 176 218" fill="none" stroke="#ffd84d" stroke-width="4"/>`:"");
  // kaki dan kasut
  s+=path("M94 196H112V230H92Z","#4a3a4f")+path("M122 196H140L142 230H122Z","#4a3a4f")+path("M90 222H114V242H78Q78 230 90 232Z","#7a4a2a")+path("M120 222H144V232Q158 232 156 242H120Z","#7a4a2a")+`<path d="M91 228H113M121 228H143" stroke="#f2c14e" stroke-width="3.5"/>`;
  // badan
  s+=path("M92 142Q116 134 142 142L154 204Q118 216 80 204Z",coat)+path("M106 142L118 168L130 142Z","#fff4e0")+`<path d="M82 198Q118 209 152 198" fill="none" stroke="#f2c14e" stroke-width="4"/>`+path("M87 174Q117 184 147 174L149 186Q117 197 85 186Z","#8a5a2b")+path("M110 176H126V191H110Z","#f2c14e")+gem(137,201,7,"#38c9a8")+`<path d="M137 186V194" stroke="${INK}" stroke-width="2"/>`;
  s+=`<path d="M96 144L140 180" stroke="#8a5a2b" stroke-width="6"/>`;
  // lengan kiri (di pinggang)
  s+=path("M94 146Q70 152 68 176L82 184Q86 168 98 162Z",coat)+`<circle cx="78" cy="182" r="9" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>`;
  // skarf
  s+=path("M88 134Q116 156 146 134L148 146Q118 168 86 146Z","#f59e2e")+path("M96 150L82 178L96 174L102 184L108 156Z","#f59e2e");
  // kepala
  s+=`<ellipse cx="116" cy="94" rx="49" ry="46" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>`;
  s+=`<circle cx="68" cy="104" r="8" fill="${skin}" stroke="${INK}" stroke-width="2.5"/><circle cx="164" cy="104" r="8" fill="${skin}" stroke="${INK}" stroke-width="2.5"/>`;
  for(const x of [96,138])s+=`<g class="eye"><ellipse cx="${x}" cy="104" rx="9.5" ry="12.5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="${x}" cy="106" rx="7" ry="10" fill="${b?"#8b3fa8":"#c2650c"}"/><ellipse cx="${x}" cy="108" rx="3.5" ry="5.5" fill="${INK}"/><circle cx="${x-2.5}" cy="101" r="3" fill="#fff"/><circle cx="${x+3}" cy="111" r="1.5" fill="#fff"/><path d="M${x-11} 93Q${x} 86 ${x+11} 93" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></g>`;
  s+=`<ellipse cx="82" cy="119" rx="8" ry="4.5" fill="#ff8f8f" opacity=".6"/><ellipse cx="152" cy="119" rx="8" ry="4.5" fill="#ff8f8f" opacity=".6"/><path d="M108 122Q117 132 126 122Z" fill="#b8402f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
  // rambut depan
  s+=path("M64 108Q54 44 116 40Q180 42 170 108Q160 92 156 74Q148 88 132 92Q136 80 132 70Q118 90 92 94Q100 84 100 74Q86 86 76 90Q70 96 64 108Z",hair);
  s+=path("M112 42Q112 18 140 20Q126 26 128 44Z",hair)+`<path d="M84 60Q96 50 112 48" fill="none" stroke="${tip}" stroke-width="5" stroke-linecap="round"/>`;
  if(b)s+=path("M150 56L174 42L172 66Z","#ffcf4d")+path("M150 56L162 80L144 72Z","#ffcf4d")+gem(152,60,7,"#e0402f")+path("M68 92Q58 130 74 150Q78 128 80 100Z",hair);
  else s+=path("M66 72Q114 52 168 72L166 82Q114 64 68 82Z","#e0402f")+gem(116,65,6,"#f2c14e")+path("M164 74L192 66L184 78L194 90L166 82Z","#e0402f");
  // senjata + tangan kanan
  s+=`<g class="weapon"><g transform="${pose}">${weaponArt(type,lv)}</g>`;
  s+=path(type==="book"?"M140 146Q166 150 178 164L168 176Q158 162 138 162Z":"M140 146Q166 150 180 166L170 180Q158 164 138 162Z",coat);
  s+=`<circle cx="${type==="polearm"?180:176}" cy="172" r="10" fill="${skin}" stroke="${INK}" stroke-width="2.5"/></g>`;
  if(lv>=3)s+=star(40,70,8,jewel)+star(214,52,6,metal);
  if(lv>=4)s+=star(30,160,6,metal)+star(226,196,9,jewel);
  if(lv===5)s+=star(58,32,9,"#f5b700")+star(190,24,7,"#f5b700");
  return s+"</svg>";
}

const stars5=l=>`<span class="stars">${"★".repeat(l)}<i>${"★".repeat(5-l)}</i></span>`;
function stage(){
  const h=heroState(),W=WEAPONS[h.eq],l=h.w[h.eq],next=l<5?UPCOST[l-1]:null,can=next!==null&&S.coins>=next;
  return`<button class="stage" data-h="open"><span class="plate"><b>${esc(h.name)}</b><span>${W.n} · ${TIERS[l-1][0]}</span>${stars5(l)}</span>${heroArt()}<span class="stagecta ${can?"ready":""}">${can?"⬆️ Boleh upgrade senjata!":"⚔️ Wira & senjata"}</span></button>`;
}

V.hero=()=>{
  const h=heroState(),k=h.eq,W=WEAPONS[k],l=h.w[k],T=TIERS[l-1],cost=l<5?UPCOST[l-1]:0;
  return`<div class="row between"><button class="btn" data-a="go" data-v="home">← Misi</button><span class="coin">🪙 ${S.coins}</span></div>
<div class="stage big"><span class="plate"><b>${esc(h.name)}</b><span>${W.n} <span class="hz" lang="zh-CN">${W.zh}</span> ${W.py}</span>${stars5(l)}</span>${heroArt()}</div>
<section class="panel stack tight" aria-label="Upgrade senjata"><div class="row between"><h2>${T[0]} · Tahap ${l}</h2><span class="small">Bonus syiling Drill: <b>+${heroBonus()}%</b></span></div>
${l<5?`<div class="upnext">${weaponIcon(k,l)}<span aria-hidden="true">➜</span>${weaponIcon(k,l+1)}<p class="small"><b>${TIERS[l][0]}</b><br>bonus +${l*5}%</p></div><button class="btn primary block" data-h="up" ${S.coins<cost?"disabled":""}>Upgrade · 🪙 ${cost}</button>${S.coins<cost?`<p class="small muted center">Perlu ${cost-S.coins} syiling lagi.</p>`:""}`:`<p class="center"><b>Tahap maksimum!</b> ${W.n} anda sudah jadi Naga Emas.</p>`}</section>
<h2>🗡️ Senjata</h2><div class="arsenal">${Object.entries(WEAPONS).map(([id,w])=>{const own=h.w[id];return`<button class="wcard" data-h="weapon" data-v="${id}" aria-pressed="${k===id}" ${!own&&S.coins<w.price?"disabled":""}>${weaponIcon(id,own||1)}<b>${w.n}</b><span class="hz" lang="zh-CN">${w.zh}</span><small>${k===id?"Dipakai":own?"Tahap "+own+" · pakai":"🔒 🪙 "+w.price}</small></button>`}).join("")}</div>
<section class="panel stack tight"><h2>Rupa wira</h2><label class="small">Nama<input type="text" id="hname" maxlength="16" value="${esc(h.name)}"></label><div class="seg">${[["a","Rupa A"],["b","Rupa B"]].map(([v,t])=>`<button data-h="look" data-v="${v}" aria-pressed="${h.look===v}">${t}</button>`).join("")}</div></section>
<section class="panel small stack tight"><h2>Cara dapat syiling</h2><p>🌶️ Drill Panas: 15 hingga 40<br>🌶️🌶️ Drill Pedas: 35 hingga 60<br>🔥 Drill Gila: 65 hingga 90<br>🎁 Peti misi harian: 50</p><p class="muted">Syiling yang sama digunakan untuk senjata dan tema.</p></section>`;
};

document.addEventListener("click",e=>{
  const b=e.target.closest("[data-h]");if(!b||b.disabled)return;
  const a=b.dataset.h,v=b.dataset.v,h=heroState();let flash=false;
  if(a==="open"){go("hero");render();window.scrollTo(0,0);return}
  if(a==="up"){const l=h.w[h.eq],c=UPCOST[l-1];if(l>=5||S.coins<c)return;S.coins-=c;h.w[h.eq]=l+1;flash=true;toast(`✨ ${WEAPONS[h.eq].n} naik ke ${TIERS[l][0]}!`)}
  else if(a==="weapon"){if(!h.w[v]){const p=WEAPONS[v].price;if(S.coins<p)return;S.coins-=p;h.w[v]=1;toast(`Senjata baharu: ${WEAPONS[v].n}!`)}h.eq=v;flash=true}
  else if(a==="look")h.look=v;
  save();render();
  if(flash){window.scrollTo({top:0,behavior:"smooth"});const s=document.querySelector(".stage.big");if(s)s.classList.add("flash")}
});
document.addEventListener("change",e=>{
  if(e.target.id!=="hname")return;
  heroState().name=e.target.value.trim().slice(0,16)||"小云";save();render();
});
