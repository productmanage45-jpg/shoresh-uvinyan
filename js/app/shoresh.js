"use strict";
/* ---------- VIEW 2: shoresh drill ---------- */
let dq=null,dIdx=0,dStep=0,dSel=[],dOpts=null,dAns=null,dShown=false,dRight=0,dTotal=0,dScope="r:all";
let shSel=[0];   /* which shoresh levels are in play */
let advOn=lsGet("adv")===true;
/* A teitch on top of a card is the question, so it has to be bigger than the
   answers under it. One or two words get the full size; a whole phrase has to
   shrink or it wraps into four lines. */
function askSize(t){
  const n=String(t||"").length;
  return n<=14?"1.9rem":n<=28?"clamp(1.45rem,5vw,1.7rem)":"clamp(1.3rem,4.6vw,1.5rem)";
}
/* what is left of a word once the אותיות השימוש come off */
function wordCore(w){
  const L=splitLetters(w.t),r=(w.r||"").split("");
  if(L.length!==r.length)return L.map(baseLetter).join("");
  return L.filter((c,i)=>r[i]!=="s").map(baseLetter).join("");
}
/* Three words that are NOT from this shoresh. Picked at random they gave the
   answer away twice over: בְּרָכָה and הַבְּרָכָה sat side by side as two
   "different" wrong answers, and nothing on the board shared a letter with
   the shoresh, so the right one stood out without reading it. Now no two
   options are the same word underneath, and the foils that share a letter
   with the shoresh come first. */
function wordFoils(key){
  const w=W[key];if(!w||!w.sh)return [];
  const mine=w.sh.split("-").map(baseLetter);
  const seenT={},seenC={},seenS={};
  seenT[w.t]=1;seenC[wordCore(w)]=1;seenS[w.sh]=1;
  const pool=Object.keys(W).filter(k=>{const x=W[k];
    return x&&!x.nd&&x.sh&&x.sh!==w.sh&&!seenT[x.t];});
  shuffle(pool);
  const share=k=>W[k].sh.split("-").map(baseLetter).filter(c=>mine.indexOf(c)>=0).length;
  /* a bare three-letter word next to three dressed ones is its own giveaway,
     so plain-shoresh foils go to the back of the queue */
  const plain=k=>rootIsPlain(W[k])?1:0;
  pool.sort((a2,b2)=>(plain(a2)-plain(b2))||(share(b2)-share(a2)));
  const out=[];
  for(const k of pool){
    const x=W[k],core=wordCore(x);
    /* and never two foils off the same shoresh - he could cross off a pair
       without reading either of them */
    if(seenT[x.t]||seenC[core]||seenS[x.sh])continue;
    seenT[x.t]=1;seenC[core]=1;seenS[x.sh]=1;out.push(k);
    if(out.length>=3)break;
  }
  return out;
}
function buildQueue(){
  dFit=false;dPool=null;
  const keys=[];const seen={};
  if(dScope.indexOf("r:")===0){
    const live={};shSel.forEach(i=>SHSETS[i].roots.forEach(r=>live[r]=1));
    /* a shoresh he mastered a month ago comes back in beside this level's */
    const rcap=unlockedUpTo(SHSETS,st=>st.roots.map(r=>"r_"+r));
    const back=[];
    SHSETS.forEach((st,i)=>{if(i>rcap)return;
      st.roots.forEach(r=>{if(!live[r]&&isDue("r_"+r))back.push(r);});});
    shuffle(back).slice(0,3).forEach(r=>live[r]=1);
    const take=k=>{const w=W[k];if(!w||!w.sh||w.nd||seen[k])return;
      if(!live[w.sh])return;
      seen[k]=1;keys.push(k);};
    P.forEach(p=>p.w.forEach(pr=>take(pr[0])));
    VWORDS.forEach(w=>{if(w.dk)take(w.dk);});
    SWKEYS.forEach(take);
  } else if(dScope==="v:sel"){
    curWords().forEach(w=>{if(w.dk&&!seen[w.dk]){seen[w.dk]=1;keys.push(w.dk);}});
  } else if(dScope==="v:all"){
    VWORDS.forEach(w=>{if(w.dk&&!seen[w.dk]){seen[w.dk]=1;keys.push(w.dk);}});
  } else if(dScope.indexOf("v:")===0){
    const st=VSETS.filter(x=>x.id===dScope.slice(2))[0];
    (st?st.words:[]).forEach(w=>{if(w.dk&&!seen[w.dk]){seen[w.dk]=1;keys.push(w.dk);}});
  } else
  P.forEach((p,pi)=>{ if(dScope!=="all"&&+dScope!==pi)return;
    p.w.forEach(pair=>{const k=pair[0];if(seen[k])return;seen[k]=1;
      const w=W[k];if(w.nd)return;
      if(w.sh||SK[k])keys.push(k);});});
  const pairs=[];
  keys.forEach(k=>stepsFor(k).forEach(st=>pairs.push([k,st])));
  /* THE שימוש LANE - "take the שימוש letters off: is a shoresh left?"
     It is a two-button question and it used to be handed only to words that
     have NO shoresh, so the answer was no every single time. Measured before
     this: always say no, right 100% of the time. A question a boy can answer
     without knowing the answer is a broken question.
     It is built here rather than in stepsFor because only here can the two
     answers be kept even, and it does three things at once:
       - asks it of words that DO have a shoresh too, so there is a yes;
       - takes an EQUAL number of each, so no is not even the commoner one;
       - takes a few a sitting, sampled fresh each time, because a word with
         no shoresh belongs to no level - all 114 of them arrive at every
         level at once otherwise, which is what made the queue 179 long and
         the question 96.7% no.
     It also makes two skills earnable that were not. Measured over all
     fourteen levels, one at a time and all at once: s_mem could be asked
     about 0 of its 7 words and s_kaf 0 of its 1, because take() above wants
     a root in the live set and these words have none. skillTags is credited
     nowhere else in the program, so neither skill could be earned by anybody
     - and בקי אין שימושים counts s_mem among its nine. */
  (function(){
    const unm=k=>SK[k]&&SK[k].some(id=>!(rec&&rec.skills[id]&&rec.skills[id].m));
    const yes=[],no=[],hseen={};
    const put=k=>{const w=W[k];if(!w||w.nd||hseen[k]||!unm(k))return;
      hseen[k]=1;(w.sh?yes:no).push(k);};
    P.forEach(p=>p.w.forEach(pr=>put(pr[0])));
    VWORDS.forEach(w=>{if(w.dk)put(w.dk);});
    SWKEYS.forEach(put);
    const n=Math.min(yes.length,no.length,6);
    shuffle(yes).slice(0,n).concat(shuffle(no).slice(0,n))
      .forEach(k=>pairs.push([k,"hasroot"]));
  })();
  /* Knowing which letters are the shoresh is not knowing the shoresh. Once per
     root in the live set he is asked what it means, and every other one the
     other way round - a meaning, and which shoresh says it. */
  const rseen={},rkeys=[];
  keys.forEach(k=>{const w=W[k];
    if(!w||!w.sh||rseen[w.sh]||!ROOTMEAN[w.sh])return;
    rseen[w.sh]=1;rkeys.push(k);});
  /* one meaning question per root was about one in nine - he said it hardly
     ever asked. Every root now gets both directions: what does this shoresh
     mean, and which shoresh means this. */
  shuffle(rkeys).forEach(k=>{pairs.push([k,"rmean"]);pairs.push([k,"rmean2"]);});
  /* And the same question the other way round: the shoresh on top, and which
     of four words was built out of it. Picking the shoresh out of a word he is
     already looking at is recognition; this one he has to work out. */
  /* The answer used to come out as the bare shoresh itself - ידע on top and
     יָדַע among the four - which is no question at all. The word has to be
     dressed: a prefix, an ending, or nekudos that move. If a shoresh has no
     such word in play, it gets no question. */
  const wbest={};
  keys.forEach(k=>{const w=W[k];
    if(!w||!w.sh||wbest[w.sh])return;
    if(rootIsPlain(w))return;
    if(wordFoils(k).length<3)return;
    wbest[w.sh]=k;});
  const wkeys=Object.keys(wbest).map(sh=>wbest[sh]);
  shuffle(wkeys).forEach(k=>pairs.push([k,"shword"]));
  const weak=[],done=[];
  pairs.forEach(pr=>{const ids=skillTags(pr[0],pr[1]);
    (rec&&ids.length&&ids.every(i=>rec.skills[i]&&rec.skills[i].m))?done.push(pr):weak.push(pr);});
  dq=qFit(spread(shuffle(weak).concat(shuffle(done))),shSel.length);
  dIdx=0;dSel=[];dOpts=null;dAns=null;dShown=false;dRight=0;dTotal=0;
}
/* keep the same word from coming up twice in a row */
function spread(a){
  for(let i=1;i<a.length;i++){
    if(a[i][0]!==a[i-1][0])continue;
    for(let j=i+1;j<a.length;j++){
      if(a[j][0]===a[i-1][0])continue;
      if(j+1<a.length&&a[j+1][0]===a[i][0])continue;
      const t=a[i];a[i]=a[j];a[j]=t;break;
    }
  }
  return a;
}
/* נ-ת-ן turns up as לָתֵת with no נ anywhere on the page, and ק-ו-ם as
   וַיָּקָם with no ו. Asking a boy to pick the shoresh out of letters that are
   not in front of him is a guess, not a question - so the card tells him
   straight out that one of the three has dropped out of this word. */
function rootHidden(w){
  if(!w||!w.sh)return false;
  const have={};
  splitLetters(w.t).forEach(c=>{have[baseLetter(c)]=1;});
  return w.sh.split("-").some(x=>!have[baseLetter(x)]);
}
/* true when the shoresh is simply the letters you can see, in order, once the
   אותיות השימוש come off - then "what is the shoresh?" answers itself */
