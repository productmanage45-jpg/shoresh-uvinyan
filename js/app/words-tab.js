"use strict";
/* ---------- VIEW 1: the words ---------- */
let vsSel=[0],vwMode="list";
function curWords(){const a=[];VSETS.forEach((st,i)=>{if(vsSel.indexOf(i)>=0)st.words.forEach(w=>a.push(w));});return a;}
/* everything he has already been let into - the pool a review can draw on */
function openWords(){
  const cap=unlockedUpTo(VSETS,st=>st.words.map(w=>"w_"+w.k)),a=[];
  VSETS.forEach((st,i)=>{if(i<=cap)st.words.forEach(w=>a.push(w));});
  return a;
}
function selLabel(){
  const n=vsSel.slice().sort((x,y)=>x-y).map(i=>VSETS[i].n);
  if(!n.length)return "";
  let txt;
  if(n.length>2&&n[n.length-1]-n[0]===n.length-1)txt=n[0]+"\u2013"+n[n.length-1];
  else txt=n.join(", ");
  return tr().lvl+" "+txt+" \u00b7 "+curWords().length+" "+(lang==="yi"?"ווערטער":"words");
}
let fIdx=0,fFlip=false,fq=null;
let mq=null,mIdx=0,mSel=null,mShown=false,mRight=0,mTotal=0,mDir=[];
function allWords(){const a=[];VSETS.forEach(st=>st.words.forEach(w=>a.push(w)));return a;}
/* Wrong answers from a band around the word's OWN level, not from all fifty.
   The right answer has always come from the level the boy is on; the foils
   used to come from everywhere. Level 1 holds the short everyday words -
   נישט, און, אַ - and the far levels hold long teitchen, so on his first day
   the right answer was simply the shortest thing on the screen, and "pick the
   shortest" was right 68% of the time without reading a word.
   The band starts narrow and widens only until there are enough to choose
   from, so a level near the top or the bottom still gets real foils. */
function nearWords(w,want,pool){
  const need=Math.max(3,want||4);
  const base=(pool&&pool.length?pool:allWords()).filter(x=>x.k!==w.k);
  const li=SETOF[w.k];
  /* Two rules, and both of them matter.

     The foils come out of the levels the ANSWER came out of, so nothing
     about where a word is from can mark it as a foil.

     And out of a BAND around the answer's own level inside that, which is
     the part that is easy to miss: the drill does not draw evenly from the
     levels he has open - gWeight makes the last few come up about four
     times as often - so "the same levels" is not the same distribution.
     With the answer leaning on levels 8 to 10 and the foils spread evenly
     over 1 to 10, the answer was the longest thing on the screen a third
     of the time. The band is the smallest one that can fill the question,
     so a boy on level 1 is asked about level 1 against level 1. */
  if(typeof li==="number")
    for(let band=2;band<=VSETS.length;band+=2){
      const near=base.filter(x=>Math.abs((SETOF[x.k]|0)-li)<=band);
      if(near.length>=need)return shuffle(near);
    }
  if(base.length>=need)return shuffle(base);
  return shuffle(allWords().filter(x=>x.k!==w.k));
}
/* the level he is working on: the first one he has not finished */
/* MY COPY: the level the teacher put him on; he works up from there */
let CLASSLV={};
/* With accounts each boy has his own sheet, levels/<id>, so a teacher only
   ever reads and writes the sheets of his own boys. Before, it was one sheet
   with every boy in the school on it. */
