"use strict";
/* ---------- the guide ---------- */
/* A melamed hands this to a boy and walks away. The guide is the walk-through
   he would have given: a hole in the screen around the thing being named, a
   bubble beside it, and the app itself moved to the right tab for each step.
   It runs itself the first time and lives behind a button after that. */
const P_HELP="M12 2a10 10 0 100 20 10 10 0 000-20zm.1 15.4a1.3 1.3 0 110 2.6 1.3 1.3 0 010-2.6zm.3-10.6c2.1 0 3.6 1.3 3.6 3.1 0 1.4-.7 2.1-1.8 2.9-.9.6-1.1 1-1.1 1.8h-2.2c0-1.6.4-2.3 1.5-3.1.8-.6 1.2-.9 1.2-1.6 0-.7-.6-1.2-1.4-1.2-.9 0-1.5.6-1.5 1.5H8.5c0-2 1.6-3.4 3.9-3.4z";
function tourGo(fn){try{fn();}catch(e){}render();}
function qvis(sel){
  if(!sel)return null;
  const secs=document.querySelectorAll("section:not([hidden])");
  for(let i=0;i<secs.length;i++){const e=secs[i].querySelector(sel);if(e)return e;}
  return document.querySelector(sel);
}
function TOURSTEPS(){
  const yi=lang==="yi";
  const home=()=>{RUN=null;lessonOn=false;fromHome=false;atHome=true;subView=null;gSel=null;};
  const tab=v=>()=>{RUN=null;lessonOn=false;fromHome=false;atHome=false;subView=null;gSel=null;view=v;};
  const has=(sel,st)=>Object.assign({sel:sel},st);
  return [
  has(null,{go:home,
   t:yi?"ברוך הבא צו שרש ובנין":"Welcome to שרש ובנין",
   b:yi?"דאָ לערנסטו די שפּראַך פון חומש, אַלץ צוזאַמען אויף איין וועג."
       :"Here you learn the language of the Chumash, all together, on one path."}),
  has(".ph-go",{go:home,
   t:yi?"איין קנעפּל":"One button",
   b:yi?"דער קנעפּל ווייסט שטענדיק וואָס קומט ווייטער. דריק, און לערן."
       :"This button always knows what comes next. Press it and learn."}),
  has(".ph-steps",{go:home,
   t:yi?"אַזוי גייט אַ לעוועל":"How a level goes",
   b:yi?"דו לערנסט וואָס איז ניי, דו חזרסט, דו נוצט עס אין אַ פסוק, און דערנאָך קומט דער ביג באָס. קענסט עס שוין? גיי גלייך צום ביג באָס."
       :"You learn what is new, practice it, use it in a possuk, and then comes the Big Boss. Know it already? Go straight to the Big Boss."}),
  has(".pring",{go:home,
   t:yi?"ווי ווייט דו האַלטסט":"How far along you are",
   b:yi?"דער רינג ווערט פול ווען דו קענסט די זאַכן פון דעם לעוועל. וואָס דו האָסט נאָך נישט, קומט מיט אין די ווייטערדיקע לעוועלס."
       :"The ring fills up as you get to know this level. What you do not have yet comes along to the next levels."}),
  has(".ph-road",{go:home,
   t:yi?"דער גאַנצער וועג":"The whole path",
   b:yi?"דו הויבסט אָן מיט ווערטער, און יעדע פּאָר לעוועלס קומט צו נאָך אַ טייל. דריק אויף אַ לעוועל וואָס איז שוין דיינער, און דו קענסט אים חזרן."
       :"You start with words, and every few levels another part joins. Tap a level that is already yours to go over it."}),
  has("#tabs",{go:home,
   t:yi?"די אַנדערע זייטן":"The other pages",
   b:yi?"„"+tr().tabPrac+"“ איז צו אַרבעטן אויף איין זאַך אַליין. „"+tr().tabs[5]+"“ איז צו שפּילן מיט וואָס דו האָסט געלערנט. „"+tr().tabs[6]+"“ ווייזט אַלץ וואָס דו קענסט."
       :"\u201c"+tr().tabPrac+"\u201d is for working on one thing by itself. \u201c"+tr().tabs[5]+"\u201d lets you play with what you learned. \u201c"+tr().tabs[6]+"\u201d shows everything you know."}),
  has("#setbtn",{go:home,
   t:tr().settings,
   b:yi?"דאָ טוישסטו די שפּראַך, דעם קלאַנג און די פאַרבן.":"Here you change the language, the sound and the colors."}),
  has("#guidebtn",{go:home,
   t:yi?"און דאָס איז אַלץ":"That is everything",
   b:yi?"דאָ קענסטו דאָס אַלעמאָל נאָכאַמאָל זען. הצלחה!":"You can see this again here any time. Hatzlocho!"})
  ].filter(s=>s.sel!=="#tabs"||tabOpen(6));
}
let TOUR=null,ti=-1;
/* The guide walks him through every tab, so by the time he closes it he is
   nowhere near where he started - he opened it in the middle of a game and
   was thrown out onto the home screen. Where he was is kept and given back. */
