/* FX.short: a lesson is at most SHORTQ questions. The builders are left as
   they are; each one is wrapped so that whatever it builds is cut after it.
   What is cut is not lost - the next lesson builds again from what he still
   needs. Loaded last, so every builder already exists. */
const SHORTQ=15;
if(FX.short){
  const cut=(name,trim)=>{const f=window[name];if(typeof f!=="function")return;
    window[name]=function(){const r=f.apply(this,arguments);try{trim();}catch(e){}return r;};};
  cut("buildMq",()=>{if(mq&&mq.length>SHORTQ){mq=mq.slice(0,SHORTQ);if(mDir)mDir=mDir.slice(0,SHORTQ);}});
  cut("buildQueue",()=>{if(dq&&dq.length>SHORTQ)dq=dq.slice(0,SHORTQ);});
  cut("fitShQueue",()=>{if(dq&&dq.length>SHORTQ)dq=dq.slice(0,SHORTQ);});
  cut("buildAq",()=>{if(aq&&aq.length>SHORTQ)aq=aq.slice(0,SHORTQ);});
  cut("buildVq",()=>{if(vq&&vq.length>SHORTQ)vq=vq.slice(0,SHORTQ);});
  cut("buildBq",()=>{if(bq&&bq.length>SHORTQ)bq=bq.slice(0,SHORTQ);});
}

/* ONE LENGTH FOR EVERY DRILL - coworker's note, 2026-12-21. A one-level
   shoresh drill asked 59 questions, words 8, prefixes 20, binyanim whatever
   the levels added up to. Now every drill starts at DRILL_N questions,
   whether he picked one level or several: a longer queue is cut (what is cut
   comes back next time, the builders deal what he still needs first), and a
   shorter one is filled by asking its questions again, never twice in a row.
   24 is his number: enough for a boy to master a level in one sitting.
   The חזרה rounds (only what is weak) keep their own short length.
   A wrong answer can still put a question back in - that is a redo, not a
   new question. */
const DRILL_N=24;
function drillFit(q,same){
  if(!q||!q.length)return q;
  /* the "short lessons" proposal, when it is switched on, wins */
  const DRILL_N=FX.short?SHORTQ:24;
  if(q.length>DRILL_N)return q.slice(0,DRILL_N);
  const base=q.slice(),out=q.slice();let guard=0;
  while(out.length<DRILL_N&&guard++<500){
    const pool=shuffle(base.slice());
    for(const x of pool){if(out.length>=DRILL_N)break;
      if(base.length>1&&same(out[out.length-1],x))continue;
      out.push(x);}
  }
  return out;
}
(function(){
  const k=x=>{try{return JSON.stringify(x);}catch(e){return String(x);}};
  const eq=(a,b)=>a===b||k(a)===k(b);
  const off=()=>!!revPlan||(typeof vwReview!=="undefined"&&vwReview);
  const wrap=(name,fix)=>{const f=window[name];if(typeof f!=="function")return;
    window[name]=function(){const r=f.apply(this,arguments);
      if(!off())try{fix();}catch(e){}return r;};};
  wrap("buildMq",()=>{if(!mq||!mq.length)return;
    const n=mq.length;mq=drillFit(mq,(a,b)=>a&&b&&a.k===b.k);
    mDir=mq.map((x,i)=>i<n&&mDir&&mDir[i]!==undefined?mDir[i]:(Math.random()<0.5?1:0));});
  /* the shoresh drill is built by buildQueue and, for one level, re-dealt by
     fitShQueue; both are fitted, so whichever ran last sets the length */
  /* fitShQueue deals from the WHOLE level, so it is handed the uncut list */
  let dqAll=null;const sameW=(a,b)=>a&&b&&a[0]===b[0];
  wrap("buildQueue",()=>{dqAll=dq?dq.slice():null;dq=drillFit(dq,sameW);});
  const fs=window.fitShQueue;
  if(typeof fs==="function")window.fitShQueue=function(){
    if(dqAll&&dqAll.length)dq=dqAll.slice();
    const r=fs.apply(this,arguments);
    if(!off())try{dq=drillFit(dq,sameW);}catch(e){}return r;};
  wrap("buildAq",()=>{aq=drillFit(aq,(a,b)=>a&&b&&a.i===b.i);});
  wrap("buildVq",()=>{vq=drillFit(vq,eq);});
  wrap("buildBq",()=>{bq=drillFit(bq,eq);});
  wrap("tpBuild",()=>{tpQ=drillFit(tpQ,(a,b)=>a&&b&&a.p&&b.p&&a.p===b.p);});
})();
