"use strict";
/* ---------- sound, confetti, streak, stars, badges ---------- */
let sndOn = lsGet("snd")!==false;
let actx=null;
function beep(freq,dur,type,vol){
  if(!sndOn)return;
  try{
    if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==="suspended")actx.resume();
    const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime;
    o.type=type||"sine"; o.frequency.setValueAtTime(freq,t);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(vol||.14,t+.012);
    g.gain.exponentialRampToValueAtTime(.0001,t+(dur||.15));
    o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+(dur||.15)+.02);
  }catch(e){}
}
function sGood(){beep(660,.1,"triangle",.13);setTimeout(()=>beep(990,.16,"triangle",.12),85);}
function sBad(){beep(190,.2,"sine",.1);}
function sTick(){beep(1180,.05,"square",.05);}
function sWin(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.22,"triangle",.13),i*105));}
function sStart(){[440,587].forEach((f,i)=>setTimeout(()=>beep(f,.12,"triangle",.1),i*90));}

/* confetti */
let confCv=null,confCtx=null,confBits=[],confRAF=0;
const reduceMotion=()=>window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function confetti(n){
  if(reduceMotion())return;
  if(!confCv){
    confCv=document.createElement("canvas");confCv.id="confetti";
    document.body.appendChild(confCv);confCtx=confCv.getContext("2d");
  }
  const dpr=Math.min(window.devicePixelRatio||1,2);
  confCv.width=innerWidth*dpr;confCv.height=innerHeight*dpr;
  confCtx.setTransform(dpr,0,0,dpr,0,0);
  const cols=["#FFC32B","#2BB7F0","#E0398B","#0E9E6E","#7C4DD4","#E8622B"];
  for(let i=0;i<(n||46);i++)confBits.push({
    x:innerWidth*(.2+Math.random()*.6), y:innerHeight*.26+Math.random()*40,
    vx:(Math.random()-.5)*7, vy:-5-Math.random()*8,
    w:5+Math.random()*7, h:7+Math.random()*9,
    rot:Math.random()*6.3, vr:(Math.random()-.5)*.3,
    c:cols[(Math.random()*cols.length)|0], life:0});
  if(!confRAF)confRAF=requestAnimationFrame(confStep);
}
function confStep(){
  confCtx.clearRect(0,0,innerWidth,innerHeight);
  confBits=confBits.filter(b=>{
    b.vy+=.32;b.x+=b.vx;b.y+=b.vy;b.rot+=b.vr;b.life++;
    if(b.y>innerHeight+30||b.life>220)return false;
    confCtx.save();confCtx.translate(b.x,b.y);confCtx.rotate(b.rot);
    confCtx.fillStyle=b.c;confCtx.fillRect(-b.w/2,-b.h/2,b.w,b.h);confCtx.restore();
    return true;
  });
  if(confBits.length)confRAF=requestAnimationFrame(confStep);
  else{confRAF=0;confCtx.clearRect(0,0,innerWidth,innerHeight);}
}

/* svg bits */
function svg(d,cls,vb){
  const n=document.createElementNS("http://www.w3.org/2000/svg","svg");
  n.setAttribute("viewBox",vb||"0 0 24 24");if(cls)n.setAttribute("class",cls);
  n.setAttribute("fill","currentColor");n.setAttribute("aria-hidden","true");
  const p=document.createElementNS("http://www.w3.org/2000/svg","path");
  p.setAttribute("d",d);n.appendChild(p);return n;
}
const P_STAR="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9z";
const P_FLAME="M12 2c.4 3.1-1.3 4.3-2.6 5.7C8 9.2 7 10.6 7 13a5 5 0 0010 0c0-2-.8-3.5-1.8-4.8-.3 1-1 1.7-1.8 1.9.6-2.6-.3-5.5-1.4-8.1z";
const P_HEART="M12 20.3l-1.3-1.2C6 14.9 3.2 12.4 3.2 9.3A4.1 4.1 0 017.4 5.2c1.4 0 2.8.7 3.6 1.8l1 1.3 1-1.3a4.4 4.4 0 013.6-1.8 4.1 4.1 0 014.2 4.1c0 3.1-2.8 5.6-7.5 9.8z";
const P_TROPHY="M18 4h3v3a4 4 0 01-4 4h-.4A5 5 0 0113 14v2h3v3H8v-3h3v-2a5 5 0 01-3.6-3H7a4 4 0 01-4-4V4h3V3h12zM5 6v1a2 2 0 002 2V6zm12 3a2 2 0 002-2V6h-2z";
const P_CLOCK="M12 3a9 9 0 110 18 9 9 0 010-18zm1 4h-2v6l4.6 2.8 1-1.7-3.6-2.1z";
const P_BASKET="M5 9h14l-1.4 9.2A2 2 0 0115.6 20H8.4a2 2 0 01-2-1.8zm2.6-6.4l1.7 1-2 3.4H6zm8.8 0L18 7h-1.3l-2-3.4z";
const P_SND="M5 9h3l4-3.6v13.2L8 15H5zm11.5-1.3a6 6 0 010 8.6l-1.4-1.4a4 4 0 000-5.8zM19 5.2a9.5 9.5 0 010 13.6L17.6 17a7.5 7.5 0 000-10z";
const P_MUTE="M5 9h3l4-3.6v13.2L8 15H5zm11 .6L17.4 8l2.1 2.1L21.6 8 23 9.4l-2.1 2.1 2.1 2.1-1.4 1.4-2.1-2.1-2.1 2.1-1.4-1.4 2.1-2.1z";
const P_LINK="M10.6 13.4a4 4 0 010-5.7l2.8-2.8a4 4 0 115.7 5.7l-1.4 1.4-1.4-1.4 1.4-1.4a2 2 0 10-2.9-2.9l-2.8 2.8a2 2 0 000 2.9zm2.8-2.8a4 4 0 010 5.7l-2.8 2.8a4 4 0 11-5.7-5.7l1.4-1.4 1.4 1.4-1.4 1.4a2 2 0 102.9 2.9l2.8-2.8a2 2 0 000-2.9z";
const P_BOOK="M5 3h9a4 4 0 014 4v14H9a4 4 0 00-4 4zm2 2v12.6A6 6 0 019 17h7V7a2 2 0 00-2-2z";
const P_BRICK="M3 13h8v8H3zm10 0h8v8h-8zM7.5 3h9v8h-9z";
const P_SCROLL="M6 2h11a3 3 0 013 3v3h-3v11a3 3 0 01-3 3H6a3 3 0 01-3-3V5a3 3 0 013-3zm0 2a1 1 0 00-1 1v13a1 1 0 001 1h8.2A3 3 0 0114 18V5a3 3 0 01.2-1zm11 0a1 1 0 00-1 1v1h2V5a1 1 0 00-1-1zM7 7h6v2H7zm0 4h6v2H7zm0 4h4v2H7z";
const P_KEY="M15.4 2.2a6.4 6.4 0 00-6 8.6L2 18.2V22h4.2v-2.3h2.3v-2.3h2.3l1.5-1.5a6.4 6.4 0 103.1-13.7zm1.5 3.4a1.8 1.8 0 110 3.6 1.8 1.8 0 010-3.6z";
const P_BLOT="M12 2.8c2.1 0 2.9 1.9 4.4 3 1.6 1.2 3.4 1.8 3.4 4.2 0 3.1-2.4 5.3-4.7 6.3-1.9.8-2.3 3-4.3 3-2.2 0-2.8-1.9-4.7-2.9C3.9 15.3 3 13.6 3 11.2c0-2.5 1.9-3.7 3.4-4.9C8 5.1 9.9 2.8 12 2.8z";
const P_SPROUT="M11 21h2v-7h-2zM12 15C8 15 5 12.5 5 8.5c4 0 7 2.5 7 6.5zM12 13c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5z";

const WLABEL={};
function skillLabel(sk){
  const nm=lang==="yi"?sk.he:sk.en;
  if(sk.cat!=="words")return nm;
  if(!WLABEL.__built){allWords().forEach(w=>WLABEL["w_"+w.k]=w);WLABEL.__built=1;}
  const w=WLABEL[sk.id];
  return w?nm+" \u2014 "+teitch(w):nm;
}
function pips(d){
  const w=el("span","pips"+((d&&d.m)?" done":""));
  const n=(d&&d.m)?4:Math.min((d&&d.st)||0,4);
  for(let i=0;i<4;i++)w.appendChild(el("span","pip"+(i<n?" on":"")));
  return w;
}
function starRow(n,of){
  const w=el("span","stars");
  for(let i=0;i<(of||3);i++){const sv=svg(P_STAR,"star"+(i<n?" on":""));w.appendChild(sv);}
  return w;
}
function streakChip(big){
  if(!rec)return null;
  const c=el("span","streak"+(big?" big":""));
  c.appendChild(svg(P_FLAME));
  c.appendChild(document.createTextNode((rec.streak||0)+" "+tr().stStreak));
  return c;
}

/* level stars: 3 = every word mastered, 2 = two thirds, 1 = one third */
/* the words section's level picker, reused wherever there are levels: the
   upto/all/one buttons, the numbered grid coloured by how much is mastered,
   a stars-and-count line, and the items of the chosen levels listed below */
function pickedStars(ids){
  if(!rec||!ids.length)return 0;
  let m=0;ids.forEach(id=>{const d=rec.skills[id];if(d&&d.m)m++;});
  const f=m/ids.length;
  return f>=1?3:f>=.66?2:f>=.33?1:0;
}
/* A winding path of circles instead of a block of little squares: a boy can
   see at a glance how far he has come and which one he is standing on, and it
   scrolls sideways so fifty levels do not become a wall of numbers.
   countOf(set) -> [mastered, total]. */
