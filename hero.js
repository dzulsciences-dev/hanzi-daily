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

/* ===== Wira chibi rata. Perisai bertukar ikut senjata yang dipakai. ===== */
// Set perisai mengikut senjata
const ARMOR={
  sword:{n:"Pakaian Pengembara",zh:"旅人装"},
  bow:{n:"Perisai Kulit Pemburu",zh:"皮甲"},
  polearm:{n:"Baju Rantai Pengawal",zh:"锁子甲"},
  claymore:{n:"Perisai Besi Kesatria",zh:"铁甲"},
  book:{n:"Jubah Arcana",zh:"法袍"}};

function heroArt(label){
  const h=heroState(),type=h.eq,lv=h.w[type],[,metal,,jewel]=TIERS[lv-1],gold=lv===5;
  const HAIR=h.look==="b"?"#23222e":"#4a2c1d",SHINE=h.look==="b"?"#4a4a62":"#7a5038";
  const SKIN="#f8cfa6",EAR="#f2b98c",RED="#e2503f",REDD="#c8402f",GOLD="#f2c447";
  const P=(d,f,x="")=>`<path d="${d}" fill="${f}" ${x}/>`;
  let s=`<svg class="art chibi t${lv}" viewBox="0 0 250 260" role="img" aria-label="${label||esc(h.name)+" memakai "+ARMOR[type].n+" dengan "+WEAPONS[type].n+" tahap "+lv}">`;
  if(lv>=4)s+=`<g class="aura"><circle cx="118" cy="140" r="104" fill="${jewel}" opacity=".12"/><circle cx="118" cy="140" r="82" fill="${metal}" opacity=".2"/>${gold?`<circle cx="118" cy="140" r="104" fill="none" stroke="#f5b700" stroke-width="3" stroke-dasharray="4 12"/>`:""}</g>`;
  s+=`<ellipse cx="118" cy="244" rx="62" ry="9" fill="#000" opacity=".12"/>`;
  s+=`<g transform="translate(118 54) scale(.98)">`;

  // --- Jubah belakang & barang di belakang ---
  const capeD="M-34,112 Q-54,150 -58,188 L58,188 Q54,150 34,112 Z",capeSh="M34,112 Q54,150 58,188 L32,188 Q34,146 20,116 Z";
  const trim=gold?P("M-58,188 L58,188 L58,181 L-58,181 Z M-58,188 Q-54,150 -34,112 L-29,114 Q-49,150 -52,184 Z M58,188 Q54,150 34,112 L29,114 Q49,150 52,184 Z",GOLD):"";
  const cape=(c,d)=>P(capeD,c)+P(capeSh,d)+trim;
  if(type==="sword")s+=cape("#e9dcc0","#d9caa8");
  if(type==="bow")s+=`<g transform="rotate(-20 26 120)"><rect x="16" y="92" width="18" height="58" rx="6" fill="#8a5a36"/><path d="M20,92 L22,74 L25,92 Z M27,92 L30,70 L32,92 Z" fill="#f4ecdc"/><rect x="16" y="100" width="18" height="5" fill="#6b4630"/></g>`+cape("#4f7d4a","#43693f");
  if(type==="polearm")s+=cape("#3d5a8a","#334c76")+`<circle cx="-40" cy="132" r="22" fill="#8a5a36"/><circle cx="-40" cy="132" r="16" fill="#3f8c8f"/><circle cx="-40" cy="132" r="5" fill="#dfe5ec"/>`;
  if(type==="claymore")s+=cape("#c8402f","#a8342a");

  // --- Kaki ---
  const boot=(c1,c2)=>`<rect x="-24" y="170" width="20" height="20" rx="7" fill="${c1}"/><rect x="4" y="170" width="20" height="20" rx="7" fill="${c2}"/>`;
  s+=type==="claymore"?boot("#aab6c4","#9aa6b5"):type==="book"?boot("#4a2e66","#3e2656"):boot("#6b4630","#5a3a27");

  // --- Badan & perisai ---
  const tunic=(c,d,band)=>P("M-30,112 Q0,104 30,112 L38,170 Q38,178 30,178 L-30,178 Q-38,178 -38,170 Z",c)+P("M30,112 L38,170 Q38,178 30,178 L14,178 Q22,140 18,114 Z",d)+`<rect x="-37" y="168" width="74" height="6" rx="2" fill="${band}"/>`;
  const belt=(y,c)=>`<rect x="-36" y="${y}" width="72" height="11" rx="3" fill="${c}"/><rect x="-8" y="${y-3}" width="16" height="17" rx="4" fill="${GOLD}"/><rect x="-3.5" y="${y+1.5}" width="7" height="8" rx="2" fill="${c}"/>`;
  const armL=(c)=>P("M-30,118 Q-46,130 -46,150 L-34,152 Q-34,136 -24,126 Z",c)+`<circle cx="-40" cy="156" r="9" fill="${SKIN}"/>`;
  const pads=(a,b)=>`<ellipse cx="-30" cy="116" rx="15" ry="10" fill="${a}"/><ellipse cx="30" cy="116" rx="15" ry="10" fill="${b}"/><circle cx="-30" cy="114" r="3" fill="${GOLD}"/><circle cx="30" cy="114" r="3" fill="${GOLD}"/>`;
  let sleeve="#2f6a6c";
  if(type==="sword"){
    s+=tunic("#3f8c8f","#357779","#2f6a6c")+P("M-24,114 L-14,114 L28,152 L20,158 Z","#8a5a36")+belt(146,"#8a5a36")+armL("#357779");
    if(lv>=3)s+=pads("#b8c4d2","#9eacbe");
  }
  if(type==="bow"){
    sleeve="#43693f";
    s+=tunic("#5a8a52","#4f7d4a","#43693f")+P("M-29,114 Q0,106 29,114 L33,160 Q0,166 -33,160 Z","#9a6a42")+P("M29,114 L33,160 Q22,163 14,164 Q20,136 16,112 Z","#875b37")
      +`<path d="M-24,120 L-27,156 M24,120 L27,156" stroke="#d9b98a" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M-10,116 L0,128 L10,116" fill="none" stroke="#6b4630" stroke-width="3"/>`
      +belt(146,"#6b4630")+armL("#4f7d4a")+`<rect x="-50" y="136" width="14" height="12" rx="4" fill="#6b4630"/>`
      +`<rect x="-26" y="162" width="23" height="28" rx="7" fill="#7a4e30"/><rect x="3" y="162" width="23" height="28" rx="7" fill="#6b4630"/><rect x="-27" y="162" width="25" height="6" rx="3" fill="#9a6a42"/><rect x="2" y="162" width="25" height="6" rx="3" fill="#875b37"/>`
      +`<ellipse cx="-30" cy="116" rx="13" ry="9" fill="#875b37"/><ellipse cx="30" cy="116" rx="13" ry="9" fill="#7a5030"/>`;
  }
  if(type==="polearm"){
    sleeve="#7f8b9b";
    s+=tunic("#a7b2c0","#97a3b2","#7f8b9b")
      +`<g stroke="#7f8b9b" stroke-width="1.4" fill="none">${[118,126,134,142,150,158,166].map(y=>`<path d="M-30,${y} q4,-4 8,0 q4,-4 8,0 q4,-4 8,0 q4,-4 8,0 q4,-4 8,0 q4,-4 8,0 q4,-4 8,0 q4,-4 8,0"/>`).join("")}</g>`
      +P("M-14,112 L14,112 L18,176 L0,184 L-18,176 Z","#3d5a8a")+P("M0,112 L14,112 L18,176 L0,184 Z","#334c76")+P("M0,130 L8,140 L0,152 L-8,140 Z",GOLD)
      +belt(150,"#6b4630")+armL("#97a3b2")+pads("#b8c4d2","#9eacbe");
  }
  if(type==="claymore"){
    sleeve="#9aa6b5";
    s+=tunic("#7a3a34","#6a302b","#5a2723")+P("M-30,114 Q0,104 30,114 L32,150 Q0,162 -32,150 Z","#c9d3de")+P("M30,114 L32,150 Q20,156 10,158 Q18,134 14,110 Z","#aab6c4")
      +`<path d="M-20,120 Q-12,116 -6,122" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0,112 L0,156" stroke="#9aa6b5" stroke-width="2"/>`
      +belt(150,"#6b4630")+P("M-36,160 L-30,174 L-12,174 L-14,160 Z M36,160 L30,174 L12,174 L14,160 Z","#b5c0cd")
      +armL("#aab6c4")+`<circle cx="-40" cy="156" r="10" fill="#aab6c4"/>`
      +P("M-48,124 Q-48,104 -24,106 L-20,124 Q-34,130 -48,124 Z","#c9d3de")+P("M-50,132 Q-50,118 -30,118 L-28,130 Q-40,136 -50,132 Z","#aab6c4")
      +P("M48,124 Q48,104 24,106 L20,124 Q34,130 48,124 Z","#aab6c4")+P("M50,132 Q50,118 30,118 L28,130 Q40,136 50,132 Z","#9aa6b5");
  }
  if(type==="book"){
    sleeve="#4a3080";
    s+=P("M-30,112 Q0,104 30,112 L44,182 Q0,190 -44,182 Z","#6d4bb0")+P("M30,112 L44,182 Q30,186 16,188 Q24,146 18,112 Z","#5a3c96")
      +P("M-44,182 Q0,190 44,182 L43,176 Q0,184 -43,176 Z",GOLD)+P("M-6,112 L6,112 L6,186 L-6,186 Z",GOLD,'opacity=".9"')
      +`<rect x="-34" y="144" width="68" height="10" rx="3" fill="#3e2656"/>`+P("M0,124 l3,6 l6,1 l-4.5,4 l1,6 l-5.5,-3 l-5.5,3 l1,-6 l-4.5,-4 l6,-1 z","#ffe08a")
      +P("M-30,118 Q-54,132 -56,158 L-32,160 Q-34,140 -24,126 Z","#5a3c96")+P("M-56,158 L-32,160 L-32,154 L-56,152 Z",GOLD)+`<circle cx="-44" cy="164" r="9" fill="${SKIN}"/>`;
  }

  // --- Kepala ---
  s+=P("M-56,86 Q-64,30 -22,12 Q8,2 36,12 Q64,28 58,86 Z",HAIR);
  const band=type!=="claymore"&&type!=="book";
  if(band)s+=P("M48,30 Q66,22 76,34 Q64,34 60,42 Q56,34 48,38 Z",RED)+P("M56,34 Q66,40 70,52 Q62,48 56,46 Z",REDD);
  s+=`<circle cx="-50" cy="78" r="10" fill="${EAR}"/><circle cx="50" cy="78" r="10" fill="${EAR}"/><ellipse cx="0" cy="76" rx="48" ry="45" fill="${SKIN}"/>`;
  s+=P("M-50,40 Q-56,14 -40,6 L-34,16 Q-30,-2 -14,-6 L-8,8 Q2,-10 20,-6 L18,8 Q36,0 46,12 L40,20 Q56,22 54,42 Z",HAIR);
  if(band)s+=P("M-53,38 Q0,20 53,38 L53,46 Q0,28 -53,46 Z",RED)+P("M-53,38 Q0,20 53,38 L53,40 Q0,22 -53,40 Z","#f07060");
  s+=P("M54,62 Q58,34 34,26 Q8,18 -18,24 Q-44,32 -54,58 L-50,74 L-44,58 L-40,70 L-30,52 L-26,66 L-14,48 L-10,62 L2,46 L6,60 L18,44 L22,58 L32,44 L38,58 L46,46 Z",HAIR);
  s+=`<path d="M-34,30 Q-22,22 -8,22 M2,20 Q12,18 22,20" stroke="${SHINE}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  s+=P("M-54,64 L-46,66 L-46,90 L-52,84 Z",HAIR)+P("M54,64 L46,66 L46,90 L52,84 Z",HAIR);
  s+=`<path d="M-30,66 Q-20,61 -9,64 M9,64 Q20,61 30,66" stroke="#3a2216" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
  for(const x of [-18,18])s+=`<g class="eye"><path d="M${x-8},76 Q${x},70 ${x+8},76" stroke="#2b2220" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="${x}" cy="82" rx="5.5" ry="7" fill="#2b2220"/><circle cx="${x+2}" cy="79" r="1.8" fill="#fff"/></g>`;
  s+=`<path d="M0,88 Q3,94 -1,97" stroke="#e08d6a" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M-9,104 Q1,110 10,102" stroke="#2b2220" stroke-width="3.2" fill="none" stroke-linecap="round"/><ellipse cx="-32" cy="96" rx="7" ry="4" fill="#f4a08f" opacity=".45"/><ellipse cx="32" cy="96" rx="7" ry="4" fill="#f4a08f" opacity=".45"/>`;
  if(type!=="claymore")s+=P("M-30,112 Q0,126 30,112 L32,124 Q0,138 -32,124 Z",RED)+P("M18,120 Q34,124 40,138 Q30,136 24,130 Z",REDD);
  else s+=P("M-34,112 Q0,128 34,112 L36,126 Q0,142 -36,126 Z","#aab6c4");

  // --- Penutup kepala ---
  if(type==="claymore")s+=`<g transform="translate(0 -8)">`+P("M-54,64 Q-56,10 0,6 Q56,10 54,64 L44,64 Q44,30 0,28 Q-44,30 -44,64 Z","#c9d3de")+P("M0,6 Q56,10 54,64 L44,64 Q44,30 0,28 Z","#aab6c4")+`<rect x="-56" y="56" width="16" height="30" rx="6" fill="#aab6c4"/><rect x="40" y="56" width="16" height="30" rx="6" fill="#9aa6b5"/><path d="M-30,20 Q-20,14 -10,16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`+P("M-4,8 Q-8,-20 22,-30 Q14,-12 30,-8 Q10,-4 6,8 Z",gold?GOLD:RED)+`</g>`;
  if(type==="book")s+=`<g transform="translate(0 -6)">`+P("M-66,52 Q0,36 66,52 Q58,64 0,64 Q-58,64 -66,52 Z","#4a3080")+P("M-34,50 Q-30,8 -6,-18 Q6,-34 -10,-48 Q24,-40 28,0 Q32,30 34,50 Z","#6d4bb0")+P("M-10,-48 Q24,-40 28,0 Q32,30 34,50 L10,50 Q14,10 12,-14 Q12,-34 -10,-48 Z","#5a3c96")+`<rect x="-34" y="38" width="68" height="10" fill="${GOLD}"/>`+P("M12,6 l3,6 l6,1 l-4.5,4 l1,6 l-5.5,-3 l-5.5,3 l1,-6 l-4.5,-4 l6,-1 z","#ffe08a")+`</g>`;
  if(gold&&band)s+=P("M-18,24 L-14,6 L-6,16 L0,2 L6,16 L14,6 L18,24 Z",GOLD)+`<circle cx="0" cy="16" r="3.5" fill="#4fc7b4"/>`;

  // --- Senjata + lengan kanan ---
  const low=type==="polearm"||type==="bow";
  const pose={sword:"translate(62 100) rotate(18) scale(.85)",claymore:"translate(62 100) rotate(22) scale(.85)",polearm:"translate(64 122) rotate(4) scale(.8)",bow:"translate(66 118) scale(.85)",book:"translate(60 100) scale(.85)"}[type];
  s+=`<g class="weapon"><g transform="${pose}">${weaponArt(type,lv)}</g>`;
  s+=low?P("M30,116 Q50,112 62,114 L62,128 Q46,130 26,126 Z",sleeve)+`<circle cx="${type==="polearm"?64:66}" cy="121" r="9" fill="${type==="claymore"?"#aab6c4":SKIN}"/>`
        :P("M30,116 Q56,114 62,98 L52,92 Q46,106 24,114 Z",sleeve)+`<circle cx="60" cy="98" r="9" fill="${type==="claymore"?"#aab6c4":SKIN}"/>`;
  s+=`</g></g>`;
  if(lv>=3)s+=star(40,70,8,jewel)+star(214,52,6,metal);
  if(lv>=4)s+=star(30,160,6,metal)+star(226,196,9,jewel);
  if(gold)s+=star(58,32,9,"#f5b700")+star(190,24,7,"#f5b700");
  return s+"</svg>";
}

