"use strict";
/* ---------- VIEW 2: person & tense board ---------- */
let vVerb=0,vGroup=0,vMode="board";
let vq=null,vIdx=0,vStep=0,vPick=[null,null,null],vTmp=[null,null,null],vShown=false,vRight=0,vTotal=0;
/* the three hint switches are kept like every other switch in the file.
   They used to live only in memory, so a boy who turned them off got them
   all back on the next time he opened the program, which reads as the
   program ignoring him. */
let vgSel=[0,1,2,3],vtSel=[0,1,2],vvSel=null,
  vHint=lsGet("vhint")!==false,vTime=lsGet("vtime")!==false,vFaces=lsGet("vfaces")!==false;
/* The four charts were a free-for-all: a boy could open נקבה רבות on his first
   day. They are levels now, one chart at a time, on the same high-water mark
   the words, the shoroshim and the binyanim use. Nine cells to a level. */
const GSETS=GROUPS.map((g,i)=>({id:"G"+(i+1),n:i+1,gi:i,
  he:"לעוועל "+(i+1),en:"Level "+(i+1),
  cells:[].concat.apply([],TENSES.map(t=>[0,1,2].map(pi=>cellKey(g.id,t.id,pi))))}));
GSETS.key="cells";GSETS.simple=true;
function gIdsOf(st){return st.cells;}
let peekCharts=!!lsGet("peekcharts");
let gLvl=(function(){
  const v=lsGet("gsel");
  const l=Array.isArray(v)?v.filter(x=>typeof x==="number"&&x>=0&&x<GSETS.length):[];
  return l.length?l:[0];
})();
/* everything downstream still reads vgSel, so the chosen levels are poured in */
function syncVg(){
  const n=gLvl.slice().sort((a,b)=>a-b);
  if(n.length===vgSel.length&&n.every((x,i)=>vgSel[i]===x))return false;
  vgSel.length=0;n.forEach(x=>vgSel.push(x));
  return true;
}
function toggleIn(arr,i){const j=arr.indexOf(i);if(j>=0){if(arr.length>1)arr.splice(j,1);}else arr.push(i);return arr;}
function cellIdOf(m){return "c_"+GROUPS[m[0]].id+"_"+TENSES[m[1]].id+"_"+m[2];}
function tWhen(t){return lang==="yi"?t.yi:t.en;}
function timeHTML(t){return '<span class="vtime">'+tWhen(t)+'</span>';}
/* Plain faces for everyone. Marking the זכר charts with a יאַרמולקע and the
   נקבה charts with hair was built and cut: at eighteen pixels the strands read
   as a dark helmet, and even the cap on its own was not worth it. */
/* One face stood for רַבִּים as well as יָחִיד, which told a boy nothing about
   the difference the whole chart turns on. A plural group now draws a little
   crowd: two heads behind the one that is lit. */
