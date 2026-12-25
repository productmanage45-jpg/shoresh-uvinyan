"use strict";
/* One lesson on the screen: the question, the answer, what Hershel says. */
let R=null;            /* the lesson that is running */
const app=()=>$("#app");
const btn=(tx,cls,id)=>'<button type="button" class="btn '+(cls||"")+'"'+(id?' id="'+id+'"':"")+">"+tx+"</button>";

/* o: {kind, L, q, title, done(result)} */
function start(o){
  R=Object.assign({i:0,right:0,wrong:0,row:0,top:0,miss:[],t0:Date.now(),total:o.q.length,hits:0,asked:o.q.filter(x=>graded(x)).length},o);
  document.body.className="in-lesson"+(o.kind==="boss"?" in-boss":"");
  const u=o.unit||UNITS[0];setCol(u);
  app().innerHTML='<div class="les"><header class="ltop"><button type="button" class="x" id="quit" aria-label="'+T("צוריק","Back")+'">'+X+'</button><div class="bar"><i id="fill"></i></div><span class="row" id="row"></span></header>'+
    (o.kind==="boss"?'<div class="bossbox"><div id="rock">'+rock(0,{c:u.d})+'</div><div class="hp"><i id="hp"></i></div></div>':"")+
    '<main id="q" tabindex="-1"></main><footer id="foot"></footer></div>';
  $("#quit").onclick=askQuit;show();
}
const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
const TEACH=["new","teach","root","aff","cell","sign","bin"];
const graded=q=>TEACH.indexOf(q.k)<0;
function setCol(u){const r=document.documentElement.style;r.setProperty("--c",u.c);r.setProperty("--cd",u.d);}
function askQuit(){
  sheet('<div class="mid">'+deer({mood:"think",grow:grow(),wear:S.wear})+"<h2>"+T("מיר זיינען אינמיטן!","We are in the middle!")+"</h2></div>"+btn(T("גיי ווייטער","Keep going"),"go","s1")+btn(T("צוריק צום וועג","Back to the road"),"flat","s2"));
  $("#s1").onclick=closeSheet;$("#s2").onclick=()=>{closeSheet();home();};
}
const grow=()=>{const u=UNITS.filter(u=>S.lv>=u.to).length;return u;};
function bar(){
  const f=$("#fill");if(f)f.style.width=Math.round(100*R.i/Math.max(1,R.q.length))+"%";
  const r=$("#row");if(r){r.textContent=R.row>=3?T(R.row+" נאָכאַנאַנד",R.row+" in a row"):"";r.classList.toggle("on",R.row>=3);}
  if(R.kind==="boss"){const h=R.hits/(R.asked*RULE.pass);$("#hp").style.width=Math.max(0,100-100*h)+"%";$("#rock").innerHTML=rock(Math.min(.99,h),{c:R.unit.d});}
}
/* ---- draw ---- */
function show(){
  if(R.i>=R.q.length)return finish();
  const q=R.q[R.i];R.sel=null;R.lock=false;R.bad=false;bar();
  const m=$("#q");m.className="k-"+q.k;m.innerHTML=(q.nw?'<span class="tag">'+T("אַ ניי וואָרט","New word")+"</span>":q.again?'<span class="tag back">'+T("נאָך אַ מאָל","Once more")+"</span>":q.back?'<span class="tag back">'+T("פון פריער","From before")+"</span>":"")+(q.say?"<h1>"+esc(q.say)+"</h1>":"")+'<div class="body">'+DRAW[q.k](q)+"</div>";
  foot(q);if(WIRE[q.k])WIRE[q.k](q,m);
  window.scrollTo(0,0);m.focus({preventScroll:true});
}
function foot(q){
  const t=!graded(q),f=$("#foot");f.className=t?"teach":"";
  f.innerHTML='<div class="in">'+btn(t?T("ווייטער","Continue"):T("קוק נאָך","Check"),"go","chk")+"</div>";
  const b=$("#chk");b.disabled=!t;if(q.k==="match"||q.k==="bins")f.classList.add("none");
  b.onclick=()=>{if(b.disabled)return;if(t){if(q.ids)q.ids.forEach(id=>{const o=S.it[id]||(S.it[id]={k:0,n:0});o.n++;});save();snd("tap");next();}else check();};
}
const can=v=>{const b=$("#chk");if(b)b.disabled=!v;};
const next=()=>{R.i++;show();};
const say=(inner,mood)=>'<div class="talk">'+deer({mood:mood||"smile",grow:grow(),wear:S.wear})+'<div class="bub">'+inner+"</div></div>";
const big=q=>q.mark?'<span class="he xl" dir="rtl">'+q.mark.map((p,i)=>i===q.mp?"<b>"+esc(p)+"</b>":esc(p)).join("")+"</span>":'<span class="he xl" dir="rtl">'+esc(q.big)+"</span>";
const cut=(L,f)=>'<span class="he xl" dir="rtl">'+L.map((l,i)=>f(i)?"<b>"+esc(l)+"</b>":esc(l)).join("")+"</span>";
const chip=c=>'<span class="chip'+(/[ְ-ׇ]|^[א-ת]( [א-ת])+$/.test(c)?" he":"")+'">'+esc(c)+"</span>";

