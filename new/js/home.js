"use strict";
/* The road, practice, games, and the boy's own page. */
let TAB="road";
const TABS=[["road","world-map",["דער וועג","Road"]],["drill","bullseye",["חזרן","Practice"]],["games","video-game",["שפּילן","Games"]],["me","deer",["איך","Me"]]];
function shell(inner,side){
  document.body.className="in-home";document.documentElement.lang=S.lang;document.documentElement.dir=yi()?"rtl":"ltr";setCol(unitOf(Math.min(S.lv,NLEV-1)));
  app().innerHTML='<div class="wrap"><nav class="tabs" aria-label="'+T("הויפּט־זייטן","Main pages")+'"><div class="logo">'+deer({grow:3})+"<b>"+T("הערשל","Hershel")+"</b></div>"+TABS.map(t=>'<button type="button" data-t="'+t[0]+'"'+(t[0]===TAB?' aria-current="page"':"")+">"+(t[1]==="deer"?deer({grow:grow(),wear:S.wear}):ic(t[1]))+"<span>"+T(t[2][0],t[2][1])+"</span></button>").join("")+'</nav><div class="main"><header class="top"><button type="button" class="st" id="tStreak">'+ic("fire",streak()?"":"dim")+"<b>"+streak()+'</b></button><button type="button" class="st" id="tCoin">'+ic("coin")+"<b>"+S.coins+'</b></button><button type="button" class="st" id="tLang">'+(yi()?"English":"אידיש")+'</button><button type="button" class="st gear" id="tSet" aria-label="'+T("סעטינגס","Settings")+'">'+GEAR+"</button></header>"+inner+"</div>"+'<aside class="side">'+(side||sideBox())+"</aside></div>";
  app().querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{snd("tap");TAB=b.dataset.t;home();});
  $("#tStreak").onclick=()=>streakScreen(home);$("#tCoin").onclick=()=>{TAB="me";home();const c=$("#closet");if(c)c.scrollIntoView({block:"start"});};
  $("#tLang").onclick=()=>{S.lang=yi()?"en":"yi";save();home();};$("#tSet").onclick=settings;
  const g=$("#sideGo");if(g)g.onclick=()=>drill(weak());
}
const GEAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.600" fill="none" stroke="currentColor" stroke-width="2.400"/><circle cx="8.500" cy="17" r="2.600" fill="none" stroke="currentColor" stroke-width="2.400"/></svg>';
function sideBox(){
  const x=S.days[today()]||0,w=weak().length,p=Math.min(1,x/RULE.goal);
  return '<section class="box"><h3>'+T("דער ציל פון טאָג","Goal of the day")+'</h3><div class="goal">'+ic(p>=1?"trophy":"star")+'<div><div class="bar"><i style="width:'+Math.round(p*100)+'%"></i></div><small>'+x+" / "+RULE.goal+" "+T("פּונקטן","points")+"</small></div></div></section>"+
    (w?'<section class="box"><h3>'+T("צו פאַרשטאַרקן","To make stronger")+"</h3><p>"+T(w===1?"איין זאַך וואַרט אויף דיר.":w+" זאַכן וואַרטן אויף דיר.",w===1?"One thing is waiting for you.":w+" things are waiting for you.")+"</p>"+btn(T("חזר יעצט","Practice now"),"ok wide","sideGo")+"</section>":"")+
    '<section class="box"><h3>'+T("הערשלס הערנער","Hershel's antlers")+'</h3><div class="mid small">'+deer({mood:"smile",grow:grow(),wear:S.wear})+"</div><p>"+T("מיט יעדן טייל פון וועג וואַקסט נאָך אַ בלאַט: "+grow()+" פון 7.","Every part of the road grows another leaf: "+grow()+" of 7.")+"</p></section>";
}
function home(){
  R=null;closeSheet();
  if(!S.name)return hello();
  if(TAB==="road")return road();if(TAB==="drill")return drillPage();if(TAB==="games")return gamesPage();return mePage();
}

/* ---- the road ---- */
const NODES=[{k:"words",i:"star",y:"נייע ווערטער",e:"New words"},{k:"topic",i:"open-book",y:"",e:""},{k:"poss",i:"scroll",y:"דער פסוק",e:"The possuk"},{k:"boss",i:"rock",y:"ביג באָס",e:"Big Boss"}];
function topicName(L){const v=C.levels[L];
  if(v.t)return T("סטאָפּ־צייכנס","Stop signs");if(v.b)return T("בנין ","Binyan ")+v.b.join(", ");if(v.c)return T("ווער און ווען","Who and when");if(v.a)return T("אותיות וואָס קומען צו","Letters that are added");if(v.r)return T("שורש","Shoresh");return T("אַלץ געמישט","Everything mixed");}