const stars5=l=>`<span class="stars">${"★".repeat(l)}<i>${"★".repeat(5-l)}</i></span>`;
function stage(){
  const h=heroState(),W=WEAPONS[h.eq],l=h.w[h.eq],next=l<5?UPCOST[l-1]:null,can=next!==null&&S.coins>=next;
  return`<button class="stage" data-h="open"><span class="plate"><b>${esc(h.name)}</b><span>${W.n} · ${TIERS[l-1][0]}</span><span class="armor">🛡️ ${ARMOR[h.eq].n}</span>${stars5(l)}</span>${heroArt()}<span class="stagecta ${can?"ready":""}">${can?"⬆️ Boleh upgrade senjata!":"⚔️ Wira & senjata"}</span></button>`;
}

V.hero=()=>{
  const h=heroState(),k=h.eq,W=WEAPONS[k],l=h.w[k],T=TIERS[l-1],cost=l<5?UPCOST[l-1]:0;
  return`<div class="row between"><button class="btn" data-a="go" data-v="home">← Misi</button><span class="coin">🪙 ${S.coins}</span></div>
<div class="stage big"><span class="plate"><b>${esc(h.name)}</b><span>${W.n} <span class="hz" lang="zh-CN">${W.zh}</span> ${W.py}</span><span class="armor">🛡️ ${ARMOR[k].n} <span class="hz" lang="zh-CN">${ARMOR[k].zh}</span></span>${stars5(l)}</span>${heroArt()}</div>
<section class="panel stack tight" aria-label="Upgrade senjata"><div class="row between"><h2>${T[0]} · Tahap ${l}</h2><span class="small">Bonus syiling Drill: <b>+${heroBonus()}%</b></span></div>
${l<5?`<div class="upnext">${weaponIcon(k,l)}<span aria-hidden="true">➜</span>${weaponIcon(k,l+1)}<p class="small"><b>${TIERS[l][0]}</b><br>bonus +${l*5}%</p></div><button class="btn primary block" data-h="up" ${S.coins<cost?"disabled":""}>Upgrade · 🪙 ${cost}</button>${S.coins<cost?`<p class="small muted center">Perlu ${cost-S.coins} syiling lagi.</p>`:""}`:`<p class="center"><b>Tahap maksimum!</b> ${W.n} anda sudah jadi Naga Emas.</p>`}</section>
<h2>🗡️ Senjata</h2><div class="arsenal">${Object.entries(WEAPONS).map(([id,w])=>{const own=h.w[id];return`<button class="wcard" data-h="weapon" data-v="${id}" aria-pressed="${k===id}" ${!own&&S.coins<w.price?"disabled":""}>${weaponIcon(id,own||1)}<b>${w.n}</b><span class="hz" lang="zh-CN">${w.zh}</span><small>${k===id?"Dipakai":own?"Tahap "+own+" · pakai":"🔒 🪙 "+w.price}</small></button>`}).join("")}</div>
<section class="panel stack tight"><h2>Rupa wira</h2><label class="small">Nama<input type="text" id="hname" maxlength="16" value="${esc(h.name)}"></label><div class="seg">${[["a","Rambut coklat"],["b","Rambut hitam"]].map(([v,t])=>`<button data-h="look" data-v="${v}" aria-pressed="${h.look===v}">${t}</button>`).join("")}</div></section>
<section class="panel small stack tight"><h2>Cara dapat syiling</h2><p>🌶️ Drill Panas: 15 hingga 40<br>🌶️🌶️ Drill Pedas: 35 hingga 60<br>🔥 Drill Gila: 65 hingga 90<br>🎁 Peti misi harian: 50</p><p class="muted">Syiling yang sama digunakan untuk senjata dan tema.</p></section>`;
};

