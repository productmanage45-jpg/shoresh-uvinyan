"use strict";
/* What the boy has done, and the small helpers everything else uses. */
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const pick=a=>a[Math.random()*a.length|0];
const uniq=a=>a.filter((x,i)=>a.indexOf(x)===i);

/* ---- the rules, all in one place ---- */
const RULE={pass:.8,      /* this much of the Big Boss right opens the next level */
  master:4,               /* right this many times in a row is mastered */
  near:2,miss:4,          /* passed without mastering: how many more times it comes back */
  goal:40,                /* points a day */
  boss:14};               /* questions in a Big Boss, at most */

/* ---- the seven parts of the road ---- */
const UNITS=[
 {from:1, k:"w",y:"די ערשטע ווערטער",e:"First words",c:"#1c8be6",d:"#1268b3"},
 {from:4, k:"r",y:"דער שורש",e:"The shoresh",c:"#2fa84a",d:"#1f7f35"},
 {from:9, k:"a",y:"אותיות פאָרנט און הינטן",e:"Letters in front and behind",c:"#ee7b12",d:"#b95a05"},
 {from:17,k:"c",y:"ווער און ווען",e:"Who and when",c:"#e0427d",d:"#ab2a5a"},
 {from:26,k:"t",y:"וואו מען שטעלט זיך אָפּ",e:"Where to stop",c:"#d93d33",d:"#a3271f"},
 {from:32,k:"b",y:"די בנינים",e:"The binyanim",c:"#7a55e8",d:"#5835bd"},
 {from:43,k:"m",y:"אַלץ צוזאַמען",e:"Everything together",c:"#c98a06",d:"#966600"}];
UNITS.forEach((u,i)=>{u.i=i;u.to=i<6?UNITS[i+1].from-1:50;});
const unitOf=L=>UNITS.filter(u=>u.from<=L+1).pop();
const NLEV=C.levels.length;

