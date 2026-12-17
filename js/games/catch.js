"use strict";
/* ---------- catch the word ---------- */
/* ---- כאַפּ stages ----------------------------------------------------------
   His ruling, 2026-12-10: a level must WIDEN what a boy is asked about, not
   just run faster. So a stage is a band of his OWN ladder, and the last one is
   the words he keeps missing - beating that means he cleaned up his mistakes.

   Measured before it was built, which changed the shape: every rung is exactly
   six words and five shoroshim, so stage 1 is always 6 and stage 2 always 18.
   On day one, with one rung open, stages 1, 2 and 3 are THE SAME SIX WORDS, and
   stage 4 is empty because he has no mistakes yet. Three identical stages is a
   worse game, not a better one. So a stage he cannot yet tell apart stays shut,
   with the reason on it, and opens as his ladder grows.

   Nothing here awards anything. It records that he beat a stage, in rec.cst,
   and the Prizes chat can hang a medal on that whenever it likes without this
   game reaching into the medal system. */
let gStage=null;                       /* null = he has not picked one yet */
function cstHasLadder(){return gTopic==="words"||gTopic==="shoresh";}
function cstRungs(){
  return gTopic==="shoresh"
    ? Math.min(unlockedUpTo(SHSETS,st=>st.roots.map(r=>"r_"+r)),SHSETS.length-1)+1
    : topLevel()+1;
}
function cstWeak(){try{return hardPool().length;}catch(e){return 0;}}
function CST(){return [
  {k:0,band:1,goal:10,nm:()=>tr().cst1},
  {k:1,band:3,goal:14,nm:()=>tr().cst2},
  {k:2,band:0,goal:18,nm:()=>tr().cst3},
  {k:3,hard:true,goal:20,nm:()=>tr().cst4},
  {k:4,endless:true,goal:0,nm:()=>tr().cst5}
];}
/* why a stage is shut, or "" when it is open */
function cstShut(st){
  const r=cstRungs();
  if(st.endless)return "";
  if(st.hard)return cstWeak()>=4?"":tr().cstNoWeak;
  if(st.band===1)return "";
  if(st.band===3)return r>=2?"":tr().cstMore;
  return r>=4?"":tr().cstMore;         /* "everything" only differs past 3 rungs */
}
function cstBeaten(k){
  const d=rec&&rec.cst&&rec.cst[gTopic];
  return !!(d&&d["s"+k]);
}
function cstWin(k){
  if(!rec)return;
  if(!rec.cst||typeof rec.cst!=="object")rec.cst={};
  if(!rec.cst[gTopic]||typeof rec.cst[gTopic]!=="object")rec.cst[gTopic]={};
  rec.cst[gTopic]["s"+k]=1;
  queueSave();
}
/* Scope by moving his OWN selection, then put it back. That way every existing
   pool builder - gPool, makeRound's shoresh branch, gWeight - keeps working and
   no second pool mechanism exists to drift away from the first. */
function cstApply(st){
  const keep={vs:vsSel.slice(),sh:shSel.slice(),mode:gMode};
  const restore=()=>{vsSel=keep.vs;shSel=keep.sh;gMode=keep.mode;};
  if(!st||st.endless)return restore;
  if(st.hard){gMode="hard";return restore;}
  if(gTopic==="shoresh"){
    const hi=Math.min(unlockedUpTo(SHSETS,s2=>s2.roots.map(r=>"r_"+r)),SHSETS.length-1);
    const lo=st.band?Math.max(0,hi-(st.band-1)):0;
    shSel=[];for(let i=lo;i<=hi;i++)shSel.push(i);
  }else{
    const hi=topLevel();
    const lo=st.band?Math.max(0,hi-(st.band-1)):0;
    vsSel=[];for(let i=lo;i<=hi;i++)vsSel.push(i);
    gMode="pick";
  }
  return restore;
}
function viewCatchStages(){
  host.appendChild(gameHead(tr().gCatch));
  if(!rec)host.appendChild(el("div","note",tr().nolearner));
  host.appendChild(whyNote("cstWhy",tr().cstWhy));
  const grid=el("div","cstgrid");
  CST().forEach(st=>{
    const shut=cstShut(st), won=cstBeaten(st.k);
    const b=el("button","cstile"+(shut?" shut":"")+(won?" won":"")+(st.endless?" endless":""));
    b.type="button";
    b.appendChild(el("div","cstn",st.nm()));
    b.appendChild(el("div","cstg",
      shut ? shut : (st.endless?tr().cstRec:(tr().cstGoal+" "+st.goal))));
    if(won&&!st.endless)b.appendChild(el("div","cstw",tr().cstWon));
    if(st.endless)b.appendChild(el("div","cstb",tr().gBest+": "+gBest("catch")));
    if(shut)b.disabled=true;
    else b.onclick=()=>{gStage=st.k;render();};
    grid.appendChild(b);
  });
  host.appendChild(grid);
}