const nodeName=(L,n)=>n===1?topicName(L):T(NODES[n].y,NODES[n].e);
const nodeState=(L,n)=>L<S.lv||(L===S.lv&&n<S.nd)?"done":L===S.lv&&n===S.nd?"now":L===S.lv&&n===3?"open":"lock";
function road(){
  let h='<div class="road">';const wave=[0,1,1.45,1,0,-1,-1.45,-1];let z=0;
  UNITS.forEach(u=>{
    const past=S.lv>=u.to,here=S.lv+1>=u.from&&!past,lock=S.lv+1<u.from;
    h+='<section class="unit'+(lock?" far":"")+'" style="--c:'+u.c+";--cd:"+u.d+'" id="u'+u.i+'">'+scene(u.i,u.c)+'<div class="ban"><div><small>'+T("טייל "+(u.i+1)+" · לעוועל "+u.from+" ביז "+u.to,"Part "+(u.i+1)+" · levels "+u.from+" to "+u.to)+"</small><h2>"+esc(T(u.y,u.e))+'</h2></div><button type="button" class="gb" data-u="'+u.i+'">'+ic("open-book")+"<span>"+T("דאָס ביכל","Guide")+"</span></button></div>";
    if(lock)h+='<button type="button" class="jump" data-j="'+u.i+'">'+T("קענסטו שוין? שפּרינג אַהער","Know this already? Jump here")+"</button>";
    h+='<div class="path">';
    for(let L=u.from-1;L<u.to;L++){
      h+='<div class="lev'+(L===S.lv?" cur":"")+'" id="L'+L+'"><span class="lnum">'+T("לעוועל ","Level ")+(L+1)+"</span>";
      NODES.forEach((nd,n)=>{const st=nodeState(L,n),x=wave[z++%8];
        const pc=st==="now"?Math.round(ready(L)*100):0;
        h+='<div class="nw" style="--x:'+x+'"><button type="button" class="node '+st+" n-"+nd.k+'" data-l="'+L+'" data-n="'+n+'" aria-label="'+esc(T("לעוועל ","Level ")+(L+1)+", "+nodeName(L,n))+'"'+(st==="lock"?' aria-disabled="true"':"")+">"+(st==="now"?'<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/><circle class="p" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="'+pc+' 100"/></svg><span class="go1">'+(S.lv===0&&S.nd===0?T("הויב אָן","Start"):T("גיי ווייטער","Go on"))+"</span>":"")+(nd.k==="boss"?(st==="done"?ic("trophy"):rock(0,{c:st==="lock"?"#b9c0cc":u.d})):ic(nd.i))+"</button></div>";});
      if((L+1)%2===0||L+1===u.to){const id="L"+L,got=S.chest.indexOf(id)>=0,can=S.lv>L;h+='<div class="nw" style="--x:'+wave[z++%8]+'"><button type="button" class="chest'+(got?" got":can?" can":"")+'" data-c="'+id+'" aria-label="'+T("אַן אוצר","Treasure chest")+'">'+chestSvg(got)+"</button></div>";}
      if((L-u.from)%3===0)h+='<div class="pal '+(z%8<4?"r":"l")+'">'+deer({mood:["smile","cheer","think"][L%3],grow:u.i,wear:S.wear})+"</div>";
      h+="</div>";
    }
    h+="</div></section>";
  });
  h+=S.lv>=NLEV?'<div class="fin">'+deer({mood:"cheer",grow:7,wear:S.wear})+"<h2>"+T("דער גאַנצער וועג!","The whole road!")+"</h2><p>"+T("אַלע פופציק לעוועלס. יעצט קענסטו גיין ווייטער מיט חזרן און שפּילן.","All fifty levels. Now carry on with practice and games.")+"</p></div>":"";
  shell(h+"</div>");
  app().querySelectorAll(".node").forEach(b=>b.onclick=()=>nodeSheet(+b.dataset.l,+b.dataset.n));
  app().querySelectorAll(".chest").forEach(b=>b.onclick=()=>openChest(b.dataset.c));
  app().querySelectorAll(".gb").forEach(b=>b.onclick=()=>guide(+b.dataset.u));
  app().querySelectorAll(".jump").forEach(b=>b.onclick=()=>jumpAsk(+b.dataset.j));
  const c=$(".node.now");if(c&&(S.lv||S.nd))c.scrollIntoView({block:"center"});else window.scrollTo(0,0);
}
function chestSvg(o){return '<svg viewBox="0 0 100 84" aria-hidden="true"><ellipse cx="50" cy="78" rx="38" ry="5" fill="#000" opacity=".12"/>'+(o?'<path d="M14 30L22 8H78L86 30Z" fill="#8a4a20"/><rect x="14" y="30" width="72" height="12" fill="#4d2710"/>':'<path d="M14 38C14 16 26 10 50 10S86 16 86 38Z" fill="#c77231"/><path d="M14 38C14 16 26 10 50 10C32 14 26 22 26 38Z" fill="#fff" opacity=".2"/>')+'<rect x="12" y="38" width="76" height="36" rx="6" fill="#b2612a"/><rect x="12" y="62" width="76" height="12" rx="6" fill="#8a4a20"/><rect x="22" y="38" width="9" height="36" fill="#ffc12e"/><rect x="69" y="38" width="9" height="36" fill="#ffc12e"/>'+(o?"":'<rect x="12" y="34" width="76" height="8" rx="4" fill="#ffc12e"/>')+'<rect x="41" y="36" width="18" height="20" rx="5" fill="#ffd866" stroke="#d99a0b" stroke-width="3"/><circle cx="50" cy="46" r="3.500" fill="#7a4a10"/></svg>';}
function openChest(id){
  const L=+id.slice(1);
  if(S.chest.indexOf(id)>=0)return;
  if(S.lv<=L){sheet('<div class="mid">'+chestSvg(0)+"<h2>"+T("דער אוצר עפנט זיך נאָך לעוועל "+(L+1),"This chest opens after level "+(L+1))+"</h2></div>"+btn(T("גוט","OK"),"go","s1"));$("#s1").onclick=closeSheet;return;}
  const n=20+(Math.random()*3|0)*5;S.chest.push(id);S.coins+=n;save();snd("coin");snd("win");confetti(40);
  sheet('<div class="mid">'+chestSvg(1)+'<h2><span class="ltr">+'+n+"</span> "+T("מטבעות","coins")+"</h2><p>"+T("אויף דיין זייט קענסטו קויפן זאַכן פאַר הערשל.","On your own page you can buy things for Hershel.")+"</p></div>"+btn(T("ווייטער","Continue"),"go","s1"));$("#s1").onclick=()=>{closeSheet();home();};
}
function nodeSheet(L,n){
  const st=nodeState(L,n),u=unitOf(L);snd("tap");
  const what=n===0?C.levels[L].w.map(k=>Wd(k).t).join(" · "):n===1?(C.levels[L].r?C.levels[L].r.map(rtxt).join("  ·  "):""):n===2?C.levels[L].p.length+" "+T("שטיקלעך פון פסוקים","pieces of pesukim"):T("80% ריכטיג צעברעכט דעם שטיין און עפנט לעוועל "+(L+2),"80% right breaks the rock and opens level "+(L+2));
  sheet('<div class="nsh" style="--c:'+u.c+";--cd:"+u.d+'"><small>'+T("לעוועל ","Level ")+(L+1)+"</small><h2>"+esc(nodeName(L,n))+"</h2>"+(what?'<p class="'+(n<2?"he":"")+'"'+(n<2?' dir="rtl"':"")+">"+esc(what)+"</p>":"")+(st==="lock"?"<p>"+T("ערשט די פריערדיקע אויפן וועג.","The ones before it on the road come first.")+"</p>"+btn(T("גוט","OK"),"flat","s1"):btn(st==="done"?T("נאָכאַמאָל","Do it again"):n===3?T("אויפן שטיין!","Take on the rock!"):T("הויב אָן","Start"),"go","s1")+(st==="now"&&n<3?btn(T("גלייך צום ביג באָס","Skip to the Big Boss"),"flat","s2"):""))+"</div>");
  $("#s1").onclick=()=>{closeSheet();if(st!=="lock")play(L,n);};if($("#s2"))$("#s2").onclick=()=>{closeSheet();play(L,3);};
}
function play(L,n,only){
  const u=unitOf(L),q=[lesWords,lesTopic,lesPoss,lesBoss][n](L,only);
  start({kind:n===3?"boss":"les",L:L,q:q,unit:u,done:r=>n===3?bossEnd(L,r):lesEnd(L,n,r)});
}
function reward(n,then){const a=addXp(n);if(a.first)return streakScreen(then);then();}
function lesEnd(L,n,r){
  const xp=10+(r.wrong===0?5:0);S.coins+=5;if(L===S.lv&&n===S.nd)S.nd=n+1;save();snd("win");confetti(r.wrong?35:80);
  const nx=()=>{TAB="road";L===S.lv&&S.nd<4?play(L,S.nd):home();};
  endScreen({r:r,xp:xp,title:r.wrong===0?T("אָן קיין איין טעות!","Not a single mistake!"):T("געמאַכט!","You did it!"),text:L===S.lv?T("ווייטער: ","Next: ")+nodeName(L,Math.min(3,n+1)):"",go:T("גיי ווייטער","Keep going"),on:()=>reward(xp,nx),alt:T("צום וועג","To the road"),onAlt:()=>reward(xp,home)});
}
function bossEnd(L,r){
  const u=unitOf(L);r.pct=Math.min(1,r.hits/Math.max(1,r.asked));
  if(r.pct>=RULE.pass-1e-9){
    const first=L===S.lv;S.coins+=first?15:5;passLevel(L);snd("win");confetti(110);const fin=first&&L+1===u.to;
    endScreen({r:r,xp:20,art:'<div class="duo">'+rock(1,{c:u.d})+deer({mood:"cheer",grow:grow(),wear:S.wear,cls:"jump"})+"</div>",title:fin?T("אַ גאַנצער טייל פון וועג!","A whole part of the road!"):T("דער שטיין איז צעבראָכן!","The rock is broken!"),
      text:fin&&u.i<6?T("הערשל האָט אַ נייע בלאַט. ווייטער קומט: "+UNITS[u.i+1].y,"Hershel grew a new leaf. Next comes: "+UNITS[u.i+1].e):r.miss.length?T("וואָס דו האָסט נישט געטראָפן קומט מיט אויפן וועג.","What you missed comes along on the road."):"",
      go:first&&L+1<NLEV?T("צו לעוועל "+(L+2),"On to level "+(L+2)):T("ווייטער","Continue"),on:()=>reward(20,()=>{TAB="road";home();})});
  }else{
    const miss=r.miss.slice(),was=r.hits;save();
    endScreen({r:r,xp:5,art:'<div class="duo">'+rock(was/r.asked/RULE.pass*.95,{c:u.d})+deer({mood:"think",grow:grow(),wear:S.wear})+"</div>",title:T("דער שטיין האָט שוין שפּאַלטן!","The rock is already cracked!"),text:T("דו דאַרפסט נאָר די וואָס דו האָסט נישט געטראָפן.","You only need the ones you missed."),
      go:T("נאָכאַמאָל, נאָר די","Try just those"),on:()=>reward(5,()=>start({kind:"boss",L:L,q:lesBoss(L,miss),unit:u,hits:was,asked:r.asked,done:x=>bossEnd(L,x)})),
      alt:T("ערשט חזרן","Practice them first"),onAlt:()=>reward(5,()=>drill(miss))});
  }
}
/* ---- jumping ahead ---- */
function jumpAsk(i){
  const u=UNITS[i];sheet('<div class="mid">'+deer({mood:"wow",grow:i,wear:S.wear})+"<h2>"+T("שפּרינגען צו „"+u.y+"“?","Jump to “"+u.e+"”?")+"</h2><p>"+T("אַ טעסט פון 16 פראַגעס אויף אַלץ וואָס קומט פריער. 80% ריכטיג, און דו ביסט דאָרטן.","A test of 16 questions on everything before it. 80% right, and you are there.")+"</p></div>"+btn(T("הויב אָן דעם טעסט","Start the test"),"go","s1")+btn(T("נישט יעצט","Not now"),"flat","s2"));
  $("#s2").onclick=closeSheet;$("#s1").onclick=()=>{closeSheet();const a=S.lv,b=u.from-2;
    start({kind:"test",q:lesRange(a,b,16),unit:u,done:r=>{const okk=r.pct>=RULE.pass;if(okk)placeAt(u.from-1);snd(okk?"win":"no");if(okk)confetti(90);
      endScreen({r:r,xp:okk?20:5,title:okk?T("געשפּרונגען!","You jumped!"):T("נאָך נישט אינגאַנצן","Not quite yet"),text:okk?T("יעצט ביסטו ביי לעוועל "+u.from,"You are now at level "+u.from):T("דער וועג ברענגט דיר אַהין.","The road will bring you there."),go:T("גיי ווייטער","Keep going"),on:()=>reward(okk?20:5,()=>{TAB="road";home();})});}});};
}
/* "Where am I holding": three questions from each stretch, going up until it gets hard */
const STEPS=[[0,1],[2,3],[4,7],[8,10],[11,13],[14,16],[17,20],[21,24],[25,27],[28,30],[31,34],[35,37],[38,41],[42,45],[46,49]];
function placement(){
  let at=0,got=0;
  const go=()=>{const q=lesRange(STEPS[at][0],STEPS[at][1],3);
    start({kind:"test",q:q,unit:unitOf(STEPS[at][0]),done:r=>{if(r.right>=q.length-(q.length>2?1:0)&&at<STEPS.length-1){got=STEPS[at][1]+1;at++;return go();}
      if(r.right>=q.length-1&&at===STEPS.length-1)got=NLEV-1;
      S.placed++;placeAt(Math.max(S.lv,got));S.nd=0;save();snd("win");confetti(70);
      app().innerHTML='<div class="end">'+deer({mood:"cheer",grow:grow(),wear:S.wear,cls:"jump"})+"<h1>"+T("דו הויבסט אָן ביי לעוועל "+(S.lv+1),"You start at level "+(S.lv+1))+"</h1><p>"+esc(T(unitOf(S.lv).y,unitOf(S.lv).e))+'</p><div class="acts">'+btn(T("צום וועג","To the road"),"go","e1")+"</div></div>";document.body.className="in-end";$("#e1").onclick=()=>{TAB="road";home();};}});
    $("#fill").parentNode.style.visibility="hidden";};
  go();
}