let tourBack=null,tourSeq=0;
function tourSnap(){
  tourBack={view:view,subView:subView,atHome:atHome,fromHome:fromHome,
            lessonOn:lessonOn,gSel:gSel,gTopic:gTopic,run:RUN};
}
function tourShow(i){
  if(!TOUR)TOUR=TOURSTEPS();
  if(ti<0&&i===0){tourSnap();
    /* a game left running under the guide kept its clock going; it is
       stopped here, and comes back at the start when the guide closes */
    if(G&&typeof gStop==="function")gStop();}
  if(i<0||i>=TOUR.length)return tourEnd();
  ti=i;const s=TOUR[i];
  $("#tour").hidden=false;
  if(s.go)tourGo(s.go);
  $("#bstep").textContent=(i+1)+" / "+TOUR.length;
  $("#btitle").textContent=s.t;
  $("#btext").textContent=s.b;
  $("#bnext").textContent=(i===TOUR.length-1)
    ?(lang==="yi"?"פאַרטיק":"Done"):(lang==="yi"?"ווייטער":"Next");
  $("#bprev").textContent=lang==="yi"?"צוריק":"Back";
  $("#bprev").hidden=(i===0);
  $("#bskip").textContent=lang==="yi"?"פאַרמאַך":"Close";
  /* the tour layer sits outside the panel that carries the page direction, so
     in Yiddish its own buttons came out in English order */
  $("#tour").setAttribute("dir",tr().dir);
  const dd=$("#bdots");dd.innerHTML="";
  TOUR.forEach((_,j)=>{const x=document.createElement("i");if(j===i)x.className="on";dd.appendChild(x);});
  /* the posuk room loads its posuk after it opens, so on a slow line the
     box is not there yet when the step looks for it; keep looking for a few
     seconds (it lit up only on coming Back, once the posuk was loaded) */
  const mine=++tourSeq;
  const look=(tries)=>{
    if(mine!==tourSeq||ti!==i)return;
    const el=qvis(s.sel);
    if(!el&&s.sel&&tries>0){tourPos();setTimeout(()=>look(tries-1),150);return;}
    if(el){try{el.scrollIntoView({block:el.getBoundingClientRect().height>innerHeight*.55?"start":"center",
      behavior:REDUCED?"auto":"smooth"});}catch(e){}}
    setTimeout(tourPos,el?360:0);
  };
  setTimeout(()=>look(40),60);
}
function tourPos(){
  if(ti<0||!TOUR)return;
  const s=TOUR[ti],el=qvis(s.sel),sp=$("#spot"),b=$("#bub");
  const W=innerWidth,H=innerHeight,bw=b.offsetWidth,bh=b.offsetHeight;
  if(!el){sp.className="spot none";sp.style.left=(W/2)+"px";sp.style.top=(H/2)+"px";
    b.style.left=((W-bw)/2)+"px";b.style.top=Math.max(12,(H-bh)/2)+"px";return;}
  const r=el.getBoundingClientRect(),pd=8;
  sp.className="spot";
  const top=Math.max(4,r.top-pd),bot=Math.min(H-4,r.bottom+pd);
  sp.style.left=(r.left-pd)+"px";sp.style.top=top+"px";
  sp.style.width=(r.width+pd*2)+"px";sp.style.height=Math.max(0,bot-top)+"px";
  let y=bot+12;if(y+bh>H-12)y=top-bh-12;if(y<12)y=Math.max(12,H-bh-12);
  let x=r.left+r.width/2-bw/2;x=Math.max(12,Math.min(W-bw-12,x));
  b.style.left=x+"px";b.style.top=y+"px";
}
function tourEnd(){
  ti=-1;$("#tour").hidden=true;lsSet("guided",true);
  const bk=tourBack; tourBack=null;
  tourGo(()=>{
    if(bk){
      view=bk.view;subView=bk.subView;atHome=bk.atHome;fromHome=bk.fromHome;
      lessonOn=bk.lessonOn;gTopic=bk.gTopic;RUN=bk.run;
      /* the tour's tab hops stopped whatever was running, so a game he was in
         the middle of comes back at the start rather than not at all */
      gSel=bk.gSel;G=null;
      }else{
      lessonOn=false;fromHome=false;atHome=true;subView=null;gSel=null;
    }
  });
  try{window.scrollTo({top:0});}catch(e){}
}
(function(){
  const g=$("#guidebtn");
  g.appendChild(svg(P_HELP));
  g.setAttribute("title",lang==="yi"?"מדריך":"Guide");
  g.onclick=()=>{TOUR=null;tourShow(0);};
  $("#bnext").onclick=()=>tourShow(ti+1);
  $("#bprev").onclick=()=>{if(ti>0)tourShow(ti-1);};
  $("#bskip").onclick=tourEnd;
  addEventListener("resize",tourPos);
  addEventListener("scroll",()=>{if(ti>=0)tourPos();},{passive:true});
  addEventListener("keydown",e=>{
    if(ti<0)return;
    if(e.key==="Escape")tourEnd();
    else if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
      /* the page is right-to-left, so the arrow that moves forward flips */
      const fwd=(lang==="yi")?(e.key==="ArrowLeft"):(e.key==="ArrowRight");
      if(fwd)tourShow(ti+1);else if(ti>0)tourShow(ti-1);
    }
  });
})();
/* It runs itself the first time - but only once there is a talmid. Starting it
   over the "add a name" screen would put a shade over the one button the boy
   has to press. */
