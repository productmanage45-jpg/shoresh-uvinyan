"use strict";
/* ---------- the path's questions ----------
   One question about one thing, whatever kind of thing it is: a word, a
   shoresh, a letter, a form of a verb, a stop sign or a binyan. The same small
   set of shapes serves all of them:
     mc    - one right answer out of a few
     tap   - the letters of one word
     find  - every word in the row that fits
     match - four words and their teitchen
     line  - one word of a possuk
     go    - stop or go
   pqMake(id, step) picks the shape by how far along the boy is with that
   thing: first he recognises it, then he says it the other way round, then he
   finds it himself. Anything that cannot be asked fairly comes back null. */
const pqL=(y,e)=>lang==="yi"?y:e;
const PQ_WHO={zy:["אֲנִי","אַתָּה","הוּא"],zr:["אֲנַחְנוּ","אַתֶּם","הֵם"],ny:["אֲנִי","אַתְּ","הִיא"],nr:["אֲנַחְנוּ","אַתֶּן","הֵן"]};
const pqOne=a=>a[(Math.random()*a.length)|0];
/* up to n wrong answers, none sharing a meaning with the right one or with
   each other: a teitch with a slash is a list of meanings */
function pqFoils(right,cands,sayOf,n){
  const taken=sayKeys(right).concat([right]),out=[];
  cands.forEach(c=>{
    if(out.length>=n)return;
    const t=sayOf(c);if(!t)return;
    const ks=sayKeys(t).concat([t]);
    if(ks.some(k=>taken.indexOf(k)>=0))return;
    ks.forEach(k=>taken.push(k));out.push(c);});
  return out;
}
function pqMc(ids,say,head,right,foils,heb){
  if(foils.length<1)return null;
  const opts=shuffle([right].concat(foils));
  return {k:"mc",ids:ids,say:say,head:head,opts:opts,want:[opts.indexOf(right)],heb:!!heb};
}
const pqWord=(t,cls)=>()=>el("div","bigword"+(cls?" "+cls:""),t);
const pqSay=t=>()=>el("div","bigword pq-say "+lang,t);

/* ---- words ---- */
let PQWBY=null;
function pqWordOf(id){
  if(!PQWBY){PQWBY={};allWords().forEach(w=>{PQWBY["w_"+w.k]=w;});}
  return PQWBY[id];
}
function pqAskWord(id,step){
  const w=pqWordOf(id);if(!w)return null;
  const pool=pathWords(pathNow(rec));
  const near=nearWords(w,6,pool).concat(shuffle(pool.slice()),shuffle(allWords())).filter(x=>x.k!==w.k);
  /* a foil may not be another right answer: two words can share one teitch */
  if(step%2){
    const mine=sayKeys(teitch(w));
    const f=[];near.forEach(x=>{if(f.length<3&&f.indexOf(x.t)<0&&x.t!==w.t&&!sayKeys(teitch(x)).some(k=>mine.indexOf(k)>=0))f.push(x.t);});
    return pqMc([id],tr().gWhatWord,pqSay(teitch(w)),w.t,f,true);
  }
  return pqMc([id],pqL("וואָס מיינט דאָס וואָרט?","What does this word mean?"),pqWord(w.t),teitch(w),
    pqFoils(teitch(w),near.filter(x=>x.t!==w.t),teitch,3).map(teitch));
}
function pqMatch(ids){
  const ps=[],seen=[];
  shuffle(ids.slice()).forEach(id=>{const w=pqWordOf(id);if(!w||ps.length>=4)return;
    const ks=sayKeys(teitch(w));if(ks.some(k=>seen.indexOf(k)>=0))return;
    ks.forEach(k=>seen.push(k));ps.push({id:id,a:w.t,b:teitch(w)});});
  if(ps.length<4)return null;
  return {k:"match",ids:ps.map(p=>p.id),say:pqL("פאַרבינד יעדעס וואָרט מיט זיין טייטש","Match each word to what it means"),
    pairs:ps,left:shuffle(ps.map((p,i)=>i)),right:shuffle(ps.map((p,i)=>i))};
}

