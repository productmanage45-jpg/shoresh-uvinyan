"use strict";
/* ---------- pairs, shared by פאַרבינד and זכרון ---------- */
function pairMaker(){
  if(gTopic==="trop"&&typeof trPairMaker==="function")return trPairMaker();
  if(gTopic==="affix"){
    const pool=AFFIX.filter(a=>!a.nd&&a.ex&&a.ex.length&&afxIn(a));
    return ()=>{if(!pool.length)return null;const a=pool[(Math.random()*pool.length)|0];
      return {a:a.ex[(Math.random()*a.ex.length)|0],b:lang==="yi"?a.yi:a.en,sk:[a.id]};};
  }
  if(gTopic==="binyan"){
    /* Same shape as the binyan question: the binyan is picked first and a
       word taken from it, so a board is not five words out of the same
       four-fifths-קל bank. The pairs are deduped on both sides anyway, so
       this is about which binyanim a boy meets, not about guessability.
       BPOOL is folded in because the rare binyanim live only there. */
    const byB={};
    Object.keys(W).forEach(k=>{const w=W[k];
      if(w&&w.b&&w.t&&binUsable(w.t))(byB[w.b]=byB[w.b]||[]).push(w);});
    BPOOL.forEach(x=>{if(x&&x.b&&x.t&&binUsable(x.t))(byB[x.b]=byB[x.b]||[]).push(x);});
    const all=Object.keys(byB);
    return ()=>{
      /* i104 again, same floor, same game shelf. A board of pairs needs at
         least two binyanim to be a board at all - the pairs are deduped on
         the binyan side, so one kind makes exactly one pair - and with fewer
         than that the game says so rather than quietly dealing him binyanim
         he has never met. gameMatch holds the sThin guard. */
      syncBinPick();
      const want=all.filter(b=>binPick.indexOf(b)>=0);
      const kinds=want.length?want:all;
      if(kinds.length<2)return null;
      const bn=kinds[(Math.random()*kinds.length)|0],ws=byB[bn];
      const w=ws[(Math.random()*ws.length)|0];
      return {a:w.t,b:binName(bn),w:w,sk:["b_"+bn]};};
  }
  if(gTopic==="shoresh")
    return ()=>{const live={};shSel.forEach(i=>SHSETS[i].roots.forEach(r=>live[r]=1));
      const pool=SHKEYS.filter(k=>live[W[k].sh]),keys=pool.length?pool:SHKEYS;
      const k=keys[(Math.random()*keys.length)|0],w=W[k];
      return {a:w.t,b:shTxt(w.sh),w:w,sk:skillsForShoresh(w).concat(SHLEVEL[w.sh]?["r_"+w.sh]:[])};};
  if(gTopic==="verb")
    return ()=>{
      for(let t=0;t<50;t++){
        const v=VERBS[(Math.random()*VERBS.length)|0];
        const g=GROUPS[vgSel.length?vgSel[(Math.random()*vgSel.length)|0]:0];
        const te=TENSES[(Math.random()*TENSES.length)|0],pi=(Math.random()*3)|0;
        const form=v.f[g.id][te.id][pi],ms=matchesFor(v,form);
        const ts={},ps={};ms.forEach(m=>{ts[m[1]]=1;ps[m[2]]=1;});
        if(Object.keys(ts).length!==1||Object.keys(ps).length!==1)continue;
        return {a:form,b:TENSES[+Object.keys(ts)[0]].he+" · "+GROUPS[0].p[+Object.keys(ps)[0]],
                sk:["zman","guf"]};
      }
      return null;};
  const pool=gPool();
  return ()=>{const w=gPickWord(pool);return {a:w.t,b:teitch(w),w:w,sk:["w_"+w.k]};};
}
function makePairs(n){
  const mk=pairMaker(),out=[],seenA={},seenB={};
  for(let g=0;g<n*60&&out.length<n;g++){
    const p=mk(); if(!p)continue;
    if(seenA[p.a]||seenB[p.b])continue;      /* both sides must be unambiguous */
    seenA[p.a]=1;seenB[p.b]=1;out.push(p);
  }
  return out;
}

