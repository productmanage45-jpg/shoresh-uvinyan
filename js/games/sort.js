"use strict";
/* ---------- וואו געהערט עס? — the word goes where it belongs ----------
   The two topics that had no game of their own. The board is not a generic
   shell with the question swapped: the board IS the content. For גוף און זמן
   it is the chart itself, and for בנינים it is the seven binyonim.

   The chart's own shape had to be measured before it could be drawn, and the
   measurement changed the design. Of the 90 forms one chart holds, 60 pin a
   single cell and 30 pin none - and the 30 are every הֹוֶה form, because
   hove:["כּוֹתֵב","כּוֹתֵב","כּוֹתֵב"] is the same word for all three גופים.
   A plain 3x3 board would therefore have had six reachable cells out of nine
   and a boy would have learned "never the middle row".
   So הֹוֶה is ONE WIDE ROW across all three persons. That is not a workaround
   for a data problem, it is the grammar drawn honestly, and the board teaches
   the real fact: הֹוֶה does not change for who. Seven targets either way.

   No foils exist to leak, because the board is the answer set. The target is
   picked uniformly from the ones still empty, then a form uniformly from the
   ones that belong to it - target first, exactly as i18 and i23 do. */
function sortTargets(){
  if(gTopic==="trop"&&typeof trSortTargets==="function")return trSortTargets();
  if(gTopic==="binyan"){
    syncBinPick();
    /* i104, third site. The >=2 floor meant a boy with one binyan open was
       handed a chart of all SEVEN and asked to sort words into הִתְפַּעֵל. The
       boxes here ARE the answer set, so narrowing them is the whole fix; the
       caller already tells him when fewer than three boxes have words, which
       is what a one- or two-binyan chart is. */
    const use=(binPick&&binPick.length)?BIDS.filter(b=>binPick.indexOf(b)>=0):BIDS.slice();
    return use.map(b=>({k:"b|"+b,lab:binName(b),row:"b"}));
  }
  const out=[];
  for(let pi=0;pi<3;pi++)out.push({k:"c|0|"+pi,row:0,pi:pi,lab:PERSONS[pi]});
  out.push({k:"c|1",row:1,wide:true,lab:TENSES[1].he});
  for(let pi=0;pi<3;pi++)out.push({k:"c|2|"+pi,row:2,pi:pi,lab:PERSONS[pi]});
  return out;
}
/* every word that honestly belongs to each target */
function sortSupply(targets){
  if(gTopic==="trop"&&typeof trSortSupply==="function")return trSortSupply(targets);
  const sup={};targets.forEach(t=>sup[t.k]=[]);
  if(gTopic==="binyan"){
    const seen={};
    const add=(txt,bin)=>{const k="b|"+bin;
      if(!sup[k]||!txt||!binUsable(txt))return; if(seen[txt+k])return; seen[txt+k]=1; sup[k].push(txt);};
    try{(BPOOL||[]).forEach(w=>add(w.t||w.inf,w.b));}catch(e){}
    try{allWords().forEach(w=>{if(w.d&&w.d.b)add(w.t,w.d.b);});}catch(e){}
    try{VERBS.forEach(v=>add(v.inf,v.b));}catch(e){}
    return sup;
  }
  const gl=(vgSel.length?vgSel.slice():[0]);
  VERBS.forEach(v=>gl.forEach(gi=>TENSES.forEach((T0,ti)=>{
    for(let pi=0;pi<3;pi++){
      const form=v.f[GROUPS[gi].id][T0.id][pi];
      const ms=matchesFor(v,form).filter(m=>gl.indexOf(m[0])>=0);
      const ts={},ps={};ms.forEach(m=>{ts[m[1]]=1;ps[m[2]]=1;});
      const tk=Object.keys(ts),pk=Object.keys(ps);
      if(tk.length!==1)continue;
      const t0=+tk[0];
      if(t0===1){ if(sup["c|1"].indexOf(form)<0)sup["c|1"].push(form); continue; }
      if(pk.length!==1)continue;
      const k="c|"+t0+"|"+pk[0];
      if(sup[k]&&sup[k].indexOf(form)<0)sup[k].push(form);
    }
  })));
  return sup;
}
function gameSort(){
  host.appendChild(gameHead(tr().gSort));
  if(!rec)host.appendChild(el("div","note",tr().nolearner));
  const targets=sortTargets();
  const sup=sortSupply(targets);
  const live=targets.filter(t=>(sup[t.k]||[]).length);
  /* This used to render a bare "—" and stop, which is what he photographed
     twice: a header, a dash, nothing. It fires when fewer than three boxes
     have any words at all. On the current build it never does - measured 7 of
     7 live at every chart count, every verb count and on binyan - but if it
     ever fires again a boy should be told why instead of shown a dash. */
  if(live.length<3){host.appendChild(el("div","note",tr().sThin));return;}

  const hud=el("div","hud");
  const pScore=el("span","pill");pScore.innerHTML="<b>0</b> "+tr().gScore;
  const pGoal=el("span","pill");
  const pBest=el("span","pill",tr().gBest+": "+gBest("sort"));
  const chain=el("span","chain");chain.hidden=true;
  hud.appendChild(pScore);hud.appendChild(pGoal);hud.appendChild(chain);hud.appendChild(pBest);
  host.appendChild(hud);

  /* THREE BLOTS. A wrong box costs one; at three the sheet is spoiled and
     the round is over. This is the whole of his complaint - "what do I lose
     from clicking the wrong things?" - and it is why the chart can no longer
     be filled by tapping every box in turn. */
  const BLOTS=3;
  const blotRow=el("div","sblots");host.appendChild(blotRow);
  host.appendChild(el("div","sblothint",tr().sBlotHint));

  /* AND SOMETHING TO COLLECT ON THE WAY, which he asked to be chumash-
     connected: a שורש, one letter every three right answers. Filling it
     wipes a blot if he has one, and if he is clean it is worth three points.
     The letters are shoresh green, the colour they are everywhere else. */
  const rootPool=(function(){
    const live2={};
    try{shSel.forEach(i=>{const st=SHSETS[i];if(st)st.roots.forEach(r=>live2[r]=1);});}catch(e){}
    /* THREE letters exactly. A four-letter root needs eight right answers
       and the chart has seven boxes, so it could never be finished - a
       reward he cannot reach is not a reward. Measured before this: the
       shoresh never completed once in a full round. */
    let ks=Object.keys(live2).filter(r=>shLetters(r).length===3);
    if(ks.length<2){ks=Object.keys(SHLEVEL||{}).filter(r=>shLetters(r).length===3);}
    return ks;
  })();
  const rootLab=el("div","srootlab",tr().sRootLbl);
  const rootRow=el("div","sroot");host.appendChild(rootRow);
  const rootSay=el("div","srootdone");host.appendChild(rootSay);

  const ask=el("div","sask");host.appendChild(ask);
  const card=el("div","sword");host.appendChild(card);
  host.appendChild(el("div","shint",tr().sDrag));
  const boardEl=el("div","sboard");host.appendChild(boardEl);
  host.appendChild(whyNote("gSortSub",tr().gSortSub));

  G={score:0,run:0,best:0,lock:false,filled:{},left:live.length,word:null,want:null,
     blots:0,root:null,got:0,streak:0};

  function newRoot(){
    G.root=rootPool.length?rootPool[(Math.random()*rootPool.length)|0]:null;
    G.got=0;G.streak=0;paintRoot();
  }
  function paintBlots(){
    blotRow.innerHTML="";
    for(let i=0;i<BLOTS;i++){
      const d=el("div","sblot"+(i<G.blots?" spent":""));
      d.appendChild(svg(P_BLOT));blotRow.appendChild(d);
    }
  }
  function paintRoot(){
    rootRow.innerHTML="";
    if(!G.root)return;
    rootRow.appendChild(rootLab);
    shLetters(G.root).forEach((c,i)=>{
      rootRow.appendChild(el("div","srl"+(i<G.got?" got":""),i<G.got?c:""));
    });
  }
  /* TWO right answers in a row hand over the next letter, so a three-letter
     shoresh costs six. The chart has seven boxes and he has three blots, so
     a boy who plays well finishes it and a boy who does not, does not.
     At one letter per three it needed nine right answers on a seven-box
     chart and was never once collected in a whole round - measured.
     A wrong answer costs a blot and starts the two again; it does NOT take a
     letter back, because what he has earned never goes down. */
  function creditRoot(){
    if(!G.root)return;
    G.streak++;
    if(G.streak<2)return;
    G.streak=0;G.got++;
    paintRoot();
    if(G.got>=shLetters(G.root).length){
      if(G.blots>0){G.blots--;paintBlots();rootSay.textContent=tr().sRootWin;}
      else{pScore.innerHTML="<b>"+G.score+"</b> "+tr().gScore;
           rootSay.textContent=tr().sRootPts;}
      confetti(22);
      const say=rootSay;
      setTimeout(()=>{if(!G||G.over)return;say.textContent="";newRoot();},1400);
    }
  }

  /* His idea: drag the word into the box instead of tapping the box. Dropping
     on a box calls exactly the same answer() a tap does, so TAP STILL WORKS -
     this is added alongside, not instead. That matters on a phone, where a
     drag competes with scrolling; touch-action:none on the word alone keeps
     the rest of the page scrollable. */
  let drag=null;
  function cellAt(x,y){
    const e=document.elementFromPoint(x,y);
    return e?(e.closest?e.closest(".scell"):null):null;
  }
  function dragTo(ev){
    if(!drag)return;
    drag.ghost.style.left=(ev.clientX-drag.dx)+"px";
    drag.ghost.style.top=(ev.clientY-drag.dy)+"px";
    const c=cellAt(ev.clientX,ev.clientY);
    if(c!==drag.over){
      if(drag.over)drag.over.classList.remove("over");
      drag.over=(c&&!c.classList.contains("lit"))?c:null;
      if(drag.over)drag.over.classList.add("over");
    }
  }
  function dragEnd(ev){
    if(!drag||(ev&&ev.pointerId!==undefined&&ev.pointerId!==drag.id))return;
    const c=drag.over;
    if(c)c.classList.remove("over");
    try{if(drag.ghost.parentNode)drag.ghost.parentNode.removeChild(drag.ghost);}catch(e){}
    card.classList.remove("dragging");
    drag=null;
    if(c&&c.__tgt)answer(c.__tgt,c);
  }
  card.addEventListener("pointerdown",ev=>{
    if(!G||G.over||G.lock||!G.word)return;
    ev.preventDefault();
    const r=card.getBoundingClientRect();
    const ghost=el("div","sword sghost",G.word);
    ghost.style.width=r.width+"px";
    document.body.appendChild(ghost);
    drag={id:ev.pointerId,ghost:ghost,dx:ev.clientX-r.left,dy:ev.clientY-r.top,over:null};
    card.classList.add("dragging");
    try{card.setPointerCapture(ev.pointerId);}catch(e){}
    dragTo(ev);
  });
  card.addEventListener("pointermove",ev=>{if(drag&&ev.pointerId===drag.id)dragTo(ev);});
  card.addEventListener("pointerup",dragEnd);
  card.addEventListener("pointercancel",dragEnd);

  function paintGoal(){
    const done=Object.keys(G.filled).length;
    pGoal.textContent=done+" / "+live.length+" "+tr().sCells;
  }
  function paintChain(){
    if(G.run<2){chain.hidden=true;return;}
    chain.hidden=false;chain.innerHTML="";
    chain.appendChild(svg(P_FLAME));
    chain.appendChild(document.createTextNode("×"+Math.min(G.run,5)+" "+tr().gChain));
  }
  function cellBtn(t){
    const b=el("button","scell"+(G.filled[t.k]?" lit":"")+(t.wide?" wide":""));
    b.type="button";
    const lab=el("div","scl",t.lab||"");
    b.appendChild(lab);
    if(G.filled[t.k]){
      const w=el("div","scw",G.filled[t.k]);b.appendChild(w);
    }
    b.__tgt=t;                 /* so a dropped word can find its box */
    b.onclick=()=>answer(t,b);
    return b;
  }
  function paintBoard(){
    boardEl.innerHTML="";
    if(gTopic==="binyan"||gTopic==="trop"){
      const g=el("div","sgrid bin");
      targets.forEach(t=>{if((sup[t.k]||[]).length)g.appendChild(cellBtn(t));});
      boardEl.appendChild(g);
      return;
    }
    [0,1,2].forEach(row=>{
      const rw=el("div","srow");
      const tag=el("div","stag",TENSES[row].he);rw.appendChild(tag);
      const cells=el("div","scells"+(row===1?" one":""));
      targets.filter(t=>t.row===row).forEach(t=>{
        if((sup[t.k]||[]).length)cells.appendChild(cellBtn(t));});
      rw.appendChild(cells);
      boardEl.appendChild(rw);
    });
  }
  function nextWord(){
    const open=live.filter(t=>!G.filled[t.k]);
    if(!open.length)return finish();
    const t=open[(Math.random()*open.length)|0];
    const pool=sup[t.k];
    G.want=t;
    G.word=pool[(Math.random()*pool.length)|0];
    G.lock=false;
    ask.textContent=tr().sAsk;
    card.className="sword";
    card.textContent=G.word;
  }
  function answer(t,b){
    if(!G||G.lock||G.filled[t.k])return;
    G.lock=true;
    const ok=(t.k===G.want.k);
    if(gTopic==="binyan")mark(["b_"+t.k.slice(2)],ok);
    if(gTopic==="trop")mark(["t_"+t.k.slice(2)],ok);
    if(ok){
      G.filled[t.k]=G.word;
      G.run++;if(G.run>G.best)G.best=G.run;
      G.score+=1;
      pScore.innerHTML="<b>"+G.score+"</b> "+tr().gScore;
      b.classList.add("lit","justlit");
      card.className="sword gone";
      beep(640+Math.min(G.run,6)*70,.13,"triangle",.13);
      if(G.run>=3)confetti(16);
      paintGoal();paintChain();creditRoot();
      setTimeout(()=>{if(!G||G.over)return;paintBoard();
        if(Object.keys(G.filled).length>=live.length)return finish();
        nextWord();},620);
    }else{
      b.classList.add("wrong");
      card.className="sword shake";
      G.run=0;G.streak=0;paintChain();sBad();
      G.blots++;paintBlots();
      if(G.blots>=BLOTS){
        setTimeout(()=>{if(!G||G.over)return;lose();},700);
        return;
      }
      setTimeout(()=>{if(!G||G.over)return;
        try{b.classList.remove("wrong");}catch(e){}
        card.className="sword";G.lock=false;},620);
    }
  }
  function finish(){
    confetti(90);
    gameOver("sort",G.score);
  }
  function lose(){
    /* the score he earned still counts - points are a lifetime total and
       never go down. What ends is the round. */
    gameOver("sort",G.score,tr().sLost);
  }
  paintGoal();paintBlots();newRoot();paintBoard();nextWord();
}