const P_LOCK="M12 2a5 5 0 00-5 5v3H6a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2v-8a2 2 0 00-2-2h-1V7a5 5 0 00-5-5zm0 2a3 3 0 013 3v3H9V7a3 3 0 013-3zm0 10a2 2 0 011 3.7V19h-2v-1.3A2 2 0 0112 14z";
function levelPath(sets,sel,countOf,resync,onPick,openTo){
  const path=el("div","lpath");
  const hi=Math.max.apply(null,sel);
  const cap=(openTo===undefined||openTo===null)?sets.length-1:openTo;
  /* Fifty circles, forty-six of them padlocked, read as a wall rather than a
     road. The road runs to a little past where he is; the rest is one chip
     that opens the whole list if a melamed wants to see it. */
  let show=sets.length;
  if(!lpAll&&sets.length>14){
    show=Math.min(sets.length,Math.max(cap+4,Math.max.apply(null,sel)+4,8));
  }
  let here=null;
  sets.forEach((st,i)=>{
    if(i>=show)return;
    const c=countOf(st),done=c[0],total=c[1];
    const nw=el("div","lnw");
    const b=el("button","lnode");b.type="button";
    const shut=i>cap;
    const on=!shut&&sel.indexOf(i)>=0;
    if(shut){b.classList.add("shut");b.disabled=true;
      b.title=lang==="yi"?"פאַרמאַכט — ענדיג דעם פריערדיגן לעוועל":"Locked - finish the level before it";
      b.setAttribute("aria-label",b.title);
      const lk=svg(P_LOCK);lk.setAttribute("fill","currentColor");b.appendChild(lk);
      nw.appendChild(b);path.appendChild(nw);return;}
    if(on)b.classList.add("on");
    if(total&&done===total)b.classList.add("done");
    else if(done){b.classList.add("part");
      /* the ring fills as the level does, so part-done never looks the same
         as picked-for-this-drill */
      b.style.setProperty("--pct",Math.round(100*done/total)+"%");}
    const lab=(lang==="yi"?st.he:st.en)+" — "+done+"/"+total;
    b.title=lab;b.setAttribute("aria-label",lab);
    b.setAttribute("aria-pressed",on?"true":"false");
    if(total&&done===total){
      const v=svg("M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9z");
      v.setAttribute("class","lstar");b.appendChild(v);
    }
    /* the number stays on when the level turns gold: he still has to know
       which level he is tapping */
    b.appendChild(el("span","lnum",String(st.n)));
    b.onclick=onPick?(()=>onPick(i)):(()=>{const j=sel.indexOf(i);
      if(j>=0){if(sel.length>1)sel.splice(j,1);}else sel.push(i);
      resync();});
    nw.appendChild(b);
    /* the little flag said "here" above the live node and read as if it
       were pointing at the NEXT level. The node is already the loud one. */
    if(i===hi){here=nw;}
    path.appendChild(nw);
  });
  if(show<sets.length){
    const more=el("button","lvl lmore","+"+(sets.length-show));more.type="button";
    more.style.cssText="width:auto;min-width:46px;padding:0 12px";
    more.title=lang==="yi"?"ווייז אַלע לעוועלס":"Show every level";
    more.onclick=()=>{lpAll=true;render();};
    const nw2=el("div","lnw");nw2.appendChild(more);path.appendChild(nw2);
  }else if(lpAll&&sets.length>14){
    const less=el("button","lvl lmore","\u2212");less.type="button";
    less.style.cssText="width:auto;min-width:46px;padding:0 12px";
    less.title=lang==="yi"?"ווייז נאָר ביז דאָ":"Show only up to here";
    less.onclick=()=>{lpAll=false;render();};
    const nw2=el("div","lnw");nw2.appendChild(less);path.appendChild(nw2);
  }
  return path;
}
function levelPicker(sets,sel,idsOf,onChange){
  const cap=unlockedUpTo(sets,idsOf);
  clampSel(sel,cap);
  const resync=()=>{onChange();render();};
  const bar=el("div","scopebar");bar.style.marginTop="12px";
  const names=sel.slice().sort((a,b)=>a-b).map(i=>sets[i].n).join(", ");
  const lab=el("div","note",(lang==="yi"?"לעוועל ":"Level ")+names);
  lab.style.cssText="flex:1 1 100%;margin:0";
  bar.appendChild(lab);
  /* one all-or-nothing button (board, 2026-12-22); he taps single levels
     after that if he wants. Nothing picked is not a choice, so "deselect all"
     leaves the newest open level - the one he is working on. */
  if(cap>=1&&!sets.simple){
    const all=sel.length>=cap+1;
    const b=el("button","pbtn",all?tr().lvNone:tr().lvAll);b.type="button";
    b.setAttribute("aria-pressed",all?"true":"false");
    b.onclick=()=>{sel.length=0;if(all)sel.push(cap);else for(let i=0;i<=cap;i++)sel.push(i);resync();};
    bar.appendChild(b);
  }
  host.appendChild(bar);
  host.appendChild(levelPath(sets,sel,st=>{
      const ids=idsOf(st);
      return [rec?ids.filter(id=>rec.skills[id]&&rec.skills[id].m).length:0,ids.length];
    },resync,null,cap));
  const ids=[];sel.forEach(i=>idsOf(sets[i]).forEach(x=>ids.push(x)));
  if(rec){
    const sr=el("div","chiprow");
    sr.appendChild(starRow(pickedStars(ids),3));
    const done=ids.filter(id=>rec.skills[id]&&rec.skills[id].m).length;
    const n=el("span",null,done+" / "+ids.length+" "+tr().mastered);
    n.style.cssText="font-size:.82rem;color:var(--muted);font-variant-numeric:tabular-nums";
    sr.appendChild(n);
    const sk=streakChip();if(sk)sr.appendChild(sk);
    host.appendChild(sr);
  }
  return ids;
}
/* The level used to end in a row of tiny chips - three letters and nothing
   else. Laid out like the words list: the shoresh, what it means, and the
   words of the family that a boy will actually meet. */
/* lang lives in the next script block, so this has to as well */
function rootMean(r){const m=ROOTMEAN[r];return m?(lang==="yi"?m[0]:m[1]):"";}
/* Asked the other way round, a bare "זיין" is as likely to be read "his" as
   "to be". The infinitive marker makes it one thing only, and it is how a
   melamed says it out loud. */