function rootIsPlain(w){
  if(!w.sh)return false;
  const L=splitLetters(w.t),r=w.r.split("");
  const vis=L.filter((c,i)=>r[i]!=="s").map(c=>baseLetter(c)).join("-");
  return vis===w.sh.split("-").map(x=>baseLetter(x)).join("-");
}
function stepsFor(k){
  /* Every word either has a shoresh or is one - that is not worth a question.
     The drill holds only the words where knowing the shoresh actually helps,
     and asks one of two things about them: tap the letters that are not from
     the shoresh, or pick the shoresh from four. Where the shoresh is simply
     the letters you can see, the second question answers itself and is left
     out. */
  const w=W[k],s=[];
  if(!w.sh){
    /* A word whose whole lesson IS the שימוש letter - לָאוֹר, וּבֵין, מִתַּחַת,
       כָּמֹהוּ - was dropped from the drill for having no shoresh, and with it
       went three skills that no other word trains: וּ, מ׳ השימוש and כ׳
       השימוש. בקי אין שימושים asks for all eleven, so the medal could not be
       won at all. Those words come back on the question that actually suits
       them: take the שימוש letters off and say whether a shoresh is left. */
    /* The hasroot question is built as its own lane in buildQueue now, not
       here: a step chooser is handed one word at a time and so can never keep
       the two answers even, which is exactly how it came to have only one. */
    return s;
  }
  s.push("root");
  if(!rootIsPlain(w))s.push("shoresh");
  /* HIS CALL, 2026-12-14: "we should not have binyonim questions in the
     shoresh section". The שורש drill asks for the root and the shoresh; the
     binyan has a section of its own and is taught there. The switch that used
     to turn this on has gone from Settings with it - a setting that does
     nothing is worse than no setting. Binyan skills are untouched and still
     trained, and every binyan medal is still winnable, through בנינים. */
  return s;
}
/* one level per binyan, and four for the אותיות: a boy drills the one he was
   taught this week, or any mix of them */
const BIDS=["קל","נפעל","פיעל","פועל","הפעיל","הופעל","התפעל"];
/* Seven small groups, three or so letters each, in the order the path brings
   them. They were four big ones, too much to meet on one level. */
const AGROUPS=[
 {id:"A1",ks:["pre_vav","pre_hey","pre_bet","pre_lamed"],he:"תחיליות — ו ה ב ל",en:"Prefixes — ו ה ב ל"},
 {id:"A2",ks:["pre_mem","pre_kaf","pre_shin"],he:"תחיליות — מ כ שֶׁ",en:"Prefixes — מ כ שֶׁ"},
 {id:"A3",ks:["sy_yud","sy_kaf","sy_vav"],he:"סופיות — מיין, דיין, זיין",en:"Suffixes — my, your, his"},
 {id:"A4",ks:["sy_hey","sy_hu","sy_tav"],he:"סופיות — איר, אים, דו",en:"Suffixes — her, him, you"},
 {id:"A5",ks:["sr_vav","sr_mem","sr_nun"],he:"סופיות — זיי און אונז",en:"Suffixes — they and us"},
 {id:"A6",ks:["sr_kaf","sr_hey","sr_tav"],he:"סופיות — אייך און זיי",en:"Suffixes — you and them"},
 {id:"A7",ks:["e_asid"],he:'תחיליות — אותיות אית"ן',en:'Prefixes — אית"ן letters'}
];
AGROUPS.forEach(g=>{g.f=a=>g.ks.indexOf(a.k)>=0;});
function pickList(key,all){
  const v=lsGet(key);
  const l=Array.isArray(v)?v.filter(x=>all.indexOf(x)>=0):[];
  return l.length?l:all.slice();
}
let binPick=pickList("binpick",BIDS);
/* One binyan at a time, in the order they are taught. Each level is a single
   binyan: a boy meets נפעל only once he knows קל, and the drill still mixes in
   words from the others as foils, so a narrow level is not a giveaway. */
const BORDER=["קל","נפעל","פיעל","פועל","הפעיל","הופעל","התפעל"];
const BSETS=BORDER.map((id,i)=>({id:"B"+(i+1),n:i+1,
  he:"לעוועל "+(i+1),en:"Level "+(i+1),bins:[id]}));
BSETS.key="binyan";BSETS.simple=true;
function bIdsOf(st){return st.bins.map(b=>"b_"+b);}
let bLvl=(function(){
  const v=lsGet("bsel");
  const l=Array.isArray(v)?v.filter(x=>typeof x==="number"&&x>=0&&x<BSETS.length):[];
  return l.length?l:[0];
})();
/* everything downstream still reads binPick, so the chosen levels are poured
   into it rather than threaded through twenty call sites */
function binFromLevels(){
  const o=[];
  bLvl.forEach(i=>{const st=BSETS[i];if(st)st.bins.forEach(b=>{if(o.indexOf(b)<0)o.push(b);});});
  /* a binyan already mastered joins the drill again when it falls due */
  const cap=unlockedUpTo(BSETS,bIdsOf);
  BSETS.forEach((st,i)=>{if(i>cap)return;
    st.bins.forEach(b=>{if(o.indexOf(b)<0&&isDue("b_"+b))o.push(b);});});
  return o.length?o:["קל"];
}
function syncBinPick(){
  const n=binFromLevels();
  if(n.length===binPick.length&&n.every((b,i)=>binPick[i]===b))return false;
  binPick.length=0;n.forEach(b=>binPick.push(b));
  lsSet("binpick",binPick);
  return true;
}
let afxPick=pickList("afxpick",AGROUPS.map(g=>g.id));
/* The four groups used to be four checkboxes and the learn view poured all of
   them onto one screen at once. They are levels now, one group at a time, the
   same ladder as the binyanim - and the learn view is a board of four tiles,
   locked ahead, instead of a wall of cards. */
const ABAND4=[
 {g:"linear-gradient(135deg,#E8622B,#FFA06B)",ink2:"#A63C12",ink3:"#FFCDAE",
  tint:"rgba(232,98,43,.18)",wash:"rgba(232,98,43,.13)",edge:"rgba(232,98,43,.32)",
  icon:"M4 4h7v3.4H7.4V20H4V4zm9.4 0H20v3.4h-6.6V4zm0 6.3H20v3.4h-6.6v-3.4zm0 6.3H20V20h-6.6v-3.4z"},
 {g:"linear-gradient(135deg,#C98400,#FFC861)",ink2:"#8A5A00",ink3:"#FFE2AC",
  tint:"rgba(201,132,0,.18)",wash:"rgba(201,132,0,.13)",edge:"rgba(201,132,0,.32)",
  icon:"M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9z"},
 {g:"linear-gradient(135deg,#7C4DD4,#B38BF5)",ink2:"#56349A",ink3:"#DCC9FF",
  tint:"rgba(124,77,212,.18)",wash:"rgba(124,77,212,.13)",edge:"rgba(124,77,212,.32)",
  icon:"M20 4v16h-7v-3.4h3.6V7.4H13V4h7zM10.6 4v3.4H4V4h6.6zm0 6.3v3.4H4v-3.4h6.6zm0 6.3V20H4v-3.4h6.6z"},
 {g:"linear-gradient(135deg,#5B46C9,#9A8BF0)",ink2:"#3C2E8C",ink3:"#CFC7FA",
  tint:"rgba(91,70,201,.18)",wash:"rgba(91,70,201,.13)",edge:"rgba(91,70,201,.32)",
  icon:"M3 5h18v3H3V5zm0 5.5h18v3H3v-3zM3 16h18v3H3v-3z"}];
const ABAND=[0,0,2,2,3,3,1].map(i=>ABAND4[i]);
const ASETS=AGROUPS.map((g,i)=>({id:"A"+(i+1),n:i+1,gi:i,
  he:"לעוועל "+(i+1),en:"Level "+(i+1),
  /* שֶׁ is marked nd - it hardly turns up in chumash, so the drill never asks
     about it. It still has to be ON the chart, because a boy meets it there,
     but counting it toward the level meant the level could never be finished:
     six of seven mastered and the seventh had no question to answer. */
  ids:AFFIX.filter(a=>g.f(a)&&!a.nd).map(a=>a.id)}));
