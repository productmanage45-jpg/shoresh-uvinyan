"use strict";
/* ---------- קלעטער אַרויף ----------
   Everything else in the games shelf is "answer and get a point". This one
   can take ground away from him: a right answer climbs one rung, a wrong one
   drops him two, and the sefer only comes home when it reaches the top shelf.
   A boy who is three rungs from the top and gets one wrong feels it, which is
   the whole idea - the questions are the same questions, the stake is new. */
const CL_RUNGS=12;
/* Restored at seq 272. It was called 26 times and defined nowhere, so משפּחות
   threw "mkSvg is not defined" the moment a boy opened it and the screen went
   blank - he found it by playing, not by any check we run. Of its two callers
   only clLadder is dead code (the removed climb game); paintTree is live.
   Almost certainly a dead-code sweep saw the dead caller and took the helper
   with it. The board's own warning, written before this happened: "check
   before deleting; .fseed and .froot may still have callers."
   viewBox stays camelCase - that is its real SVG attribute name. */
function mkSvg(tag,attrs){
  const e=document.createElementNS("http://www.w3.org/2000/svg",tag);
  if(attrs)for(const k in attrs){
    if(!Object.prototype.hasOwnProperty.call(attrs,k))continue;
    const v=attrs[k];
    if(v===null||v===undefined)continue;
    e.setAttribute(k,v);
  }
  return e;
}
function clLadder(at,fell){
  const W=120,H=330,sv=mkSvg("svg",{viewBox:"0 0 "+W+" "+H,role:"img"});
  sv.setAttribute("aria-label",lang==="yi"?"אַ לייטער מיט "+CL_RUNGS+" שפּראָסן":"A ladder of "+CL_RUNGS+" rungs");
  const top=22,bot=H-22,step=(bot-top)/CL_RUNGS;
  /* the shelf he is climbing to */
  sv.appendChild(mkSvg("rect",{x:14,y:6,width:W-28,height:7,rx:2.5,fill:"#9A6B3C"}));
  sv.appendChild(mkSvg("rect",{x:14,y:6,width:W-28,height:2,fill:"#C89A62"}));
  /* the two rails */
  [34,W-34].forEach(x=>sv.appendChild(mkSvg("rect",
    {x:x-4,y:top-6,width:8,height:bot-top+12,rx:3,fill:"#B98A54"})));
  for(let i=0;i<=CL_RUNGS;i++){
    const y=bot-step*i;
    sv.appendChild(mkSvg("rect",{x:30,y:y-2.5,width:W-60,height:5,rx:2,
      fill:i<=at?"var(--accent)":"#D9C3A4",opacity:i<=at?".95":"1"}));
  }
  /* the sefer that is being carried up */
  const y=bot-step*at;
  const g=mkSvg("g",{transform:"translate("+(W/2)+","+(y-13)+")"});
  g.appendChild(mkSvg("rect",{x:-13,y:-11,width:26,height:22,rx:2.4,
    fill:fell?"var(--bad)":"var(--accent)"}));
  g.appendChild(mkSvg("rect",{x:-13,y:-7,width:26,height:2.4,fill:"#fff",opacity:".85"}));
  g.appendChild(mkSvg("rect",{x:-13,y:6,width:26,height:2.4,fill:"#fff",opacity:".85"}));
  g.appendChild(mkSvg("rect",{x:-7,y:-3,width:14,height:6,rx:1,fill:"#fff",opacity:".9"}));
  sv.appendChild(g);
  return sv;
}
function gameClimb(){
  host.appendChild(gameHead(tr().gClimb));
  if(!rec)host.appendChild(el("div","note",tr().nolearner));
  const hud=el("div","hud");
  const pAt=el("span","pill");
  const pBest=el("span","pill",tr().gBest+": "+gBest("climb"));
  const pQ=el("span","pill");
  hud.appendChild(pAt);hud.appendChild(pQ);hud.appendChild(pBest);
  host.appendChild(hud);
  const wrap=el("div","clwrap");
  const col=el("div","clcol");
  const body=el("div","clbody");
  wrap.appendChild(body);wrap.appendChild(col);
  host.appendChild(wrap);
  const card=el("div","card");card.style.marginTop="0";
  const q=el("div","bigq");
  const opts=el("div","bcopts");
  card.appendChild(q);card.appendChild(opts);body.appendChild(card);
  const MAXQ=22;
  G={at:0,asked:0,r:null,locked:false,fell:false};
  let btns=[];
  function paint(){
    col.innerHTML="";col.appendChild(clLadder(G.at,G.fell));
    pAt.innerHTML="<b>"+G.at+"</b> / "+CL_RUNGS;
    pQ.textContent=(MAXQ-G.asked)+" "+tr().lsLeft;
  }
  function next(){
    G.r=makeRound(4);G.locked=false;
    if(G.r.qnode){q.innerHTML="";q.appendChild(G.r.qnode());}else q.textContent=G.r.q;
    opts.innerHTML="";btns=[];
    G.r.opts.forEach((o,i)=>{const b=el("button","bcopt",o);b.type="button";
      b.onclick=()=>answer(i);opts.appendChild(b);btns.push(b);});
    if(btns.length%2)btns[btns.length-1].style.gridColumn="1 / -1";
  }
  function done(won){
    const at=G.at;
    if(won&&rec&&!rec.guest){rec.pts+=100;queueSave();}
    gameOver("climb",at);
    if(won){try{confetti(110);}catch(e){}
      const t=el("div","cltop",tr().gClimbWin);
      host.insertBefore(t,host.firstChild);}
  }
  function answer(i){
    if(!G||G.locked)return;
    G.locked=true;
    const ok=btns[i].textContent===G.r.right;
    btns[i].className="bcopt "+(ok?"ok":"no");
    if(!ok)btns.forEach(b=>{if(b.textContent===G.r.right)b.className="bcopt ok";});
    btns.forEach(b=>b.disabled=true);
    mark(G.r.sk||[],ok);
    G.asked++;
    if(ok){G.at=Math.min(CL_RUNGS,G.at+1);G.fell=false;}
    else{G.at=Math.max(0,G.at-2);G.fell=true;
      col.classList.add("clhit");setTimeout(()=>{try{col.classList.remove("clhit");}catch(e){}},420);}
    paint();
    const topped=(G.at>=CL_RUNGS);
    setTimeout(()=>{
      if(!G)return;
      if(topped)return done(true);
      if(G.asked>=MAXQ)return done(false);
      G.fell=false;paint();next();
    },ok?(topped?700:360):950);
  }
  paint();next();
}
