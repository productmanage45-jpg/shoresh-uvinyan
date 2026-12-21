/* ================================================================
   טעמים מפסיקים - WHERE TO STOP IN A POSUK
   Drills' handover, 2026-12-17; Moses's calls, 2026-12-20:
     - the marks come from the Leningrad Codex (trop.json, built by
       tools/trop_build.py): the site's own text carried no trop at all,
       and every one of its 2,878 pesukim matches the codex letter for
       letter and word for word, so nothing here is placed by rule;
     - it runs on every posuk in the site;
     - marks are shown, and a harder setting hides them (his worksheet);
     - the section's name is on hold - it is "טעמים מפסיקים" until he
       names it.
   NOT a chanting section: no tunes, no leining, no audio. The trop is
   punctuation. A stop sign says stop; anything else keeps going.

   UNICODE, MEASURED ON trop.json (write it down - see the handover):
     zarka is U+05AE (ZINOR) 200 times and U+0598 (named ZARQA) 5 times,
     always on ישראל / a word right before a segol. Both are zarka here.
     A posuk carries AT MOST one esnachta - 207 of the 2,878 short pesukim
     have none at all, so nothing here may say "every posuk has one".
   ================================================================ */
const V_TROP=9;
let TROPD=null,TROPfail=false;
function loadTrop(){
  if(TROPD||TROPfail||loadTrop.busy)return;
  loadTrop.busy=true;
  fetchJ("trop.json").then(j=>{TROPD=j;loadTrop.busy=false;render();},
                           ()=>{TROPfail=true;loadTrop.busy=false;render();});
}
/* THE FOUR LEVELS - coworker's note, 2026-12-21, with his chart: the stop
   signs go in the four traditional ranks, from the biggest stop down -
   קיסרים, מלכים, משנים, שלישים. lv is the rank and rk says the same thing
   (1 the biggest). Sof posuk (silluk) ends every posuk; it is taught with
   the esnachta but never asked, because "the last word stops" is free.
   Before this there were eleven signs in five groups of his own, and the
   rest - shalsheles, geresh, pazer, telisha gedola, munach legarmeh - were
   left out of the questions altogether. */
const TSIGN=[
 {id:"et",cp:[0x591],he:"אֶתְנַחְתָּא",en:"Esnachta",lv:1,rk:1},
 {id:"sg",cp:[0x592],he:"סֶגּוֹל",en:"Segol",lv:2,rk:2},
 {id:"sl",cp:[0x593],he:"שַׁלְשֶׁלֶת",en:"Shalsheles",lv:2,rk:2},
 {id:"zk",cp:[0x594],he:"זָקֵף קָטֹן",en:"Zakef katan",lv:2,rk:2},
 {id:"zg",cp:[0x595],he:"זָקֵף גָּדוֹל",en:"Zakef gadol",lv:2,rk:2},
 {id:"tp",cp:[0x596],he:"טִפְּחָא",en:"Tipcha",lv:2,rk:2},
 {id:"rv",cp:[0x597],he:"רְבִיעִי",en:"Revi'i",lv:3,rk:3},
 {id:"zr",cp:[0x5AE,0x598],he:"זַרְקָא",en:"Zarka",lv:3,rk:3},
 {id:"pa",cp:[0x599],he:"פַּשְׁטָא",en:"Pashta",lv:3,rk:3},
 {id:"ys",cp:[0x59A],he:"יְתִיב",en:"Yesiv",lv:3,rk:3},
 {id:"tv",cp:[0x59B],he:"תְּבִיר",en:"Tevir",lv:3,rk:3},
 {id:"gs",cp:[0x59C,0x59D,0x59E],he:"גֵּרֵשׁ / גֵּרְשַׁיִם",en:"Geresh / Gershayim",lv:4,rk:4},
 {id:"pz",cp:[0x5A1,0x59F],he:"פָּזֵר",en:"Pazer",lv:4,rk:4},
 {id:"tg",cp:[0x5A0],he:"תְּלִישָׁא גְדוֹלָה",en:"Telisha gedola",lv:4,rk:4},
 {id:"ml",cp:[],he:"מֻנַּח לְגַרְמֵיהּ",en:"Munach legarmeh",lv:4,rk:4}];
const TRANK=[null,
 {he:"קֵיסָרִים",en:"Emperors",yb:"די גרעסטע סטאָפּס",eb:"the biggest stops"},
 {he:"מְלָכִים",en:"Kings",yb:"גרויסע סטאָפּס",eb:"big stops"},
 {he:"מִשְׁנִים",en:"Viceroys",yb:"מיטלסטע סטאָפּס",eb:"middle stops"},
 {he:"שָׁלִישִׁים",en:"Officers",yb:"קליינע סטאָפּס",eb:"small stops"}];
const TSBY={};TSIGN.forEach(s=>{TSBY[s.id]=s;});
const TR_CP={};TSIGN.forEach(s=>s.cp.forEach(c=>{TR_CP[c]=s.id;}));
/* every divider is one of the signs now, so nothing is left out */
const TR_OUT=[];
const TR_KADMA=0x5A8,TR_MAHPACH=0x5A4,TR_MUNACH=0x5A3,TR_PASEQ=0x5C0,TR_PASHTA=0x599,TR_YESIV=0x59A;

/* the levels: 1-4 the four ranks, 5 the whole posuk, 6 stop-or-go. Stop or
   go was level 0 and is last now (his call): it can only be asked fairly once
   every sign is known, because the answer to "do you stop here?" may be any
   of them. */
const TSETS=[
 {id:"T1",n:1,he:"קֵיסָרִים",en:"קֵיסָרִים",ids:["t_et"],sg:["et"]},
 {id:"T2",n:2,he:"מְלָכִים",en:"מְלָכִים",ids:["t_sg","t_sl","t_zk","t_zg","t_tp"],sg:["sg","sl","zk","zg","tp"]},
 {id:"T3",n:3,he:"מִשְׁנִים",en:"מִשְׁנִים",ids:["t_rv","t_zr","t_pa","t_ys","t_tv","t_imp"],sg:["rv","zr","pa","ys","tv"]},
 {id:"T4",n:4,he:"שָׁלִישִׁים",en:"שָׁלִישִׁים",ids:["t_gs","t_pz","t_tg","t_ml"],sg:["gs","pz","tg","ml"]},
 {id:"T5",n:5,he:"דעם גאַנצן פסוק",en:"The whole posuk",ids:["t_split"],sg:[]},
 {id:"T6",n:6,he:"שטעל אָפּ אָדער גיי",en:"Stop or go",ids:["t_go"],sg:[]}];
