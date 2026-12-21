"use strict";
/* ---------- binyanim ---------- */
let bMode="learn",bq=null,bIdx=0,bSel=null,bShown=false,bRight=0,bTotal=0,bHint=true;
/* which binyanim the drill is asking about, and therefore which buttons it
   shows - set by binQs, all of them until it has run */
let bKinds=BIDS.slice();
/* "Which binyan is this word in?" and "what does it mean?" were two tabs, so
   a boy did one or the other and never had to hold both at once. They are one
   drill now: naming the pattern and knowing what the pattern DOES are the
   same skill, and the queue alternates between them. */
function meanQs(){
  const q=[];
  BMEAN.forEach(g=>g.rows.forEach((r,i)=>q.push({kind:"mean",g:g,r:r,i:i})));
  const weak=[],done=[];
  /* This used to widen through mixFoils when fewer than three binyanim were
     chosen, which made a row from an unopened binyan the thing he was ASKED
     about. It is safe to stop: the options here are other rows of the SAME
     shoresh family, so the answer is a word or a meaning and never a binyan
     name - nothing goes degenerate when the set is small. */
  q.filter(x=>binPick.indexOf(x.r.b)>=0).forEach(x=>{
    const sk=rec&&rec.skills["b_"+x.r.b];(sk&&sk.m?done:weak).push(x);});
  const out=shuffle(weak).concat(shuffle(done));
  out.forEach((x,i)=>{x.flip=(i%2)===1;});
  return out;
}
/* Narrowing to one binyan made every answer the same answer - a boy reached
   mastery without reading a word. Focusing picks what he PRACTISES, never what
   the answer can be, so when fewer than three binyanim are chosen the drill
   mixes in words from the others. The chosen ones stay the majority. */
function mixFoils(want,all,keyOf){
  const kinds={};want.forEach(x=>kinds[keyOf(x)]=1);
  if(Object.keys(kinds).length>=3)return want;
  const rest=shuffle(all.filter(x=>!kinds[keyOf(x)]));
  return want.concat(rest.slice(0,Math.max(4,Math.ceil(want.length*0.8))));
}
/* THE SAME SHORESH IN TWO BINYONIM, SIDE BY SIDE - his call, 2026-12-15,
   after his screenshots: "It could be the whole style of the questions need
   to change." A boy hears the difference before he can name it, which is how
   the binyan cards already teach it (ער טוט / מען טוט צו אים), so this shape
   asks by the binyan's own GLOSS and never by its name.
   BOTH binyonim must be open. A pair is only a contrast if he has met both
   sides of it, and showing him a locked one is the very fault seq 342 fixed.
   THE SUPPLY IS THIN AND THE NUMBER IS WRITTEN HERE SO NOBODY OVERSELLS IT:
   measured through the program's own bank, 15 shoroshim in the whole program
   carry two binyonim at all, and at קל + נפעל - level 2, where most boys are
   - there are FOUR. So this is a shape the drill reaches for when it can, not
   the drill's new backbone. Widening it means adding pairs to the bank, which
   needs a binyan expert: that is i2, and he deferred it. */