/* ---------- פאַרבינד ---------- */
let mClock=lsGet("mclock")===true;
function gameMatch(){
  host.appendChild(gameHead(tr().gMatch));
  if(!rec)host.appendChild(el("div","note",tr().nolearner));
  const ROWS=5, GOAL=20, SECS=90;
  /* i104: on בנינים with only one binyan open there is one honest pair in
     the whole bank, and a one-row board is not a game. Told, not dealt -
     the same thing וואו געהערט עס has always done when its chart is thin. */
  if(makePairs(3).length<3){host.appendChild(el("div","note",tr().sThin));return;}

  const hud=el("div","hud");
  const pScore=el("span","pill");pScore.innerHTML="<b>0</b> "+tr().gScore;
  const pGoal=el("span","pill");
  const pBest=el("span","pill",tr().gBest+": "+gBest("match"));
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

  const board=el("div","mboard");
  const wires=document.createElementNS("http://www.w3.org/2000/svg","svg");
  wires.setAttribute("class","mwire");wires.setAttribute("aria-hidden","true");
  board.appendChild(wires);
  const colA=el("div","mcol"),colB=el("div","mcol");
  board.appendChild(colA);board.appendChild(colB);host.appendChild(board);
  /* The game is called פאַרבינד and nothing was ever connected - a pair just
     faded out. Every pair he ties now draws a thread that stays, so a finished
     board is five threads he can see, with both words still readable at the
     ends. Measured from real boxes, never from "column A is on the left":
     colA is on the right in Yiddish and on the left in English. */
  function drawWire(ea,eb){
    const bb=board.getBoundingClientRect();
    if(!bb.width)return;
    wires.setAttribute("viewBox","0 0 "+bb.width+" "+bb.height);
    const ra=ea.getBoundingClientRect(),rb=eb.getBoundingClientRect();
    const aFirst=(ra.left+ra.right)<(rb.left+rb.right);
    const x1=(aFirst?ra.right:ra.left)-bb.left, y1=ra.top+ra.height/2-bb.top;
    const x2=(aFirst?rb.left:rb.right)-bb.left, y2=rb.top+rb.height/2-bb.top;
    const mx=(x1+x2)/2;
    const d="M"+x1+" "+y1+"C"+mx+" "+y1+","+mx+" "+y2+","+x2+" "+y2;
    const mkp=(cls,w)=>{const p=document.createElementNS("http://www.w3.org/2000/svg","path");
      p.setAttribute("d",d);p.setAttribute("class",cls);p.setAttribute("stroke-width",w);return p;};
    const halo=mkp("wh",9), line=mkp("wl",3.5);
    [halo,line].forEach(p=>{
      let L=0; try{L=p.getTotalLength?p.getTotalLength():0;}catch(e){}
      if(L){p.style.strokeDasharray=L;p.style.strokeDashoffset=L;
            p.style.animation="wdraw .42s var(--pop) forwards";}
      wires.appendChild(p);});
    const dot=(x,y)=>{const c=document.createElementNS("http://www.w3.org/2000/svg","circle");
      c.setAttribute("cx",x);c.setAttribute("cy",y);c.setAttribute("r",4.5);
      c.setAttribute("class","wd");wires.appendChild(c);};
    dot(x1,y1);dot(x2,y2);
  }
  host.appendChild(whyNote("gMatchSub",tr().gMatchSub));

  const mk=pairMaker();
  G={score:0,done:0,run:0,best:0,pickA:null,pickB:null,lock:false,
     left:SECS,tick:0,slots:[],open:0};

  function paintGoal(){pGoal.textContent=G.done+" / "+GOAL+" "+tr().gGoal;}
  function paintChain(){
    if(G.run<2){chain.hidden=true;return;}
    chain.hidden=false;chain.innerHTML="";
    chain.appendChild(svg(P_FLAME));
    chain.appendChild(document.createTextNode("×"+Math.min(G.run,5)+" "+tr().gChain));
  }
  function tile(slot,side){
    const b=el("button","mtile arrive",side==="a"?slot.p.a:slot.p.b);b.type="button";
    b.onclick=()=>tap(b,slot,side);
    /* drop the entry class once it has played, so nothing on the board
       carries a mark that says "I am new" */
    setTimeout(()=>b.classList.remove("arrive"),400);
    return b;
  }
  /* Deal a whole fresh board at once, the way Duolingo does.
     Never slip a single replacement pair in: two tiles arriving together
     tell the boy exactly which two match. */
  function deal(){
    colA.innerHTML="";colB.innerHTML="";wires.innerHTML="";
    G.slots=[];G.pickA=null;G.pickB=null;
    const seenA={},seenB={},pairs=[];
    for(let g=0;g<ROWS*80&&pairs.length<ROWS;g++){
      const p=mk(); if(!p)continue;
      if(seenA[p.a]||seenB[p.b])continue;
      seenA[p.a]=1;seenB[p.b]=1;pairs.push(p);
    }
    if(pairs.length<3)return false;
    pairs.forEach((p,i)=>G.slots.push({p:p,i:i}));
    /* each column shuffled on its own, so no row lines up with its answer */
    shuffle(G.slots.slice()).forEach(sl=>{const e=tile(sl,"a");sl.ea=e;colA.appendChild(e);});
    shuffle(G.slots.slice()).forEach(sl=>{const e=tile(sl,"b");sl.eb=e;colB.appendChild(e);});
    G.open=pairs.length;
    return true;
  }
  function tap(b,slot,side){
    if(G.lock||b.classList.contains("gone"))return;
    const cur=side==="a"?G.pickA:G.pickB;
    if(cur&&cur.el===b){b.classList.remove("on");if(side==="a")G.pickA=null;else G.pickB=null;return;}
    if(cur)cur.el.classList.remove("on");
    b.classList.add("on");
    if(side==="a")G.pickA={el:b,slot:slot};else G.pickB={el:b,slot:slot};
    if(G.pickA&&G.pickB)judge();
  }
  function judge(){
    const A=G.pickA,B=G.pickB,ok=A.slot===B.slot;
    G.lock=true;
    mark(A.slot.p.sk,ok);
    if(ok){
      A.el.className="mtile pop";B.el.className="mtile pop";
      const ea=A.el,eb=B.el;
      /* The colour code is how he learns to read, and it had never once
         appeared inside a game. It blooms only AFTER the pair is locked and
         scored, on the pair he just got right - the unmatched tiles stay
         plain - so it tells him nothing he had to work out. */
      const pw=A.slot.p.w;
      if(pw&&pw.r&&pw.t){
        try{ const he=(ea.textContent===A.slot.p.a)?ea:(eb.textContent===A.slot.p.a?eb:null);
             if(he){he.textContent="";he.appendChild(wordSpans(pw,roleArr(pw)));} }catch(e){}
      }
      setTimeout(()=>{if(!G||G.over)return;
        ea.className="mtile tied";eb.className="mtile tied";
        drawWire(ea,eb);},330);
      G.run++;if(G.run>G.best)G.best=G.run;
      G.score+=1;          /* a run is worth up to five a pair */
      G.done++;G.open--;
      pScore.innerHTML="<b>"+G.score+"</b> "+tr().gScore;
      paintGoal();paintChain();
      beep(620+Math.min(G.run,6)*70,.12,"triangle",.13);
      if(G.run>=3)confetti(18);
      G.pickA=null;G.pickB=null;
      setTimeout(()=>{
        if(!G||G.over)return;
        G.lock=false;
        if(G.done>=GOAL){finish();return;}
        if(G.open<=0){confetti(34);if(!deal())finish();}
      },380);
    }else{
      G.run=0;paintChain();sBad();
      A.el.classList.add("no");B.el.classList.add("no");
      setTimeout(()=>{
        if(!G||G.over)return;
        A.el.classList.remove("no","on");B.el.classList.remove("no","on");
        G.pickA=null;G.pickB=null;G.lock=false;
      },480);
    }
  }
  function finish(){
    if(!G||G.over)return;
    const sc=G.score;G.over=true;
    if(G.tick)clearInterval(G.tick);
    const best=gSaveBest("match",sc);
    sWin();confetti(90);
    host.innerHTML="";
    host.appendChild(gameHead(tr().gMatch));
    const c=el("div","card"),box=el("div","gover");
    box.appendChild(el("div","num",String(sc)));
    box.appendChild(el("div","lbl",G.done+" "+tr().gPairs+" · "+tr().gChain+" ×"+G.best));
    if(best)box.appendChild(el("div","newbest",tr().gNewBest));
    else box.appendChild(el("div","lbl",tr().gBest+": "+gBest("match")));
    const again=el("button","btn",tr().gAgain);again.type="button";
    again.onclick=()=>{G=null;sStart();render();};
    box.appendChild(again);c.appendChild(box);host.appendChild(c);
  }

  if(!deal()){host.appendChild(el("div","note",tr().sThin));return;}
  paintGoal();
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

