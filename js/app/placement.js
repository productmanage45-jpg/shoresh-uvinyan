"use strict";
/* ---------- וואו האַלט ער — a placement check ---------- */
let plQ=null,plIdx=0,plPick=null,plRight=0,plHits={},plSec={};
/* plSeen counts how many questions a level was asked, so a level asked
   twice has to be held twice. plBase is where the first round ends and
   the confirming questions begin. */
let plSeen={},plConfirmed=0,plBase=0;

/* The five tracks the check places him on. Every one of them has a ladder of
   levels, so every one of them comes back with a level to start at. It used
   to report a level for ווערטער and hand him a red chip for the rest. */
const PLTRACKS=[
  {sec:"words",  k:8, sets:()=>VSETS,  lab:()=>tr().secWords},
  {sec:"shoresh",k:5, sets:()=>SHSETS, lab:()=>tr().secShoresh},
  {sec:"affix",  k:4, sets:()=>ASETS,  lab:()=>tr().tpAffix},
  {sec:"verb",   k:4, sets:()=>GSETS,  lab:()=>tr().secVerb},
  {sec:"binyan", k:4, sets:()=>BSETS,  lab:()=>tr().secBin}
];

/* k levels spread evenly over a ladder of L, the bottom and the top always
   among them. The check has to see the whole ladder. It used to borrow the
   games' generator with whatever levels the boy happened to be sitting on -
   for a boy added a minute ago that is level 1 and nothing else, so it could
   not tell a level-1 boy from a level-12 one, and four of the five tracks
   could never come back with anything but "not yet". */
function plSpread(L,k){
  const out=[];
  if(!(L>0))return out;
  if(k>=L){for(let i=0;i<L;i++)out.push(i);return out;}
  if(k<=1)return [0];
  for(let j=0;j<k;j++){
    const i=Math.round(j*(L-1)/(k-1));
    if(out.indexOf(i)<0)out.push(i);
  }
  return out;
}

/* did this question really come out of the level we asked for? */
function plInLevel(sec,li,r){
  if(sec==="shoresh"){
    const st=SHSETS[li];
    return !!st&&st.roots.some(x=>shTxt(x)===r.right);
  }
  if(sec==="affix"){
    const st=ASETS[li];
    return !!st&&!!(r.sk&&r.sk.length)&&st.ids.indexOf(r.sk[0])>=0;
  }
  /* גוף און זמן: the generator falls back to a ווערטער question when a chart
     cannot build one, and a ווערטער question scored as גוף און זמן would
     place him on a ladder he was never asked a thing about */
  return !!(r.sk&&r.sk.length)&&["zman","guf","minmispar"].indexOf(r.sk[0])>=0;
}

/* one question out of one level, borrowing the games' generator but holding
   it to that level */
