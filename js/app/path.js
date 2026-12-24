"use strict";
/* ---------- the path ----------
   One road of fifty levels (js/data/path.js). Each level goes the same way:
   learn what is new, practise it, use it in a possuk, then the Big Boss - the
   test of that level. The test can be taken at any time.

   Two things are kept apart on purpose:
   PASSING a level is most of its test right (PATHRULE.pass), and it opens the
   next level. MASTERING one word or letter is four right in a row (mark() in
   core.js), and it is kept for each thing by itself. Whatever was not mastered
   when a level was passed comes along into the next levels, so a boy is never
   sent back to do a whole level again because of one mistake.

   rec.pa, what is saved:
     l    how many levels he has passed (0 at the start, 50 at the end)
     s    the steps done on the level he is on: {l, learn, prac, poss}
     t    the test he is in the middle of passing: {l, n, ok:{}}
     cr   what comes along from earlier levels, and how many more times: {id:n} */
const V_PRAC=10;
const P_CHECK="M9.6 16.2L5.4 12 4 13.4l5.6 5.6 12-12L20.2 5.6z";
const P_PRAC="M12 2a10 10 0 100 20 10 10 0 000-20zm0 3a7 7 0 110 14 7 7 0 010-14zm0 4a3 3 0 100 6 3 3 0 000-6z";
const P_PATHI="M5 3a3 3 0 013 3c0 1.300-.8 2.400-2 2.800V11a2 2 0 002 2h8a4 4 0 014 4v.2a3 3 0 11-2 0V17a2 2 0 00-2-2H8a4 4 0 01-4-4V8.800A3 3 0 015 3z";

/* ---------------- what is on a level ---------------- */
let PTITEMS=null;
/* every level's own new things, by kind. A unit is what one question can
   settle: usually one skill, but הֹוֶה is one form for all three persons. */
function pathItems(i){
  if(!PTITEMS){
    const one=id=>({id:id,ids:[id]});
    PTITEMS=VSETS.map((st,k)=>{
      const n=k+1,o={words:st.words.map(w=>one("w_"+w.k)),roots:[],affix:[],cells:[],trop:[],binyan:[]};
      const at=PATHAT.roots.indexOf(n);if(at>=0)o.roots=SHSETS[at].roots.map(r=>one("r_"+r));
      const aa=PATHAT.affix.indexOf(n);if(aa>=0)o.affix=ASETS[aa].ids.map(one);
      if(n===17)o.affix.push(one("s_vav_hipuch"));
      const c=PATHCELLS[n];
      if(c)c[1].forEach(t=>{const ids=[0,1,2].map(p=>cellKey(c[0],t,p));
        if(t==="hove")o.cells.push({id:ids[0],ids:ids});else ids.forEach(x=>o.cells.push(one(x)));});
      const ta=PATHAT.trop.indexOf(n);if(ta>=0)o.trop=TSETS[ta].ids.map(one);
      const ba=PATHAT.binyan.indexOf(n);if(ba>=0)o.binyan=bIdsOf(BSETS[ba]).map(one);
      return o;});
  }
  return PTITEMS[i];
}
const PTKINDS=["words","roots","affix","cells","trop","binyan"];
function pathUnits(i){const o=pathItems(i);return [].concat.apply([],PTKINDS.map(k=>o[k]));}
function pathIds(i){return [].concat.apply([],pathUnits(i).map(u=>u.ids));}
const skOf=(r,id)=>(r&&r.skills&&r.skills[id])||{a:0,c:0,st:0,m:false};
/* how much of a level he has mastered, 0 to 1 */
function pathKnown(r,i){const ids=pathIds(i);return ids.filter(id=>skOf(r,id).m).length/ids.length;}
/* the same, with credit for the way there: this is what the ring shows */
function pathReady(r,i){const ids=pathIds(i);let s=0;
  ids.forEach(id=>{const d=skOf(r,id);s+=d.m?1:Math.min(d.st||0,3)/4;});return s/ids.length;}

/* ---------------- where he is ---------------- */
/* A boy from before the path, or straight from the "where am I holding" test:
   the first level he does not yet know most of. */
function pathGuess(r){for(let i=0;i<PATHN;i++)if(pathKnown(r,i)<PATHRULE.pass)return i;return PATHN;}
function pathDone(r){return !!(r&&r.pa&&r.pa.l>=PATHN);}
/* the level he is on, counted from 0 */
function pathNow(r){
  if(!r)return 0;
  const l=r.pa&&typeof r.pa.l==="number"?r.pa.l:pathGuess(r);
  return Math.max(0,Math.min(PATHN-1,l));
}
function pathRec(){
  if(!rec.pa||typeof rec.pa!=="object")rec.pa={};
  const p=rec.pa;
  if(typeof p.l!=="number"){p.l=pathGuess(rec);queueSave();}
  if(!p.cr||typeof p.cr!=="object")p.cr={};
  if(!p.s||p.s.l!==p.l)p.s={l:p.l,learn:0,prac:0,poss:0};
  if(!p.t||p.t.l!==p.l)p.t=null;
  pathSel();
  return p;
}
/* the Practice page and the games open on the level he is on */
let pathSelAt="";
function pathSel(){
  const k=rec.id+"|"+rec.pa.l;if(pathSelAt===k)return;pathSelAt=k;
  const set=(sel,v)=>{const s=pracSets(v),n=unlockedUpTo(s[0],s[1]);sel.length=0;sel.push(n);};
  set(vsSel,1);set(shSel,2);set(aLvl,8);set(gLvl,3);set(tpLvl,9);set(bLvl,4);
  syncAfx();syncVg();syncBinPick();fq=mq=dq=null;
}
/* after the "where am I holding" test: up, never down */
function pathPlace(){
  if(!rec)return;
  const p=pathRec(),g=pathGuess(rec);
  if(g>p.l){p.l=g;pathRec();queueSave();}
}
/* has this set joined yet? key: roots, affix, cells, trop, binyan */
function pathAtOf(key,idx){
  if(key==="words")return idx+1;
  if(key==="cells"){const g=GROUPS[idx].id;return Math.min.apply(null,Object.keys(PATHCELLS).filter(n=>PATHCELLS[n][0]===g).map(Number));}
  return (PATHAT[key]||[])[idx]||PATHN+1;
}
function pathHas(r,key,idx){return pathAtOf(key,idx||0)<=pathNow(r)+1;}
/* the highest set open to him in one section, or -1 when it has not joined.
   Work he did in a section before the path existed keeps it open. */
