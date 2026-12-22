/* ---------- proposed changes, each behind its own switch ----------
   A change that is still waiting for a yes is written into the real code, but
   it only runs when its name is switched on here. On the live site nothing is
   switched on until config.js lists it:

     window.SHORESH_CONFIG = { ..., changes:["go","short"] }   (or "all")

   The preview copy (config with preview:true) may also switch them from the
   address, e.g. index.html#fx=go,tabs - that is how the review page shows the
   same screen before and after.

     go        - one big "Keep going" button on the home screen
     tabs      - five learning tabs folded into one "Learn" tab
     teacher   - teacher-only things (Mastery tab, placement test) hidden
                 from the boys unless teacher mode is on
     onebar    - the second goal bar under the medal bar only on home/games
     short     - lessons cut to 15 questions
     gamestop  - in Games, the settings come above the games, not below
     plain     - error box and tutor label in plain words
     hero      - home: the purple band is just his name, medals and streak;
                 each section card shows its own level and where it sits   */
const FX_ALL=["go","tabs","teacher","onebar","short","gamestop","plain","hero"];
const FX=(function(){
  const cfg=window.SHORESH_CONFIG||{};
  const on={};
  const c=cfg.changes;
  if(c==="all")FX_ALL.forEach(k=>{on[k]=true;});
  else if(Array.isArray(c))c.forEach(k=>{on[k]=true;});
  if(cfg.preview){
    const m=/(?:^|[#&])fx=([^&]*)/.exec(location.hash||"");
    if(m){FX_ALL.forEach(k=>{delete on[k];});
      decodeURIComponent(m[1]).split(",").forEach(k=>{if(k)on[k]=true;});}
  }
  return on;
})();