/* ---- shoroshim ---- */
let PQROOT=null;
function pqRootWords(r){
  if(!PQROOT){PQROOT={};SHKEYS.forEach(k=>{const w=W[k];if(!w||w.nd)return;
    const a=PQROOT[w.sh]=PQROOT[w.sh]||[];if(!a.some(x=>canonHe(x.t)===canonHe(w.t)))a.push(w);});}
  return PQROOT[r]||[];
}
function pqAskRoot(id,step){
  const r=id.slice(2),ws=pqRootWords(r),open=pathRoots(pathNow(rec));
  const mean=()=>{
    const m=rootMean(r);if(!m)return null;
    const f=pqFoils(m,shuffle(open.concat(Object.keys(ROOTMEAN))).filter(x=>x!==r),rootMean,3);
    if(step>1&&Math.random()<.5)
      return pqMc([id],pqL("וועלכער שורש מיינט דאָס?","Which shoresh means this?"),pqSay(rootMeanQ(r)),shTxt(r),f.map(shTxt),true);
    return pqMc([id],pqL("וואָס מיינט דער שורש?","What does this shoresh mean?"),pqWord(shTxt(r),"pq-root"),m,f.map(rootMean));
  };
  const find=()=>{
    const c=shuffle(ws.filter(w=>!rootIsPlain(w)));if(!c.length)return null;
    const w=c[0],right=shTxt(r),f=optionsFor(r,w).map(shTxt).filter(x=>x!==right).slice(0,3);
    const q=pqMc([id],tr().qShoresh,pqWord(w.t),right,f,true);
    if(q&&rootHidden(w))q.hint=pqL("אַן אות פון שורש איז אַוועקגעפלויגן","One letter of the shoresh has flown away");
    return q;
  };
  const tap=()=>{
    /* only words with all three root letters on the page and something added */
    const c=shuffle(ws.filter(w=>{const L=splitLetters(w.t);
      return w.r.length===L.length&&(w.r.match(/r/g)||[]).length===3&&/[^r]/.test(w.r)&&!rootHidden(w);}));
    if(!c.length)return null;
    const w=c[0];
    return {k:"tap",ids:[id],say:pqL("דריק אויף די דריי אותיות פון שורש","Tap the three letters of the shoresh"),
      L:splitLetters(w.t),want:w.r.split("").map((x,i)=>x==="r"?i:-1).filter(i=>i>=0),cls:"root",why:shTxt(r)+" · "+rootMean(r)};
  };
  const order=step<=0?[mean]:step===1?[find,mean]:step===2?[tap,find,mean]:shuffle([find,tap,mean]);
  for(const f of order.concat([mean])){const q=f();if(q)return q;}
  return null;
}

/* ---- letters in front and at the end ---- */
let PQAFX=null;
function pqAfxOf(id){
  if(!PQAFX){PQAFX={};AFFIX.forEach(a=>{if(!a.nd&&!PQAFX[a.id])PQAFX[a.id]=a;});}
  return PQAFX[id];
}
const pqAfxSay=a=>lang==="yi"?a.yi:a.en;
function pqAskAffix(id,step){
  const a=pqAfxOf(id);if(!a)return null;
  const ex=shuffle(afxWords(a).slice());if(!ex.length)return null;
  const all=shuffle(AFFIX.filter(x=>!x.nd&&x.id!==id));
  const same=all.filter(x=>(x.g==="pre")===(a.g==="pre")).concat(all);
  const mean=()=>pqMc([id],a.g==="pre"?tr().qPre:tr().qSuf,()=>{const d=el("div","bigword");d.appendChild(affixSpans(ex[0],a));return d;},
    pqAfxSay(a),pqFoils(pqAfxSay(a),same,pqAfxSay,3).map(pqAfxSay));
  const tap=()=>{
    const w=ex.filter(t=>splitLetters(t).length>=4)[0]||ex[0],at=affixAt(w,a);if(at.at<0)return null;
    const want=[];for(let i=0;i<at.n;i++)want.push(at.at+i);
    return {k:"tap",ids:[id],say:tr().qTapAfx.replace("{m}",pqAfxSay(a)),L:at.L,want:want,cls:a.c==="a"?"eit":"on",
      why:splitLetters(w).slice(at.at,at.at+at.n).join("")+" · "+pqAfxSay(a)};
  };
  /* every word in the row that carries it: two or three that do, the rest that
     do not even have the letter in that place */
  const find=()=>{
    const good=ex.slice(0,2+((Math.random()*2)|0));if(good.length<2)return null;
    const bad=[],seen=good.map(canonHe);
    same.forEach(x=>shuffle(afxWords(x).slice()).forEach(t=>{
      if(bad.length>=6-good.length||bad.filter(b=>b.x===x).length>=2)return;
      if(affixAt(t,a).at>=0||seen.indexOf(canonHe(t))>=0)return;
      seen.push(canonHe(t));bad.push({t:t,x:x});}));
    if(bad.length<3)return null;
    const opts=shuffle(good.concat(bad.map(b=>b.t)));
    return {k:"find",ids:[id],say:pqL("געפין אַלע ווערטער וואו אַן אות מיינט „{m}“","Find every word where a letter means \u201c{m}\u201d").replace("{m}",pqAfxSay(a)),
      opts:opts,want:opts.map((t,i)=>good.indexOf(t)>=0?i:-1).filter(i=>i>=0),heb:true};
  };
  const order=step<=0?[mean]:step===1?[tap,mean]:step===2?[find,tap,mean]:shuffle([mean,tap,find]);
  for(const f of order.concat([mean])){const q=f();if(q)return q;}
  return null;
}
/* the ו that flips: the same verb with it is over, without it is still to come */
function pqAskFlip(id){
  const past=allWords().filter(w=>/^\u05D5\u05B7/.test(w.t)&&w.d&&w.d.kind==="verb"&&/^s[xa]/.test(w.d.r)).map(w=>w.t);
  const fut=(pqAfxOf("af_e_asid")||{ex:[]}).ex.filter(t=>t!=="יְהִי");
  const isPast=Math.random()<.5,t=pqOne(isPast?past:fut);if(!t)return null;
  const A=pqL("עס איז שוין געווען","It already happened"),B=pqL("עס וועט ערשט זיין","It will happen");
  return {k:"mc",ids:[id],say:pqL("ווען געשעט עס?","When does it happen?"),head:pqWord(t),opts:[A,B],want:[isPast?0:1],
    why:isPast?pqL("דער ו׳ מיט אַ פּתח דרייט איבער","The ו with a patach flips it"):""};
}