async function loadClassLv(){
  if(!store.db)return;
  if(acctOn()){
    try{const s=await store.db.collection("levels").get();const o={};
      s.docs.forEach(d=>{o[d.id]=Object.assign({},d.data()||{});});CLASSLV=o;}catch(e){}
    return;
  }
  try{const d=await store.db.doc("class/levels").get();if(d&&d.exists)CLASSLV=Object.assign({},d.data()||{});}catch(e){}
}
async function setClassLv(id,key,v){
  CLASSLV[id]=Object.assign({},CLASSLV[id]||{});CLASSLV[id][key]=v;
  if(!store.db)return;
  if(acctOn()){
    try{const d=await store.db.doc("levels/"+id).get();
      const cur=Object.assign({},(d&&d.exists&&d.data())||{});cur[key]=v;
      await store.db.doc("levels/"+id).set(cur);CLASSLV[id]=cur;saveFail(false);}catch(e){saveFail(true);}
    return;
  }
  try{const d=await store.db.doc("class/levels").get();
    const cur=Object.assign({},(d&&d.exists&&d.data())||{});
    cur[id]=Object.assign({},cur[id]||{});cur[id][key]=v;
    await store.db.doc("class/levels").set(cur);CLASSLV=cur;saveFail(false);}catch(e){saveFail(true);}
}
/* MY COPY: when the teacher puts a boy on a level, everything below it counts
   as known - his word count, his doors and his medals all move with it.
   Moses, 2026-12-16: "when a level is updated, the kid's word knowledge should
   also automatically be updated." Credited items are marked lc so they are not
   pulled into review as if he had just learned them. */
function lvSetsAll(){return [[VSETS,st=>st.words.map(w=>"w_"+w.k)],[SHSETS,st=>st.roots.map(r=>"r_"+r)],[ASETS,aIdsOf]];}
function lvCredit(r,dry){
  if(!r||r.guest)return 0;
  const t=CLASSLV[r.id]||r.tlv||{};
  let n=0;
  lvSetsAll().forEach(([sets,idsOf])=>{
    const T0=t[unlKey(sets)], T=(typeof T0==="number"&&T0>0)?T0:0;
    /* Moses: "whatever level the person is put at, the words are the same."
       Credit follows the level both ways - put him lower and the words that
       were only credited (never earned by him) above the new level come off. */
    for(let i=T;i<sets.length;i++)idsOf(sets[i]).forEach(id=>{
      const sk=r.skills&&r.skills[id];
      if(!sk||!sk.lc)return;
      n++; if(dry)return;
      sk.m=false;sk.st=0;delete sk.lc;delete sk.rv;
    });
    for(let i=0;i<Math.min(T,sets.length);i++)idsOf(sets[i]).forEach(id=>{
      const sk=r.skills&&r.skills[id];
      if(sk&&sk.m)return;
      n++; if(dry)return;
      if(!r.skills)r.skills={};
      const s2=r.skills[id]||(r.skills[id]={a:0,c:0,st:0,m:false});
      s2.m=true;s2.st=Math.max(s2.st||0,4);s2.lc=1;s2.em=1;
    });
  });
  /* medals that only the credit won come off with it */
  if(n&&!dry&&r.md)MEDALS.forEach(m=>{if(r.md[m.id]==="lc"&&mCur(r,m.m)<m.n)delete r.md[m.id];});
  return n;
}
function tlvOf(sets){const t=(rec&&CLASSLV[rec.id])||(rec&&rec.tlv);const v=t?t[unlKey(sets)]:0;
  return Math.max(0,Math.min((typeof v==="number"?v:0),sets.length-1));}
function myLevel(sets,idsOf){
  for(let i=tlvOf(sets);i<sets.length;i++){
    const ids=idsOf(sets[i]);
    if(ids.some(id=>!(rec&&rec.skills[id]&&rec.skills[id].m)))return i;
  }
  return sets.length-1;
}
/* has he answered anything yet, anywhere? */
/* A boy was handed fifty levels at once and left to pick. Now one level is
   open at a time: finish it and the next one opens. The mark is a high-water
   mark on purpose - mastery can come off a skill he later fumbles, and the
   level loses its star, but a level he has once opened never shuts again. */
function unlKey(sets){return sets.key||(sets===VSETS?"words":(sets===SHSETS?"roots":"other"));}
/* MY COPY: progress through one level, with credit for every right answer on
   the way to mastering an item - so the bar moves while he works, not only
   when a word finally reaches four in a row. */