function pairQs(){
  const by={};
  const add=w=>{if(w&&w.b&&w.t&&w.sh&&binUsable(w.t)&&binPick.indexOf(w.b)>=0)
    ((by[w.sh]=by[w.sh]||{})[w.b]=by[w.sh][w.b]||[]).push(w);};
  Object.keys(W).forEach(k=>add(W[k]));
  BPOOL.forEach(add);
  /* THE TWO WORDS MUST NOT BEGIN WITH THE SAME LETTER, and this guard is the
     whole reason the shape is safe to show. Walked on screen before it was
     added: נִבְנֶה against נִבְנְתָה, and the card called the first one קל.
     Both are true in the bank - נִבְנֶה is "we shall build" - but the program
     teaches that נִפְעַל wears a נוּ"ן in front (its own sign line says so),
     and a card showing a קל that wears one too teaches a boy that the sign
     does not mean what he was told. The guard is deliberately blind to binyan
     theory: it only asks whether the opening letter can tell the two apart.
     That is checkable; "is this pair clear for a boy" is a teaching judgement
     and would be me guessing at binyonim, which i2 says plainly not to do. */
  const head=t=>String(t).replace(/[\u0591-\u05C7]/g,"").charAt(0);
  const out=[];
  Object.keys(by).forEach(sh=>{
    const bins=Object.keys(by[sh]);
    for(let i=0;i<bins.length;i++)for(let j=i+1;j<bins.length;j++){
      const pa=by[sh][bins[i]],pb=by[sh][bins[j]];
      /* every crossing of the two lists, so a pair is dropped only when NO
         two of its words differ at the front - not when the first two happen
         to collide */
      const ok=[];
      pa.forEach(x=>pb.forEach(y=>{if(head(x.t)!==head(y.t))ok.push([x,y]);}));
      if(!ok.length)continue;
      out.push({kind:"pair",sh:sh,w:ok[(Math.random()*ok.length)|0].slice()});
    }});
  /* WHICH OF THE TWO IS ASKED ALTERNATES rather than being drawn at random.
     נִפְעַל carries an extra letter at the front, so it is nearly always the
     longer of the two - if the asked binyan were not balanced, "pick the
     longer one" would be right most of the time without reading anything.
     Alternating holds it at 50%, which is honestly the chance of a
     two-button question. Measured, not assumed - see the drills doc. */
  const o=shuffle(out);
  /* Alternate on LENGTH, not on which side of the pair is listed first:
     with three pairs open, i%2 asked the same side twice, and "pick the
     longer word" measured 57% at level 2 (2026-12-17). Asked-longer and
     asked-shorter now take turns, from a random start each build, so the
     expectation is exactly the 50% a two-button question is worth. */
  const blen=t=>String(t).replace(/[\u0591-\u05C7]/g,"").length;
  const start=Math.random()<.5;
  o.forEach((x,i)=>{const l0=blen(x.w[0].t),l1=blen(x.w[1].t);
    const wantLonger=((i%2)===0)===start;
    x.ask=(l0===l1)?(i%2):((l0>l1)===wantLonger?0:1);});
  return o;
}
function binNarrow(){return binPick.length<2;}
function binQs(want2){
  want2=want2||14;
  /* a word with no shoresh cannot show red letters, so it is only used when
     there is nothing better to ask */
  const withSh=BPOOL.filter(x=>x.sh), pool=withSh.length>=8?withSh:BPOOL;
  /* Balanced by binyan, not by word. Drawing words at random from a bank that
     is 28% קל made "always say קל" the best answer a boy could give without
     reading - 53% on his first day, when קל is the only binyan he has picked.
     The queue takes the same number from every binyan, weakest first inside
     each one, so what still needs work still comes first. */
  const byB={};pool.forEach(x=>{(byB[x.b]=byB[x.b]||[]).push(x);});
  let kinds=Object.keys(byB);
  /* Focusing picks what he PRACTISES, never what the answer can be - and the
     old >=4 floor had that backwards. A boy who has opened קל and נפעל has
     want.length 2, so the floor did not bite and kinds stayed at all SEVEN:
     he was shown seven buttons, and asked which word is in הִתְפַּעֵל, a binyan
     he has never met. His screenshots, 2026-12-15.
     THE RULE: the binyan that is the ANSWER is always one he has open. Foils
     may come from anywhere - a wrong answer he does not have to recognise
     costs him nothing - but the thing he is ASKED about is his. Two open is a
     two-button question and 50% is honestly its chance, which is i23's ruling
     for גוף און זמן, and the four-in-a-row mastery rule makes a coin flip
     1 in 16, not 1 in 2. */
  const want=kinds.filter(b=>binPick.indexOf(b)>=0);
  if(want.length)kinds=want;
  /* the button row is drawn from this same set - seven buttons with the
     answer only ever coming from four of them is a label on the answer */
  bKinds=kinds.slice();
  /* weakest first inside each binyan, so what still needs work still comes
     first - the balancing is across binyanim, not inside one */
  const fill=b=>{const w=[],d=[];
    byB[b].forEach(x=>{const sk=rec&&rec.skills["b_"+x.b];(sk&&sk.m?d:w).push(x);});
    return shuffle(w).concat(shuffle(d));};
  const lanes={};kinds.forEach(b=>{lanes[b]=fill(b);});
  /* Whole rounds only. Stopping part-way through a round - which is what
     taking the first 14 of an uneven queue did - hands the extra questions
     to whichever binyan has the most words, and קל has the most. */
  const per=Math.max(2,Math.round(want2/kinds.length));
  const out=[];
  for(let r=0;r<per;r++){
    shuffle(kinds.slice()).forEach(b=>{
      if(!lanes[b].length)lanes[b]=fill(b);
      const x=lanes[b].shift();if(x)out.push(x);
    });
  }
  /* flip every other one: the binyan on top, four words underneath.
     With only ONE binyan open the forward shape would be a single button, so
     every question takes the flipped shape instead - "which of these four
     words is קל" is a real question on his first day, and its foils being
     binyanim he has not met costs him nothing. */
  const only1=kinds.length<2;
  out.forEach((x,i)=>{x.kind="bin";x.flip=only1||((i%2)===1);});
  /* With a second binyan open the forward shape exists, so an unpairable
     word goes there rather than taking a padded flipped row. At one binyan
     open there is no forward shape to send it to - but the only unpairable
     word is התפעל, which cannot be the answer until התפעל is open. */
  if(!only1)out.forEach(x=>{if(x.flip&&!binFlipPairable(x))x.flip=false;});
  return out;
}
/* Can this word take the flipped shape without a padded row? A word the
   bank cannot match at its own length cannot, so it is asked FORWARD
   instead - "which binyan is this word" has no length axis at all, which is
   a better answer than padding the row and handing back the tell. */