function plAskGen(sec,li){
  const svT=gTopic,svSh=shSel.slice(),svVg=vgSel.slice(),svAf=afxPick.slice();
  let out=null;
  try{
    if(sec==="shoresh"){gTopic="shoresh";shSel=[li];}
    else if(sec==="affix"){gTopic="affix";afxPick=[AGROUPS[li].id];}
    else {gTopic="verb";vgSel=[li];}
    /* Four answers where the question can carry four. גוף און זמן cannot:
       there are three זמנים and three גופים, so a tense or a person question
       has three answers and no fourth to find. Demanding four there left the
       track with no questions at all. */
    for(let pass=0;pass<2&&!out;pass++){
      const floor=pass?3:4;
      for(let g=0;g<80&&!out;g++){
        const r=makeRound(4);
        if(!r||!r.opts||r.opts.length<floor)continue;
        if(!plInLevel(sec,li,r))continue;
        out={q:r.q,right:r.right,opts:r.opts,sec:sec,lvl:li};
      }
    }
  }catch(e){}
  gTopic=svT;shSel=svSh;vgSel=svVg;afxPick=svAf;
  return out;
}
function plAskWords(li){
  const st=VSETS[li];
  if(!st||!st.words.length)return null;
  const w=shuffle(st.words.slice())[0];
  const mine=teitch(w),opts=[mine],seen={};seen[mine]=1;
  /* A foil may not share a MEANING with the right answer, not merely differ
     from it as a whole string. בּוֹ is "in him / in it" and בָּהּ is "in her / in it":
     two different strings both carrying "in it", so a boy who knew the word
     means "in it" saw two buttons saying so and could be marked wrong for
     knowing it. One pair in the 300-word bank, English only - Yiddish has
     gender where English does not. Measured here before: 8 in 2000. */
  const mineP=sayParts(mine),taken=mineP.slice();
  const others=nearWords(w,4,st.words)
    .filter(x=>!sayParts(teitch(x)).some(y=>mineP.indexOf(y)>=0));
  for(const o of others){const t=teitch(o);if(seen[t])continue;
    const tp=sayParts(t);
    if(tp.some(y=>taken.indexOf(y)>=0))continue;
    tp.forEach(y=>taken.push(y));
    seen[t]=1;opts.push(t);if(opts.length>=4)break;}
  return opts.length<4?null:{q:w.t,right:mine,opts:shuffle(opts),sec:"words",lvl:li};
}
function plAskBinyan(li){
  const id=BORDER[li];
  if(!id)return null;
  const pool=BPOOL.filter(x=>x.b===id);
  if(!pool.length)return null;
  const x=pool[(Math.random()*pool.length)|0];
  /* The foils are the other binyanim THIS CHECK asks about, not all seven.
     The check samples four rungs of the ladder; drawing the answer from
     those four and the foils from all seven left the answer wearing a
     label - "pick the longest name" found it 42% of the time, because
     קַל (פָּעַל) is far longer than the rest and the sampled four are not the
     same shape as the other three. Same rule as the games: the foils come
     out of the set the answer came out of. */
  const t=PLTRACKS.filter(x=>x.sec==="binyan")[0];
  const inPlay=plSpread(BORDER.length,(t&&t.k)||4).map(i=>BORDER[i]).filter(Boolean);
  let rest=shuffle(inPlay.filter(b=>b&&b!==id));
  if(rest.length<3)rest=shuffle(BIDS.filter(b=>b!==id));
  const opts=[id];
  while(opts.length<4&&rest.length)opts.push(rest.pop());
  /* shown pointed, the same way the בנינים tab shows them */
  return opts.length<4?null:{q:x.t,right:binName(id),
    opts:shuffle(opts).map(binName),sec:"binyan",lvl:li};
}
function plAsk(sec,li){
  if(sec==="words")return plAskWords(li);
  if(sec==="binyan")return plAskBinyan(li);
  return plAskGen(sec,li);
}
function plBuild(){
  plQ=[];plHits={};plSec={};plSeen={};
  PLTRACKS.forEach(t=>{
    plHits[t.sec]={};plSec[t.sec]=[0,0];plSeen[t.sec]={};
    const sets=t.sets()||[],seen={};
    /* inside a track the levels run bottom first - he meets the easy ones
       before the hard ones, and the walk-up rule below reads them in order */
    plSpread(sets.length,t.k).forEach(li=>{
      for(let tries=0;tries<10;tries++){
        const q=plAsk(t.sec,li);
        if(q&&!seen[q.q]){seen[q.q]=1;plQ.push(q);break;}
      }
    });
  });
  plIdx=0;plPick=null;plRight=0;plBase=plQ.length;plConfirmed=0;
}
/* Walk up from the bottom and stop at the first level he did not hold.
   A lucky guess high up must not place him there - better a shade too
   low, which he clears in minutes, than too high, which sinks him. */
function plLevelOf(sec){
  const h=plHits[sec]||{},sn=plSeen[sec]||{};
  const lis=Object.keys(h).map(Number).sort((a,b)=>a-b);
  let best=0;
  for(const li of lis){
    /* he holds a level only if he got EVERY question asked at it. While each
       level is asked once this reads exactly as it used to; once a level is
       asked twice, one right and one wrong no longer carries him. */
    if((h[li]||0)>=(sn[li]||1))best=li;
    else break;
  }
  return best;
}

/* One right answer out of four buttons is a guess one time in four, and that
   is how often a boy was being started above where he belongs - measured, 25%
   on the four-button tracks and 32% on גוף און זמן, which has three. So the
   level he actually lands on gets asked a second time and he has to hold it
   twice. Only that one level: the ones below it he has already shown, and the
   bottom has nothing underneath to fall to. Five questions at the most. */