ASETS.key="affix";ASETS.simple=true;
function aIdsOf(st){return st.ids;}
let aLvl=(function(){
  const v=lsGet("asel");
  const l=Array.isArray(v)?v.filter(x=>typeof x==="number"&&x>=0&&x<ASETS.length):[];
  return l.length?l:[0];
})();
/* everything downstream still reads afxPick */
function syncAfx(){
  const n=aLvl.slice().sort((a,b)=>a-b).map(i=>AGROUPS[i].id);
  if(n.length===afxPick.length&&n.every((x,i)=>afxPick[i]===x))return false;
  afxPick.length=0;n.forEach(x=>afxPick.push(x));
  lsSet("afxpick",afxPick);
  return true;
}
function afxIn(a){return AGROUPS.some(g=>afxPick.indexOf(g.id)>=0&&g.f(a));}
/* chips that toggle one of a set, never letting the last one off */
function pickRow(label,ids,labels,cur,save){
  const row=el("div","chiprow");row.style.marginTop="10px";
  if(label)row.appendChild(el("span","chiplab",label));
  ids.forEach((id,i)=>{
    const on=cur.indexOf(id)>=0;
    const b=el("button","pbtn",labels[i]);b.type="button";
    b.setAttribute("aria-pressed",on?"true":"false");
    b.onclick=()=>{const k=cur.indexOf(id);
      if(k>=0){if(cur.length>1)cur.splice(k,1);}else cur.push(id);
      save(cur);render();};
    row.appendChild(b);});
  const all=el("button","btn ghost",lang==="yi"?"אַלע":"All");all.type="button";
  all.onclick=()=>{cur.length=0;ids.forEach(x=>cur.push(x));save(cur);render();};
  row.appendChild(all);
  return row;
}
let aMode=lsGet("amode")||"afl";   /* the affix section has its own mode now */
let aq=null,aIdx=0,aSel=null,aTap=[],aShown=false,aRight=0,aTotal=0;
function buildAq(){
  const weak=[],done=[];
  const acap2=unlockedUpTo(ASETS,aIdsOf);
  const inOpen=a=>AGROUPS.some((g,gi)=>gi<=acap2&&g.f(a));
  AFFIX.forEach((a,i)=>{
    if(a.nd)return;
    /* this level's letters, plus the ones that have fallen due */
    if(!afxIn(a)&&!(isDue(a.id)&&inOpen(a)))return;
    const sk=rec&&rec.skills[a.id];(sk&&sk.m?done:weak).push(i);});
  /* The same question every single time - "what does this prefix mean?" - is
     half a drill. Every other turn is flipped: the meaning on top and four
     prefixes to choose from. */
  /* A boy can learn "ב means in" off a flashcard and still not find the ב in
     בְּרֵאשִׁית. Every third turn puts a whole word up and asks him to put his
     finger on the piece itself. */
  /* A level holds four to seven letters, so one question each made a round of
     five - he saw the same four cards over and over and said so. Each letter
     now gives every question it can: both ways round, and a tap for each real
     word we have for it. Seven letters become twenty questions instead of
     seven, and no two in a row are about the same letter. */
  const mk=(i,kind,ex)=>({i:i,kind:kind,flip:kind==="flip",ex:ex||null});
  /* Each letter had two hand-written example words, so לָאוֹר and לֵאמֹר came
     round for the ל every time. The examples are drawn from the whole word
     bank now, and a fresh handful is dealt each round. */
  /* A tap question's chance is one over the number of letters in the word, so
     לוֹ and בָּהּ are a coin flip however well he knows the piece - 2.3% of taps
     were landing on a two-letter word and 8.5% on a three-letter one. The taps
     take the longer words; the other two shapes can still use any word, because
     there the word only has to carry the piece, not hide it. */
  const qsFor=i=>{
    const a=AFFIX[i],all=afxWords(a),ex=shuffle(all.slice());
    const long=shuffle(all.filter(t=>splitLetters(t).length>=4));
    const tp=long.length>=3?long:ex;
    const out=[mk(i,"fwd",ex[0]),mk(i,"flip",null)];
    if(tp[0])out.push(mk(i,"tap",tp[0]));
    if(ex[1]){if(tp[1])out.push(mk(i,"tap",tp[1]));out.push(mk(i,"fwd",ex[1]));}
    if(ex[2])out.push(mk(i,"fwd",ex[2]));
    if(tp[2])out.push(mk(i,"tap",tp[2]));
    return out;
  };
  /* deal one question per letter at a time, like cards round a table */
  const deal=list=>{
    const per=shuffle(list.slice()).map(i=>shuffle(qsFor(i)));
    const out=[];
    for(let r=0,more=true;more;r++){ more=false;
      per.forEach(qs=>{if(r<qs.length){out.push(qs[r]);more=true;}}); }
    return out;
  };
  aq=qFit(deal(weak).concat(deal(done)),aLvl.length);
  aIdx=0;aSel=null;aTap=[];aShown=false;aRight=0;aTotal=0;
}
/* An ending on its own means nothing to a boy - he has never seen "הוּ"
   standing by itself in a chumash. So the drill shows a real word with the
   piece we are asking about lit up in its own colour, and the bare letters
   only as a small label underneath. */
function affixBase(t){return splitLetters(t.split(" / ")[0]).map(c=>baseLetter(c[0]));}
/* Every form a row matches, as base letters. A row with `forms` names them
   outright - that is how four אית"ן letters sit on one row. Every other row
   has no `forms` and comes back with exactly what affixBase gave before, so
   nothing else in the program shifts by a single letter. */
function affixForms(a){
  if(a&&a.forms)return a.forms.map(f=>splitLetters(f).map(c=>baseLetter(c[0])));
  return [affixBase(a?a.t:"")];
}
/* Every word in the program that really carries this piece. "Really" is the
   point: the roles say whether that ת is an אית"ן letter or the first letter
   of the shoresh, so תִּזְכֹּר counts for the one and תּוֹרָה for neither. The
   two hand-written examples stay at the front as the clearest ones. */
const AFXEX={};
/* A י at the end is "my" about as often as it is a plural or a סמיכות, and a
   ם at the end is "them" about as often as it is simply the plural. Nothing in
   the letters tells them apart, so those two keep their hand-picked words. */
/* These shapes do not identify themselves, so they take their words from the
   hand-checked ex list only and never scan the bank. yud and mem can each be a
   root letter. And the new plural tav ending: of the 207 words in the chumash
   that end in it, 66 are not the ending at all - nine forms of the root that
   IS tav-nun, plus the standalone pronoun, where the whole word already means
   what the ending means and teitching it would be teitching a word as itself.
   Measured independently by the posuk chat and by this one, and no length rule
   separates them. Compare the singular tav, which the chart IS allowed to
   override against the text because the text measured 233 of 233 clean; this
   one is 141 of 207 and does not earn that. */
/* "זיי / זייער" is two teitchen, not one string: split a teitch into the
   meanings it offers, so two rows that share a meaning can be told apart. */
function sayParts(t){return String(t||"").split("/").map(x=>x.trim()).filter(Boolean);}
/* The same list of meanings, with the bracketed grammar term and the nekudos
   taken off, for deciding whether two OPTIONS say the same thing. The brackets
   were added at seq 272 so the CHART can tell איר (her) from איר (רַבִּים)
   (you, plural), and they do that job well - but they also made two rows that
   mean the same thing compare as different STRINGS, so the no-two-right-answers
   guard stopped seeing them. sr_vav arrived at seq 332 glossed זיי / איר, which
   is exactly sr_tav's איר (רַבִּים); in English it collides with sr_kaf and
   sr_tav both. Measured over every pair of rows: 2 such pairs in Yiddish and 6
   in English slipped the old guard. The chart keeps its brackets; only the foil
   test ignores them. Smallest foil pool under this stricter test is 15 of 20,
   so nothing is starved. */
function sayKeys(t){return sayParts(t).map(x=>String(x)
  .replace(/\([^)]*\)/g,"").replace(/[\u0591-\u05C7]/g,"")
  .replace(/\s+/g," ").trim()).filter(Boolean);}
/* sr_vav joined them on 2026-12-15, on his finding. The bank scan matched any
   final vov carrying the dot inside - and the dot is there in נוּ and in הוּ
   too, where the vov is the tail of a LONGER suffix and not the plural ending
   at all. It served him וָבֹהוּ, asking which part means "they / you (plural)"
   on a word whose הוּ is the second half of בֹהוּ. It also served לָנוּ, מִמֶּנּוּ,
   בְּצַלְמֵנוּ, כִּדְמוּתֵנוּ, כָּמֹהוּ and לְמִינֵהוּ - seven wrong words in fifty-two.
   This is the ambiguity Text named when they left וְנָתְנוּ unmarked: nothing in
   the letters separates the נ of a root from the נ of "us" without the shoresh.
   The bank scan was making that guess. AFX_AMBIG stops it, exactly as it does
   for תֶּם / תֶּן, and the row draws from its hand-checked list alone. */
const AFX_AMBIG={sy_yud:1,sr_mem:1,sr_tav:1,sr_vav:1};
/* His call, 2026-12-11: words whose ending has the right SHAPE and is not the
   ending at all, so they must never be offered under that row. וָבֹהוּ is the
   twin of תֹהוּ, which the role test below already refuses: both are marked
   "x" throughout, nothing known about any letter. תֹהוּ fails on its own
   because the data knows nothing about the whole word, but וָבֹהוּ carries a
   vav the data DOES know, so it passes the knows-something test and reaches a
   boy as a word whose הו means "him". It does not - it is the second half of
   בֹהוּ. Listed here by bare letters, because the nekudos are not the point.
   2026-12-15, his call: BOTH WORDS ARE OUT OF THE BANK ALTOGETHER - "they
   are causing so much confusion". He is right, and it is the better fix:
   this list guards one row at a time, so the moment sr_vav was added the
   same word reached a boy again under a new row. The entry below is now
   belt-and-braces and guards nothing; it stays so that a word put back by
   hand is still refused. */
/* Words that wear an affix's shape without being one. The match is on
   bare consonants, so nekudos order cannot bite.
   HIS CALL 2026-12-15 - all three sit on the "his" row, and all three
   came in through the SCAN rather than the hand-checked ex list. sy_vav
   is 8 hand-written words plus 10 the scan found; sr_vav is all 42
   hand-written, which is why none of this landed on the plural side.
     \u05d5\u05d7\u05d9\u05ea\u05d5 (vechayso) - NOT "his". That vov is the old construct
        ending, so a boy who refuses to call it "his" is RIGHT and the
        program was the one holding the wrong answer.
     \u05d0\u05ea\u05d5 (oisoi) and \u05d3\u05d1\u05e8\u05d5 (dabroi) - his call as well.
   Everything that reads afxWords was serving these as examples of the
   possessive vov: the drill, the chart and the games alike. */