function pathOpen(r,sets,idsOf){
  const key=unlKey(sets);let u=-1;
  for(let i=0;i<sets.length;i++)if(pathHas(r,key,i))u=i;
  if(key!=="words"&&key!=="roots")for(let i=sets.length-1;i>u;i--)
    if(idsOf(sets[i]).some(id=>skOf(r,id).a>0||skOf(r,id).m)){u=i;break;}
  return u;
}
function pathWords(upto){const a=[];for(let i=0;i<=upto;i++)VSETS[i].words.forEach(w=>a.push(w));return a;}
function pathRoots(upto){const a=[];SHSETS.forEach((st,i)=>{if(PATHAT.roots[i]<=upto+1)st.roots.forEach(r=>a.push(r));});return a;}
function pathCells(upto){const a=[];for(let i=0;i<=upto;i++)pathItems(i).cells.forEach(u=>a.push(u.id));return a;}
function pathStage(i){let s=0;PATHSTAGES.forEach((x,k)=>{if(i+1>=x.from)s=k;});return s;}
function stageTo(k){return k+1<PATHSTAGES.length?PATHSTAGES[k+1].from-1:PATHN;}
function stageName(k){const s=PATHSTAGES[k];
  return s.key==="all"?(lang==="yi"?"אַלץ צוזאַמען":"Everything together"):repSecName(s.v);}

/* ---------------- what comes along ---------------- */
function pathCarry(){
  const p=pathRec(),o={};
  for(let i=0;i<Math.min(p.l,PATHN);i++)pathUnits(i).forEach(u=>{
    if(u.ids.some(id=>!skOf(rec,id).m))o[u.id]=carryNeed(u);});
  Object.keys(p.cr).forEach(id=>{if(p.cr[id]>0)o[id]=p.cr[id];});
  return o;
}
function carryNeed(u){const st=Math.min.apply(null,u.ids.map(id=>skOf(rec,id).st||0));
  return st>=2?PATHRULE.near:PATHRULE.miss;}
function carryMark(id,ok){
  const p=pathRec();
  if(!ok){if(pathIds(Math.min(p.l,PATHN-1)).indexOf(id)<0)p.cr[id]=PATHRULE.miss;return;}
  if(p.cr[id]){p.cr[id]--;if(p.cr[id]<=0)delete p.cr[id];}
}

/* ---------------- the next step ---------------- */
/* what the big button does now: learn, prac, fix, poss or boss */
function pathStep(){
  const p=pathRec(),i=p.l;
  if(i>=PATHN)return Object.keys(pathCarry()).length||pathDue().length?"prac":"poss";
  if(p.t)return p.t.fixed?"boss":"fix";
  if(!p.s.learn)return "learn";
  if(pathUnits(i).some(u=>{const d=skOf(rec,u.id);return !d.m&&(d.st||0)<2;}))return "prac";
  if(!p.s.poss)return "poss";
  return "boss";
}
function pathDue(){
  const now=pathNow(rec),out=[];
  for(let i=0;i<=now;i++)pathUnits(i).forEach(u=>{if(u.ids.some(isDue))out.push(u.id);});
  return out;
}
const PTSTEP={learn:["לערנען","Learn"],prac:["חזרן","Practice"],fix:["חזרן","Practice"],poss:["דער פסוק","The possuk"],boss:["ביג באָס","Big Boss"]};
const ptName=k=>PTSTEP[k][lang==="yi"?0:1];

/* ---------------- a run ----------------
   One sitting of one step. RUN is only on this screen; answers are saved as
   they are given, so nothing is lost by leaving. */
let RUN=null,runTimer=null;
function runStart(kind,only){
  if(!rec)return;
  if(G&&typeof gStop==="function"){gStop();gSel=null;}
  clearTimeout(runTimer);
  const p=pathRec(),now=pathNow(rec);
  RUN={kind:kind,i:0,n:0,right:0,total:0,q:[],st:{sel:[]},cur:null,lvl:now,only:only||null,up:[],before:pathReady(rec,now)};
  if(kind==="learn")RUN.pages=learnPages(now);
  else if(kind==="prac"||kind==="fix")RUN.q=pracQueue(kind==="fix"?Object.keys(pathMissed()):only);
  else if(kind==="boss")RUN.q=bossQueue();
  if(now>=PATHAT.trop[0]-1||kind==="poss"){loadChumash();loadTrop();}
  RUN.n=RUN.q.length;
  subView="run";atHome=true;fromHome=false;lessonOn=false;view=V_PRAC;
  render();try{window.scrollTo({top:0});}catch(e){}
}
function runQuit(){clearTimeout(runTimer);RUN=null;goHome();}
function unitOf(id){for(let i=0;i<PATHN;i++){const u=pathUnits(i).filter(x=>x.id===id||x.ids.indexOf(id)>=0)[0];if(u)return u;}return {id:id,ids:[id]};}

/* a practice: mostly this level, lowest first, and a little of what came along */
function pracQueue(only){
  const R=PATHRULE,now=pathNow(rec),need=[];
  const add=(id,n)=>{if(n>0&&!need.some(x=>x.key===id))need.push({key:id,need:n});};
  const cnt=()=>need.reduce((s,x)=>s+x.need,0);
  if(only){only.forEach(id=>add(id,only.length>6?1:2));}
  else{
    const cr=pathCarry();
    const from=Object.keys(cr).sort((a,b)=>cr[b]-cr[a]||Math.random()-.5).slice(0,R.carry);
    const due=shuffle(pathDue().filter(id=>from.indexOf(id)<0)).slice(0,R.due);
    const fresh=pathDone(rec)?[]:shuffle(pathUnits(now).filter(u=>u.ids.some(id=>!skOf(rec,id).m)))
      .sort((a,b)=>(skOf(rec,a.id).st||0)-(skOf(rec,b.id).st||0));
    due.forEach(id=>add(id,1));from.forEach(id=>add(id,1));
    /* one of each first, then second turns while there is room */
    fresh.forEach(u=>{if(cnt()<R.round)add(u.id,1);});
    for(let t=0;t<3;t++)need.forEach(x=>{
      const left=4-(skOf(rec,x.key).st||0);
      if(cnt()<R.round&&fresh.some(u=>u.id===x.key)&&x.need<Math.min(3,left))x.need++;});
    if(!need.length)shuffle(pathUnits(now)).slice(0,8).forEach(u=>add(u.id,1));
  }
  const q=fitRounds(need);
  /* four words he has not settled yet: open with matching them */
  const ws=need.map(x=>x.key).filter(id=>/^w_/.test(id));
  if(ws.length>=4&&!only)q.unshift("match:"+shuffle(ws).slice(0,4).join(","));
  return q;
}
/* the Big Boss: this level's own new things, once each. After a try, only what
   was missed is asked again. What he has mastered already is left out, as long
   as there is still a real test left. */
