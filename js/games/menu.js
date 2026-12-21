"use strict";
/* ---------- VIEW: games ---------- */
let gSel=null;                       /* null | "catch" | "clock" */
let G=null;                          /* live game state */

let gMode=lsGet("gmode")||"upto";        /* "upto" | "pick" | "hard" */
let gWeightNew=lsGet("gwnew")!==false;   /* lean on the newest levels */
const SETOF={};VSETS.forEach((st,i)=>st.words.forEach(w=>SETOF[w.k]=i));

/* he has gotten it wrong and still has not mastered it */
/* A boy who cannot get a word has two bad choices: guess until the drill lets
   him past, or sit on it. Parking is the third - he puts it down, it leaves
   him alone, and it comes back in his חזרה until he gets it right. */
function parkMap(){return (rec&&rec.park&&typeof rec.park==="object")?rec.park:{};}
function isParked(k){return !!parkMap()[k];}
function setPark(k,on){
  if(!rec||!k)return;
  if(!rec.park||typeof rec.park!=="object")rec.park={};
  if(on)rec.park[k]=1;else delete rec.park[k];
  queueSave();
}
function parkBtn(k){
  if(!rec||!k)return null;
  const on=isParked(k);
  const b=el("button","btn ghost prk"+(on?" on":""));b.type="button";
  const v=svg(on?"M6 2h12a1 1 0 011 1v19l-7-4-7 4V3a1 1 0 011-1z"
                :"M6 2h12a1 1 0 011 1v19l-7-4-7 4V3a1 1 0 011-1zm1 2v15.3l5-2.9 5 2.9V4z");
  v.setAttribute("fill","currentColor");b.appendChild(v);
  b.appendChild(document.createTextNode(on?tr().parkOff:tr().parkOn));
  b.onclick=(e)=>{e.stopPropagation();setPark(k,!on);render();};
  return b;
}
/* One meaning of "shaky" for the whole program: he has got it wrong, or he
   parked it, or he knew it once and it has fallen due again. */
function skWeak(id){
  const s=rec&&rec.skills[id];
  if(!s)return false;
  if(s.m)return isDue(id);
  return s.a>0&&s.c<s.a;
}
function isHardWord(w){
  if(isParked(w.k))return true;
  return skWeak("w_"+w.k);}
/* Scoped to what he has actually opened. Today nothing can mark a locked word
   wrong - every live caller of mark("w_...") draws from a level-scoped pool,
   and the one screen that sampled the whole ladder is dead code - so this
   changes nothing a boy can reach now. It is here because the moment anything
   DOES ask across levels, an unscoped hard pool would quietly hand a boy a
   game made entirely of words he has never been taught, which is exactly the
   fault v240 fixed in בוי דעם וואָרט. Measured with a seeded weak skill: before,
   a day-one talmid with 6 open words got a hard pool of 4, all 4 locked. */
function hardPool(){
  const open={};openWords().forEach(w=>open[w.k]=1);
  return allWords().filter(w=>open[w.k]&&isHardWord(w));
}
function topLevel(){return vsSel.length?Math.max.apply(null,vsSel):VSETS.length-1;}

function gPool(){
  if(gMode==="hard"){const h=hardPool();if(h.length>=4)return h;}
  const ws=[];
  if(gMode==="pick")VSETS.forEach((st,i)=>{if(vsSel.indexOf(i)>=0)ws.push.apply(ws,st.words);});
  else{const hi=topLevel();VSETS.forEach((st,i)=>{if(i<=hi)ws.push.apply(ws,st.words);});}
  return ws.length?ws:allWords();
}
/* the last few levels come up about four times as often */
function gWeight(w){
  if(!gWeightNew||gMode==="hard")return 1;
  const hi=topLevel(),i=SETOF[w.k];
  return (i!==undefined&&hi-i<=2)?4:1;
}
function gPickWord(pool){
  if(!gWeightNew||gMode==="hard")return pool[(Math.random()*pool.length)|0];
  let best=null,bk=-1;
  for(let i=0;i<pool.length;i++){
    const k=Math.pow(Math.random(),1/gWeight(pool[i]));
    if(k>bk){bk=k;best=pool[i];}
  }
  return best||pool[0];
}
let gTopic=lsGet("gtopic")||"words";   /* words | shoresh | verb | affix | binyan */