const AFX_NOT={sy_hu:["\u05d5\u05d1\u05d4\u05d5"],sy_vav:["\u05d5\u05d7\u05d9\u05ea\u05d5","\u05d0\u05ea\u05d5","\u05d3\u05d1\u05e8\u05d5"]};
function afxWords(a){
  if(AFXEX[a.k])return AFXEX[a.k];
  /* a.c is the COLOUR class, not the role the data writes. They happen to
     agree for the שימוש letters ("s") and the אית"ן letters ("a"), so the scan
     worked there - and they do NOT agree for an ending, which wears the class
     "x" and is written "k". "x" is what the data writes when it knows NOTHING
     about a letter, so the scan was admitting exactly the words whose ending
     is unmarked and refusing every word whose ending is properly marked:
     עִירוֹ (rrrk), אֹתוֹ (xxk), לָהֶם (skk) and לָכֶם (skk) were all shut out,
     while זַרְעוֹ (rrrx) was let in. Nine words across all ten suffix rows came
     from the bank; every prefix row draws dozens. That is why the endings
     starved, and why seq 254 had to hand-pick 44 words to feed them. */
  const out=[],seen={},want=(a.c==="x")?"k":(a.c||"s");
  const bareW=t=>String(t).replace(/[\u0591-\u05c7]/g,"");
  const notThis=(AFX_NOT[a.k]||[]).map(bareW);
  /* the same word reached us from two tables with its nekudos in a different
     order, which read as two words and put תֹּאכַל in the round twice.
     canonHe is the file's one normaliser - do not write a second one. */
  const key=t=>canonHe(t);
  const add=t=>{const k2=key(t);
    if(notThis.indexOf(bareW(t))>=0)return;
    if(!seen[k2]&&affixAt(t,a).at>=0){seen[k2]=1;out.push(t);}};
  (a.ex||[]).forEach(add);
  if(!AFX_AMBIG[a.k]){
    const tail=(a.g==="sy"||a.g==="sr");
    const exact=splitLetters(String(a.t).split(" / ")[0]);
    Object.keys(W).forEach(k=>{
      const w=W[k];
      if(!w||w.nd||!w.t||!w.r||seen[key(w.t)])return;
      const f=affixAt(w.t,a);
      if(f.at<0)return;
      if(notThis.indexOf(bareW(w.t))>=0)return;
      /* His call, 2026-12-11, on וַיָּשֶׂם: an אית"ן letter is a תחילה - it
         stands at the FRONT of the word. affixAt is allowed to find a prefix
         anywhere in the first three letters, which is right for the שימוש
         letters, because they stack (וּבְ, וְהַ). It is wrong here: it let in
         every vav-hahipuch past tense - וַיָּשֶׂם, וַיִּתֵּן, וַיֵּלְכוּ - where
         the yud really is the אית"ן letter but the word is PAST, because the
         vav in front turned it. A boy asked to find "a verb in the future"
         over וַיָּשֶׂם is being taught something untrue. This also explains the
         one word i74 could not account for: וַיִּתֵּן, yud at index 1. */
      if(a.k==="e_asid"&&f.at!==0)return;
      const r=w.r.split("");
      if(r.length!==f.L.length)return;
      /* an ending has to BE the ending, and it is told apart by its nekudos -
         וֹ is not וּ - so there the letters have to match exactly. A תחילה
         changes its vowel with the word, so the bare letter is enough. */
      if(tail){
        if(f.at+f.n!==f.L.length)return;
        /* The same letter reaches us with its nekudos in either order - the
           chumash writes תָּ as tav+dagesh+kamatz and the affix table wrote it
           tav+kamatz+dagesh. Comparing the raw strings made תָּ match none of
           the 147 words in the chumash that end in it, so "דו" had nothing but
           its three hand-written examples. canonHe sorts the marks by MRANK,
           which still keeps וֹ apart from וּ because they are different marks,
           not a different order. */
        if(!exact.every((c,i)=>canonHe(f.L[f.at+i])===canonHe(c)))return;
        /* This used to also demand a root letter, because תֹהוּ was coming
           through as a word ending in the הוּ that means "him". It is not
           needed any more and it was costing nineteen real words - לוֹ, בּוֹ,
           בָּהּ, לָהֶם, לָכֶם, לָנוּ, כָּמֹהוּ, לְפָנֶיךָ - every one of them a
           particle whose ending the data marks properly but which carries no
           root letter, because a particle has none to carry.
           The two faults were holding each other up: תֹהוּ is marked "xxx",
           nothing known about any of its letters, and the role test above was
           asking for "x", so תֹהוּ matched and the root test had to catch it.
           Now that the test asks for "k", תֹהוּ fails on its own and the root
           test only kept the good words out. Checked: תֹהוּ is still refused. */
      }
      /* What the role test is really for: make sure the letters we are about to
         colour as this piece are not letters the data says are something else.
         So: "k" is the data confirming an ending and always passes; "r", "s"
         and "a" are the data naming it as something else and always fail; "x"
         is the data saying it does not know, and the exact-nekudos match above
         has already proved the shape, so it passes - but only if the data
         knows SOMETHING about this word. תֹהוּ is "xxx", nothing known about
         any letter, and that is the word this has to keep out.
         Demanding "k" outright is too strict: the bank writes "k" 37 times and
         "x" 736, so it would have thrown away וְשָׁמַרְתָּ and אָכָלְתָּ, which are
         plainly right. Demanding "x", which is what it used to do, was the
         fault - it let anything unknown in and refused every ending the data
         had actually marked. */
      const knowsSomething=tail?/[rsa]/.test(w.r):false;
      for(let i=f.at;i<f.at+f.n;i++){
        const c=r[i];
        if(c===want)continue;
        if(tail&&c==="k")continue;
        if(c==="x"&&knowsSomething)continue;
        return;
      }
      seen[key(w.t)]=1;out.push(w.t);
    });
  }
  AFXEX[a.k]=out;
  return out;
}
function affixAt(word,a){
  const L=splitLetters(word),base=L.map(c=>baseLetter(c[0])),forms=affixForms(a);
  for(let fi=0;fi<forms.length;fi++){
    const want=forms[fi],n=want.length;
    let at=-1;
    if(a.g==="pre"){for(let i=0;i+n<=base.length&&i<3;i++){if(want.every((x,k)=>base[i+k]===x)){at=i;break;}}}
    else{for(let i=base.length-n;i>=0;i--){if(want.every((x,k)=>base[i+k]===x)){at=i;break;}}}
    if(at>=0)return {at:at,n:n,L:L};
  }
  return {at:-1,n:(forms[0]||[]).length,L:L};
}
function affixSpans(word,a){
  const f0=affixAt(word,a),L=f0.L,at=f0.at,n=f0.n;
  const f=document.createDocumentFragment();
  L.forEach((ch,i)=>f.appendChild(el("span",(at>=0&&i>=at&&i<at+n)?(a.c||"s"):"",ch)));
  return f;
}
function affixLearn(){
  /* one colour per job: שימוש for the letters that carry a meaning in front of
     the word, אית"ן gold for the four that say who is doing it, and the added
     colour for the endings */
  const lg=el("div","legend");lg.style.marginTop="12px";
  [["lg-s","בְּ",tr().legend[1]],["lg-a","יִ",tr().eitanLeg],["lg-x","ךָ",tr().sufLeg]].forEach(x=>{
    const sp=el("span",x[0]);sp.appendChild(el("i",null,x[1]));
    sp.appendChild(document.createTextNode(x[2]));lg.appendChild(sp);});
  host.appendChild(lg);
  const acap=unlockedUpTo(ASETS,aIdsOf);
  const grid=el("div","bgrid");
  AGROUPS.forEach((grp,gi)=>{
    const lk=gi>acap;
    const mine=AFFIX.filter(a=>grp.f(a));
    /* the chart shows every letter of the level, but only the ones the drill
       actually asks about are counted - otherwise שֶׁ held the level at 6/7 */
    const cnt=mine.filter(a=>!a.nd);
    const done=rec?cnt.filter(a=>rec.skills[a.id]&&rec.skills[a.id].m).length:0;
    const head=el("span","foldg");
    head.appendChild(el("span","foldt",lang==="yi"?grp.he:grp.en));
    const gl=el("span","gl");
    gl.appendChild(el("b","lvn",(lang==="yi"?"לעוועל ":"Level ")+(gi+1)));
    if(!lk)gl.appendChild(document.createTextNode(" \u00b7 "+mine.length+
      (lang==="yi"?" אותיות":" letters")));
    head.appendChild(gl);
    const tag=lk?"":(done===cnt.length?tr().mastered:done+"/"+cnt.length);
    const tile=fold("af_"+grp.id,head,tag,box=>{
      const g=el("div","afgrid");
      mine.forEach(a=>{
        const d=rec&&rec.skills[a.id];
        const c=el("div","afcard");
        if(d&&d.m)c.classList.add("done");
        const t=el("div","aft");t.appendChild(el("span",a.c||"",a.t));c.appendChild(t);
        c.appendChild(el("div","afm",lang==="yi"?a.yi:a.en));
        /* the same four dots the words and the shoroshim carry, so he can see
           on the chart how close each letter is - a letter the drill never
           asks about has nothing to count, so it gets none */
        if(!a.nd){const pw=el("div","afp");pw.appendChild(pips(d));c.appendChild(pw);}
        if(a.rare||a.nd){const e=el("div","afex");e.style.border="0";
          e.textContent=(lang==="yi"?"קומט כמעט נישט פאָר אין חומש — מערסטנס אין תנ"+String.fromCharCode(0x05F4)+"ך":
            "hardly ever comes up in Chumash - mostly in the rest of Tanach");
          c.appendChild(e);}
        const cx=a.cx||a.ex;
        if(cx.length){const e=el("div","afex");
          cx.forEach((x,xi)=>{if(xi)e.appendChild(document.createTextNode("  \u00b7  "));
            e.appendChild(affixSpans(x,a));});
          c.appendChild(e);}
        g.appendChild(c);});
      box.appendChild(g);
    },gi===acap&&!lk,ABAND[gi]);
    tile.classList.add("solo");
    if(lk){
      tile.open=false;tile.classList.add("shut");
      const ic=tile.querySelector(".fi");
      if(ic){ic.innerHTML="";ic.appendChild(svg(P_LOCK));}
      const sm=tile.querySelector("summary");
      if(sm)sm.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();},true);
      tile.addEventListener("toggle",()=>{if(tile.open)tile.open=false;});
    }
    grid.appendChild(tile);});
  host.appendChild(grid);
  host.appendChild(allAffixFold());
}
function allAffixFold(){
  const cap=unlockedUpTo(ASETS,aIdsOf);
  const n=AFFIX.length;
  return lazyFold("ref_affix",(lang==="yi"?"אַלע "+n+" תחיליות און סופיות":"All "+n+" prefixes and suffixes"),"",box=>{
    AGROUPS.forEach((grp,gi)=>{
      box.appendChild(refHead(lang==="yi"?grp.he:grp.en,gi>cap));
      const g=el("div");
      g.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:5px;margin-top:5px;direction:rtl;opacity:"+(gi>cap?".55":"1");
      AFFIX.filter(a=>grp.f(a)).forEach(a=>{
        const r=el("div");
        r.style.cssText="display:flex;gap:8px;align-items:baseline;font-size:.88rem;padding:2px 0";
        const t=el("b");t.style.cssText="font-family:var(--f-heb);font-size:1.15rem;font-weight:700";
        t.appendChild(el("span",a.c||"",a.t));r.appendChild(t);
        const m=el("span",null,lang==="yi"?a.yi:a.en);m.style.color="var(--muted)";r.appendChild(m);
        g.appendChild(r);});
      box.appendChild(g);});
  });
}
function affixDrill(){
  if(!aq)buildAq();
  const pr=el("div","prog");const b=el("i");b.style.width=(100*aIdx/aq.length)+"%";pr.appendChild(b);host.appendChild(pr);
  const meta=el("div","pmeta");
  meta.appendChild(el("span",null,Math.min(aIdx+1,aq.length)+" "+tr().of+" "+aq.length));
  meta.appendChild(el("span",null,aRight+"/"+aTotal+" "+tr().right));
  host.appendChild(meta);
  if(aIdx>=aq.length){
    (function(){ if(revPlan){ revR+=aRight; revT+=aTotal;
      if(revMore()){ host.appendChild(finishCard("aq",aRight,aTotal,()=>{revNext();},revNextLabel())); return; }
      const R=revR,T=revT; revPlan=null;revAt=-1;
      host.appendChild(finishCard("aq",R,T,()=>{revStart();})); return; }
      host.appendChild(finishCard("aq",aRight,aTotal,()=>{buildAq();render();})); })();return;}
  const item=aq[aIdx],idx=item.i,a=AFFIX[idx],kind=item.kind||(item.flip?"flip":"fwd"),
        flip=(kind==="flip"),c=el("div","card");
  c.appendChild(el("div","q",kind==="tap"
    ?tr().qTapAfx.replace("{m}",lang==="yi"?a.yi:a.en)
    :flip?(a.g==="pre"?tr().qPreF:tr().qSufF)
         :(a.g==="pre"?tr().qPre:tr().qSuf)));
  const exw=item.ex||(a.ex&&a.ex.length?a.ex[0]:null);
  if(kind==="tap"){
    const sp=affixAt(exw,a),want=[];
    for(let k=0;k<sp.n;k++)want.push(sp.at+k);
    const row=el("div","tapword");
    sp.L.forEach((ch,i)=>{
      const b=el("button","lt",ch);b.type="button";
      if(aShown){b.disabled=true;
        if(want.indexOf(i)>=0)b.classList.add(aTap.indexOf(i)>=0?"ok":"miss");
        else if(aTap.indexOf(i)>=0)b.classList.add("bad2");}
      else{if(aTap.indexOf(i)>=0)b.classList.add(a.c==="a"?"eit":"on");
        b.onclick=()=>{const p2=aTap.indexOf(i);if(p2>=0)aTap.splice(p2,1);else aTap.push(i);render();};}
      row.appendChild(b);});
    c.appendChild(row);
    if(!aShown){
      const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!aTap.length;
      ck.onclick=()=>{const x=aTap.slice().sort((p2,q2)=>p2-q2),y=want.slice().sort((p2,q2)=>p2-q2);
        const ok=x.length===y.length&&x.every((v,i)=>v===y[i]);
        aShown=true;aTotal++;if(ok)aRight++;mark([a.id],ok);render();};
      c.appendChild(ck);
    }else{
      const ans=el("div","answ");
      ans.textContent=a.t+" — "+(lang==="yi"?a.yi:a.en);
      c.appendChild(ans);
      const nx=el("button","btn",tr().next);nx.type="button";nx.style.marginTop="12px";
      nx.onclick=()=>{aIdx++;aSel=null;aTap=[];aShown=false;render();};
      c.appendChild(nx);}
    host.appendChild(c);return;
  }
  if(flip){
    const bigm=el("div","bigword",lang==="yi"?a.yi:a.en);
    bigm.style.cssText="font-family:"+(lang==="yi"?"var(--f-heb)":"var(--f-en)")+
      ";direction:"+(lang==="yi"?"rtl":"ltr")+";font-size:clamp(1.6rem,6vw,2.3rem)";
    c.appendChild(bigm);
  }else{
    const big=el("div","bigword");
    if(exw)big.appendChild(affixSpans(exw,a)); else big.appendChild(el("span",a.c||"",a.t));
    c.appendChild(big);
    /* Moses: the little letter under the word was clutter - the word already
       shows the piece in its own colour. Removed. */
  }
  /* AFFIX entries carry no id, so the option's identity is its index.
     The four foils are kept on the question, not on the letter, so the same
     letter coming round again brings a different four. */
  if(!item.opts||item.optsLang!==lang){
    /* A foil may not be a right answer too. This used to compare the whole
       teitch string, so "זיי" and "זיי / זייער" counted as different and the
       drill put ם and הֶם / הֶן in front of a boy together under the word זיי -
       he picks הֶם, which IS זיי, and the program marks him wrong. Same shape
       in English between "you" and "you / your", and between "him" and
       "his / him". A teitch with a slash in it is a list of meanings, so the
       test is whether the two lists share any one of them. */
    const mine=lang==="yi"?a.yi:a.en, mineP=sayKeys(mine);
    const sayOf=i=>lang==="yi"?AFFIX[i].yi:AFFIX[i].en;
    /* wide = every row that is not also a right answer. near = the ones from
       the rung he is on, which read better together. The rung is preferred,
       but wide is KEPT: when near cannot fill the row without repeating a
       meaning, widening is the way out, not repeating. */
    /* and no foil may LOOK like one of the answer's own letters: under "a
       verb in the future" the row of the yud ending (מיר / מיין) printed a
       bare י - and י IS a future letter, so two buttons were right. His
       board, 2026-12-21. Compared both ways, on bare letters. */
    const bareF=t=>String(t).normalize("NFD").replace(/[\u0591-\u05c7]/g,"").replace(/[^\u05d0-\u05ea]/g,"");
    const formsOf=x=>(x.forms&&x.forms.length?x.forms:[String(x.t).split(" / ")[0]]).map(bareF);
    const myF=formsOf(a);
    const looksMine=i=>formsOf(AFFIX[i]).some(f=>myF.indexOf(f)>=0);
    const wide=AFFIX.map((x,i)=>i)
      .filter(i=>i!==idx&&!AFFIX[i].nd&&!looksMine(i)
        &&!sayKeys(sayOf(i)).some(x=>mineP.indexOf(x)>=0));
    const near=wide.filter(i=>afxIn(AFFIX[i]));
    const pool=(near.length>=3?near:wide).slice();
    shuffle(pool);
    /* and no two wrong answers may say the same thing as each other either.
       Under וְהִקְרַבְתֶּם the drill offered זיי, זיי / זייער, איר and און: two
       buttons a boy can read as the same meaning, so he strikes out both
       without knowing anything, and four buttons are really two. */
    /* i71's other half, found by measuring the fixed drill: once the answer
       is ONE letter, a boy who taps the SHORTEST button wins far more often
       than a quarter - measured 30.1% in Yiddish and 28.2% in English against
       a chance of 25%, because the foils carry labels of one to four letters
       and the answer is always one. Length is still doing the telling, only
       the other way round. So when the answer renders as a single letter the
       foils are drawn from the single-letter rows first; thirteen of them
       qualify, so there is no shortage and no fixed set to learn. The longer
       rows stay as a fallback, which keeps the "never fewer buttons" rule
       below from ever firing on this account. After this, longest and
       shortest both measure exactly 25.0% in both languages. */
    const oneLetter=t=>(String(t).normalize("NFD")
        .replace(/[\u0591-\u05c7]/g,"").match(/[\u05d0-\u05ea]/g)||[]).length===1;
    if(flip&&a.forms&&a.forms.length&&a.forms.every(oneLetter)){
      const same=pool.filter(i=>oneLetter(AFFIX[i].t));
      const rest=pool.filter(i=>!oneLetter(AFFIX[i].t));
      pool.length=0; same.forEach(i=>pool.push(i)); rest.forEach(i=>pool.push(i));
    }
    const taken=mineP.slice(),pick=[];
    const tryAdd=list=>list.forEach(i=>{ if(pick.length>=3)return;
      if(pick.indexOf(i)>=0)return;
      const q2=sayKeys(sayOf(i));
      if(q2.some(x=>taken.indexOf(x)>=0))return;
      q2.forEach(x=>taken.push(x)); pick.push(i); });
    tryAdd(pool);
    /* Walked on screen at the plural-suffix rung and the row read
       them / their | they / you (plural) | them / their | us / our - the SAME
       answer twice, because sr_mem and sr_hey carry identical English and the
       last-resort fill below took whatever was left. The rung holds six rows,
       so once the right answer and its meaning-sharers are out there are not
       always three left. Widen to the whole chart FIRST; a foil from another
       rung is a fair question, a button printed twice is not. */
    if(pick.length<3)tryAdd(shuffle(wide.slice()));
    /* a question is never given fewer buttons than the others to keep that
       rule - the right answer having no twin is the one that cannot bend */
    if(pick.length<3)wide.forEach(i=>{if(pick.length<3&&pick.indexOf(i)<0)pick.push(i);});
    item.opts=shuffle([idx].concat(pick));
    item.optsLang=lang;
    /* i71, his call through Text: in the FLIP shape a row that stands for
       several letters shows ONE of them, not the whole label. א י ת נ is four
       letters among rows of one, and measured off the rendered buttons a boy
       who always tapped the longest won 75% in Yiddish and 78% in English
       against a chance of 25% - and the answer was never the shortest. One
       letter leaves nothing to read. It is honest: each of the four really
       does mean a verb in the future, which is why they share a row.
       The letter is picked AFTER the foils are known, so it cannot collide:
       sy_yud wears a bare י and means "me / my", so if yud would be printed
       twice another form is taken instead - that is "never the same answer
       printed twice", and the existing foil filter compares MEANINGS only, so
       it cannot catch a label clash on its own. Checked over the whole AFFIX
       table, not by sampling: sy_yud is the only row that can clash, so three
       letters are always free. If every form somehow collided, the full label
       is used rather than a duplicate. The chart still teaches all four; the
       question asks him to recognise one. */
    item.one={};
    (function(){
      const labels=item.opts.map(oi=>canonHe(String(AFFIX[oi].t||"")));
      /* a second row now carries forms (sy_tav), so two rows could each pick a
         letter the other had taken - a chosen letter is remembered */
      const chosen=[];
      item.opts.forEach((oi,n)=>{
        const f=AFFIX[oi].forms;
        if(!f||!f.length)return;
            const others=labels.filter((_,m)=>m!==n).concat(chosen);
        const ok=shuffle(f.slice()).filter(x=>others.indexOf(canonHe(x))<0);
        if(ok.length){item.one[oi]=ok[0];chosen.push(canonHe(ok[0]));}
      });
    })();
  }
  const box=el("div","opts col");
  item.opts.forEach(oi=>{
    const o=AFFIX[oi];
    const btn=el("button","optbtn");btn.type="button";
    if(flip){
      const line=el("span");line.style.cssText="display:inline-flex;align-items:baseline;gap:9px;direction:rtl";
      /* i75, his call: in the flip shape the option letters are NOT painted in
         their role colours. The eisan row is the only gold row in the table, so
         at that rung the answer was the only gold letter on screen BEFORE he
         answered - measured 14 of 14 rounds in both languages off the rendered
         spans. Tap the gold one and win knowing nothing, which is the giveaway
         rule broken as plainly as it can be. The colour code itself is
         untouched and means exactly what it meant: the posuk, the word and the
         chart all still teach by colour. It is only here, where the colour IS
         the answer to the question being asked, that the letters go neutral.
         Scoped to the shape where the row stands for several letters, which is
         where the tell was measured; he chose this over neutral at every rung. */
      const neutralLt=!!(a.forms&&a.forms.length);
      const lt=el("span",neutralLt?"":(o.c||""),(item.one&&item.one[oi])||o.t);lt.style.cssText="font-family:var(--f-heb);font-size:1.5rem;font-weight:700"+(neutralLt?";color:var(--ink)":"");
      /* the example word beside each letter was answering the question for
         him - the letter on its own is what he has to know */
      line.appendChild(lt);
      btn.appendChild(line);
    }else btn.textContent=(lang==="yi"?o.yi:o.en);
    if(aShown){btn.disabled=true;
      if(oi===idx)btn.classList.add("ok");else if(aSel===oi)btn.classList.add("bad");}
    else{if(aSel===oi)btn.classList.add("on");btn.onclick=()=>{aSel=oi;render();};}
    box.appendChild(btn);});
  c.appendChild(box);
  if(!aShown){
    const ck=el("button","btn",tr().check);ck.type="button";
    ck.disabled=(aSel===null||aSel===undefined);   /* index 0 is a real answer */
    ck.onclick=()=>{const ok=aSel===idx;aShown=true;aTotal++;if(ok)aRight++;mark([a.id],ok);render();};
    c.appendChild(ck);
  } else {
    const nx=el("button","btn",tr().next);nx.type="button";nx.style.marginTop="12px";
    nx.onclick=()=>{aIdx++;aSel=null;aTap=[];aShown=false;render();};
    c.appendChild(nx);}
  host.appendChild(c);
}
/* תחיליות און סופיות used to be two chips inside the שורש tab, where nobody
   found them. It is its own section now, with its own band and its own place on
   the strip. The games stay in שפּילן, under the שימושים topic. */