const TL_SPLIT=4,TL_GO=5;   /* their places in TSETS */
TSETS.key="trop";TSETS.simple=true;
function tIdsOf(st){return st.ids.slice();}
/* the skills, registered before any record is loaded so every boy gets them */
[["t_go","שטעל אָפּ אָדער גיי","Stop or go"]]
 .concat(TSIGN.map(s=>["t_"+s.id,s.he,s.en]))
 .concat([["t_imp","פַּשְׁטָא אָדער קַדְמָא, יְתִיב אָדער מַהְפַּךְ","Pashta or kadma, yesiv or mahpach"],
          ["t_split","אַ פסוק צעטיילט","A posuk divided"]])
 .forEach(x=>{if(SKMAP[x[0]])return;const s={id:x[0],cat:"trop",he:x[1],en:x[2]};SKILLS.push(s);SKMAP[x[0]]=s;});

let tpLvl=(function(){
  const v=lsGet("tsel2");
  const l=Array.isArray(v)?v.filter(x=>typeof x==="number"&&x>=0&&x<TSETS.length):[];
  return l.length?l:[0];
})();
const tpHide=false;   /* the "hide the trop" switch came off (coworker, 2026-12-21) */
let tpMode="learn";                 /* learn | drill */

/* ---------------- reading the marks ---------------- */
function trRow(pi,vi){const c=TROPD&&TROPD[pi];const v=c&&c[vi];return v?v[1]:null;}
function trMarks(s){
  if(!s||s==="K")return [];
  return s.split(",").map(x=>{const p=x.split(":");return [parseInt(p[0],16),+p[1]];});
}
/* everything the section needs to know about one word */
function trWord(pi,vi,wi){
  const row=trRow(pi,vi);if(!row||wi>=row.length)return null;
  const raw=row[wi];
  if(raw==="K")return {skip:true,ids:[],last:false,stop:false};
  const ms=trMarks(raw),ids=[];
  let skip=false,kad=false,mah=false,mun=false,paseq=false,npa=0;
  let kadAt=-1,mahAt=-1,paAt=-1,ysAt=-1;
  ms.forEach(m=>{const c=m[0];
    if(TR_CP[c]&&ids.indexOf(TR_CP[c])<0)ids.push(TR_CP[c]);
    if(TR_OUT.indexOf(c)>=0)skip=true;
    if(c===TR_KADMA){kad=true;kadAt=m[1];}
    if(c===TR_MAHPACH){mah=true;mahAt=m[1];}
    if(c===TR_MUNACH)mun=true;
    if(c===TR_PASEQ)paseq=true;
    if(c===TR_PASHTA){npa++;paAt=m[1];}
    if(c===TR_YESIV)ysAt=m[1];});
  if(mun&&paseq&&!ids.length)ids.push("ml");     /* munach legarmeh */
  const last=wi===row.length-1;
  const rk=last?0:(ids.length?Math.min.apply(null,ids.map(i=>TSBY[i].rk)):9);
  return {ids:ids,last:last,skip:skip,stop:last||ids.length>0,rk:rk,
          kad:kad,mah:mah,kadAt:kadAt,mahAt:mahAt,npa:npa,paAt:paAt,ysAt:ysAt};
}
/* our own pointed word with the codex's marks set on the same letters */
function trShow(tok,pi,vi,wi,hide){
  const t=String(tok);
  if(hide)return t;
  const row=trRow(pi,vi);if(!row)return t;
  const ms=trMarks(row[wi]);if(!ms.length)return t;
  const L=splitLetters(t);let tail="",head="";
  ms.forEach(m=>{const c=String.fromCharCode(m[0]);
    if(m[0]===TR_PASEQ){tail=" \u05C0";return;}
    /* yesiv and telisha gedola are written BEFORE the word, the way a
       chumash and Sefaria print them (coworker's note, 2026-12-21). Set on
       the first letter, the font tucked the yesiv under it, where it looked
       exactly like a mahpach - the one thing the klal says to tell apart. */
    if(m[0]===TR_YESIV||m[0]===0x5A0){head="\u200F\u00A0"+c;return;}
    const i=Math.max(0,Math.min(L.length-1,m[1]));L[i]+=c;});
  return head+L.join("")+tail;
}
/* A word with no trop at all is read together with the next one, and the
   chumash joins them with a maqaf: עַל־הַלְוִיִּם. Our text had lost the
   maqaf, so the two stood apart like two words (coworker's note). */
function trMaqaf(pi,vi,wi){
  const row=trRow(pi,vi);if(!row||wi>=row.length-1)return false;
  return row[wi]==="";
}
function trLetters(t){return splitLetters(String(t)).filter(x=>/[\u05D0-\u05EA]/.test(x)).length;}
/* every posuk the site holds that the codex has marks for */
let trPoolC=null;
function trPool(){
  if(trPoolC)return trPoolC;
  if(!CH||!TROPD)return [];
  const out=[];
  CH.forEach((pk,pi)=>(pk.v||[]).forEach((vv,vi)=>{
    const row=trRow(pi,vi);if(!row||row.length!==(vv[1]||[]).length)return;
    out.push({pi:pi,vi:vi});}));
  trPoolC=out;return out;
}
function trToks(p){return CH[p.pi].v[p.vi][1]||[];}
function trRef(p){const pk=CH[p.pi],vv=pk.v[p.vi];return pk.p+" "+vCh(pk,vv)+":"+vv[0];}

/* the signs he has opened: every group up to the highest level he picked.
   Each level ADDS; nothing he learnt is ever retired. */
function trOpen(){
  const cap=unlockedUpTo(TSETS,tIdsOf);
  const hi=Math.min(cap,Math.max.apply(null,tpLvl));
  const o=[];for(let i=0;i<=hi;i++)TSETS[i].sg.forEach(s=>o.push(s));
  return {signs:o,hi:hi};
}

/* ---------------- building the questions ----------------
   THE RULE, same as the binyonim: the sign he is ASKED about is always one
   he has opened; wrong answers may come from anywhere; the button row
   follows the answers. */
function trPick(a){return a[(Math.random()*a.length)|0];}
/* a word that can be asked "stop or go?": not the last word (sof posuk would
   make "the last word stops" a free answer), not a divider outside the
   eleven, not a kesiv with no marks */