/* ---- person and tense ---- */
function pqCell(id){const m=/^c_(\w\w)_(\w+)_(\d)$/.exec(id);
  return m?{g:m[1],t:m[2],p:+m[3],gi:GROUPS.findIndex(g=>g.id===m[1]),ti:TENSES.findIndex(t=>t.id===m[2])}:null;}
const pqCellSay=c=>PQ_WHO[c.g][c.p]+" · "+TENSES[c.ti].he;
function pqAskCell(id,step){
  const c=pqCell(id);if(!c)return null;
  const v=pqOne(VERBS),form=v.f[c.g][c.t][c.p];
  /* הוֹוֶה is one form for all three persons, so a right answer counts for all */
  const ids=[0,1,2].filter(p=>v.f[c.g][c.t][p]===form).map(p=>cellKey(c.g,c.t,p));
  const others=shuffle(pathCells(pathNow(rec)).map(pqCell).filter(x=>v.f[x.g][x.t][x.p]!==form));
  const whole=ids.length===3;
  const sayOf=x=>{const f=v.f[x.g][x.t];return f[0]===f[1]&&f[1]===f[2]?PQ_WHO[x.g].join(", ")+" · "+TENSES[x.ti].he:pqCellSay(x);};
  if(step%2){
    const f=[];others.forEach(x=>{const t=v.f[x.g][x.t][x.p];if(f.length<3&&t!==form&&f.indexOf(t)<0)f.push(t);});
    return pqMc(ids,pqL("ווי אַזוי זאָגט מען דאָס?","How do you say this?"),pqWord(whole?sayOf(c):pqCellSay(c),"pq-cell"),form,f,true);
  }
  const f=[],mine=sayOf(c);
  /* a form that fits two cells (תִּכְתֹּב) may not have the other as a foil */
  others.forEach(x=>{const t=sayOf(x);if(f.length<3&&t!==mine&&f.indexOf(t)<0)f.push(t);});
  const q=pqMc(ids,pqL("ווער און ווען?","Who and when?"),()=>{const d=el("div","bigword");
    d.appendChild(formSpans(form,v.sh,step<2));return d;},mine,f,true);
  if(q)q.why=lang==="yi"?v.yi:v.en;
  return q;
}