function bossQueue(){
  const p=pathRec(),us=pathUnits(p.l>=PATHN?PATHN-1:p.l);
  if(!p.t){
    let pick=us.filter(u=>u.ids.some(id=>!skOf(rec,id).m||isDue(id)));
    if(pick.length<6)pick=pick.concat(shuffle(us.filter(u=>pick.indexOf(u)<0)).slice(0,6-pick.length));
    if(pick.length>PATHRULE.test)pick=shuffle(pick).slice(0,PATHRULE.test);
    p.t={l:p.l,n:pick.length,ok:{},miss:{},fixed:1};
    pick.forEach(u=>{p.t.miss[u.id]=1;});
  }
  return shuffle(Object.keys(p.t.miss));
}
function pathMissed(){const p=pathRec();return p.t?p.t.miss:{};}

/* one answer, whatever step it was given in */
function runMark(ids,ok){
  const boss=RUN.kind==="boss",was=FIT;
  /* in practice a slip costs one step; on the test it starts the four again */
  FIT=!boss;
  /* a right answer on the test, with nothing to lean on, counts for two */
  if(boss&&ok)ids.forEach(id=>{const s=rec.skills[id];if(s&&!s.m)s.st=(s.st||0)+1;});
  const had=ids.filter(id=>skOf(rec,id).m);
  mark(ids,ok,false,false);
  ids.forEach(id=>{if(skOf(rec,id).m&&had.indexOf(id)<0)RUN.up.push(id);});
  carryMark(unitOf(ids[0]).id,ok);
  FIT=was;
}
function runAnswer(ok,ids,each){
  const R=RUN,key=R.q[R.i];
  R.total++;if(ok)R.right++;
  if(each)ids.forEach((id,j)=>runMark([id],each[j]));
  else runMark(ids,ok);
  if(R.kind==="boss"){const t=pathRec().t;
    if(ok){t.ok[key]=1;delete t.miss[key];}queueSave();}
  else if(R.kind!=="poss"&&!ok&&!each){
    /* back in, a few questions on */
    if(R.q.filter((x,j)=>j>R.i&&x===key).length<2)fitInsert(R.q,R.i,key,x=>x===key);
    R.n=R.q.length;}
  render();
  if(ok){const r0=R;runTimer=setTimeout(()=>{if(RUN===r0&&R.st.shown)runNext();},each?700:750);}
}
function runNext(){
  clearTimeout(runTimer);
  RUN.i++;RUN.cur=null;RUN.st={sel:[]};
  render();try{window.scrollTo({top:0});}catch(e){}
}
function runQ(){
  const R=RUN;
  while(!R.cur&&R.i<R.q.length){
    const key=R.q[R.i];
    if(typeof key==="object")R.cur=key;
    else if(/^match:/.test(key))R.cur=pqMatch(key.slice(6).split(","));
    else{
      const d=skOf(rec,key);
      /* the test always asks him to find it himself, never the easiest way */
      const step=R.kind==="boss"?1+((Math.random()*3)|0):d.m?1+((Math.random()*3)|0):(d.st||0);
      if(/^t_/.test(key)&&!pqTropReady()&&!CHfail&&!TROPfail)return null;   /* still loading */
      R.cur=pqMake(key,step)||pqMake(key,0);
      /* nothing fair to ask: it does not count against him */
      if(!R.cur&&R.kind==="boss"){const t=pathRec().t;delete t.miss[key];t.n=Math.max(1,t.n-1);}
    }
    if(!R.cur){R.q.splice(R.i,1);R.n=R.q.length;}
  }
  return R.cur;
}
function runBar(){
  const b=el("div","pr-bar");
  const x=el("button","pr-x");x.type="button";x.setAttribute("aria-label",lang==="yi"?"צוריק אַהיים":"Back to my path");
  x.appendChild(svg("M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"));
  x.onclick=runQuit;b.appendChild(x);
  const n=RUN.kind==="learn"?RUN.pages.length:RUN.q.length;
  const pr=el("div","pr-prog");const f=el("i");f.style.width=(n?Math.round(100*Math.min(RUN.i,n)/n):0)+"%";pr.appendChild(f);b.appendChild(pr);
  b.appendChild(el("span","pr-n",ptName(RUN.kind)));
  return b;
}
function viewRun(){
  if(!RUN||!rec){subView=null;atHome=true;viewHome();return;}
  document.body.classList.add("running");
  host.appendChild(runBar());
  const R=RUN;
  if(R.kind==="learn"){runLearn();return;}
  if(R.kind==="poss"&&!R.ps){
    if(CHfail){const c=el("div","card pq");failNote(c);
      const g=el("button","btn",tr().next);g.type="button";g.onclick=()=>{pathRec().s.poss=1;runStart(pathStep());};c.appendChild(g);host.appendChild(c);return;}
    if(!CH||!TG||(!TROPD&&!TROPfail)||(lang!=="yi"&&!TGEN&&!TGENfail)){host.appendChild(loadCard());return;}
    R.ps=possPick(R.lvl);R.q=R.ps?R.ps.qs:[];R.n=R.q.length;
    if(!R.ps){pathRec().s.poss=1;queueSave();runStart(pathStep()==="poss"?"prac":pathStep());return;}
  }
  if(R.kind==="poss"&&R.i>=R.q.length){possEnd();return;}
  const q=runQ();
  if(!q){
    if(R.i<R.q.length){host.appendChild(loadCard());return;}
    if(R.kind==="boss")bossEnd();else pracEnd();
    return;}
  if(R.kind==="poss")host.appendChild(possLine(R.ps,q.at));
  const c=pqCard(q,R.st,runAnswer);
  if(R.st.shown&&!R.st.ok){const nx=el("button","btn",tr().next);nx.type="button";nx.onclick=runNext;c.appendChild(nx);}
  host.appendChild(c);
}
function loadCard(){const c=el("div","card pq");c.appendChild(el("div","note",tr().loading));return c;}