function trGoQ(wantStop){
  const P=trPool();
  if(typeof wantStop!=="boolean")wantStop=Math.random()<.5;
  for(let n=0;n<400;n++){
    const p=trPick(P),toks=trToks(p),wi=(Math.random()*(toks.length-1))|0;
    const w=trWord(p.pi,p.vi,wi);
    if(!w||w.skip||w.last)continue;
    if(w.stop!==wantStop)continue;
    return {kind:"go",p:p,wi:wi,stop:w.stop,sk:"t_go"};
  }
  return null;
}
/* "which stop sign is this?" - the sign first, then a word carrying only it */
function trNameQ(open){
  if(open.length<2)return null;
  const sid=trPick(open),c=trPick(trSignWords(sid)||[]);
  if(!c)return null;
  let opts=open.slice();
  if(opts.length>4)opts=[sid].concat(shuffle(opts.filter(x=>x!==sid)).slice(0,3));
  return {kind:"name",p:c.p,wi:c.wi,sid:sid,opts:shuffle(opts),sk:"t_"+sid};
}
/* "where does it stop?" - tap the word carrying the sign. The sign must sit
   on exactly one word of the posuk.
   GIVEAWAYS, MEASURED (the handover's Part 10.2): the esnachta sits near the
   middle by definition, and the words that carry a big stop tend to be the
   long ones, so drawing pesukim at random let "tap the middle", "tap the
   longest" and "tap the first word" beat chance. Each candidate is weighted
   (raking over the four tells) so that, across his questions, the answer is
   the middle word, the longest word, the last word before halfway and the
   first word only as often as a blind tap would hit them. */
function trFeat(p,wi){
  const toks=trToks(p),n=toks.length;
  let bl=-1,ties=0;for(let i=0;i<n;i++){const l=trLetters(toks[i][0]);if(l>bl){bl=l;ties=1;}else if(l===bl)ties++;}
  const isL=trLetters(toks[wi][0])===bl;
  return {f:[wi===Math.round((n-1)/2),isL,wi===Math.floor((n-1)/2),wi===0],
          t:[1/n,ties/n,1/n,1/n]};
}
function trRake(list){
  /* list items carry .x = {f:[bool], t:[target chance]} */
  const K=4;list.forEach(c=>{c.w=1;});
  /* the target is the chance of a blind tap on the pesukim as they will
     actually be drawn, so it is recomputed under the current weights */
  for(let it=0;it<60;it++)for(let k=0;k<K;k++){
    let W=0,Wy=0,Wt=0;list.forEach(c=>{W+=c.w;Wt+=c.w*c.x.t[k];if(c.x.f[k])Wy+=c.w;});
    if(!W||!Wy||Wy===W)continue;
    const tg=Wt/W,py=Wy/W,ry=tg/py,rn=(1-tg)/(1-py);
    list.forEach(c=>{c.w*=c.x.f[k]?ry:rn;});}
  let acc=0;list.forEach(c=>{acc+=c.w;c.cw=acc;});
  list.tot=acc;return list;
}
function trDraw(list){
  if(!list.length)return null;
  const r=Math.random()*list.tot;let lo=0,hi=list.length-1;
  while(lo<hi){const m=(lo+hi)>>1;if(list[m].cw<r)lo=m+1;else hi=m;}
  return list[lo];
}
function trWhereQ(open){
  if(!open.length)return null;
  const sid=trPick(open),c=trDraw(trWhereIdx(sid));
  if(!c)return null;
  return {kind:"where",p:c.p,wi:c.wi,sid:sid,sk:"t_"+sid};
}
const trWhereCache={};
function trWhereIdx(sid){
  if(trWhereCache[sid])return trWhereCache[sid];
  const out=[];
  trPool().forEach(p=>{const toks=trToks(p);if(toks.length<4)return;
    let at=-1,n=0,bad=false;
    for(let wi=0;wi<toks.length;wi++){const w=trWord(p.pi,p.vi,wi);if(!w)return;
      if(w.ids.indexOf(sid)>=0){n++;at=wi;if(w.ids.length>1)bad=true;}}
    if(n===1&&!bad)out.push({p:p,wi:at,x:trFeat(p,at)});});
  trWhereCache[sid]=trRake(out);return trWhereCache[sid];
}
/* every word carrying exactly one stop sign, by sign - so "name the sign"
   asks each open sign equally often instead of the common ones more */
let trSignW=null;
function trSignWords(sid){
  if(!trSignW){trSignW={};TSIGN.forEach(s=>{trSignW[s.id]=[];});
    trPool().forEach(p=>{const toks=trToks(p);
      for(let wi=0;wi<toks.length;wi++){const w=trWord(p.pi,p.vi,wi);
        if(w&&!w.skip&&!w.last&&w.ids.length===1)trSignW[w.ids[0]].push({p:p,wi:wi,sid:w.ids[0]});}});}
  return trSignW[sid]||[];
}
/* the impostors: two words with the SAME shape of mark, one a stop and one
   not, and only the PLACE of the mark tells them apart. The two words are
   matched for length exactly, a pashta written twice is never used (two
   marks would give it away), and a kadma or mahpach that happens to sit
   exactly where its twin would sit is never used either - then the place
   cannot tell them apart and the question would be a guess. */
