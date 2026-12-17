"use strict";
/* ---------- build the word ---------- */
/* the pieces of a word: each שימוש / אית"ן letter in front on its own, the
   word itself in the middle, and the כנוי הגוף on the end as one piece */
function wordSegs(w){
  const r=(w.d&&w.d.r)||"";
  if(!r)return null;
  const L=splitLetters(w.t),ro=r.split("");
  if(ro.length!==L.length)return null;
  let i=0;const pre=[];
  while(i<L.length&&(ro[i]==="s"||ro[i]==="a")){pre.push({r:ro[i],t:L[i]});i++;}
  /* HIS CALL 2026-12-15: "we should expand the bank of words in the game -
     there are so many we can use." It demanded a תחילית, so every word whose
     only piece is an ENDING was thrown away before anything else looked at
     it - דְּבָרוֹ, שְׁמוֹ, אֲבִיהֶם, בְּנוֹ and the rest. The game's own subject is
     תחיליות און סופיות; a word that teaches the סופית half belongs in it.
     Three or more pieces in front is still out: it is one lesson a card. */
  if(pre.length>2)return null;
  let j=L.length;
  while(j>i&&ro[j-1]==="k")j--;
  const suf=(j<L.length)?{r:"k",t:L.slice(j).join("")}:null;
  const core=L.slice(i,j).join("");
  if(!core&&!suf)return null;
  if(!pre.length&&!suf)return null;   /* nothing to build */
  return {pre:pre,core:core,suf:suf,n:pre.length+(suf?1:0)};
}
function segBase(t){return splitLetters(t).map(c=>baseLetter(c[0])).join("");}
/* which שימוש / סופית is this piece? - so the right skill gets the credit */
function affixForSeg(sg){
  const b=segBase(sg.t),want=sg.r==="k"?["sy","sr"]:["pre"];
  /* THE POINTED FORM FIRST. segBase strips the nekudos, and three rows are
     the same letter once they come off: ו is pre_vav "און", וֹ is sy_vav
     "זיין", וּ is sr_vav "זיי / איר" (added seq 332). A bare compare returns
     whichever row AFFIX lists first, so a וּ ending was credited to sy_vav -
     the boy builds the plural ending correctly and his record learns he knows
     "his". sy_vav is listed first, so it won every time.
     Latent until a וּ word reaches the pool - today the only suffix vavs the
     game serves are בּוֹ and לוֹ, both genuine sy_vav - but buildPool gates on
     this id too, so the day one arrives it is also admitted on the wrong
     skill's unlock. Fixed before the data grows into it, not after.
     Prefixes carry the word's own vowel (וְ, וַ) and never match a row's
     pointed text, so they fall through to the bare pass exactly as before. */
  const t=canonHe(sg.t);
  for(let i=0;i<AFFIX.length;i++){
    const a=AFFIX[i];
    if(want.indexOf(a.g)<0)continue;
    const raw=(a.forms&&a.forms.length)?a.forms:[a.t];
    if(raw.some(f=>canonHe(String(f))===t))return a.id;
  }
  for(let i=0;i<AFFIX.length;i++){
    const a=AFFIX[i];
    if(want.indexOf(a.g)<0)continue;
    if(affixForms(a).some(f=>f.join("")===b))return a.id;
  }
  return null;
}
/* The game only works when the teitch itself tells him which piece to take:
   "די ערד" says ה, "צו מיר" says ל. These words are learned whole - לִפְנֵי is
   "פאַר", not ל + פני, and "היינט" says nothing about the ה - so picking the
   front letter out of them is guessing, not reading. They stay out. */
const BNOT={lifnei:1,lefanav:1,lefanecha:1,lemaan:1,baavur:1,lamah:1,levado:1,hayom:1};
let BWPOOL=null,BWKEY="";
/* the Enter listener belonging to the board that is on screen. It unhooks
   itself the first time a key is pressed after the board has gone, but a boy
   who leaves without touching the keyboard would leave an inert one behind
   each visit - so the next board takes the old one off before hooking its
   own. Measured: one listener on the document, three round trips in and out,
   still one. */