function facesSVG(p,many){
  const CX=[92,56,12],n=p===2?3:2;
  let s='<svg viewBox="0 0 104 30" class="fsvg" aria-hidden="true">';
  if(n===3)s+='<line x1="34" y1="3" x2="34" y2="25" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 3"/>';
  s+='<line x1="81" y1="14" x2="71" y2="14" stroke="var(--muted)" stroke-width="1.5" stroke-linecap="round"/>';
  s+='<path d="M 66.5 14 L 72 11 L 72 17 Z" fill="var(--muted)"/>';
  function head(cx,cy,r,stroke,fill,fg,eyes){
    /* a halo in the panel colour first, or three filled heads merge into a blob */
    let o='<circle cx="'+cx+'" cy="'+cy+'" r="'+(r+1.6)+'" fill="var(--panel)"/>';
    o+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5"/>';
    if(eyes){
      const e=r*.36,d=r*.22;
      o+='<circle cx="'+(cx-e)+'" cy="'+(cy-d)+'" r="1.25" fill="'+fg+'"/><circle cx="'+(cx+e)+'" cy="'+(cy-d)+'" r="1.25" fill="'+fg+'"/>';
      o+='<path d="M '+(cx-r*.4)+' '+(cy+r*.33)+' Q '+cx+' '+(cy+r*.64)+' '+(cx+r*.4)+' '+(cy+r*.33)+'" fill="none" stroke="'+fg+'" stroke-width="1.25" stroke-linecap="round"/>';
    }
    return o;
  }
  for(let i=0;i<n;i++){
    const on=i===p,cx=CX[i];
    const stroke=on?"var(--accent)":"var(--line)",fill=on?"var(--accent)":"none",fg=on?"var(--panel)":"var(--muted)";
    if(many){
      /* two heads side by side on one line - stacked, they read as ears */
      s+=head(cx+6,14,6,stroke,fill,fg,true);
      s+=head(cx-6,14,6,stroke,fill,fg,true);
    }else{
      s+=head(cx,14,9,stroke,fill,fg,true);
    }
  }
  return s+"</svg>";
}
function groupIsPlural(g){return g&&(g.id==="zr"||g.id==="nr");}
const FIN={"ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ"};
function baseLetter(ch){const b=ch[0];return FIN[b]||b;}
const FORCE_ADDED={"אֹמַר":[0],"אֹכַל":[0]};
function addedMask(form,sh){
  /* Some words in the bank have no shoresh on purpose - the root was taken out
     of the drilling list. Asking for their red letters used to throw. */
  if(!sh){const o=splitLetters(form).map(()=>false);
    (FORCE_ADDED[form]||[]).forEach(i=>{if(i<o.length)o[i]=true;});return o;}
  const L=splitLetters(form),need=sh.split("-").map(baseLetter),out=[];let k=0;
  L.forEach(ch=>{const isRoot=(k<need.length&&baseLetter(ch)===need[k]);if(isRoot)k++;out.push(!isRoot);});
  (FORCE_ADDED[form]||[]).forEach(i=>{if(i<out.length)out[i]=true;});
  return out;
}
function addedCount(form,sh){return addedMask(form,sh).filter(Boolean).length;}
function formSpans(form,sh,color){
  const L=splitLetters(form),mask=addedMask(form,sh);
  const f=document.createDocumentFragment();
  L.forEach((ch,i)=>f.appendChild(el("span",(color&&mask[i])?"hot":"",ch)));
  return f;
}
/* For each question the גוף און זמן drill can ask, every answer that is in
   play and the forms that settle it. Built once per chart selection: the
   generators pick the answer out of here and then a form, so no answer can
   be commoner than another. A form only counts for a question it settles on
   its own - שָׁמַעְנוּ does not settle מין, and כּוֹתֵב does not settle גוף. */