/* ---- the guide to one part of the road ---- */
function guide(i){
  const u=UNITS[i];let h='<div class="gd" style="--c:'+u.c+";--cd:"+u.d+'"><h2>'+esc(T(u.y,u.e))+"</h2>";
  for(let L=u.from-1;L<u.to;L++){const v=C.levels[L],t=C.teach[L+1];h+="<h3>"+T("לעוועל ","Level ")+(L+1)+"</h3>";
    if(t)h+='<div class="gt"><strong>'+esc(T(t.yt,t.et))+"</strong><p>"+esc(T(t.y,t.e))+"</p></div>";
    h+='<div class="gl2">'+v.w.map(k=>"<div>"+he(Wd(k).t)+"<span>"+esc(mean(Wd(k)))+"</span></div>").join("")+(v.r||[]).map(r=>"<div>"+he(rtxt(r))+"<span>"+esc(mean(C.roots[r]))+"</span></div>").join("")+(v.a||[]).map(a=>"<div>"+he(A(a).t)+"<span>"+esc(mean(A(a)))+"</span></div>").join("")+(v.t||[]).filter(s=>SG[s.slice(2)]).map(s=>"<div>"+he("ב"+SG[s.slice(2)][3])+"<span>"+esc(sName(s.slice(2)))+"</span></div>").join("")+(v.b||[]).map(b=>"<div>"+he(Bn(b).he)+"<span>"+esc(mean(Bn(b)))+"</span></div>").join("")+"</div>";}
  sheet(h+"</div>",1);
}

