"use strict";
/* ---------- בוי דעם פּסוק: the capstone, opened once he knows the pieces ----------
   He asked for a game that only opens after a boy knows his words, his
   shoroshim and his תחיליות און סופיות - and then gives him a real piece of a
   pasuk to put together. Three questions share the game so it never reads the
   same twice: order the words, find the word that is missing, pick the teitch. */
const PGATE={words:30,roots:10,affix:6};
function pCount(){
  if(!rec)return {words:0,roots:0,affix:0};
  /* not cntCat("affix"): ב כ ל מ ה ו are kept under their שימוש skills
     (AFXMERGE), so the category count missed six of them - a boy who knew
     eight was told he knew one or two. Count the chart itself, as the medals do. */
  return {words:cntCat(rec,"words"),roots:cntCat(rec,"roots"),affix:affCount(rec,"pre")+affCount(rec,"suf")};
}
function pasukOpen(){
  /* the melamed switch opens it too - he has to be able to play through every
     screen to find what is broken, without first earning thirty words */
  if(melamed)return true;
  const c=pCount();
  return c.words>=PGATE.words&&c.roots>=PGATE.roots&&c.affix>=PGATE.affix;
}
/* ---------- בוי דעם פּסוק ----------
   This used to deal three- to five-word SLICES out of the middle of a posuk,
   with a teitch stitched together word by word. A slice out of the middle of a
   posuk is not a posuk, and a word-by-word teitch is not a teitch - he said so
   plainly, and he is right. The game now plays only on pesukim the booklet
   teitches WHOLE: every word covered by one of his own groups, so the groups
   read in order are the teitch of that posuk the way it is said in class. */
let PFULL=null;
/* the booklet marks a pause with a bare nekuda - a sheva or a dagesh standing
   on its own with no letter under it. On a game board it is noise. */
function pasukClean(t){
  return String(t||"").replace(/(^|\s)[\u0591-\u05C7]+/g,"$1")
    /* taking the mark out left a space sitting in front of the comma */
    .replace(/\s+([,.;:!?])/g,"$1")
    .replace(/\s+/g," ").trim();
}
function pasukLine(pk,vv){
  const gs=tgOf(pk,vv);
  if(!gs||!gs.length)return "";
  return pasukClean(gs.slice().sort((a,b)=>a[0]-b[0]).map(g=>g[2]).join(" "));
}
/* The letters a word is left with once the שימוש letters in front come off:
   לָאוֹר and הָאוֹר and וְאוֹר are all the same base. Four real forms of one
   base make a question about the שימוש letter and nothing else - no name to
   read off, no odd one out by length. */
function pBase(t,roles){
  const L=splitLetters(t);
  /* at most two letters come off the front: בְתוֹכָהּ is marked ssss in the
     text, and taking all four left the bare ending הּ, which collected forty
     words that merely END alike - that is where שִׁפְחָתָהּ turned up as a
     form of אֹתָהּ */
  let i=0;while(i<L.length&&roles[i]==="s"&&i<2)i++;
  const rest=L.slice(i);
  if(rest.length<2)return "";
  /* keyed by the bare letters, so נקודות do not split one word into two */
  return rest.map(baseLetter).join("");
}
let PFORMS=null;
function pForms(){
  if(PFORMS)return PFORMS;
  PFORMS={};
  /* Built off the word LIST this found almost nothing: four hundred words do
     not give four forms of one base. It is built off the chumash itself now -
     every word in every posuk the program carries - so the four on the screen
     are four real, pointed words out of the text. */
  const seen={};
  try{
    (CH||[]).forEach(pk=>pk.v.forEach(vv=>vv[1].forEach(tok=>{
      const t=String(tok[0]),c=canonHe(t);
      if(!c||seen[c])return;
      seen[c]=1;
      const b2=pBase(t,String(tok[2]||"").split(""));
      if(!b2)return;
      (PFORMS[b2]=PFORMS[b2]||[]).push(t);
    })));
  }catch(e){}
  return PFORMS;
}
/* A teitch that writes the word out is no question: the gap says בִּנְיָמִין
   and the line under it says בִּנְיָמִין. */
function pTold(tk,y){
  const bare=canonHe(tk.w.t).replace(/[\u05BE\s]/g,"");
  if(bare.length<2)return false;
  return canonHe(String(y||"")).replace(/[\u05BE]/g,"").indexOf(bare)>=0;
}
/* the line on top of the board: the teitch in Yiddish, the whole posuk in
   English on the English side */