/* ---------------- step 1: learn ---------------- */
function learnPages(i){
  const o=pathItems(i),n=i+1,pages=[];
  if(PATHTEACH[n])pages.push({k:"teach",t:PATHTEACH[n]});
  if(o.binyan.length)o.binyan.forEach(u=>pages.push({k:"bin",id:u.id.slice(2)}));
  if(o.roots.length)pages.push({k:"roots",list:o.roots.map(u=>u.id.slice(2))});
  if(o.affix.length)pages.push({k:"affix",list:o.affix.map(u=>pqAfxOf(u.id)).filter(Boolean)});
  if(o.cells.length)pages.push({k:"cells",c:PATHCELLS[n]});
  if(o.trop.length&&TSETS[PATHAT.trop.indexOf(n)].sg.length)pages.push({k:"trop",list:TSETS[PATHAT.trop.indexOf(n)].sg});
  pages.push({k:"words",list:VSETS[i].words});
  return pages;
}
function runLearn(){
  const R=RUN,pg=R.pages[R.i];
  const c=el("div","card pq pl"),yi=lang==="yi";
  const head=t=>c.appendChild(el("h2","pl-h",t));
  const grid=cls=>{const g=el("div","pl-g "+(cls||""));c.appendChild(g);return g;};
  const cell=(g,top,sub,known)=>{const d=el("div","pl-i"+(known?" known":""));
    const t=el("div","pl-t");if(typeof top==="string")t.textContent=top;else t.appendChild(top);d.appendChild(t);
    if(sub)d.appendChild(el("div","pl-s "+lang,sub));g.appendChild(d);return d;};
  if(pg.k==="teach"){
    head(yi?pg.t.yt:pg.t.et);
    c.appendChild(el("p","pl-p "+lang,yi?pg.t.y:pg.t.e));
    if(pg.t.ex){const g=grid("one");pg.t.ex.forEach(x=>cell(g,x[0],yi?x[1]:x[2]));}
  }else if(pg.k==="words"){
    head(yi?"זעקס נייע ווערטער":"Six new words");
    const g=grid();pg.list.forEach(w=>cell(g,w.t,teitch(w),skOf(rec,"w_"+w.k).m));
  }else if(pg.k==="roots"){
    head(yi?"פינף שרשים":"Five shoroshim");
    const g=grid("one");
    pg.list.forEach(r=>{const d=cell(g,shTxt(r),rootMean(r),skOf(rec,"r_"+r).m);d.classList.add("root");
      const fam=(famWords()[r]||[]).slice(0,3).map(w=>w.t);
      if(fam.length)d.appendChild(el("div","pl-f",fam.join("  ·  ")));});
  }else if(pg.k==="affix"){
    head(yi?"די אותיות פון דעם לעוועל":"The letters of this level");
    const g=grid("one");
    pg.list.forEach(a=>{const s=el("span",a.c||"",a.t),d=cell(g,s,pqAfxSay(a),skOf(rec,a.id).m);
      const f=el("div","pl-f");(a.cx||a.ex).slice(0,3).forEach((x,k)=>{if(k)f.appendChild(document.createTextNode("  ·  "));f.appendChild(affixSpans(x,a));});
      d.appendChild(f);});
  }else if(pg.k==="cells"){
    const v=VERBS[0],g0=pg.c[0],gr=GROUPS.filter(x=>x.id===g0)[0];
    head(gr.he);
    c.appendChild(el("p","pl-p "+lang,(yi?"די געפאַרבטע אותיות זיינען צוגעלייגט צום שורש ":"The colored letters are added to the shoresh ")+shTxt(v.sh)+"."));
    pg.c[1].forEach(t=>{const T0=TENSES.filter(x=>x.id===t)[0],f=v.f[g0][t];
      c.appendChild(el("div","pl-k",T0.he+" · "+tWhen(T0)));
      const g=grid("three");
      f.forEach((form,p)=>{const d=cell(g,formSpans(form,v.sh,true),PQ_WHO[g0][p]);d.querySelector(".pl-s").className="pl-s he";});});
  }else if(pg.k==="trop"){
    const L=TCLASS[TSBY[pg.list[0]].lv];head(yi?L.he+" · "+L.yi:L.en);
    const g=grid();
    if(!pqTropReady()&&!CHfail&&!TROPfail)c.appendChild(el("div","note",tr().loading));
    pg.list.forEach(s=>{const x=pqTropReady()?trSignWords(s)[0]:null;
      const d=cell(g,x?trShow(trToks(x.p)[x.wi][0],x.p.pi,x.p.vi,x.wi,false):TSBY[s].he,x||s!=="sl"?trName(s):yi?"דער סוף פון פסוק":"the end of the possuk");d.classList.add("trop");});
  }else if(pg.k==="bin"){
    const b=BINYANIM.filter(x=>x.id===pg.id)[0];
    head(b.he);
    c.appendChild(el("p","pl-p big "+lang,yi?b.fyi:b.efyi));
    c.appendChild(el("p","pl-p "+lang,yi?b.yi:b.en));
    const g=grid();pqBinWords(b.id).slice(0,3).forEach(w=>cell(g,w.t,yi?w.yi:w.en));
    c.appendChild(el("p","pl-p "+lang,String(yi?b.signy:b.signe).split(/\.\s/)[0]+"."));
  }
  const last=R.i>=R.pages.length-1;
  const nx=el("button","btn pr-go",last?(yi?"לאָמיר חזרן":"Let's practice"):tr().next);nx.type="button";
  nx.onclick=()=>{if(!last){RUN.i++;render();try{window.scrollTo({top:0});}catch(e){}return;}
    pathRec().s.learn=1;queueSave();runStart("prac");};
  c.appendChild(nx);
  if(R.i>0){const bk=el("button","btn ghost",tr().repBack);bk.type="button";bk.onclick=()=>{RUN.i--;render();};c.appendChild(bk);}
  host.appendChild(c);
}

/* ---------------- step 2: practise ---------------- */
function endCard(title,sub){
  const c=el("div","card pq pr-end");
  c.appendChild(el("h2","pl-h",title));if(sub)c.appendChild(el("p","pl-p "+lang,sub));
  return c;
}
function goBtn(c,label,fn,ghost){const b=el("button","btn"+(ghost?" ghost":" pr-go"),label);b.type="button";b.onclick=fn;c.appendChild(b);return b;}
/* the thing itself, in its own letters, for a list of what comes along */
function itemName(id){
  if(/^w_/.test(id)){const w=pqWordOf(id);return w?w.t:"";}
  if(/^r_/.test(id))return shTxt(id.slice(2));
  if(/^c_/.test(id)){const x=pqCell(id);return pqCellSay(x);}
  if(/^b_/.test(id))return binName(id.slice(2));
  const a=pqAfxOf(id);if(a)return a.t;
  const s=SKMAP[id]||SKILLS.filter(x=>x.id===id)[0];return s?(lang==="yi"||/^t_/.test(id)?s.he:s.en).split(" — ")[0]:"";
}
function chipsOf(ids){const d=el("div","pr-chips");ids.forEach(id=>d.appendChild(el("span",null,itemName(id))));return d;}
function pracEnd(){
  const yi=lang==="yi",R=RUN,p=pathRec();
  if(!R.saved){R.saved=1;
    if(R.kind==="fix"&&p.t)p.t.fixed=1;
    else if(!R.only&&p.s.prac!==undefined)p.s.prac++;
    queueSave();sWin();}
  const c=endCard(yi?"שיין געאַרבעט!":"Nicely done!");
  if(!pathDone(rec)&&!R.only){
    const w=el("div","pr-ring");w.appendChild(pathRing(pathReady(rec,R.lvl),104));c.appendChild(w);
    c.appendChild(el("p","pl-p "+lang,readyLine(R.lvl)));}
  const up=R.up.filter((x,i,a)=>a.indexOf(x)===i);
  if(up.length){c.appendChild(el("div","pl-k",yi?"יעצט קענסטו גוט:":"Now you really know:"));c.appendChild(chipsOf(up));}
  const nx=R.only?null:pathStep();
  goBtn(c,R.only?(yi?"צוריק צו מיין וועג":"Back to my path"):stepLabel(nx),()=>{R.only?runQuit():runStart(nx);});
  if(!R.only&&nx!=="boss"&&!pathDone(rec))goBtn(c,skipLabel(),()=>runStart("boss"),true);
  host.appendChild(c);
}
const skipLabel=()=>lang==="yi"?"גלייך צום ביג באָס":"Skip to the Big Boss";
function readyLine(i){
  const ids=pathIds(i),k=ids.filter(id=>skOf(rec,id).m).length;
  return lang==="yi"?"דו קענסט שוין גוט "+k+" פון "+ids.length:"You know "+k+" of "+ids.length+" well";
}
function stepLabel(k){const yi=lang==="yi";
  return {learn:yi?"לערן דאָס נייע":"Learn what is new",prac:yi?"חזר ווייטער":"Keep practicing",fix:yi?"חזר נאָר וואָס פעלט":"Practice only what is missing",
    poss:yi?"צום פסוק":"On to the possuk",boss:yi?"צום ביג באָס":"On to the Big Boss"}[k];}