/* ---- practice ---- */
function drill(ids){
  if(!ids.length)return;const u=unitOf(Math.min(S.lv,NLEV-1));
  start({kind:"les",q:lesReview(ids,12),unit:u,done:r=>{S.coins+=5;save();snd("win");confetti(35);endScreen({r:r,xp:10,title:T("שטאַרקער געוואָרן!","Stronger now!"),go:T("נאָך אַ מאָל","Another round"),on:()=>reward(10,()=>{const w=weak();drill(w.length>3?w:ids);}),alt:T("צוריק","Back"),onAlt:()=>reward(10,home)});}});
}
function secIds(k){return Object.keys(LEVOF).filter(id=>id[0]===k&&(LEVOF[id]<S.lv||met(id)));}
function drillPage(){
  const w=weak();let h='<div class="page"><div class="hero"><div><h1>'+T("חזרן","Practice")+"</h1><p>"+(w.length?T(w.length===1?"איין זאַך קען ווערן שטאַרקער.":w.length+" זאַכן קענען ווערן שטאַרקער.",w.length===1?"One thing can get stronger.":w.length+" things can get stronger."):T("אַלץ איז שטאַרק. דו קענסט חזרן וואָס דו ווילסט.","Everything is strong. Practice whatever you like."))+"</p>"+btn(w.length?T("הויב אָן","Start"):T("אַ געמישטע חזרה","A mixed round"),"go","dg")+"</div>"+deer({mood:"cheer",grow:grow(),wear:S.wear})+'</div><div class="secs">';
  UNITS.slice(0,6).forEach(u=>{const a=secIds(u.k),all=Object.keys(LEVOF).filter(id=>id[0]===u.k),m=all.filter(known).length,open=a.length>2;
    h+='<button type="button" class="sec'+(open?"":" lock")+'" data-k="'+u.k+'" style="--c:'+u.c+";--cd:"+u.d+'"'+(open?"":" disabled")+">"+ic(["speech-balloon","deciduous-tree","puzzle-piece","busts-in-silhouette","stop-sign","building-construction"][u.i])+"<strong>"+esc([T("ווערטער","Words"),T("שורש","Shoresh"),T("אותיות וואָס קומען צו","Added letters"),T("ווער און ווען","Who and when"),T("סטאָפּ־צייכנס","Stop signs"),T("בנינים","Binyanim")][u.i])+"</strong>"+(open?'<span class="bar"><i style="width:'+(100*m/all.length)+'%"></i></span><small>'+m+" / "+all.length+"</small>":"<small>"+T("קומט ביי לעוועל "+u.from,"Joins at level "+u.from)+"</small>")+"</button>";});
  h+='</div><h2>'+T("מיינע ווערטער","My words")+'</h2><div class="wl">';
  const ws=secIds("w").sort((a,b)=>LEVOF[a]-LEVOF[b]);
  h+=ws.length?ws.map(id=>{const x=Wd(id.slice(2));return "<div>"+(x.p?ic(x.p):'<i class="nop"></i>')+he(x.t)+"<span>"+esc(mean(x))+'</span><em aria-label="'+Math.min(4,it(id).k)+'/4">'+[1,2,3,4].map(n=>'<i class="'+(it(id).k>=n?"on":"")+'"></i>').join("")+"</em></div>";}).join(""):"<p>"+T("נאָכן ערשטן לעקציע שטייען דאָ דיינע ווערטער.".replace("נאָכן ערשטן לעקציע","נאָך דער ערשטער לעקציע"),"After the first lesson your words are here.")+"</p>";
  shell(h+"</div></div>");
  const go=()=>w.length?drill(w):drill(shuffle(Object.keys(LEVOF).filter(id=>LEVOF[id]<=S.lv)).slice(0,12));
  $("#dg").onclick=go;app().querySelectorAll(".sec").forEach(b=>b.onclick=()=>{const a=secIds(b.dataset.k);drill(shuffle(a).sort((x,y)=>Math.min(4,it(x).k)-Math.min(4,it(y).k)).slice(0,12));});
}