const DRAW={
 mc(q){
  let h="";
  if(q.big||q.mark)h+=say(big(q)+(q.eq?'<span class="eq">= '+esc(q.eq)+"</span>":"")+(q.sub?"<small>"+esc(q.sub)+"</small>":""),"think");
  else if(q.pic)h+='<div class="onepic">'+ic(q.pic)+(q.sub?"<small>"+esc(q.sub)+"</small>":"")+"</div>";
  if(q.chips)h+='<div class="chips">'+q.chips.map(chip).join('<i>+</i>')+(q.sub?'<i>+</i><span class="chip">'+esc(q.sub)+"</span>":"")+"</div>";
  return h+'<div class="opts '+(q.look||"list")+(q.opts.length===2?" two":"")+'">'+q.opts.map((o,i)=>'<button type="button" class="opt '+(o.cls||"")+'" data-i="'+i+'">'+(o.pic?ic(o.pic):"")+(o.he?he(o.he):"")+(o.tx?'<span class="tx">'+esc(o.tx)+"</span>":"")+'<kbd>'+(i+1)+"</kbd></button>").join("")+"</div>";},
 new(q){const w=q.w;return '<span class="tag">'+T("אַ ניי וואָרט","New word")+"</span>"+say('<span class="he xxl" dir="rtl">'+esc(w.t)+'</span><strong>'+esc(mean(w))+"</strong>");},
 teach(q){const t=q.t;return say("<h2>"+esc(T(t.yt,t.et))+"</h2><p>"+rich(T(t.y,t.e))+"</p>","cheer")+(t.ex?'<div class="exs">'+t.ex.map(exRow).join("")+"</div>":"");},
 root(q){return '<span class="tag">'+T("אַ נייער שורש","New shoresh")+"</span>"+say('<span class="he xxl let" dir="rtl">'+rtxt(q.r).split(" ").map(c=>"<b>"+c+"</b>").join("")+"</span><strong>"+esc(mean(q.o))+"</strong>")+
   '<div class="exs">'+q.x.map(x=>"<div>"+cutr(x)+"<span>"+esc(x[yi()?1:2])+"</span></div>").join("")+"</div>";},
 aff(q){const o=A(q.a);return '<span class="tag">'+(o.g==="pre"?T("פאָרנט פון וואָרט","In front of the word"):T("אין סוף פון וואָרט","At the end of the word"))+"</span>"+say('<span class="he xxl" dir="rtl"><b>'+esc(o.t)+"</b></span><strong>"+esc(mean(o))+"</strong>")+
   '<div class="exs">'+q.x.map(x=>"<div>"+'<span class="he" dir="rtl">'+x[0].map((p,i)=>i===aLit(q.a,x)?"<b>"+esc(p)+"</b>":esc(p)).join("")+"</span><span>"+esc(aSay(q.a,x))+"</span></div>").join("")+"</div>";},
 cell(q){const w=WHEN[q.t];return '<span class="tag">'+esc(T(w[1],w[2]))+"</span>"+say('<span class="he xl" dir="rtl">'+w[0]+"</span><strong>"+esc(T(q.v.y,q.v.e))+"</strong>")+
   '<div class="exs">'+[0,1,2].map(p=>"<div>"+cutAdd(q.v.f[q.g][q.t][p],q.v.sh,q.t==="asid",WHO[q.g][p][0])+"<span>"+(q.t!=="hove"&&added(q.v.f[q.g][q.t][p],q.v.sh,q.t==="asid").some(Boolean)?'<b class="pf">'+esc(WHO[q.g][p][yi()?1:2])+"</b>":esc(WHO[q.g][p][yi()?1:2]))+"</span></div>").join("")+"</div>";},
 sign(q){const s=SG[q.s];return '<span class="tag">'+T(["","דער שטאַרקסטער סטאָפּ","אַ שטאַרקער סטאָפּ","אַ שוואַכערער סטאָפּ","דער שוואַכסטער סטאָפּ"][s[2]],["","The strongest stop","A strong stop","A weaker stop","The weakest stop"][s[2]])+"</span>"+say('<span class="he xxl" dir="rtl">ב<b>'+s[3]+"</b></span><strong>"+esc(sName(q.s))+"</strong>")+line(q.l,q.s);},
 bin(q){const b=q.b;return '<span class="tag">'+T("אַ נייער בנין","New binyan")+"</span>"+say('<span class="he xl" dir="rtl">'+esc(b.he)+"</span><strong>"+esc(mean(b))+"</strong>")+
   '<div class="three">'+[["avar",b.a],["hove",b.h],["asid",b.f]].map(x=>"<div>"+cutAdd(x[1],"פ-ע-ל",x[0]==="asid")+"<small>"+esc(T(WHEN[x[0]][1],WHEN[x[0]][2]))+"</small></div>").join("")+'</div><div class="exs">'+q.x.map(x=>"<div>"+cutAdd(x[0],x[3])+"<span>"+esc(x[yi()?1:2])+"</span></div>").join("")+"</div>";},
 tap(q){return (q.sub||q.hint?'<p class="sub">'+esc(q.sub||"")+"</p>":"")+'<div class="tiles" dir="rtl">'+q.L.map((l,i)=>'<button type="button" class="til he" data-i="'+i+'">'+esc(l)+"</button>").join("")+"</div>";},
 build(q){return say("<strong>"+esc(q.ask)+"</strong>"+(q.ref?"<small>"+esc(q.ref)+"</small>":""),"think")+'<div class="slot'+(q.glue?" glue":"")+'" id="slot" dir="rtl"></div><div class="bank" id="bank" dir="rtl">'+q.bank.map((b,i)=>'<button type="button" class="word he" data-i="'+i+'">'+esc(b)+"</button>").join("")+"</div>";},
 poss(q){return '<div class="pos" dir="rtl">'+q.p.w.map((w,i)=>{const n=q.need.indexOf(i);return '<div class="pw'+(n<0?" off":"")+'">'+he(w[0])+(n<0?'<span class="gl">'+(esc(pg(w))||"&nbsp;")+"</span>":'<button type="button" class="gap" data-n="'+n+'"></button>')+"</div>";}).join("")+'</div><p class="ref">'+esc(q.p.r)+'</p><div class="bank" id="bank">'+q.bank.map((b,i)=>'<button type="button" class="word" data-i="'+i+'">'+esc(b)+"</button>").join("")+"</div>";},
 match(q){const a=shuffle(q.pairs),b=shuffle(q.pairs);return '<div class="match"><div>'+a.map(p=>'<button type="button" class="opt m" data-s="a" data-id="'+esc(p.id)+'">'+he(p.a)+"</button>").join("")+"</div><div>"+b.map(p=>'<button type="button" class="opt m" data-s="b" data-id="'+esc(p.id)+'"><span class="tx">'+esc(p.b)+"</span></button>").join("")+"</div></div>";},
 ww(q){const g=(a,n)=>a?'<div class="wwg" data-g="'+n+'">'+a.map((o,i)=>'<button type="button" class="opt w" data-g="'+n+'" data-i="'+i+'">'+he(o.b[0])+'<span class="tx">'+esc(o.b[yi()?1:2])+"</span></button>").join("")+"</div>":"";return say(big(q)+"<small>"+esc(q.sub)+"</small>","think")+g(q.who,"who")+g(q.when,"when");},
 bins(q){return '<div class="card1" id="card1"></div><div class="bins n'+q.bins.length+'">'+q.bins.map((b,i)=>'<button type="button" class="bin '+(b.c||"")+'" data-i="'+i+'">'+(b.i?ic(b.i):b.c==="go"?'<svg class="ic" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#35b34a"/><path d="'+(yi()?"M20 9L12 16L20 23":"M12 9L20 16L12 23")+'" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>':"")+"<strong"+(b.h?' class="he" dir="rtl"':"")+">"+esc(b.t)+"</strong>"+(b.s?"<small>"+esc(b.s)+"</small>":"")+"</button>").join("")+"</div>";},
 line(q){return (q.sign&&q.sign!=="et"?'<div class="signc he" dir="rtl">ב<b>'+SG[q.sign][3]+"</b></div>":"")+line(q.l,null,1);}
};
/* teaching examples: {..} is the letter being taught and its meaning, [..] a letter that is gone or was never added */
const hue=(t,c)=>esc(t).replace(/\{(.+?)\}/g,'<b class="'+c+'">$1</b>').replace(/\[(.+?)\]/g,'<b class="np">$1</b>');
const exRow=x=>'<div><span class="he" dir="rtl" lang="he"'+(x[0].length>30?' style="white-space:normal;text-align:start"':' style="flex:none"')+">"+hue(x[0],"on")+"</span><span>"+hue(x[yi()?1:2],"pf")+"</span></div>";
/* the letters of a word that are not its shoresh. first: the letter in front is always added */
const FIN={"ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ"};
function added(t,sh,first){
  const L=letters(t).map(l=>FIN[l[0]]||l[0]),r=sh.split("-").map(x=>FIN[x[0]]||x[0]),same=(l,j)=>l===r[j]||(j===2&&r[2]==="ה"&&l==="י");let best=[],top=-1;
  let end=L.length;if(end>r.length&&L[end-1]==="ו"&&r[2]!=="ו")end--;
  for(let m=7;m>0;m--){const at=[];let p=end,sc=0;for(let j=2;j>=0&&at;j--){if(!(m>>j&1))continue;do p--;while(p>=(first?1:0)&&!same(L[p],j));if(p<(first?1:0)){sc=-9;break;}at.push(p);sc+=L[p]!==r[j]?1:"אהוינ".indexOf(r[j])<0?3:2;}
    if(sc>top){top=sc;best=at;}}
  return L.map((_,i)=>best.indexOf(i)<0);
}
const cutAdd=(t,sh,first,pre)=>{const a=added(t,sh,first);return '<span class="he" dir="rtl" lang="he">'+(pre?esc(pre)+" ":"")+letters(t).map((l,i)=>a[i]?"<b>"+esc(l)+"</b>":esc(l)).join("")+"</span>";};
const cutr=x=>'<span class="he" dir="rtl">'+letters(x[0]).map((l,i)=>x[3][i]==="r"?"<b>"+esc(l)+"</b>":esc(l)).join("")+"</span>";
const rich=s=>esc(s).replace(/[֐-׿׳״ ]*[ְ-ֻׁׂ][֐-׿]*/g,m=>m);
const line=(l,s,b)=>'<div class="lin" dir="rtl">'+l[1].map((w,i)=>'<button type="button" class="lw he'+(s&&w[1].indexOf(s)>=0?" hot":"")+'" data-i="'+i+'"'+(b?"":" disabled")+">"+esc(w[0])+"</button>").join("")+'</div><p class="ref">'+esc(l[0])+"</p>";

