"use strict";
/* ---------- families: the words that share one shoresh ---------- */
let FAMS=null;
/* One word, one place in its family. The same form is often written twice -
   once as a card for the pasuk it sits in, once as a word on the list - and
   both were turning up side by side, וַיִּתֵּן "געגעבן" next to וַיִּתֵּן
   "געשטעלט". The word on the list wins; a card's own sense belongs to its
   pasuk, not to the family. */
function famWords(){
  if(FAMS)return FAMS;
  const by={},at={};
  Object.keys(W).forEach(k=>{
    const w=W[k];if(!w||!w.sh||w.nd)return;
    const c=canonHe(w.t), card=k.indexOf("c_")===0;
    const had=at[c];
    if(had){
      /* a card may only stand in for a word the list does not carry */
      if(!card&&had.card){const l=by[had.w.sh];const i=l.indexOf(had.w);if(i>=0)l[i]=w;
        at[c]={w:w,card:false};}
      return;
    }
    at[c]={w:w,card:card};
    (by[w.sh]=by[w.sh]||[]).push(w);});
  FAMS=by;return by;
}
function famBank(){return famWords();}
function gameFamily(){
  /* This used to be the shoresh drill with a scoreboard bolted on. Now it is a
     game: three hearts, a tree that fills a leaf per word found, a bonus for
     clearing a family without a miss, and more decoys the further he gets. */
  host.appendChild(gameHead(tr().gFamily));
  if(!rec)host.appendChild(el("div","note",tr().nolearner));
  const GOAL=8,SECS=120;
  const by=famBank();
  const all=Object.keys(by).filter(r=>by[r].length>=2);
  if(all.length<2){host.appendChild(el("div","note",tr().sThin));return;}
  const live={};shSel.forEach(i2=>SHSETS[i2].roots.forEach(r=>live[r]=1));
  const mine=all.filter(r=>live[r]);
  const roots=mine.length>=2?mine:all;

  const hud=el("div","hud");
  const pScore=el("span","pill");pScore.innerHTML="<b>0</b> "+tr().gScore;
  const pGoal=el("span","pill");
  const pLives=el("span","pill");const lv=el("span","lives");pLives.appendChild(lv);
  const pBest=el("span","pill",tr().gBest+": "+gBest("family"));
  const chain=el("span","chain");chain.hidden=true;
  hud.appendChild(pScore);hud.appendChild(pGoal);hud.appendChild(pLives);
  hud.appendChild(chain);hud.appendChild(pBest);
  host.appendChild(hud);

  const ctl=el("div","chiprow");
  const cb=el("button","pbtn",tr().gClockOn);cb.type="button";
  cb.setAttribute("aria-pressed",mClock?"true":"false");
  cb.onclick=()=>{mClock=!mClock;lsSet("mclock",mClock);G=null;render();};
  ctl.appendChild(cb);host.appendChild(ctl);
  const bar=el("div","timerbar");const fill=el("i");bar.appendChild(fill);
  if(mClock)host.appendChild(bar);

  const ask=el("div","note");ask.style.textAlign="center";ask.textContent=tr().fWhich;
  host.appendChild(ask);
  const tree=el("div","ftree");host.appendChild(tree);
  const board=el("div","fboard");host.appendChild(board);
  host.appendChild(whyNote("gFamilySub",tr().gFamilySub));

  G={score:0,done:0,run:0,best:0,lives:3,left:SECS,tick:0,lock:false,clean:true};

  function paintGoal(){pGoal.textContent=G.done+" / "+GOAL+" "+tr().fFams;}
  function paintLives(){
    lv.innerHTML="";
    for(let i2=0;i2<3;i2++){const h=svg(P_HEART,i2<G.lives?"":"gone");
      h.setAttribute("fill",i2<G.lives?"var(--bad)":"var(--line)");lv.appendChild(h);}
  }
  function paintChain(){
    if(G.run<2){chain.hidden=true;return;}
    chain.hidden=false;chain.innerHTML="";
    chain.appendChild(svg(P_FLAME));
    chain.appendChild(document.createTextNode("×"+Math.min(G.run,5)+" "+tr().gChain));
  }
  /* the tree: the shoresh sits in the ground and every word found grows a leaf */
  const FXY=[[100,146],[220,140],[118,78],[202,74],[160,112]];
  function paintTree(){
    tree.innerHTML="";
    const left=Math.max(0,(G.need||0)-(G.found||0));
    ask.textContent=tr().fWhich+(G.need
      ?("  \u00b7  "+(lang==="yi"?tr().fLeft+" "+left:left+" "+tr().fLeft)):"");
    const n=G.need||0, SOIL=248, BASE=160, FORK=172;
    const sv=mkSvg("svg",{viewBox:"0 0 320 300",class:"ftsvg",role:"img"});
    sv.setAttribute("aria-label",lang==="yi"
      ?"אַ בוים: די אותיות פונעם שורש אונטער דער ערד, און די ווערטער וואַקסן אַרויף"
      :"A tree: the shoresh letters under the ground and the words growing up");

    /* the crown goes down first, so the branches read in front of it */
    const crown=mkSvg("g",{opacity:".95"});
    [[160,110,86],[90,146,58],[230,142,58],[160,52,54],[112,66,44],[208,62,44]]
      .forEach(c=>crown.appendChild(mkSvg("circle",
        {cx:c[0],cy:c[1],r:c[2],fill:"var(--root)",opacity:".16"})));
    [[160,110,76],[94,144,48],[226,140,48],[160,58,44]]
      .forEach(c=>crown.appendChild(mkSvg("circle",
        {cx:c[0],cy:c[1],r:c[2],fill:"var(--root)",opacity:".16"})));
    sv.appendChild(crown);

    /* the soil, and the שורש letters as the roots under it */
    sv.appendChild(mkSvg("path",{d:"M0 "+SOIL+" Q160 "+(SOIL-13)+" 320 "+SOIL+" L320 300 L0 300 Z",
      fill:"#C9A77C",opacity:".6"}));
    sv.appendChild(mkSvg("path",{d:"M0 "+SOIL+" Q160 "+(SOIL-13)+" 320 "+SOIL,
      fill:"none",stroke:"#A9825A","stroke-width":3,opacity:".65"}));
    const letters=G.R.split("-");
    const spread=Math.min(84,38+letters.length*13);
    letters.forEach((ch,i)=>{
      /* MINUS, not plus. The letters are placed one at a time at their own
         x, and an SVG x grows to the RIGHT whatever `direction` says - that
         property orders the glyphs inside ONE text node, and each of these
         is a node of its own. So laying i=0,1,2 left to right printed every
         shoresh backwards: א-מ-ר came out reading ר-מ-א. He caught it on the
         tree. The fruit above does not have this fault, because each word is
         one text node and the browser lays its own letters out.
         The rule: CSS direction does nothing to a coordinate you compute. */
      const cx=BASE-(i-(letters.length-1)/2)*spread, cy=278;
      sv.appendChild(mkSvg("path",{d:"M"+BASE+" "+(SOIL-2)+" Q"+((BASE+cx)/2)+" "+(SOIL+14)+" "+cx+" "+(cy-15),
        fill:"none",stroke:"var(--root)","stroke-width":4,"stroke-linecap":"round",opacity:".55"}));
      sv.appendChild(mkSvg("circle",{cx:cx,cy:cy,r:15,fill:"var(--root)"}));
      const t=mkSvg("text",{x:cx,y:cy+6,"text-anchor":"middle",fill:"#fff",
        "font-size":18,"font-weight":700,"font-family":"var(--f-heb)"});
      t.textContent=ch; sv.appendChild(t);
    });

    /* trunk, then a branch reaching each place a word can grow */
    sv.appendChild(mkSvg("path",{d:"M"+(BASE-17)+" "+SOIL+" Q"+(BASE-9)+" 206 "+(BASE-8)+" "+FORK+
      " L"+(BASE+8)+" "+FORK+" Q"+(BASE+9)+" 206 "+(BASE+17)+" "+SOIL+" Z",fill:"#A9794A"}));
    sv.appendChild(mkSvg("path",{d:"M"+(BASE-6)+" "+(SOIL-8)+" Q"+(BASE-2)+" 208 "+(BASE-2)+" "+(FORK+6),
      fill:"none",stroke:"#C89A62","stroke-width":3,opacity:".7","stroke-linecap":"round"}));
    for(let i=0;i<n;i++){
      const a=FXY[i]||FXY[FXY.length-1], x=a[0], y=a[1];
      sv.appendChild(mkSvg("path",{d:"M"+BASE+" "+FORK+" Q"+((BASE+x)/2)+" "+((FORK+y)/2+10)+" "+x+" "+y,
        fill:"none",stroke:"#A9794A","stroke-width":7,"stroke-linecap":"round"}));
    }
    /* the words last, so nothing crosses them */
    for(let i=0;i<n;i++){
      const a=FXY[i]||FXY[FXY.length-1], x=a[0], y=a[1];
      const got=G.words[i];
      const g=mkSvg("g",{class:"fpod"+(got?" grown":"")});
      if(got){
        const w=Math.max(64,Math.min(136,20+String(got).length*13));
        g.appendChild(mkSvg("rect",{x:x-w/2,y:y-19,width:w,height:38,rx:19,
          fill:"var(--root)",stroke:"#0A6B4A","stroke-width":2}));
        const t=mkSvg("text",{x:x,y:y+7,"text-anchor":"middle",fill:"#fff",
          "font-size":19,"font-weight":700,"font-family":"var(--f-heb)",direction:"rtl"});
        t.textContent=got; g.appendChild(t);
      }else{
        g.appendChild(mkSvg("circle",{cx:x,cy:y,r:18,fill:"var(--panel)",
          stroke:"var(--root)","stroke-width":3}));
      }
      sv.appendChild(g);
    }
    tree.appendChild(sv);
  }
  function round(){
    const R=roots[(Math.random()*roots.length)|0];
    const good=shuffle(by[R].slice()).slice(0,Math.min(4,by[R].length));
    const used={};good.forEach(w=>used[canonHe(w.t)]=1);
    /* the wrong ones are worth more when some of them share a letter or two
       with the shoresh - otherwise the board answers itself at a glance */
    const mine2=R.split("-");
    const near=[],far=[];
    Object.keys(by).forEach(r=>{if(r===R)return;
      const sh=r.split("-").filter(x=>mine2.indexOf(x)>=0).length;
      by[r].forEach(w=>{if(used[canonHe(w.t)])return;(sh>=2?near:far).push(w);});});
    const TILES=G.done>=4?12:9;            /* the board grows as he goes */
    const room=Math.max(0,TILES-good.length);
    const nearN=Math.min(room,G.done>=4?5:3);
    const fill2=shuffle(near).slice(0,nearN);
    fill2.push.apply(fill2,shuffle(far).slice(0,room-fill2.length));
    const tiles=shuffle(good.map(w=>({w:w,ok:true})).concat(fill2.map(w=>({w:w,ok:false}))));
    G.R=R;G.need=good.length;G.found=0;G.lock=false;G.clean=true;G.words=[];
    paintTree();
    board.innerHTML="";
    tiles.forEach(t=>{
      const b=el("button","ftile",t.w.t);b.type="button";
      b.onclick=()=>tap(t,b);
      board.appendChild(b);});
  }
  function flash(txt,cls){
    const f=el("div","fflash "+(cls||""),txt);
    tree.appendChild(f);
    setTimeout(()=>{try{f.remove();}catch(e){}},900);
  }
  function tap(t,b){
    if(G.lock||b.disabled)return;
    b.disabled=true;
    if(t.ok){
      b.classList.add("hit");
      mark(["r_"+G.R],true);
      G.found++;G.score+=1;G.words.push(t.w.t);paintTree();
      beep(620+G.found*60,.11,"triangle",.12);
      pScore.innerHTML="<b>"+G.score+"</b> "+tr().gScore;
      if(G.found>=G.need){
        G.lock=true;G.done++;G.run++;if(G.run>G.best)G.best=G.run;
        let add=Math.min(G.run,5);
        if(G.clean){add+=3;flash(tr().fPerfect,"good");}
        pScore.innerHTML="<b>"+G.score+"</b> "+tr().gScore;
        paintGoal();paintChain();confetti(G.clean?44:26);
        setTimeout(()=>{if(!G||G.over)return;if(G.done>=GOAL){finish();return;}round();},880);
      }
    }else{
      b.classList.add("miss");
      mark(["r_"+G.R],false);
      G.run=0;G.clean=false;G.lives--;
      paintChain();paintLives();sBad();
      if(G.lives<=0){G.lock=true;setTimeout(()=>finish(),520);}
    }
  }
  function finish(){
    if(!G||G.over)return;
    const sc=G.score;G.over=true;
    if(G.tick)clearInterval(G.tick);
    const best=gSaveBest("family",sc);
    sWin();confetti(90);
    host.innerHTML="";
    host.appendChild(gameHead(tr().gFamily));
    const c=el("div","card"),box=el("div","gover");
    box.appendChild(el("div","num",String(sc)));
    box.appendChild(el("div","lbl",G.done+" "+tr().fFams+" · "+tr().gChain+" ×"+G.best));
    if(best)box.appendChild(el("div","newbest",tr().gNewBest));
    else box.appendChild(el("div","lbl",tr().gBest+": "+gBest("family")));
    const again=el("button","btn",tr().gAgain);again.type="button";
    again.onclick=()=>{G=null;sStart();render();};
    box.appendChild(again);c.appendChild(box);host.appendChild(c);
  }
  round();paintGoal();paintLives();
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