let trImpC=null;
function trImpIdx(){
  if(trImpC)return trImpC;
  const o={pa:{},kad:{},ys:{},mah:{}};
  trPool().forEach(p=>{const toks=trToks(p);
    toks.forEach((tk,wi)=>{const w=trWord(p.pi,p.vi,wi);if(!w||w.skip)return;
      const L=trLetters(tk[0]);
      const put=(k)=>{(o[k][L]=o[k][L]||[]).push({p:p,wi:wi});};
      if(w.ids.length===1&&w.ids[0]==="pa"&&w.npa===1&&!w.kad&&!w.mah)put("pa");
      if(w.ids.length===1&&w.ids[0]==="ys"&&!w.kad&&!w.mah&&w.ysAt===0)put("ys");
      if(!w.ids.length&&w.kad&&!w.mah&&w.npa===0&&w.kadAt<L-1)put("kad");
      if(!w.ids.length&&w.mah&&!w.kad&&w.mahAt>0)put("mah");});});
  trImpC=o;return o;
}
function trImpQ(){
  const I=trImpIdx();
  const pair=Math.random()<.5?["pa","kad"]:["ys","mah"];
  const lens=Object.keys(I[pair[0]]).filter(L=>I[pair[1]][L]);
  if(!lens.length)return null;
  const L=trPick(lens);
  const a=trPick(I[pair[0]][L]),b=trPick(I[pair[1]][L]);
  return {kind:"imp",stop:a,go:b,pair:pair,opts:shuffle([a,b]),sk:"t_imp"};
}
/* "which is the bigger stop?" - two words, different ranks, both signs open */
function trMoreQ(open){
  const rks={};open.forEach(s=>{rks[TSBY[s].rk]=1;});
  if(Object.keys(rks).length<2)return null;
  for(let n=0;n<200;n++){
    const s1=trPick(open),s2=trPick(open);
    if(TSBY[s1].rk===TSBY[s2].rk)continue;
    const A=trSignWords(s1),B=trSignWords(s2);if(!A.length||!B.length)continue;
    const a=trPick(A);const L=trLetters(trToks(a.p)[a.wi][0]);
    const Bl=B.filter(x=>trLetters(trToks(x.p)[x.wi][0])===L);if(!Bl.length)continue;
    const b=trPick(Bl);
    const big=TSBY[s1].rk<TSBY[s2].rk?a:b;
    return {kind:"more",a:a,b:b,big:big,opts:shuffle([a,b]),sk:"t_"+big.sid};
  }
  return null;
}
/* level 6: the whole posuk divided - the esnachta first, then the biggest
   stop inside each half. Only pesukim where each answer is ONE word. */
let trSplitC=null;
function trSplitIdx(){
  if(trSplitC)return trSplitC;
  const out=[];
  trPool().forEach(p=>{const toks=trToks(p);if(toks.length<7)return;
    const ws=toks.map((t,wi)=>trWord(p.pi,p.vi,wi));
    if(ws.some(w=>!w))return;
    const et=ws.map((w,i)=>w.ids.indexOf("et")>=0?i:-1).filter(i=>i>=0);
    if(et.length!==1)return;
    const E=et[0];
    const best=(a,b)=>{let r=9,at=[];for(let i=a;i<b;i++){const w=ws[i];if(w.skip)return null;
      if(!w.ids.length)continue;if(w.rk<r){r=w.rk;at=[i];}else if(w.rk===r)at.push(i);}
      return at.length===1?at[0]:null;};
    const h1=best(0,E),h2=best(E+1,toks.length-1);
    if(h1===null||h2===null)return;
    out.push({p:p,et:E,h1:h1,h2:h2,x:trFeat(p,E)});});
  trSplitC=trRake(out);return trSplitC;
}
function trSplitQ(){const S=trSplitIdx();if(!S.length)return null;
  const s=trDraw(S);return {kind:"split",p:s.p,et:s.et,h1:s.h1,h2:s.h2,step:0,sk:"t_split"};}

let trGoBag=[];   /* kept across sittings, so the balance holds over all of them */
let tpQ=null,tpIdx=0,tpSel=null,tpShown=false,tpRight=0,tpTotal=0;
function tpBuild(){
  if(!trPool().length){tpQ=null;return;}
  const o=trOpen(),hi=o.hi,out=[];
  /* a sign the text never carries (no shalsheles in these pesukim) is
     taught but never asked */
  const open=o.signs.filter(x=>trSignWords(x).length);
  const newest=(TSETS[hi].sg||[]).filter(x=>trSignWords(x).length);
  const askSign=()=>(newest.length&&Math.random()<.5)?newest:open;
  /* the stop-or-go lane is BALANCED by construction - an equal number of
     each, shuffled (taking turns would be a pattern he could ride), so
     "always say go" is worth exactly half */
  const goQ=()=>{if(!trGoBag.length)trGoBag=shuffle([true,true,true,true,false,false,false,false]);return trGoQ(trGoBag.pop());};
  /* 24, the same length as every other drill (DRILL_N) */
  for(let i=0;i<24;i++){
    let q=null;const r=i%7;
    if(hi>=TL_GO&&i%2===0)q=goQ();
    else if(hi>=TL_SPLIT&&r===0)q=trSplitQ();
    else if(hi>=2&&r===1)q=trImpQ();
    else if(r===3)q=trMoreQ(open);
    else if(r===2||r===4||r===6)q=trNameQ(open);
    /* everything else is "tap the word with ...", the flagship */
    if(!q)q=trWhereQ(askSign());
    if(!q&&hi>=TL_GO)q=goQ();
    if(q)out.push(q);
  }
  /* one "can a posuk have two esnachtas?" now and then - a teaching moment,
     not a question to repeat */
  if(Math.random()<.25)out.splice(1+((Math.random()*(out.length-1))|0),0,{kind:"two",sk:"t_et"});
  tpQ=out.slice(0,24);tpIdx=0;tpSel=null;tpShown=false;tpRight=0;tpTotal=0;
}

