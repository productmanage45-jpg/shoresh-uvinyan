"use strict";
/* ---------- the space bar presses טשעקן / ווייטער ----------
   Clicking an answer and then travelling to the button, every question, is
   slow. The space bar presses whichever of them is on screen: ווייטער (or
   the medal's ווייטער) when it is there, otherwise טשעקן once it can be
   pressed. Left alone: typing in a box, the guide, settings, a held-down key,
   and any screen with neither button (so a game keeps its own keys). */
function keyTarget(){
  const want=t=>[tr().next,tr().mdGo].indexOf(t)>=0;
  const shown=b=>!b.disabled&&b.offsetParent!==null&&b.getClientRects().length>0;
  const btns=[...document.querySelectorAll("button")].filter(shown);
  const label=b=>b.textContent.trim();
  /* the newest one on the page, if there are two */
  const nx=btns.filter(b=>want(label(b))).pop();
  if(nx)return nx;
  return btns.filter(b=>label(b)===tr().check).pop()||null;
}
document.addEventListener("keydown",e=>{
  if(e.key!==" "&&e.code!=="Space")return;
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  const f=document.activeElement;
  if(f&&(f.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)))return;
  if(setOpen||ti>=0)return;
  const b=keyTarget();
  if(!b)return;
  /* stop the space from also pressing the answer button he clicked last */
  e.preventDefault();
  if(e.repeat)return;
  b.click();
});