function binFlipPairable(it){
  const blen=t=>String(t).replace(/[\u0591-\u05C7]/g,"").length;
  const L=blen(it.t);
  return BPOOL.some(x=>x.b!==it.b&&x.t!==it.t&&blen(x.t)===L);
}
function binFlipOpts(it){
  /* LENGTH FIRST, AND THE ROW NARROWS RATHER THAN PADS. Games' finding,
     2026-12-15, measured here before it was touched: with foils drawn at
     random from the other binyonim, "pick the shortest word" won 44.4% yi /
     45.0% en of a four-button row against a 25% chance - ON A BOY'S FIRST
     DAY, which is the worst place for it. The reason is not subtle: at one
     binyan open the answer is always קל, and a קל word is short (בָּרָא,
     יָשַׁב) while נפעל, הפעיל, הופעל and התפעל each carry a letter in front.
     Matching foils to the NEAREST length is not enough - Games measured that
     at 41.2% - because a three-letter word is almost certainly קל and the
     bank holds no three-letter foil to stand beside it. Only an EXACT match
     kills it, and where the bank cannot supply four of a length the honest
     answer is a shorter row, not a padded one: a padded row is where the
     tell comes back. Two open is a two-button question and 50% is its
     chance, which is i23's ruling.
     Supply, measured: of 29 BPOOL words, 28 have four or more same-length
     foils. The one that does not is וַיִּתְהַלֵּךְ (התפעל, six letters, zero
     foils), and it can only be asked once התפעל is open at all. */
  const blen=t=>String(t).replace(/[\u0591-\u05C7]/g,"").length;
  const mine=it.t, L=blen(mine);
  const others=BPOOL.filter(x=>x.b!==it.b&&x.t!==mine);
  const seen={};seen[mine]=1;
  const opts=[it];
  shuffle(others.filter(x=>blen(x.t)===L)).forEach(o=>{
    if(seen[o.t]||opts.length>=4)return;seen[o.t]=1;opts.push(o);});
  /* The only fallback, and it is for a word the bank cannot pair at all: a
     one-button question is not a question, so that card takes foils of any
     length rather than not being asked. One word in 29. */
  if(opts.length<2)shuffle(others).forEach(o=>{
    if(seen[o.t]||opts.length>=4)return;seen[o.t]=1;opts.push(o);});
  return shuffle(opts);
}
function buildBq(){
  /* binPick starts out holding ALL seven binyanim, and only the level picker
     narrowed it - so חזרה asked about נפעל and הפעיל to a boy who had opened
     nothing but קל. The pool is re-derived from his levels every build. */
  syncBinPick();
  const A=binQs(14), B=meanQs().slice(0,7), C=pairQs().slice(0,5);
  /* two "which binyan", one "what does it mean", one pair - so he never
     settles into answering one shape on autopilot. C is often empty (no pair
     among the binyonim he has open, and never any at level 1), and the weave
     simply skips it then. */
  const out=[];let i=0,j=0,k=0;
  while(i<A.length||j<B.length||k<C.length){
    if(i<A.length)out.push(A[i++]);
    if(i<A.length)out.push(A[i++]);
    if(j<B.length)out.push(B[j++]);
    if(k<C.length)out.push(C[k++]);
  }
  bq=qFit(out,bLvl.length);
  bIdx=0;bSel=null;bShown=false;bRight=0;bTotal=0;
}
function viewBinyan(){
  host.appendChild(sectionBand(4,undefined,tr().whybinyan+" "+(lang==="yi"
    ?"מיר לערנען איין בנין אויף אַ מאָל: מאַסטער אים, און דער ווייטערדיקער לעוועל עפֿנט זיך. די פאַרב זאָגט ווער עס באַקומט די פּעולה — ראָז: ער טוט. בלוי: מען טוט צו אים. טערקיז: ער טוט צו זיך."
    :"One binyan at a time: master it and the next level opens. The color says who the action lands on - pink: he does it. Indigo: it is done to him. Teal: he does it to himself.")));
  const mb=el("div","scopebar");mb.style.marginTop="14px";
  [["learn",tr().blist],["drill",tr().testBtn]].forEach(m=>{
    const b=el("button","pbtn",m[1]);b.type="button";
    b.setAttribute("aria-pressed",bMode===m[0]?"true":"false");
    b.onclick=()=>{bMode=m[0];if(m[0]==="drill")buildBq();render();};mb.appendChild(b);});
  host.appendChild(mb);
  if(bMode==="drill"){
    const dr=el("div","chiprow");
    dr.appendChild(el("span","chiplab",tr().diff));
    [[true,tr().withred],[false,tr().without]].forEach(o=>{
      const b=el("button","pbtn",o[1]);b.type="button";
      b.setAttribute("aria-pressed",bHint===o[0]?"true":"false");
      b.onclick=()=>{bHint=o[0];render();};dr.appendChild(b);});
    host.appendChild(dr);
  }
  if(bMode!=="learn"){
    levelPicker(BSETS,bLvl,bIdsOf,()=>{lsSet("bsel",bLvl);syncBinPick();buildBq();});
    if(syncBinPick())buildBq();
    itemChips(BINYANIM.filter(b=>binPick.indexOf(b.id)>=0)
      .map(b=>({t:b.he,id:"b_"+b.id,tip:b.formula})));
    if(binNarrow())host.appendChild(whyNote("binnarrow",lang==="yi"
      ?"מיט בלויז איין בנין פרעגן מיר נישט ״וועלכער בנין?״ — עס איז דאָ נאָר איין ענטפער. ביז דו עפנסט דעם צווייטן, פרעגן מיר וועלכער וואָרט עס איז אין דעם בנין."
      :"With only one binyan open we do not ask \"which binyan?\" - there would be one answer. Until you open the second, we ask which word is in the binyan."));
  }
  if(bMode==="learn")binyanLearn();else binyanDrill();
}
function binyanLearn(){
  /* This used to drop a seven-row table and seven dense cards on the screen at
     once. Now the table is one fold, each binyan is its own fold, and the
     shoresh-across-the-binyanim list is a fold of its own at the bottom. */
  /* The reference strips are not binyanim, so they stay out of the three
     role colours - slate says "look this up", the colours say "learn me". */
  const BREF=REFBAND;
  const BREF2={};for(const k in REFBAND)BREF2[k]=REFBAND[k];
  BREF2.icon="M10 2h4v5h-4V2zm1 6h2v4h4v3h-2v-1H7v1H5v-3h6V8zM3 17h4v5H3v-5zm7 0h4v5h-4v-5zm7 0h4v5h-4v-5z";
  host.appendChild(fold("bl_tbl",lang==="yi"?"אַלע זיבן אויף איין בליק":"All seven at a glance","",box=>{
    const sc=el("div","scrollx");
    const tb=document.createElement("table");tb.className="tbl";
    const hr=document.createElement("tr");
    ["בִּנְיָן","עָבָר","הֹוֶה","עָתִיד"].forEach(h=>{const th=document.createElement("th");th.textContent=h;hr.appendChild(th);});
    tb.appendChild(hr);
    BINYANIM.forEach(b=>{const r=document.createElement("tr");
      [b.he,b.avar,b.hove,b.asid].forEach((v,i2)=>{const td=document.createElement("td");td.textContent=v;
        if(i2===0)td.style.fontWeight="700";else td.style.color="var(--root)";r.appendChild(td);});
      tb.appendChild(r);});
    sc.appendChild(tb);box.appendChild(sc);
  },false,BREF));

  /* Seven white strips, one under the other, told a boy nothing about which
     is which. The colour now carries the one thing that groups them: who the
     פעולה happens to. קל פיעל הפעיל - he does it. נפעל פועל הופעל - it is done
     to him. התפעל - he does it to himself. The pairs line up by eye. */
  const BROLE={
    a:{g:"linear-gradient(135deg,#F5166F,#FF7FAE)",ink2:"#A50E4A",ink3:"#FFC4DA",
       tint:"rgba(245,22,111,.18)",wash:"rgba(245,22,111,.13)",edge:"rgba(245,22,111,.32)",
       icon:"M4 11h11.2l-4.6-4.6L12 5l7 7-7 7-1.4-1.4 4.6-4.6H4z",
       he:"ער טוט",en:"he does it"},
    p:{g:"linear-gradient(135deg,#4F5BD5,#92A0FF)",ink2:"#333C97",ink3:"#C3CAFF",
       tint:"rgba(79,91,213,.18)",wash:"rgba(79,91,213,.13)",edge:"rgba(79,91,213,.32)",
       icon:"M20 11H8.8l4.6-4.6L12 5l-7 7 7 7 1.4-1.4L8.8 13H20z",
       he:"מען טוט צו אים",en:"it is done to him"},
    r:{g:"linear-gradient(135deg,#0E9488,#35D6C2)",ink2:"#09635B",ink3:"#9FEDE2",
       tint:"rgba(14,148,136,.18)",wash:"rgba(14,148,136,.13)",edge:"rgba(14,148,136,.32)",
       icon:"M12 4V1L7.5 5.5 12 10V7a5 5 0 11-5 5H5a7 7 0 107-7z",
       he:"ער טוט צו זיך",en:"he does it to himself"}};
  const ROLEOF={"קל":"a","פיעל":"a","הפעיל":"a","נפעל":"p","פועל":"p","הופעל":"p","התפעל":"r"};
  /* Same ladder as the words and the shoroshim: one binyan is open, and the
     next one unlocks when this one is mastered. The drills already read this
     cap through levelPicker; the learn board used to ignore it and hand a boy
     all seven at once, which is what made the levels look like they were not
     there at all. */
  const bcap=unlockedUpTo(BSETS,bIdsOf);
  /* The standing line, where it cannot be missed: the meanings on these
     cards are what a binyan usually does, never how to recognise it. */
  {const sl=el("div","note");
   sl.style.cssText="margin:10px 0;padding:10px 12px;border-radius:10px;border:2px solid var(--accent);font-weight:700;"+
     (lang==="yi"?"direction:rtl;text-align:right":"direction:ltr;text-align:left;font-family:var(--f-en)");
   if(lang==="yi")sl.textContent=BMEANLINE.yi;else sl.innerHTML=hebIsolate(BMEANLINE.en);
   host.appendChild(sl);}
  const bgrid=el("div","bgrid");
  BINYANIM.forEach(b=>{
    const d=rec&&rec.skills["b_"+b.id];
    const role=BROLE[ROLEOF[b.id]||"a"];
    const li=BORDER.indexOf(b.id), lk=li>=0&&li>bcap;
    const head=el("span","foldg");
    const nm=el("span","foldt",b.he);head.appendChild(nm);
    const gl=el("span","gl");
    gl.appendChild(el("b","lvn",(lang==="yi"?"לעוועל ":"Level ")+(li+1)));
    if(!lk)gl.appendChild(document.createTextNode(" \u00b7 "+(lang==="yi"?(b.hfyi||b.fyi):(b.hefyi||b.efyi))));
    else{
      /* A locked binyan used to show a padlock and a level number and nothing
         else, so a boy looking for it could not tell whether he was in the
         wrong place or simply not up to it yet. */
      const pv=BINYANIM.filter(x=>x.id===BORDER[li-1])[0];
      gl.appendChild(document.createTextNode(" \u00b7 "+(pv
        ?(lang==="yi"?"עפנט זיך נאָך "+pv.he:"opens after "+pv.he)
        :(lang==="yi"?"נאָך נישט אָפן":"not open yet"))));
    }
    head.appendChild(gl);
    const tag=lk?"":(d&&d.m?tr().mastered:(d&&d.a?d.c+"/"+d.a:""));
    const tile=fold("bl_"+b.id,head,tag,c=>{
      /* The card used to say one idea three times: the fold header carried the
         meaning, a bold line under it carried the role sentence, and a "what it
         means" row carried the meaning again. The bold line and that row are
         gone. What is left is the formula and what it means, which is the only
         pairing a boy cannot work out for himself. The role still colours the
         card; it just no longer narrates itself. */
      const fx=el("div","formula");
      fx.appendChild(el("span","fheb",b.formula));
      /* The second line the stylesheet was always built for - .formula is a
         column with a gap and there is a .fyi rule and an [dir="ltr"] .fyi
         rule - and the one line that appends it had never been written. */
      fx.appendChild(el("span","fyi",lang==="yi"?b.fyi:b.efyi));
      /* Drills' finding, 2026-12-17: "hifil = causative" was taught as a
         definition, and a melamed reasoned - correctly, from what he was
         taught - that הִגִּיד cannot be hifil because nobody is caused to do
         anything. The meaning is what a binyan USUALLY does; the shape is how
         you know it. So פיעל and הפעיל say so on the card itself. */
      if(b.hy){const hg=el("span","fyi");
        if(lang==="yi")hg.textContent=b.hy;else hg.innerHTML=hebIsolate(b.he2);
        hg.style.fontWeight="700";fx.appendChild(hg);}
      c.appendChild(fx);
      /* .lhbox is direction:rtl with the Hebrew font and its accent border on
         the inline start, so an English sentence landed right-aligned with its
         full stop flipped to the left and the border curling down the wrong
         side. .lhbox.en has existed since i6; this row never asked for it.
         English goes through hebIsolate too, because התפעל's sign line has
         loshon kodesh inside an English sentence. */
      const row=(k,v,cls)=>{const w=el("div");w.style.marginTop="8px";
        w.appendChild(el("div","k2",k));
        let bx;
        if(cls||lang==="yi"){bx=el("div",cls||"lhbox",v);}
        else{bx=el("div","lhbox en");bx.innerHTML=hebIsolate(v);}
        w.appendChild(bx);c.appendChild(w);};
      row(tr().bsign,lang==="yi"?(b.signy||b.sign):(b.signe||b.sign));
      const ex=el("div");ex.style.cssText="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;direction:"+(lang==="yi"?"rtl":"ltr");
      b.ex.forEach(e=>{const p2=el("span","chip",e);p2.style.fontSize="1.05rem";ex.appendChild(p2);});
      const exl=el("div","k2",tr().bex);exl.style.marginTop="12px";c.appendChild(exl);c.appendChild(ex);
    },false,role);
    /* התפעל has no partner in the pair column, so instead of leaving a hole
       beside it, it takes the whole width and reads as the odd one out. */
    if(ROLEOF[b.id]==="r")tile.classList.add("solo");
    if(lk){
      tile.open=false;tile.classList.add("shut");
      const ic=tile.querySelector(".fi");
      if(ic){ic.innerHTML="";ic.appendChild(svg(P_LOCK));}
      const sm=tile.querySelector("summary");
      if(sm)sm.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();},true);
      tile.addEventListener("toggle",()=>{if(tile.open)tile.open=false;});
    }
    bgrid.appendChild(tile);
  });
  host.appendChild(bgrid);

  host.appendChild(fold("bl_one",tr().oneroot,"",box=>{
    box.appendChild(whyNote("oneroothint",tr().oneroothint));
    const cg=el("div","btab");
    BMEAN.forEach(grp=>{
      const c=el("div","card");c.style.padding="14px";
      const h=el("div",null,tr().shoresh+" "+shTxt(grp.sh));
      h.style.cssText="font-family:var(--f-heb);font-size:1.2rem;font-weight:700;direction:rtl;color:var(--root);margin-bottom:8px";
      c.appendChild(h);
      grp.rows.forEach(r=>{
        const line=el("div");
        line.style.cssText="display:flex;gap:10px;align-items:baseline;padding:6px 0;border-top:1px solid var(--line);direction:rtl;flex-wrap:wrap";
        const t=el("div",null,r.t);
        t.style.cssText="font-family:var(--f-heb);font-size:1.45rem;font-weight:700;min-width:4.5em";
        line.appendChild(t);
        const bb=el("span","chip",r.b);bb.style.fontSize=".85rem";line.appendChild(bb);
        const m=el("div",null,lang==="yi"?r.yi:r.en);
        m.style.cssText="flex:1 1 8em;min-width:0;font-family:"+(lang==="yi"?"var(--f-heb)":"var(--f-en)")+";font-size:"+(lang==="yi"?"1.02rem":".9rem")+";direction:"+(lang==="yi"?"rtl":"ltr");
        line.appendChild(m);
        c.appendChild(line);});
      cg.appendChild(c);});
    box.appendChild(cg);
  },false,BREF2));
}
function bCardMean(c,it){
  if(it.flip){
    /* the meaning on top, and which word of the family says it */
    c.appendChild(el("div","q",tr().qMeanF));
    const askT=lang==="yi"?it.r.yi:it.r.en;
    const bigm=el("div","bigword",askT);
    bigm.style.cssText="font-family:"+(lang==="yi"?"var(--f-heb)":"var(--f-en)")+
      ";direction:"+(lang==="yi"?"rtl":"ltr")+";font-size:"+askSize(askT)+";line-height:1.5";
    c.appendChild(bigm);
    const sub2=el("div","note");sub2.style.textAlign="center";
    sub2.textContent=tr().shoresh+" "+shTxt(it.g.sh);c.appendChild(sub2);
    const box2=el("div","opts col");
    it.g.rows.forEach((o,oi)=>{
      const btn=el("button","optbtn");btn.type="button";
      const w=el("span");w.style.cssText="font-family:var(--f-heb);font-size:1.45rem;direction:rtl";
      w.appendChild(formSpans(o.t,it.g.sh,true));btn.appendChild(w);
      if(bShown){btn.disabled=true;
        if(oi===it.i)btn.classList.add("ok");else if(bSel===oi)btn.classList.add("bad");}
      else{if(bSel===oi)btn.classList.add("on");btn.onclick=()=>{bSel=oi;render();};}
      box2.appendChild(btn);});
    c.appendChild(box2);
  }else{
  c.appendChild(el("div","q",tr().qMean));
  const big=el("div","bigword");
  big.appendChild(formSpans(it.r.t,it.g.sh,true));
  c.appendChild(big);
  const sub=el("div","note");sub.style.textAlign="center";sub.textContent=tr().shoresh+" "+shTxt(it.g.sh);c.appendChild(sub);
  const box=el("div","opts col");
  it.g.rows.forEach((o,oi)=>{
    const btn=el("button","optbtn",lang==="yi"?o.yi:o.en);btn.type="button";
    btn.style.cssText+=";width:100%;font-family:"+(lang==="yi"?"var(--f-heb)":"var(--f-en)")+";font-size:1rem;text-align:"+(lang==="yi"?"right":"left")+";direction:"+(lang==="yi"?"rtl":"ltr");
    if(bShown){btn.disabled=true;
      if(oi===it.i)btn.classList.add("ok");else if(bSel===oi)btn.classList.add("bad");}
    else{if(bSel===oi)btn.classList.add("on");btn.onclick=()=>{bSel=oi;render();};}
    box.appendChild(btn);});
  c.appendChild(box);
  }
}
function binyanDrill(){
  if(!bq)buildBq();
  const pr=el("div","prog");const b=el("i");b.style.width=(100*bIdx/bq.length)+"%";pr.appendChild(b);host.appendChild(pr);
  const meta=el("div","pmeta");
  meta.appendChild(el("span",null,Math.min(bIdx+1,bq.length)+" "+tr().of+" "+bq.length));
  meta.appendChild(el("span",null,bRight+"/"+bTotal+" "+tr().right));
  host.appendChild(meta);
  if(bIdx>=bq.length){
    (function(){ if(revPlan){ revR+=bRight; revT+=bTotal;
      if(revMore()){ host.appendChild(finishCard("bq",bRight,bTotal,()=>{revNext();},revNextLabel())); return; }
      const R=revR,T=revT; revPlan=null;revAt=-1;
      host.appendChild(finishCard("bq",R,T,()=>{revStart();})); return; }
      host.appendChild(finishCard("bq",bRight,bTotal,()=>{buildBq();render();})); })();return;}
  const it=bq[bIdx],c=el("div","card");
  const mn=it.kind==="mean";
  if(mn){bCardMean(c,it);}
  else if(it.kind==="pair"){
    /* One shoresh, two binyonim, and the question is the binyan's own sense
       rather than its name. The two words ARE the options - no foils, because
       the contrast is the whole lesson and a third word from somewhere else
       would only blur it. */
    const asked=it.w[it.ask],bnp=BINYANIM.filter(x=>x.id===asked.b)[0];
    if(!it.opts)it.opts=shuffle(it.w.slice());
    c.appendChild(el("div","q",tr().bpair));
    const gl=el("div","bigword",bnp?(lang==="yi"?bnp.fyi:bnp.efyi):"");
    gl.style.cssText="direction:"+(lang==="yi"?"rtl":"ltr")+";font-size:1.5rem";
    c.appendChild(gl);
    const shl=el("div","note",tr().bpairsh+" — "+shTxt(it.sh));
    shl.style.textAlign="center";c.appendChild(shl);
    const boxp=el("div","opts col");
    it.opts.forEach(o=>{
      const btn=el("button","optbtn");btn.type="button";
      const wsp=el("span");wsp.style.cssText="font-family:var(--f-heb);font-size:1.45rem;direction:rtl";
      wsp.appendChild(formSpans(o.t,o.sh,bHint||bShown));btn.appendChild(wsp);
      if(bShown){btn.disabled=true;
        if(o.t===asked.t)btn.classList.add("ok");else if(bSel===o.t)btn.classList.add("bad");}
      else{if(bSel===o.t)btn.classList.add("on");btn.onclick=()=>{bSel=o.t;render();};}
      boxp.appendChild(btn);});
    c.appendChild(boxp);
  }
  else if(it.flip){
    /* the binyan on top, and which of four words is in it */
    if(!it.opts)it.opts=binFlipOpts(it);
    const bn0=BINYANIM.filter(x=>x.id===it.b)[0];
    c.appendChild(el("div","q",tr().bdrillF));
    const bigb=el("div","bigword",bn0?bn0.he:it.b);
    bigb.style.cssText="direction:rtl;font-family:var(--f-heb)";
    c.appendChild(bigb);
    /* a plain line, not a bordered box - boxed, it read as a fifth option */
    /* the formula line under the binyan is gone - his board, 2026-12-21:
       הִפְעִיל is only USUALLY causing, and a line under the name read as the
       definition */
    const box=el("div","opts col");
    it.opts.forEach(o=>{
      const btn=el("button","optbtn");btn.type="button";
      const w=el("span");w.style.cssText="font-family:var(--f-heb);font-size:1.45rem;direction:rtl";
      w.appendChild(formSpans(o.t,o.sh,bHint||bShown));btn.appendChild(w);
      if(bShown){btn.disabled=true;
        if(o.t===it.t)btn.classList.add("ok");else if(bSel===o.t)btn.classList.add("bad");}
      else{if(bSel===o.t)btn.classList.add("on");btn.onclick=()=>{bSel=o.t;render();};}
      box.appendChild(btn);});
    c.appendChild(box);
  }else{
  c.appendChild(el("div","q",tr().bdrill));
  const big=el("div","bigword");
  big.appendChild(formSpans(it.t,it.sh,bHint||bShown));
  c.appendChild(big);
  const sub=el("div","note");sub.style.textAlign="center";sub.textContent=bShown?("שורש "+shTxt(it.sh)):"";c.appendChild(sub);
  const box=el("div","opts");
  const shown=BINYANIM.filter(bn=>bKinds.indexOf(bn.id)>=0);
  (shown.length>=2?shown:BINYANIM).forEach(bn=>{
    const btn=el("button","optbtn",bn.he);btn.type="button";
    if(bShown){btn.disabled=true;
      if(bn.id===it.b)btn.classList.add("ok");else if(bSel===bn.id)btn.classList.add("bad");}
    else{if(bSel===bn.id)btn.classList.add("on");btn.onclick=()=>{bSel=bn.id;render();};}
    box.appendChild(btn);});
  c.appendChild(box);
  }
  if(!bShown){
    const ck=el("button","btn",tr().check);ck.type="button";
    ck.disabled=mn?(bSel==null):!bSel;
    ck.onclick=()=>{const ok=mn?(bSel===it.i)
        :it.kind==="pair"?(bSel===it.w[it.ask].t)
        :(it.flip?(bSel===it.t):(bSel===it.b));
      bShown=true;bTotal++;if(ok)bRight++;
      if(mn)mark(["b_"+it.r.b],ok);
      else if(it.kind==="pair")mark(["b_"+it.w[it.ask].b],ok,false,bHint);
      else mark(["b_"+it.b],ok,false,bHint);
      render();};
    c.appendChild(ck);
  } else {
    /* the binyan's sense with THIS word's verb in it, so he sees what the word
       actually means and not only what the pattern does */
    if(mn){
      const bn2=BINYANIM.filter(x=>x.id===it.r.b)[0];
      if(bn2)c.appendChild(el("div","help "+lang,
        bn2.he+" — "+(lang==="yi"?bn2.fyi:bn2.en)));
    }else if(it.kind==="pair"){
      /* BOTH sides are named afterwards, not only the one he was asked. The
         contrast is the lesson, so he should leave the card knowing which
         word was which - telling him only about the right answer teaches him
         half of it. */
      it.w.forEach(o=>{const bo=BINYANIM.filter(x=>x.id===o.b)[0];
        if(bo)c.appendChild(el("div","help "+lang,
          o.t+" — "+bo.he+" — "+(lang==="yi"?bo.fyi:bo.efyi)));});
    }else{
      /* what THIS word means and what shows its binyan - not the binyan's
         usual sense glued to the word's own (that read "Usually causing - and
         he made a separation"). His board, 2026-12-21. */
      const bn=BINYANIM.filter(x=>x.id===it.b)[0];
      const hl=el("div","help "+lang);
      const mean=(lang==="yi"?it.yi:it.en)||"";
      const head=it.t+(mean?" — "+mean:"");
      const tail=(lang==="yi"?"שורש ":"Shoresh ")+shTxt(it.sh)+" · "+bn.he;
      if(lang==="yi")hl.textContent=head+". "+tail+".";else hl.innerHTML=hebIsolate(head+". "+tail+".");
      c.appendChild(hl);
      const sg=lang==="yi"?bn.signy:bn.signe;
      if(sg){const s2=el("div","note");
        s2.style.cssText=lang==="yi"?"direction:rtl;text-align:right":"direction:ltr;text-align:left;font-family:var(--f-en)";
        if(lang==="yi")s2.textContent=(lang==="yi"?"דער סימן: ":"")+sg;else s2.innerHTML=hebIsolate("The sign: "+sg);
        c.appendChild(s2);}
    }
    const nx=el("button","btn",tr().next);nx.type="button";nx.style.marginTop="12px";
    nx.onclick=()=>{bIdx++;bSel=null;bShown=false;render();};
    c.appendChild(nx);}
  host.appendChild(c);
}