/* ---- saving ---- */
const KEY="hershel";
let S=null;
const fresh=()=>({name:"",lang:"yi",snd:true,it:{},lv:0,nd:0,cr:{},xp:0,coins:0,days:{},st:0,last:"",own:[],wear:[],chest:[],best:{},placed:0,seen:{}});
function load(){try{S=JSON.parse(localStorage.getItem(KEY));}catch(e){}S=Object.assign(fresh(),S||{});}
let saveT=0;
function save(){clearTimeout(saveT);saveT=setTimeout(saveNow,150);}
function saveNow(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
load();
const yi=()=>S.lang==="yi";
const T=(y,e)=>yi()?y:e;
const mean=o=>yi()?o.y:o.e;

/* ---- days. A streak is not broken by Shabbos or Yom Tov. ---- */
const dkey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>dkey(new Date());
const dayNo=k=>{const p=k.split("-").map(Number);return Math.round(Date.UTC(p[0],p[1]-1,p[2])/864e5);};
let hebF=null;try{hebF=new Intl.DateTimeFormat("en-u-ca-hebrew",{day:"numeric",month:"long"});}catch(e){}
const YT={Tishri:[1,2,10,15,16,22,23],Nisan:[15,16,21,22],Sivan:[6,7]};
function restDay(d){
  if(d.getDay()===6)return true;if(!hebF)return false;
  let m="",n=0;hebF.formatToParts(d).forEach(p=>{if(p.type==="month")m=p.value;if(p.type==="day")n=+p.value;});
  return !!(YT[m]&&YT[m].indexOf(n)>=0);
}
/* did he miss a day he could have learned, between then and now? */
function missed(last){
  if(!last)return true;const p=last.split("-").map(Number),d=new Date(p[0],p[1]-1,p[2],12),t=today();
  for(let i=0;i<30;i++){d.setDate(d.getDate()+1);if(dkey(d)>=t)return false;if(!restDay(d))return true;}
  return true;
}
const streak=()=>S.last===today()||!missed(S.last)?S.st:0;
function addXp(n){
  const t=today(),first=S.last!==t;
  if(first){S.st=missed(S.last)?1:S.st+1;S.last=t;}
  const was=S.days[t]||0;S.days[t]=was+n;S.xp+=n;save();
  return {first:first,goal:was<RULE.goal&&was+n>=RULE.goal};
}

/* ---- the things to learn. Every one has an id: w:word r:root a:letter
        c:who-and-when t:stop sign b:binyan ---- */
function idsOf(L){
  const v=C.levels[L];
  return [].concat((v.w||[]).map(x=>"w:"+x),(v.r||[]).map(x=>"r:"+x),(v.a||[]).map(x=>"a:"+x),(v.c||[]).map(x=>"c:"+x),(v.t||[]).map(x=>"t:"+x),(v.b||[]).map(x=>"b:"+x));
}
const topicOf=L=>idsOf(L).filter(x=>x[0]!=="w");
const LEVOF={};for(let i=0;i<NLEV;i++)idsOf(i).forEach(id=>LEVOF[id]=i);
const it=id=>S.it[id]||{k:0,n:0};
const known=id=>it(id).k>=RULE.master;
const met=id=>it(id).n>0;
/* one answer on one thing. In a row counts, and what is known comes back
   after 2, 5, 12, then 30 days. */
function mark(ids,ok){
  uniq(ids).forEach(id=>{
    if(LEVOF[id]===undefined)return;
    const o=S.it[id]||(S.it[id]={k:0,n:0});o.n++;
    if(ok){o.k=Math.min(8,o.k+1);if(S.cr[id]){S.cr[id]--;if(S.cr[id]<=0)delete S.cr[id];}}
    else{o.k=0;if(LEVOF[id]<S.lv)S.cr[id]=RULE.miss;}
    const gap=[0,0,1,2,3,6,12,20,30][o.k];o.d=dayNo(today())+gap;
  });save();
}
const ready=L=>{const a=idsOf(L);return a.reduce((s,id)=>s+Math.min(it(id).k,RULE.master),0)/a.length/RULE.master;};
/* what needs another look: missed things first, then what is due */
function weak(){
  const n=dayNo(today()),a=Object.keys(S.it).filter(id=>LEVOF[id]!==undefined&&met(id));
  const c=a.filter(id=>S.cr[id]),z=a.filter(id=>!S.cr[id]&&it(id).k<2),d=a.filter(id=>!S.cr[id]&&it(id).k>=2&&it(id).d<=n&&LEVOF[id]<S.lv);
  return shuffle(c).concat(shuffle(z),shuffle(d));
}
/* the level is passed: what is not mastered goes along */
function passLevel(L){
  if(L!==S.lv)return;
  idsOf(L).forEach(id=>{const k=it(id).k;if(k<RULE.master&&!S.cr[id])S.cr[id]=k>=2?RULE.near:RULE.miss;});
  S.lv=L+1;S.nd=0;save();
}
/* starting further along: everything before counts as known */
function placeAt(L){
  for(let i=0;i<L;i++)idsOf(i).forEach(id=>{if(!known(id)){S.it[id]={k:RULE.master,n:1,d:dayNo(today())+3+(Math.random()*20|0)};}});
  S.lv=L;S.nd=0;save();
}

/* ---- sound, made on the spot ---- */
let AC=null;
function tone(f,at,len,type,vol){
  const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+at;
  o.type=type||"sine";o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.16,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+len);
  o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+len+.03);
}
function snd(n){
  if(!S.snd)return;
  try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();
    if(n==="tap")tone(520,0,.07,"triangle",.07);
    if(n==="ok"){tone(659,0,.14,"triangle");tone(988,.09,.26,"triangle");}
    if(n==="no"){tone(233,0,.18,"triangle",.14);tone(185,.12,.26,"triangle",.14);}
    if(n==="hit"){tone(120,0,.2,"square",.1);tone(70,.03,.3,"sawtooth",.08);}
    if(n==="coin"){tone(1319,0,.09,"square",.05);tone(1760,.07,.22,"square",.05);}
    if(n==="win")[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,i===3?.6:.2,"triangle"));
  }catch(e){}
}
function confetti(n){
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const b=document.createElement("div");b.className="conf";const c=["#1c8be6","#2fa84a","#ffc12e","#e0427d","#7a55e8","#ee7b12"];
  let h="";for(let i=0;i<(n||60);i++)h+='<i style="left:'+(Math.random()*100)+"%;background:"+pick(c)+";animation-delay:"+(Math.random()*.5)+"s;animation-duration:"+(1.6+Math.random()*1.4)+"s;--x:"+((Math.random()*160-80)|0)+"px;--r:"+((Math.random()*900)|0)+'deg"></i>';
  b.innerHTML=h;document.body.appendChild(b);setTimeout(()=>b.remove(),3800);
}