function lvlDoneNote(sets,idsOf,fc){
  try{
    if(!rec||rec.guest)return;
    const lv=sets===VSETS?(vsSel&&vsSel[0]):(shSel&&shSel[0]);
    if(typeof lv!=="number"||!levelDone(sets,idsOf,lv))return;
    const nx=sets[lv+1];
    const t=lang==="yi"?("לעוועל "+sets[lv].n+" ✓ פאַרטיק!"+(nx?" לעוועל "+nx.n+" איז אָפן.":""))
                       :("Level "+sets[lv].n+" ✓ done!"+(nx?" Level "+nx.n+" is open.":""));
    const b=el("div","lvdone",t);
    const h=fc.querySelector(".fscore");if(h&&h.nextSibling)fc.insertBefore(b,h.nextSibling);else fc.appendChild(b);
  }catch(e){}
}
function lvlProg(ids,n,prevN,total){
  let sum=0,done=0;
  ids.forEach(id=>{const s=rec&&rec.skills[id];if(!s)return;
    if(s.m){sum+=1;done++;}else sum+=Math.min(s.st||0,3)/4;});
  const pct=ids.length?Math.round(100*sum/ids.length):0;
  let lab=(lang==="yi"
    ?done+" פון "+ids.length+" געקענט · "+pct+"% פון לעוועל "+n
    :done+" of "+ids.length+" learned · "+pct+"% of Level "+n);
  /* FX.hero: one count, then where this level sits in the section - the
     percent only said the same thing as the count a second time */
  if(FX.hero&&total)lab=(lang==="yi"
    ?done+" פון "+ids.length+" געקענט · לעוועל "+n+" פון "+total
    :done+" of "+ids.length+" learned · Level "+n+" of "+total);
  if(pct===0&&prevN)lab=(lang==="yi"?"לעוועל "+prevN+" ✓ פאַרטיק · ":"Level "+prevN+" ✓ done · ")+lab;
  return {pct:pct,done:done,lab:lab};
}
function levelDone(sets,idsOf,i){
  if(!rec||i<0||i>=sets.length)return false;
  const ids=idsOf(sets[i]);
  return ids.length>0&&ids.every(id=>rec.skills[id]&&rec.skills[id].m);
}
function unlockedUpTo(sets,idsOf){
  if(!rec)return 0;
  if(!rec.unl||typeof rec.unl!=="object")rec.unl={};
  const k=unlKey(sets);
  let u=Math.max(0,Math.min(Math.max(rec.unl[k]||0,tlvOf(sets)),sets.length-1));
  while(u<sets.length-1&&levelDone(sets,idsOf,u))u++;
  if(u!==(rec.unl[k]||0)){rec.unl[k]=u;queueSave();}
  return u;
}
function clampSel(sel,max){
  const out=sel.filter(i=>i<=max);
  sel.length=0;(out.length?out:[max]).forEach(i=>sel.push(i));
  return sel;
}
function hasStarted(){
  if(!rec||!rec.skills)return false;
  for(const k in rec.skills){const d=rec.skills[k];if(d&&d.a>0)return true;}
  return !!(rec.pts>0);
}
function myWordLevel(){return myLevel(VSETS,st=>st.words.map(w=>"w_"+w.k));}
function myRootLevel(){return myLevel(SHSETS,st=>st.roots.map(r=>"r_"+r));}
function wordState(w){return (rec&&rec.skills["w_"+w.k])||{a:0,c:0,st:0,m:false};}
function teitch(w){return lang==="yi"?w.yi:w.en;}
let lpAll=false;
let selfHard=lsGet("hard")||{};
function selfRate(w,knew){
  /* his own word, kept only to decide which cards come back - never mastery */
  if(knew)delete selfHard[w.k]; else selfHard[w.k]=1;
  lsSet("hard",selfHard);
}
function buildFq(){
  const ws=curWords();
  const hard=[],rest=[];
  ws.forEach(w=>(selfHard[w.k]?hard:rest).push(w));
  fq=shuffle(hard).concat(shuffle(rest));   /* what he struggled with comes first */
  fIdx=0;fFlip=false;
}
/* "חזר אויף וואָס איז שוואַך" builds the queue out of the words he has actually
   got wrong, wherever they sit, instead of the levels that happen to be picked */
let vwReview=false;
/* MY COPY: one sitting = one level. "My words" and "My shoroshim" used to
   ask each word about once, so mastering six words took four sittings. Now
   the lesson asks every word as many times as it still needs (4 for a new
   word), in rounds so the same word is never twice in a row. A word he gets
   wrong loses one step and is put back at the end, until he has it. */
