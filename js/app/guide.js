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
  const home=()=>{lessonOn=false;fromHome=false;atHome=true;subView=null;gSel=null;};
  const tab=(v,extra)=>()=>{lessonOn=false;fromHome=false;atHome=false;subView=null;view=v;if(extra)extra();};
  return [
  {go:home,sel:null,
   t:yi?"ברוך הבא צו שורש ובנין":"Welcome to שורש ובנין",
   b:yi?"דאָ לערנסטו די ווערטער פון חומש, די שרשים, און ווי אַזוי אַ וואָרט איז געבויט. לאָמיר נעמען אַ מינוט און איבערגיין אַלץ."
       :"This is where you learn the words of the chumash, the shoroshim, and how a word is built. Let us take a minute and go through it."},
  {go:home,sel:".doors",
   t:yi?"דיין אַרבעט":"Your work",
   b:yi?"דאָ הויבט מען אָן יעדן טאָג. דריק אויף אַ טיר, און די אַרבעט הויבט זיך אָן גלייך."
       :"This is where each day starts. Tap a door and the work begins right there."},
  {go:home,sel:"#tabs",
   t:yi?"די טיילן":"The sections",
   /* it used to name חומש even with the חומש tab switched off - the first
      thing he said about the guide was that it describes what is not there */
   b:(function(){
     const ord=tabList().map(x=>x[0]);
     const list=ord.length>1
       ? ord.slice(0,-1).join(", ")+(yi?" און ":" and ")+ord[ord.length-1]
       : (ord[0]||"");
     return yi
       ? (list+". יעדער טייל האָט זיין אייגענע פאַרב, און די זעלבע פאַרב ווייזט זיך ביי אים איבעראַל.")
       : (list+". Each section has its own color, and you will see that color wherever that section shows up.");
   })()},
  {go:tab(1),sel:".lpath",
   t:yi?"לעוועלס":"Levels",
   b:yi?"איין לעוועל אויף אַ מאָל. ווען דו קענסט אַלע ווערטער פון דעם לעוועל, עפנט זיך דער ווייטערדיקער אַליין. אַ לעוועל וואָס איז נאָך פאַרשלאָסן האָט אַ שלאָס אויף אים. אַזוי אַרבעט עס אין יעדן טייל."
       :"One level at a time. Once you know every word in it, the next one opens by itself. A level that is still shut has a padlock on it. It works the same way in every section."},
  {go:tab(1),sel:".pips",
   t:yi?"ווי אַזוי מען קענט אַ וואָרט":"How a word gets known",
   b:yi?"יעדער פּינטל איז איין ריכטיגער ענטפער נאָכאַנאַנד. מאַכסטו אַ טעות, ווערן די פּינטלעך ליידיג און מען הויבט אָן נאָך אַ מאָל. פיר פּינטלעך — דו קענסט עס!"
       :"Each dot is one right answer in a row. Make a mistake and the dots empty and you start again. Four dots \u2014 you know it!"},
  /* Written fresh against the real section, replacing the two steps parked on
     2026-12-10. The old pair described the חומש tab as it used to work - "every
     word with its teitch underneath", which is the opposite of how דער פסוק
     works - and pointed at .pasuk and the chumash test, neither of which still
     exists. They were never un-parked as they stood, on his instruction.

     Both selectors below were MEASURED to match exactly one visible element on
     arriving at the section, in Yiddish and in English: .fpsk is the box the
     posuk's words sit in, .fpq is the line that tells him what to do. .fpl was
     the obvious third choice and is NOT usable - the letter tiles do not exist
     until a word has been tapped, and a tour step cannot tap for him.

     The wordings are the section's OWN, grepped rather than invented: it says
     נאָכקוקן and not טשעקן or אָפּשאַצן (i88: אָפּשאַצן was too hard for grade 1-3,
     and the section already said איך קוק נאָך… while it checks, so the two now match), דער טייטש and not any word for a booklet, פסוק without
     a dagesh, and קלאַפּ where the rest of the tour says דריק. No colour is named
     in words - the program names גרין once and has no word for the orange at
     all, and he can see them. */
  {go:tab(0),only:0,sel:".fpsk",
   t:yi?"דער פסוק":"The Posuk",
   b:yi?"אַ פסוק וואָס דו האָסט נאָך נישט געלערנט. ער הויבט זיך אָן גאַנץ גרוי, און קיין פאַרב קומט נישט אַריין איידער דו האָסט געענטפערט. אַזוי ווערט דער פסוק דיינער."
       :"A posuk you have not learned yet. It starts out all grey, and no color comes in before you have answered for it. That is how the posuk becomes yours."},
  {go:tab(0),only:0,sel:".fpq",
   t:yi?"ווי אַזוי מען ענטפערט":"How you answer",
   b:yi?"קלאַפּ אויף אַ וואָרט און שרייב וואָס עס מיינט. דאַרפסטו נאָר אַ שטיקל — קלאַפּ אויף די אותיות אַליין. און אַז מען קען דיין ענטפער נישט נאָכקוקן, זאָגט מען דיר דאָס גלייך און ווייזט דיר דעם טייטש — קיין רויטער X באַקומסטו דערפאַר נישט."
       :"Tap a word and write what it means. If you want just a piece, tap the letters themselves. And if your answer cannot be checked, you are told so right away and shown the teitch — you never get a red X for it."},
  {go:tab(4,()=>{bMode="learn";}),sel:".bgrid",
   t:yi?"בנינים":"Binyanim",
   b:yi?"די פאַרב זאָגט ווער עס באַקומט די פּעולה: ראָז \u2014 ער טוט. בלוי \u2014 מען טוט צו אים. טערקיז \u2014 ער טוט צו זיך. יעדע רייע איז אַ פּאָר."
       :"The color says who the action lands on: pink \u2014 he does it. Indigo \u2014 it is done to him. Teal \u2014 he does it to himself. Every row is a pair."},
  {go:tab(V_GAMES,()=>{gSel=null;}),sel:".sband",
   t:yi?"שפּילן":"Games",
   /* it said "six" and then named them by hand, and it went stale the day
      וואו געהערט עס arrived - seven games, six in the sentence. The count and
      the names are read off GFITS now, the same table the games band itself
      reads, so it cannot drift again; and בוי דעם פּסוק drops out of the
      sentence by itself when that game is shut. Same shape as the tabs step. */
   b:(function(){
     const seen=[];
     Object.keys(GFITS).forEach(t=>GFITS[t].forEach(g=>{if(seen.indexOf(g)<0)seen.push(g);}));
     /* וואו געהערט עס? carries its question mark in its own name, which reads
        as a typo in the middle of a list - "Where does it go? and Build the
        word". It keeps the mark on its tile and loses it in the sentence. */
     const gs=seen.filter(g=>g!=="pasuk"||pasukOpen())
       .map(gameName).filter(Boolean).map(n=>n.replace(/[?!]+\s*$/,""));
     const list=gs.length>1
       ? gs.slice(0,-1).join(", ")+(yi?" און ":" and ")+gs[gs.length-1]
       : (gs[0]||"");
     return yi
       ? (numWord(gs.length)+" שפּילן, און נישט יעדע פּאַסט פאַר יעדן טייל — מען זעט נאָר די וואָס פּאַסן: "+list+". יעדע שפּיל חזרט איבער עפּעס אַנדערש, און זיי אַלע ציילן.")
       : (numWord(gs.length)+" games, and not every one fits every topic - you only see the ones that do: "+list+". Each one tests something different, and they all count toward mastery.");
   })()},
  {go:tab(6),sel:".sband",
   t:yi?"וואָס איך קען":"What I know",
   b:yi?"דאָ זעסטו וואו דו האַלטסט אין יעדער לייטער, און וואָס דאַרף נאָך אַרבעט. „אַ באַריכט“ מאַכט אַ בלאַט וואָס אַ מלמד אָדער אַ טאַטע קען אויסדרוקן."
       :"Here you see where you are holding on every ladder, and what still needs work. \u201cReport\u201d makes a page a melamed or a parent can print."},
  {go:home,sel:".mcase",
   /* it pointed the spotlight at .mstrip, which the medal case replaced, so
      the step highlighted nothing at all; and it said 29 where there are now
      65. The number is read off MEDALS so it cannot go stale again, and the
      sentence describes the one thing that changed about them - every medal
      carries its own count now, won or not. */
   t:yi?"מעדאַלן":"Medals",
   b:yi?("פאַראַן "+MEDALS.length+" מעדאַלן. אויף יעדער מעדאַל שטייט אַ צאָל, אַזוי ווייסטו שטענדיק ווי ווייט דו האַלטסט. דריק אויף זיי אויף דער ערשטער זייט, און דו זעסט אַלע.")
       :("There are "+MEDALS.length+" medals, and every one shows a number, so you always know how far along you are. Tap them on the home screen to see them all.")},
  {go:home,sel:"#guidebtn",
   t:yi?"און דאָס איז אַלץ":"That is everything",
   b:yi?"דעם מדריך קענסטו אַלעמאָל עפענען מיט דעם קנעפּל אויבן. הצלחה מיטן לערנען!"
       :"You can open this guide again any time with this button. Hatzlocho with your learning!"}]
  .filter(st=>!st.parked)
  .filter(st=>st.only===undefined||tabOpen(st.only));
}
let TOUR=null,ti=-1;
/* The guide walks him through every tab, so by the time he closes it he is
   nowhere near where he started - he opened it in the middle of a game and
   was thrown out onto the home screen. Where he was is kept and given back. */