let VIDX=null,VIDXK="";
function verbIndex(){
  const gl=(vgSel.length?vgSel.slice():[0]).sort((a,b)=>a-b);
  const gcap=unlockedUpTo(GSETS,gIdsOf);
  const key=gl.join(",")+"|"+gcap;
  if(VIDX&&VIDXK===key)return VIDX;
  const idx={t:{},p:{},g:{}};
  const put=(b,k,f)=>{const a=(b[k]=b[k]||[]);if(a.indexOf(f)<0)a.push(f);};
  VERBS.forEach(v=>gl.forEach(gi=>TENSES.forEach(T0=>{
    for(let pi=0;pi<3;pi++){
      const form=v.f[GROUPS[gi].id][T0.id][pi];
      const ms=matchesFor(v,form);
      const ts={},ps={},gs={};
      ms.forEach(m=>{gs[m[0]]=1;ts[m[1]]=1;ps[m[2]]=1;});
      const tk=Object.keys(ts),pk=Object.keys(ps),gk=Object.keys(gs);
      if(tk.length===1)put(idx.t,tk[0],form);
      if(pk.length===1)put(idx.p,pk[0],form);
      /* מין ומספר is only a question when two charts he has opened are in
         play, and the answer has to be one of them */
      if(gk.length===1&&gl.length>1&&ms.every(m=>m[0]<=gcap))put(idx.g,gk[0],form);
    }
  })));
  VIDXK=key;VIDX=idx;return idx;
}
function matchesFor(v,form){
  const out=[];GROUPS.forEach((g,gi)=>TENSES.forEach((t,ti)=>v.f[g.id][t.id].forEach((f,pi)=>{if(f===form)out.push([gi,ti,pi]);})));
  return out;
}
function viewVerb(){
  host.appendChild(sectionBand(3));
  const sw=el("div","scopebar");sw.style.marginTop="14px";
  [["board",tr().board],["drill",tr().testBtn]].forEach(m=>{
    const b=el("button","pbtn",m[1]);b.type="button";b.setAttribute("aria-pressed",vMode===m[0]?"true":"false");
    b.onclick=()=>{vMode=m[0];if(m[0]==="drill"&&!vq)buildVq();render();};sw.appendChild(b);});
  host.appendChild(sw);

  if(vMode==="drill"){
    if(!vvSel)vvSel=VERBS.map((v,i)=>i);
    levelPicker(GSETS,gLvl,gIdsOf,()=>{lsSet("gsel",gLvl);syncVg();buildVq();});
    if(syncVg())buildVq();
    const nm=el("div","chiprow");
    nm.appendChild(el("span","chiplab",lang==="yi"?"די קאַרטלעך:":"Charts:"));
    gLvl.slice().sort((a,b)=>a-b).forEach(i=>{
      const c=el("span","chip",GROUPS[i].he);nm.appendChild(c);});
    host.appendChild(nm);
    /* the nine cards of a chart, each with its own pips - shown for one or two
       charts; past that it is a wall of chips and the level grid says enough */
    if(vgSel.length<=2){
      const cells=[];
      vgSel.slice().sort((a,b)=>a-b).forEach(gi=>TENSES.forEach(t=>[0,1,2].forEach(pi=>
        cells.push({t:t.he+" · "+["א׳","ב׳","ג׳"][pi],
                    tip:GROUPS[gi].he,id:cellKey(GROUPS[gi].id,t.id,pi)}))));
      itemChips(cells);
      host.appendChild(whyNote("pipHint",tr().pipHint));
    }
    /* three dropdowns side by side instead of three long rows of chips */
    const row=el("div","droprow");
    row.appendChild(dropPick("t",tr().allt,TENSES.map(t=>t.he+" · "+tWhen(t)),
      i=>vtSel.indexOf(i)>=0,i=>{toggleIn(vtSel,i);buildVq();render();},
      ()=>{vtSel.length=0;TENSES.forEach((x,i)=>vtSel.push(i));buildVq();render();}));
    row.appendChild(dropPick("v",tr().allv,VERBS.map(v=>v.inf),
      i=>vvSel.indexOf(i)>=0,i=>{toggleIn(vvSel,i);buildVq();render();},
      ()=>{vvSel=VERBS.map((x,i)=>i);buildVq();render();}));
    const HINTS=[[()=>vHint,v=>{vHint=v;lsSet("vhint",v);}],
                 [()=>vTime,v=>{vTime=v;lsSet("vtime",v);}],
                 [()=>vFaces,v=>{vFaces=v;lsSet("vfaces",v);}]];
    row.appendChild(dropPick("d",tr().diff,[tr().hRed,tr().hTime,tr().hFaces],
      i=>HINTS[i][0](),i=>{HINTS[i][1](!HINTS[i][0]());render();},
      ()=>{HINTS.forEach(h=>h[1](true));render();}));
    host.appendChild(row);
    host.appendChild(whyNote("hintHelp",tr().hintHelp));
  }

  if(vMode==="board"){
    /* Eleven verbs as pills ran right across the screen and wrapped onto a
       second line, which is a lot of chrome above the thing he came to read.
       One dropdown, the same component the drill mode three rows down already
       uses - except single-pick, so the summary carries the CHOSEN verb where
       dropPick puts a count. His call, 2026-12-11. */
    const vrow=el("div","droprow");
    const d=document.createElement("details");d.className="drop";
    d.open=(dropOpen==="vb");
    d.addEventListener("toggle",()=>{dropOpen=d.open?"vb":null;});
    const sum=document.createElement("summary");
    sum.appendChild(el("span","dlab",tr().pickverb));
    sum.appendChild(el("span","dval",VERBS[vVerb].inf));
    d.appendChild(sum);
    const dbody=el("div","dbody");
    VERBS.forEach((v,i)=>{const b=el("button","pbtn",v.inf);b.type="button";
      b.setAttribute("aria-pressed",i===vVerb?"true":"false");
      b.onclick=()=>{vVerb=i;dropOpen=null;render();};
      dbody.appendChild(b);});
    d.appendChild(dbody);
    vrow.appendChild(d);host.appendChild(vrow);
  }

  if(vMode==="board")verbBoard();else verbDrill();
}
function verbBoard(){
  const v=VERBS[vVerb];
  const info=el("div","card");info.style.marginTop="14px";
  const f=el("div","facts");
  [[tr().shoresh,shTxt(v.sh)],[lang==="yi"?"טייטש":"meaning",lang==="yi"?v.yi:v.en]].forEach(x=>{
    const d=el("div","fact");d.appendChild(el("div","k",x[0]));d.appendChild(el("div","v",x[1]));f.appendChild(d);});
  info.appendChild(f);host.appendChild(info);

  /* Four charts, eleven verbs and a nine-cell grid is the whole bank at once.
     A boy on level one sees his one chart; the rest are padlocked until he
     gets there, and one button lets a melamed look at all four. */
  const gcap=unlockedUpTo(GSETS,gIdsOf);
  if(!peekCharts&&vGroup>gcap)vGroup=gcap;
  const gn=el("div","pnav");
  GROUPS.forEach((g,i)=>{
    const shut=(i>gcap)&&!peekCharts;
    const b=el("button","pbtn",g.he);b.type="button";
    b.setAttribute("aria-pressed",i===vGroup?"true":"false");
    if(shut){b.disabled=true;b.classList.add("lk");b.appendChild(svg(P_LOCK));}
    else b.onclick=()=>{vGroup=i;render();};
    gn.appendChild(b);});
  /* this used to sit on a row of its own under the four charts. It belongs
     WITH them - it is about which of them he can see - so it rides at the end
     of the same row and wraps with it. His call, 2026-12-11. */
  if(gcap<GROUPS.length-1){
    const pb=el("button","pbtn peek",peekCharts
      ?(lang==="yi"?"נאָר מיין לעוועל":"Just my level")
      :(lang==="yi"?"קוק אויף אַלע פיר":"Look at all four"));
    pb.type="button";pb.setAttribute("aria-pressed",peekCharts?"true":"false");
    pb.onclick=()=>{peekCharts=!peekCharts;lsSet("peekcharts",peekCharts);render();};
    gn.appendChild(pb);
  }
  host.appendChild(gn);

  const g=GROUPS[vGroup];
  const grid=el("div","vgrid");grid.style.marginTop="12px";
  grid.appendChild(el("div","vcorner",""));
  TENSES.forEach(t=>{
    const h=el("div","vhead");
    h.appendChild(el("div",null,t.he));
    const tm=el("span","vtime",tWhen(t));h.appendChild(tm);
    grid.appendChild(h);
  });
  [0,1,2].forEach(pi=>{
    const lab=el("div","vrow");
    lab.appendChild(el("div",null,PERSONS[pi]));
    grid.appendChild(lab);
    TENSES.forEach(t=>{
      const card=el("div","vcard");
      const form=v.f[g.id][t.id][pi];
      const vf=el("div","vf");
      vf.appendChild(formSpans(form,v.sh,t.id!=="hove"));
      card.appendChild(vf);
      if(t.id!=="hove"&&addedCount(form,v.sh)===0)
        card.appendChild(el("div","bare","הַשֹּׁרֶשׁ לְבַדּוֹ"));
      const fw=el("div","vfaces");fw.innerHTML=facesSVG(pi,groupIsPlural(g));card.appendChild(fw);
      grid.appendChild(card);
    });
  });
  host.appendChild(grid);
  const k=el("div","note hotkey");k.style.marginTop="12px";
  /* the sentence starts with the red words themselves, and the no-red-letter
     case is a paragraph of its own (board, 2026-12-22) */
  const p1=el("div");p1.appendChild(el("i",null,tr().hotred));
  p1.appendChild(document.createTextNode(tr().hotkey));k.appendChild(p1);
  const p2=el("div",null,tr().hotkey2);p2.style.marginTop="8px";k.appendChild(p2);
  host.appendChild(k);
  host.appendChild(whyNote("allsame",tr().allsame));
}
function buildVq(){
  const q=[];
  if(!vvSel)vvSel=VERBS.map((v,i)=>i);
  VERBS.forEach((v,vi)=>{
   if(vvSel.indexOf(vi)<0)return;
   const gcap2=unlockedUpTo(GSETS,gIdsOf);
   GROUPS.forEach((g,gi)=>{
    /* a chart he finished is looked at again when its cells fall due */
    const dueHere=gi<=gcap2&&TENSES.some((t,ti)=>[0,1,2].some(pi=>isDue(cellKey(g.id,t.id,pi))));
    if(vgSel.indexOf(gi)<0&&!dueHere)return;
    TENSES.forEach((t,ti)=>{
      if(vtSel.indexOf(ti)<0&&!(gi<=gcap2&&[0,1,2].some(pi=>isDue(cellKey(g.id,t.id,pi)))))return;
      [0,1,2].forEach(pi=>q.push([vi,v.f[g.id][t.id][pi]]));});});});
  const seen={},u=[];q.forEach(x=>{const k=x[0]+"|"+x[1];if(!seen[k]){seen[k]=1;u.push(x);}});
  /* One question per word, not three. Which one is random, and every other
     turn is flipped - the answer on top, four words underneath. Over the
     level he meets every form of every word anyway. */
  /* "מין און מספּר?" has no answer to get wrong while only זָכָר יָחִיד is
     open - the question asks him to tell four charts apart and he has been
     shown one. It stays out until a second chart is unlocked, and even then
     it only offers the charts he has actually reached. */
  const gcapQ=unlockedUpTo(GSETS,gIdsOf);
  /* The real test is not how many charts are unlocked but how many are in
     play: if the drill is running on one chart, every form in it belongs to
     that chart and the question answers itself. */
  const KINDS=(vgSel.length>1)?["zman","guf","mm"]:["zman","guf"];
  /* Every kind is drawn in whole rounds across its own answers, the way the
     binyan drill is. Handing each form a kind at random and shuffling let the
     forms decide the answers instead: הווה writes one form where עבר and
     עתיד write three - כּוֹתֵב is all three גופים - so after the queue drops
     repeats, "always say עבר" was right 43% of the time. */
  const ansOf=(x,kind)=>{
    const ms=matchesFor(VERBS[x[0]],x[1]);
    let v=kind==="zman"?ms.map(m=>m[1]):kind==="guf"?ms.map(m=>m[2]):ms.map(m=>m[0]);
    if(kind==="mm"){
      if(!ms.every(m=>m[0]<=gcapQ))return null;      /* a chart he has not opened */
      const mmIdx=GROUPS.map((g,i)=>i).filter(i=>i<=gcapQ);
      if(mmIdx.length<2)return null;                 /* one button is not a question */
    }
    v=v.filter((y,i)=>v.indexOf(y)===i).sort((m,n)=>m-n);
    return v.join("+");
  };
  const isWeak=x=>{const ms=matchesFor(VERBS[x[0]],x[1]);
    return !(rec&&ms.length&&ms.every(m=>{const sk=rec.skills[cellIdOf(m)];return sk&&sk.m;}));};
  const pools={};
  KINDS.forEach(k=>{const L={};
    u.forEach(x=>{const key=ansOf(x,k);if(key===null)return;(L[key]=L[key]||[]).push(x);});
    pools[k]=L;});
  /* a kind with only one answer in play is not a question */
  const useK=KINDS.filter(k=>Object.keys(pools[k]).length>=2);
  const out=[];
  if(useK.length){
    const keys={},cur={},bag={};
    useK.forEach(k=>{keys[k]=shuffle(Object.keys(pools[k]));cur[k]=0;bag[k]={};});
    const fill=(k,lk)=>{const all=pools[k][lk];
      return shuffle(all.filter(isWeak)).concat(shuffle(all.filter(x=>!isWeak(x))));};
    let guard=0;
    while(out.length<20&&guard++<600){
      shuffle(useK.slice()).forEach(k=>{
        if(out.length>=20)return;
        const ks=keys[k],lk=ks[cur[k]%ks.length];cur[k]++;
        if(!bag[k][lk]||!bag[k][lk].length)bag[k][lk]=fill(k,lk);
        const src=bag[k][lk].shift();
        if(!src)return;
        const it=[src[0],src[1]];it.kind=k;out.push(it);
      });
    }
  }
  out.forEach((x,i)=>{x.flip=(i%2)===1;});
  vq=qFit(out,gLvl.length);vIdx=0;vStep=0;vPick=[null,null,null];vTmp=[null,null,null];vShown=false;vRight=0;vTotal=0;
}
/* The flipped turn: the chart cell on top in words, and four forms of the
   same verb underneath. He reads the answer and finds the word, which is the
   way round he will need it when he meets a verb in a pasuk. */