let guideTried=false;
function maybeGuide(){
  if(guideTried||ti>=0||!rec||!welcomed||lsGet("guided"))return;
  /* the "where am I holding" test comes first; the tour waits for it */
  if(typeof placeDue==="function"&&placeDue())return;
  /* ...and its results screen too: that is where his levels are set */
  if(subView==="place")return;
  guideTried=true;
  setTimeout(()=>{if(ti<0&&rec&&!lsGet("guided"))tourShow(0);},800);
}
(function(){
  const b=$("#setbtn");
  b.appendChild(svg(P_GEAR));
  b.setAttribute("title",tr().settings);
  b.onclick=()=>{if(setOpen)closeSettings();else openSettings();};
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&setOpen)closeSettings();});
})();
(function(){
  const b=$("#fsbtn"),P_FS="M4 9V4h5v2H6v3zm11-5h5v5h-2V6h-3zM4 15h2v3h3v2H4zm14 3v-3h2v5h-5v-2z";
  const P_FSX="M9 4v5H4V7h3V4zm6 0h2v3h3v2h-5zM4 15h5v5H7v-3H4zm13 2v3h-2v-5h5v2z";
  if(!document.documentElement.requestFullscreen){b.hidden=true;return;}
  b.hidden=false;
  b.appendChild(svg(P_FS));
  b.setAttribute("title",tr().fsLbl);
  b.onclick=()=>{
    try{
      if(document.fullscreenElement)document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(()=>{});
    }catch(e){}
  };
  document.addEventListener("fullscreenchange",()=>{
    const on=!!document.fullscreenElement;
    b.setAttribute("aria-pressed",on?"true":"false");
    b.innerHTML="";b.appendChild(svg(on?P_FSX:P_FS));});
})();