/* ---- stop signs ---- */
function pqTropReady(){return !!(CH&&TROPD&&trPool().length);}
function pqAskTrop(id,step){
  if(!pqTropReady())return null;
  const sid=id.slice(2);
  const signs=[];TSETS.slice(0,4).forEach(st=>st.sg.forEach(s=>{
    if(!TSBY[s].noAsk&&pathHas(rec,"trop",TSETS.indexOf(st)))signs.push(s);}));
  const where=(s,ids)=>{const c=trDraw(trWhereIdx(s));if(!c)return null;
    return {k:"line",ids:ids,say:tpw().qWhere+" "+trName(s),p:c.p,want:[c.wi]};};
  if(sid==="split"){const S=trSplitQ();if(!S)return null;
    return {k:"line",ids:[id],say:pqL("וואו איז דער גרעסטער סטאָפּ אין מיטן פסוק?","Where is the biggest stop inside the possuk?"),p:S.p,want:[S.et]};}
  if(sid==="go"){const g=trGoQ();if(!g)return null;
    return {k:"mc",ids:[id],say:tpw().qGo,head:()=>{const d=el("div");d.appendChild(trBig(g.p,g.wi));d.appendChild(trLine(g.p,{lit:g.wi}));return d;},
      opts:[tpw().stop,tpw().go],want:[g.stop?0:1]};}
  if(sid==="imp"){const m=trImpQ();if(!m)return null;
    const txt=o=>trShow(trToks(o.p)[o.wi][0],o.p.pi,o.p.vi,o.wi,false);
    return {k:"mc",ids:[id],say:tpw().qImp,opts:m.opts.map(txt),want:[m.opts.indexOf(m.stop)],heb:true,trop:true,
      why:m.pair[0]==="pa"?tpw().pashtaWhere:tpw().yesivWhere};}
  if(!TSBY[sid])return null;
  if(step%2||signs.length<2){const q=where(sid,[id]);if(q)return q;}
  const c=pqOne(trSignWords(sid));if(!c)return where(sid,[id]);
  const f=shuffle(signs.filter(s=>s!==sid)).slice(0,3);
  /* on the first level only the esnachta is asked, so its foils come from ahead */
  while(f.length<2){const s=pqOne(TSIGN.filter(x=>!x.noAsk&&x.id!==sid)).id;if(f.indexOf(s)<0)f.push(s);}
  return pqMc([id],tpw().qName,()=>trBig(c.p,c.wi,false),trName(sid),f.map(trName),lang==="yi");
}

/* ---- binyanim ---- */
let PQBIN=null;
function pqBinWords(b){
  if(!PQBIN){PQBIN={};const seen={};
    BPOOL.forEach(x=>{if(!x||!x.b||!binUsable(x.t))return;const c=canonHe(x.t)+x.b;if(seen[c])return;seen[c]=1;(PQBIN[x.b]=PQBIN[x.b]||[]).push(x);});}
  return PQBIN[b]||[];
}
function pqAskBin(id,step){
  const b=id.slice(2),ws=pqBinWords(b);if(!ws.length)return null;
  const w=pqOne(ws),open=BIDS.filter((x,i)=>pathHas(rec,"binyan",BORDER.indexOf(x)));
  const others=open.filter(x=>x!==b);
  const flip=()=>{
    const mine=ws.map(x=>canonHe(x.t)),L=splitLetters(w.t).length,f=[];
    shuffle(BIDS.filter(x=>x!==b)).map(pqBinWords).forEach(l=>{
      const c=shuffle(l.filter(x=>mine.indexOf(canonHe(x.t))<0)).sort((p,q)=>Math.abs(splitLetters(p.t).length-L)-Math.abs(splitLetters(q.t).length-L))[0];
      if(c&&f.length<3&&f.indexOf(c.t)<0)f.push(c.t);});
    return pqMc([id],tr().bdrillF,pqWord(binName(b)),w.t,f,true);};
  if(others.length<1||step%2)return flip();
  return pqMc([id],tr().qBinyan,pqWord(w.t),binName(b),shuffle(others).slice(0,3).map(binName),true);
}

function pqMake(id,step){
  step=Math.max(0,step|0);
  try{
    if(/^w_/.test(id))return pqAskWord(id,step);
    if(/^r_/.test(id))return pqAskRoot(id,step);
    if(/^c_/.test(id))return pqAskCell(id,step);
    if(/^t_/.test(id))return pqAskTrop(id,step);
    if(/^b_/.test(id))return pqAskBin(id,step);
    if(id==="s_vav_hipuch")return pqAskFlip(id);
    return pqAskAffix(id,step);
  }catch(e){try{console.error("pqMake "+id,e);}catch(x){}return null;}
}

/* ---------- drawing one question ----------
   st holds what he has done with it: {sel:[], shown:false}. done(ok, ids) is
   called once, when it is settled; the card redraws itself through render(). */