function viewAffix(){
  host.appendChild(sectionBand(8));
  /* laid out like שורש (board, 2026-12-22): the levels sit on the page itself,
     one button starts the test, and the chart is underneath - no "chart /
     test" switch with the levels hidden behind the test side */
  aMode="afd";
  levelPicker(ASETS,aLvl,aIdsOf,()=>{lsSet("asel",aLvl);syncAfx();buildAq();});
  if(syncAfx()||!aq)buildAq();
  const nmr=el("div","chiprow");
  nmr.appendChild(el("span","chiplab",lang==="yi"?"דער לעוועל:":"This level:"));
  aLvl.slice().sort((a,b)=>a-b).forEach(i=>
    nmr.appendChild(el("span","chip",lang==="yi"?AGROUPS[i].he:AGROUPS[i].en)));
  host.appendChild(nmr);
  affixDrill();
  if(!lessonOn)affixLearn();
}
function viewShoresh(){
  shoreshDrill();
  /* the level's own shoroshim, with their meanings, under the drill */
  const list=[];shSel.forEach(i=>SHSETS[i].roots.forEach(r=>list.push(r)));
  if(!lessonOn){shoreshList(list);host.appendChild(allRootsFold());}
}
function shoreshDrill(){
  host.appendChild(sectionBand(2));
  if(!dq)buildQueue();
  /* a picture of what a שורש is, built from a root he is actually working on */
  (function(){
    const live=[];shSel.forEach(i=>SHSETS[i].roots.forEach(r=>live.push(r)));
    const root=live.length?live[0]:"ש-ר-ש";
    const seen={},words=[];
    Object.keys(W).forEach(k=>{const w=W[k];
      if(!w||w.sh!==root||seen[w.t])return;seen[w.t]=1;words.push(w.t);});
    words.sort((a,b)=>a.length-b.length);
    host.appendChild(rootTree(root,words.slice(0,3)));
  })();
  /* picked by shoresh level, the same way the words are picked */
  levelPicker(SHSETS,shSel,st=>st.roots.map(r=>"r_"+r),()=>buildQueue());
  const picked=[];shSel.forEach(i=>SHSETS[i].roots.forEach(r=>picked.push({t:shTxt(r),id:"r_"+r})));
  host.appendChild(whyNote("pipHint",tr().pipHint));

  const pr=el("div","prog");const bar=el("i");bar.style.width=(100*dIdx/Math.max(1,dq.length))+"%";pr.appendChild(bar);
  host.appendChild(pr);
  const meta=el("div","pmeta");
  meta.appendChild(el("span",null,(dIdx+1)+" "+tr().of+" "+dq.length));
  meta.appendChild(el("span",null,dRight+"/"+dTotal+" "+tr().right));
  host.appendChild(meta);

  if(!dq.length){
    const c=el("div","card");
    c.appendChild(el("div","note",lang==="yi"
      ?"אין דעם טייל זיינען נישטאָ קיין ווערטער וואו דער שורש איז כדאי צו וויסן."
      :"Nothing here has a shoresh worth testing - try another set."));
    host.appendChild(c);return;
  }
  if(dIdx>=dq.length){
    const c=el("div","card");
    (function(){ if(revPlan){ revR+=dRight; revT+=dTotal;
      if(revMore()){ host.appendChild(finishCard("dq",dRight,dTotal,()=>{revNext();},revNextLabel())); return; }
      const R=revR,T=revT; revPlan=null;revAt=-1;
      host.appendChild(finishCard("dq",R,T,()=>{revStart();})); return; }
      {const fc=finishCard("dq",dRight,dTotal,()=>{const f=dFit;buildQueue();if(f)fitShQueue(shSel[0]);render();});
       if(dFit)lvlDoneNote(SHSETS,st=>st.roots.map(r=>"r_"+r),fc);host.appendChild(fc);} })();return;
  }
  const key=dq[dIdx][0],step=dq[dIdx][1],w=W[key];
  const c=el("div","card");

  if(dShown){
    const v=el("div","verdict "+(dAns?"good":"bad"),dAns?tr().correct:tr().wrong);c.appendChild(v);
  }
  c.appendChild(el("div","q",step==="root"?tr().qRoot
    :step==="hasroot"?(w.r.indexOf("s")>=0?tr().qHasRootS:tr().qHasRoot)
    :step==="shoresh"?tr().qShoresh
    :step==="rmean"?tr().qRmean
    :step==="rmean2"?tr().qRmean2
    :step==="shword"?tr().qShWord:tr().qBinyan));

  if(step==="root"){
    const L=splitLetters(w.t),row=el("div","tapword"),roles=w.r.split("");
    const correct=[];roles.forEach((r,i)=>{if(r!=="r")correct.push(i);});
    L.forEach((ch,i)=>{
      const b=el("button","lt",ch);b.type="button";
      if(dShown){b.disabled=true;
        if(correct.indexOf(i)>=0)b.classList.add(dSel.indexOf(i)>=0?"ok":"miss");
        else if(dSel.indexOf(i)>=0)b.classList.add("bad2");
      } else { if(dSel.indexOf(i)>=0)b.classList.add(roles[i]==="a"?"eit":"on");
        b.onclick=()=>{const p=dSel.indexOf(i);if(p>=0)dSel.splice(p,1);else dSel.push(i);render();}; }
      row.appendChild(b);});
    c.appendChild(row);
    if(!dShown){
      const ck=el("button","btn",tr().check);ck.type="button";
      ck.onclick=()=>judge(key,"root",correct);
      c.appendChild(ck);
    }
  } else if(step==="hasroot"){
    /* the שימוש letters are shown from the start: the question is what is LEFT */
    const sOnly=w.r.split("").map(ch=>ch==="s"?"s":"");
    const big=el("div","bigword");big.appendChild(wordSpans(w,dShown?roleArr(w):sOnly));c.appendChild(big);
    const want=w.sh?"yes":"no";
    const box=el("div","opts");
    [["no",tr().optNoun],["yes",tr().optFromRoot]].forEach(o=>{
      const b=el("button","optbtn",o[1]);b.type="button";
      if(dShown){b.disabled=true;if(o[0]===want)b.classList.add("ok");else if(dSel[0]===o[0])b.classList.add("bad");}
      else{if(dSel[0]===o[0])b.classList.add("on");b.onclick=()=>{dSel=[o[0]];render();};}
      box.appendChild(b);});
    c.appendChild(box);
    if(!dShown){const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!dSel[0];
      ck.onclick=()=>judge(key,"hasroot",want);c.appendChild(ck);}
  } else if(step==="shoresh"){
    const big=el("div","bigword");big.appendChild(wordSpans(w,dShown?roleArr(w):null));c.appendChild(big);
    if(false&&rootHidden(w)){ /* MY COPY: hint removed - ask for the shoresh, nothing else */
      const nt=el("div","note");
      nt.style.cssText="text-align:center;margin:-2px 0 6px";
      nt.textContent=lang==="yi"
        ?"איין אות פונעם שורש פעלט דאָ."
        :"One of the root letters is missing here.";
      c.appendChild(nt);
    }
    if(!dOpts)dOpts=optionsFor(w.sh,w);
    const box=el("div","opts");
    dOpts.forEach(o=>{const b=el("button","optbtn",shTxt(o));b.type="button";
      if(dShown){b.disabled=true;if(o===w.sh)b.classList.add("ok");else if(o===dSel[0])b.classList.add("bad");}
      else{if(dSel[0]===o)b.classList.add("on");b.onclick=()=>{dSel=[o];render();};}
      box.appendChild(b);});
    c.appendChild(box);
    if(!dShown){const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!dSel[0];
      ck.onclick=()=>judge(key,"shoresh",w.sh);c.appendChild(ck);}
    else if(rootHidden(w)){
      /* he has to be told this whether he guessed right or wrong, so it sits
         on the card and not in the wrong-answer line */
      const have={};splitLetters(w.t).forEach(ch=>{have[baseLetter(ch)]=1;});
      const gone=w.sh.split("-").filter(x=>!have[baseLetter(x)]);
      if(gone.length){
        const nt=el("div","lhbox");
        nt.textContent=lang==="yi"
          ?(shTxt(w.sh)+" — די "+gone.join(", ")+" פעלט אין "+w.t+".")
          :(shTxt(w.sh)+" \u2014 the "+gone.join(", ")+" is missing in "+w.t+".");
        c.appendChild(nt);
      }
    }
  } else if(step==="shword"){
    const big=el("div","bigword",shTxt(w.sh));
    big.style.cssText="font-family:var(--f-heb);direction:rtl;color:var(--root)";
    c.appendChild(big);
    if(!dOpts)dOpts=shuffle([key].concat(wordFoils(key)));
    const box=el("div","opts col");
    dOpts.forEach(k2=>{
      const x=W[k2];const b2=el("button","optbtn");b2.type="button";
      const sp=el("span");sp.style.cssText="font-family:var(--f-heb);font-size:1.45rem;direction:rtl";
      sp.appendChild(wordSpans(x,dShown?roleArr(x):null));b2.appendChild(sp);
      if(dShown){b2.disabled=true;
        if(k2===key)b2.classList.add("ok");else if(k2===dSel[0])b2.classList.add("bad");}
      else{if(dSel[0]===k2)b2.classList.add("on");b2.onclick=()=>{dSel=[k2];render();};}
      box.appendChild(b2);});
    c.appendChild(box);
    if(!dShown){const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!dSel[0];
      ck.onclick=()=>judge(key,"shword",key);c.appendChild(ck);}
  } else if(step==="rmean"||step==="rmean2"){
    const sh=w.sh,mine=rootMean(sh);
    if(!dOpts){
      const pool=[];Object.keys(ROOTMEAN).forEach(r=>{if(r!==sh&&rootMean(r)!==mine)pool.push(r);});
      shuffle(pool);
      const picked=[sh];
      for(let n=0;n<pool.length&&picked.length<4;n++)picked.push(pool[n]);
      dOpts=shuffle(picked);
    }
    const ask=(step==="rmean")?shTxt(sh):rootMeanQ(sh);
    const big=el("div","bigword",ask);
    big.style.cssText=(step==="rmean")
      ?"font-family:var(--f-heb);direction:rtl;color:var(--root)"
      :"font-family:"+(lang==="yi"?"var(--f-heb)":"var(--f-en)")+";direction:"+(lang==="yi"?"rtl":"ltr")+";font-size:"+askSize(ask);
    c.appendChild(big);
    const box=el("div","opts col");
    dOpts.forEach(r=>{
      const b=el("button","optbtn",(step==="rmean")?rootMeanQ(r):shTxt(r));b.type="button";
      b.style.cssText+=";width:100%;font-size:1.1rem;font-family:"+
        ((step==="rmean"&&lang!=="yi")?"var(--f-en)":"var(--f-heb)")+
        ";direction:"+((step==="rmean"&&lang!=="yi")?"ltr":"rtl");
      if(dShown){b.disabled=true;if(r===sh)b.classList.add("ok");else if(dSel[0]===r)b.classList.add("bad");}
      else{if(dSel[0]===r)b.classList.add("on");b.onclick=()=>{dSel=[r];render();};}
      box.appendChild(b);});
    c.appendChild(box);
    if(!dShown){const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!dSel[0];
      ck.onclick=()=>judge(key,step,sh);c.appendChild(ck);}
  } else {
    const big=el("div","bigword");big.appendChild(wordSpans(w,dShown?roleArr(w):null));c.appendChild(big);
    const box=el("div","opts");
    ["קל","נפעל","פיעל","פועל","הפעיל","הופעל","התפעל"].forEach(o=>{
      const b=el("button","optbtn",o);b.type="button";
      if(dShown){b.disabled=true;if(o===w.b)b.classList.add("ok");else if(o===dSel[0])b.classList.add("bad");}
      else{if(dSel[0]===o)b.classList.add("on");b.onclick=()=>{dSel=[o];render();};}
      box.appendChild(b);});
    c.appendChild(box);
    if(!dShown){const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!dSel[0];
      ck.onclick=()=>judge(key,"binyan",w.b);c.appendChild(ck);}
  }

  if(dShown){
    /* right or wrong, and when wrong the answer - no drasha */
    if(!dAns){
      const a=el("div","answ");
      if(step==="binyan")a.textContent=(lang==="yi"?"בנין "+w.b:"Binyan "+w.b);
      else if(step==="rmean"||step==="rmean2")a.textContent=shTxt(w.sh)+" — "+rootMean(w.sh);
      else if(step==="shword")a.textContent=w.t+" \u00b7 "+shTxt(w.sh);
      else{
        let txt=(lang==="yi"?"דער שורש איז "+shTxt(w.sh):"The shoresh is "+shTxt(w.sh));

        if(step==="root"){
          /* "the shoresh is נ-ת-ן" does not answer "which letters did I have
             to tap" - so the added letters are named one by one */
          const L=splitLetters(w.t),roles=(w.r||"").split("");
          const add=[];L.forEach((ch,i)=>{if(roles[i]&&roles[i]!=="r")add.push(ch);});
          txt+=" \u00b7 "+(add.length
            ?(lang==="yi"?"די צוגעלייגטע אותיות: ":"The added letters: ")+add.join(" ")
            :(lang==="yi"?"אַלע אותיות זיינען פונעם שורש":"Every letter is a root letter"));
        }
        a.textContent=txt;
      }
      c.appendChild(a);
    }
    const nx=el("button","btn",tr().next);nx.type="button";nx.style.marginTop="12px";
    nx.onclick=()=>{dSel=[];dOpts=null;dShown=false;dIdx++;render();};
    c.appendChild(nx);
  }
  host.appendChild(c);
}
/* Every game ends on something worth looking at; the drills ended on a grey
   line and a button. One screen now closes all six: a medal that fills with
   how he did, the score, what it earned him, and two ways out. */