/* ---------------- words ---------------- */
const TW={
 yi:{band:"וואו שטעלט מען זיך אָפּ אין אַ פסוק",
     why:"די טעמים זאָגן דיר וואו דער פסוק שטעלט זיך אָפּ. מיר לערנען נישט קיין ניגונים — נאָר וואו מען שטעלט זיך אָפּ, אַזוי ווי אַ סטאָפּ־צייכן אויפן וועג.",
     learn:"די סטאָפּ־צייכנס",drill:"פּרובע",
     qGo:"דאָס וואָרט — שטעלט מען זיך דאָ אָפּ, אָדער גייט מען ווייטער?",stop:"שטעל זיך אָפּ",go:"גיי ווייטער",
     qName:"וועלכער סטאָפּ־צייכן שטייט אויף דעם וואָרט?",qWhere:"דריק אויפן וואָרט מיט",
     qWhereH:"וואו וואָלסטו זיך אָפּגעשטעלט? דריק אויפן וואָרט מיט",
     qImp:"ביידע צייכנס זעען אויס די זעלבע. וועלכעס איז דער סטאָפּ?",qMore:"וועלכער איז אַ גרעסערער סטאָפּ?",
     qTwo:"קען אַ פסוק האָבן צוויי אֶתְנַחְתָּאס?",yes:"יאָ",no:"ניין",
     aTwo:"ניין. אַ פסוק האָט נאָר איין אֶתְנַחְתָּא — און אַ קורצער פסוק האָט אַ מאָל בכלל נישט קיין.",
     qSplit:["צעטייל דעם פסוק: דריק אויף דער אֶתְנַחְתָּא — דער גרעסטער סטאָפּ אין מיטן.",
             "יעצט די ערשטע העלפט: דריק אויפן גרעסטן סטאָפּ אין איר.",
             "און די צווייטע העלפט: דריק אויפן גרעסטן סטאָפּ אין איר."],
     half1:"ערשטע העלפט",half2:"צווייטע העלפט",isStop:"דאָס איז אַ סטאָפּ",isGo:"דאָס גייט ווייטער",
     sofp:"סוף פסוק — דער פסוק ענדיגט זיך",big:["דער סוף פון פסוק","אין מיטן פסוק","אַ גרויסער סטאָפּ","אַ מיטלסטער סטאָפּ","אַ קליינער סטאָפּ"],
     imposter:"זעט אויס ווי אַ סטאָפּ — און איז נישט!",
     pashtaWhere:"שטייט אינעם סוף פון וואָרט",yesivWhere:"שטייט פאַרן אָנהייב פון וואָרט",
     kadma:"קַדְמָא — די זעלבע פאָרעם, אָבער אויף דער אות וואו מען לייגט דעם טראָפּ. גייט ווייטער.",
     mahpach:"מַהְפַּךְ — די זעלבע פאָרעם, אָבער אין מיטן וואָרט. גייט ווייטער.",
     onlyStops:"דאָס זיינען די סטאָפּ־צייכנס. אַלע אַנדערע טעמים גייען ווייטער.",
     noData:"די טעמים לאָדן זיך…",ex:"ביישפיל"},
 en:{band:"Where to stop in a posuk",
     why:"The trop marks tell you where a posuk stops. We do not learn the tunes here - only where to stop, like a stop sign on the road.",
     learn:"The stop signs",drill:"Practice",
     qGo:"This word - do you stop here, or keep going?",stop:"Stop",go:"Keep going",
     qName:"Which stop sign is on this word?",qWhere:"Tap the word with",
     qWhereH:"Where would you stop? Tap the word with",
     qImp:"Both marks look the same. Which one is the stop?",qMore:"Which is the bigger stop?",
     qTwo:"Can a posuk have two esnachtas?",yes:"Yes",no:"No",
     aTwo:"No. A posuk has only one esnachta - and a short posuk sometimes has none at all.",
     qSplit:["Split the posuk: tap the esnachta - the big stop in the middle.",
             "Now the first half: tap the biggest stop in it.",
             "And the second half: tap the biggest stop in it."],
     half1:"First half",half2:"Second half",isStop:"That is a stop",isGo:"That keeps going",
     sofp:"Sof posuk - the posuk ends",big:["The end of the posuk","The middle of the posuk","A big stop","A middle stop","A small stop"],
     imposter:"Looks like a stop sign - and is not!",
     pashtaWhere:"sits at the very END of the word",yesivWhere:"sits BEFORE the start of the word",
     kadma:"Kadma - the same shape, but on the letter you stress. It keeps going.",
     mahpach:"Mahpach - the same shape, but inside the word. It keeps going.",
     onlyStops:"These are the stop signs. Every other trop mark keeps going.",
     noData:"Loading the trop…",ex:"Example"}};
function tpw(){return TW[lang]||TW.en;}
function trName(sid){const s=TSBY[sid];return lang==="yi"?s.he:s.en;}
function trRank(rk){const R=TRANK[rk];return (R?R.he+" · ":"")+(tpw().big[rk]||"");}

/* the posuk as a line of words, with one word lit up or all of them tappable */
function trLine(p,opts){
  opts=opts||{};
  const toks=trToks(p),line=el("div","trline");
  toks.forEach((tk,wi)=>{
    const mq=trMaqaf(p.pi,p.vi,wi);
    const t=trShow(tk[0],p.pi,p.vi,wi,opts.hide)+(mq?"\u05BE":"");
    const s=el(opts.tap?"button":"span","trw"+(mq?" mq":""),t);
    if(opts.tap){s.type="button";s.onclick=()=>opts.tap(wi);}
    if(opts.lit===wi)s.classList.add("lit");
    if(opts.cls&&opts.cls[wi])s.classList.add(opts.cls[wi]);
    if(opts.dim&&(wi<opts.dim[0]||wi>opts.dim[1]))s.classList.add("dim");
    line.appendChild(s);
    if(opts.cut&&opts.cut.indexOf(wi)>=0)line.appendChild(el("span","trcut","|"));
  });
  return line;
}
function trBig(p,wi,hide){
  const d=el("div","bigword trbig",trShow(trToks(p)[wi][0],p.pi,p.vi,wi,hide));
  return d;
}

/* ---------------- the view ---------------- */
function viewTrop(){
  host.appendChild(sectionBand(V_TROP,tpw().band,tpw().why));
  loadChumash();loadTrop();
  if(!CH||!TROPD){
    const c=el("div","card");c.style.marginTop="10px";
    if(CHfail||TROPfail){failNote(c);}else c.appendChild(el("div","note",tpw().noData));
    host.appendChild(c);return;}
  const mb=el("div","scopebar");mb.style.marginTop="14px";
  [["learn",tpw().learn],["drill",tpw().drill]].forEach(m=>{
    const b=el("button","pbtn",m[1]);b.type="button";
    b.setAttribute("aria-pressed",tpMode===m[0]?"true":"false");
    b.onclick=()=>{tpMode=m[0];if(m[0]==="drill")tpBuild();render();};mb.appendChild(b);});
  host.appendChild(mb);
  if(tpMode==="drill"){
    levelPicker(TSETS,tpLvl,tIdsOf,()=>{lsSet("tsel2",tpLvl);tpBuild();});
    trDrill();
  }else trLearn();
}
/* an example of a sign out of his own pesukim where possible */
const TR_EXREF=["Gen.1.1","Gen.1.3","Gen.1.7","Gen.1.2","Gen.1.28","Gen.6.4","Num.1.1","Num.1.2","Num.1.10","Num.6.18"];
function trExample(sid){
  const P=trPool();
  const pref=P.filter(p=>{const c=TROPD[p.pi][p.vi];return c&&TR_EXREF.indexOf(c[0])>=0;});
  const look=(list)=>{for(const p of list){const toks=trToks(p);
      for(let wi=0;wi<toks.length;wi++){const w=trWord(p.pi,p.vi,wi);
        if(w&&w.ids.length===1&&w.ids[0]===sid&&(sid!=="pa"||w.npa===1))return {p:p,wi:wi};}}return null;};
  return look(pref)||look(P);
}
/* the four ranks as one chart - the learn page and the klalim show the
   same one, so a boy meets one picture of it, not two */
