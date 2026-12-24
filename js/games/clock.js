"use strict";
/* ---------- beat the clock ---------- */
function gameClock(){
  host.appendChild(gameHead(tr().gClock));
  if(!rec)host.appendChild(el("div","note",tr().nolearner));

  /* REBUILT at his ruling, 2026-12-10: this was the drill with a timer bar on
     top - same white card, same four buttons - so a boy had no reason ever to
     choose it over the drill. Now the sand is the thing he plays against and a
     run buys it back. Three things were measured before any of it was drawn.

     1. THE CLOCK MUST BE ABLE TO END. A flat "+2s per right answer" never
        terminates: at 90-100% accuracy, 20,000 of 20,000 simulated runs ran
        for ever. So the time a right answer gives back decays with the score,
        AND the run bonus decays with it, both converging on CFLOOR. CFLOOR is
        below this game's own answer lock, so even a boy who has memorised the
        pool and spam-taps cannot outrun the sand. Re-simulated after: 0
        runaways in 28 speed-by-accuracy cells, 20,000 runs each. CFLOOR was
        0.30 and is 0.15 because a machine answering instantly still ground
        out 200 questions on a twelve-question pool. At any speed a boy can
        actually read at, the two values give identical runs - the decay
        bites long before the floor does.
     2. THE POOL IS TINY ON DAY ONE. A brand-new talmid has 12 distinct ווערטער
        questions and 17 שורש ones, and makeRound picks independently at random
        - median first repeat at question 5. A speed game asks for 25-40
        clears, so he would have cycled the same twelve cards three times over.
        Hence the bag.
     3. THE BAG REFILLS, IT DOES NOT END. On a twelve-question pool a bag that
        emptied would hand him the last question by elimination. It refills,
        holding back only the one he just answered so nothing repeats across
        the seam. */
  const CSTART=24, CCAP=34, CBASE=2.6, CDEC=0.09, CFLOOR=0.15,
        CRUN=1.1, CRUNAT=3, CPEN=3.0;

  const hud=el("div","hud");
  const pScore=el("span","pill");pScore.innerHTML="<b>0</b> "+tr().gRight;
  const pRun=el("span","pill run");
  const pBest=el("span","pill",tr().gBest+": "+gBest("clockrun"));
  hud.appendChild(pScore);hud.appendChild(pRun);hud.appendChild(pBest);
  host.appendChild(hud);

  /* ---- the hourglass ---- */
  /* WEBSITE: a real hourglass picture with the sand drawn under the glass */
  const gw=el("div","glasswrap");
  const sv=el("div","glass hgreal");
  const hgCv=document.createElement("canvas");hgCv.width=300;hgCv.height=450;hgCv.className="hgsand";
  const hgIm=document.createElement("img");hgIm.src=ART+"hg_glass.webp";hgIm.alt="";hgIm.className="hgimg";
  sv.appendChild(hgCv);sv.appendChild(hgIm);
  const hgDraw=hgSand(hgCv,HGP);
  gw.appendChild(sv);
  const pTime=el("div","gtime");gw.appendChild(pTime);
  host.appendChild(gw);

  const card=el("div","card");
  const q=el("div","bigq");
  const opts=el("div","bcopts");
  card.appendChild(q);card.appendChild(opts);host.appendChild(card);
  host.appendChild(whyNote("gClockSub",tr().gClockSub));

  G={score:0,run:0,best:0,tEnd:Date.now()+CSTART*1000,tick:0,r:null,
     locked:false,seen:{},lastKey:null,over:false};

  function left(){return Math.max(0,(G.tEnd-Date.now())/1000);}

  /* The bag. makeRound generates rather than enumerates, so there is no list
     to shuffle - this draws until it finds one he has not had, which is the
     same thing and needs no pool. */
  function keyOf(r){return String(r.q==null?"":r.q)+"|"+String(r.right)+"|"+(r.qlabel||"");}
  function freshRound(){
    for(let i=0;i<40;i++){
      const r=makeRound(4),k=keyOf(r);
      if(!G.seen[k]){G.seen[k]=1;G.lastKey=k;return r;}
    }
    const last=G.lastKey;
    G.seen={};if(last)G.seen[last]=1;
    for(let i=0;i<40;i++){
      const r=makeRound(4),k=keyOf(r);
      if(!G.seen[k]){G.seen[k]=1;G.lastKey=k;return r;}
    }
    const r=makeRound(4);G.lastKey=keyOf(r);return r;   /* a question beats none */
  }

  let btns=[];
  function next(){
    if(!G||G.over)return;
    G.r=freshRound();G.locked=false;
    if(G.r.qnode){q.innerHTML="";q.appendChild(G.r.qnode());}else q.textContent=G.r.q;
    opts.innerHTML="";btns=[];
    G.r.opts.forEach((o,i)=>{const b=el("button","bcopt",o);b.type="button";
      b.onclick=()=>answer(i);opts.appendChild(b);btns.push(b);});
    if(btns.length%2)btns[btns.length-1].style.gridColumn="1 / -1";
  }
  function paintRun(){
    if(G.run>=CRUNAT){pRun.style.display="";pRun.textContent=G.run+" "+tr().streak;}
    else pRun.style.display="none";
  }
  function pour(sec){
    /* the sand jumps back up - this is the whole feeling he asked for */
    G.tEnd=Math.min(Date.now()+CCAP*1000, G.tEnd+sec*1000);
    sv.classList.remove("pour");void sv.offsetWidth;sv.classList.add("pour");
    const t=el("div","gplus","+"+sec.toFixed(1)+"s");
    gw.appendChild(t);setTimeout(()=>{try{gw.removeChild(t);}catch(e){}},760);
  }
  function answer(i){
    if(!G||G.over||G.locked)return;
    G.locked=true;
    const ok=btns[i].textContent===G.r.right;
    btns[i].className="bcopt "+(ok?"ok":"no");
    if(!ok)btns.forEach(b=>{if(b.textContent===G.r.right)b.className="bcopt ok";});
    btns.forEach(b=>b.disabled=true);
    mark(G.r.sk||[],ok);
    if(ok){
      G.score++;G.run++;if(G.run>G.best)G.best=G.run;
      pScore.innerHTML="<b>"+G.score+"</b> "+tr().gRight;
      const add=Math.max(CFLOOR,(CBASE+(G.run>=CRUNAT?CRUN:0))-CDEC*G.score);
      pour(add);
    }else{
      G.run=0;
      G.tEnd-=CPEN*1000;
      sv.classList.remove("spill");void sv.offsetWidth;sv.classList.add("spill");
    }
    paintRun();paintTime();
    if(left()<=0){endRun();return;}
    setTimeout(()=>{if(G&&!G.over&&left()>0)next();},ok?330:900);
  }
  function paintTime(){
    /* scaled to CSTART, not CCAP: scaled to the cap the glass began a run
       71% empty, which reads as a boy starting out already behind. Clamped
       at 1 so the extra seconds a run buys simply hold it full. */
    const L=left(), frac=Math.max(0,Math.min(1,L/CSTART));
    pTime.textContent=(L>=10?Math.ceil(L):L.toFixed(1))+"s";
    pTime.className="gtime"+(L<=8?" low":"");
    G.hgFrac=frac;G.hgLow=L<=8;
    sv.classList.toggle("low",L<=8);
  }
  function endRun(){
    if(!G||G.over)return;
    G.over=true;
    gameOver("clockrun",G.score);
  }
  const myG=G;                /* this timer belongs to THIS game only */
  (function hgLoop(){
    if(G!==myG||!hgCv.isConnected)return;
    hgDraw(G.over?0:(G.hgFrac==null?1:G.hgFrac),!G.over&&left()>0,!!G.hgLow);
    requestAnimationFrame(hgLoop);
  })();
  G.tick=setInterval(()=>{
    if(G!==myG||G.over)return;
    const L=left();paintTime();
    if(L<=5&&L>0&&Math.abs(L-Math.round(L))<0.06)sTick();
    if(L<=0)endRun();
  },100);
  paintRun();paintTime();next();
}
/* shared chrome */
function gameHead(title){
  const b=el("div","chiprow");
  /* i27 moved בוי דעם פּסוק into דער פסוק, and this button is where that shows:
     it used to say "back to the games" on a screen whose back button no longer
     goes there. It names the room it actually returns to. */
  const back=el("button","btn ghost",gSel==="pasuk"?tr().gBackP:tr().gBack);
  back.type="button";
  back.onclick=()=>{gStop();
    /* from inside a staged game, step back to the stage list rather than all
       the way out - he is usually going to try another stage */
    if(gSel==="catch"&&gStage!==null&&cstHasLadder()){gStage=null;render();return;}
    gSel=null;gStage=null;render();};
  b.appendChild(back);
  const h=el("span",null,title);
  h.style.cssText="font-family:var(--f-disp);font-size:1.15rem";
  b.appendChild(h);
  const s=streakChip();if(s)b.appendChild(s);
  return b;
}
function gameOver(key,score,note){
  const g=G;gStop();G={over:true};
  const best=gSaveBest(key,score);
  if(best){sWin();confetti(90);} else sBad();
  host.innerHTML="";
  /* it used to be a two-way guess between כאַפּן and זייגער, so every other
     game ended under the wrong name */
  host.appendChild(gameHead(gameName(key)||tr().gCatch));
  const c=el("div","card");
  const box=el("div","gover");
  {const mi=document.createElement("img");mi.className="govsheep";mi.src=ART+"cover_sheep.webp";mi.alt="";box.appendChild(mi);}
  box.appendChild(el("div","num",String(score)));
  box.appendChild(el("div","lbl",key==="climb"?tr().gRungs:tr().gRight));
  /* when a game ENDS ON HIM rather than finishing, say so - a score card
     that reads the same whether he cleared the board or ran out of lives
     tells him nothing about what just happened */
  if(note)box.appendChild(el("div","goverwhy",note));
  if(best)box.appendChild(el("div","newbest",tr().gNewBest));
  else box.appendChild(el("div","lbl",tr().gBest+": "+gBest(key)));
  const again=el("button","btn",tr().gAgain);again.type="button";
  again.onclick=()=>{G=null;sStart();render();};
  box.appendChild(again);
  c.appendChild(box);host.appendChild(c);
}