const on=(m,sel,f)=>m.querySelectorAll(sel).forEach(b=>b.onclick=()=>{if(!R||R.lock)return;f(b,+b.dataset.i);});
const WIRE={
 mc(q,m){on(m,".opt",(b,i)=>{snd("tap");R.sel=i;m.querySelectorAll(".opt").forEach(x=>x.classList.toggle("sel",x===b));can(true);});},
 tap(q,m){R.sel=[];on(m,".til",(b,i)=>{snd("tap");const a=R.sel.indexOf(i);a<0?R.sel.push(i):R.sel.splice(a,1);b.classList.toggle("sel",a<0);can(R.sel.length>0);});},
 line(q,m){R.sel=[];on(m,".lw",(b,i)=>{snd("tap");const a=R.sel.indexOf(i);if(a>=0)R.sel.splice(a,1);else{if(R.sel.length>=q.want.length)R.sel=q.want.length===1?[]:R.sel.slice(0,-1);R.sel.push(i);}
   m.querySelectorAll(".lw").forEach(x=>{const n=R.sel.indexOf(+x.dataset.i);x.classList.toggle("sel",n>=0);x.dataset.n=q.want.length>1&&n>=0?n+1:"";});can(R.sel.length===q.want.length);});},
 build(q,m){R.sel=[];const draw=()=>{$("#slot").innerHTML=R.sel.map(i=>'<button type="button" class="word he" data-i="'+i+'">'+esc(q.bank[i])+"</button>").join("");m.querySelectorAll("#bank .word").forEach(b=>b.classList.toggle("used",R.sel.indexOf(+b.dataset.i)>=0));on(m,"#slot .word",(b,i)=>{snd("tap");R.sel.splice(R.sel.indexOf(i),1);draw();});can(R.sel.length>=Math.min(2,q.want.length));};
   on(m,"#bank .word",(b,i)=>{if(R.sel.indexOf(i)>=0)return;snd("tap");R.sel.push(i);draw();});draw();},
 poss(q,m){R.sel=q.need.map(()=>-1);const draw=()=>{const at=R.sel.indexOf(-1);m.querySelectorAll(".gap").forEach(g=>{const n=+g.dataset.n,v=R.sel[n];g.textContent=v>=0?q.bank[v]:"";g.classList.toggle("has",v>=0);g.classList.toggle("now",n===(R.at>=0&&R.sel[R.at]<0?R.at:at));});m.querySelectorAll("#bank .word").forEach(b=>b.classList.toggle("used",R.sel.indexOf(+b.dataset.i)>=0));can(at<0);};R.at=-1;
   m.querySelectorAll(".gap").forEach(g=>g.onclick=()=>{if(R.lock)return;const n=+g.dataset.n;snd("tap");R.sel[n]=-1;R.at=n;draw();});
   on(m,"#bank .word",(b,i)=>{if(R.sel.indexOf(i)>=0)return;const at=R.at>=0&&R.sel[R.at]<0?R.at:R.sel.indexOf(-1);if(at<0)return;snd("tap");R.sel[at]=i;R.at=-1;draw();});draw();},
 ww(q,m){R.sel={};m.querySelectorAll(".w").forEach(b=>b.onclick=()=>{if(R.lock)return;snd("tap");R.sel[b.dataset.g]=+b.dataset.i;m.querySelectorAll('.w[data-g="'+b.dataset.g+'"]').forEach(x=>x.classList.toggle("sel",x===b));can((!q.who||R.sel.who>=0)&&R.sel.when>=0);});},
 match(q,m){let a=null,left=q.pairs.length;const miss={};m.querySelectorAll(".m").forEach(b=>b.onclick=()=>{
   if(R.lock||b.classList.contains("gone"))return;snd("tap");
   if(!a||a.dataset.s===b.dataset.s){if(a)a.classList.remove("sel");a=b;b.classList.add("sel");return;}
   const x=a;a=null;x.classList.remove("sel");
   if(x.dataset.id===b.dataset.id){[x,b].forEach(z=>{z.classList.add("right");setTimeout(()=>z.classList.add("gone"),260);});snd("ok");left--;mark([b.dataset.id],!miss[b.dataset.id]);if(!left){R.lock=true;setTimeout(()=>result(Object.keys(miss).length<2,q,1),420);}}
   else{miss[x.dataset.id]=miss[b.dataset.id]=1;snd("no");[x,b].forEach(z=>{z.classList.add("shake");setTimeout(()=>z.classList.remove("shake"),420);});}});},
 bins(q,m){let i=0,miss=0,busy=0;const draw=()=>{const c=$("#card1");c.innerHTML='<div class="pop">'+he(q.cards[i].he)+"</div><small class=\"ltr\">"+(i+1)+" / "+q.cards.length+"</small>";};draw();
   on(m,".bin",(b,n)=>{if(busy)return;const c=q.cards[i],good=c.b===n;b.classList.add(good?"right":"shake");snd(good?"ok":"no");busy=1;
     setTimeout(()=>{busy=0;b.classList.remove("right","shake");if(!good){miss++;c.bad=1;return;}mark([c.id],!c.bad);i++;if(i>=q.cards.length){R.lock=true;result(miss<2,q,1);}else draw();},good?300:420);});}
};