document.addEventListener("click",e=>{
  const b=e.target.closest("[data-h]");if(!b||b.disabled)return;
  const a=b.dataset.h,v=b.dataset.v,h=heroState();let flash=false;
  if(a==="open"){go("hero");render();window.scrollTo(0,0);return}
  if(a==="up"){const l=h.w[h.eq],c=UPCOST[l-1];if(l>=5||S.coins<c)return;S.coins-=c;h.w[h.eq]=l+1;flash=true;toast(`✨ ${WEAPONS[h.eq].n} naik ke ${TIERS[l][0]}!`)}
  else if(a==="weapon"){if(!h.w[v]){const p=WEAPONS[v].price;if(S.coins<p)return;S.coins-=p;h.w[v]=1;toast(`Senjata baharu: ${WEAPONS[v].n}! 🛡️ ${ARMOR[v].n}`)}else if(h.eq!==v)toast(`🛡️ Perisai bertukar: ${ARMOR[v].n}`);h.eq=v;flash=true}
  else if(a==="look")h.look=v;
  save();render();
  if(flash){window.scrollTo({top:0,behavior:"smooth"});const s=document.querySelector(".stage.big");if(s)s.classList.add("flash")}
});
document.addEventListener("change",e=>{
  if(e.target.id!=="hname")return;
  heroState().name=e.target.value.trim().slice(0,16)||"小云";save();render();
});