/* ---------------- step 4: the Big Boss ---------------- */
function bossEnd(){
  const yi=lang==="yi",R=RUN,p=pathRec();
  if(!R.end){
    const t=p.t,okN=Object.keys(t.ok).length,miss=Object.keys(t.miss);
    const from=p.l,pass=okN/Math.max(1,t.n)>=PATHRULE.pass-1e-9;
    R.end={pass:pass,ok:okN,n:t.n,miss:miss,from:from,skipped:0};
    if(pass&&from<PATHN){
      /* what he does not have yet comes along */
      pathUnits(from).forEach(u=>{if(u.ids.some(id=>!skOf(rec,id).m))p.cr[u.id]=carryNeed(u);});
      R.end.carry=pathUnits(from).filter(u=>p.cr[u.id]).map(u=>u.id);
      p.l=from+1;
      /* a level he already knows is not learned again */
      while(p.l<PATHN&&pathKnown(rec,p.l)>=PATHRULE.pass){p.l++;R.end.skipped++;}
      p.t=null;pathRec();
      sWin();confetti(110);
      medSweep().forEach(m=>medQ.push(m));
    }else{t.fixed=0;}
    queueSave();
  }
  const E=R.end;
  if(E.pass){
    const c=endCard(yi?"לעוועל "+(E.from+1)+" איז דיינער!":"Level "+(E.from+1)+" is yours!",
      E.ok+" "+(yi?"פון":"of")+" "+E.n+(yi?" ריכטיג":" right"));
    if(E.carry&&E.carry.length){
      c.appendChild(el("div","pl-k",yi?"דאָס קומט מיט צום ווייטערדיקן לעוועל:":"These come along to the next level:"));
      c.appendChild(chipsOf(E.carry.slice(0,12)));}
    if(E.skipped)c.appendChild(el("p","pl-p "+lang,yi?(E.skipped===1?"דעם לעוועל נאָכדעם קענסטו שוין, גייען מיר ווייטער.":"די "+E.skipped+" לעוועלס נאָכדעם קענסטו שוין, גייען מיר ווייטער.")
      :(E.skipped===1?"You already know the level after it, so we move on.":"You already know the "+E.skipped+" levels after it, so we move on.")));
    const now=pathNow(rec),st=PATHSTAGES[pathStage(now)];
    if(pathStage(now)!==pathStage(E.from)){const j=el("div","pr-join");
      j.appendChild(el("b",null,(yi?"יעצט קומט צו: ":"Now joining: ")+stageName(pathStage(now))));c.appendChild(j);}
    if(pathDone(rec))goBtn(c,yi?"ווייטער":"Carry on",runQuit);
    else goBtn(c,(yi?"צו לעוועל ":"On to level ")+(now+1),()=>runStart(pathStep()));
    goBtn(c,yi?"צוריק צו מיין וועג":"Back to my path",runQuit,true);
    host.appendChild(c);return;
  }
  const c=endCard(yi?"כמעט דאָרט!":"Almost there!",
    yi?E.ok+" פון "+E.n+" האָסטו שוין. בלייבן נאָר די "+E.miss.length+", און נאָר זיי וועט מען פרעגן.":
       "You have "+E.ok+" of "+E.n+". Only these "+E.miss.length+" are left, and only they will be asked again.");
  c.appendChild(chipsOf(E.miss));
  goBtn(c,stepLabel("fix"),()=>runStart("fix"));
  goBtn(c,yi?"פּרוּוו גלייך נאָכאַמאָל":"Try them again right away",()=>{pathRec().t.fixed=1;runStart("boss");},true);
  host.appendChild(c);
}

/* ---------------- step 3: the possuk ----------------
   A piece of a real possuk that fits what he knows. It starts at two words on
   the first levels and grows to a whole possuk. A word he has not learned is
   grey and has its teitch under it; he is only asked about what he knows. */
let PSTOK=null;
function possTokens(){
  if(PSTOK)return PSTOK;
  const memo={};PSTOK=[];
  CH.forEach((pk,pi)=>(pk.v||[]).forEach((vv,vi)=>{
    const toks=vv[1]||[];
    PSTOK.push({pi:pi,vi:vi,w:toks.map(tok=>{
      const key=tok[0]+"|"+tok[2]+"|"+tok[3];
      if(!(key in memo)){
        const h=vFind({t:String(tok[0]),r:String(tok[2]||"").replace(/\./g,"x")});
        const pre=h&&h.base?splitLetters(String(tok[0])).filter((c,i)=>String(tok[2]||"")[i]==="s").map(c=>baseLetter(c)):[];
        memo[key]=h?{k:h.w.k,l:SETOF[h.w.k],pre:pre}:0;}
      return memo[key];})});}));
  return PSTOK;
}
function possSize(n){return n<=3?2:n<=8?3:n<=12?4:n<=16?5:n<=22?6:n<=25?8:0;}   /* 0: the whole possuk */
/* the teitch of one word of the piece. null: there is no good one to show */
function possSay(pk,tk,x,txt,said){
  const roles=String(tk.roles||tk.r||""),L=splitLetters(txt);
  const lead=x?x.pre:(roles[0]==="s"?[baseLetter(L[0])]:[]);
  if(txt==="אַל")return null;   /* "do not", which the dictionary reads as אֶל */
  const pre=lead.filter(c=>c!=="ו"),yi=lang==="yi",and=lead[0]==="ו"?(yi?"און ":"and "):"";
  /* an ending (his, them) that the dictionary did not say */
  if(!x&&!tk.key&&(roles[roles.length-1]==="k"||/^(\u05D0\u05DC|\u05D0\u05EA).*[\u05DB\u05D4][\u05DD\u05DF]$/.test(L.map(c=>c[0]).join(""))))return null;
  if(!x&&!yi&&/^(and )?the (he|she|they|it|I) /.test(said))return null;
  if(!x)return yi&&/^(און )?די /.test(said)&&(pre[0]==="ה"||and)?null:said;   /* its article is only a guess */
  if(pre.length!==1)return said;
  const own=PATHSAY[pre[0]+"|"+x.k];if(own)return and+own[yi?0:1];
  if(!yi)return said;
  const a=PATHART[x.k],w=pqWordOf("w_"+x.k);
  if(pre[0]==="ה")return a&&w?and+({r:"דער ",i:"די ",s:"דאָס ",p:"די "})[a[0]]+(a[1]||w.yi):null;
  /* בַּ and לַ say "in the", "to the"; בְּ and לְ do not */
  if((pre[0]==="ב"||pre[0]==="ל")&&a&&!a[1]&&w&&/[\u05B7\u05B8]/.test(L[lead.length-1]))
    return and+(pre[0]==="ב"?"אין ":"צו ")+({r:"דעם ",i:"דער ",s:"דעם ",p:"די "})[a[0]]+w.yi;
  return said;
}
function possKnows(x,now,letters){return !!x&&x.l<=now&&x.pre.every(c=>letters.indexOf(c)>=0);}
/* the ones he had lately, so the same possuk does not keep coming back */
let possSeen=lsGet("pseen")||[];
/* does the possuk stop after this word? A piece that begins and ends at a stop
   reads as a phrase and not as words cut out of the middle. */