/* ---- games ---- */
const gWords=()=>{let a=secIds("w").map(x=>x.slice(2));if(a.length<18)a=uniq(a.concat([].concat.apply([],C.levels.slice(0,3).map(v=>v.w))));return a;};
const GAMES=[{k:"race",i:"stopwatch",c:"#ee7b12",d:"#b95a05",y:"לויף",e:"Match race",ty:"זעכציק סעקונדעס. וויפל פּאָרן קענסטו טרעפן?",te:"Sixty seconds. How many pairs can you match?"},
 {k:"mem",i:"brain",c:"#7a55e8",d:"#5835bd",y:"געדענק",e:"Memory",ty:"דריי איבער צוויי קאַרטלעך און געפין די פּאָרן.",te:"Turn over two cards at a time and find the pairs."},
 {k:"hunt",i:"deciduous-tree",c:"#2fa84a",d:"#1f7f35",y:"שורש־יעגער",e:"Shoresh hunt",ty:"טאַפּ אויף אַלע ווערטער פון איין שורש.",te:"Tap every word that comes from one shoresh.",at:3}];
function gamesPage(){
  shell('<div class="page"><h1>'+T("שפּילן","Games")+'</h1><div class="gms">'+GAMES.map(g=>{const l=g.at&&S.lv<g.at;return '<button type="button" class="gm" data-k="'+g.k+'" style="--c:'+g.c+";--cd:"+g.d+'"'+(l?" disabled":"")+">"+ic(g.i)+"<strong>"+esc(T(g.y,g.e))+"</strong><p>"+esc(l?T("קומט ביי לעוועל "+(g.at+1),"Opens at level "+(g.at+1)):T(g.ty,g.te))+"</p>"+(S.best[g.k]?"<small>"+T("דיין בעסטע: ","Your best: ")+S.best[g.k]+"</small>":"")+"</button>";}).join("")+"</div></div>");
  app().querySelectorAll(".gm").forEach(b=>b.onclick=()=>{snd("tap");({race:gRace,mem:gMem,hunt:gHunt})[b.dataset.k]();});
}
let gT=0;
function gFrame(g){clearInterval(gT);document.body.className="in-lesson";setCol({c:g.c,d:g.d});app().innerHTML='<div class="les game"><header class="ltop"><button type="button" class="x" id="quit" aria-label="'+T("צוריק","Back")+'">'+X+'</button><strong class="gsc" id="gs"></strong><span class="row on" id="gt"></span></header><main id="q"></main></div>';$("#quit").onclick=()=>{clearInterval(gT);home();};}
function gEnd(g,score,txt,again){
  clearInterval(gT);const best=score>(S.best[g.k]||0);if(best)S.best[g.k]=score;const c=Math.min(15,3+Math.round(score/3));S.coins+=c;save();snd("win");confetti(50);document.body.className="in-end";
  app().innerHTML='<div class="end">'+deer({mood:"cheer",grow:grow(),wear:S.wear,cls:"jump"})+"<h1>"+esc(txt)+"</h1><p>"+(best?T("דיין בעסטע ביז יעצט! ","Your best so far! "):"")+"+"+c+" "+T("מטבעות","coins")+'</p><div class="acts">'+btn(T("נאָכאַמאָל","Play again"),"go","e1")+btn(T("צוריק","Back"),"flat","e2")+"</div></div>";
  $("#e1").onclick=again;$("#e2").onclick=home;
}
function gRace(){
  const g=GAMES[0];gFrame(g);let left=60,n=0,a=null;const pool=[],slots=5;let A1=[],B1=[];
  const draw1=()=>{while(pool.length<slots+1)shuffle(gWords()).forEach(k=>{if(pool.indexOf(k)<0)pool.push(k);});for(let i=0;i<pool.length;i++){const k=pool[i];if(!A1.some(x=>x&&(Wd(x).y===Wd(k).y||Wd(x).e===Wd(k).e)))return pool.splice(i,1)[0];}return pool.shift();};
  for(let i=0;i<slots;i++)A1.push(draw1());B1=shuffle(A1);
  const m=$("#q");m.innerHTML='<div class="match"><div>'+A1.map((k,i)=>'<button type="button" class="opt m" data-s="a" data-i="'+i+'"></button>').join("")+"</div><div>"+B1.map((k,i)=>'<button type="button" class="opt m" data-s="b" data-i="'+i+'"></button>').join("")+"</div></div>";
  const paint=()=>m.querySelectorAll(".m").forEach(b=>{const k=(b.dataset.s==="a"?A1:B1)[+b.dataset.i];b.dataset.k=k||"";b.style.visibility=k?"":"hidden";b.innerHTML=k?(b.dataset.s==="a"?he(Wd(k).t):'<span class="tx">'+esc(mean(Wd(k)))+"</span>"):"";});paint();
  const head=()=>{$("#gs").textContent=n+" "+T("פּאָרן","pairs");$("#gt").textContent=left+T(" סעק׳"," s");};head();
  m.querySelectorAll(".m").forEach(b=>b.onclick=()=>{if(!b.dataset.k)return;if(!a||a.dataset.s===b.dataset.s){if(a)a.classList.remove("sel");a=b;b.classList.add("sel");return;}
    const x=a;a=null;x.classList.remove("sel");if(x.dataset.k===b.dataset.k){n++;mark(["w:"+x.dataset.k],true);snd("ok");const k=x.dataset.k,ai=A1.indexOf(k),bi=B1.indexOf(k);A1[ai]=null;B1[bi]=null;paint();head();
      setTimeout(()=>{const e=[A1.indexOf(null)],f=B1.map((v,i)=>v===null?i:-1).filter(i=>i>=0);if(e[0]<0||!f.length||!$("#gs"))return;const nk=draw1();A1[e[0]]=nk;B1[pick(f)]=nk;paint();},450);}
    else{snd("no");[x,b].forEach(z=>{z.classList.add("shake");setTimeout(()=>z.classList.remove("shake"),400);});}});
  gT=setInterval(()=>{if(!$("#gs"))return clearInterval(gT);left--;head();if(left<=0)gEnd(g,n,T(n+" פּאָרן!",n+" pairs!"),gRace);},1000);
}
function gMem(){
  const g=GAMES[1];gFrame(g);const ks=[];shuffle(gWords()).forEach(k=>{if(ks.length<6&&!ks.some(x=>Wd(x).y===Wd(k).y||Wd(x).e===Wd(k).e))ks.push(k);});
  const cards=shuffle(ks.map(k=>[k,0]).concat(ks.map(k=>[k,1])));let open=[],left=6,tries=0;
  $("#q").innerHTML='<div class="mem">'+cards.map((c,i)=>'<button type="button" class="mc" data-i="'+i+'" aria-label="'+T("קאַרטל","Card")+" "+(i+1)+'"><span class="in"></span></button>').join("")+"</div>";
  const head=()=>{$("#gs").textContent=T((6-left)+" פון 6",(6-left)+" of 6");$("#gt").textContent=T(tries+" מאָל",tries+" tries");};head();
  document.querySelectorAll(".mc").forEach(b=>b.onclick=()=>{const i=+b.dataset.i,c=cards[i];if(open.length>1||b.classList.contains("up"))return;snd("tap");b.classList.add("up");b.firstChild.innerHTML=c[1]?'<span class="tx">'+esc(mean(Wd(c[0])))+"</span>":he(Wd(c[0]).t);open.push(b);
    if(open.length===2){tries++;const same=cards[+open[0].dataset.i][0]===c[0],o=open;if(same){snd("ok");left--;o.forEach(x=>x.classList.add("hit"));open=[];mark(["w:"+c[0]],true);if(!left)setTimeout(()=>gEnd(g,Math.max(1,30-tries),T("אַלע פּאָרן אין "+tries+" מאָל!","All the pairs in "+tries+" tries!"),gMem),700);}
      else setTimeout(()=>{o.forEach(x=>{x.classList.remove("up");x.firstChild.innerHTML="";});open=[];},900);head();}});
}
function gHunt(){
  const g=GAMES[2];gFrame(g);let n=0,rnd=0,left=90;const rs=shuffle(Object.keys(C.roots).filter(r=>LEVOF["r:"+r]<=Math.max(S.lv,4)&&rWords(r).length>=3));
  const head=()=>{$("#gs").textContent=n+" "+T("ווערטער","words");$("#gt").textContent=left+T(" סעק׳"," s");};
  const round=()=>{const r=rs[rnd++%rs.length],good=shuffle(rWords(r)).slice(0,4),f=[];shuffle(rs.filter(x=>x!==r)).forEach(z=>shuffle(rWords(z)).slice(0,2).forEach(w=>{if(f.length<9-good.length)f.push(w);}));let need=good.length,bad=0;
    const c=shuffle(good.map(x=>[x,1]).concat(f.map(x=>[x,0])));
    $("#q").innerHTML="<h1>"+T("געפין אַלע ווערטער פון","Find every word from")+'</h1><div class="huntr"><span class="he xl" dir="rtl">'+rtxt(r)+"</span><small>"+esc(mean(C.roots[r]))+'</small></div><div class="hunt">'+c.map((x,i)=>'<button type="button" class="opt" data-i="'+i+'">'+he(x[0][0])+"</button>").join("")+"</div>";
    document.querySelectorAll(".hunt .opt").forEach(b=>b.onclick=()=>{const x=c[+b.dataset.i];if(b.classList.contains("right"))return;if(x[1]){b.classList.add("right");b.innerHTML=cutr(x[0]);n++;need--;snd("ok");head();if(!need){mark(["r:"+r],!bad);setTimeout(()=>{if($("#gs"))round();},650);}}else{bad++;snd("no");b.classList.add("shake");setTimeout(()=>b.classList.remove("shake"),400);}});};
  head();round();gT=setInterval(()=>{if(!$("#gs"))return clearInterval(gT);left--;head();if(left<=0)gEnd(g,n,T(n+" ווערטער!",n+" words!"),gHunt);},1000);
}