function rootMeanQ(r){
  const m=ROOTMEAN[r];if(!m)return "";
  if(lang!=="yi")return m[1];
  return /^to /.test(m[1])?("צו "+m[0]):m[0];
}
function shoreshList(roots){
  if(!roots.length)return;
  const byRoot=famWords();
  /* which level each shoresh belongs to, for the number in its corner */
  const lvOf={};SHSETS.forEach((st,i)=>st.roots.forEach(r=>{if(!(r in lvOf))lvOf[r]=i+1;}));
  /* it folds closed (board, 2026-12-22); open the first time */
  const g=el("div");
  host.appendChild(fold("shlist",(lang==="yi"?"די שרשים פון דעם לעוועל":"The shoroshim in this level")+" ("+roots.length+")","",
    box=>{box.appendChild(g);},true,2));
  g.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-top:10px";
  roots.forEach(r=>{
    const d=(rec&&rec.skills["r_"+r])||{a:0,c:0,st:0,m:false};
    const c=el("div","card");
    c.style.cssText="padding:14px 12px;display:flex;flex-direction:column;gap:6px;position:relative";
    const dot=el("span");
    dot.style.cssText="position:absolute;top:10px;inset-inline-start:10px;width:9px;height:9px;border-radius:50%;background:"+
      (d.m?"var(--good)":(d.a?"var(--eitan)":"var(--line)"));
    c.appendChild(dot);
    if(lvOf[r]){const lb=el("span","lvbadge",String(lvOf[r]));
      lb.title=(lang==="yi"?"לעוועל ":"Level ")+lvOf[r];c.appendChild(lb);}
    const t=el("div",null,shTxt(r));
    t.style.cssText="font-family:var(--f-heb);font-size:1.7rem;font-weight:700;direction:rtl;text-align:center;color:var(--root);line-height:1.4";
    c.appendChild(t);
    const m=el("div",null,rootMean(r));
    m.style.cssText="text-align:center;font-size:"+(lang==="yi"?"1.02rem":".92rem")+
      ";font-family:"+(lang==="yi"?"var(--f-heb)":"var(--f-en)")+";direction:"+(lang==="yi"?"rtl":"ltr");
    c.appendChild(m);
    const ws=(byRoot[r]||[]).slice(0,6);
    if(ws.length){
      const row=el("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;direction:rtl;margin-top:2px";
      ws.forEach(w=>{const sp=el("span","chip",w.t);
        sp.style.cssText="font-size:1.05rem";
        sp.title=(lang==="yi"?(w.tt||w.yi):(w.te||w.en))||"";
        row.appendChild(sp);});
      c.appendChild(row);
    }
    const pw=el("div");pw.style.cssText="display:flex;justify-content:center;margin-top:2px";
    pw.appendChild(pips(d));c.appendChild(pw);
    g.appendChild(c);
  });
}
/* the items themselves, so he can see exactly what this level holds */
function itemChips(items){
  const row=el("div","chiprow");row.style.marginTop="8px";
  items.forEach(it=>{
    const d=(rec&&rec.skills[it.id])||{a:0,st:0,m:false};
    const chip=el("span");
    const bg=d.m?"var(--good-bg)":(d.a?"var(--eitan-bg)":"var(--panel2)");
    const bd=d.m?"var(--good)":(d.a?"var(--eitan)":"var(--line)");
    const fg=d.m?"var(--good)":(d.a?"var(--eitan)":"var(--muted)");
    chip.style.cssText="display:inline-flex;flex-direction:column;align-items:center;gap:3px;background:"+bg+";border:1px solid "+bd+";color:"+fg+";border-radius:8px;padding:4px 9px 5px";
    const t=el("span",null,it.t);
    t.style.cssText="font-family:var(--f-heb);font-size:1.02rem;font-weight:700;direction:rtl;white-space:nowrap";
    chip.appendChild(t);
    chip.appendChild(pips(d));          /* the same four dots the words show */
    if(it.tip)chip.title=it.tip;
    row.appendChild(chip);});
  host.appendChild(row);
}
function levelStars(set){
  if(!rec)return 0;
  const ws=set.words,tot=ws.length;
  let m=0;ws.forEach(w=>{const s=rec.skills["w_"+w.k];if(s&&s.m)m++;});
  if(!tot)return 0;
  const f=m/tot;
  return f>=1?3:f>=.66?2:f>=.33?1:0;
}

/* ---------- the medals ----------
   Rebuilt 2026-12-10. The old wall was 31 medals that were yes-or-no and
   invisible until won, sitting in a back room behind one more tap. Three
   things changed and only the third is structural:

   1. Six families, each in a colour the boy already reads by. The letter
      code is untouched - a family wears its own colour only where the family
      IS that role, so green still means shoresh and orange still means
      shimush wherever a boy sees one.
   2. Many more rungs, close together at the start, so the next one is a few
      sittings away and never twenty thousand points away.
   3. EVERY medal carries a number: 28/30, won or not. That is what turns a
      wall of things he does not have into a list of almosts, and it is the
      whole of what pulls him forward.

   Two rules hold the whole thing up:
   - A medal, once won, is won. It is a record of what he did on the day he
     did it, the same way points are. Losing a skill takes the star off that
     skill - it never takes a medal back off the wall.
   - A bar never walks backwards. Every count is kept at its high-water mark
     in rec.hw, so a wrong answer that un-masters a word cannot make the bar
     he is watching shrink. */
const HGP={"W":1024,"H":1536,"y0":180,"step":4,"cx":511.5,"neck":144,"neckW":10,"max":283.40109085584595,"hw":[223.5,225.9,229.0,232.5,236.2,239.6,242.8,245.8,249.0,251.7,254.3,256.8,259.2,261.4,263.7,265.8,267.6,269.1,270.2,270.8,271.3,271.7,272.1,272.5,273.0,273.4,273.8,274.2,274.7,275.1,275.5,275.9,276.4,276.8,277.2,277.6,278.1,278.5,278.9,279.3,279.8,280.2,280.6,281.0,281.5,281.9,282.3,282.7,283.2,283.4,283.4,283.2,282.8,282.2,281.6,281.0,280.3,279.7,279.1,278.5,277.9,277.3,276.7,276.1,275.5,274.9,274.3,273.7,273.0,272.4,271.8,271.2,270.4,269.3,267.8,266.1,264.0,261.8,259.7,257.4,255.1,252.7,250.1,247.5,244.9,242.0,239.2,236.2,233.1,229.9,226.7,223.3,220.1,216.7,213.3,209.9,206.3,202.7,199.0,195.2,191.2,187.3,183.3,179.2,175.1,171.1,167.1,162.9,158.7,154.5,150.1,145.6,141.3,136.9,132.1,127.5,123.1,118.3,113.7,109.5,105.2,100.6,96.2,91.8,87.1,82.2,77.6,72.8,67.8,63.0,58.4,53.7,49.1,44.7,40.4,36.4,32.7,29.4,26.5,24.1,22.1,20.5,19.4,18.7,18.5,18.7,19.2,20.1,21.2,22.9,25.2,28.0,31.2,35.3,39.8,44.4,49.4,55.2,60.8,66.2,72.0,77.8,83.2,88.8,94.2,99.6,105.0,110.2,115.3,120.8,125.8,130.8,135.8,140.8,145.5,150.3,154.9,159.5,163.9,168.3,172.6,176.8,181.0,185.1,189.1,193.0,196.9,200.7,204.5,208.1,211.8,215.3,218.8,222.1,225.3,228.4,231.5,234.3,237.2,240.1,242.8,245.4,248.0,250.4,252.8,255.1,257.3,259.4,261.5,263.5,265.5,267.2,268.5,269.5,270.2,270.6,271.0,271.3,271.7,272.1,272.5,272.8,273.2,273.6,273.9,274.3,274.7,275.0,275.4,275.8,276.1,276.5,276.9,277.3,277.6,278.0,278.4,278.7,279.1,279.5,279.8,280.2,280.6,281.0,281.3,281.7,282.1,282.4,282.8,283.2,283.4,283.4,283.2,282.8,282.2,281.6,280.9,280.3,279.7,279.0,278.4,277.7,277.1,276.4,275.8,275.1,274.5,273.9,273.2,272.6,271.9,271.3,270.5,269.3,267.9,266.3,264.5,262.5,260.5,258.4,256.1,253.6,251.1,248.6,246.0,243.3,240.4,237.3,234.2,231.6,229.7,228.5,228.0,228.0,228.0]};
/* WEBSITE: a real hourglass. The glass is a picture (ChatGPT); the sand is
   drawn underneath it on a canvas, so the glass's own reflections sit on top
   of the sand. HGP is the inside of the glass, measured from the picture:
   for every 4th pixel row from the top of the glass, the half-width inside. */
function hgSand(cv,P){
  const ctx=cv.getContext("2d");
  const S=P.step, rows=P.hw.length, cx=P.cx;
  const yAt=i=>P.y0+i*S;
  const neckI=P.neck;                          /* row index of the neck */
  /* area of each row band, for turning "how much sand" into "how high" */
  const area=P.hw.map(w=>2*w*S);
  const fullI=Math.round(neckI*0.22);          /* a full top bulb, with headroom */
  let VMAX=0;for(let i=fullI;i<neckI;i++)VMAX+=area[i];
  /* grain texture, made once */
  const tex=document.createElement("canvas");tex.width=tex.height=96;
  {const t=tex.getContext("2d");t.fillStyle="#D7A04A";t.fillRect(0,0,96,96);
   for(let k=0;k<2600;k++){const r=Math.random();
     t.fillStyle=r<.33?"rgba(140,82,25,.6)":r<.66?"rgba(255,236,190,.55)":"rgba(196,136,62,.6)";
     t.fillRect(Math.random()*96,Math.random()*96,1+Math.random()*1.2,1+Math.random()*1.2);}}
  let pat=null;
  const grains=[];let lastT=0;
  function topLevel(v){ /* row (fractional) where the top sand surface is */
    let acc=0;for(let i=neckI-1;i>=0;i--){if(acc+area[i]>=v)return i+1-(v-acc)/area[i];acc+=area[i];}
    return 0;}
  function botLevel(v){
    let acc=0;for(let i=rows-1;i>neckI;i--){if(acc+area[i]>=v)return i+1-(v-acc)/area[i];acc+=area[i];}
    return neckI+1;}
  function sandFill(path,k){
    if(!pat)pat=ctx.createPattern(tex,"repeat");
    ctx.save();ctx.clip(path);
    ctx.fillStyle=pat;ctx.fillRect(0,0,cv.width,cv.height);
    /* roundness: darker at the sides of the bulb, a little light in front */
    const g=ctx.createLinearGradient(cx*k-P.max*k,0,cx*k+P.max*k,0);
    g.addColorStop(0,"rgba(90,50,15,.55)");g.addColorStop(.3,"rgba(90,50,15,.05)");
    g.addColorStop(.5,"rgba(255,240,200,.12)");g.addColorStop(.7,"rgba(90,50,15,.05)");g.addColorStop(1,"rgba(90,50,15,.55)");
    ctx.fillStyle=g;ctx.fillRect(0,0,cv.width,cv.height);
    ctx.restore();}
  /* the inside of the glass between two rows, as a closed path; surface(x) bends the top edge */
  function region(iA,iB,k,surface){
    const p=new Path2D();const a=Math.max(0,Math.floor(iA)),b=Math.min(rows-1,Math.ceil(iB));
    const yA=yAt(iA);
    /* top edge, left to right, following the surface */
    const wA=P.hw[a];const N=24;
    for(let n=0;n<=N;n++){const x=cx-wA+2*wA*n/N;const y=yA+(surface?surface(x,wA):0);
      n?p.lineTo(x*k,y*k):p.moveTo(x*k,y*k);}
    for(let i=a;i<=b;i++)p.lineTo((cx+P.hw[i])*k,yAt(i)*k);
    for(let i=b;i>=a;i--)p.lineTo((cx-P.hw[i])*k,yAt(i)*k);
    p.closePath();return p;}
  return function draw(frac,flowing,low){
    const k=cv.width/P.W;
    ctx.clearRect(0,0,cv.width,cv.height);
    const now=performance.now(),dt=Math.min(.05,(now-(lastT||now))/1000);lastT=now;
    const vt=VMAX*Math.max(0,Math.min(1,frac)), vb=VMAX-vt;
    /* top: level, with a funnel dipping into the middle as it drains */
    if(vt>VMAX*0.004){
      const lt=topLevel(vt);
      const dip=Math.min((neckI-lt)*S*0.7,(1-frac)*P.max*0.35+P.max*0.06);
      const surf=(x,w)=>{const d=(x-cx)/(w*0.55);return dip*Math.exp(-d*d);};
      sandFill(region(lt,neckI+0.5,k,surf),k);
    }
    /* bottom: a pile - a flat bed with a cone on top of it */
    let pileTopY=yAt(rows-1);
    if(vb>VMAX*0.002){
      const lb=botLevel(vb*0.78);
      const wB=P.hw[Math.min(rows-1,Math.max(0,Math.floor(lb)))];
      const cone=Math.min((lb-neckI-2)*S,Math.sqrt(vb/VMAX)*P.max*0.55+4);
      const surf=(x,w)=>{const d=Math.abs(x-cx)/w;return -cone*Math.max(0,1-d)*(1-d*0.25)+cone*0.05;};
      sandFill(region(lb,rows-1,k,surf),k);
      pileTopY=yAt(lb)-cone*0.95;
    }
    /* the falling stream: a thin column of grains from the neck to the pile */
    const yN=yAt(neckI);
    if(flowing&&vt>VMAX*0.004){
      ctx.save();
      const sg=ctx.createLinearGradient(0,yN*k,0,pileTopY*k);
      sg.addColorStop(0,"rgba(210,160,80,.95)");sg.addColorStop(1,"rgba(210,160,80,.7)");
      ctx.fillStyle=sg;
      const sw=Math.max(1.2,P.neckW*0.5)*k;
      ctx.fillRect(cx*k-sw/2,yN*k,sw,(pileTopY-yN)*k);
      /* grains riding it, and a few bouncing off the top of the pile */
      for(let n=0;n<4;n++)grains.push({x:cx+(Math.random()-.5)*P.neckW*.6,y:yN,vy:40+Math.random()*30,vx:0,f:0});
      for(let n=0;n<2;n++)grains.push({x:cx,y:pileTopY,vy:-20-Math.random()*30,vx:(Math.random()-.5)*60,f:1});
      ctx.restore();
    }
    for(let i=grains.length-1;i>=0;i--){const g=grains[i];
      g.vy+=900*dt;g.y+=g.vy*dt;g.x+=g.vx*dt;
      if((g.f===0&&g.y>=pileTopY)||(g.f===1&&g.y>pileTopY+6)||grains.length>260){grains.splice(i,1);continue;}
      ctx.fillStyle=g.f?"rgba(170,115,45,.9)":"rgba(240,200,120,.95)";
      ctx.fillRect(g.x*k-1,g.y*k-1,2.2,2.2);}
    if(low){ctx.save();ctx.globalCompositeOperation="source-atop";ctx.fillStyle="rgba(220,40,40,.10)";
      ctx.fillRect(0,0,cv.width,cv.height);ctx.restore();}
  };
}

const MFAM={
 wd:{he:"ווערטער",         en:"Words",            v:"wd", i:"sefer"},
 rt:{he:"שרשים",            en:"Shoroshim",        v:"rt", i:"root"},
 sh:{he:"תחיליות און סופיות",en:"Prefixes & endings",v:"sh",i:"shim"},
 et:{he:"גוף און זמן",      en:"Person & tense",   v:"et", i:"grid"},
 bn:{he:"בנינים",           en:"Binyanim",         v:"bn", i:"pillar"},
 tm:{he:"טעמים מפסיקים",     en:"Stop signs",       v:"tm", i:"posuk"},
 pt:{he:"נאָכאַנאַנד",        en:"Streaks",           v:"pt", i:"flame"},
 pk:{he:"פסוקים",           en:"Pesukim",          v:"pk", i:"posuk"}
};
/* פסוקים sits after the parts and before the points, because it is what the
   parts are FOR - a boy takes a posuk apart with everything the other five
   families taught him. Teal: it is not one of the four letter roles, so it
   must not borrow any of their colours. */
const MFORD=["wd","rt","sh","pk","tm","et","bn","pt"];
/* the icons. One per family, and the shoresh one is drawn rather than filled
   because three letter-tiles with roots under them says what a shoresh is and
   a trophy says nothing. */
/* The icons. Each one is drawn rather than borrowed, and each one says what
   its family is about: a sefer for words, three letters braced as a root, a
   word with a piece on each end, the chart of cards, a building for a binyan,
   a count climbing for points.

   Three of the first six were redrawn on 2026-12-10 after looking at them at
   96px instead of 28px, which is the only honest way to judge an icon:
   - points was a flame and read as a water droplet
   - the affix one was a big tile with a small tile and read as two squares
     overlapping, meaning nothing; it is a piece on BOTH ends now, which is
     what תחיליות און סופיות actually says
   - the shoresh one was three tiles with roots running down and read as a
     menorah; it is three tiles under one brace now, which is how a shoresh
     is marked on paper anyway */
function medIcon(fam,on){
  const c=on?"var(--mf-"+fam+")":"var(--mdoff)";
  const sv=document.createElementNS("http://www.w3.org/2000/svg","svg");
  sv.setAttribute("viewBox","0 0 24 24");
  let g="";
  switch(fam){
    case "pk":   /* a posuk: three lines of writing with a line under them,
                    the way a posuk sits on the page - not a scroll, which at
                    28px is two blobs */
      g='<rect x="3.5" y="5" width="17" height="2.1" rx="1" fill="'+c+'"/>'
       +'<rect x="6" y="9.2" width="14.5" height="2.1" rx="1" fill="'+c+'"/>'
       +'<rect x="3.5" y="13.4" width="11" height="2.1" rx="1" fill="'+c+'"/>'
       +'<rect x="3.5" y="18.3" width="17" height="1.5" rx=".75" fill="'+c+'" opacity=".55"/>';
      break;
    case "wd":   /* an open sefer */
      g='<path fill="'+c+'" d="M3.2 5.4c2.6-.9 5-.9 7.6.3v13.1c-2.6-1.2-5-1.2-7.6-.3zm17.6 0c-2.6-.9-5-.9-7.6.3v13.1c2.6-1.2 5-1.2 7.6-.3z"/>';
      break;
    case "rt":   /* three letters with a line under them, the way a shoresh is
                    marked on paper. An earlier cut braced them and ran a stem
                    down from the brace, and the silhouette was a trident. */
      g='<g fill="'+c+'"><rect x="2.6" y="5.4" width="5.4" height="7.4" rx="1.4"/>'+
        '<rect x="9.3" y="5.4" width="5.4" height="7.4" rx="1.4"/>'+
        '<rect x="16" y="5.4" width="5.4" height="7.4" rx="1.4"/>'+
        '<rect x="2.6" y="15.8" width="18.8" height="2.8" rx="1.4"/></g>';
      break;
    case "sh":   /* a word with a piece on the front and a piece on the end */
      g='<g fill="'+c+'"><rect x="8.1" y="6.2" width="7.8" height="11.6" rx="1.9"/>'+
        '<rect x="1.8" y="9.3" width="4.6" height="5.4" rx="1.4"/>'+
        '<rect x="17.6" y="9.3" width="4.6" height="5.4" rx="1.4"/></g>';
      break;
    case "et":   /* the chart of cards */
      g='<g fill="'+c+'"><rect x="2.6" y="2.6" width="5.6" height="5.6" rx="1.1"/>'+
        '<rect x="9.2" y="2.6" width="5.6" height="5.6" rx="1.1"/>'+
        '<rect x="15.8" y="2.6" width="5.6" height="5.6" rx="1.1"/>'+
        '<rect x="2.6" y="9.2" width="5.6" height="5.6" rx="1.1"/>'+
        '<rect x="9.2" y="9.2" width="5.6" height="5.6" rx="1.1"/>'+
        '<rect x="15.8" y="9.2" width="5.6" height="5.6" rx="1.1"/>'+
        '<rect x="2.6" y="15.8" width="5.6" height="5.6" rx="1.1"/>'+
        '<rect x="9.2" y="15.8" width="5.6" height="5.6" rx="1.1"/>'+
        '<rect x="15.8" y="15.8" width="5.6" height="5.6" rx="1.1"/></g>';
      break;
    case "bn":   /* a binyan is a building */
      g='<path fill="'+c+'" d="M12 2l9 3.4v1.9H3V5.4zM5.2 9.1h2.9v8.6H5.2zm5.35 0h2.9v8.6h-2.9zm5.35 0h2.9v8.6h-2.9zM3 19.4h18V22H3z"/>';
      break;
    default:     /* a count that only ever climbs */
      g='<g fill="'+c+'"><rect x="3" y="13.2" width="4.6" height="7.8" rx="1.3"/>'+
        '<rect x="9.7" y="8.2" width="4.6" height="12.8" rx="1.3"/>'+
        '<rect x="16.4" y="3.2" width="4.6" height="17.8" rx="1.3"/></g>';
  }
  sv.innerHTML=g;
  return sv;
}
/* ---- what a medal counts ---- */
function grpCount(r,gid){const pre="c_"+gid+"_";let n=0;
  SKILLS.forEach(s=>{if(s.cat==="cells"&&s.id.indexOf(pre)===0&&r.skills[s.id]&&r.skills[s.id].m)n++;});
  return n;}
function cntCat(r,cat){let n=0;SKILLS.forEach(s=>{if(s.cat===cat&&r.skills[s.id]&&r.skills[s.id].m)n++;});return n;}
function affCount(r,g){return AFFIX.filter(a=>(g==="pre"?a.g==="pre":(a.g==="sy"||a.g==="sr"))
  &&r.skills[a.id]&&r.skills[a.id].m).length;}
/* What דער פסוק has given him. Read off rec.fp.done, which is what the
   section itself writes when he presses grade - never recomputed here, so
   the medal can only ever say what the section already said.
   `r` is words he got right in that posuk, `n` is how many it asked. */
function fpTally(rc){
  const d=rc&&rc.fp&&rc.fp.done; let w=0,p=0;
  if(d)for(const k in d){const x=d[k];
    if(!x||typeof x.r!=="number")continue;
    w+=x.r;
    if(typeof x.n==="number"&&x.n>0&&x.r>=x.n)p++;}
  return {w:w,p:p};
}
function mLive(r,m){
  switch(m){
    case "pkw":   return fpTally(r).w;
    case "pkp":   return fpTally(r).p;
    case "words": return cntCat(r,"words");
    case "roots": return cntCat(r,"roots");
    /* Not cntCat("affix"): six of the twenty-one pieces answer to a שימוש
       skill instead of an affix one (AFXMERGE), so counting the category
       caps at 15 and the top three rungs could never be reached. Counting
       the chart itself is both reachable and what the medal says. */
    case "afx":   return affCount(r,"pre")+affCount(r,"suf");
    /* counted off SHIM_SKILLS, not cntCat: a boy who happens to master the
       one-word כּ must not be carried a rung by a letter the ladder has
       stopped asking of him. */
    case "shim":  return SHIM_SKILLS.filter(x=>{
                    const k=r.skills&&r.skills[x.id];return !!(k&&k.m);}).length;
    case "pre":   return affCount(r,"pre");
    case "suf":   return affCount(r,"suf");
    case "cells": return cntCat(r,"cells");
    case "gram":  return cntCat(r,"grammar");
    case "bin":   return cntCat(r,"binyan");
    /* טעמים מפסיקים: levels mastered, the eleven signs, pesukim divided */
    case "tlv":   return (typeof TSETS!=="undefined")?TSETS.filter(st=>st.ids.every(id=>r.skills[id]&&r.skills[id].m)).length:0;
    case "tsg":   return (typeof TSIGN!=="undefined")?TSIGN.filter(s=>!s.noAsk&&r.skills["t_"+s.id]&&r.skills["t_"+s.id].m).length:0;
    case "tsp":   return r.tsp?Object.keys(r.tsp).length:0;
    case "g_zy": case "g_zr": case "g_ny": case "g_nr": return grpCount(r,m.slice(2));
    case "pts":   return r.pts||0;
    case "run":   return r.bestStreak||0;
    case "catch": return (r.best&&r.best.catch)||0;
    /* BOTH keys on purpose. שלאָג דעם זייגער was rebuilt at seq 258 and its
       best moved to clockrun, but a boy who earned שנעל on the old
       60-second game keeps it - the high-water note just below is the
       whole reason. New runs count on the new key. */
    case "clock": return Math.max((r.best&&r.best.clock)||0,
                                  (r.best&&r.best.clockrun)||0);
  }
  return 0;
}
/* the high-water mark. A bar a boy is watching must never shrink, so the
   count a medal shows is the best he has ever reached, not what stands now.
   The skill star still comes off when he loses one - that is the learning
   rule and it is untouched. */
function mCur(r,m){
  if(!r)return 0;
  const live=mLive(r,m);
  if(!r.hw)r.hw={};
  if(typeof r.hw[m]!=="number"||live>r.hw[m]){r.hw[m]=live;}
  return r.hw[m];
}
/* How many pieces the affix table actually holds. Counted off AFFIX so that
   adding a row moves the "all of them" medals with it instead of leaving a
   boy a medal named אַלע with one piece still missing. */
const AFXN=(function(){
  const pre=AFFIX.filter(a=>a.g==="pre").length;
  const suf=AFFIX.filter(a=>a.g==="sy"||a.g==="sr").length;
  return {pre:pre,suf:suf,all:pre+suf};
})();
/* A rung that moves changes the medal's id, and a medal once won stays won -
   so a boy holding the old one is carried across rather than losing it. */
/* sh_afx_22 joined this list on 2026-12-11. The top rung had been 21, then 22
   when תם/תן was added; the four אית"ן rows becoming one took it DOWN to 19,
   which is the first time it has ever moved downward. A boy holding
   sh_afx_22 would simply have stopped holding anything - measured, he did -
   because only sh_afx_21 was carried across. Every id the top rung has ever
   had has to stay in this list, not just the last one. */
/* A rung that moves changes the medal's id, and a medal once won stays won -
   so a boy holding the old id is carried across rather than losing it.
   This used to be a hand-written list, and the affix table has now moved
   three times in two days (21 -> 22 -> 19): every move needed somebody to
   remember to add a line, and the one time it is forgotten a boy's wall
   quietly shrinks. So it is worked out instead. Any sh_afx_* / sh_pre_* /
   sh_suf_* medal he holds whose id no longer exists was the top of that
   ladder when he won it, and the top of that ladder is where it goes. */
/* How many שימוש letters the program actually teaches. Typed as 11 in three
   places before, which is the same fault the affix medals had: a number that
   was right when it was written and silently wrong afterwards. */
/* Two of the eleven שימוש letters cannot honestly be asked for: the whole
   word bank holds ONE word apiece for the chirik vav and the כּ, measured
   from both sides on 2026-12-11 (i76). A medal that waits on a one-word
   skill is a lottery, not something a boy earns - and two of these had zero
   attempts on his own record after weeks of use.
   HIS RULING: the letters stay on the chart for him to read; the medal
   stops counting them. So this is NOT a skill list - it is the list of
   שימוש letters the program can fairly test, and BOTH the rungs and the
   counter read it, or the top rung would wait on a tenth that never comes.
   If the bank grows a real supply for either, delete it from here and the
   ladder picks it up by itself. */
const SHIM_UNTESTABLE={s_vav_chirik:1,s_kaf:1};
const SHIM_SKILLS=SKILLS.filter(s=>s.cat==="shimush"&&!SHIM_UNTESTABLE[s.id]);
const SHIMN=SHIM_SKILLS.length;
/* Rungs for a ladder whose top is "all of them". Any step that lands within
   two of the top is dropped: it would be two medals for the same afternoon,
   and the lower one says a number where the top says אַלע. Shared by the
   affix and the שימוש ladders so a third one cannot drift away from them. */
function rungsTo(steps,top){return steps.filter(n=>n<top&&top-n>2).concat([top]);}
const MDTOPS={sh_afx_:"sh_afx_"+AFXN.all,sh_pre_:"sh_pre_"+AFXN.pre,
  sh_suf_:"sh_suf_"+AFXN.suf,sh_shim_:"sh_shim_"+SHIMN};
function medMove(r){
  if(!r||!r.md)return;
  let hit=false;
  Object.keys(r.md).forEach(old=>{
    if(MEDBY[old])return;                     /* still a real medal - leave it */
    const pre=Object.keys(MDTOPS).filter(p=>old.indexOf(p)===0)[0];
    if(!pre)return;                           /* not an affix ladder - leave it */
    const nw=MDTOPS[pre];
    if(old===nw)return;
    /* Carry him across ONLY if he really stands at the new rung. The first
       version carried any retired id straight to the top, which would have
       handed "אַלע 11 אותיות השימוש" to a boy who had won the old 9 - the
       program telling him something it has not checked, on the wall, where
       he has every reason to believe it. The same trap the other way: when
       the endings went from 10 to 11, "all 10" is no longer all of them.
       If he does not meet it, his old medal is LEFT where it is. Nothing is
       taken away and nothing untrue is said; he earns the new one properly. */
    const m=MEDBY[nw];
    if(!m||mCur(r,m.m)<m.n)return;
    if(!r.md[nw])r.md[nw]=r.md[old];
    delete r.md[old]; hit=true;
  });
  return hit;
}
/* The points ladder. Below PTS_NEAR_TOP every rung is always on the wall;
   above it they appear three at a time as he climbs (see medShown).
   Nothing here may ever be re-spaced downward - a boy who passed a rung keeps
   the medal, and a rung that moves makes the medal he holds say a new number. */
/* דער פסוק serves 102 pesukim holding 1,084 words it can ask about, measured
   through fpPool and fpAnchors on the merged program. If the pool changes,
   these must change with it - posuk.py compares PKP_TOP against the live
   pool and fails if they drift. */
const PKP_TOP=102;
const PKW_RUNGS=[5,15,40,100,250,550,1000];
const PTS_NEAR_TOP=40000;
const PTS_RUNGS=[50,200,600,1500,3500,8000,18000,40000,
  55000,75000,100000,150000,200000,300000,450000,650000,900000,1250000];
/* the whole list. The early rungs sit close together on purpose. */
function mk(f,m,n,he,en,dhe,den){return {id:f+"_"+m+"_"+n,f:f,m:m,n:n,he:he,en:en,dhe:dhe,den:den};}
const MEDALS=(function(){
  const out=[];
  const gotten="געקענט",got2="mastered";
  /* The top rung was a typed-in 300, which is i31's fault for the third time:
     the bank is the thing that says how many words there are, and the moment
     one is added or taken away a literal here hands a boy a medal he cannot
     win - or says "all" when he is missing one. 2026-12-14 swapped הַזֶּה out
     and וְאִם in, so the count is unchanged today; this is so the next change
     moves the medal with it instead of waiting to be noticed. */
  const WTOP=VWORDS.length;
  [5,10,20,35,55,80,110,145,185,230,265,WTOP]
    .filter((n,i,a)=>n<=WTOP&&a.indexOf(n)===i).forEach(n=>out.push(
    mk("wd","words",n,(n===WTOP?("אַלע "+WTOP+" ווערטער"):n+" ווערטער"),
       (n===WTOP?("All "+WTOP+" words"):n+" words"),gotten,got2)));
  [3,7,12,18,25,33,42,52,60,70].forEach(n=>out.push(
    mk("rt","roots",n,(n===70?"אַלע 70 שרשים":n+" שרשים"),
       (n===70?"All 70 shoroshim":n+" shoroshim"),gotten,got2)));
  /* The top rung is "every one of them", so it must track the table rather
     than a number typed once. תם / תן made it 22 - a medal that says אַלע
     while a boy is missing one is the program telling him something it has
     not checked. AFXN is read from AFFIX itself so the next row moves it. */
  /* Drop a step that lands on the top's heels. The table went 22 -> 19 when
     the four eisan rows became one, which left "18 pieces" and "all 19" a
     single piece apart - two medals for the same afternoon, and the one
     underneath says a number instead of saying אַלע. Filtering by distance
     means the next change to the table fixes itself too. */
  rungsTo([3,6,10,14,18],AFXN.all).forEach(n=>out.push(
    mk("sh","afx",n,(n===AFXN.all?"אַלע תחיליות און סופיות":n+" תחיליות און סופיות"),
       (n===AFXN.all?"Every prefix and ending":n+" prefixes & endings"),gotten,got2)));
  /* דער פסוק. Two ladders, because one would be wrong either way: a posuk is
     ten words on average, so "pesukim finished" alone leaves the family dead
     for his first fortnight, and "words" alone never rewards carrying one
     posuk all the way to the end.
     PKP_TOP and PKW_RUNGS are TYPED, because fpPool is loaded from
     chumash.json long after MEDALS is built and cannot be counted here. That
     makes them the one thing in this file that can go stale the way the
     affix ceilings did - so posuk.py asserts PKP_TOP against the live pool,
     and neither ladder says אַלע: a number cannot be wrong about itself,
     only a promise can.
     No "געקענט" subtitle on either. A word he teitched in a posuk is not a
     skill he has mastered and a posuk he finished is not either - the other
     families count mastery, this one counts work done. */
  PKW_RUNGS.forEach(n=>out.push(
    mk("pk","pkw",n,n+" ווערטער געטייטשט",n+" words teitched","","")));
  /* His call, 2026-12-15. The top two rungs are gone - 45 and אַלע 102 both
     sat at 0 on every wall and read as a locked door rather than a goal.
     So neither posuk ladder says אַלע now, and nothing in this family
     promises the whole pool; it stops at a number a boy can walk to.
     Still filtered against PKP_TOP rather than typed flat, so a pool that
     shrinks can never leave a rung stranded above it. */
  [1,3,8,20].filter(n=>n<=PKP_TOP).forEach(n=>out.push(
    mk("pk","pkp",n,(n===1?"איין פסוק":n+" פסוקים"),
       (n===1?"One possuk":n+" pesukim"),"","")));
  out.push(mk("sh","pre",AFXN.pre,"אַלע תחיליות","Every prefix",gotten,got2));
  out.push(mk("sh","suf",AFXN.suf,"אַלע סופיות","Every ending",gotten,got2));
  /* No אַלע on the top rung any more. It counts nine of the eleven that sit
     on the chart, so "every שימוש letter" would be the program telling him
     something that is not so - the one thing it may never do. A plain number
     is safe: it cannot be wrong about itself, only a promise can. */
  rungsTo([3,6],SHIMN).forEach(n=>out.push(
    mk("sh","shim",n,n+' אותיות השימוש',n+" שימוש letters",gotten,got2)));
  [4,9,16,24,30,36].forEach(n=>out.push(
    mk("et","cells",n,(n===36?"אַלע 36 קאַרטלעך":n+" קאַרטלעך"),
       (n===36?"All 36 cards":n+" cards"),gotten,got2)));
  [["zy","זָכָר יָחִיד"],["zr","זָכָר רַבִּים"],["ny","נְקֵבָה יְחִידָה"],["nr","נְקֵבָה רַבּוֹת"]]
    .forEach(g=>out.push(mk("et","g_"+g[0],9,g[1],g[1],"אַלע 9 קאַרטלעך","all 9 cards")));
  out.push(mk("et","gram",3,"בקי אין דקדוק","Expert in dikduk","זמן, גוף, מין ומספר","tense, person, gender"));
  [1,2,3,5,7].forEach(n=>out.push(
    mk("bn","bin",n,(n===7?"אַלע 7 בנינים":(n===1?"איין בנין":n+" בנינים")),
       (n===7?"All 7 binyanim":(n===1?"1 binyan":n+" binyanim")),gotten,got2)));
  /* טעמים מפסיקים: one medal per level mastered, one for all the stop signs,
     and a ladder for pesukim divided - the real skill, so it climbs highest.
     Both "all" counts are read off the section's own lists. */
  if(typeof TSETS!=="undefined"){
    for(let k=1;k<=TSETS.length;k++)out.push(mk("tm","tlv",k,
      (k===TSETS.length?"אַלע "+k+" לעוועלס":(k===1?"איין לעוועל":k+" לעוועלס"))+" — טעמים",
      (k===TSETS.length?"All "+k+" levels":(k===1?"1 level":k+" levels"))+" - stop signs",gotten,got2));
    /* only the signs a drill can ask - sof posuk, shalsheles and karnei para
       are taught but never asked, so they could never be mastered */
    {const nA=TSIGN.filter(s=>!s.noAsk).length;
    out.push(mk("tm","tsg",nA,"אַלע "+nA+" סטאָפ־צייכנס","All "+nA+" stop signs",gotten,got2));}
    [1,5,15,40,100,250].forEach(n=>out.push(mk("tm","tsp",n,
      (n===1?"איין פסוק צעטיילט":n+" פסוקים צעטיילט"),(n===1?"One possuk divided":n+" pesukim divided"),"","")));
  }
  /* Points are a lifetime total that never goes down, so a ladder with a top
     is a family that one day stops meaning anything - and the boy who reaches
     it is exactly the boy who is working hardest. He was 3,650 points from the
     old top of 40,000 with, in his words, tons of work left to do.
     So the ladder goes on. Everything from 40,000 up is marked `far`: it is
     NOT drawn on the wall until he is within three rungs of it, because ten
     grey tiles stretching to a million is the same fault in a new costume -
     a boy cannot see what his next answer buys him. A boy on day one still
     sees exactly the fifteen points medals he saw before. */
  [5,10,20,35,60].forEach(n=>out.push(
    mk("pt","run",n,n+" נאָכאַנאַנד",n+" in a row","אָן אַ טעות","no mistakes")));
  /* His call, 2026-12-15: a game score does not buy a medal any more.
     כאַפּער and שנעל are gone and a new game gets none either - which is
     also why וואָס טוט דער אויס never got one. A best score is still
     kept in rec.best and still shown on the game's own screen; it is the
     medal that goes. Medals now come from skills, pesukim and points -
     three things a boy earns by knowing something, not by being quick. */
  /* the tier pips: three bands inside each family, so a boy can see at a
     glance which of them was the hard one */
  MFORD.forEach(f=>{
    const l=out.filter(x=>x.f===f);
    l.forEach((x,i)=>{x.t=Math.min(3,Math.floor(i*3/l.length)+1);x.fi=i;x.fn=l.length;});
  });
  /* WEBSITE: titles, the way a game hands them out - one name per family,
     three tiers (X, Super X, X Master), a numeral inside the tier, and what
     the medal was for underneath as its description. Moses, 2026-12-16. */
  const MTITLE={
    wd:["ווערטער־קענער","Word Expert"],
    rt:["שורש־גרעבער","Root Digger"],
    sh:["שימוש־יעגער","Prefix Hunter"],
    et:["זמן־שאַרפשיסער","Tense Sharpshooter"],
    bn:["בנין־בויער","Binyan Builder"],
    tm:["סטאָפ־מייסטער","Stop Master"],
    pk:["פסוק־טייטשער","Possuk Translator"],
    pt:["נאָכאַנאַנד־העלד","Streak Hero"]};
  const ROM=["I","II","III","IV","V","VI","VII","VIII"];
  /* a tier is per ladder, by how far up it the medal sits - a family can hold
     several ladders (pesukim: words teitched AND pesukim finished), and the
     first rung of the second one is not a "Super" anything. A one-rung
     ladder ("every prefix") is the top of its kind. */
  const byLad={};out.forEach(x=>{(byLad[x.f+"|"+x.m]=byLad[x.f+"|"+x.m]||[]).push(x);});
  Object.keys(byLad).forEach(k=>{const l=byLad[k].slice().sort((a,b)=>a.n-b.n);
    l.forEach((x,i)=>{x.t=l.length===1?3:Math.min(3,Math.floor(i*3/l.length)+1);});});
  MFORD.forEach(f=>{
    const T=MTITLE[f]; if(!T)return;
    const l=out.filter(x=>x.f===f);
    [1,2,3].forEach(t=>{
      const inT=l.filter(x=>x.t===t);
      inT.forEach((x,k)=>{
        const num=inT.length>1?" "+ROM[Math.min(k,ROM.length-1)]:"";
        const he=t===1?T[0]:t===2?"גרויסער "+T[0]:"מייסטער "+T[0];
        const en=t===1?T[1]:t===2?"Super "+T[1]:T[1]+" Master";
        x.dhe=x.he+(x.dhe?" "+x.dhe:"");
        x.den=x.en+(x.den?" "+x.den:"");
        x.he=he+num; x.en=en+num;
      });
    });
  });
  return out;
})();
const MEDBY={};MEDALS.forEach(m=>{MEDBY[m.id]=m;});
/* A medal he won that the ladder has since grown past.
   The affix chart has gained a row three times in five days. Each time the
   top rung moves - 19 to 20 tonight - the old medal's id stops being a medal
   at all, so it is not carried (he has not reached the new top, and saying
   he has would be a lie) and it is not drawn either, because the wall only
   draws MEDALS. Measured: a boy with 19 of the 20 who held אַלע 19 ends up
   with the id still in his record, no tile, and his count one lower than
   yesterday. That is "a medal once won stays won" broken by growth rather
   than by the carry, and it is the third time this corner has bitten.
   He really did get all nineteen. So the medal stays on the wall, renamed to
   the plain number it honestly is - אַלע was true of nineteen rows and is not
   true of twenty, but "19" cannot stop being true. */
const MDLADDER={afx:["תחיליות און סופיות","prefixes & endings"],
  pre:["תחיליות","prefixes"],suf:["סופיות","suffixes"],
  shim:["אותיות השימוש","שימוש letters"]};
function medKept(r){
  const out=[];
  if(!r||!r.md)return out;
  Object.keys(r.md).forEach(id=>{
    if(MEDBY[id])return;                       /* still a live medal */
    const m=/^sh_(afx|pre|suf|shim)_(\d+)$/.exec(id);
    if(!m)return;
    const w=MDLADDER[m[1]],n=+m[2];
    out.push({id:id,f:"sh",m:m[1],n:n,kept:true,
      he:n+" "+w[0],en:n+" "+w[1],dhe:"",den:""});
  });
  return out.sort((x,y)=>x.n-y.n);
}
/* won, and it stays won */
function medGot(r,md){
  if(!r)return false;
  if(r.md&&r.md[md.id])return true;
  return mCur(r,md.m)>=md.n;
}
function medCount(r){let n=0;MEDALS.forEach(m=>{if(medGot(r,m))n++;});
  return n+medKept(r).length;}
/* everything he has not got yet, nearest first - "nearest" is how much of it
   is done, not how small the number is, so 28 of 30 words beats 1 of 3 roots */
function medLeft(r){
  /* medShown as well as unwon: a far points rung he is nowhere near is not
     something to aim at, so it does not belong in the case, the rail, the
     drill chip or the three on the first screen either. The NEXT far rung is
     always shown, so there is never nothing left to aim at. */
  return MEDALS.filter(m=>!medGot(r,m)&&medShown(r,m))
    .map(m=>({m:m,cur:mCur(r,m.m),need:m.n}))
    /* nearest by how much of it is done, and where two are equally far -
       which is every medal on a boy's first day - the smaller one first */
    .sort((a,b)=>((b.cur/b.need)-(a.cur/a.need))||(a.need-b.need));
}
/* The three on the first screen take one family each before they take a
   second from any. Sorted purely by distance, a new boy saw 5 words, 10 words
   and 20 words - one family, three times, and no sign that shoroshim or
   binyanim had medals at all. */
function medNear(r,n){
  const all=medLeft(r),out=[],used={};
  all.forEach(x=>{if(out.length<n&&!used[x.m.f]){used[x.m.f]=1;out.push(x);}});
  all.forEach(x=>{if(out.length<n&&out.indexOf(x)<0)out.push(x);});
  return out;
}
function medNext(r){const l=medLeft(r);return l.length?l[0]:null;}
/* the one that belongs to this screen, so the rail over a shoresh drill talks
   about shoroshim and not about points */
function medNextFam(r,fams){
  const l=medLeft(r).filter(x=>fams.indexOf(x.m.f)>=0);
  return l.length?l[0]:null;
}
/* sweep for anything newly won, and hand back the list so one of them can be
   put on the screen. Called from mark() and from the games. */
function medSweep(){
  if(!rec||rec.guest)return [];
  if(!rec.md)rec.md={};
  const fresh=[];
  MEDALS.forEach(m=>{
    if(rec.md[m.id])return;
    if(mCur(rec,m.m)>=m.n){rec.md[m.id]=today();fresh.push(m);}
  });
  if(fresh.length)queueSave();
  return fresh;
}
function medDisc(md,got,size){
  const d=el("div","mdc"+(got?" on":""));
  d.style.setProperty("--d",(size||58)+"px");
  d.style.setProperty("--mf",'var(--mf-'+md.f+')');
  d.style.setProperty("--mfb",'var(--mf-'+md.f+'-b)');
  d.style.setProperty("--mfd",'var(--mf-'+md.f+'-d)');
  /* WEBSITE: a real medal picture per family and tier (bronze, silver, gold) */
  {const im=document.createElement("img");im.className="mdimg";im.alt="";
   im.src=ART+"md_"+md.f+"_"+(md.t||1)+".webp";
   im.onerror=()=>{im.remove();d.classList.remove("hasimg");};
   d.classList.add("hasimg");d.appendChild(im);}
  d.appendChild(medIcon(md.f,got));
  /* the tier pips say which of a family's rungs this was, which is worth
     having on a wall of sixty-five. Under a 112px medal on its own screen
     they are three faint dots and nothing else, so the big one goes without. */
  if((size||58)<90){
    const p=el("div","mpip");
    for(let i=0;i<3;i++){const t=el("i");if(got&&i<md.t)t.className="f";p.appendChild(t);}
    d.appendChild(p);
  }
  return d;
}
/* one medal tile, and the number on it is the point of the whole rebuild */
function medTile(md){
  const got=medGot(rec,md),cur=Math.min(mCur(rec,md.m),md.n);
  const c=el("div","med"+(got?" on":""));
  c.style.setProperty("--mf",'var(--mf-'+md.f+')');
  c.appendChild(medDisc(md,got,58));
  c.appendChild(el("div","mnm",lang==="yi"?md.he:md.en));
  const sub=lang==="yi"?md.dhe:md.den;
  if(sub)c.appendChild(el("div","msb",sub));
  if(got){
    const g=el("div","mnum on");g.textContent="✓ "+tr().mdGot;
    c.appendChild(g);
  }else{
    const b=el("div","mbar");const f=el("i");
    f.style.width=Math.round(100*cur/md.n)+"%";b.appendChild(f);c.appendChild(b);
    const n=el("div","mnum");n.textContent=nFmt(cur)+" / "+nFmt(md.n);
    c.appendChild(n);
  }
  return c;
}
/* ---------- the moment ----------
   A medal lands on the screen it was won on, with what it was, how many he
   has now, and the next one already named. */
let medQ=[];
/* A timed game must not have a full-screen medal dropped on top of it - the
   clock keeps running and he loses the round he was in the middle of. While
   a game is live the moment waits in the queue and is shown the moment he is
   back on an ordinary screen. */
/* view===5 was the whole test until seq 291 moved בוי דעם פּסוק out of the
   games tab and into דער פסוק. From then until now a medal COULD be dropped
   on that game while he was mid-question - the one thing the comment above
   says must not happen. The same room check was added to the medal rail in
   that publish and this one was missed. A game is live wherever it is
   drawn. */
/* Is he part way through a posuk? Some word of the one he is on has been
   settled and he has not pressed "I'm done" yet. */
function fpBusy(){try{
  if(view!==0)return false;
  const R=rec&&rec.fp; if(!R)return false;
  const k=R.k; if(!k)return false;
  if(R.done&&R.done[k])return false;          /* graded - he is finished */
  const W=R.h&&R.h[k]; if(!W)return false;
  for(const i in W){const st=W[i];
    if(st&&typeof st==="object"&&(st.m||st.shown||st.keep))return true;}
  return false;
}catch(e){return false;}}
/* A medal waits for a quiet moment. It already waited for a game to end;
   it did NOT wait for a posuk, and a posuk is the longest unbroken piece of
   work in the program - eight to twelve words, each one typed.
   Found by a rig, not by eye: a check that answers a posuk word by word
   could only ever answer THREE of them, because the fourth right answer
   crossed a rung and #mwscrim came up over the page and swallowed every
   click after it. A boy loses nothing - the posuk is still there behind it -
   but he is pulled out of the one task that asks him to hold a thought, and
   the medal he is being congratulated for is usually for the posuk he has
   not finished. It now lands when he presses "I'm done", or when he leaves. */
function medHold(){try{
  /* MY COPY: nothing pops up in the middle of a lesson; it waits for the end */
  if(lessonOn){const li=lessonInfo();if(li.on)return true;}
  return !!(G&&gSel&&(view===5||(view===0&&gSel==="pasuk"))) || fpBusy();
}catch(e){return false;}}
function medShow(md){
  if(!md)return;
  if(medHold()){medQ.push(md);return;}
  const old=document.getElementById("mwscrim");
  if(old){medQ.push(md);return;}
  const scrim=el("div");scrim.id="mwscrim";scrim.className="mwscrim";
  /* body carries no dir - the program sets it on `wrap` - so a scrim parented
     to body falls back to LTR and the full stop at the end of a Yiddish line
     jumps to the wrong end of it. The tour scrim already does this. */
  scrim.setAttribute("dir",tr().dir);
  const box=el("div","mwin");
  box.appendChild(el("div","burst"));
  const d=el("div","mwd");
  d.appendChild(medDisc(md,true,112));
  box.appendChild(d);
  box.appendChild(el("div","mwc",tr().mdNew));
  const h=el("h3");h.textContent=lang==="yi"?md.he:md.en;box.appendChild(h);
  const sub=lang==="yi"?md.dhe:md.den;
  if(sub)box.appendChild(el("div","mwc",sub));
  const pz=el("div","mwp");pz.textContent=tr().mdHave.replace("{n}",medCount(rec));
  box.appendChild(pz);
  const nx=medNext(rec);
  if(nx){
    const row=el("div","mwn");
    row.appendChild(medDisc(nx.m,false,38));
    const t=el("div","t");
    const b=el("b");b.textContent=lang==="yi"?nx.m.he:nx.m.en;t.appendChild(b);
    t.appendChild(el("div",null,tr().mdThen+" · "+
      tr().mdMore.replace("{n}",nFmt(Math.max(0,nx.m.n-nx.cur)))));
    row.appendChild(t);
    box.appendChild(row);
  }
  const go=el("button","mwgo",tr().mdGo);go.type="button";
  const close=()=>{scrim.remove();
    if(medQ.length){const n2=medQ.shift();medShow(n2);}
    else if(sessDone()&&!sessLoad().shown)sessShow();
    else render();};
  go.onclick=close;
  scrim.onclick=(e)=>{if(e.target===scrim)close();};
  box.appendChild(go);
  scrim.appendChild(box);
  document.body.appendChild(scrim);
  try{sWin();confetti(90);}catch(e){}
}
/* ---------- the sitting ----------
   His call, 2026-12-10: a small goal every time he opens the program, and
   nothing is taken away for not finishing it. There is no day streak and
   there never will be - a boy who is away for Shabbos, yom tov or a week of
   being sick comes back to exactly what he left.

   The sitting is kept for two hours so a reload does not wipe it, and after
   that gap the next answer starts a fresh one at 0. */
/* His call, 2026-12-10: *"12 is a small sitting goal. Maybe make it 20."*
   Twenty right answers is about ten minutes for a boy who knows his work and
   is still reachable for one who does not, because nothing is lost by missing
   it - the ring simply starts again at 0 next sitting. */
const GOAL_N=20;
const TASKS=[
 {id:"roots",k:"tkRoots",n:5,cat:"roots",v:2},
 {id:"words",k:"tkWords",n:8,cat:"words",v:1},
 {id:"afx",  k:"tkAfx",  n:5,cat:"affix",v:8},
 {id:"cells",k:"tkCells",n:5,cat:"cells",v:3},
 {id:"bin",  k:"tkBin",  n:4,cat:"binyan",v:4},
 {id:"any",  k:"tkAny",  n:15,cat:""}
];
let sess=null;
function sessLoad(){
  if(sess&&sess.who===(rec?rec.id:""))return sess;
  sess=null;
  const v=lsGet("sess");
  if(v&&typeof v==="object"&&(Date.now()-(v.ts||0))<7200000&&v.who===(rec?rec.id:"")){sess=v;return sess;}
  return sessNew();
}
function sessNew(){
  const t=TASKS[Math.floor(Math.random()*TASKS.length)];
  sess={who:rec?rec.id:"",ts:Date.now(),n:0,task:t.id,tn:0,shown:false,pts:0,mast:0,md:0};
  lsSet("sess",sess);
  return sess;
}
function taskOf(ss){for(let i=0;i<TASKS.length;i++)if(TASKS[i].id===ss.task)return TASKS[i];return TASKS[5];}
/* what a right answer does to the sitting. Called from mark(), so every drill
   and every game feeds the same ring without any of them knowing about it. */
function sessRight(ids){
  if(!rec||rec.guest)return;
  const ss=sessLoad();
  if((Date.now()-(ss.ts||0))>7200000)sessNew();
  const s2=sessLoad();
  s2.ts=Date.now();
  s2.n=(s2.n||0)+1;
  s2.pts=(s2.pts||0)+10;
  const t=taskOf(s2);
  if(!t.cat)s2.tn=(s2.tn||0)+1;
  else if((ids||[]).some(id=>{const k=SKILLS.filter(x=>x.id===id)[0];return k&&k.cat===t.cat;}))
    s2.tn=(s2.tn||0)+1;
  lsSet("sess",s2);
}
function sessDone(){const ss=sessLoad();return (ss.n||0)>=GOAL_N;}
/* the ring, drawn rather than imaged so it takes the theme colours */
function goalRing(pct,size,col,txt,ink){
  const sz=size||44,sw=Math.max(4,Math.round(sz*0.135)),r=(sz-sw)/2,c=2*Math.PI*r;
  const w=el("div","gring");w.style.width=sz+"px";w.style.height=sz+"px";
  const sv=document.createElementNS("http://www.w3.org/2000/svg","svg");
  sv.setAttribute("viewBox","0 0 "+sz+" "+sz);
  sv.setAttribute("width",sz);sv.setAttribute("height",sz);
  sv.style.transform="rotate(-90deg)";
  sv.innerHTML='<circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" fill="none" stroke="var(--line)" stroke-width="'+sw+'"/>'+
    '<circle cx="'+sz/2+'" cy="'+sz/2+'" r="'+r+'" fill="none" stroke="'+(col||"var(--accent)")+
    '" stroke-width="'+sw+'" stroke-linecap="round" stroke-dasharray="'+c+
    '" stroke-dashoffset="'+(c*(1-Math.max(0,Math.min(1,pct))))+'"/>';
  w.appendChild(sv);
  const b=el("b");b.textContent=txt;
  b.style.fontSize=Math.max(11,Math.round(sz*0.30))+"px";
  if(ink)b.style.color=ink;
  w.appendChild(b);
  return w;
}
/* the close-out. It counts up what the sitting was worth and then gets out of
   the way; nothing is lost by walking away before it. */
function sessShow(){
  const ss=sessLoad();
  if(ss.shown)return;
  if(medHold())return;            /* it waits for the game to finish */
  if(document.getElementById("mwscrim"))return;
  ss.shown=true;lsSet("sess",ss);
  const scrim=el("div");scrim.id="mwscrim";scrim.className="mwscrim";
  scrim.setAttribute("dir",tr().dir);
  const box=el("div","mwin gdone");
  box.appendChild(el("div","burst"));
  const d=el("div","mwd");
  d.appendChild(goalRing(1,96,"#7CF5C4",String(ss.n||0),"#fff"));
  box.appendChild(d);
  const h=el("h3");h.textContent=tr().goalDone;box.appendChild(h);
  box.appendChild(el("div","mwc",tr().goalSub.replace("{n}",nFmt(ss.n||0))));
  const l=el("div","lst");
  const row=(a,b2)=>{const r2=el("div");r2.appendChild(el("span",null,a));
    const bb=el("b");bb.textContent=b2;r2.appendChild(bb);l.appendChild(r2);};
  if(ss.mast)row(tr().goalNew,"+"+ss.mast);
  if(ss.md)row(tr().goalMd,String(ss.md));
  box.appendChild(l);
  /* Two buttons, because one that said "enough for today" and then dropped him
     back into the drill was promising something it did not do - his finding,
     2026-12-10: "i clicked it, and it just continued the drill." Now ווייטער
     carries on and גענוג פאַר היינט takes him to the first screen, which is
     where a sitting actually ends. */
  const go=el("button","mwgo",tr().mdGo);go.type="button";
  const shut=()=>{scrim.remove();};
  go.onclick=()=>{shut();render();};
  const stop=el("button","mwgo ghost2",tr().goalEnough);stop.type="button";
  stop.onclick=()=>{shut();atHome=true;fromHome=false;subView=null;render();try{window.scrollTo({top:0});}catch(e){}};
  scrim.onclick=(e)=>{if(e.target===scrim)go.onclick();};
  box.appendChild(go);
  box.appendChild(stop);
  scrim.appendChild(box);
  document.body.appendChild(scrim);
  try{sWin();confetti(80);}catch(e){}
}
/* ---------- the rail ----------
   The next medal of whatever he is working on, sitting on top of the drill
   with a bar that moves on every right answer, plus the sitting ring and the
   task. He never has to go and look for any of it. */
const P_TASK="M12 2l2.9 6.3 6.6.8-4.9 4.6 1.3 6.7L12 17l-5.9 3.4 1.3-6.7L2.5 9.1l6.6-.8z";
/* Which medal families belong to the screen he is on. One source, because the
   rail on the section page and the chip inside the drill must never disagree
   about what he is working towards. The posuk screen credits words, shoroshim
   and שימוש letters, so it names those three and not a game score. */
function railFams(){
  const R=[["pk"],["wd"],["rt"],["et"],["bn"],MFORD,null,null,["sh"]];
  return R[view]||null;
}
function medRail(fams){
  if(!rec||rec.guest)return null;
  const wrap=el("div");
  const ss=sessLoad();
  const nx=medNextFam(rec,fams&&fams.length?fams:MFORD)||medNext(rec);
  const rail=el("div","mrail");
  if(nx){
    const md=nx.m,cur=Math.min(nx.cur,md.n),left=md.n-cur;
    rail.style.setProperty("--mf",'var(--mf-'+md.f+')');
    rail.style.setProperty("--mfb",'var(--mf-'+md.f+'-b)');
    rail.style.setProperty("--mfd",'var(--mf-'+md.f+'-d)');
    rail.appendChild(medDisc(md,false,38));
    const w=el("div","rbw");
    w.appendChild(el("div","rt1",lang==="yi"?md.he:md.en));
    const b=el("div","mbar");const f=el("i");
    f.style.width=Math.round(100*cur/md.n)+"%";b.appendChild(f);w.appendChild(b);
    rail.appendChild(w);
    const n=el("div","rn");n.textContent=tr().mdMore.replace("{n}",nFmt(left));
    rail.appendChild(n);
  }else{
    rail.style.setProperty("--mf","var(--accent)");
    rail.appendChild(goalRing(Math.min(1,(ss.n||0)/GOAL_N),38,"var(--accent)",String(ss.n||0)));
    const w=el("div","rbw");
    w.appendChild(el("div","rt1",tr().goalT));
    rail.appendChild(w);
  }
  wrap.appendChild(rail);
  /* FX.onebar: inside a section the medal bar is enough; the task bar stays
     on the games shelf, where choosing what to do next is the point */
  if(FX.onebar&&view!==V_GAMES)return wrap;
  /* the sitting ring and the task ride under it */
  const t=taskOf(ss),need=t.n,have=Math.min(ss.tn||0,need);
  /* the task is a door: press it and it opens the section it is asking for.
     Only where there is somewhere to go - the catch-all task has no section,
     and neither does standing in it already. */
  const door=(t.v!=null&&view!==t.v);
  const gr=door?el("button","gtask gdoor"):el("div","gtask");
  if(door){
    gr.type="button";
    gr.setAttribute("aria-label",tr()[t.k].replace("{n}",String(need))+" \u2014 "+tr().tabs[t.v]);
    gr.onclick=()=>{if(typeof gStop==="function"){gStop();gSel=null;}
      subView=null;view=t.v;atHome=false;fromHome=false;render();try{window.scrollTo({top:0});}catch(e){}};
  }
  gr.appendChild(svg(P_TASK));
  const g1=el("div");
  g1.appendChild(el("div","g1",tr()[t.k].replace("{n}",String(need))));
  gr.appendChild(g1);
  const gn=el("div","gn");gn.textContent=have+"/"+need;
  gr.appendChild(gn);
  wrap.appendChild(gr);
  return wrap;
}
/* the chip under his name on the first screen: how many he has, in the
   colour of the family he won his last one in */
function medChip(){
  if(!rec)return null;
  const n=medCount(rec);
  if(!n)return null;
  let last=null;
  MEDALS.forEach(m=>{if(rec.md&&rec.md[m.id])last=m;});
  if(!last)MEDALS.forEach(m=>{if(medGot(rec,m))last=m;});
  const c=el("span","ttl");
  if(last)c.style.setProperty("--mf",'var(--mf-'+last.f+')');
  c.appendChild(svg(P_STAR));
  c.appendChild(document.createTextNode(n+" "+tr().badges));
  return c;
}
/* Which medals a boy is shown. Everything except a `far` rung he is nowhere
   near: those come into view three at a time, so there is always a next one
   and never a wall of unreachable grey. A far rung he has already won stays
   shown for ever - a medal once won stays won, and that includes being seen. */
function medShown(r,md){
  if(!md.far)return true;
  if(medGot(r,md))return true;
  /* Count EVERY rung of this ladder below it that he has not got, not only
     the far ones. Counting far rungs alone put 55,000, 75,000 and 100,000 on
     the wall on day one, when he had nothing - which is the wall of
     unreachable grey this rule exists to prevent. */
  let ahead=0;
  for(let i=0;i<MEDALS.length;i++){
    const x=MEDALS[i];
    if(x.f!==md.f||x.m!==md.m||x.n>=md.n)continue;
    if(!medGot(r,x))ahead++;
  }
  return ahead<3;
}
function badgeWall(){
  const box=el("div");
  MFORD.forEach(f=>{
    const list=MEDALS.filter(m=>m.f===f&&medShown(rec,m))
      .concat(medKept(rec).filter(m=>m.f===f));
    const got=list.filter(m=>medGot(rec,m)).length;
    const h=el("div","mfh");
    h.style.setProperty("--mf",'var(--mf-'+f+')');
    h.appendChild(el("span","mfn",lang==="yi"?MFAM[f].he:MFAM[f].en));
    const cnt=el("span","mfc");cnt.textContent=got+" / "+list.length;
    h.appendChild(cnt);
    box.appendChild(h);
    const w=el("div","medw");
    list.forEach(m=>w.appendChild(medTile(m)));
    box.appendChild(w);
  });
  return box;
}

(function(){
  /* back to the three doors from anywhere */
  const b=$("#homebtn");
  const P_HOME="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z";
  b.appendChild(svg(P_HOME));
  b.setAttribute("title",tr().homeBack);
  b.onclick=()=>{goHome();};
})();
(function(){
  const b=$("#sndbtn");
  function paint(){
    b.innerHTML="";b.appendChild(svg(sndOn?P_SND:P_MUTE));
    b.setAttribute("aria-pressed",sndOn?"true":"false");
    b.setAttribute("title",sndOn?tr().sndOn:tr().sndOff);
  }
  b.onclick=()=>{sndOn=!sndOn;lsSet("snd",sndOn);paint();if(sndOn)sGood();};
  paint();
})();