function pGloss(p){return (lang!=="yi"&&p.en)?p.en:p.y;}
function pasukFull(){
  if(PFULL)return PFULL;
  PFULL=[];
  if(!CH||!TG)return PFULL;
  CH.forEach(pk=>pk.v.forEach(vv=>{
    const words=vv[1],n=words.length;
    if(n<4||n>12)return;
    const gs=tgOf(pk,vv);
    if(!gs||!gs.length)return;
    /* every word of the posuk has to sit inside a group, or the teitch below
       it would be the teitch of only part of it */
    const seen={};let cov=0;
    for(let i=0;i<gs.length;i++){
      const g=gs[i];
      for(let k=g[0];k<g[0]+g[1];k++)if(k<n&&!seen[k]){seen[k]=1;cov++;}
    }
    if(cov!==n)return;
    const toks=words.map(chTok);
    if(toks.some(tk=>!tk||!tk.w||!tk.w.t))return;
    const y=pasukLine(pk,vv);
    if(!y||y.split(" ").length<4)return;
    PFULL.push({pk:pk,vv:vv,v:vv[0],ch:vCh(pk,vv),toks:toks,n:n,y:y,
                en:(MET&&MET[pk.b+"|"+vCh(pk,vv)+":"+vv[0]])
                   ||(PEN&&PEN[pk.p+"|"+vCh(pk,vv)+":"+vv[0]])||"",
                gs:gs.slice().sort((a,b)=>a[0]-b[0]),
                hits:toks.map(chFind)});
  }));
  return PFULL;
}
function gamePasuk(){
  host.appendChild(gameHead(tr().gPasuk));
  if(!rec)host.appendChild(el("div","note",tr().nolearner));
  loadChumash();loadTeitch();
  if(CHfail||TGfail){failNote(host);return;}
  if(!CH||!TG||(lang!=="yi"&&((!PEN&&!PENfail)||(!MET&&!METfail)))){host.appendChild(el("div","note",lang==="yi"?"לאָדט…":"Loading…"));return;}
  const pool=pasukFull();
  if(pool.length<4){host.appendChild(el("div","note",tr().sThinP));return;}
  /* the short ones are the ones he can put in order without a wall of tiles */
  const shortOnes=pool.filter(p=>p.n<=8);

  const GOAL=8;
  const hud=el("div","hud");
  const pScore=el("span","pill");pScore.innerHTML="<b>0</b> "+tr().gScore;
  const pGoal=el("span","pill");
  const pBest=el("span","pill",tr().gBest+": "+gBest("pasuk"));
  const chain=el("span","chain");chain.hidden=true;
  hud.appendChild(pScore);hud.appendChild(pGoal);hud.appendChild(chain);hud.appendChild(pBest);
  host.appendChild(hud);

  const wrap=el("div","pwrap");host.appendChild(wrap);
  host.appendChild(whyNote("gPasukSub",tr().gPasukSub));

  G={score:0,done:0,run:0,best:0,lock:false,turn:0,seen:[]};
  function paintGoal(){pGoal.textContent=G.done+" / "+GOAL+" "+tr().pPieces;}
  function paintChain(){
    if(G.run<2){chain.hidden=true;return;}
    chain.hidden=false;chain.innerHTML="";
    chain.appendChild(svg(P_FLAME));
    chain.appendChild(document.createTextNode("×"+Math.min(G.run,5)+" "+tr().gChain));
  }
  function pick(from){
    const src=(from&&from.length>=4)?from:pool;
    let p=src[(Math.random()*src.length)|0];
    for(let i=0;i<24&&G.seen.indexOf(p)>=0;i++)p=src[(Math.random()*src.length)|0];
    G.seen.push(p);
    while(G.seen.length>Math.max(3,Math.min(8,(src.length/3)|0)))G.seen.shift();
    return p;
  }
  function skills(p){const o=[];p.hits.forEach(h=>{if(!h)return;
    const id="w_"+h.w.k;if(o.indexOf(id)<0)o.push(id);});return o;}
  function refLine(p){
    const r=el("div","pref");
    r.textContent=p.pk.b+" "+(p.ch||p.pk.c)+" · "+p.v;
    return r;
  }
  /* the posuk, and under it the teitch as it is said in class */
  function sayIt(p){
    const box=el("div","psay");
    const h=el("div","pline done");
    p.toks.forEach(tk=>h.appendChild(el("span",null,tk.w.t)));
    box.appendChild(h);
    const y=el("div","pgloss");y.textContent=pGloss(p);
    box.appendChild(y);
    return box;
  }
  function land(ok,p,showAll){
    G.lock=true;
    if(showAll)wrap.appendChild(sayIt(p));
    if(ok){
      G.run++;if(G.run>G.best)G.best=G.run;
      G.score+=1;G.done++;
      pScore.innerHTML="<b>"+G.score+"</b> "+tr().gScore;
      paintGoal();paintChain();
      beep(640+Math.min(G.run,6)*70,.13,"triangle",.13);
      if(G.run>=3)confetti(18);
    }else{G.run=0;paintChain();sBad();}
    setTimeout(()=>{
      if(!G||G.over)return;
      if(ok&&G.done>=GOAL){finish();return;}
      round();
    },ok?1500:2600);
  }

  /* --- 1. put the whole posuk in order --- */
  function roundOrder(p){
    wrap.appendChild(el("div","pask",tr().pOrder));
    const gbox=el("div","pgloss");gbox.textContent=pGloss(p);
    if(lang!=="yi")gbox.style.direction="ltr";
    wrap.appendChild(gbox);
    const slots=el("div","pslots");wrap.appendChild(slots);
    const tray=el("div","ptray");wrap.appendChild(tray);
    const put=[];
    const cells=p.toks.map(()=>{const d=el("div","pslot");slots.appendChild(d);return d;});
    const tiles=shuffle(p.toks.map((tk,i)=>({i:i,t:tk.w.t})));
    tiles.forEach(x=>{
      const b=el("button","ptile",x.t);b.type="button";
      b.onclick=()=>{
        if(G.lock||put.length>=cells.length)return;
        b.disabled=true;put.push({i:x.i,b:b});
        cells[put.length-1].textContent=x.t;
        cells[put.length-1].classList.add("full");
        beep(540,.07,"triangle",.09);hi();
        if(put.length===cells.length)setTimeout(judge,240);
      };
      tray.appendChild(b);});
    const clr=el("button","btn ghost",tr().pClear);clr.type="button";
    clr.onclick=()=>{
      if(G.lock)return;
      put.forEach(x=>{x.b.disabled=false;});put.length=0;
      cells.forEach(c=>{c.textContent="";c.classList.remove("full");});
      hi();
    };
    wrap.appendChild(clr);
    wrap.appendChild(refLine(p));
    function hi(){cells.forEach((c,i)=>c.classList.toggle("on",i===put.length&&!G.lock));}
    hi();
    function judge(){
      if(!G||G.over||G.lock)return;
      /* Compare the WORD in each slot against the word the posuk has there,
         not the tile's original index. Where a posuk says the same word
         twice - and 14 of the 144 pesukim this question draws from do, 9.7% -
         the two tiles are the same word, so either one belongs in either
         place. The old test asked which TILE he picked up, so a boy who built
         the posuk perfectly got a red X for having taken the second copy
         first. Measured before the fix: 1 of 12 fresh first rounds, every
         failure a posuk with a repeated word. Spelling still counts: two
         copies differing by so much as a nekuda are different strings and are
         not interchangeable, which is right, because he can see it. */
      const ok=put.every((x,i)=>p.toks[x.i].w.t===p.toks[i].w.t);
      mark(skills(p),ok);
      cells.forEach(c=>c.classList.remove("on"));
      slots.className="pslots "+(ok?"good":"bad");
      if(!ok)cells.forEach((c,i)=>{c.textContent=p.toks[i].w.t;c.classList.add("full");});
      land(ok,p,!ok);
    }
  }

  /* --- 2. the word that is missing out of the whole posuk --- */
  function roundMissing(p){
    /* not a word the teitch writes out, and not one with no real letters */
    const can=[];
    for(let i=0;i<p.n;i++){
      const g=tgAt(p.gs,i);
      if(g&&pTold(p.toks[i],g.y))continue;
      can.push(i);
    }
    if(!can.length)return round();
    const at=can[(Math.random()*can.length)|0];
    wrap.appendChild(el("div","pask",tr().pMissing));
    const line=el("div","pline");
    p.toks.forEach((tk,i)=>{
      if(i===at){const g=el("span","gap");g.innerHTML="&nbsp;";line.appendChild(g);}
      else line.appendChild(el("span",null,tk.w.t));});
    wrap.appendChild(line);
    const gbox=el("div","pgloss");gbox.textContent=pGloss(p);
    if(lang!=="yi")gbox.style.direction="ltr";
    wrap.appendChild(gbox);
    const right=p.toks[at].w.t;
    /* a foil the same length as the answer, so the shape of the gap says
       nothing - and never the same word twice. i49: this used to take foils
       within ONE letter and then within two, which put the answer in the
       middle of the spread and made "pick the mid-length one" right 70% of
       the time. pLenFoils takes exact matches first. */
    const cands=[];
    shuffle(pool.slice()).forEach(o=>{o.toks.forEach(tk=>{cands.push(tk.w.t);});});
    const opts=[right].concat(pLenFoils(right,cands,3));
    const box=el("div","popts two");wrap.appendChild(box);
    const made=[];
    shuffle(opts).forEach(t=>{
      const b=el("button","popt heb",t);b.type="button";
      b.onclick=()=>{
        if(G.lock)return;
        const ok=t===right;
        const h=p.hits[at];
        mark(h?["w_"+h.w.k]:[],ok);
        made.forEach(x=>{if(x.t===right)x.b.classList.add("good");});
        if(!ok)b.classList.add("bad");
        line.replaceChild(el("span",null,right),line.children[at]);
        land(ok,p,false);
      };
      made.push({t:t,b:b});box.appendChild(b);});
    wrap.appendChild(refLine(p));
  }

  /* --- 3. what does the posuk say ---
     The wrong answers used to be other pesukim's teitchen, so a name in the
     posuk picked the right one out for him without reading a word. They are
     now this posuk's own teitch with one piece of it swapped, so all four read
     the same until he gets to the piece that is wrong. */
  function pMeanOpts(p){
    const mine=p.gs.map(g=>g[2]);
    const pool2=[];
    pool.forEach(o=>{if(o!==p)o.gs.forEach(g=>pool2.push(g[2]));});
    const out=[],used={};
    const CW=(x)=>String(x).split(" ").length;
    /* NOT splitLetters: that is a Hebrew letter splitter, and on the English
       side a teitch is Latin text, so the two sides were being measured by
       different rulers and the English one never really matched. Count what a
       boy sees on the line - characters without the nekudos and without the
       spaces. */
    const CL=(x)=>String(x).replace(/[\u0591-\u05C7]/g,"").replace(/\s/g,"").length;
    const idx=shuffle(p.gs.map((g,i)=>i));
    /* i49. Loosening the match is what gave this question away: each foil
       landed a random distance from the right line, so the right line was the
       MEDIAN of the four and "never the longest, never the shortest" was
       worth 39%. There is no fallback now - where a posuk cannot give three
       same-size swaps, roundMean hands the turn to the missing-word question
       instead, which it already did when it could not find foils at all.
       Asking a different question beats asking one that answers itself. */
    for(let t=0;t<idx.length&&out.length<3;t++){
      const i=idx[t],want=CW(mine[i]),wantL=CL(mine[i]);
      const ok=(x)=>!(canonHe(x)===canonHe(mine[i])||used[x]);
      const fit=pool2.filter(x=>ok(x)&&CW(x)===want&&CL(x)===wantL);
      if(!fit.length)continue;
      const sw=fit[(Math.random()*fit.length)|0];
      used[sw]=1;
      const copy=mine.slice();copy[i]=sw;
      const line=pasukClean(copy.join(" "));
      /* and the last word is the LINE, not the group. Matching the swap to
         the group it replaces is a proxy, and pasukClean runs over the join,
         so a proxy that agrees can still produce a line that does not. */
      /* and the same rule for a whole line. The booklet holds some phrases
         both pointed and unpointed, so two lines could read identically on
         screen and differ only in whether the Yiddish carries its patach -
         אַזוי צו זאָגן against אזוי צו זאגן. bareLetters strips the Yiddish
         points as well as the Hebrew ones, which is what makes them compare
         equal here. */
      const lb=bareLetters(line);
      if(line!==p.y&&out.indexOf(line)<0&&lb!==bareLetters(p.y)
         &&!out.some(x=>bareLetters(x)===lb)
         &&CW(line)===CW(p.y)&&CL(line)===CL(p.y))
        out.push(line);
    }
    return out;
  }
  function roundMean(p){
    /* decided BEFORE anything is drawn: the fallback used to run after the
       heading and the whole posuk were already on the board, so "Which word
       is missing?" sat under "Which teitch is the right one?" with the
       missing word in plain sight. His board, 2026-12-21 (שמות טו:יב). */
    /* its choices are the teitch with one piece swapped - Yiddish pieces,
       so on the English side it asks the missing-word question instead */
    if(lang!=="yi")return roundMissing(p);
    const wrong=pMeanOpts(p);
    if(wrong.length<3)return roundMissing(p);
    wrap.appendChild(el("div","pask",tr().pMean));
    const line=el("div","pline");
    p.toks.forEach(tk=>line.appendChild(el("span",null,tk.w.t)));
    wrap.appendChild(line);
    const opts=[p.y].concat(wrong.slice(0,3));
    const box=el("div","popts");wrap.appendChild(box);
    const made=[];
    shuffle(opts).forEach(t=>{
      const b=el("button","popt",t);b.type="button";
      if(lang!=="yi")b.style.direction="ltr";
      b.onclick=()=>{
        if(G.lock)return;
        const ok=(t===p.y);
        mark(skills(p),ok);
        made.forEach(x=>{if(x.t===p.y)x.b.classList.add("good");});
        if(!ok)b.classList.add("bad");
        land(ok,p,false);
      };
      made.push({t:t,b:b});box.appendChild(b);});
    wrap.appendChild(refLine(p));
  }

  /* --- 4. build the word: the same word with the wrong שימוש letter --- */
  /* i49. All three question shapes in this game matched their foils to the
     answer's length APPROXIMATELY - within a letter, within a word - and that
     approximation is exactly what gave the answer away. A foil of the same
     length as the answer says nothing. A spread of ±1 AROUND the answer puts
     the answer in the middle, and "never the longest, never the shortest"
     then beats chance. Measured before this: pick-the-shortest won the form
     question 43%, and a strictly mid-length option was the missing word 70%.

     So: exact length first. When there are not enough, widen a step at a time
     and take from the SHORTER and the LONGER side in turns, so the answer is
     as likely to end up at an end as any foil is. */
  function pLenFoils(right,cands,n,len){
    const L=len||((t)=>splitLetters(String(t)).length);
    /* HIS CALL 2026-12-15: "we shouldn't have two options that have the same
       letters - the student shouldn't have to differentiate based on the
       nekudos." He photographed בַּמָּטֶה / לָמַּטֶה / לְמַטֶּה / וּמַטֶּה and
       וְהוּא / וָהוּא. canonHe KEEPS the marks, so כֵן and כֵּן were two keys
       and both could stand on the same row.
       Measured before this: 0.8-1% of rounds had two options identical once
       the marks came off, and in almost every one the twin was of the RIGHT
       answer - so he had to tell the answer from a copy of itself by a dot.
       bareLetters is the file's existing stripper and is built on canonHe, so
       this is not a second normaliser. */
    const want=L(right),seen={},bseen={};
    seen[canonHe(String(right))]=1;bseen[bareLetters(String(right))]=1;
    const by={};
    shuffle(cands.slice()).forEach(c=>{
      const k=canonHe(String(c));if(seen[k])return;
      (by[L(c)-want]=by[L(c)-want]||[]).push(c);});
    const out=[];
    const take=(d)=>{
      const a=by[d];
      while(a&&a.length){
        const c=a.shift(),k=canonHe(String(c)),bk=bareLetters(String(c));
        if(seen[k]||bseen[bk])continue;
        seen[k]=1;bseen[bk]=1;out.push(c);return true;}
      return false;};
    while(out.length<n&&take(0));
    for(let step=1;step<=8&&out.length<n;step++){
      let moved=true;
      while(moved&&out.length<n){
        moved=false;
        if(out.length<n&&take(-step))moved=true;
        if(out.length<n&&take(step))moved=true;}
    }
    /* a short row is its own giveaway, so never leave one: nearest first */
    if(out.length<n)Object.keys(by).map(Number)
      .sort((a,b)=>Math.abs(a)-Math.abs(b))
      .forEach(d=>{while(out.length<n&&take(d));});
    return out;
  }
  function buildSpots(p){
    const F=pForms(),out=[];
    for(let i=0;i<p.n;i++){
      const tk=p.toks[i];
      /* siblings of this word: the same letters with something else, or
         nothing, in front of them */
      const b=pBase(tk.w.t,tk.roles||[]);
      if(!b)continue;
      const forms=(F[b]||[]).filter(t=>canonHe(t)!==canonHe(tk.w.t));
      if(forms.length>=3)out.push({i:i,forms:forms});
    }
    return out;
  }
  function roundBuild(p){
    const spots=buildSpots(p);
    if(!spots.length)return roundMissing(p);
    const LN=(t)=>splitLetters(String(t)).length;
    /* ONLY a word with three siblings of its OWN length, so every option on
       the row is the same size. The two looser tiers that used to sit here -
       "siblings on both sides", then "any spot at all" - are gone.
       i49, second pass, measured against the REPAIRED chumash.json, because
       the i25 repair at seq 300 moved 1,996 words and pForms feeds these
       siblings. The two fallbacks left 13% of rounds with options of
       differing length, and in those the answer ran short: pick-the-shortest
       26.0 yi / 26.4 en against 25, four standard errors at 4,000 rounds, not
       noise. A word whose siblings are all longer makes it the shortest
       option however the foils are picked, so the only honest answer is not
       to ask about that word. Measured after: the length spread is 0% and
       every strategy sits on chance, and the form question is still asked
       88.6% yi / 87.3% en of the time. The other 12% go to the missing-word
       question - the price the teitch question already pays for the same
       reason. */
    const same=spots.filter(x=>{
      const w=LN(p.toks[x.i].w.t);
      return x.forms.filter(f=>LN(f)===w).length>=3;});
    if(!same.length)return roundMissing(p);
    const sp=same[(Math.random()*same.length)|0],at=sp.i;
    wrap.appendChild(el("div","pask",tr().pBuildQ));
    const line=el("div","pline");
    p.toks.forEach((tk,i)=>{
      if(i===at){const g=el("span","gap");g.innerHTML="&nbsp;";line.appendChild(g);}
      else line.appendChild(el("span",null,tk.w.t));});
    wrap.appendChild(line);
    const gbox=el("div","pgloss");gbox.textContent=pGloss(p);
    if(lang!=="yi")gbox.style.direction="ltr";
    wrap.appendChild(gbox);
    const right=p.toks[at].w.t;
    /* i49, the worst of the three: the foils are other FORMS of the same word,
       and when the posuk carries the bare form every sibling is longer, so the
       answer was the shortest option 43% of the time. */
    const opts=[right].concat(pLenFoils(right,sp.forms,3));
    const box=el("div","popts two");wrap.appendChild(box);
    const made=[];
    shuffle(opts).forEach(t=>{
      const b=el("button","popt heb",t);b.type="button";
      b.onclick=()=>{
        if(G.lock)return;
        const ok=(t===right);
        const h=p.hits[at];
        mark(h?["w_"+h.w.k]:[],ok);
        made.forEach(x=>{if(x.t===right)x.b.classList.add("good");});
        if(!ok)b.classList.add("bad");
        line.replaceChild(el("span",null,right),line.children[at]);
        land(ok,p,false);
      };
      made.push({t:t,b:b});box.appendChild(b);});
    wrap.appendChild(refLine(p));
  }
  function round(){
    if(!G||G.over)return;
    G.lock=false;wrap.innerHTML="";
    const kind=G.turn%4;G.turn++;
    if(kind===0)roundOrder(pick(shortOnes));
    else if(kind===1)roundMissing(pick(pool));
    else if(kind===2)roundBuild(pick(pool));
    else roundMean(pick(pool));
  }
  function finish(){
    if(!G||G.over)return;
    const sc=G.score;G.over=true;
    const best=gSaveBest("pasuk",sc);
    sWin();confetti(90);
    host.innerHTML="";
    host.appendChild(gameHead(tr().gPasuk));
    const c=el("div","card"),box=el("div","gover");
    box.appendChild(el("div","num",String(sc)));
    box.appendChild(el("div","lbl",G.done+" "+tr().pPieces+" · "+tr().gChain+" ×"+G.best));
    if(best)box.appendChild(el("div","newbest",tr().gNewBest));
    else box.appendChild(el("div","lbl",tr().gBest+": "+gBest("pasuk")));
    const again=el("button","btn",tr().gAgain);again.type="button";
    again.onclick=()=>{G=null;sStart();render();};
    box.appendChild(again);c.appendChild(box);host.appendChild(c);
  }
  round();paintGoal();
}