let BKEY=null;
/* This game lives on the תחיליות און סופיות topic, so HIS level here is the
   affix ladder (ASETS, four groups), not the 50-level word ladder. It used to
   walk allWords() and never ask either question: measured on a brand-new boy,
   it drew from all 300 words, offered 15 affixes of which 9 were still locked,
   and not one of its 54 words was inside the six he had open. He was being
   handed pieces for skills he had never been taught.
   Scoped by the affix ladder it comes out right at every rung - group 1: 33
   words, 6 tray pieces, nothing locked; group 4: 54 words, 21 of them
   two-piece. A word is in only when EVERY piece it needs is an affix he has
   unlocked, which also keeps locked pieces out of the wrong answers, since
   the trays are built from this same pool.
   Word level is a preference, not a gate: the build-able words sit high on the
   word ladder (below level 10 there are three of them), so gating on it too
   would leave a young boy with no game at all. He gets words he already knows
   when there are enough of them, and the rest when there are not. */
function buildPool(){
  const cap=unlockedUpTo(ASETS,aIdsOf);
  const key=cap+"|"+((rec&&rec.id)||"-")+"|"+unlockedUpTo(VSETS,st=>st.words.map(w=>"w_"+w.k));
  if(BWPOOL&&BWKEY===key)return BWPOOL;
  BWKEY=key;
  const openA={};
  AFFIX.forEach(a=>{if(a.nd)return;
    for(let gi=0;gi<=cap;gi++)if(AGROUPS[gi].f(a)){openA[a.id]=1;break;}});
  const openK={};try{openWords().forEach(w=>openK[w.k]=1);}catch(e){}
  BWPOOL=[];
  allWords().forEach(w=>{
    if(BNOT[w.k])return;
    const sg=wordSegs(w);if(!sg)return;
    let ok=true;
    sg.pre.forEach(s2=>{const a=affixForSeg(s2);if(!a||!openA[a])ok=false;});
    if(sg.suf){const a=affixForSeg(sg.suf);if(!a||!openA[a])ok=false;}
    if(ok)BWPOOL.push({w:w,sg:sg,kn:!!openK[w.k]});
  });
  return BWPOOL;
}
function gameBuild(){
  host.appendChild(gameHead(tr().gBuild));
  if(!rec)host.appendChild(el("div","note",tr().nolearner));
  const GOAL=10,SECS=120;
  const pool=buildPool();
  if(pool.length<4){host.appendChild(el("div","note",tr().sThin));return;}

  /* every piece that turns up anywhere, so the wrong answers are real ones */
  const preBank={},sufBank={};
  pool.forEach(it=>{
    it.sg.pre.forEach(sg=>{preBank[segBase(sg.t)]=preBank[segBase(sg.t)]||sg;});
    if(it.sg.suf)sufBank[segBase(it.sg.suf.t)]=sufBank[segBase(it.sg.suf.t)]||it.sg.suf;
  });

  const hud=el("div","hud");
  const pScore=el("span","pill");pScore.innerHTML="<b>0</b> "+tr().gScore;
  const pGoal=el("span","pill");
  const pBest=el("span","pill",tr().gBest+": "+gBest("build"));
  const chain=el("span","chain");chain.hidden=true;
  hud.appendChild(pScore);hud.appendChild(pGoal);hud.appendChild(chain);hud.appendChild(pBest);
  host.appendChild(hud);

  const ctl=el("div","chiprow");
  const cb=el("button","pbtn",tr().gClockOn);cb.type="button";
  cb.setAttribute("aria-pressed",mClock?"true":"false");
  cb.onclick=()=>{mClock=!mClock;lsSet("mclock",mClock);G=null;render();};
  ctl.appendChild(cb);host.appendChild(ctl);
  const bar=el("div","timerbar");const fill=el("i");bar.appendChild(fill);
  if(mClock)host.appendChild(bar);

  const wrap=el("div","bwrap");host.appendChild(wrap);
  const target=el("div","btarget");wrap.appendChild(target);
  /* The teitch is a locked door and the word is the key that opens it. One
     word, one lock: nothing stacks up the screen, and the lock is clear again
     for the next one. The lock is neutral grey until it opens - the role
     colours are the loudest thing in this game and stay that way. */
  const lockw=el("div","blockw");
  const lk=mkSvg("svg",{viewBox:"0 0 64 78","class":"blocksvg","aria-hidden":"true"});
  [mkSvg("path",{"class":"lkshackle",d:"M18 36 V24 a14 14 0 0 1 28 0 V36"}),
   mkSvg("rect",{"class":"lkbody",x:7,y:36,width:50,height:36,rx:9}),
   mkSvg("circle",{"class":"lkpin",cx:32,cy:50,r:4.6}),
   mkSvg("rect",{"class":"lkpin",x:30,y:51,width:4,height:11,rx:2})
  ].forEach(n=>lk.appendChild(n));
  lockw.appendChild(lk);wrap.appendChild(lockw);
  const KEYS=3;
  const keyRow=el("div","bkeys");wrap.appendChild(keyRow);
  const keyHint=el("div","bkeyhint",tr().bKeysHint);wrap.appendChild(keyHint);
  const bSay=el("div","bsay");wrap.appendChild(bSay);
  const strip=el("div","bstrip");wrap.appendChild(strip);
  const whole=el("div","bwhole");wrap.appendChild(whole);
  const trayB=el("div","btray");
  wrap.appendChild(trayB);

  /* HIS CALL 2026-12-15, four things in one breath: "once i press the wrong
     thing, i can't undo it ... let's take off the words under the empty boxes
     ... the game doesn't allow one to press on a suffix letter to go into a
     prefix letter box. the game should just be - click a letter, and it can go
     in any empty box, but you can take it out and fix before clicking check or
     enter."
     What it was: two trays, each wired to its own kind of box, and the moment
     the last box filled it judged on its own. So the first tap was the whole
     answer - there was nothing to fix and nothing to decide. The split trays
     also did half the work for him: a piece in the סופיות tray could only be
     an ending, so he never had to know it was one.
     What it is: ONE tray, every box neutral and empty, any piece into any box,
     any box emptied again by tapping it - and nothing is judged until he says
     he is ready. The order of the pieces is now his to get right, which is the
     lesson the game is named after. */
  const act=el("div","bact");
  const chk=el("button","btn",tr().bCheck);chk.type="button";chk.disabled=true;
  const clr=el("button","pbtn",tr().bClear);clr.type="button";
  act.appendChild(chk);act.appendChild(clr);host.appendChild(act);
  host.appendChild(whyNote("gBuildSub",tr().gBuildSub));

  G={score:0,done:0,run:0,best:0,left:SECS,tick:0,lock:false,aim:null,
     keys:KEYS,bonus:false,clean:0};
  function paintKeys(){
    keyRow.innerHTML="";
    for(let i=0;i<KEYS;i++){
      const d=el("div","bkey"+(i<G.keys?"":" gone"));
      d.appendChild(svg(P_KEY));keyRow.appendChild(d);
    }
  }

  function paintGoal(){pGoal.textContent=G.done+" / "+GOAL+" "+tr().bWords;}
  function paintChain(){
    if(G.run<2){chain.hidden=true;return;}
    chain.hidden=false;chain.innerHTML="";
    chain.appendChild(svg(P_FLAME));
    chain.appendChild(document.createTextNode("×"+Math.min(G.run,5)+" "+tr().gChain));
  }
  /* One tray now, so the foils come out of both banks together. The dedup is
     on segBase, which strips the marks - the same rule he gave the posuk game
     on the same day: no two options may read alike and be told apart by a
     nekuda. It matters more here, because ו (און), וֹ (זיין) and וּ (זיי) are
     one letter three times over once the marks come off. */
  function opts(it){
    const keep={},out=[];
    const right=it.sg.pre.slice();if(it.sg.suf)right.push(it.sg.suf);
    right.forEach(sg=>{keep[segBase(sg.t)]=1;out.push(sg);});
    const rest=[],seen={};
    [preBank,sufBank].forEach(bank=>{
      Object.keys(bank).forEach(b=>{
        if(keep[b]||seen[b])return;
        seen[b]=1;rest.push(bank[b]);});});
    shuffle(rest);
    const want=out.length+4;
    for(const sg of rest){if(out.length>=want)break;out.push(sg);}
    return shuffle(out);
  }
  /* two-piece words carry more of the lesson than another וַ+verb, so they
     come up about three times as often */
  const known=pool.filter(x=>x.kn);
  const base=known.length>=6?known:pool;
  const rich=base.filter(x=>x.sg.n>=2);
  function pickItem(){
    if(rich.length&&Math.random()<.72)return rich[(Math.random()*rich.length)|0];
    return base[(Math.random()*base.length)|0];
  }
  function round(){
    let it=pickItem();
    for(let i=0;i<8&&G.last&&it.w.k===G.last;i++)it=pickItem();
    G.last=it.w.k;
    G.it=it;G.lock=false;
    G.slots=it.sg.pre.map(sg=>({want:sg,r:sg.r,got:null,btn:null}));
    if(it.sg.suf)G.slots.push({want:it.sg.suf,r:"k",got:null,btn:null});
    /* it used to read "מאַך דעם וואָרט: <teitch>" on every card. He reads the
       instruction once at the top of the game; the card only needs the word. */
    target.textContent=teitch(it.w);
    whole.textContent="";
    strip.className="bstrip";strip.innerHTML="";
    /* three clean builds in a row and the NEXT lock is a bonus lock. It is
       set here, before he sees the word, so the pulse is a promise he can
       see coming - and judge() is what pays it.
       On its OWN counter, not on the chain: driving it off G.run made every
       word from the fourth on a bonus word, because G.run only grows. The
       counter is spent when the bonus is handed over. */
    G.bonus=(G.clean>=3);
    if(G.bonus)G.clean=0;
    lockw.className="blockw"+(G.bonus?" bonus":"");
    /* the line is NOT wiped here. round() runs 820ms after a right answer,
       so clearing it meant "אַ שליסל צוריק" was on screen for under a second
       and a boy would miss what he had just won. Measured: the walk could
       not read it either. It is cleared at the top of judge instead, so it
       stands for the whole of the next word. */
    if(G.bonus)bSay.textContent=tr().bBonusOn;
    /* NO CAPTION UNDER A BOX. It used to read אות השימוש / סופית / דער וואָרט,
       which named the piece he was supposed to work out - and with one tray
       feeding every box, a box that says סופית is simply the answer. The
       words are not lost: the slot takes the piece's own role COLOUR the
       moment it is placed, which is the same lesson told after the choice
       instead of before it. */
    const put=(sl)=>{
      const wr=el("div","bslotw");
      const d=el("div","bslot");d.onclick=()=>tap(sl);sl.el=d;
      wr.appendChild(d);strip.appendChild(wr);};
    G.slots.filter(sl=>sl.r!=="k").forEach(put);
    if(it.sg.core){
      const wr=el("div","bslotw");
      wr.appendChild(el("div","bcore",it.sg.core));
      strip.appendChild(wr);}
    G.slots.filter(sl=>sl.r==="k").forEach(put);
    /* built once and handed over, so what a test reads is what he sees */
    const pieces=opts(it);
    tray(trayB,pieces,tr().bPieces);
    chk.disabled=true;
    hilite();
  }
  function tray(box,list,label){
    box.innerHTML="";
    box.appendChild(el("div","btraylab",label));
    list.forEach(sg=>{
      const b=el("button","bopt",sg.t);b.type="button";
      b.onclick=()=>push(sg,b);
      box.appendChild(b);});
  }
  /* the box he is filling next: the one he tapped, or else the first empty */
  function aimAt(){
    if(G.aim&&!G.aim.got)return G.aim;
    return G.slots.filter(x=>!x.got)[0]||null;
  }
  function hilite(){
    G.slots.forEach(sl=>sl.el.classList.remove("on"));
    if(G.lock)return;
    const t=aimAt();if(t)t.el.classList.add("on");
  }
  function paintCheck(){chk.disabled=G.lock||!G.slots.every(x=>x.got);}
  function tap(sl){
    if(G.lock)return;
    if(sl.got){pull(sl);return;}
    G.aim=sl;hilite();
  }
  function push(sg,btn){
    if(G.lock)return;
    const sl=aimAt();
    if(!sl)return;
    sl.got=sg;sl.btn=btn;btn.disabled=true;
    sl.el.textContent=sg.t;
    /* the COLOUR COMES FROM THE PIECE, not from the box it landed in. A
       סופית dropped in the first box is violet there, because it is still a
       סופית - the board must not paint a lie to make a wrong answer look
       tidy. The box is the thing he got wrong; the piece is what it is. */
    sl.el.className="bslot full "+(sg.r||"");
    beep(540,.07,"triangle",.09);
    G.aim=null;hilite();paintCheck();
  }
  function pull(sl){
    if(G.lock||!sl.got)return;
    sl.btn.disabled=false;sl.got=null;sl.btn=null;
    sl.el.textContent="";sl.el.className="bslot";
    G.aim=sl;hilite();paintCheck();
  }
  chk.onclick=()=>{if(!G||G.lock)return;if(G.slots.every(x=>x.got))judge();};
  clr.onclick=()=>{if(!G||G.lock)return;G.slots.slice().forEach(sl=>{if(sl.got)pull(sl);});G.aim=null;hilite();};
  function judge(){
    if(!G||G.over||G.lock)return;
    G.lock=true;
    bSay.textContent="";
    const it=G.it;
    const ok=G.slots.every(sl=>sl.got&&sl.got.t===sl.want.t);
    const sk=["w_"+it.w.k];
    G.slots.forEach(sl=>{const a=affixForSeg(sl.want);if(a&&sk.indexOf(a)<0)sk.push(a);});
    mark(sk,ok);
    G.slots.forEach(sl=>sl.el.classList.remove("on"));
    if(ok){
      strip.className="bstrip good";
      lockw.className="blockw open";
      whole.textContent=it.w.t;
      G.run++;if(G.run>G.best)G.best=G.run;
      G.score+=1;
      if(G.bonus){
        /* worth triple, and it buys a key back when one is missing. When he
           is already carrying all three it is worth three points instead -
           a reward he cannot use is not a reward, which is what the shoresh
           in וואו געהערט עס taught. */
        if(G.keys<KEYS){G.keys++;paintKeys();bSay.textContent=tr().bBonusKey;}
        else{bSay.textContent=tr().bBonusPts;}
        confetti(24);
      }
      G.clean++;
      G.done++;
      pScore.innerHTML="<b>"+G.score+"</b> "+tr().gScore;
      paintGoal();paintChain();
      beep(640+Math.min(G.run,6)*70,.13,"triangle",.13);
      if(G.run>=3)confetti(18);
      setTimeout(()=>{if(!G||G.over)return;if(G.done>=GOAL){finish();return;}round();},820);
    }else{
      strip.className="bstrip bad";
      lockw.className="blockw stuck";
      whole.style.color="var(--bad)";
      whole.textContent=it.w.t;
      G.run=0;G.clean=0;paintChain();sBad();
      G.keys--;paintKeys();bSay.textContent="";
      if(G.keys<=0){
        setTimeout(()=>{if(!G||G.over)return;whole.style.color="";
          /* the score he earned still counts - points never go down */
          gameOver("build",G.score,tr().bLost);},1500);
        return;
      }
      setTimeout(()=>{if(!G||G.over)return;whole.style.color="";round();},1500);
    }
  }
  function finish(){
    if(!G||G.over)return;
    const sc=G.score;G.over=true;
    if(G.tick)clearInterval(G.tick);
    const best=gSaveBest("build",sc);
    sWin();confetti(90);
    host.innerHTML="";
    host.appendChild(gameHead(tr().gBuild));
    const c=el("div","card"),box=el("div","gover");
    box.appendChild(el("div","num",String(sc)));
    box.appendChild(el("div","lbl",G.done+" "+tr().bWords+" · "+tr().gChain+" ×"+G.best));
    if(best)box.appendChild(el("div","newbest",tr().gNewBest));
    else box.appendChild(el("div","lbl",tr().gBest+": "+gBest("build")));
    const again=el("button","btn",tr().gAgain);again.type="button";
    again.onclick=()=>{G=null;sStart();render();};
    box.appendChild(again);c.appendChild(box);host.appendChild(c);
  }
  /* "before clicking check or enter" - so Enter does what the button does.
     The listener is on the document because the focus moves to whichever tray
     button he last pressed, and it takes ITSELF off the moment this board is
     no longer on screen. That is the ghost-loop lesson (i85) applied to a
     listener instead of a timer: it carries the identity of the game that
     made it, and a stale one does nothing and then unhooks. */
  if(BKEY){document.removeEventListener("keydown",BKEY);BKEY=null;}
  const myKG=G;
  const onKey=(e)=>{
    if(!document.body.contains(wrap)){document.removeEventListener("keydown",onKey);return;}
    if(!G||G!==myKG||G.over||G.lock)return;
    if(e.key!=="Enter")return;
    if(G.slots.every(x=>x.got)){e.preventDefault();judge();}
  };
  BKEY=onKey;document.addEventListener("keydown",onKey);

  paintKeys();
  round();paintGoal();
  if(mClock){
    fill.style.width="100%";
    const myG=G;              /* this timer belongs to THIS game only */
    G.tick=setInterval(()=>{
      if(G!==myG||G.over)return;
      G.left--;fill.style.width=(100*G.left/SECS)+"%";
      bar.className="timerbar"+(G.left<=12?" low":"");
      if(G.left<=5&&G.left>0)sTick();
      if(G.left<=0)finish();
    },1000);
  }
}


