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
/* the two acted-out Posuk steps. Run on every look until the posuk has
   loaded: open its first word as a tap would, and for the second step also
   pick that word's first letter as tapping it would. */
function tourOpenWord(piece){
  if(typeof CH==="undefined"||!CH||typeof fpHere!=="function")return;
  const p=fpHere();if(!p)return;
  let ch=false;
  if(fpOpen<0){const a=fpAnchors(p);if(!a.length)return;fpOpen=a[0];fpClear();ch=true;}
  if(piece&&!Object.keys(fpSel).length){fpSel={};fpSel[fpOpen+":0"]=1;ch=true;}
  if(!piece&&Object.keys(fpSel).length){fpSel={};ch=true;}
  if(ch)render();
}
function tourTypeDemo(seq){
  const inp=document.querySelector(".fpin");if(!inp)return;
  let txt="";
  try{
    const p=fpHere(),pk=CH[p.pi],vv=pk.v[p.vi];
    const g=(tgOf(pk,vv)||[]).find(x=>x&&x[0]===fpOpen);
    if(g&&g[2])txt=lang==="yi"?String(g[2]):((TGEN&&TGEN[g[2]])||"");
  }catch(e){}
  if(!txt)return;
  inp.value="";let k=0;
  const step=()=>{
    if(seq!==tourSeq||!inp.isConnected)return;
    inp.value=txt.slice(0,++k);
    if(k<txt.length)setTimeout(step,110);
  };
  setTimeout(step,500);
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
   b:yi?"דאָ הויבט מען אָן יעדן טאָג. יעדע טיר עפנט די ווייטערדיקע אַרבעט אין איין טייל. „"+tr().homeReview+"“ ברענגט צוריק וואָס דו האָסט נאָך נישט גוט געקענט, און „"+tr().homePlay+"“ פירט דיר צו די שפּילן."
       :"This is where each day starts. Each door opens your next test in one section. \u201c"+tr().homeReview+"\u201d brings back what you did not know well yet, and \u201c"+tr().homePlay+"\u201d takes you to the games."},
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
  /* with one Learn tab, the seven learning sections sit in a second row
     inside it - show him that row, or he will not know where they went */
  ...(FX.tabs?[{go:tab(1),sel:".learnnav",
   t:yi?"לערנען":"Learn",
   b:yi?"אונטער „לערנען“ זיינען דאָ זיבן טיילן: "+LEARNV.map(v=>tr().tabs[v]).join(", ")+". דריק אויף איינעם אין דער שורה און דו ביסט שוין דאָרט. „לערנען“ עפנט שטענדיק דעם טייל וואו דו ביסט לעצט געווען."
       :"Under \u201cLearn\u201d there are seven sections: "+LEARNV.map(v=>tr().tabs[v]).join(", ")+". Tap one in this row and you are there. \u201cLearn\u201d always opens the section you were in last."}]:[]),
  /* 2026-12-22 rewrite: every section has a step now (Stop signs, Shoresh,
     Prefixes, Person & Tense and Rules had none), plus the buttons on top of
     a section, the medal bar and the settings. Each selector was checked to
     light up something on arriving, in both languages. */
  {go:home,sel:"#setbtn",
   t:yi?tr().settings:"Settings",
   b:yi?"דאָ טוישסטו די שפּראַך, דעם קלאַנג און די פאַרבן, און דאָ קען מען אויך טוישן דעם תלמיד. דאָס הייזל דערנעבן ברענגט דיר שטענדיק צוריק צו דער ערשטער זייט."
       :"Here you change the language, the sound and the colors, and switch to another student. The little house next to it always brings you back to the first screen."},
  {go:tab(1),sel:".scopebar",
   t:yi?"ערשט לערנען, דערנאָך אַ אַרבעט":"First learn, then test",
   b:yi?"כמעט יעדער טייל האָט די זעלבע קנעפּלעך אויבן: ערשט וואָס מען לערנט, און דערנאָך „"+tr().vquiz+"“, וואו דו ענטפערסט. ביי די ווערטער זיינען דאָ אויך קאַרטלעך — דאָס וואָרט אויף איין זייט, און וואָס עס מיינט אויף דער אַנדערער."
       :"Almost every section has the same buttons on top: first what you learn, and then \u201cTest\u201d, where you answer. In Words there are also flashcards \u2014 the word on one side, what it means on the other."},
  {go:tab(1),sel:".lpath",
   t:yi?"לעוועלס":"Levels",
   b:yi?"איין לעוועל אויף אַ מאָל. ווען דו קענסט אַלע ווערטער פון דעם לעוועל, עפנט זיך דער ווייטערדיקער אַליין. אַ לעוועל וואָס איז נאָך פאַרשלאָסן האָט אַ שלאָס אויף אים. אַזוי אַרבעט עס אין יעדן טייל."
       :"One level at a time. Once you know every word in it, the next one opens by itself. A level that is still shut has a padlock on it. It works the same way in every section."},
  {go:tab(1),sel:".pips",
   t:yi?"ווי אַזוי מען קענט אַ וואָרט":"How a word gets known",
   b:yi?"יעדער פּינטל איז איין ריכטיגער ענטפער נאָכאַנאַנד. מאַכסטו אַ טעות, ווערן די פּינטלעך ליידיג און מען הויבט אָן נאָך אַ מאָל. פיר פּינטלעך — דו קענסט עס!"
       :"Each dot is one right answer in a row. Make a mistake and the dots empty and you start again. Four dots \u2014 you know it!"},
  {go:tab(1),sel:"div:has(>.mrail)",
   t:yi?"דער ווייטערדיקער מעדאַל":"Your next medal",
   b:yi?("אויבן אין יעדן טייל זעסטו דעם ווייטערדיקן מעדאַל וואָס דו אַרבעטסט אויף אים, מיט אַ שטרייף וואָס וואַקסט ביי יעדן ריכטיגן ענטפער."
         +(FX.onebar?"":" אונטער אים שטייט אַן אויפגאַבע — דריק אויף איר, און זי פירט דיר גלייך אַהין."))
       :("At the top of every section you see the next medal you are working toward, with a bar that grows with every right answer."
         +(FX.onebar?"":" Under it is a task \u2014 tap it and it takes you right there."))},
  /* the section opens on two squares now; this step shows them, the next
     two open the translating room */
  {go:tab(0,()=>{fpRoom=null;fpOpen=-1;fpClear();}),only:0,sel:".fptwo",
   t:yi?"דער פסוק":"The Posuk",
   b:yi?("צוויי וועגן צו לערנען אַ פסוק. „טייטש דעם פּסוק“ — קלאַפּ אויף אַ וואָרט און שרייב וואָס עס מיינט. „"+gameName("pasuk").replace(/[?!]+\s*$/,"")+"“ — שטעל צוזאַמען אַ גאַנצן פסוק מיט זיין טייטש.")
       :("Two ways to learn a posuk. \u201cTranslate the posuk\u201d \u2014 tap a word and write what it means. \u201c"+gameName("pasuk").replace(/[?!]+\s*$/,"")+"\u201d \u2014 put a whole posuk together with its teitch.")},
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
  /* the Posuk section opens on two squares (teitch / build); the parts these
     two steps point at are inside the teitch room, so the step opens it */
  {go:tab(0,()=>{fpRoom="tr";fpOpen=-1;fpClear();}),only:0,sel:".fpsk",
   t:yi?"טייטש דעם פּסוק":"Translate the posuk",
   b:yi?"אַ פסוק וואָס דו האָסט נאָך נישט געלערנט. ער הויבט זיך אָן גאַנץ גרוי, און קיין פאַרב קומט נישט אַריין איידער דו האָסט געענטפערט. אַזוי ווערט דער פסוק דיינער."
       :"A posuk you have not learned yet. It starts out all grey, and no color comes in before you have answered for it. That is how the posuk becomes yours."},
  /* He said describing it was unclear - show it being done. Step one opens
     the first word of the posuk the way a tap does and types its teitch into
     the box, letter by letter; step two picks a letter the way tapping one
     does. Nothing is checked or saved: the typing never reaches fpTyped, and
     the word closes again when the guide moves on. */
  {go:tab(0,()=>{fpRoom="tr";fpClear();}),only:0,sel:"div.card:has(>.fpin)",
   prep:()=>tourOpenWord(false),demo:tourTypeDemo,
   t:yi?"ווי אַזוי מען ענטפערט":"How you answer",
   b:yi?("קלאַפּ אויף אַ וואָרט, און עס עפנט זיך דאָ אונטן. שרייב וואָס עס מיינט, און דריק „"+tr().check+"“.")
       :("Tap a word and it opens down here. Write what it means and press \u201c"+tr().check+"\u201d.")},
  {go:tab(0,()=>{fpRoom="tr";fpClear();}),only:0,sel:".fpbig",
   prep:()=>tourOpenWord(true),above:true,
   t:yi?"נאָר אַ שטיקל":"Just a piece",
   b:yi?"דאַרפסטו נאָר אַ שטיקל? קלאַפּ אויף די אותיות אַליין — זיי לייכטן אויף, און דו שרייבסט וואָס נאָר דאָס שטיקל מיינט. און אַז מען קען דיין ענטפער נישט נאָכקוקן, זאָגט מען דיר דאָס גלייך און ווייזט דיר דעם טייטש — קיין רויטער X באַקומסטו דערפאַר נישט."
       :"Want just a piece? Tap the letters themselves \u2014 they light up, and you write what only that piece means. And if your answer cannot be checked, you are told so right away and shown the teitch \u2014 you never get a red X for it."},
  {go:tab(2),sel:".rtree",
   t:yi?"שורש":"Shoresh",
   b:yi?"יעדעס וואָרט וואַקסט אַרויס פון זיין שורש, ווי צווייגן פון אַ וואָרצל. דאָ לערנסטו געפינען דעם שורש אין אַ וואָרט — די אותיות וואָס בלייבן, אונטער אַלע אותיות וואָס מען האָט צוגעלייגט."
       :"Every word grows out of its shoresh, like branches from a root. Here you learn to find the shoresh inside a word \u2014 the letters that stay, under all the letters that were added."},
  {go:tab(V_AFFIX),sel:".legend",
   t:yi?tr().tabs[V_AFFIX]:"Prefixes & suffixes",
   b:yi?"וואָס קומט פאַר אַ וואָרט, און וואָס קומט אין סוף. יעדער סאָרט אות האָט זיין אייגענע פאַרב, ווי דו זעסט דאָ. אונטן אין דער רשימה שטייט וואָס יעדע איינע מיינט."
       :"What goes in front of a word, and what goes on its end. Each kind of letter has its own color, as you see here. The chart underneath shows what each one means."},
  {go:tab(3),sel:".vgrid",
   t:yi?tr().tabs[3]:"Person & Tense",
   b:yi?"איין וואָרט אין אַ טאַבעלע: נעכטן, היינט און מאָרגן אויבן, איך, דו און ער אין דער זייט. די רויטע אותיות זיינען די וואָס מען האָט צוגעלייגט צום שורש — זיי זאָגן ווער און ווען. עס זיינען דאָ פיר גרופּעס, און יעדע עפנט זיך נאָך דער פריערדיקער."
       :"One word in a chart: yesterday, today and tomorrow across the top, I, you and he down the side. The red letters are the ones added to the shoresh \u2014 they tell you who and when. There are four groups, and each one opens after the one before."},
  {go:tab(4,()=>{bMode="learn";}),sel:".bgrid",
   t:yi?"בנינים":"Binyanim",
   b:yi?"די פאַרב זאָגט ווער עס באַקומט די פּעולה: ראָז \u2014 ער טוט. בלוי \u2014 מען טוט צו אים. טערקיז \u2014 ער טוט צו זיך. יעדע רייע איז אַ פּאָר."
       :"The color says who the action lands on: pink \u2014 he does it. Indigo \u2014 it is done to him. Teal \u2014 he does it to himself. Every row is a pair."},
  {go:tab(V_TROP),sel:".trtable",
   t:yi?"טעמים מפסיקים":"Stop signs",
   b:yi?"די טעמים וואָס שטעלן זיך אָפּ זיינען אין פיר מדריגות, פון דעם שטאַרקסטן אָפּשטעל ביז דעם שוואַכסטן — קיסרים, מלכים, משנים און שלישים. נאָך דעם טיילסטו אַליין אַ גאַנצן פסוק."
       :"The trop marks that stop come in four levels, from the strongest stop to the weakest \u2014 emperors, kings, dukes and counts. After that you divide a whole posuk yourself."},
  {go:tab(V_RULES),sel:"details.fold",
   t:yi?tr().tabs[V_RULES]:"Rules",
   b:yi?"די כללים הינטער די ווערטער, צעטיילט לויט נושאים. דריק אויף אַ נושא און ער עפנט זיך."
       :"The rules behind the words, by subject. Tap a subject to open it."},
  {go:tab(V_GAMES,()=>{gSel=null;}),sel:".gpick",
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
       ? ("ערשט קלייב אויף וואָס צו שפּילן, דערנאָך אַ שפּיל. "+numWord(gs.length)+" שפּילן, און נישט יעדע פּאַסט פאַר יעדן טייל — מען זעט נאָר די וואָס פּאַסן: "+list+". יעדע שפּיל חזרט איבער עפּעס אַנדערש, און זיי אַלע ציילן.")
       : ("First choose what to play on, then a game. "+numWord(gs.length)+" games, and not every one fits every topic - you only see the ones that do: "+list+". Each one tests something different, and they all count toward mastery.");
   })()},
  {go:tab(6),sel:".folds",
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
let tourBack=null,tourSeq=0;
function tourSnap(){
  tourBack={view:view,subView:subView,atHome:atHome,fromHome:fromHome,
            lessonOn:lessonOn,gSel:gSel,gTopic:gTopic,fpRoom:fpRoom,fpOpen:fpOpen};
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
    if(s.prep){try{s.prep();}catch(e){}}
    const el=qvis(s.sel);
    if(!el&&s.sel&&tries>0){tourPos();setTimeout(()=>look(tries-1),150);return;}
    if(el){try{el.scrollIntoView({block:el.getBoundingClientRect().height>innerHeight*.55?"start":"center",
      behavior:REDUCED?"auto":"smooth"});}catch(e){}}
    setTimeout(tourPos,el?360:0);
    if(el&&s.demo)setTimeout(()=>s.demo(mine),360);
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
  /* a step can ask for the bubble above, so what appears just under the
     lit part (the line "you are writing for the letters you picked") shows */
  if(s.above&&top-bh-12>=12)y=top-bh-12;
  let x=r.left+r.width/2-bw/2;x=Math.max(12,Math.min(W-bw-12,x));
  b.style.left=x+"px";b.style.top=y+"px";
}
function tourEnd(){
  ti=-1;$("#tour").hidden=true;lsSet("guided",true);
  const bk=tourBack; tourBack=null;
  tourGo(()=>{
    if(bk){
      view=bk.view;subView=bk.subView;atHome=bk.atHome;fromHome=bk.fromHome;
      lessonOn=bk.lessonOn;gTopic=bk.gTopic;fpRoom=bk.fpRoom;fpOpen=bk.fpOpen;fpClear();
      /* the tour's tab hops stopped whatever was running, so a game he was in
         the middle of comes back at the start rather than not at all */
      gSel=bk.gSel;G=null;
      }else{
      lessonOn=false;fromHome=false;atHome=true;subView=null;gSel=null;fpRoom=null;fpOpen=-1;fpClear();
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