function trChart(){
  const yi=lang==="yi",box=el("div","trchart");
  box.setAttribute("dir",yi?"rtl":"ltr");
  for(let lv=1;lv<=4;lv++){
    const R=TRANK[lv],row=el("div","trcrow");
    const h=el("div","trch2");
    h.appendChild(el("b",null,(yi?"לעוועל ":"Level ")+lv));
    h.appendChild(el("span","trcname",R.he));
    h.appendChild(el("span","trcsub",yi?R.yb:R.eb));
    row.appendChild(h);
    const names=TSIGN.filter(x=>x.lv===lv).map(x=>x.he);
    if(lv===1)names.push("סִלּוּק ("+(yi?"סוף פסוק":"sof posuk")+")");
    row.appendChild(el("div","trcsigns",names.join(" · ")));
    box.appendChild(row);}
  return box;
}
function trLearn(){
  const cap=unlockedUpTo(TSETS,tIdsOf);
  const top=el("div","card");top.style.marginTop="12px";
  top.appendChild(el("div","help "+lang,tpw().onlyStops));
  top.appendChild(trChart());
  host.appendChild(top);
  const yi=lang==="yi",hiPick=Math.min(cap,Math.max.apply(null,tpLvl));
  TSETS.forEach((st,li)=>{
    const lk=li>cap;
    const sub=li<4?" — "+(yi?TRANK[li+1].yb:TRANK[li+1].eb):"";
    host.appendChild(fold("tl_"+st.id,(yi?"לעוועל ":"Level ")+st.n+" · "+(yi?st.he:st.en)+sub,"",box=>{
      if(lk){box.appendChild(el("div","note",yi?"נאָך נישט אָפן — ענדיג דעם פריערדיגן לעוועל":"Not open yet - finish the level before it"));return;}
      if(li===TL_SPLIT){
        box.appendChild(el("div","help "+lang,yi
          ?"דער גאַנצער פסוק: קודם די אֶתְנַחְתָּא, וואָס צעטיילט אים אין צוויי העלפטן. דערנאָך דער גרעסטער סטאָפּ אין יעדער העלפט."
          :"The whole posuk: first the esnachta, which splits it in two halves. Then the biggest stop inside each half."));
        return;}
      if(li===TL_GO){
        const P=trPool(),p=P.filter(x=>TROPD[x.pi][x.vi][0]==="Gen.1.1")[0]||P[0];
        if(!p)return;
        const toks=trToks(p),cls={},cut=[];
        toks.forEach((t,wi)=>{const w=trWord(p.pi,p.vi,wi);if(w&&w.stop){cls[wi]="lit";cut.push(wi);}});
        box.appendChild(el("div","help "+lang,yi
          ?"ביי יעדן וואָרט פרעג זיך: שטעלט מען זיך דאָ אָפּ, אָדער גייט מען ווייטער? די ווערטער מיט אַ סטאָפּ־צייכן זיינען אָנגעצונדן."
          :"At every word ask: do I stop here, or keep going? The words with a stop sign are lit up."));
        box.appendChild(trLine(p,{cls:cls,cut:cut}));
        const r=el("div","note",trRef(p));r.style.textAlign="center";box.appendChild(r);
        return;}
      if(li===0)box.appendChild(el("div","help "+lang,yi
        ?"סִלּוּק שטייט אויפן לעצטן וואָרט פון יעדן פסוק — סוף פסוק. די אֶתְנַחְתָּא צעטיילט דעם פסוק אין צוויי העלפטן."
        :"Silluk sits on the last word of every posuk - sof posuk. The esnachta splits the posuk in two halves."));
      st.sg.forEach(sid=>{
        const s=TSBY[sid],c=el("div","trcard");
        const h=el("div","trch");h.appendChild(el("b",null,trName(sid)));
        h.appendChild(el("span","chip",trRank(s.rk)));c.appendChild(h);
        const ex=trExample(sid);
        if(ex){c.appendChild(trBig(ex.p,ex.wi,false));
          const r=el("div","note",trRef(ex.p));r.style.textAlign="center";c.appendChild(r);
          c.appendChild(trLine(ex.p,{lit:ex.wi,cut:[ex.wi]}));}
        else c.appendChild(el("div","note",yi?"שטייט נישט אין די פסוקים פון דעם פּראָגראַם.":"Not found in the pesukim in this program."));
        if(sid==="pa")c.appendChild(el("div","help "+lang,(yi?"פַּשְׁטָא ":"Pashta ")+tpw().pashtaWhere+". "+tpw().kadma));
        if(sid==="ys")c.appendChild(el("div","help "+lang,(yi?"יְתִיב ":"Yesiv ")+tpw().yesivWhere+". "+tpw().mahpach));
        box.appendChild(c);});
    },li===hiPick,V_TROP));
  });
}
function trDrill(){
  if(!tpQ)tpBuild();
  if(!tpQ){host.appendChild(el("div","note",tpw().noData));return;}
  const pr=el("div","prog");const b=el("i");b.style.width=(100*tpIdx/Math.max(1,tpQ.length))+"%";pr.appendChild(b);host.appendChild(pr);
  const meta=el("div","pmeta");
  meta.appendChild(el("span",null,Math.min(tpIdx+1,tpQ.length)+" "+tr().of+" "+tpQ.length));
  meta.appendChild(el("span",null,tpRight+"/"+tpTotal+" "+tr().right));
  host.appendChild(meta);
  if(tpIdx>=tpQ.length){host.appendChild(finishCard("tpq",tpRight,tpTotal,()=>{tpBuild();render();}));return;}
  const it=tpQ[tpIdx],c=el("div","card trq");
  const H=tpHide;
  const judge=(ok,extra)=>{tpShown=true;tpTotal++;if(ok)tpRight++;mark([it.sk],ok);
    if(extra)extra();render();};
  const optRow=(list,label,isRight,onPick)=>{
    const box=el("div","opts");
    list.forEach((o,oi)=>{const btn=el("button","optbtn");btn.type="button";
      const l=label(o);if(typeof l==="string")btn.textContent=l;else btn.appendChild(l);
      if(tpShown){btn.disabled=true;if(isRight(o))btn.classList.add("ok");else if(tpSel===oi)btn.classList.add("bad");}
      else btn.onclick=()=>{tpSel=oi;onPick(o);};
      box.appendChild(btn);});
    return box;};
  if(it.kind==="go"){
    c.appendChild(el("div","q",tpw().qGo));
    c.appendChild(trBig(it.p,it.wi,H));
    c.appendChild(trLine(it.p,{lit:it.wi,hide:H}));
    c.appendChild(optRow([true,false],o=>o?tpw().stop:tpw().go,o=>o===it.stop,o=>judge(o===it.stop)));
    if(tpShown){const w=trWord(it.p.pi,it.p.vi,it.wi);
      c.appendChild(el("div","help "+lang,it.stop?(tpw().isStop+(w.ids.length?" — "+trName(w.ids[0]):"")):tpw().isGo));}
  }else if(it.kind==="name"){
    c.appendChild(el("div","q",tpw().qName));
    c.appendChild(trBig(it.p,it.wi,false));
    c.appendChild(trLine(it.p,{lit:it.wi}));
    c.appendChild(optRow(it.opts,o=>trName(o),o=>o===it.sid,o=>judge(o===it.sid)));
  }else if(it.kind==="where"){
    c.appendChild(el("div","q",(H?tpw().qWhereH:tpw().qWhere)+" "+trName(it.sid)));
    const cls={};if(tpShown){cls[it.wi]="ok";if(tpSel!==null&&tpSel!==it.wi)cls[tpSel]="bad";}
    c.appendChild(trLine(it.p,{hide:H&&!tpShown,cls:cls,tap:tpShown?null:(wi)=>{tpSel=wi;judge(wi===it.wi);}}));
    if(tpShown){c.appendChild(el("div","note",trRef(it.p)));
      if(it.sid==="et")trHalves(c,it.p,it.wi);}
  }else if(it.kind==="imp"){
    c.appendChild(el("div","q",tpw().qImp));
    c.appendChild(optRow(it.opts,o=>{const s=el("span","trw",trShow(trToks(o.p)[o.wi][0],o.p.pi,o.p.vi,o.wi,false));return s;},
      o=>o===it.stop,o=>judge(o===it.stop)));
    if(tpShown){
      c.appendChild(el("div","help "+lang,it.pair[0]==="pa"
        ?((lang==="yi"?"פַּשְׁטָא ":"Pashta ")+tpw().pashtaWhere+". "+tpw().kadma)
        :((lang==="yi"?"יְתִיב ":"Yesiv ")+tpw().yesivWhere+". "+tpw().mahpach)));}
  }else if(it.kind==="more"){
    c.appendChild(el("div","q",tpw().qMore));
    c.appendChild(optRow(it.opts,o=>{const s=el("span","trw",trShow(trToks(o.p)[o.wi][0],o.p.pi,o.p.vi,o.wi,false));return s;},
      o=>o===it.big,o=>judge(o===it.big)));
    if(tpShown)it.opts.forEach(o=>c.appendChild(el("div","help "+lang,trName(o.sid)+" — "+trRank(TSBY[o.sid].rk))));
  }else if(it.kind==="two"){
    c.appendChild(el("div","q",tpw().qTwo));
    c.appendChild(optRow([true,false],o=>o?tpw().yes:tpw().no,o=>o===false,o=>judge(o===false)));
    if(tpShown)c.appendChild(el("div","help "+lang,tpw().aTwo));
  }else if(it.kind==="split"){
    /* three taps, one answer: the posuk counts as divided only if all three
       are right, and it is marked once */
    const want=[it.et,it.h1,it.h2][it.step];
    c.appendChild(el("div","q",tpw().qSplit[Math.min(it.step,2)]));
    const cls={},cut=[];
    if(it.step>0){cls[it.et]="ok";cut.push(it.et);}
    if(it.step>1){cls[it.h1]="ok";cut.push(it.h1);}
    if(tpShown){cls[it.h2]=it.ok?"ok":cls[it.h2];if(!it.ok){cls[want]="ok";if(tpSel!==null&&tpSel!==want)cls[tpSel]="bad";}}
    const dim=tpShown?null:(it.step===1?[0,it.et]:it.step===2?[it.et+1,trToks(it.p).length-1]:null);
    c.appendChild(trLine(it.p,{hide:H&&!tpShown,cls:cls,cut:cut,dim:dim,tap:tpShown?null:(wi)=>{
      tpSel=wi;
      if(wi!==want){it.ok=false;judge(false);return;}
      if(it.step<2){it.step++;tpSel=null;render();return;}
      it.ok=true;
      if(rec){if(!rec.tsp)rec.tsp={};rec.tsp[trRef(it.p)]=1;}
      judge(true);}}));
    if(tpShown){c.appendChild(el("div","note",trRef(it.p)));trHalves(c,it.p,it.et);}
  }
  if(tpShown){
    const nx=el("button","btn",tr().next);nx.type="button";nx.style.marginTop="12px";
    nx.onclick=()=>{tpIdx++;tpSel=null;tpShown=false;render();};
    c.appendChild(nx);}
  host.appendChild(c);
}
/* THE POINT OF THE SECTION: the posuk in its two halves, each teitched as a
   piece. The teitch comes from the booklet's own groups; a group that runs
   across the esnachta is shown with the half it starts in. */