let tourBack=null;
function tourSnap(){
  tourBack={view:view,subView:subView,atHome:atHome,fromHome:fromHome,
            lessonOn:lessonOn,gSel:gSel,gTopic:gTopic};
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
  setTimeout(()=>{
    const el=qvis(s.sel);
    if(el){try{el.scrollIntoView({block:el.getBoundingClientRect().height>innerHeight*.55?"start":"center",
      behavior:REDUCED?"auto":"smooth"});}catch(e){}}
    setTimeout(tourPos,el?360:0);
  },60);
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
      lessonOn=bk.lessonOn;gTopic=bk.gTopic;
      /* the tour's tab hops stopped whatever was running, so a game he was in
         the middle of comes back at the start rather than not at all */
      gSel=bk.gSel;G=null;
      }else{
      lessonOn=false;fromHome=false;atHome=true;subView=null;gSel=null;
    }
  });
  try{window.scrollTo({top:0});}catch(e){}
}
/* press and hold the name to open or close the חומש for this device */
(function(){
  const t=document.querySelector(".brand b");
  if(!t)return;
  let tm=null;
  /* holding the name used to flip the switch outright, so any boy who found
     the gesture let himself in. Leaving is still free; coming back goes
     through the code in settings, the same door as everyone else. */
  const go=()=>{
    if(melamed){ melamed=false;lsSet("melamed",false);
      mlFlash(tr().mlmdOff); buildTabs();render(); return; }
    setMode="mcode";mcErr="";openSettings();
  };
  const down=()=>{clearTimeout(tm);tm=setTimeout(go,1400);};
  const up=()=>{clearTimeout(tm);tm=null;};
  t.style.cursor="default";t.style.userSelect="none";
  t.addEventListener("pointerdown",down);
  ["pointerup","pointerleave","pointercancel"].forEach(e=>t.addEventListener(e,up));
})();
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