function possStop(p,i){
  if(i<0||i===p.w.length-1)return true;
  const w=TROPD?trWord(p.pi,p.vi,i):null;return !!w&&w.ids.length>0;
}
function possPick(now){
  const letters=[];
  AFFIX.forEach(a=>{if(a.g!=="pre"||a.k==="e_asid")return;
    const at=AGROUPS.findIndex(g=>g.ks.indexOf(a.k)>=0);
    if(PATHAT.affix[at]<=now+1)letters.push(baseLetter(a.t.charAt(0)));});
  const size=possSize(now+1),best=[];
  const push=(p,a,n,s)=>{if(best.length<60||s>best[best.length-1].s){best.push({p:p,a:a,n:n,s:s});best.sort((x,y)=>y.s-x.s);if(best.length>60)best.pop();}};
  possTokens().forEach(p=>{
    const T=p.w.length,n=size||T;
    if(!size&&(T<5||T>13))return;
    if(size&&T<n)return;
    for(let a=0;a+n<=T;a++){
      let kn=0,cur=0;const ks={};
      for(let i=a;i<a+n;i++){const x=p.w[i];if(possKnows(x,now,letters)){kn++;if(!ks[x.k]&&now-x.l<=1)cur++;ks[x.k]=1;}}
      if(kn<(n<=3?2:Math.ceil(n*.4))||Object.keys(ks).length<2)continue;
      if(n===2&&kn<2)continue;
      push(p,a,n,4*Math.min(cur,3)+6*kn/n+(size?(possStop(p,a-1)?3:0)+(possStop(p,a+n-1)?4:0):0)+Math.random()*5);
      if(!size)break;}
  });
  for(const b of best){
    const pk=CH[b.p.pi],vv=pk.v[b.p.vi],ws=[];
    /* by its words: some pesukim stand in the Torah many times over */
    const id=vv[1].slice(b.a,b.a+Math.min(b.n,4)).map(t=>canonHe(t[0])).join(" ");if(possSeen.indexOf(id)>=0)continue;
    let ok=true;
    for(let i=b.a;i<b.a+b.n;i++){
      const tk=chTok(vv[1][i]);let t=tokTeitch(pk,tk)||"";
      const x=b.p.w[i],kn=possKnows(x,now,letters);
      if(!t){const g=fpTeitchFor({pi:b.p.pi,vi:b.p.vi},i);if(g&&g.n===1)t=g.t||"";}
      t=t&&possSay(pk,tk,x,String(vv[1][i][0]),t);
      if(t===null){ok=false;break;}
      if(!t&&!fpIsJoinEs(vv[1][i])){ok=false;break;}
      ws.push({i:i,t:String(vv[1][i][0]),te:t,known:kn&&!!t,k:kn?x.k:null,pre:kn?x.pre:[]});}
    if(!ok||ws.filter(w=>w.known).length<2)continue;
    possSeen.push(id);if(possSeen.length>40)possSeen.shift();lsSet("pseen",possSeen);
    const P={p:{pi:b.p.pi,vi:b.p.vi},ws:ws,whole:b.n===vv[1].length,told:{}};
    P.qs=possQs(P,now);
    if(P.qs.length>=2)return P;
  }
  return null;
}
function possQs(P,now){
  const qs=[],kn=P.ws.filter(w=>w.known),opened=pathWords(now);
  /* the meaning of up to three words, the newest first */
  const ask=kn.slice().sort((a,b)=>SETOF[b.k]-SETOF[a.k]).filter((w,i,a)=>a.findIndex(x=>x.t===w.t)===i).slice(0,3).sort((a,b)=>a.i-b.i);
  ask.forEach(w=>{
    const f=pqFoils(w.te,shuffle(kn.concat(P.ws).filter(x=>x!==w).map(x=>({te:x.te}))).concat(shuffle(opened.slice()).map(x=>({te:teitch(x)}))).filter(x=>x.te),x=>x.te,3).map(x=>x.te);
    const ids=["w_"+w.k];
    const q=pqMc(ids,lang==="yi"?"וואָס מיינט דאָ דאָס וואָרט?":"What does this word mean here?",null,w.te,f);
    if(q){q.at=w.i;qs.push(q);}});
  /* then what he knows about the insides of a word */
  const open=pathRoots(now),more=[];
  P.ws.forEach(w=>{
    const wk=WBYTEXT[canonHe(w.t)],W0=wk&&W[wk];
    if(W0&&W0.sh&&open.indexOf(W0.sh)>=0&&!rootIsPlain(W0)){
      const right=shTxt(W0.sh),q=pqMc(["r_"+W0.sh],tr().qShoresh,null,right,optionsFor(W0.sh,W0).map(shTxt).filter(x=>x!==right).slice(0,3),true);
      if(q){q.at=w.i;q.kind="r";more.push(q);}}
    AFFIX.forEach(a=>{if(a.nd||a.k==="e_asid")return;const gi=AGROUPS.findIndex(g=>g.ks.indexOf(a.k)>=0);
      if(PATHAT.affix[gi]>now+1)return;
      if(!afxWords(a).some(t=>canonHe(t)===canonHe(w.t)))return;
      const at=affixAt(w.t,a);if(at.at<0)return;
      const want=[];for(let i=0;i<at.n;i++)want.push(at.at+i);
      if(splitLetters(w.t).length<3)return;
      more.push({k:"tap",ids:[a.id],say:tr().qTapAfx.replace("{m}",pqAfxSay(a)),L:at.L,want:want,cls:"on",at:w.i,kind:"a",why:a.t+" · "+pqAfxSay(a)});});});
  const r=shuffle(more.filter(q=>q.kind==="r"))[0],a=shuffle(more.filter(q=>q.kind==="a"))[0];
  if(r)qs.push(r);if(a)qs.push(a);
  /* and where it stops, once the stop signs have joined */
  if(P.whole&&now+1>=PATHAT.trop[0]&&TROPD&&trPool().length){
    const at=P.ws.map(w=>trWord(P.p.pi,P.p.vi,w.i)).map((w,i)=>w&&w.ids.indexOf("et")>=0?i:-1).filter(i=>i>=0);
    if(at.length===1)qs.push({k:"line",ids:["t_et"],say:lang==="yi"?"וואו שטעלט זיך דער פסוק אָפּ אין מיטן?":"Where does the possuk stop in the middle?",p:P.p,want:[at[0]],at:-1});}
  return qs;
}
function possLine(P,at,all){
  const c=el("div","card ps");
  const l=el("div","ps-l");
  const asked=RUN?RUN.q.slice(0,RUN.i+(RUN.st.shown?1:0)).map(q=>q.at):[];
  P.ws.forEach(w=>{
    const d=el("div","ps-w"+(w.known?"":" off")+(w.i===at?" lit":""));
    d.appendChild(el("div","ps-h",w.t));
    const show=all||!w.known||asked.indexOf(w.i)>=0;
    /* the word he is being asked keeps its teitch to itself */
    d.appendChild(el("div","ps-t "+lang,show&&(all||w.i!==at||RUN.st.shown)?w.te:"\u00a0"));
    l.appendChild(d);});
  c.appendChild(l);
  c.appendChild(el("div","ps-ref",trRef(P.p)));
  return c;
}
function possEnd(){
  const yi=lang==="yi",R=RUN,p=pathRec();
  if(!R.saved){R.saved=1;p.s.poss=1;
    /* a whole possuk with nothing wrong counts toward the possuk medals */
    const F=fpRec();if(F){if(!F.done)F.done={};
      const n=CH[R.ps.p.pi].v[R.ps.p.vi][1].length,key=fpKeyOf(R.ps.p),was=F.done[key];
      const r=R.ps.whole&&R.right===R.total?n:Math.min(n,R.right);
      if(!was||!(was.r>=r))F.done[key]={r:r,n:n};}
    queueSave();sWin();if(R.ps.whole)confetti(60);}
  host.appendChild(possLine(R.ps,-1,true));
  const kn=R.ps.ws.filter(w=>w.known).length;
  const c=endCard(R.ps.whole?(yi?"אַ גאַנצער פסוק!":"A whole possuk!"):(yi?"דאָס האָסטו אַליין געטייטשט!":"You translated that yourself!"),
    yi?kn+" פון "+R.ps.ws.length+" ווערטער קענסטו שוין. מיט יעדן לעוועל ווערט עס מער.":"You already know "+kn+" of its "+R.ps.ws.length+" words. With every level it grows.");
  const nx=pathStep();
  goBtn(c,stepLabel(nx),()=>runStart(nx));
  goBtn(c,yi?"נאָך אַ פסוק":"Another possuk",()=>runStart("poss"),true);
  host.appendChild(c);
}

