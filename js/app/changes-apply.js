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