function gameCatch(){
  host.appendChild(gameHead(tr().gCatch));
  if(!rec)host.appendChild(el("div","note",tr().nolearner));

  const hud=el("div","hud");
  const pGoal=el("span","pill goal");pGoal.textContent="0 / 0";
  const pScore=el("span","pill");pScore.innerHTML="<b>0</b> "+tr().gRight;
  const pBest=el("span","pill",tr().gBest+": "+gBest("catch"));
  const pLives=el("span","pill");const lv=el("span","lives");pLives.appendChild(lv);
  hud.appendChild(pScore);hud.appendChild(pLives);
  if(cstHasLadder()&&gStage!==null&&!CST()[gStage].endless)hud.appendChild(pGoal);
  hud.appendChild(pBest);
  host.appendChild(hud);

  const banner=el("div","target");
  const tw=el("div","tw");banner.appendChild(tw);
  host.appendChild(banner);

  const field=el("div","field");
  /* The catcher was off the bottom of the screen on a phone - 837..885 in an
     844 viewport, both languages. The field was sized min(68vh,540px) against
     the WHOLE viewport while it starts a third of the way down the page. He
     could not see the basket he was moving. Size it to the room that is
     actually left under it, measured, and re-measure on resize/rotate. */
  function fitField(){
    const top=field.getBoundingClientRect().top;
    if(!top&&top!==0)return;
    const room=Math.max(240,Math.round(window.innerHeight-top-16));
    field.style.height=Math.min(room,540)+"px";
  }
  const sky=el("div","sky");field.appendChild(sky);
  const ground=el("div","ground");field.appendChild(ground);
  const catcher=el("div","catcher");
  const cs=svg(P_BASKET);cs.setAttribute("fill","currentColor");catcher.appendChild(cs);
  field.appendChild(catcher);
  host.appendChild(field);
  host.appendChild(whyNote("gCatchSub",tr().gCatchSub));
  fitField();
  /* There is no teardown hook in this program - render() just wipes host -
     so a window listener would outlive the game and pile up one per visit.
     It takes itself off the moment the field leaves the document. */
  const onRz=()=>{
    if(!field.isConnected){window.removeEventListener("resize",onRz);return;}
    fitField();
  };
  window.addEventListener("resize",onRz);
  setTimeout(fitField,60);

  /* the stage narrows his own selection for the length of the run and puts it
     back when he leaves, so nothing he set elsewhere is disturbed */
  const cstNow = (cstHasLadder()&&gStage!==null) ? CST()[gStage] : null;
  const cstPut = cstApply(cstNow);
  const cstGoal = (cstNow&&!cstNow.endless) ? cstNow.goal : 0;
  G={score:0,lives:3,items:[],queue:[],raf:0,cx:.5,over:false,r:null,sinceSpawn:0,lastT:0,
     put:cstPut,goal:cstGoal,stage:cstNow?cstNow.k:null,hit:false};
  const myG=G;                /* the falling loop belongs to THIS game only */
  if(cstGoal)pGoal.textContent="0 / "+cstGoal;

  function drawLives(){
    lv.innerHTML="";
    const slots=Math.max(3,G.lives);
    for(let i=0;i<slots;i++){const h=svg(P_HEART,i<G.lives?"":"gone");
      h.setAttribute("fill",i<G.lives?"var(--bad)":"var(--line)");lv.appendChild(h);}
  }
  function placeCatcher(){ catcher.style.left=(G.cx*field.clientWidth)+"px"; }

  /* gentle ramp: it should still feel playable at twenty right */
  /* NOTHING HERE FLATTENS ANY MORE. His report, 2026-12-10: he reached 53 in a
     row on five lives and the game had stopped changing. He was right, and the
     old numbers said so exactly - speed capped at score 29, tiles at 12, the
     spawn gap at 24. From score 29 on, every run was identical for ever, so a
     "best" measured how long he felt like playing rather than how well he read.

     The SPEED curve for the first 29 catches is left exactly as it was, so the
     game a boy already knows still opens the way he knows it. The other two
     were re-shaped rather than preserved, and measured: tiles arrive more
     slowly at first (a fourth at 16 where it used to be 12) and then go one
     higher than before (a fifth at 24, which the old cap never allowed), and
     the gap starts marginally kinder (1420ms at score 10, was 1360) and then
     keeps tightening long after the old floor. Past 29 nothing has a ceiling,
     so every run ends. Read off the running program, not worked out on paper:
       score    0   speed 0.70   5.93s on screen   2 tiles   1700ms   bonus 10%
       score   29   speed 1.57   2.64s             5 tiles    888ms   bonus  6%
       score   53   speed 1.86   2.23s             5 tiles    420ms   bonus  2%
       score  120   speed 2.73   1.52s             5 tiles    420ms   bonus  0%
       score  220   speed 4.03   1.03s             5 tiles    420ms   bonus  0% */
  function speed(){ return G.score<=29 ? (.70+G.score*.030)
                                       : (1.55+(G.score-29)*.013); }
  function maxTiles(){ return Math.min(2+Math.floor(G.score/8), 5); }
  function gapMs(){ return Math.max(420, 1700-G.score*28); }
  /* And the healing has to stop, or the ramp is cancelled out. A boy below
     five lives was handed a spare at a flat 10-40% for ever, which is what let
     a good run live indefinitely. It thins out with the score and is gone by
     70 - past that he keeps the lives he has and nothing more. */
  function bonusChance(){
    const base = G.lives>=3 ? .10 : (G.lives===2 ? .26 : .40);
    return base * Math.max(0, 1 - G.score/70);
  }

  function freeX(){
    /* keep a little distance from whatever is already near the top */
    for(let t=0;t<12;t++){
      const x=.10+Math.random()*.80;
      if(!G.items.some(it=>!it.dead&&it.y<120&&Math.abs(it.x-x)<.22))return x;
    }
    return .10+Math.random()*.80;
  }
  function addTile(text,isRight,extraLift){
    const e=el("div","fall",text);
    const x=freeX();
    e.style.left=(x*100)+"%";
    const top=-46-Math.random()*70-(extraLift||0);
    e.style.top=top+"px";
    field.appendChild(e);
    G.items.push({el:e,x:x,y:top,v:speed()*(.88+Math.random()*.24),
                  right:!!isRight,bonus:false,dead:false});
  }
  function addBonus(){
    const e=el("div","fall bonus");
    const hv=svg(P_HEART);hv.setAttribute("fill","currentColor");e.appendChild(hv);
    const x=freeX();
    e.style.left=(x*100)+"%";
    const top=-60-Math.random()*90;
    e.style.top=top+"px";
    field.appendChild(e);
    G.items.push({el:e,x:x,y:top,v:speed()*.8,right:false,bonus:true,dead:false});
  }
  /* a new target does NOT stop the fall - everything on screen keeps coming,
     and whatever was already falling simply becomes a wrong answer */
  function newTarget(){
    if(!G||!G.items)return;            /* the game ended on the way in */
    const onScreen=G.items.filter(i=>!i.dead&&!i.bonus).map(i=>i.el.textContent);
    for(let tries=0;tries<25;tries++){
      G.r=makeRound(6);
      if(onScreen.indexOf(G.r.right)<0)break;   /* never reuse something already on the way down */
    }
    if(G.r.qnode){tw.innerHTML="";tw.appendChild(G.r.qnode());}else tw.textContent=G.r.q;
    G.items.forEach(it=>{ if(!it.bonus)it.right=false; });
    /* Shuffling the batch was not enough. Right after a catch the screen is
       nearly empty, so there was room for one new tile only - the answer - and
       the decoys arrived on the spawn timer behind it. The answer was first
       every time, which is a giveaway you can play by without reading a word.
       So the answer now queues with the decoys and the queue is shuffled: it
       comes first about half the time and a beat later the rest. */
    const live=onScreen.slice();
    const spare=shuffle((G.r.opts||[]).filter(o=>o!==G.r.right&&live.indexOf(o)<0));
    const room=Math.max(2,maxTiles()-G.items.filter(i=>!i.dead&&!i.bonus).length);
    const batch=shuffle([{t:G.r.right,r:true}].concat(
      spare.slice(0,room-1).map(t=>({t:t,r:false}))));
    G.queue=batch.slice(1);
    addTile(batch[0].t,batch[0].r,0);
    if(G.score>2&&G.lives<5&&Math.random()<bonusChance()&&!G.items.some(i=>i.bonus&&!i.dead))addBonus();
  }
  function addDecoy(){
    const opts=(G.r&&G.r.opts)||[];
    const live=G.items.filter(i=>!i.dead).map(i=>i.el.textContent);
    const pick=shuffle(opts.filter(o=>o!==G.r.right&&live.indexOf(o)<0))[0];
    addTile(pick||makeRound(3).opts[0],false,0);
  }
  function hitRight(it){
    it.dead=true;it.el.classList.add("got");
    const e=it.el;setTimeout(()=>e.remove(),260);
    catcher.classList.add("flash");setTimeout(()=>catcher.classList.remove("flash"),260);
    catcher.classList.remove("bump");void catcher.offsetWidth;catcher.classList.add("bump");
    G.score++;pScore.innerHTML="<b>"+G.score+"</b> "+tr().gRight;
    if(G.goal){
      /* Only repaint the count while the line is still ahead of him. It used to
         repaint unconditionally, so the very next catch after he won wrote
         "10 / 10" straight over "באַוויזן!" and he never saw it - he caught it in
         a screenshot at 60 right with the pill still reading 10 / 10. */
      if(!G.hit)pGoal.textContent=Math.min(G.score,G.goal)+" / "+G.goal;
      if(!G.hit&&G.score>=G.goal){
        G.hit=true;
        cstWin(G.stage);
        /* He has beaten it. The run does NOT stop - the ramp is still climbing
           and his score still counts - but the finish line is behind him and he
           is told so. Nothing is awarded here; rec.cst records it and the
           Prizes chat can hang a medal on that whenever it wants. */
        pGoal.className="pill goal done";
        pGoal.textContent=tr().cstWon;
        sWin();confetti(60);
      }
    }
    mark(G.r.sk||[],true);
    newTarget();
  }
  function hitWrong(it){
    it.dead=true;it.el.classList.add("wrong");
    const e=it.el;setTimeout(()=>e.remove(),260);
    catcher.classList.add("flashbad");setTimeout(()=>catcher.classList.remove("flashbad"),260);
    /* catching the wrong word is a wrong answer like any other - it used to
       cost a heart in silence, which is the one place he heard nothing */
    mark(G.r.sk||[],false);
    loseLife();
  }
  /* losing the last life replaces G with the game-over state, so asking for a
     fresh target afterwards crashed the page on the very last miss */
  function missed(){ mark(G.r.sk||[],false); if(loseLife())return; newTarget(); }
  function loseLife(){
    G.lives--;drawLives();
    if(G.lives<=0){gameOver("catch",G.score);return true;}
    return false;
  }
  function grabLife(it){
    it.dead=true;it.el.remove();
    G.lives=Math.min(5,G.lives+1);drawLives();
    sWin();confetti(26);
    const f=el("div","newbest",tr().gLife);
    f.style.cssText+="position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);z-index:3";
    field.appendChild(f);setTimeout(()=>f.remove(),900);
  }
  function step(ts){
    /* A loop belongs to ONE game. G is a module-level global that every game
       replaces, so a frame scheduled here could fire once G had become
       another game's state - truthy, no `over`, no `items` - and
       `for(const it of G.items)` threw in his face mid-question. Identity,
       not shape: the loop stops the moment G is not the object it was
       started for, whichever exit replaced it. */
    if(G!==myG||G.over){document.removeEventListener("keydown",keyDn);document.removeEventListener("keyup",keyUp);return;}
    const dt=G.lastT?Math.min((ts-G.lastT)/16.67,3):1;G.lastT=ts;
    /* WEBSITE: a held arrow key glides the basket, it does not hop */
    if(!!G.kL!==!!G.kR){G.kv=Math.min(.022,(G.kv||.008)+.0012*dt);
      G.cx=Math.max(.07,Math.min(.93,G.cx+(G.kR?1:-1)*G.kv*dt));placeCatcher();}
    else G.kv=0;
    const H=field.clientHeight,W=field.clientWidth;
    const mouthTop=H-56, halfW=54;
    for(const it of G.items){
      if(it.dead)continue;
      it.y+=it.v*1.9*dt;
      it.el.style.top=it.y+"px";
      const px=it.x*W;
      if(it.y>=mouthTop-20&&it.y<=mouthTop+28&&Math.abs(px-G.cx*W)<halfW){
        if(it.bonus){grabLife(it);continue;}
        if(it.right){hitRight(it);break;}
        hitWrong(it);
        if(!G||G.over)return;
        continue;
      }
      if(it.y>H+10){
        it.dead=true;it.el.remove();
        if(it.right){missed();if(!G||G.over)return;break;}
      }
    }
    G.items=G.items.filter(i=>!i.dead);
    /* keep the sky stocked without ever stopping */
    G.sinceSpawn+=dt*16.67;
    if(G.sinceSpawn>gapMs()){
      G.sinceSpawn=0;
      /* whatever is still queued from this target goes before a fresh decoy,
         and ignores the cap by one so the answer is never left waiting */
      if(G.queue&&G.queue.length){const x=G.queue.shift();addTile(x.t,x.r,0);}
      else if(G.items.length<maxTiles())addDecoy();
    }
    G.raf=requestAnimationFrame(step);
  }
  function moveTo(clientX){
    const r=field.getBoundingClientRect();
    G.cx=Math.max(.07,Math.min(.93,(clientX-r.left)/r.width));
    placeCatcher();
  }
  field.addEventListener("pointerdown",e=>{field.setPointerCapture&&field.setPointerCapture(e.pointerId);moveTo(e.clientX);});
  field.addEventListener("pointermove",e=>{if(e.buttons||e.pointerType==="touch")moveTo(e.clientX);});
  field.tabIndex=0;
  function keyDn(e){if(G!==myG)return;
    if(e.key==="ArrowLeft"){G.kL=true;e.preventDefault();}
    else if(e.key==="ArrowRight"){G.kR=true;e.preventDefault();}}
  function keyUp(e){if(G!==myG)return;
    if(e.key==="ArrowLeft")G.kL=false;else if(e.key==="ArrowRight")G.kR=false;}
  document.addEventListener("keydown",keyDn);document.addEventListener("keyup",keyUp);
  window.addEventListener("blur",()=>{if(G===myG){G.kL=G.kR=false;}},{once:true});
  drawLives();placeCatcher();newTarget();
  G.raf=requestAnimationFrame(step);
}

