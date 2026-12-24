"use strict";
/* ---------- the phone's own Back button ----------
   The whole program is one page, so the browser's history never moved: a boy
   in a game who pressed his phone's Back (or swiped back) was thrown out of
   the site altogether, to whatever he had open before it.
   Now, whenever he is anywhere but the home screen, one step is kept in the
   history. Back takes that step and does what the on-screen way out does:
   closes settings or the guide, stops a game, leaves a drill, closes a side
   screen, or goes home. On the home screen (or the first screen) there is no
   step kept, so Back there leaves the site as it always did. */
let backHeld=false, backSkip=false;
function backDeep(){
  try{
    if(typeof setOpen!=="undefined"&&setOpen)return true;
    if(typeof ti!=="undefined"&&ti>=0)return true;
    if(!welcomed&&nxShown())return nxDeep();
    if(!welcomed)return !!subView&&subView!=="place";
    return !(atHome&&rec&&!subView&&!lessonOn);
  }catch(e){return false;}
}
function backSync(){
  try{
    if(!window.history||!history.pushState)return;
    const deep=backDeep();
    if(deep&&!backHeld){history.pushState({sbBack:1},"");backHeld=true;}
    else if(!deep&&backHeld&&history.state&&history.state.sbBack){
      /* he got home some other way: drop the kept step quietly, so one Back
         from home still leaves */
      backHeld=false;backSkip=true;history.back();}
  }catch(e){}
}
function backStep(){
  if(typeof setOpen!=="undefined"&&setOpen){closeSettings();return;}
  if(typeof ti!=="undefined"&&ti>=0){tourEnd();return;}
  if(!welcomed&&nxShown()){nxBack();return;}
  if(!welcomed){subView=null;render();return;}
  if(G&&typeof gStop==="function"){gStop();gSel=null;render();return;}
  if(gSel){gSel=null;render();return;}
  if(subView==="run"){runQuit();return;}
  if(PRACV.indexOf(view)>=0&&!atHome&&!lessonOn&&!subView){view=V_PRAC;render();return;}
  if(lessonOn){if(fromHome)goHome();else{lessonOn=false;render();}return;}
  if(subView==="report"||(subView&&!atHome&&!fromHome&&subView!=="badges")){subView=null;render();return;}
  goHome();
}
window.addEventListener("popstate",()=>{
  if(backSkip){backSkip=false;return;}
  backHeld=false;
  try{const s=document.getElementById("mwscrim");if(s)s.remove();}catch(e){}
  try{backStep();}catch(e){}
  try{window.scrollTo({top:0});}catch(e){}
  backSync();
});