/* ---- his own page ---- */
const SHOP=[["scarf",40,"רויטער שאַל","Red scarf"],["tie",60,"פּראָפּקע","Bow tie"],["glasses",80,"ברילן","Glasses"],["stick",100,"שטעקן","Walking stick"],["pack",140,"רוקזאַק","Backpack"],["gold",180,"גאָלדענער שאַל","Gold scarf"],["lamp",220,"לאַמטערן","Lantern"],["medal",300,"מעדאַל","Medal"]];
function mePage(){
  const W=Object.keys(LEVOF).filter(id=>id[0]==="w"&&known(id)).length,Rr=Object.keys(LEVOF).filter(id=>id[0]==="r"&&known(id)).length;
  const med=UNITS.map(u=>({on:S.lv>=u.to,c:u.c,d:u.d,i:"trophy",t:T(u.y,u.e)})).concat([3,7,30].map(n=>({on:S.st>=n||(S.best.st||0)>=n,c:"#ee7b12",d:"#b95a05",i:"fire",t:T(n+" טעג נאָכאַנאַנד",n+" days in a row")})),[25,100,200,300].map(n=>({on:W>=n,c:"#1c8be6",d:"#1268b3",i:"speech-balloon",t:T(n+" ווערטער",n+" words")})));
  if(S.st>(S.best.st||0)){S.best.st=S.st;save();}
  shell('<div class="page"><div class="hero me"><div><h1>'+esc(S.name)+"</h1><p>"+(S.lv<NLEV?T("לעוועל "+(S.lv+1)+" · "+unitOf(S.lv).y,"Level "+(S.lv+1)+" · "+unitOf(S.lv).e):T("דער גאַנצער וועג","The whole road"))+'</p><div class="nums"><div><b>'+S.xp+"</b><small>"+T("פּונקטן","points")+"</small></div><div><b>"+W+"</b><small>"+T("ווערטער געקענט","words known")+"</small></div><div><b>"+Rr+"</b><small>"+T("שרשים געקענט","shoroshim known")+"</small></div></div></div>"+deer({mood:"smile",grow:grow(),wear:S.wear})+"</div><h2>"+T("מעדאַלן","Medals")+'</h2><div class="meds">'+med.map(m=>'<div class="'+(m.on?"on":"")+'" style="--c:'+m.c+";--cd:"+m.d+'"><i>'+ic(m.i)+"</i><small>"+esc(m.t)+"</small></div>").join("")+'</div><h2 id="closet">'+T("הערשלס שאַפע","Hershel's closet")+'</h2><div class="shop">'+SHOP.map(s=>{const own=S.own.indexOf(s[0])>=0,w=S.wear.indexOf(s[0])>=0;return '<button type="button" data-k="'+s[0]+'" class="'+(w?"wearing":"")+'"'+(!own&&S.coins<s[1]?" disabled":"")+">"+deer({wear:[s[0]],grow:0})+"<strong>"+esc(T(s[2],s[3]))+"</strong><small>"+(w?T("ער טראָגט עס","Wearing it"):own?T("טו אָן","Put on"):ic("coin")+s[1])+"</small></button>";}).join("")+"</div></div>");
  app().querySelectorAll(".shop button").forEach(b=>b.onclick=()=>{const s=SHOP.find(x=>x[0]===b.dataset.k),i=S.wear.indexOf(s[0]);
    if(S.own.indexOf(s[0])<0){if(S.coins<s[1])return;S.coins-=s[1];S.own.push(s[0]);S.wear.push(s[0]);snd("coin");}else if(i>=0)S.wear.splice(i,1);else S.wear.push(s[0]);
    if(S.wear.indexOf("gold")>=0&&S.wear.indexOf("scarf")>=0)S.wear=S.wear.filter(x=>x!==(s[0]==="gold"?"scarf":"gold"));
    snd("tap");save();const y=scrollY;mePage();scrollTo(0,y);});
}