function trHalves(c,p,et){
  const pk=CH[p.pi],vv=pk.v[p.vi],toks=trToks(p);
  const gs=tgOf(pk,vv)||[];
  const half=(a,b)=>{const ys=[];gs.forEach(g=>{if(g[0]>=a&&g[0]<=b&&g[2]){
      const y=String(g[2]);ys.push(lang==="yi"?y:((TGEN&&TGEN[y])||""));}});
    return ys.filter(Boolean).join(" ");};
  const box=el("div","trhalves");
  [[0,et,tpw().half1],[et+1,toks.length-1,tpw().half2]].forEach(h=>{
    const d=el("div","trhalf");
    d.appendChild(el("div","k2",h[2]));
    const w=el("div","trhw",toks.slice(h[0],h[1]+1).map((t,k)=>t[0]+(trMaqaf(p.pi,p.vi,h[0]+k)?"\u05BE":" ")).join("").trim());d.appendChild(w);
    const t=half(h[0],h[1]);if(t)d.appendChild(el("div","help "+lang,t));
    box.appendChild(d);});
  c.appendChild(box);
}

/* ---------------- the games ----------------
   Coworker's note, 2026-12-21: the section had no games. One question shape
   for all of them - a word with its trop, and the name of the stop sign on
   it - with the same rule as the drill: the sign ASKED is one he has
   opened, the wrong answers may come from anywhere. */