/* ---------------- the home screen ---------------- */
/* a pie that fills as he gets ready, with the level number in it */
function pathRing(f,size,txt){
  const w=el("div","pring");w.style.width=w.style.height=size+"px";
  const p=Math.max(0,Math.min(1,f)),r=44,c=2*Math.PI*r;
  const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 100 100");s.setAttribute("aria-hidden","true");
  s.innerHTML='<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="var(--line)" stroke-width="9"/>'+
    (p>0?'<circle cx="50" cy="50" r="'+r+'" fill="none" stroke="'+(p>=1?"var(--ptgold)":"var(--accent)")+'" stroke-width="9" stroke-linecap="round" transform="rotate(-90 50 50)" stroke-dasharray="'+(c*p)+" "+c+'"/>':"");
  w.appendChild(s);w.appendChild(el("b",null,txt||Math.round(100*p)+"%"));
  return w;
}
function levelNew(i){
  const yi=lang==="yi",o=pathItems(i),out=[];
  out.push(yi?"6 ווערטער":"6 words");
  if(o.roots.length)out.push(yi?o.roots.length+" שרשים":o.roots.length+" shoroshim");
  if(o.affix.length)out.push(yi?(o.affix.length===1?"איין אות":o.affix.length+" אותיות"):(o.affix.length===1?"1 letter":o.affix.length+" letters")+" to add");
  if(o.cells.length)out.push(repSecName(3));
  if(o.trop.length)out.push(repSecName(9));
  if(o.binyan.length)out.push(yi?"אַ נייער בנין":"a new binyan");
  return out.join(" · ");
}
function viewHome(){
  const yi=lang==="yi",p=pathRec(),now=pathNow(rec),done=pathDone(rec),step=pathStep();
  const top=el("div","ph-top");
  const lsel=learnerSelect();lsel.style.cssText="";lsel.className="ph-name";lsel.setAttribute("aria-label",yi?"תלמיד":"Student");
  top.appendChild(lsel);
  if(!rec.guest){const m=medChip();if(m){const b=el("button","ph-med");b.type="button";b.appendChild(m);
    b.onclick=()=>{atHome=false;fromHome=true;subView="badges";render();try{window.scrollTo({top:0});}catch(e){}};top.appendChild(b);}}
  host.appendChild(top);
  if((renAsk||delAsk)&&!rec.guest)host.appendChild(learnerBar());

  /* the test that finds his level, until he has started */
  if(!rec.guest&&!hasStarted()&&!rec.placed&&!(FX.teacher&&!melamed)){
    const b=el("button","door dpl ph-place");b.type="button";
    b.appendChild(el("b",null,tr().place));
    b.appendChild(el("span",null,yi?"אַ קורצע אַרבעט, און דו הויבסט אָן פון דעם ריכטיגן לעוועל":"A short test, and you start from the right level"));
    b.onclick=()=>{atHome=false;fromHome=true;plQ=null;subView="place";render();};
    host.appendChild(b);}

  const c=el("div","card ph-now");
  const h=el("div","ph-h");
  h.appendChild(pathRing(done?1:pathReady(rec,now),104,done?"50":String(now+1)));
  const tx=el("div","ph-tx");
  tx.appendChild(el("div","ph-lv",done?(yi?"דער גאַנצער וועג איז דיינער":"The whole path is yours"):(yi?"לעוועל "+(now+1)+" פון "+PATHN:"Level "+(now+1)+" of "+PATHN)));
  tx.appendChild(el("h2",null,done?(yi?"חזרה און פסוקים":"Review and pesukim"):stageName(pathStage(now))));
  tx.appendChild(el("div","ph-new",done?"":levelNew(now)));
  if(!done)tx.appendChild(el("div","ph-ready",readyLine(now)));
  h.appendChild(tx);c.appendChild(h);
  if(!done){
    const ol=el("div","ph-steps");
    const has={learn:!!p.s.learn,prac:["poss","boss"].indexOf(step)>=0,poss:!!p.s.poss,boss:false};
    ["learn","prac","poss","boss"].forEach(k=>{
      const b=el("button","ph-step"+(has[k]?" ok":"")+((step===k||(step==="fix"&&k==="prac"))?" on":""));b.type="button";
      const d=el("i");if(has[k])d.appendChild(svg(P_CHECK));b.appendChild(d);
      b.appendChild(el("span",null,ptName(k)));
      b.onclick=()=>runStart(k==="prac"&&step==="fix"?"fix":k);
      ol.appendChild(b);});
    c.appendChild(ol);}
  const go=el("button","btn ph-go");go.type="button";
  go.appendChild(el("b",null,hasStarted()||p.l>0||p.s.learn?(yi?"ווייטער":"Carry on"):(yi?"הויב אָן":"Start")));
  go.appendChild(el("span",null,stepLabel(step)));
  go.onclick=()=>runStart(step);c.appendChild(go);
  if(!done&&step!=="boss"){const s=el("button","ph-skip",skipLabel());s.type="button";s.onclick=()=>runStart("boss");c.appendChild(s);}
  const cr=Object.keys(pathCarry()).length;
  if(cr)c.appendChild(el("div","ph-carry",yi?(cr===1?"איין זאַך פון פריער קומט מיט, און חזרט זיך איבער ביים לערנען":cr+" זאַכן פון פריער קומען מיט, און חזרן זיך איבער ביים לערנען")
    :(cr===1?"1 thing from earlier levels is coming along in your practice":cr+" things from earlier levels are coming along in your practice")));
  host.appendChild(c);

  /* the whole road */
  const road=el("div","ph-road");
  const cur=pathStage(now);
  PATHSTAGES.forEach((s,k)=>{
    const a=s.from,b=stageTo(k),passed=Math.max(0,Math.min(p.l,b)-a+1),tot=b-a+1;
    const row=el("div","ph-st"+(k===cur&&!done?" on":"")+(k>cur?" far":""));
    const hd=el("div","ph-sth");
    const ic=el("span","ph-ic");
    if(passed>=tot){ic.classList.add("ok");ic.appendChild(svg(P_CHECK));}else ic.textContent=String(k+1);
    hd.appendChild(ic);
    hd.appendChild(el("b",null,stageName(k)));
    hd.appendChild(el("span","ph-rng",(yi?"לעוועל ":"Levels ")+a+"–"+b));
    row.appendChild(hd);
    if(k===cur||k<cur){
      const d=el("div","ph-dots");
      for(let n=a;n<=b;n++){
        const pass=n<=p.l,here=n===now+1&&!done;
        const x=el("button","ph-dot"+(pass?" ok":"")+(pass&&pathKnown(rec,n-1)>=1?" gold":"")+(here?" on":""),String(n));x.type="button";
        x.disabled=!pass&&!here;
        x.setAttribute("aria-label",(yi?"לעוועל ":"Level ")+n);
        x.onclick=()=>here?runStart(step):runStart("prac",pathUnits(n-1).map(u=>u.id));
        d.appendChild(x);}
      row.appendChild(d);}
    road.appendChild(row);});
  host.appendChild(road);
}

