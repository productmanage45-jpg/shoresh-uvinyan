"use strict";
/* ---------- the colours ----------
   These used to be a prize: seven looks, opening at 5,000 to 100,000 points.
   His call, 2026-12-10: unlocking a colour is not a reason for a boy to do
   another twenty questions. So they are not a prize any more - they are a
   free choice, all seven open from the first day, and they live in settings
   beside the language and the sound.

   The four letter colours - shoresh green, shimush orange, eisan gold, added
   violet - are not touched by any of them. A boy learns to read by those. */
const SKINS=[
 {id:"",      he:"דער געוויינטלעכער",en:"The usual one",c:["#5B3DF5","#F1EEFB","#FFFFFF"]},
 {id:"vald",  he:"וואַלד",            en:"Forest",       c:["#0E7A52","#EAF4EE","#FFFFFF"]},
 {id:"yam",   he:"ים",                en:"Sea",          c:["#1162B8","#E8F1FB","#FFFFFF"]},
 {id:"midbar",he:"מדבר",              en:"Desert",       c:["#9A6413","#F7F0E2","#FFFDF8"]},
 {id:"shkie", he:"שקיעה",             en:"Sunset",       c:["#C03A4E","#FBEDEC","#FFFFFF"]},
 {id:"nacht", he:"נאַכט",              en:"Night",        c:["#7AA2FF","#0E1222","#19203A"]},
 {id:"gold",  he:"גאָלד",              en:"Gold",         c:["#9C7A08","#FAF4E1","#FFFDF6"]}
];
function nFmt(n){const s2=String(n|0),o=[];
  for(let i=s2.length;i>0;i-=3)o.unshift(s2.slice(Math.max(0,i-3),i));
  return o.join(",");}
function skinNow(){return (rec&&rec.skin)||"";}
function applySkin(){
  try{const id=skinNow();
    if(id)document.documentElement.setAttribute("data-skin",id);
    else document.documentElement.removeAttribute("data-skin");}catch(e){}
}
function skinSwatch(s2,cls){
  const w=el("div",cls||"pzsw");
  [s2.c[0],s2.c[1],s2.c[2]].forEach(col=>{const i=el("i");i.style.background=col;w.appendChild(i);});
  return w;
}
function myPts(){return rec?(rec.pts||0):0;}
/* the row of colours, for the settings sheet */
function skinPicker(){
  const g=el("div","pzgrid");
  const cur=skinNow();
  SKINS.forEach(s2=>{
    const on=(s2.id===cur);
    const row=el("button","pz"+(on?" on":""));row.type="button";
    row.appendChild(skinSwatch(s2));
    const mid=el("div");mid.style.cssText="flex:1 1 auto;min-width:0;text-align:start";
    mid.appendChild(el("div","pznm",lang==="yi"?s2.he:s2.en));
    row.appendChild(mid);
    if(on){const t=el("div","pzgo");t.textContent="✓";
      t.style.cssText="margin-inline-start:auto;font-weight:800;color:var(--accent)";
      row.appendChild(t);}
    row.onclick=()=>{if(rec&&!rec.guest){rec.skin=s2.id;queueSave();}
      else{try{lsSet("skin",s2.id);}catch(e){}}
      applySkin();openSettings();};
    g.appendChild(row);});
  return g;
}
/* ---------- the medal case ----------
   One screen, one kind of thing to collect. The library of seforim and the
   seven titles are gone with the colour prize: three ladders all reading off
   the same points number were the same prize three times over, and all three
   were far away. What is here instead is 65 medals in six families, every one
   of them carrying its own number. */