function verbFlip(c,item,v,form,ms){
  const m0=ms[0];
  const label=GROUPS[m0[0]].he+" · "+TENSES[m0[1]].he+" · "+PERSONS[m0[2]];
  c.appendChild(el("div","q",tr().qWhich));
  const big=el("div","bigword",label);
  big.style.cssText="direction:rtl;font-family:var(--f-heb);font-size:clamp(1.2rem,4.4vw,1.75rem);line-height:1.6";
  c.appendChild(big);
  if(item.flipFaces===undefined)item.flipFaces=1;
  /* the chip and the faces read the label out loud for a boy who cannot yet
     read עָתִיד or גוף שֵׁנִי. That is exactly what the hint switches are for,
     so this card obeys them the same way the forward card does - it used to
     show both whatever he had switched off. */
  if(vTime||vFaces||vShown){
    const fr=el("div","hintrow");
    if(vTime||vShown)fr.appendChild(el("span","vtime",tWhen(TENSES[m0[1]])));
    if(vFaces||vShown){
      const fw=el("div","fcell");fw.innerHTML=facesSVG(m0[2],groupIsPlural(GROUPS[m0[0]]));
      fr.appendChild(fw);}
    c.appendChild(fr);
  }
  /* the shoresh and the binyan used to sit under the word here. The
     question is which TENSE it is - neither one helps answer that, and
     a boy reads them as part of the question. */
  if(!item.opts){
    const all=[];
    GROUPS.forEach(g=>TENSES.forEach(t=>v.f[g.id][t.id].forEach(f2=>{if(all.indexOf(f2)<0)all.push(f2);})));
    const wrong=shuffle(all.filter(f2=>f2!==form)).slice(0,3);
    item.opts=shuffle([form].concat(wrong));
  }
  const box=el("div","opts col");
  item.opts.forEach(f2=>{
    const btn=el("button","optbtn");btn.type="button";
    const w=el("span");w.style.cssText="font-family:var(--f-heb);font-size:1.5rem;direction:rtl";
    w.appendChild(formSpans(f2,v.sh,vHint||vShown));btn.appendChild(w);
    if(vShown){btn.disabled=true;
      if(f2===form)btn.classList.add("ok");else if(vTmp[0]===f2)btn.classList.add("bad");}
    else{if(vTmp[0]===f2)btn.classList.add("on");btn.onclick=()=>{vTmp[0]=f2;render();};}
    box.appendChild(btn);});
  c.appendChild(box);
  if(!vShown){
    const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!vTmp[0];
    ck.onclick=()=>{const ok=vTmp[0]===form;vShown=true;vTotal++;if(ok)vRight++;
      mark(["zman","guf","minmispar"],ok);
      mark(ms.map(cellIdOf),ok,true,(vHint||vTime||vFaces));
      render();};
    c.appendChild(ck);
  }else{
    const nx=el("button","btn",tr().next);nx.type="button";nx.style.marginTop="12px";
    nx.onclick=()=>{vIdx++;vStep=0;vPick=[null,null,null];vTmp=[null,null,null];vShown=false;render();};
    c.appendChild(nx);
  }
}
function verbDrill(){
  if(!vq)buildVq();
  const pr=el("div","prog");const b=el("i");b.style.width=(100*vIdx/vq.length)+"%";pr.appendChild(b);host.appendChild(pr);
  const meta=el("div","pmeta");
  meta.appendChild(el("span",null,(Math.min(vIdx+1,vq.length))+" "+tr().of+" "+vq.length));
  meta.appendChild(el("span",null,vRight+"/"+vTotal+" "+tr().right));
  host.appendChild(meta);
  if(vIdx>=vq.length){
    (function(){ if(revPlan){ revR+=vRight; revT+=vTotal;
      if(revMore()){ host.appendChild(finishCard("vq",vRight,vTotal,()=>{revNext();},revNextLabel())); return; }
      const R=revR,T=revT; revPlan=null;revAt=-1;
      host.appendChild(finishCard("vq",R,T,()=>{revStart();})); return; }
      host.appendChild(finishCard("vq",vRight,vTotal,()=>{buildVq();render();})); })();return;
  }
  const item=vq[vIdx],v=VERBS[item[0]],form=item[1],ms=matchesFor(v,form);
  const okG={},okT={},okP={};ms.forEach(m=>{okG[m[0]]=1;okT[m[1]]=1;okP[m[2]]=1;});
  const c=el("div","card");
  if(item.flip){verbFlip(c,item,v,form,ms);host.appendChild(c);return;}
  if(vTime||vShown){
    const tr2=el("div","hintrow");
    TENSES.forEach((t,ti)=>{ if(!okT[ti])return;
      tr2.appendChild(el("span","vtime",tWhen(t))); });
    c.appendChild(tr2);
  }
  const big=el("div","bigword");
  big.appendChild(formSpans(form,v.sh,vHint||vShown));
  c.appendChild(big);
  if(vFaces||vShown){
    const fr=el("div","hintrow");
    Object.keys(okP).map(Number).sort().forEach(pi=>{
      const w=el("div","fcell");w.innerHTML=facesSVG(pi,groupIsPlural(GROUPS[vGroup]));fr.appendChild(w);});
    c.appendChild(fr);
  }
  /* the shoresh and the binyan used to sit under the word here. The
     question is which TENSE it is - neither one helps answer that, and
     a boy reads them as part of the question. */

  /* the charts he is allowed to see - plus, always, the one the answer is in */
  const gcapQ=unlockedUpTo(GSETS,gIdsOf);
  const mmIdx=GROUPS.map((g,i)=>i).filter(i=>i<=gcapQ||okG[i]);
  const okMM={};mmIdx.forEach((gi,j)=>{if(okG[gi])okMM[j]=1;});
  const ALLQ=[
   {k:"zman",q:tr().qZman,opts:TENSES.map(t=>t.he),ok:okT,sk:["zman"]},
   {k:"guf",q:tr().qGuf,opts:GROUPS[0].p,ok:okP,sk:["guf"]},
   {k:"mm",q:tr().qMm,opts:mmIdx.map(i=>GROUPS[i].he),ok:okMM,sk:["minmispar"]}
  ];
  const qs=[ALLQ.filter(x=>x.k===(item.kind||"zman"))[0]||ALLQ[0]];
  qs.forEach((qq,qi)=>{
    if(qi>vStep)return;
    c.appendChild(el("div","q",qq.q));
    const answered=!!vPick[qi];
    const sel=vTmp[qi]||[];
    const correctOf=(q2)=>q2.opts.map((o,i)=>i).filter(i=>q2.ok[i]);
    const same=(x,y)=>{const a=x.slice().sort((m,n)=>m-n),b=y.slice().sort((m,n)=>m-n);
      return a.length===b.length&&a.every((v,i)=>v===b[i]);};
    if(!answered)c.appendChild(el("div","note",tr().pickall));
    const box=el("div","opts");
    qq.opts.forEach((o,oi)=>{
      const btn=el("button","optbtn",o);btn.type="button";
      if(answered){btn.disabled=true;
        const was=vPick[qi].indexOf(oi)>=0;
        if(qq.ok[oi])btn.classList.add(was?"ok":"miss");
        else if(was)btn.classList.add("bad");
      } else { if(sel.indexOf(oi)>=0)btn.classList.add("on");
        btn.onclick=()=>{const a=(vTmp[qi]||[]).slice(),i=a.indexOf(oi);
          if(i>=0)a.splice(i,1);else a.push(oi);vTmp[qi]=a;render();}; }
      box.appendChild(btn);});
    c.appendChild(box);
    if(!answered){
      const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!sel.length;
      ck.onclick=()=>{
        const ok=same(sel,correctOf(qq));
        vPick[qi]=sel.slice();
        vTotal++;if(ok)vRight++;mark(qq.sk,ok);
        vShown=true;
        mark(ms.map(cellIdOf),ok,false,(vHint||vTime||vFaces));
        render();};
      c.appendChild(ck);
    }
  });
  if(vShown){
    const lines=ms.map(m=>GROUPS[m[0]].he+" · "+TENSES[m[1]].he+" · "+PERSONS[m[2]]);
    const lh=el("div","lhbox",lines.join("   |   "));c.appendChild(lh);
    if(ms.length>1){const n=el("div","help "+lang,lang==="yi"
      ?("דער זעלבער וואָרט פּאַסט צו "+ms.length+" קאַרטלעך — מען דאַרף דריקן אויף זיי אַלע.")
      :("This form fits "+ms.length+" of the cards — all of them had to be tapped."));c.appendChild(n);}
    const nx=el("button","btn",tr().next);nx.type="button";nx.style.marginTop="12px";
    nx.onclick=()=>{vIdx++;vStep=0;vPick=[null,null,null];vTmp=[null,null,null];vShown=false;render();};
    c.appendChild(nx);
  }
  host.appendChild(c);
}