const FIT_N=4;
let mFit=false,dFit=false,FIT=false,dPool=null;
function fitNeed(id){const s=rec&&rec.skills[id];if(!s)return FIT_N;if(s.m)return 0;
  return Math.max(1,FIT_N-(s.st||0));}
/* units: [{key, need}] -> one array of keys, in rounds */
function fitRounds(units){
  /* always take one of the words with the most still to go, but never the one
     just asked (nor the one before it, when there is any other choice) */
  const left={};units.forEach(u=>{left[u.key]=u.need;});
  const out=[];
  for(;;){
    const keys=shuffle(Object.keys(left).filter(k=>left[k]>0));
    if(!keys.length)break;
    const last=out[out.length-1],prev=out[out.length-2];
    let pool=keys.filter(k=>k!==last&&k!==prev);
    if(!pool.length)pool=keys.filter(k=>k!==last);
    if(!pool.length)pool=keys;
    pool.sort((a,b)=>left[b]-left[a]);
    const k=pool[0];out.push(k);left[k]--;
  }
  return out;
}
/* put a repeat back into the queue at least two places after the current one,
   not glued to another copy of itself */
function fitInsert(q,at,item,same){
  let pos=Math.min(q.length,at+3);
  while(pos<q.length&&(same(q[pos-1])||same(q[pos])))pos++;
  q.splice(pos,0,item);return pos;
}
function buildMq(fit){
  if(fit!==undefined)mFit=!!fit&&!vwReview;
  if(mFit&&!vwReview){
    const ws0=curWords(),byK={};ws0.forEach(w=>{byK[w.k]=w;});
    const units=ws0.map(w=>({key:w.k,need:fitNeed("w_"+w.k)})).filter(u=>u.need>0);
    /* a level he has already finished still gets one pass of each word */
    const use=units.length?units:ws0.map(w=>({key:w.k,need:1}));
    mq=fitRounds(use).map(k=>byK[k]);mIdx=0;mSel=null;mShown=false;mRight=0;mTotal=0;
    mDir=mq.map(()=>Math.random()<0.5?1:0);return;
  }
  const ws=vwReview?allWords().filter(isHardWord)
    :withDue(curWords(),openWords(),w=>"w_"+w.k,6);
  const weak=[],done=[];ws.forEach(w=>(wordState(w).m?done:weak).push(w));
  mq=qFit(shuffle(weak).concat(shuffle(done)),vwReview?1:vsSel.length);mIdx=0;mSel=null;mShown=false;mRight=0;mTotal=0;
  /* Half the cards run backwards - the teitch on top and the loshon kodesh
     words as the answers. Recognising a word is not the same as producing it,
     and a boy who only ever sees it one way learns the position of the right
     button, not the word. */
  mDir=mq.map(()=>Math.random()<0.5?1:0);
}
function viewVocab(){
  host.appendChild(sectionBand(1));
  const mb=el("div","scopebar");mb.style.marginTop="14px";
  [["list",tr().vlist],["cards",tr().vcards],["quiz",tr().testBtn]].forEach(m=>{
    const b=el("button","pbtn",m[1]);b.type="button";
    b.setAttribute("aria-pressed",vwMode===m[0]?"true":"false");
    b.onclick=()=>{vwMode=m[0];vwReview=false;if(m[0]==="cards")buildFq();if(m[0]==="quiz")buildMq(false);render();};
    mb.appendChild(b);});
  host.appendChild(mb);

  if(vwReview){
    /* There used to be a red banner here saying "only what is shaky - 8" with
       a way out. He is already in the chzore he just asked for, and the way
       out is the tab strip, so it was a line to read before every round for
       nothing. Only the empty case still says anything. */
    if(!(mq&&mq.length)){
      const c2=el("div","card");c2.style.marginTop="14px";
      c2.appendChild(el("div","note",tr().weakNone));
      host.appendChild(c2);return;
    }
    vocabQuiz();return;
  }
  /* the placement check is for a boy who has just been added - once he has
     answered anything at all it is clutter, and he can still reach it from
     the empty state on his very first visit */
  if(rec&&!rec.guest&&!hasStarted()&&!rec.placed&&!(FX.teacher&&!melamed)){
    const pl=el("div","chiprow");
    const plb=el("button","pbtn",tr().place);plb.type="button";
    plb.onclick=()=>{plQ=null;subView="place";render();};
    pl.appendChild(plb);host.appendChild(pl);
  }

  const resync=()=>{vwReview=false;fq=null;mq=null;if(vwMode==="cards")buildFq();if(vwMode==="quiz")buildMq(false);render();};
  const bar2=el("div","scopebar");bar2.style.marginTop="12px";
  const lab=el("div","note",selLabel());lab.style.cssText="flex:1 1 100%;margin:0";
  bar2.appendChild(lab);
  const wcap=unlockedUpTo(VSETS,st=>st.words.map(w=>"w_"+w.k));
  clampSel(vsSel,wcap);
  const upto=el("button","pbtn",tr().upto);upto.type="button";
  upto.onclick=()=>{const hi=Math.min(Math.max.apply(null,vsSel),wcap);vsSel=[];for(let i=0;i<=hi;i++)vsSel.push(i);resync();};
  const allb=el("button","pbtn",tr().alllv);allb.type="button";
  allb.onclick=()=>{vsSel=[];for(let i=0;i<=wcap;i++)vsSel.push(i);resync();};
  const one=el("button","pbtn",tr().onelv);one.type="button";
  one.onclick=()=>{vsSel=[Math.min(Math.max.apply(null,vsSel),wcap)];resync();};
  if(wcap>=1){bar2.appendChild(upto);bar2.appendChild(allb);bar2.appendChild(one);}
  host.appendChild(bar2);
  host.appendChild(levelPath(VSETS,vsSel,st=>[
      rec?st.words.filter(w=>{const d=rec.skills["w_"+w.k];return d&&d.m;}).length:0,
      st.words.length],resync,null,wcap));
  if(rec&&vsSel.length===1){
    const st=VSETS[vsSel[0]];
    const sr=el("div","chiprow");
    sr.appendChild(starRow(levelStars(st),3));
    const done=st.words.filter(w=>{const d=rec.skills["w_"+w.k];return d&&d.m;}).length;
    const n=el("span",null,done+" / "+st.words.length+" "+tr().mastered);
    n.style.cssText="font-size:.82rem;color:var(--muted);font-variant-numeric:tabular-nums";
    sr.appendChild(n);
    const sk=streakChip();if(sk)sr.appendChild(sk);
    host.appendChild(sr);
  }
  host.appendChild(whyNote("wordhint",tr().wordhint+" "+tr().pipHint));

  if(vwMode==="list")vocabList();
  else if(vwMode==="cards")vocabCards();
  else vocabQuiz();
  if(!lessonOn&&vwMode==="list")host.appendChild(allWordsFold());
}
/* i6: these word-card notes were one Hebrew sentence shown to both sides, so
   an English reader got a box he could not read on the first screen of the
   words tab, in all three of its modes. His call, 2026-12-10: the Hebrew
   TERMS stay - a boy has to meet the real word - so the English note keeps
   the Hebrew words it is comparing and explains them in English. .lhbox.en
   was already in the stylesheet, waiting for exactly this: the box is forced
   rtl, and an English sentence in it comes out scrambled without that class. */