function trGameSigns(){
  if(!CH||!TROPD){loadChumash();loadTrop();return null;}
  const open=trOpen().signs.filter(x=>trSignWords(x).length);
  const all=TSIGN.map(x=>x.id).filter(x=>trSignWords(x).length);
  return open.length?{open:open,all:all}:null;
}
function trGameWord(sid){
  const c=trPick(trSignWords(sid));if(!c)return null;
  return trShow(trToks(c.p)[c.wi][0],c.p.pi,c.p.vi,c.wi,false);
}
function trGameRound(n){
  const S=trGameSigns();if(!S)return null;
  const sid=trPick(S.open),w=trGameWord(sid);if(!w)return null;
  const fo=shuffle(S.open.filter(x=>x!==sid))
    .concat(shuffle(S.all.filter(x=>x!==sid&&S.open.indexOf(x)<0)));
  const opts=shuffle([sid].concat(fo.slice(0,Math.max(2,n-1))));
  return {q:w,qlabel:tpw().qName,right:trName(sid),opts:opts.map(trName),sk:["t_"+sid],rtl:true};
}
function trGamePair(){
  const S=trGameSigns();if(!S)return null;
  const kinds=S.open.length>=3?S.open:S.all;
  const sid=trPick(kinds),w=trGameWord(sid);if(!w)return null;
  return {a:w,b:trName(sid),sk:["t_"+sid]};
}

/* ---------------- the kloolim, both languages ---------------- */
/* Rewritten to his chart, 2026-12-21: the four levels first, then the few
   lines a boy needs about them. English reads left to right; every Hebrew
   run inside it is its own island. */
function trRulesFold(){
  const yi=lang==="yi";
  const A=yi?[
    "עטלעכע טעמים זאָגן: שטעל זיך אָפּ! אַלע אַנדערע טעמים גייען ווייטער.",
    "די סטאָפּ־צייכנס גייען אין פיר לעוועלס, פון דעם גרעסטן סטאָפּ ביז דעם קלענסטן:"
  ]:[
    "Some trop marks say STOP. Every other trop mark keeps going.",
    "The stop signs come in four levels, from the biggest stop to the smallest:"];
  const B=yi?[
    "אַ פסוק האָט נאָר איין אֶתְנַחְתָּא. זי צעטיילט דעם פסוק אין צוויי העלפטן, און סִלּוּק (סוף פסוק) ענדיגט אים. אַ קורצער פסוק האָט אַ מאָל בכלל נישט קיין אֶתְנַחְתָּא.",
    "אין יעדער העלפט זיינען דאָ קלענערע סטאָפּס, איין לעוועל נאָך דעם אַנדערן. געפין קודם דעם גרעסטן סטאָפּ.",
    "פַּשְׁטָא שטייט אינעם סוף פון וואָרט. די זעלבע פאָרעם אויף דער אות וואו מען לייגט דעם טראָפּ איז אַ קַדְמָא — און קַדְמָא גייט ווייטער.",
    "יְתִיב שטייט פאַרן אָנהייב פון וואָרט. די זעלבע פאָרעם אין מיטן וואָרט איז אַ מַהְפַּךְ — און מַהְפַּךְ גייט ווייטער.",
    "אַ וואָרט אָן קיין טראָפּ איז צוגעבונדן צום קומענדיגן וואָרט מיט אַ מַקָּף (־). מען לייענט זיי צוזאַמען.",
    "פאַרוואָס איז עס וויכטיג? וואו דו שטעלסט זיך אָפּ, טוישט וואָס דער פסוק מיינט. טייטש יעדן שטיק ווי אַ שטיק."
  ]:[
    "A posuk has only ONE esnachta. It splits the posuk into two halves, and silluk (sof posuk) ends it. A short posuk sometimes has no esnachta at all.",
    "Inside each half there are smaller stops, one level after the other. Find the biggest stop first.",
    "Pashta sits at the END of the word. The same shape on the letter you stress is kadma - and kadma does not stop.",
    "Yesiv sits BEFORE the start of the word. The same shape inside the word is mahpach - and mahpach does not stop.",
    "A word with no trop is joined to the next word by a maqaf (־). Read the two together.",
    "Why it matters: where you stop changes what the posuk means. Teitch each piece as a piece."];
  host.appendChild(fold("rl_trop",yi?"וואו שטעלט מען זיך אָפּ — טעמים מפסיקים":"Where to stop - the stop signs","",box=>{
    const para=t=>{const d=el("div","body rulep");
      if(yi)d.textContent=t;
      else{d.innerHTML=hebIsolate(t);d.style.cssText="direction:ltr;text-align:left;font-family:var(--f-en)";}
      return d;};
    A.forEach(t=>box.appendChild(para(t)));
    box.appendChild(trChart());
    B.forEach(t=>box.appendChild(para(t)));
  },false,7));
}

/* ---------------- the posuk tab: the two halves ----------------
   Once he has opened the esnachta, the posuk he teitches is shown cut at it,
   so a posuk he divided is a posuk he then teitches (Part 9). */
function trPosukCut(p){
  if(!TROPD||!rec)return -1;
  const s=rec.skills&&rec.skills.t_et;
  if(!(s&&(s.m||s.a)))return -1;
  const row=trRow(p.pi,p.vi);if(!row)return -1;
  for(let wi=0;wi<row.length;wi++){const w=trWord(p.pi,p.vi,wi);if(w&&w.ids.indexOf("et")>=0)return wi;}
  return -1;
}

/* registering the tab: its band, its subtitle and its name (on hold - his
   own title stands in until he names it) */
BANDS[V_TROP]={g:"linear-gradient(135deg,#C2410C,#F97316)",ink:0,
  icon:"M8.3 2h7.4L22 8.3v7.4L15.7 22H8.3L2 15.7V8.3zm.8 9v2h5.8v-2z"};
BANDSUB[V_TROP]=["וואו מען שטעלט זיך אָפּ אין אַ פסוק","Where to stop in a posuk"];
T.yi.tabs[V_TROP]="טעמים מפסיקים";
/* on the strip right after בנינים, and one of the Learn row when that is on */
if(TABORDER.indexOf(V_TROP)<0)TABORDER.splice(TABORDER.indexOf(4)+1,0,V_TROP);
if(LEARNV.indexOf(V_TROP)<0)LEARNV.push(V_TROP);
T.en.tabs[V_TROP]="Stop signs";