let lastFinish=null;
function finishCard(key,right,total,again,nextLab){
  const pct=total?Math.round(100*right/total):0;
  const c=el("div","card finish");
  const ring=el("div","fring");
  ring.style.setProperty("--pct",pct+"%");
  const disc=el("div","fdisc");
  const v=svg(pct>=80
    ?"M18 4h3v3a4 4 0 01-4 4h-.4A5 5 0 0113 14v2h3v3H8v-3h3v-2a5 5 0 01-3.6-3H7a4 4 0 01-4-4V4h3V3h12z"
    :"M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9z");
  v.setAttribute("fill","currentColor");disc.appendChild(v);
  ring.appendChild(disc);c.appendChild(ring);
  c.appendChild(el("div","fh",pct>=80?tr().fGreat:pct>=50?tr().fGood:tr().fKeep));
  c.appendChild(el("div","fscore",right+" / "+total));
  const row=el("div","frow");
  const chip=(t)=>{const x=el("span","fchip",t);row.appendChild(x);};
  chip(pct+"%");
  if(rec){
    if(rec.streak)chip(rec.streak+" "+tr().stStreak);}
  c.appendChild(row);
  const bs=el("div","fbtns");
  const r=el("button","btn",nextLab
    ?((lang==="yi"?"\u05d5\u05d5\u05d9\u05d9\u05d8\u05e2\u05e8: ":"Next: ")+nextLab)
    :tr().restart);
  r.type="button";r.onclick=again;
  /* MY COPY: "Back to home" comes first and is the big button; going on
     again is the smaller one beside it. */
  if(fromHome)r.classList.add("ghost");
  /* "back to the start" meant the home screen even when he had walked in
     from a section himself - so finishing a level threw him out of the
     section he was working in. Only a boy who came through a home door
     goes home; everyone else lands back on the level list. */
  const h=el("button",fromHome?"btn":"btn ghost",fromHome?tr().homeBack:tr().revOff);h.type="button";
  h.onclick=()=>{ if(fromHome){goHome();return;}
    lessonOn=false; again(); try{window.scrollTo({top:0});}catch(e){} };
  if(fromHome){bs.appendChild(h);bs.appendChild(r);}
  else{bs.appendChild(r);bs.appendChild(h);}
  c.appendChild(bs);
  const tag=key+":"+right+":"+total;
  if(lastFinish!==tag){lastFinish=tag;
    setTimeout(()=>{try{sWin();confetti(pct>=80?90:46);}catch(e){}},80);}
  return c;
}
function skillTags(key,step){
  const w=W[key];
  /* the shoresh itself is tracked, so a boy can be בקי in a level of them */
  const rt=(w.sh&&SHLEVEL[w.sh])?["r_"+w.sh]:[];
  if(step==="root")return (SK[key]||[]).concat(skillsForShoresh(w)).concat(rt);
  if(step==="hasroot")return SK[key]||["s_none"];
  if(step==="shoresh")return skillsForShoresh(w).concat(rt);
  if(step==="rmean"||step==="rmean2"||step==="shword")return rt.length?rt:["r_"+w.sh];
  return ["b_"+w.b];
}
function fitShQueue(lv){
  dFit=false;dPool=null;if(!dq||!dq.length)return;
  const roots=SHSETS[lv].roots,pool={};
  roots.forEach(r=>{pool[r]=shuffle(dq.filter(pr=>{const w=W[pr[0]];
    return w&&w.sh===r&&skillTags(pr[0],pr[1]).indexOf("r_"+r)>=0;}));});
  let units=roots.filter(r=>pool[r].length).map(r=>({key:r,need:fitNeed("r_"+r)})).filter(u=>u.need>0);
  if(!units.length)units=roots.filter(r=>pool[r].length).map(r=>({key:r,need:1}));
  if(!units.length)return;
  const ptr={};
  dq=fitRounds(units).map(r=>{const i=(ptr[r]||0);ptr[r]=i+1;return pool[r][i%pool[r].length];});
  /* the same 24 as every other drill: five roots four times each was 20 */
  dq=qFit(dq,1);
  dIdx=0;dFit=true;dPool=pool;
}
function judge(key,step,correct){
  const w=W[key];let ok;
  if(step==="root"){const a=dSel.slice().sort((x,y)=>x-y),b=correct.slice().sort((x,y)=>x-y);
    ok=a.length===b.length&&a.every((v,i)=>v===b[i]);}
  else ok=dSel[0]===correct;
  dAns=ok;dShown=true;dTotal++;if(ok)dRight++;
  FIT=dFit;try{mark(skillTags(key,step),ok);}finally{FIT=false;}
  if(dFit&&dPool&&w&&w.sh&&dPool[w.sh]&&dPool[w.sh].length){
    const r=w.sh,need=fitNeed("r_"+r);let left=0;
    for(let i=dIdx+1;i<dq.length;i++){const w2=W[dq[i][0]];if(w2&&w2.sh===r)left++;}
    let n=0;while(left<need&&dq.length<90){
      let pick=dPool[r][Math.floor(Math.random()*dPool[r].length)];
      if(dPool[r].length>1&&pick[0]===key&&pick[1]===step)pick=dPool[r][(dPool[r].indexOf(pick)+1)%dPool[r].length];
      fitInsert(dq,dIdx,pick,x=>x&&W[x[0]]&&W[x[0]].sh===r);left++;n++;}
  }
  render();
}
/* The wrong answers have to cost something to rule out. Three roots picked at
   random share no letters with the word, so the right one stands out without
   the boy reading it - he just finds the row of letters he can see. So: always
   one scramble of the same letters (the old code built one but threw it away
   whenever the shuffle happened to come back in order), and then roots that
   share letters with the answer before roots that share none. */