/* ---------------- practice: one skill by itself ---------------- */
const PRACV=[1,2,8,3,9,4];
const pracKey={1:"words",2:"roots",8:"affix",3:"cells",9:"trop",4:"binyan"};
const pracSets=v=>({1:[VSETS,st=>st.words.map(w=>"w_"+w.k)],2:[SHSETS,st=>st.roots.map(r=>"r_"+r)],8:[ASETS,aIdsOf],
  3:[GSETS,gIdsOf],9:[TSETS,tIdsOf],4:[BSETS,bIdsOf]})[v];
function pracOpen(v){const s=pracSets(v);return pathOpen(rec,s[0],s[1])>=0;}
function viewPractice(){
  const yi=lang==="yi";
  host.appendChild(el("h2","pp-h",yi?"חזר איין זאַך":"Practice one thing"));
  host.appendChild(el("p","pp-p "+lang,yi?"דאָ קענסטו חזרן איין טייל אַליין. וואָס דו קענסט דאָ, ציילט זיך אויך אויף דיין וועג.":"Here you can work on one part by itself. What you learn here counts on your path too."));
  const g=el("div","pp-g");
  const tile=(v,icon,name,sub,fn,off)=>{const b=el("button","pp-t"+(off?" off":""));b.type="button";b.dataset.v=String(v);
    const i=el("span","pp-i");i.appendChild(svg(icon));b.appendChild(i);
    const t=el("span","pp-x");t.appendChild(el("b",null,name));t.appendChild(el("small",null,sub));b.appendChild(t);
    if(off)b.disabled=true;else b.onclick=()=>{fn();try{window.scrollTo({top:0});}catch(e){}};
    g.appendChild(b);};
  let weak=0;PRACV.forEach(v=>{try{if(v!==9)weak+=revWeakIds(v).length;}catch(e){}});
  if(weak)tile("weak",P_TROPHY,tr().homeReview,yi?weak+" זאַכן":weak+(weak===1?" thing":" things"),()=>{atHome=false;fromHome=false;
    if(!revStart()){view=1;vwMode="quiz";vwReview=true;buildMq(false);lessonOn=!!(mq&&mq.length);render();}});
  PRACV.forEach(v=>{const s=pracSets(v),open=pracOpen(v);
    const ids=[].concat.apply([],s[0].map(s[1])),k=ids.filter(id=>skOf(rec,id).m).length;
    tile(v,BANDS[v].icon,repSecName(v),open?(yi?k+" פון "+ids.length+" געקענט":k+" of "+ids.length+" known")
      :(yi?"קומט צו אין לעוועל ":"Joins on level ")+PATHSTAGES.filter(s=>s.v===v)[0].from,()=>{view=v;render();},!open);});
  tile(7,BANDS[7].icon,tr().tabs[7],yi?"אַלע כללים, צום נאָכקוקן":"All the rules, to look up",()=>{view=V_RULES;render();});
  host.appendChild(g);
}
/* inside one of them: the way back */
function pracBack(){
  if(PRACV.indexOf(view)<0&&view!==V_RULES)return null;
  const b=el("button","btn ghost pp-back","‹ "+tr().tabPrac);b.type="button";
  b.onclick=()=>{view=V_PRAC;lessonOn=false;gSel=null;render();try{window.scrollTo({top:0});}catch(e){}};
  return b;
}