/* every word in the program that carries a shoresh */
const SHKEYS=Object.keys(W).filter(k=>W[k]&&W[k].sh);
const ALLSH=(function(){const o={};SHKEYS.forEach(k=>o[W[k].sh]=1);return Object.keys(o);})();

/* one round, whatever the subject: a question, the right answer, and wrong ones */
function makeRound(n){
  n=Math.max(3,n||3);
  if(gTopic==="trop"&&typeof trGameRound==="function"){const tr0=trGameRound(n);if(tr0)return tr0;}
  if(gTopic==="shoresh"){
    const live={};shSel.forEach(i=>SHSETS[i].roots.forEach(r=>live[r]=1));
    /* The drill has always left these out and the games never did: where the
       shoresh is simply the letters you can see, in order, עָשָׂה over ע-שׂ-ה
       is not a question. */
    const pool=SHKEYS.filter(k2=>live[W[k2].sh]&&!rootIsPlain(W[k2]));
    const back=SHKEYS.filter(k2=>!rootIsPlain(W[k2]));
    const keys=pool.length?pool:(back.length?back:SHKEYS);
    const k=keys[(Math.random()*keys.length)|0],w=W[k];
    /* kept apart by how they read, not by how they are stored - see optionsFor */
    /* One builder for the whole program. The games and the placement check
       used to take three random shoroshim off the shelf, which left the
       answer as the only option whose letters sat inside the word. */
    /* optionsFor builds FOUR and shuffles before returning, so slicing it to
       three dropped a random one - and that was the answer 25% of the time,
       measured 759 in 3,000. The boy would have had a question with no right
       answer on the row. Not reachable live: every live caller asks for four
       or six, and the only makeRound(3) left is a decoy TILE LABEL in כאַפּ
       plus gRound, which nothing calls. Latent, like hardPool was - but a
       shared generator that can do this should not be left able to. */
    const shr=shTxt(w.sh),keepN=Math.max(3,n);
    const shOpts=shuffle([w.sh].concat(
      optionsFor(w.sh,w).filter(x=>shTxt(x)!==shr).slice(0,keepN-1)));
    return {q:w.t,qlabel:tr().qShoresh,right:shr,
            opts:shOpts.map(shTxt),
            sk:skillsForShoresh(w).concat(SHLEVEL[w.sh]?["r_"+w.sh]:[]),rtl:true};
  }
  if(gTopic==="affix"){
    /* the piece is asked inside a real word with the piece lit up - a bare
       ending on its own is nothing a boy has ever seen in a chumash */
    const pool=AFFIX.filter(a=>!a.nd&&afxWords(a).length&&afxIn(a));
    const a=pool[(Math.random()*pool.length)|0];
    const ex=afxWords(a),word=ex[(Math.random()*ex.length)|0];
    const mine=lang==="yi"?a.yi:a.en;
    /* Kept apart by how they READ, not by which affix they came from.
       Several affixes genuinely share a meaning - every form of the vov
       means און - and on the English side more of them collide than on the
       Yiddish side, so the same wording was being printed twice and one of
       the two marked wrong. Found only because the English side was
       measured; in Yiddish it is rare enough to look clean. */
    /* and the same rule the drill holds to: a wrong answer may not also be a
       right one. Keeping them apart by the whole string only caught the exact
       twins - it printed מיר beside מיר / אונז / אונזער, and "him" beside
       "his / him", and marked the boy wrong for picking either. A teitch with
       a slash is a list of meanings; two options may share none of them. */
    const mineP=sayKeys(mine);
    const seenA={};seenA[mine]=1;const takenA=mineP.slice();const wrong=[];
    shuffle(AFFIX.filter(x=>!x.nd)).forEach(x=>{
      if(wrong.length>=n-1)return;
      const t=lang==="yi"?x.yi:x.en;
      if(!t||seenA[t])return;
      const tp=sayKeys(t);
      if(tp.some(y=>takenA.indexOf(y)>=0))return;
      seenA[t]=1;tp.forEach(y=>takenA.push(y));wrong.push(t);});
    /* a short row of buttons is its own giveaway, so top up if we have to -
       but never with something that is also a right answer. That part does
       not bend. */
    if(wrong.length<n-1)shuffle(AFFIX.filter(x=>!x.nd)).forEach(x=>{
      if(wrong.length>=n-1)return;
      const t=lang==="yi"?x.yi:x.en;
      if(!t||seenA[t])return;
      if(sayKeys(t).some(y=>mineP.indexOf(y)>=0))return;
      seenA[t]=1;wrong.push(t);});
    return {q:word,qnode:()=>affixSpans(word,a),qlabel:a.g==="pre"?tr().qPre:tr().qSuf,
            right:mine,opts:shuffle([mine].concat(wrong)),sk:[a.id],rtl:true};
  }
  if(gTopic==="binyan"){
    /* Pick the BINYAN first, then a word that is in it. Taking a word at
       random and asking for its binyan made "always say קל" right 79% of the
       time, and 92% for a boy who has picked nothing but קל - which is every
       boy on his first day. The bank is lopsided (164 of its 208 verbs are
       קל, and התפעל has none at all); the question does not have to be.
       BPOOL is folded in because it is the only place the rare binyanim and
       התפעל have any words. */
    const byB={};
    Object.keys(W).forEach(k=>{const w=W[k];
      if(w&&w.b&&w.t&&binUsable(w.t))(byB[w.b]=byB[w.b]||[]).push(w);});
    BPOOL.forEach(x=>{if(x&&x.b&&x.t&&binUsable(x.t))(byB[x.b]=byB[x.b]||[]).push(x);});
    let kinds=Object.keys(byB);
    /* Focusing picks what he PRACTISES, never what the answer can be. The
       answer set must never be smaller than the row of buttons, or a boy who
       says the same thing every time beats one who reads the word. */
    /* i104, the twin of the drill's i103 and worse here. The floor was
       `if(want.length>=n)` with n the BUTTON COUNT, so the narrowing to his
       open binyonim only bit once he had opened as many binyonim as there
       are buttons. Below that `kinds` stayed all seven and the answer could
       be any of them. Drills measured it through this very function, 500
       rounds a cell, both languages - how often the binyan he is ASKED about
       is one he has NOT opened:

         open   3 buttons      4 buttons      6 buttons
          1     84.6 / 86.2%   86.8 / 85.8%   87.4 / 85.8%
          2     71.4 / 73.4%   72.4 / 68.6%   70.8 / 71.0%
          3      0             55.8 / 58.6%   57.4 / 53.6%
          4      0              0             41.8 / 42.0%
          7      0              0              0

       The zeros are exactly where open >= n, which is why nobody saw it:
       every cell anyone had looked at was a zero. A boy at level 2 was handed
       הִתְפַּלֵּל → הִתְפַּעֵל and יוּמַת → הֻפְעַל.

       THE RULE, settled at i103: the binyan that is the ANSWER is always one
       he has open, and the button row follows the answers. Two open is a
       two-button question, and 50% is honestly its chance - i23's ruling for
       גוף און זמן - which the four-in-a-row mastery rule turns into 1 in 16.

       Not shared with the placement check. plAsk routes "binyan" to
       plAskBinyan, which walks BORDER itself and is SUPPOSED to probe above
       his level; plAskGen only ever sets gTopic to shoresh, affix or verb.
       Checked by counting the entries into this branch during a placement
       run, not by reading the call sites. */
    syncBinPick();
    const want=kinds.filter(b=>binPick.indexOf(b)>=0);
    if(want.length)kinds=want;
    if(kinds.length>=2){
      const bn=kinds[(Math.random()*kinds.length)|0];
      const ws=byB[bn],w=ws[(Math.random()*ws.length)|0];
      /* The foils come out of the same set the answer came out of. Drawing
         the answer from the four he picked and the foils from all seven left
         the answer wearing a label: the picked four are the short names, so
         "pick the shortest" was right 42% of the time without reading.
         THE TOP-UP IS GONE for the same reason. It fired whenever his open
         set was smaller than the row, and it put his two or three familiar
         names among strangers - the loudest label of all. The row is as wide
         as his open set and no wider. */
      const wrong=shuffle(kinds.filter(x=>x!==bn)).slice(0,n-1);
      /* the answer is shown pointed; the skill is still keyed on the bare id */
      return {q:w.t,qlabel:tr().qBinyan,right:binName(bn),
              opts:shuffle([bn].concat(wrong)).map(binName),sk:["b_"+bn],rtl:true};
    }
    if(kinds.length===1){
      /* One open binyan: "which binyan is this?" would be a single button,
         and a one-button question is not a question. So the card turns over,
         exactly as the drill's does - the binyan on top, four WORDS
         underneath, one of them his. That is a real question on his first
         day, and the foils coming from binyanim he has never met costs him
         nothing: he does not have to recognise a wrong answer.
         A foil may never be a word that is ALSO in his binyan - the bank
         lists a few words twice - or the row would carry two right answers. */
      const bn=kinds[0],ws=byB[bn];
      const mine={};ws.forEach(x=>{mine[canonHe(x.t)]=1;});
      /* EVERY FOIL THE SAME LENGTH AS THE ANSWER, and the ANSWER chosen from
         the lengths where that is possible - target first, the way i18 and
         i23 settled it, rather than word first and foils patched around it.
         Measured the moment this shape existed: "pick the shortest word" was
         right 47% of a three-button row against a 33% chance. On his first
         day his one open binyan is קל, and a קל word is short - בָּרָא, יָשַׁב -
         while נפעל, הפעיל, הופעל and התפעל each carry a letter in front. So
         the answer was the short one and he never had to read it. Matching
         the nearest length took it to 41%: still a tell, because a
         three-letter word is almost certainly קל and there is no
         three-letter foil in the bank to stand beside it. Choosing the
         length first removes the question that cannot be asked honestly
         instead of dressing it up. splitLetters, so nekudos do not count. */
      const oLen={},seenO={};
      Object.keys(byB).forEach(b2=>{if(b2===bn)return;
        byB[b2].forEach(x=>{const c=canonHe(x.t);
          if(seenO[c]||mine[c])return;seenO[c]=1;
          const L=splitLetters(x.t).length;(oLen[L]=oLen[L]||[]).push(x.t);});});
      const mLen={};ws.forEach(x=>{const L=splitLetters(x.t).length;
        (mLen[L]=mLen[L]||[]).push(x);});
      /* And where one length cannot fill the whole row, THE ROW GETS
         NARROWER - it does not get padded with longer words. Padding is what
         put the tell back at six buttons: 31% for "pick the shortest"
         against a 17% chance, because no single letter-count has five foils
         in the bank. A three-button question is an honest question; a
         six-button one with the answer wearing its length is not. Same
         ruling as i23 and as the forward shape two lines up. */
      /* Prefer a length that can fill the WHOLE row, and only narrow when
         none can - Drills' point from the drill side: supply decides whether
         exact matching is affordable, so look at the supply first. Of their
         29 BPOOL words 28 had four or more same-length foils. */
      const full=Object.keys(mLen).filter(L=>(oLen[L]||[]).length>=n-1);
      const can=full.length?full:Object.keys(mLen).filter(L=>(oLen[L]||[]).length>=2);
      const use=can.length?can:Object.keys(mLen).filter(L=>(oLen[L]||[]).length>=1);
      let w=null,wrong=[];
      if(use.length){
        const L=use[(Math.random()*use.length)|0];
        w=mLen[L][(Math.random()*mLen[L].length)|0];
        /* Same letter count took "shortest" and "longest" to chance and left
           a third strategy standing: "pick the one with the fewest marks"
           was right 31.4% of a six-button row against 16.7%. A קל form is
           plainly less busy than a הִתְפַּעֵל one, so inside a single length
           the marks still separate them. Nearest mark count first, shuffled
           inside each distance - the same move as the length, one layer
           down, and it costs no supply because it only reorders a bucket
           that is already the right length. It gets it to 29.8%, not to
           chance: at one open binyan the answer is ALWAYS קל, so any
           property of קל is a tell, and being less busy is one of its real
           properties rather than an accident of the bank. Reported as
           measured rather than dressed up. */
        const marks=t=>String(t).length-splitLetters(t).length;
        const m0=marks(w.t),byM={};
        oLen[L].forEach(t=>{const d=Math.abs(marks(t)-m0);(byM[d]=byM[d]||[]).push(t);});
        Object.keys(byM).map(Number).sort((a,b)=>a-b).forEach(d=>{
          shuffle(byM[d]).forEach(t=>{if(wrong.length<n-1)wrong.push(t);});});
      }
      if(wrong.length)
        return {q:binName(bn),qlabel:tr().bdrillF,right:w.t,
                opts:shuffle([w.t].concat(wrong)),sk:["b_"+bn],rtl:true};
    }
    gTopic="words";
  }
  if(gTopic==="verb"){
    /* Pick the question, then the answer, then a form that carries it.
       Picking a cell first and asking whatever it happened to settle made
       "always say גוף ראשון" right 47% of a three-option question: a form
       that settles the tense AND the גוף AND the מין has its tense question
       stolen two times in three, so a balanced supply of cells is not a
       balanced row of answers. The three tenses have exactly 120 qualifying
       cells each and still came out 35.9 / 34.9 / 29.1. */
    const idx=verbIndex();
    const kinds=["t","p","g"].filter(k=>Object.keys(idx[k]).length>=2);
    if(kinds.length){
      const kd=kinds[(Math.random()*kinds.length)|0];
      const vals=Object.keys(idx[kd]);
      const a=vals[(Math.random()*vals.length)|0];
      const fs=idx[kd][a],form=fs[(Math.random()*fs.length)|0];
      if(kd==="t")return {q:form,qlabel:tr().qZman,right:TENSES[+a].he,
                      opts:shuffle(TENSES.map(x=>x.he)),sk:["zman"],rtl:true};
      if(kd==="p")return {q:form,qlabel:tr().qGuf,right:GROUPS[0].p[+a],
              opts:shuffle(GROUPS[0].p.slice()),sk:["guf"],rtl:true};
      /* The buttons ARE the set the answer came out of - no padding. Topping
         two real answers up to four buttons out of all the charts put the
         answer in the same two every time: 50% on a four-button question.
         Two charts open is a two-button question, and 50% is its chance. */
      const right=GROUPS[+a].he;
      const wrong=shuffle(vals.filter(x=>x!==a).map(x=>GROUPS[+x].he)).slice(0,n-1);
      return {q:form,qlabel:tr().qMm,right:right,
              opts:shuffle([right].concat(wrong)),sk:["minmispar"],rtl:true};
    }
    gTopic="words";                   /* nothing usable: fall back rather than hang */
  }
  const pool=gPool(),w=gPickWord(pool);
  const flip=Math.random()<.5;
  const pick=(x)=>flip?x.t:teitch(x);
  /* what the QUESTION would read if x were the word - the other side of pick */
  const ask=(x)=>flip?teitch(x):x.t;
  const right=pick(w);
  const qtext=ask(w);
  const opts=[right],seen={};seen[right]=1;
  /* A wrong answer may not also be a right one - the same rule the affix
     branch holds to, and it was missing here. Filtering on pick() alone only
     keeps out the SAME answer; it never asked whether a foil is another
     honest answer to the same question. The bank has 21 Yiddish teitchen and
     14 English ones carried by two words apiece - אַךְ and רַק are both נאָר,
     אֵלַי and לִי are both צו מיר - so with the question flipped, a boy shown
     נאָר who tapped רַק was told he was wrong. Measured: 42 of the 300 words
     on the Yiddish side, 28 on the English. Nothing is wrong with the data;
     they are real synonyms, and the question had to stop pretending they
     are not. (No word carries two teitchen, so the unflipped direction was
     never affected.) */
  /* sharing one meaning counts as being a right answer too - see plAskWords.
     On the flipped direction pick() returns a Hebrew word, which carries no
     slash, so the splitter degenerates to the whole-string test already here. */
  const rightP=sayParts(right),taken2=rightP.slice();
  const others=nearWords(w,n,pool)
    .filter(x=>ask(x)!==qtext&&!sayParts(pick(x)).some(y=>rightP.indexOf(y)>=0));
  for(const o of others){const t=pick(o);if(seen[t])continue;
    const tp=sayParts(t);
    if(tp.some(y=>taken2.indexOf(y)>=0))continue;
    tp.forEach(y=>taken2.push(y));
    seen[t]=1;opts.push(t);if(opts.length>=n)break;}
  return {q:qtext,qlabel:flip?tr().gWhatWord:tr().gWhatT,
          right:right,opts:shuffle(opts),sk:["w_"+w.k],rtl:true};
}
/* kept for the older call sites */
function gRound(){const r=makeRound(3);return {w:{t:r.q,k:""},right:r.right,opts:r.opts};}
function gStop(){
  if(!G)return;
  /* a staged game narrowed his own level selection; put it back exactly once,
     here, because gStop is the one place both the back button and gameOver
     pass through */
  if(G.put){try{G.put();}catch(e){} G.put=null;}
  if(G.raf)cancelAnimationFrame(G.raf);
  if(G.tick)clearInterval(G.tick);
  G=null;
}
function gBest(k){return (rec&&rec.best&&rec.best[k])||0;}
function gSaveBest(k,v){
  if(!rec)return false;
  rec.best=rec.best||{};
  if(v>(rec.best[k]||0)){rec.best[k]=v;queueSave();return true;}
  queueSave();return false;
}