function permsOf(parts){
  const out=[];
  (function go(rest,cur){
    if(!rest.length){out.push(cur.join("-"));return;}
    rest.forEach((x,i)=>go(rest.slice(0,i).concat(rest.slice(i+1)),cur.concat([x])));
  })(parts,[]);
  return out;
}
/* do these three letters sit inside the word, in order? */
function sitsInWord(w,root){
  if(!w||!w.t)return false;
  const L=splitLetters(w.t).map(rootLetter);
  let i=0;
  for(const c of root.split("-").map(rootLetter)){
    let j=-1;
    for(let k=i;k<L.length;k++)if(L[k]===c){j=k;break;}
    if(j<0)return false;
    i=j+1;
  }
  return true;
}
/* A letter as a shoresh writes it: the consonant, plus the shin or sin dot
   because שׁ and שׂ are different letters, and nothing else. Keeping the vowel
   points would print a pointed foil beside a bare answer; dropping the shin
   dot printed שבת beside שׁבת - two spellings of the same word, one of them
   marked wrong, which is the very thing the dedupe below exists to stop.
   It was also a plain giveaway: שׁ is two characters and ש is one, so the
   real shoresh was the longest thing on screen 40% of the time. */
function rootLetter(ch){
  let out=baseLetter(ch);
  for(const c of ch)if(c==="\u05C1"||c==="\u05C2")out+=c;
  return out;
}
function wordTriples(w){
  if(!w||!w.t)return [];
  const L=splitLetters(w.t).filter(c=>/[\u05D0-\u05EA]/.test(c[0])).map(rootLetter);
  const out=[];
  for(let a=0;a<L.length-2;a++)
    for(let b=a+1;b<L.length-1;b++)
      for(let c=b+1;c<L.length;c++)out.push(L[a]+"-"+L[b]+"-"+L[c]);
  return out;
}
function optionsFor(sh,w){
  const parts=sh.split("-");
  /* Two different spellings of the same letters read as one and the same word
     once the last letter takes its final form: ן-ת-נ and נ-ת-ן both come out
     נתן. Options were being kept apart by how they are STORED, so a scramble
     of the answer could be printed beside the answer - the boy saw נתן twice
     and one of them was marked wrong. What is already used is now kept by how
     it READS on the button. */
  const used={},keep=t=>{const d=shTxt(t);if(used[d])return false;used[d]=1;return true;};
  /* A shin or sin dot is something a boy can see without reading, so every
     foil is matched to the answer on how many it carries. */
  const dots=t2=>(t2.match(/[\u05C1\u05C2]/g)||[]).length;
  const want=dots(sh);
  const scrams=shuffle(permsOf(parts).filter((p,i,a)=>a.indexOf(p)===i));
  const shareWith=(s)=>{const left=parts.slice();let n=0;
    s.split("-").forEach(x=>{const i=left.indexOf(x);if(i>=0){left.splice(i,1);n++;}});return n;};
  const seen={},pool=[];
  Object.keys(W).forEach(k=>{const s=W[k].sh;if(s&&!seen[s]){seen[s]=1;pool.push(s);}});
  shuffle(pool);
  const tiers=[[],[],[]];
  pool.forEach(s=>{const n=shareWith(s);tiers[n>=2?0:(n===1?1:2)].push(s);});
  tiers.forEach(t2=>t2.sort((a,b)=>Math.abs(dots(a)-want)-Math.abs(dots(b)-want)));
  const out=[sh];keep(sh);
  /* The foils match the answer on the one thing a boy can see without
     reading: whether the three letters sit inside the word, in order.
     Where the answer's letters DO sit in the word, every foil is built out
     of the word's own letters, so the answer cannot be found by looking for
     the one that fits - and those are the realest foils there are, the
     mistake he makes when he counts a שימוש letter as a root letter.
     Where the answer's letters do NOT sit in the word - a weak letter has
     dropped out, ע-שׂ-ה in וַיַּעַשׂ - no foil is built that way either, or the
     answer becomes the only one that does not fit. */
  if(w&&sitsInWord(w,sh)){
    /* and among those, the ones that carry the same shin or sin dots as the
       answer come first - a dot is visible from across the room, and an
       answer wearing one beside three foils without was findable without
       reading 3 times in 100 more than a guess */
    const cands=shuffle(wordTriples(w))
      .sort((a,b)=>Math.abs(dots(a)-want)-Math.abs(dots(b)-want));
    for(let i=0;i<cands.length&&out.length<4;i++)if(keep(cands[i]))out.push(cands[i]);
  }
  for(let i=0;i<scrams.length&&out.length<3;i++)if(keep(scrams[i]))out.push(scrams[i]);
  tiers.forEach(t=>{while(out.length<4&&t.length){const c=t.shift();if(keep(c))out.push(c);}});
  let si=0;while(out.length<4&&si<scrams.length){const c=scrams[si++];if(keep(c))out.push(c);}
  return shuffle(out);
}