/* ---- the first time ---- */
function hello(){
  document.body.className="in-end";document.documentElement.lang=S.lang;document.documentElement.dir=yi()?"rtl":"ltr";setCol(UNITS[0]);
  app().innerHTML='<div class="hi"><button type="button" class="st" id="tLang">'+(yi()?"English":"אידיש")+'</button><div class="hiart">'+scene(1,"#2fa84a")+deer({mood:"cheer",grow:7})+"</div><h1>"+T("איך בין הערשל!","I'm Hershel!")+"</h1><p>"+T("קום מיט אויפן וועג. צום סוף וועסטו אַליין פאַרשטיין אַ פסוק חומש.","Come along the road with me. By the end you will understand a possuk of Chumash on your own.")+'</p><form id="hf"><label for="nm">'+T("ווי הייסטו?","What is your name?")+'</label><input id="nm" autocomplete="off" maxlength="24">'+btn(T("קום!","Let's go!"),"go","hb").replace('type="button"','type="submit"')+"</form></div>";
  $("#tLang").onclick=()=>{S.lang=yi()?"en":"yi";save();hello();};
  $("#hf").onsubmit=e=>{e.preventDefault();const v=$("#nm").value.trim();if(!v){$("#nm").focus();return;}S.name=v;save();snd("ok");where();};
}
function where(){
  app().innerHTML='<div class="hi">'+deer({mood:"think",grow:2})+"<h1>"+T("שלום, "+S.name+"! וואו האַלטסטו?","Shalom, "+S.name+"! Where are you holding?").replace(/</g,"&lt;")+'</h1><div class="opts list big"><button type="button" class="opt" id="w1">'+ic("seedling")+'<span class="tx">'+T("איך הויב ערשט אָן","I am just starting")+'</span></button><button type="button" class="opt" id="w2">'+ic("compass")+'<span class="tx">'+T("איך קען שוין עפּעס, געפין מיין לעוועל","I know some already, find my level")+"</span></button></div></div>";
  $("#w1").onclick=()=>{snd("tap");TAB="road";home();};$("#w2").onclick=()=>{snd("tap");placement();};
}