/* ---- is it right? ---- */
function check(){
  const q=R.q[R.i];if(R.lock)return;let good=false;const m=$("#q");
  if(q.k==="mc"){good=!!q.opts[R.sel].ok;m.querySelectorAll(".opt").forEach((b,i)=>{if(q.opts[i].ok&&(good||R.kind!=="boss"))b.classList.add("right");else if(i===R.sel)b.classList.add("wrong");});}
  if(q.k==="tap"){good=R.sel.length===q.want.length&&q.want.every(i=>R.sel.indexOf(i)>=0);m.querySelectorAll(".til").forEach((b,i)=>{if(q.want.indexOf(i)>=0)b.classList.add("right");else if(R.sel.indexOf(i)>=0)b.classList.add("wrong");});}
  if(q.k==="line"){good=q.want.every((w,i)=>R.sel[i]===w);m.querySelectorAll(".lw").forEach((b,i)=>{if(q.want.indexOf(i)>=0)b.classList.add("right");else if(R.sel.indexOf(i)>=0)b.classList.add("wrong");});}
  if(q.k==="build"){good=R.sel.length===q.want.length&&q.want.every((w,i)=>q.bank[R.sel[i]]===w);$("#slot").classList.add(good?"right":"wrong");}
  if(q.k==="poss"){good=true;const bad=[];q.need.forEach((w,n)=>{const g=q.bank[R.sel[n]]===pg(q.p.w[w]),e=m.querySelector('.gap[data-n="'+n+'"]');e.classList.add(g?"right":"wrong");if(!g){good=false;bad.push("w:"+q.p.w[w][3]);}});R.badIds=bad;}
  if(q.k==="ww"){const w=!q.who||q.who[R.sel.who].ok,t=q.when[R.sel.when].ok;good=!!(w&&t);m.querySelectorAll(".w").forEach(b=>{const o=q[b.dataset.g][+b.dataset.i],s=R.sel[b.dataset.g]===+b.dataset.i;if(o.ok)b.classList.add("right");else if(s)b.classList.add("wrong");});}
  R.lock=true;result(good,q);
}
const YES=[["פּונקט אַזוי!","Exactly!"],["זייער גוט!","Very good!"],["ריכטיג!","Right!"],["שיין געמאַכט!","Nicely done!"],["דו האָסט עס!","You've got it!"]];
function result(good,q,marked){
  if(!marked){if(q.k==="poss"&&!good){mark(R.badIds,false);mark(q.ids.filter(i=>R.badIds.indexOf(i)<0),true);}else mark(q.ids,good);}
  if(good){R.right++;R.row++;R.top=Math.max(R.top,R.row);R.hits++;}else{R.wrong++;R.row=0;q.ids.forEach(i=>{if(R.miss.indexOf(i)<0)R.miss.push(i);});}
  /* what he missed comes back at the end, until he gets it */
  if(!good&&R.kind!=="boss"&&R.kind!=="test"){let z=q;if(q.k==="mc"&&q.nw)z=wMc(q.ids[0].slice(2));else if(q.k!=="poss"&&q.k!=="build"&&q.ids.length)z=any(q.ids[0]);R.q.push(Object.assign({},z,{again:1,nw:0}));}
  if(R.kind==="boss"&&good){snd("hit");const r=$("#rock");r.classList.remove("hit");void r.offsetWidth;r.classList.add("hit");}else if(!marked||good)snd(good?"ok":"no");
  bar();const f=$("#foot");
  const hint=R.kind==="boss"||R.kind==="test";
  f.className=good?"good":"bad";
  f.innerHTML='<div class="in"><div class="fb">'+deer({mood:good?"cheer":"oops",grow:grow(),wear:S.wear,cls:"mini"})+"<div><strong>"+(good?T.apply(null,R.row>0&&R.row%5===0?[R.row+" נאָכאַנאַנד!",R.row+" in a row!"]:pick(YES)):T("כמעט! אַזוי איז עס:","Almost! It is:"))+"</strong>"+(q.sol&&(!good||q.k==="poss"||q.k==="line"||q.k==="tap"||q.k==="ww")?"<p>"+q.sol+"</p>":"")+"</div></div>"+btn(T("ווייטער","Continue"),good?"ok":"no","chk")+"</div>";
  if(R.kind==="boss"&&R.hits>=Math.ceil(R.asked*RULE.pass-1e-9)&&!R.won){R.won=1;}
  $("#chk").onclick=()=>{snd("tap");next();};$("#chk").focus({preventScroll:true});
}
/* ---- the end of a lesson ---- */
function finish(){
  const r=R;r.pct=r.right/Math.max(1,r.right+r.wrong);R=null;document.body.className="in-end";r.done(r);
}
function endScreen(o){
  const sec=Math.round((Date.now()-o.r.t0)/1000);
  app().innerHTML='<div class="end">'+(o.art||deer({mood:"cheer",grow:grow(),wear:S.wear,cls:"jump"}))+"<h1>"+esc(o.title)+"</h1>"+(o.text?"<p>"+esc(o.text)+"</p>":"")+
    '<div class="stats">'+(o.xp?'<div class="s1"><small>'+T("פּונקטן","Points")+"</small><b class=\"ltr\">+"+o.xp+"</b></div>":"")+'<div class="s2"><small>'+T("ריכטיג","Right")+"</small><b>"+Math.round(100*o.r.pct)+"%</b></div>"+'<div class="s3"><small>'+T("צייט","Time")+"</small><b>"+(sec/60|0)+":"+String(sec%60).padStart(2,"0")+"</b></div></div>"+
    '<div class="acts">'+btn(o.go,"go","e1")+(o.alt?btn(o.alt,"flat","e2"):"")+"</div></div>";
  window.scrollTo(0,0);$("#e1").onclick=()=>{snd("tap");o.on();};if(o.alt)$("#e2").onclick=()=>{snd("tap");o.onAlt();};
  $("#e1").focus({preventScroll:true});
}
/* the streak, once a day, on the first lesson */
function streakScreen(then){
  const n=S.st,d=new Date(),row=[];for(let i=6;i>=0;i--){const x=new Date(d);x.setDate(d.getDate()-i);const k=dkey(x);row.push('<span class="'+(S.days[k]?"on":restDay(x)?"rest":"")+'"><i>'+(S.days[k]?ic("fire"):restDay(x)?ic("sparkles"):"")+"</i><small>"+(yi()?["א","ב","ג","ד","ה","ו","ש"]:["S","M","T","W","T","F","ש"])[x.getDay()]+"</small></span>");}
  app().innerHTML='<div class="end fire"><div class="flame">'+ic("fire")+"<b>"+n+"</b></div><h1>"+(n===1?T("דער ערשטער טאָג!","Day one!"):T(n+" טעג נאָכאַנאַנד!",n+" days in a row!"))+'</h1><div class="week">'+row.join("")+"</div><p>"+T("שבת און יום טוב מאַכן נישט קאַליע די רייע.","Shabbos and Yom Tov never break your streak.")+'</p><div class="acts">'+btn(T("ווייטער","Continue"),"go","e1")+"</div></div>";
  snd("win");$("#e1").onclick=()=>{snd("tap");then();};$("#e1").focus({preventScroll:true});
}
/* the keyboard: numbers choose, Enter goes on */
document.addEventListener("keydown",e=>{
  if($(".veil")){if(e.key==="Escape")closeSheet();return;}
  if(!R)return;
  if(e.key==="Enter"){const b=$("#chk");if(b&&!b.disabled&&document.activeElement!==b){e.preventDefault();b.click();}return;}
  if(/^[1-9]$/.test(e.key)){const l=document.querySelectorAll("#q .opts .opt,#q #bank .word,#q .tiles .til,#q .bin,#q .lw:not(:disabled)"),b=l[+e.key-1];if(b){e.preventDefault();b.click();}}
});