function pqCard(q,st,done){
  const c=el("div","card pq");
  c.appendChild(el("div","q",q.say));
  if(q.head)c.appendChild(q.head());
  if(q.hint&&!st.shown)c.appendChild(el("div","note pq-hint",q.hint));
  const settle=()=>{st.shown=true;
    const a=st.sel.slice().sort((x,y)=>x-y),b=q.want.slice().sort((x,y)=>x-y);
    st.ok=a.length===b.length&&a.every((x,i)=>x===b[i]);done(st.ok,q.ids);};
  const cls=(i,on)=>st.shown?(q.want.indexOf(i)>=0?(st.sel.indexOf(i)>=0||q.want.length===1?"ok":"miss"):(st.sel.indexOf(i)>=0?"bad":"")):(st.sel.indexOf(i)>=0?on:"");
  if(q.k==="mc"||q.k==="find"){
    const box=el("div","opts"+(q.k==="mc"&&!q.heb?" col":""));
    q.opts.forEach((o,i)=>{const b=el("button","optbtn"+(q.heb?" pq-he":"")+(q.trop?" trw":""),o);b.type="button";
      const k=cls(i,"on");if(k)b.classList.add(k);
      if(st.shown)b.disabled=true;
      else b.onclick=()=>{if(q.k==="mc"){st.sel=[i];settle();}
        else{const at=st.sel.indexOf(i);if(at>=0)st.sel.splice(at,1);else st.sel.push(i);render();}};
      box.appendChild(b);});
    c.appendChild(box);
  }else if(q.k==="tap"){
    const row=el("div","tapword");
    q.L.forEach((ch,i)=>{const b=el("button","lt",ch);b.type="button";
      const k=cls(i,q.cls==="root"?"on":q.cls||"on");if(k)b.classList.add(k==="bad"?"bad2":k);
      if(st.shown)b.disabled=true;
      else b.onclick=()=>{const at=st.sel.indexOf(i);if(at>=0)st.sel.splice(at,1);else st.sel.push(i);
        /* one letter wanted, one letter tapped: no need to press Check as well */
        if(q.want.length===1&&st.sel.length===1){settle();return;}render();};
      row.appendChild(b);});
    c.appendChild(row);
  }else if(q.k==="line"){
    const m={};if(st.shown){q.want.forEach(i=>{m[i]="ok";});st.sel.forEach(i=>{if(q.want.indexOf(i)<0)m[i]="bad";});}
    c.appendChild(trLine(q.p,{cls:m,tap:st.shown?null:i=>{st.sel=[i];settle();}}));
    if(st.shown)c.appendChild(el("div","note",trRef(q.p)));
  }else if(q.k==="match"){
    pqMatchBody(c,q,st,done);
  }
  if(!st.shown&&(q.k==="find"||(q.k==="tap"&&q.want.length>1))){
    const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!st.sel.length;ck.onclick=settle;c.appendChild(ck);}
  if(st.shown&&!st.ok){
    if(q.k==="find"||q.k==="tap"||q.k==="line"){
      const t=q.k==="find"?q.want.map(i=>q.opts[i]).join(" · "):q.k==="tap"?q.want.map(i=>q.L[i]).join(""):trToks(q.p)[q.want[0]][0];
      c.appendChild(el("div","answ",pqL("דער ריכטיגער ענטפער: ","The answer: ")+t+(q.why?" · "+q.why:"")));
    }else if(q.why&&q.k==="mc")c.appendChild(el("div","answ",pqL("דער ריכטיגער ענטפער: ","The answer: ")+q.opts[q.want[0]]+" · "+q.why));
  }
  return c;
}
function pqMatchBody(c,q,st,done){
  if(!st.got){st.got={};st.bad={};st.a=null;}
  const g=el("div","pq-match");
  const col=(list,side)=>{const d=el("div");
    list.forEach(i=>{const b=el("button","optbtn"+(side==="a"?" pq-he":""),q.pairs[i][side]);b.type="button";
      if(st.got[i]){b.disabled=true;b.classList.add("ok");}
      else if(side==="a"){if(st.a===i)b.classList.add("on");b.onclick=()=>{st.a=i;st.no=null;render();};}
      else{if(st.no===i)b.classList.add("pq-no");
        b.disabled=st.a===null;
        b.onclick=()=>{
          if(st.a===i){st.got[i]=1;st.a=null;st.no=null;
            if(!st.bad[i])st.right=(st.right||0)+1;
            if(Object.keys(st.got).length===q.pairs.length){st.shown=true;st.ok=!Object.keys(st.bad).length;
              done(st.ok,q.ids,q.pairs.map((p,j)=>!st.bad[j]));return;}
            sGood();}
          else{st.bad[st.a]=1;st.no=i;sBad();}
          render();};}
      d.appendChild(b);});
    return d;};
  g.appendChild(col(q.left,"a"));g.appendChild(col(q.right,"b"));
  c.appendChild(g);
}