/* ---- settings and sheets ---- */
function settings(){
  const sw=(id,l,on)=>'<button type="button" class="set" id="'+id+'" role="switch" aria-checked="'+on+'"><span>'+l+"</span><i></i></button>";
  sheet("<h2>"+T("סעטינגס","Settings")+"</h2>"+sw("sSnd",T("קלאַנגען","Sounds"),S.snd)+sw("sLang",T("אידיש","Yiddish"),yi())+(S.placed<2?btn(T("געפין מיין לעוועל","Find my level"),"flat","sPl"):"")+btn(T("הויב אָן אַלץ פון ניי","Start everything over"),"flat","sNew")+btn(T("גוט","Done"),"go","s1"));
  $("#sSnd").onclick=()=>{S.snd=!S.snd;save();settings();snd("ok");};$("#sLang").onclick=()=>{S.lang=yi()?"en":"yi";save();home();settings();};
  if($("#sPl"))$("#sPl").onclick=()=>{closeSheet();placement();};$("#s1").onclick=closeSheet;
  $("#sNew").onclick=()=>{sheet("<h2>"+T("זיכער? אַלץ וואָס דו האָסט געמאַכט ווערט אויסגעמעקט.","Are you sure? Everything you have done will be erased.")+"</h2>"+btn(T("ניין, לאָז עס","No, keep it"),"go","s1")+btn(T("יאָ, מעק אויס","Yes, erase it"),"flat","s2"));$("#s1").onclick=closeSheet;$("#s2").onclick=()=>{const l=S.lang;S=fresh();S.lang=l;saveNow();closeSheet();home();};};
}
function sheet(h,tall){
  closeSheet();const v=document.createElement("div");v.className="veil";v.innerHTML='<div class="sheet'+(tall?" tall":"")+'" role="dialog" aria-modal="true"><button type="button" class="x" aria-label="'+T("פאַרמאַכן","Close")+'">'+X+"</button>"+h+"</div>";
  document.body.appendChild(v);v.onclick=e=>{if(e.target===v)closeSheet();};v.querySelector(".x").onclick=closeSheet;const b=v.querySelector(".btn");if(b)b.focus({preventScroll:true});
}
function closeSheet(){const v=$(".veil");if(v)v.remove();}
home();