function plConfirm(){
  const out=[],seen={};
  plQ.forEach(q=>seen[q.q]=1);
  PLTRACKS.forEach(t=>{
    const sec=t.sec,v=plSec[sec];
    if(!v||!v[1])return;
    const li=plLevelOf(sec);
    if(li<=0)return;
    if((plSeen[sec]||{})[li]!==1)return;
    for(let tries=0;tries<10;tries++){
      const q=plAsk(sec,li);
      if(q&&!seen[q.q]){seen[q.q]=1;out.push(q);break;}
    }
  });
  return out;
}
/* one row per track: the name of the track and the level he starts at */
function plRows(){
  const out=[];
  PLTRACKS.forEach(t=>{
    const v=plSec[t.sec];
    if(!v||!v[1])return;
    const sets=t.sets()||[];
    if(!sets.length)return;
    const li=Math.max(0,Math.min(plLevelOf(t.sec),sets.length-1));
    out.push({sec:t.sec,lab:t.lab(),li:li,n:(sets[li]&&sets[li].n)||(li+1)});
  });
  return out;
}
/* the first time he comes in, this test is forced on him (render_) */
function placeDue(){
  return !!(rec&&!rec.guest&&!rec.placed&&!rec.plskip&&!hasStarted()
    &&!(typeof FX!=="undefined"&&FX.teacher&&!melamed));
}
function placeSkip(){
  if(rec&&!rec.guest){rec.plskip=today();queueSave();}
  plQ=null;subView=null;atHome=true;fromHome=false;
  render();try{window.scrollTo({top:0});}catch(e){}
}
function viewPlacement(){
  if(placeDue()){
    const yi=lang==="yi";
    if(!plQ){
      /* the opening card: what this is and why, one button to start */
      const c=el("div","card plfirst");
      const ic=el("div","plic");ic.appendChild(svg(P_STAR));c.appendChild(ic);
      c.appendChild(el("div","plhi",(yi?"ברוך הבא, ":"Welcome, ")+(rec.name||"")+"!"));
      c.appendChild(el("h2","plt",tr().place));
      c.appendChild(el("div","plsub",yi
        ?"איידער דו הויבסט אָן, טו אַ קורצע אַרבעט. זי ציילט נישט — זי זאָגט בלויז פון וואו אָנצוהויבן, אַז דו זאָלסט נישט לערנען וואָס דו קענסט שוין."
        :"Before you start, take a short test. It does not count - it only finds where to begin, so you do not learn again what you already know."));
      const go=el("button","btn plgo",tr().placeGo);go.type="button";
      go.onclick=()=>{plBuild();render();try{window.scrollTo({top:0});}catch(e){}};
      c.appendChild(go);
      const sk=el("button","btn ghost plskip",yi?"נישט איצט":"Not now");sk.type="button";
      sk.onclick=placeSkip;c.appendChild(sk);
      host.appendChild(c);return;
    }
    /* during the test: its name, and a quiet way out */
    const hr=el("div","chiprow plbar");
    const h=el("span",null,tr().place);h.style.cssText="font-family:var(--f-disp);font-size:1.15rem";
    hr.appendChild(h);
    const sk=el("button","btn ghost small",yi?"נישט איצט":"Not now");sk.type="button";
    sk.onclick=placeSkip;hr.appendChild(sk);
    host.appendChild(hr);
    viewPlacementBody();
    if(!placeDue())sk.remove();   /* he has just finished it */
    return;
  }
  host.appendChild(learnerBar());
  const back=el("button","btn ghost",tr().repBack);back.type="button";
  /* came in through the home door, so Back goes home and not into a section */
  back.onclick=()=>{plQ=null;subView=null;
    if(fromHome){atHome=true;fromHome=false;}
    render();try{window.scrollTo({top:0});}catch(e){}};
  const hr=el("div","chiprow");hr.appendChild(back);
  const h=el("span",null,tr().place);h.style.cssText="font-family:var(--f-disp);font-size:1.15rem";
  hr.appendChild(h);host.appendChild(hr);
  viewPlacementBody();
}
function viewPlacementBody(){
  if(!plQ){
    const c=el("div","card");
    c.appendChild(el("div","note",tr().placeSub));
    const go=el("button","btn",tr().placeGo);go.type="button";
    go.style.marginTop="12px";
    go.onclick=()=>{plBuild();render();};
    c.appendChild(go);host.appendChild(c);return;
  }
  /* and again if he falls back. Confirming only the level he first lands on
     leaves the one below it unchecked - he can guess his way to level 3, fail
     the question that confirms it, drop to level 2, and level 2 was itself a
     single guess that nothing ever asked about. The level that counts moves
     when he drops, so the confirming round follows it down. Three rounds at
     the most; a boy guessing wildly reaches the bottom long before that. */
  while(plIdx>=plQ.length&&plConfirmed<3){
    plConfirmed++;
    const more=plConfirm();
    if(!more.length)break;
    plQ=plQ.concat(more);
  }
  const pr=el("div","prog");const pb=el("i");pb.style.width=(100*plIdx/plQ.length)+"%";
  pr.appendChild(pb);host.appendChild(pr);
  const meta=el("div","pmeta");
  meta.appendChild(el("span",null,Math.min(plIdx+1,plQ.length)+" "+tr().of+" "+plQ.length));
  /* no running score here. The check does not mark him - it only looks for
     where he starts - and a boy who has just been added does not need a
     tally of what he got wrong sitting over every question. */
  host.appendChild(meta);

  if(plIdx>=plQ.length){
    /* reaching the end is what places him, not pressing the button. He used
       to be able to finish the whole check, press צוריק, and find the door
       still standing on the home screen as though he had never taken it. */
    if(rec&&!rec.guest&&!rec.placed){rec.placed=today();queueSave();}
    const c=el("div","card");const box=el("div","gover");
    box.appendChild(el("div","lbl",tr().plStart));
    const list=el("div");list.style.cssText="margin:12px 0 14px;text-align:start";
    plRows().forEach(r=>{
      const row=el("div");
      row.style.cssText="display:flex;justify-content:space-between;align-items:center;"
        +"gap:10px;padding:9px 12px;border:1px solid var(--line);border-radius:12px;"
        +"background:var(--panel2);margin-top:8px";
      const a=el("span",null,r.lab);a.style.cssText="font-weight:600";
      const b=el("span",null,tr().placeRes+" "+r.n);
      b.style.cssText="color:var(--good);font-weight:700;white-space:nowrap";
      row.appendChild(a);row.appendChild(b);list.appendChild(row);});
    box.appendChild(list);
    /* the check reports on all five tracks, so the button sets all five -
       every one of them to the level it found, so the whole program is
       tuned to this boy in one tap */
    const use=el("button","btn",tr().placeUse);use.type="button";
    use.onclick=()=>{
      const lw=plLevelOf("words"),lr=plLevelOf("shoresh"),la=plLevelOf("affix"),
            lv=plLevelOf("verb"),lb=plLevelOf("binyan");
      const upto=n=>{const o=[];for(let k=0;k<=n;k++)o.push(k);return o;};
      /* Choosing which levels to drill is not the same as opening them.
         The high-water mark goes on his record too, or he walks out of the
         check and the program still starts him at level 1. It has to go on
         first: the binyan and affix lists are poured out of it. */
      if(rec&&!rec.guest){
        if(!rec.unl||typeof rec.unl!=="object")rec.unl={};
        const up=(k,v)=>{rec.unl[k]=Math.max(rec.unl[k]||0,Math.max(0,v));};
        up("words",lw);up("roots",lr);up("affix",la);up("cells",lv);up("binyan",lb);
        rec.placed=today();
        queueSave();
      }
      vsSel=upto(lw);
      shSel=upto(lr);
      aLvl=upto(la);lsSet("asel",aLvl);syncAfx();
      gLvl=upto(lv);lsSet("gsel",gLvl);syncVg();
      vtSel=lv>=2?[0,1,2]:[0,1];
      bLvl=upto(lb);lsSet("bsel",bLvl);syncBinPick();
      dq=null;vq=null;bq=null;
      fq=null;mq=null;aq=null;plQ=null;subView=null;
      if(fromHome){atHome=true;fromHome=false;view=1;}
      else view=1;
      render();try{window.scrollTo({top:0});}catch(e){}
    };
    const ag=el("button","btn ghost",tr().placeAgain);ag.type="button";
    ag.onclick=()=>{plBuild();render();};
    const row=el("div","row");row.style.cssText="justify-content:center;gap:8px;margin-top:4px";
    row.appendChild(use);row.appendChild(ag);box.appendChild(row);
    c.appendChild(box);host.appendChild(c);return;
  }
  const q=plQ[plIdx],c=el("div","card");
  if(plIdx>=plBase){
    const n=el("div","note");n.style.textAlign="center";
    n.textContent=tr().placeMore;c.appendChild(n);}
  const lab=el("div","q");lab.style.textAlign="center";
  lab.textContent={words:tr().secWords,shoresh:tr().secShoresh,affix:tr().tpAffix,
                   verb:tr().secVerb,binyan:tr().secBin}[q.sec]||"";
  c.appendChild(lab);
  c.appendChild(el("div","bigq",q.q));
  const box=el("div","bcopts");
  q.opts.forEach(o=>{
    const b=el("button","bcopt",o);b.type="button";
    b.onclick=()=>{
      if(plPick)return;
      plPick=o;
      const ok=(o===q.right);
      if(plSec[q.sec]){plSec[q.sec][1]++;if(ok)plSec[q.sec][0]++;}
      if(plHits[q.sec]){
        if(ok)plHits[q.sec][q.lvl]=(plHits[q.sec][q.lvl]||0)+1;
        else plHits[q.sec][q.lvl]=plHits[q.sec][q.lvl]||0;
      }
      if(plSeen[q.sec])plSeen[q.sec][q.lvl]=(plSeen[q.sec][q.lvl]||0)+1;
      if(ok){plRight++;sGood();}else sBad();
      b.className="bcopt "+(ok?"ok":"no");
      if(!ok)[].forEach.call(box.children,x=>{if(x.textContent===q.right)x.className="bcopt ok";});
      setTimeout(()=>{plIdx++;plPick=null;render();},ok?420:950);
    };
    box.appendChild(b);});
  c.appendChild(box);host.appendChild(c);
}