function viewPrizes(){ subView="badges"; viewBadges(); }
function viewBadges(){
  const back=el("button","btn ghost",tr().homeBack);back.type="button";
  back.onclick=()=>{subView=null;atHome=true;fromHome=false;render();try{window.scrollTo({top:0});}catch(e){}};
  const hr=el("div","chiprow");hr.appendChild(back);
  const h=el("span",null,tr().badges);h.style.cssText="font-family:var(--f-disp);font-size:1.15rem";
  hr.appendChild(h);
  host.appendChild(hr);

  const n=el("div","note",medCount(rec)+" / "+MEDALS.length);
  n.style.cssText="margin-top:2px;direction:ltr;unicode-bidi:isolate;text-align:start";
  host.appendChild(n);

  /* the one he is closest to, first and big - the screen opens on what is
     nearly his, not on a wall of things he has not got */
  const nx=rec?medNext(rec):null;
  if(nx){
    const md=nx.m,cur=Math.min(nx.cur,md.n),left=md.n-cur;
    const c=el("div","mnext");
    c.style.setProperty("--mf",'var(--mf-'+md.f+')');
    c.appendChild(medDisc(md,false,62));
    const t=el("div","mct");
    t.appendChild(el("div","mnl",tr().mdNext));
    t.appendChild(el("div","mcn",lang==="yi"?md.he:md.en));
    const b=el("div","mbar");const f=el("i");
    f.style.width=Math.round(100*cur/md.n)+"%";b.appendChild(f);t.appendChild(b);
    t.appendChild(el("div","mcd",tr().mdSoon.replace("{n}",nFmt(left))));
    c.appendChild(t);
    host.appendChild(c);
  }
  /* his own record, which is the one number in the program that can only ever
     go up and that he is competing with nobody but himself over */
  if(rec){
    const r2=el("div","mrec");
    r2.appendChild(el("span","mrl",tr().mdRec));
    const v=el("span","mrv");v.textContent=nFmt(rec.bestStreak||0)+" "+tr().streak;
    r2.appendChild(v);
    const now=el("span","mrn");now.textContent=tr().mdNow.replace("{n}",nFmt(rec.streak||0));
    r2.appendChild(now);
    host.appendChild(r2);
  }
  host.appendChild(badgeWall());
}
function viewReport(){
  /* Redesigned (his call, 2026-12-22): a header with the boy's name, four
     clear numbers, where he holds in each section, and then one card per
     section in the Learn row's order - what needs work first, with a small
     meter, and what he knows as chips that fold away when there are many. */
  const yi=lang==="yi";
  host.appendChild(learnerBar());
  const r=reportRows(),LAB=CATLAB();

  /* ---- header ---- */
  const hd=el("div","rp-hero");
  const top=el("div","rp-top");
  const back=el("button","rp-back",tr().repBack);back.type="button";
  back.onclick=()=>{subView=null;render();};
  top.appendChild(back);
  const dl=el("button","rp-pdf",tr().repPdf);dl.type="button";
  const base=(rec.name||"talmid").replace(/[\\/:*?"<>|]/g,"").trim()||"talmid";
  dl.onclick=async()=>{
    const was=dl.textContent;
    dl.disabled=true;dl.textContent=tr().repMaking;
    let d=null;
    try{ d=await claude.use("downloads"); }catch(e){}
    if(!d){dl.textContent=tr().repNo;return;}
    const give=async(data,ext)=>{
      await d.save({filename:base+"."+ext,data:data});
      dl.textContent=tr().repSaved;
      setTimeout(()=>{dl.disabled=false;dl.textContent=was;},2400);
    };
    try{ const blob=await reportPDF(); await give(blob,"pdf"); }
    catch(e){
      if(e&&e.code==="declined"){dl.disabled=false;dl.textContent=was;return;}
      try{ await give(await reportPrint(),"html"); }
      catch(e2){
        if(e2&&e2.code==="declined"){dl.disabled=false;dl.textContent=was;return;}
        dl.textContent=tr().repNo;
      }
    }
  };
  top.appendChild(dl);hd.appendChild(top);
  hd.appendChild(el("div","rp-eye",tr().report));
  hd.appendChild(el("div","rp-name",rec.name||""));
  const meta=el("div","rp-meta");
  meta.appendChild(el("span",null,new Date().toLocaleDateString(yi?"he-IL":"en-US",{year:"numeric",month:"long",day:"numeric"})));
  const mc=medCount(rec);
  if(mc)meta.appendChild(el("span","rp-pill","★ "+mc+" "+tr().badges));
  hd.appendChild(meta);
  host.appendChild(hd);

  /* ---- four numbers ---- */
  const P_OK="M9.6 16.2L5.4 12 4 13.4l5.6 5.6 12-12L20.2 5.6z";
  const P_WORK="M12 2a10 10 0 100 20 10 10 0 000-20zm1 5v6h-2V7zm0 8v2h-2v-2z";
  const P_DUE="M12 4V1L7.5 5.5 12 10V7a5 5 0 11-5 5H5a7 7 0 107-7z";
  const P_RUN="M13.5.7s.7 2.6.7 4.7c0 2-1.3 3.6-3.3 3.6S7.5 7.4 7.5 5.4l.03-.36C5.5 7.4 4.3 10.5 4.3 13.8a7.7 7.7 0 0015.4 0C19.7 8.4 17.1 3.6 13.5.7z";
  const st=el("div","rp-stats");
  [[r.knows.length,tr().repKnows,"ok",P_OK],[r.needs.length,tr().repNeeds,"work",P_WORK],
   [dueTotal(),tr().dueLab,"due",P_DUE],[rec.bestStreak||0,tr().stBest,"run",P_RUN]].forEach(x=>{
    const c=el("div","rp-stat "+x[2]);
    const ic=el("span","rp-sic");ic.appendChild(svg(x[3]));c.appendChild(ic);
    c.appendChild(el("b",null,nFmt(x[0])));
    c.appendChild(el("span","rp-slab",x[1]));
    st.appendChild(c);});
  host.appendChild(st);

  /* ---- where he holds ---- */
  host.appendChild(el("h2","rp-h2",tr().repWhere));
  const lw=el("div","rp-card rp-ladders");
  r.ladders.forEach(L=>{
    const row=el("div","rp-lrow");
    const bd=BANDS[L.v];
    const ic=el("span","rp-lic");if(bd){ic.style.background=bd.g;ic.appendChild(svg(bd.icon));}
    row.appendChild(ic);
    const mid=el("div","rp-lmid");
    const ln=el("div","rp-lname");ln.appendChild(el("span",null,L.n));
    ln.appendChild(el("span","rp-lat",tr().lvlOf.replace("{a}",L.at).replace("{b}",L.of)));
    mid.appendChild(ln);
    const bar=el("div","rp-bar");const fi=el("i");
    fi.style.width=Math.max(L.done?4:0,Math.round(100*L.done/L.of))+"%";
    if(bd)fi.style.background=bd.g;
    bar.appendChild(fi);mid.appendChild(bar);
    mid.appendChild(el("div","rp-lsub",yi?(L.done+" פון "+L.of+" לעוועלס געענדיגט"):(L.done+" of "+L.of+" levels finished")));
    row.appendChild(mid);
    lw.appendChild(row);});
  host.appendChild(lw);

  /* ---- one card per section ---- */
  host.appendChild(el("h2","rp-h2",yi?"יעדער טייל":"Section by section"));
  const grid=el("div","rp-secs");
  let any=false;
  REPSEC.forEach(S=>{
    const kn=[],nw=[];
    S.cats.forEach(c=>{(r.kSec[c]||[]).forEach(x=>kn.push(x));(r.bySec[c]||[]).forEach(x=>nw.push(x));});
    if(!kn.length&&!nw.length)return;
    any=true;
    nw.sort((x,y)=>(x.c/x.a)-(y.c/y.a));
    const bd=BANDS[S.v];
    const card=el("div","rp-sec");
    if(bd){card.style.setProperty("--sg",bd.g);card.style.setProperty("--sink",bandInk(S.v));
      card.style.setProperty("--stint",bandTint(S.v));card.style.setProperty("--swash",bandWash(S.v));}
    const h=el("div","rp-sech");
    const ic=el("span","rp-lic");if(bd){ic.style.background=bd.g;ic.appendChild(svg(bd.icon));}
    h.appendChild(ic);
    h.appendChild(el("span","rp-secn",repSecName(S.v)));
    const cnt=el("span","rp-secc");
    cnt.appendChild(el("span","ok",kn.length+" "+(yi?"קען":"known")));
    if(nw.length)cnt.appendChild(el("span","work",nw.length+" "+(yi?"דאַרף אַרבעט":"to work on")));
    h.appendChild(cnt);card.appendChild(h);
    const body=el("div","rp-secb");
    if(nw.length){
      body.appendChild(el("div","rp-sub work",tr().repNeeds));
      const ul=el("div","rp-needs");
      /* the weakest first, eight at a time */
      const NL=8;
      const drawN=(all)=>{ul.textContent="";
        nw.slice(0,all?nw.length:NL).forEach(x=>{
          const row=el("div","rp-need");
          const n=el("span","rp-nn");n.innerHTML=hebIsolate(String(x.n));row.appendChild(n);
          const m=el("span","rp-meter");const mi=el("i");mi.style.width=Math.round(100*x.c/Math.max(1,x.a))+"%";
          m.appendChild(mi);row.appendChild(m);
          row.appendChild(el("span","rp-sc",x.c+"/"+x.a));
          ul.appendChild(row);});
        if(nw.length>NL){const mb=el("button","rp-more",all?(yi?"ווייניקער":"Show less"):(yi?("אַלע "+nw.length):("Show all "+nw.length)));
          mb.type="button";mb.style.alignSelf="flex-start";mb.onclick=()=>drawN(!all);ul.appendChild(mb);}};
      drawN(false);
      body.appendChild(ul);
    }
    if(kn.length){
      body.appendChild(el("div","rp-sub ok",tr().repKnows));
      const wrap=el("div","rp-chips");
      const LIM=18;
      const draw=(all)=>{wrap.textContent="";
        kn.slice(0,all?kn.length:LIM).forEach(x=>{const c=el("span","rp-chip");c.innerHTML=hebIsolate(String(x.n));wrap.appendChild(c);});
        if(kn.length>LIM){const mb=el("button","rp-more",all?(yi?"ווייניקער":"Show less"):(yi?("אַלע "+kn.length):("Show all "+kn.length)));
          mb.type="button";mb.onclick=()=>draw(!all);wrap.appendChild(mb);}};
      draw(false);body.appendChild(wrap);
    }
    card.appendChild(body);grid.appendChild(card);
  });
  if(!any){const e=el("div","rp-card rp-empty",yi?"ער האָט נאָך נישט אָנגעהויבן — דער באַריכט וועט זיך אָנפילן ווי ער לערנט.":"Nothing yet - the report fills in as he learns.");grid.appendChild(e);}
  host.appendChild(grid);

  if(r.parked.length){
    host.appendChild(el("h2","rp-h2",tr().repParked));
    const pc=el("div","rp-card");const wrap=el("div","rp-chips");
    r.parked.forEach(w=>{const c=el("span","rp-chip park");
      c.appendChild(el("b",null,w.t));c.appendChild(document.createTextNode(" · "+teitch(w)));wrap.appendChild(c);});
    pc.appendChild(wrap);host.appendChild(pc);}
}

/* ---------- render ---------- */
function oops(where,e){
  try{
    let box=document.getElementById("oops");
    if(!box){box=document.createElement("div");box.id="oops";document.body.appendChild(box);}
    const b=document.createElement("button");b.type="button";b.textContent="\u2715";
    b.onclick=()=>box.remove();
    box.innerHTML="";
    if(FX.plain){
      /* a boy cannot do anything with a stack trace. He gets one plain line
         and a way on; the details stay behind a tap for whoever fixes it. */
      const t=document.createElement("b");
      t.textContent=lang==="yi"?"אופּס! עפּעס האָט נישט געאַרבעט.":"Oops! Something didn't work.";
      box.appendChild(b);box.appendChild(t);
      box.appendChild(document.createTextNode(lang==="yi"?" דריק אויף אַ טאַב און פּרוביר נאָכאַמאָל.":" Tap a tab and try again."));
      const det=document.createElement("details");det.style.cssText="margin-top:6px;font-size:.8em;opacity:.8";
      const su=document.createElement("summary");su.textContent=lang==="yi"?"פּרטים (פאַר דעם מלמד)":"Details (for the teacher)";
      det.appendChild(su);det.appendChild(document.createTextNode(where+": "+String((e&&e.message)||e)));
      box.appendChild(det);return;
    }
    const t=document.createElement("b");t.textContent="Something broke in "+where;
    box.appendChild(b);box.appendChild(t);
    box.appendChild(document.createTextNode(String((e&&e.message)||e)+
      ((e&&e.stack)?(" \u2014 "+String(e.stack).split("\n")[1]||""):"")));
  }catch(x){}
}
window.addEventListener("error",ev=>oops("the page",ev.error||ev.message));
window.addEventListener("unhandledrejection",ev=>oops("a background task",ev.reason));


/* He ran all 106 and then wanted the nine he had skipped, and there was no
   way back to just those. A filter now sits over the walk: Back and the
   answer buttons move inside it, the header counts inside it, and the list
   shows only those rows. Answering one drops it out of the set, so the pile
   shrinks as he clears it. */


/* The four corner buttons were given their tooltips once, in the block that
   built each of them, so switching to English left them in Yiddish for the
   rest of the session. They are re-labelled on every draw instead. */
function tipBtns(){
  const set=(id,txt)=>{const b=$(id);if(!b||!txt)return;
    b.setAttribute("title",txt);b.setAttribute("aria-label",txt);};
  set("#homebtn",tr().homeBack);
  set("#setbtn",tr().settings);
  set("#fsbtn",tr().fsLbl);
  set("#guidebtn",lang==="yi"?"מדריך":"Guide");
  const gb=$("#guidebtn"); if(gb)gb.classList.toggle("new",!lsGet("guided"));
  const sb=$("#sndbtn");
  if(sb){const t=sndOn?tr().sndOn:tr().sndOff;
    sb.setAttribute("title",tr().sSnd+": "+t);sb.setAttribute("aria-label",tr().sSnd+": "+t);}
}
/* "\u05d7\u05d6\u05e8 \u05d0\u05d5\u05d9\u05e3 \u05d5\u05d5\u05d0\u05b8\u05e1 \u05d0\u05d9\u05d6 \u05e9\u05d5\u05d5\u05d0\u05b7\u05da" used to mean words and nothing
   else, three times over. It now walks every section he has opened, one short
   round each, and only the items that are actually shaky. */
let revPlan=null, revAt=-1, revR=0, revT=0;
/* A boy who has opened nothing but קל was still counted as shaky on הפעיל,
   because a placement check or a game had once asked him. Nothing he has not
   opened yet is his to be behind on, so every section is cut to his levels. */
function revWeakIds(v){
  const out=[];
  if(v===1){ openWords().forEach(w=>{if(isHardWord(w))out.push("w_"+w.k);}); }
  else if(v===2){
    const cap=unlockedUpTo(SHSETS,st=>st.roots.map(r=>"r_"+r)),open={};
    SHSETS.forEach((st,i)=>{if(i<=cap)st.roots.forEach(r=>open["r_"+r]=1);});
    SKILLS.forEach(s2=>{if(s2.cat==="roots"&&open[s2.id]&&skWeak(s2.id))out.push(s2.id);}); }
  else if(v===V_AFFIX){
    const cap=unlockedUpTo(ASETS,aIdsOf);
    const inOpen=a=>AGROUPS.some((g,gi)=>gi<=cap&&g.f(a));
    AFFIX.forEach(a=>{if(!a.nd&&inOpen(a)&&skWeak(a.id))out.push(a.id);}); }
  else if(v===3){ SKILLS.forEach(s2=>{if(s2.cat==="cells"&&skWeak(s2.id))out.push(s2.id);}); }
  else if(v===4){ syncBinPick();
    BIDS.forEach(b=>{if(binPick.indexOf(b)>=0&&skWeak("b_"+b))out.push("b_"+b);}); }
  return out;
}
function revLabel(v){
  return v===1?tr().tpWords:v===2?tr().tpShoresh:v===V_AFFIX?tr().tpAffix
        :v===3?tr().tpVerb:tr().tpBin;
}
function revSetup(v){
  view=v;
  if(v===1){ vwMode="quiz";vwReview=true;buildMq(false); return mq&&mq.length; }
  if(v===2){ dScope="all";buildQueue();
    if(dq)dq=dq.filter(pr=>skillTags(pr[0],pr[1]).some(skWeak));
    dIdx=0;dStep=0;dSel=[];dOpts=null;dAns=null;dShown=false;dRight=0;dTotal=0;
    return dq&&dq.length; }
  if(v===V_AFFIX){ aMode="afd";buildAq();
    if(aq)aq=aq.filter(x=>skWeak(AFFIX[x.i].id));
    aIdx=0;aSel=null;aTap=[];aShown=false;aRight=0;aTotal=0;
    return aq&&aq.length; }
  if(v===3){ vMode="drill";buildVq();
    if(vq)vq=vq.filter(x=>{const f=VERBS[x[0]];const ms=matchesFor(f,x[1]);
      return ms.some(m=>skWeak(cellKey(GROUPS[m[0]].id,TENSES[m[1]].id,m[2])));});
    vIdx=0;vStep=0;vPick=[null,null,null];vTmp=[null,null,null];vShown=false;vRight=0;vTotal=0;
    return vq&&vq.length; }
  if(v===4){ bMode="drill";buildBq();
    if(bq)bq=bq.filter(x=>skWeak("b_"+(x.kind==="mean"?x.r.b:x.b)));
    bIdx=0;bSel=null;bShown=false;bRight=0;bTotal=0;
    return bq&&bq.length; }
  return 0;
}
function revStart(){
  const order=[1,2,V_AFFIX,3,4];
  revPlan=order.filter(v=>revWeakIds(v).length>0);
  revAt=-1;revR=0;revT=0;
  if(!revPlan.length){revPlan=null;return false;}
  return revNext();
}
/* each round is short on purpose - five sections of twenty would be an hour */
const REVCAP=8;
function revNext(){
  if(!revPlan)return false;
  for(revAt++;revAt<revPlan.length;revAt++){
    const v=revPlan[revAt];
    if(!revSetup(v))continue;
    if(v===1&&mq&&mq.length>REVCAP)mq=mq.slice(0,REVCAP);
    if(v===2&&dq&&dq.length>REVCAP)dq=dq.slice(0,REVCAP);
    if(v===V_AFFIX&&aq&&aq.length>REVCAP)aq=aq.slice(0,REVCAP);
    if(v===3&&vq&&vq.length>REVCAP)vq=vq.slice(0,REVCAP);
    if(v===4&&bq&&bq.length>REVCAP)bq=bq.slice(0,REVCAP);
    lessonOn=true;render();return true;
  }
  revPlan=null;revAt=-1;return false;
}
function revMore(){ return !!(revPlan&&revAt+1<revPlan.length); }
function revNextLabel(){ return revMore()?revLabel(revPlan[revAt+1]):""; }
/* The bar sat on top of the very button a step told him to press, and there
   was nothing below to scroll to. Two things fix it: a real block at the end
   of the screen so the page CAN scroll past the bar, and a nudge when the
   screen's own buttons have already ended up underneath it. */
/* every step, with where he is and what he said about each - so "go back to
   the one about the tree" is one tap, not forty presses of Back */
/* the browser's own dictation, where this viewer is offered it */

/* bring down whatever was written from another browser, once the store is up */


let medSeeded="";
/* Everything he had already done before the medals were rebuilt counts, but
   it must not arrive as thirty pop-ups on his next right answer. The first
   time a talmid is drawn, whatever he has already reached is written straight
   into rec.md with nothing shown. */
function medSeed(){
  if(!rec||rec.guest)return;
  if(medSeeded===rec.id)return;
  medSeeded=rec.id;
  if(medMove(rec))queueSave();
  if(!rec.md){rec.md={};
    MEDALS.forEach(m=>{if(mCur(rec,m.m)>=m.n)rec.md[m.id]=today();});
    queueSave();
  }else{medSweep();}
}
function render(){
  if(!tabOpen(view))view=1;
  {const ti=document.getElementById("topin");if(ti)ti.setAttribute("dir",tr().dir);}
  try{if(rec&&!rec.guest&&lvCredit(rec)>0){medSweep().forEach(m=>{rec.md[m.id]="lc";});queueSave();}}catch(e){}
  medSeed();
  applySkin();
  try{ render_(); gameScene(); calmOpts(); emphNot(); maybeGuide(); tipBtns(); medFlush(); if(typeof backSync==="function")backSync(); }catch(e){ oops("drawing the screen",e); throw e; }
}
/* MY COPY: the answers used to fly in again on EVERY redraw - so tapping a
   choice made all of them vanish and come back. They now fly in only when the
   question itself is new; a redraw of the same question leaves them still. */
/* MY COPY: in "tap the letters that are NOT part of the shoresh" the word
   that flips the question has to jump out: NOT underlined in caps, and in
   Yiddish (no capitals in אלף-בית) נישט underlined and bold. */
function emphNot(){
  try{
    const want=tr().qRoot;
    host.querySelectorAll(".q").forEach(q=>{
      if(q.textContent!==want||q.querySelector(".qnot"))return;
      const w=lang==="yi"?"נישט":"not", i=want.indexOf(" "+w+" ");
      if(i<0)return;
      q.textContent="";
      q.appendChild(document.createTextNode(want.slice(0,i+1)));
      const b=el("span","qnot",lang==="yi"?w:"NOT");q.appendChild(b);
      q.appendChild(document.createTextNode(want.slice(i+1+w.length)));
    });
  }catch(e){}
}
/* GAME ART: which painted world sits behind the screen */
const ART="";
function gameScene(){try{
  let g="";
  if(typeof V_GAMES!=="undefined"&&view===V_GAMES)g=gSel||"shelf";
  if(view===0&&gSel==="pasuk")g="pasuk";
  if(document.body.getAttribute("data-game")!==g)document.body.setAttribute("data-game",g);
}catch(e){}}
let calmSig="";
function calmOpts(){
  try{
    const opts=host.querySelectorAll(".optbtn");
    if(!opts.length){calmSig="";return;}
    const parts=[view,subView||"",String((document.querySelector(".lct")||{}).textContent||"").split("/")[0]];
    host.querySelectorAll(".q,.bigword,.tapword,.bigq,.sword,.vf").forEach(e=>parts.push(e.textContent));
    opts.forEach(b=>parts.push(b.textContent));
    const sig=parts.join("|");
    if(sig===calmSig)opts.forEach(b=>b.classList.add("still"));
    calmSig=sig;
  }catch(e){}
}
/* anything a game held back gets its moment as soon as the game is over */
function medFlush(){
  if(medHold())return;
  if(document.getElementById("mwscrim"))return;
  if(medQ.length){const m=medQ.shift();medShow(m);return;}
  if(rec&&!rec.guest&&sessDone()&&!sessLoad().shown)sessShow();
}
function render_(){
  buildTabs();
  document.body.classList.remove("nx-on","nx-panel");
  /* "inside a section" = not on the home screen, where the title belongs */
  document.body.classList.toggle("insec",!(atHome&&rec)&&subView!=="place");
  host.innerHTML="";
  if(subView==="prizes"){viewPrizes();return;}
  /* in from an emailed link: a new password first, and nothing else */
  if(window.SHORESH_AUTH&&SHORESH_AUTH.pwMust&&authReady){viewNx();return;}
  if(subView==="account"){document.body.classList.toggle("welcoming",!welcomed);viewAccount();return;}
  const welc=!welcomed&&(!booting||nxShown())&&!lessonOn&&subView!=="place";
  document.body.classList.toggle("welcoming",welc);
  if(welc){document.body.classList.remove("insec");
    if(nxShown())viewNx();
    else if(subView==="teacher"&&teacherOK&&authReady&&(!AUTH.configured||!AUTH.pwSet||!AUTH.pwSet()||classOK))viewTeacher();
    else if(subView==="tlogin")viewTLogin();
    else viewWelcome();
    return;}
  /* The first time a boy comes in, before he can look around, the "where
     am I holding" test stands over the whole program: no tabs, no home, no
     tour. He can say "not now", and then it waits on the home screen as a
     door. Once he has finished it or skipped it, it never forces itself
     again. His call, 2026-12-22. */
  const plForce=placeDue();
  if(plForce&&subView!=="place"){
    if(G&&typeof gStop==="function"){gStop();gSel=null;}
    lessonOn=false;subView="place";
  }
  document.body.classList.toggle("placing",plForce&&subView==="place");
  if(subView==="place")viewPlacement();
  else if(subView==="badges"&&rec)viewBadges();
  else if(subView==="report"&&rec)viewReport();
  else if(atHome&&rec)viewHome();
  else {
    /* the rail rides on top of whatever he is working on, and it talks about
       the part he is in: a shoresh drill shows the next shoresh medal, not
       the next points one. The mastery tab is left alone - the whole wall is
       already on it - and so are the kloolim. */
    const fams=railFams();
    /* not while a game is actually running: a timed game has its own HUD and
       its own clock, and i22 is already about that screen being crowded into
       the top half. The rail is on the shelf, not on the board. */
    const inGame=(function(){try{
      return (view===5&&!!gSel)||(view===0&&gSel==="pasuk");
    }catch(e){return false;}})();
    /* FX.tabs: the row of the seven Learn sections leads the page, above
       the medal bar, so it reads as the second line of the tabs */
    if(FX.tabs&&!(booting&&!rec)){const lr=learnRow();if(lr)host.appendChild(lr);}
    if(fams&&!inGame){const r3=medRail(fams);if(r3)host.appendChild(r3);}
    /* i50: while the learner record is still loading, draw NO section at all.
       The first render runs synchronously, before the record exists, with the
       module default view=0 - which is now דער פסוק - so a boy reloading was
       shown a posuk he never asked for, with the loading line printed inside
       it, until store.init() and store.list() had all
       come back. Measured at 2,405ms in Yiddish and 2,459ms in English.
       The shell and the loading card below are what he sees instead.
       Invisible on a local copy, because claude.use returns null at once -
       bootflash.js stubs it to cost what it costs in the artifact.
       The kloolim are exempt: they need no record, which is why V_RULES is
       already carved out of the loading branch below. */
    if(!(booting&&!rec&&view!==V_RULES))
      [viewLearn,viewVocab,viewShoresh,viewVerb,viewBinyan,viewGames,viewMastery,viewRules,viewAffix,(typeof viewTrop==="function"?viewTrop:viewRules)][view]();
  }
  if(booting&&!rec&&view!==V_RULES){
    const w8=el("div","card");w8.style.marginTop="10px";
    w8.appendChild(el("div","note",tr().loading));
    host.insertBefore(w8,host.children[1]||null);
  }else if(!rec&&store.failed&&view!==V_RULES){
    const f=el("div","card");f.style.marginTop="10px";
    f.appendChild(el("div","note",tr().loadFail));
    const rb=el("button","btn",tr().retry);rb.type="button";
    rb.style.marginTop="10px";
    rb.onclick=async()=>{
      rb.disabled=true;
      try{ learners=(await store.list()).map(r=>ensure(migrate(r))); }catch(e){}
      const cur=lsGet("cur");
      if(cur){const h=learners.find(l=>l.id===cur);if(h)rec=h;}
      /* no stored choice means nobody has said who is sitting here. Picking
         learners[0] put a boy straight into someone else's points. */
      if(!rec&&learners.length===1&&lsGet("cur"))rec=learners[0];
      render();
    };
    f.appendChild(rb);
    host.insertBefore(f,host.children[1]||null);
  }else if(!rec&&view!==V_RULES&&!(view===V_GAMES&&gSel)){
    const f=el("div","card");f.style.marginTop="10px";
    f.appendChild(el("div","note",tr().nolearner));
    const inp=document.createElement("input");inp.type="text";inp.placeholder=tr().name;
    inp.style.cssText="font:inherit;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:var(--ink)";
    const b=el("button","btn",tr().add);b.type="button";
    const go=async()=>{const nm=(inp.value||"").trim();if(!nm)return;
      const r=await addLearner(nm); rec=r; lsSet("cur",r.id); render();};
    b.onclick=go;inp.onkeydown=(e)=>{if(e.key==="Enter")go();};
    const row=el("div","row");row.style.marginTop="8px";row.appendChild(inp);row.appendChild(b);
    f.appendChild(row);
    host.insertBefore(f,host.children[1]||null);
  }
  fbBandify();
  optsDir();
  lessonChrome();
  doJump();
}
/* Hebrew answer buttons run right to left in BOTH languages - in the English
   site a row of כ ל א י used to read left to right. His board, 2026-12-21.
   A row is Hebrew when every button has Hebrew letters and none has Latin. */
function optsDir(){
  const HE=/[\u05D0-\u05EA]/,LA=/[A-Za-z]/;
  Array.prototype.slice.call(document.querySelectorAll(".opts,.gopts,.mopts,.copts")).forEach(o=>{
    const bs=Array.prototype.slice.call(o.querySelectorAll("button"));
    if(!bs.length)return;
    const heb=bs.every(b=>{const t=b.textContent||"";return HE.test(t)&&!LA.test(t);});
    if(heb)o.setAttribute("dir","rtl");
  });
}
/* ---------- the lesson shell ----------
   A boy sitting down to a drill does not need the tabs, the learner picker,
   the level path and four lines of explanation above the question. So a drill
   can be opened: everything but the question goes away, the whole header
   becomes a cross and one fat bar, and the cross brings it all back. */
let lessonOn=false;
/* set before a render to land the screen on one fold instead of at the top */
let jumpTo=null;
function doJump(){
  if(!jumpTo)return;
  const k=jumpTo;jumpTo=null;
  setTimeout(()=>{try{
    const d=document.querySelector('.fold[data-k="'+k+'"]');
    if(d){d.open=true;d.scrollIntoView({behavior:"smooth",block:"start"});}
  }catch(e){}},60);
}
function lessonInfo(){
  /* "done" keeps the lesson shell up for the finishing screen, so the last
     thing he sees is the medal and not the pickers coming back */
  const at=(i,n,ok)=>({on:!!(ok&&n&&i<n),done:!!(ok&&n&&i>=n),i:Math.min(i,n),n:n});
  if(subView)return {on:false};   /* the placement check has its own screen */
  if(atHome)return {on:false};
  if(view===1&&vwMode==="quiz")return at(mIdx,mq?mq.length:0,!!mq);
  if(view===2)return at(dIdx,dq?dq.length:0,!!dq);
  if(view===V_AFFIX&&aMode==="afd")return at(aIdx,aq?aq.length:0,!!aq);
  if(view===3&&vMode==="drill")return at(vIdx,vq?vq.length:0,!!vq);
  if(view===4&&bMode==="drill")return at(bIdx,bq?bq.length:0,!!bq);
  if(typeof V_TROP!=="undefined"&&view===V_TROP&&tpMode==="drill")return at(tpIdx,tpQ?tpQ.length:0,!!tpQ);
  return {on:false};
}
function lessonChrome(){
  const info=lessonInfo();
  if(!info.on&&!info.done)lessonOn=false;
  const live=lessonOn&&(info.on||info.done);
  document.body.classList.toggle("lesson",live);
  document.body.classList.toggle("picking",info.on&&!live);
  const bar=$("#lessonbar");
  if(live){
    bar.setAttribute("dir",tr().dir);
    $("#lbarfill").style.width=(info.n?Math.round(100*info.i/info.n):0)+"%";
    $("#lct").textContent=info.i+"/"+info.n;
    /* The next medal, in the one place he is actually looking while he works.
       The rail on the section page says the same thing, but the drill takes
       the whole screen the moment he presses start, so until now the number
       that is supposed to pull him was never on screen while he answered.
       His call, 2026-12-10. No bar here - the drill has its own. */
    const chip=$("#lmed");
    if(chip){
      chip.textContent="";chip.hidden=true;
      const fams=railFams();
      if(rec&&!rec.guest&&fams){
        const nx=medNextFam(rec,fams)||medNext(rec);
        if(nx){
          const left=Math.max(0,nx.m.n-nx.cur);
          chip.hidden=false;
          chip.style.setProperty("--mf",'var(--mf-'+nx.m.f+')');
          chip.appendChild(el("i"));
          chip.appendChild(document.createTextNode(tr().mdMore.replace("{n}",nFmt(left))));
        }
      }
    }
    return;
  }
  if(!live&&fromHome){
    const bb=el("button","btn ghost homeback");bb.type="button";
    const ar=svg(P_ARROW);ar.setAttribute("fill","currentColor");
    if(lang==="yi")ar.style.transform="scaleX(-1)";
    bb.appendChild(ar);
    bb.appendChild(document.createTextNode(tr().homeBack));
    bb.onclick=goHome;
    host.insertBefore(bb,host.firstChild);
  }
  if(!info.on)return;
  /* not in it yet: this is the choosing screen, so the question itself is put
     away and one big button opens it */
  if(!host.querySelector(".card"))return;
  const go=el("button","btn lstart",tr().lsStart+" · "+(info.n-info.i)+" "+tr().lsLeft);
  go.type="button";
  go.onclick=()=>{lessonOn=true;render();window.scrollTo({top:0});};
  /* it used to be appended last, which on ווערטער and שורש put it below
     the whole bank - a boy had to scroll past everything to start working.
     It goes directly above the cards instead. */
  const firstCard=Array.prototype.filter.call(host.children,
    n=>n.classList.contains("card")||n.querySelector(".card"))[0];
  if(firstCard)host.insertBefore(go,firstCard); else host.appendChild(go);
}
(function(){
  const x=$("#lxbtn");
  x.appendChild(svg("M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"));
  x.onclick=()=>{if(fromHome)goHome();else{lessonOn=false;render();}};
})();
/* Once an answer is in, the verdict and the one button that moves on come off
   the card and ride up from the bottom of the screen in a coloured band - the
   boy's thumb is already down there, and a full-width green or red says how it
   went before he has read a word. It is applied after the view is drawn, so
   every drill gets it without each one having to know about it. */
const FB_YES="M9.6 16.2L5.4 12 4 13.4l5.6 5.6 12-12L20.2 5.6z";
const FB_NO="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z";
function fbBandify(){
  const old=host.parentNode&&host.parentNode.querySelector(".fbband");
  if(old)old.remove();
  const cards=host.querySelectorAll(".card");
  for(let n=0;n<cards.length;n++){
    const card=cards[n];
    if(!card.querySelector(".q"))continue;
    let nx=null;
    const kids=card.children;
    for(let i=kids.length-1;i>=0;i--){
      const k=kids[i];
      if(k.classList&&k.classList.contains("btn")){nx=k;break;}
    }
    if(!nx||nx.textContent.trim()!==tr().next)continue;
    const vd=card.querySelector(".verdict");
    /* .trw.bad: a wrong word tapped in the stop signs drill - without it the
       band said "Correct!" in green over a wrong answer */
    const ok=!(card.querySelector(".optbtn.bad")||card.querySelector(".lt.bad2")||
               card.querySelector(".trw.bad")||
               card.querySelector(".optbtn.miss")||card.querySelector(".lt.miss")||
               (vd&&vd.classList.contains("bad")));
    const band=el("div","fbband "+(ok?"good":"bad"));
    const inner=el("div","fbin");
    const head=el("div","fbhead");
    const ic=el("span","fbic");
    const v=svg(ok?FB_YES:FB_NO);v.setAttribute("fill","currentColor");
    ic.appendChild(v);head.appendChild(ic);
    head.appendChild(el("span","fbtx",(vd&&vd.textContent)||(ok?tr().correct:tr().wrong)));
    inner.appendChild(head);
    if(!ok){
      const answ=card.querySelector(".answ");
      let txt=answ?answ.textContent:"";
      /* only on a card with a single question - where three were asked at
         once, naming one answer would point at the wrong one */
      if(!txt&&card.querySelectorAll(".q").length===1){
        const good=card.querySelector(".optbtn.ok,.optbtn.miss");
        if(good)txt=(lang==="yi"?"דער ריכטיגער ענטפער: ":"The answer: ")+good.textContent.trim();}
      if(txt)inner.appendChild(el("div","fbans",txt));
      if(answ)answ.remove();
    }
    if(vd)vd.remove();
    nx.classList.add("fbbtn");
    inner.appendChild(nx);
    band.appendChild(inner);
    host.appendChild(el("div","fbspace"));
    host.appendChild(band);
    requestAnimationFrame(()=>{
      band.classList.add("up");
      /* slide the page just far enough that the band is not sitting on top of
         the word he is being asked about */
      try{
        const bottom=card.getBoundingClientRect().bottom;
        const need=bottom-(window.innerHeight-band.offsetHeight)+14;
        if(need>4)window.scrollBy({top:need,behavior:"smooth"});
      }catch(e){}
    });
    /* Pressing ווייטער after every single answer was a tap too many. The band
       says how it went and then moves on by itself - quickly when he is right,
       and slower when he is not, with longer answers given longer to read. A
       touch or a key anywhere calls it off and hands the button back, so a boy
       who is still looking at the answer is not pulled off it. */
    (function(){
      /* MY COPY: right = move on by itself after 2 s; wrong = no timer at
         all, he reads the answer and taps Next himself. */
      if(!ok)return;
      /* the stop signs explain every answer, so nothing moves on by itself
         there - his call, 2026-12-21 */
      if(typeof V_TROP!=="undefined"&&view===V_TROP)return;
      const wait=500;
      let live=true,t=0;
      const stop=()=>{if(!live)return;live=false;clearTimeout(t);
        document.removeEventListener("pointerdown",stop,true);
        document.removeEventListener("keydown",stop,true);};
      t=setTimeout(()=>{const b=nx;const on=band.isConnected;stop();if(on)b.click();},wait);
      document.addEventListener("pointerdown",stop,true);
      document.addEventListener("keydown",stop,true);
    })();
    break;
  }
}
/* a republish reloads every open view - hand the next one back where he was */
const HOT=(function(){try{return (window.claude&&claude.hot&&claude.hot.data)||{};}catch(e){return {};}})();
if(typeof HOT.view==="number"&&HOT.view>=0&&HOT.view<10)view=HOT.view;
if(HOT.lang==="yi"||HOT.lang==="en")lang=HOT.lang;
if(HOT.cur)lsSet("cur",HOT.cur);
try{
  if(window.claude&&claude.hot&&claude.hot.snapshot)
    claude.hot.snapshot(()=>({view:view,lang:lang,cur:rec&&rec.id,
                              vsSel:vsSel.slice(),gTopic:gTopic}));
}catch(e){}
render();
setTimeout(()=>{ if(booting){ booting=false; render(); } },10000);
(async function(){
  try{ await store.init(); }catch(e){}
  let list=[];
  try{ list=await store.list(); }catch(e){ list=[]; }
  /* newest first, so the record he used last is the one that survives */
  list.sort((a,b)=>String(b.updated||"").localeCompare(String(a.updated||"")));
  list=list.map(r=>ensure(migrate(r)));
  const absorbed={},keep=[],byName={};
  list.forEach(r=>{
    const k=(r.name||"").trim().toLowerCase();
    if(k&&byName[k]&&!acctOn()){ mergeRec(byName[k],r); absorbed[r.id]=byName[k].id; }
    else { if(k)byName[k]=r; keep.push(r); }
  });
  learners=keep;
  try{ await loadClassLv(); }catch(e){}
  if(store.db&&!store.failed&&store.needSync){
    for(const l of learners){ if(store.needSync[l.id]&&!absorbed[l.id]){ try{ await store.save(l); }catch(e){} } }
  }
  let cur=lsGet("cur");
  if(cur&&absorbed[cur])cur=absorbed[cur];
  if(cur){const f=learners.find(l=>l.id===cur);if(f)rec=f;}
  if(!rec&&learners.length&&lsGet("cur"))rec=learners[0];
  /* a boy signed in on his own goes straight to his own home screen */
  if(stuSession()){
    melamed=false;
    const me=learners.find(l=>l.id===SHORESH_AUTH.student);
    rec=me||null;
    if(me){welcomed=true;atHome=true;}
  }
  if(rec)lsSet("cur",rec.id);
  /* also when it came later than the ten seconds above */
  if(booting||(AUTH.configured&&!G)){ booting=false; render(); }
  const gone=Object.keys(absorbed);
  if(gone.length){
    const tg={}; gone.forEach(i=>tg[absorbed[i]]=1);
    for(const t of Object.keys(tg)){const r=learners.find(l=>l.id===t); if(r)await store.save(r);}
    for(const i of gone){ await store.drop(i); }
  }
})();