function noteBox(w){
  if(!w||!w.note)return null;
  if(lang==="yi")return el("div","lhbox",w.note);
  const n=el("div","lhbox en");
  n.innerHTML=hebIsolate(w.enote||w.note);
  return n;
}
function vocabList(){
  const g=el("div");g.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:10px;margin-top:12px";
  curWords().forEach(w=>{
    const d=wordState(w);
    const c=el("div","card");c.style.cssText="padding:14px 12px;display:flex;flex-direction:column;gap:5px;position:relative";
    const dot=el("span");
    dot.style.cssText="position:absolute;top:10px;inset-inline-start:10px;width:9px;height:9px;border-radius:50%;background:"+(d.m?"var(--good)":(d.a?"var(--accent)":"var(--line)"));
    c.appendChild(dot);
    const t=el("div",null,w.t);
    t.style.cssText="font-family:var(--f-heb);font-size:1.9rem;font-weight:700;direction:rtl;text-align:center;line-height:1.5";
    c.appendChild(t);
    const tt=el("div",null,teitch(w));
    tt.style.cssText="text-align:center;font-size:"+(lang==="yi"?"1rem":".9rem")+";font-family:"+(lang==="yi"?"var(--f-heb)":"var(--f-en)")+";direction:"+(lang==="yi"?"rtl":"ltr");
    c.appendChild(tt);
    if(w.d&&w.d.sh){const sh=el("div",null,"שורש "+shTxt(w.d.sh));
      sh.style.cssText="text-align:center;font-family:var(--f-heb);font-size:.9rem;color:var(--root);direction:rtl";c.appendChild(sh);}
    const pw=el("div");pw.style.cssText="display:flex;justify-content:center;margin-top:2px";
    pw.appendChild(pips(d));c.appendChild(pw);
    {const n=noteBox(w);if(n){n.style.cssText+=";font-size:.92rem;line-height:1.7;margin-top:4px";c.appendChild(n);}}
    g.appendChild(c);
  });
  host.appendChild(g);
}
function vocabCards(){
  if(!fq)buildFq();
  const pr=el("div","prog");const b=el("i");b.style.width=(100*fIdx/fq.length)+"%";pr.appendChild(b);host.appendChild(pr);
  const meta=el("div","pmeta");
  meta.appendChild(el("span",null,Math.min(fIdx+1,fq.length)+" "+tr().of+" "+fq.length));
  host.appendChild(meta);
  if(fIdx>=fq.length){
    const c=el("div","card");c.appendChild(el("div","verdict good",tr().done));
    const r=el("button","btn",tr().restart);r.type="button";r.onclick=()=>{buildFq();render();};
    c.appendChild(r);host.appendChild(c);return;}
  const w=fq[fIdx],c=el("div","card");c.style.textAlign="center";
  const t=el("div","bigword",w.t);c.appendChild(t);
  if(!fFlip){
    const f=el("button","btn",tr().flip);f.type="button";f.onclick=()=>{fFlip=true;render();};
    c.appendChild(f);
  } else {
    const tt=el("div",null,teitch(w));
    tt.style.cssText="font-size:1.25rem;margin-bottom:10px;font-family:"+(lang==="yi"?"var(--f-heb)":"var(--f-en)")+";direction:"+(lang==="yi"?"rtl":"ltr");
    c.appendChild(tt);
    if(w.d&&w.d.sh)c.appendChild(el("div","note","שורש "+shTxt(w.d.sh)));
    {const n=noteBox(w);if(n){n.style.marginTop="8px";c.appendChild(n);}}
    const row=el("div","row");row.style.cssText="justify-content:center;margin-top:14px";
    const yes=el("button","btn",tr().knew);yes.type="button";
    yes.onclick=()=>{selfRate(w,true);fIdx++;fFlip=false;render();};
    const no=el("button","btn ghost",tr().didnt);no.type="button";
    no.onclick=()=>{selfRate(w,false);fIdx++;fFlip=false;render();};
    row.appendChild(yes);row.appendChild(no);c.appendChild(row);
  }
  host.appendChild(c);
  host.appendChild(whyNote("selfNote",tr().selfNote));
}
function vocabQuiz(){
  if(!mq)buildMq();
  const pr=el("div","prog");const b=el("i");b.style.width=(100*mIdx/mq.length)+"%";pr.appendChild(b);host.appendChild(pr);
  const meta=el("div","pmeta");
  meta.appendChild(el("span",null,Math.min(mIdx+1,mq.length)+" "+tr().of+" "+mq.length));
  meta.appendChild(el("span",null,mRight+"/"+mTotal+" "+tr().right));
  host.appendChild(meta);
  if(mIdx>=mq.length){
    (function(){ if(revPlan){ revR+=mRight; revT+=mTotal;
      if(revMore()){ host.appendChild(finishCard("mq",mRight,mTotal,()=>{revNext();},revNextLabel())); return; }
      const R=revR,T=revT; revPlan=null;revAt=-1;
      host.appendChild(finishCard("mq",R,T,()=>{revStart();})); return; }
      {const fc=finishCard("mq",mRight,mTotal,()=>{buildMq();render();});
       if(mFit)lvlDoneNote(VSETS,st=>st.words.map(w=>"w_"+w.k),fc);host.appendChild(fc);} })();return;}
  const w=mq[mIdx],c=el("div","card"),back=mDir[mIdx]===1;
  /* 13 English and 22 Yiddish teitchn are shared by two words, so options
     built in one language can show duplicates in the other - rebuild on switch */
  if(!w.opts||w.optsLang!==lang){
    const mine=teitch(w),seen={};seen[mine]=1;const seenT={};seenT[w.t]=1;
    /* and not merely a different string - a foil may not share a MEANING
       with the right answer either; see the note in plAskWords */
    const mineP=sayParts(mine),taken=mineP.slice();
    const pool=nearWords(w,4,curWords())
      .filter(x=>x.t!==w.t&&!sayParts(teitch(x)).some(y=>mineP.indexOf(y)>=0));
    const picks=[];
    for(const x of pool){const t=teitch(x);if(seen[t]||seenT[x.t])continue;
      const tp=sayParts(t);
      if(tp.some(y=>taken.indexOf(y)>=0))continue;
      tp.forEach(y=>taken.push(y));
      seen[t]=1;seenT[x.t]=1;picks.push(x);if(picks.length>=3)break;}
    w.opts=shuffle([w].concat(picks));
    w.optsLang=lang;
  }
  c.appendChild(el("div","q",back?tr().qMeanF:tr().qTeitch));
  if(back){
    const bigm=el("div","bigword",teitch(w));
    bigm.style.cssText="font-family:"+(lang==="yi"?"var(--f-heb)":"var(--f-en)")+
      ";direction:"+(lang==="yi"?"rtl":"ltr")+";font-size:"+askSize(teitch(w))+";line-height:1.5";
    c.appendChild(bigm);
  } else c.appendChild(el("div","bigword",w.t));
  const box=el("div","opts col");
  w.opts.forEach(o=>{
    const btn=el("button","optbtn");btn.type="button";
    if(back){const sp=el("span",null,o.t);
      sp.style.cssText="font-family:var(--f-heb);font-size:1.45rem;direction:rtl";
      btn.appendChild(sp);}
    else btn.textContent=teitch(o);
    if(mShown){btn.disabled=true;
      if(o.k===w.k)btn.classList.add("ok");else if(mSel&&o.k===mSel.k)btn.classList.add("bad");}
    else{if(mSel&&mSel.k===o.k)btn.classList.add("on");btn.onclick=()=>{mSel=o;render();};}
    box.appendChild(btn);});
  c.appendChild(box);
  /* The whole point of parking is to put a word down instead of guessing at
     it, so the button has to be there before he answers, not after. */
  const pk0=parkBtn(w.k);
  if(pk0){const r0=el("div","chiprow");r0.appendChild(pk0);c.appendChild(r0);}
  if(!mShown){
    const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!mSel;
    ck.onclick=()=>{const ok=mSel.k===w.k;mShown=true;mTotal++;if(ok)mRight++;
      FIT=mFit&&!vwReview;try{mark(["w_"+w.k],ok);}finally{FIT=false;}
      if(mFit&&!vwReview){const need=fitNeed("w_"+w.k);let left=0;
        for(let i=mIdx+1;i<mq.length;i++)if(mq[i].k===w.k)left++;
        while(left<need&&mq.length<90){const ps=fitInsert(mq,mIdx,w,x=>x&&x.k===w.k);mDir.splice(ps,0,Math.random()<0.5?1:0);left++;}}
      /* he got it - it has done its job and comes off the list */
      if(ok&&isParked(w.k))setPark(w.k,false);
      render();};
    c.appendChild(ck);
  } else {
    /* backwards he never saw the word spelled out, so show it with its teitch */
    if(back)c.appendChild(el("div","note",w.t+"  \u00b7  "+teitch(w)));
    if(w.d&&w.d.sh)c.appendChild(el("div","note","שורש "+shTxt(w.d.sh)));
    {const n=noteBox(w);if(n)c.appendChild(n);}
    const nx=el("button","btn",tr().next);nx.type="button";nx.style.marginTop="12px";
    nx.onclick=()=>{mIdx++;if(mFit&&mq&&mq[mIdx])delete mq[mIdx].opts;mSel=null;mShown=false;render();};
    c.appendChild(nx);
  }
  host.appendChild(c);
}

