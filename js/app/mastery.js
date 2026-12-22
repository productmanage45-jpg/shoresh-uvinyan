"use strict";
/* ---------- VIEW 3: mastery ---------- */
function ring(frac,done,size){
  const r=15,C=2*Math.PI*r,off=C*(1-Math.max(0,Math.min(1,frac))),W=size||38;
  return '<svg viewBox="0 0 40 40" width="'+W+'" height="'+W+'" aria-hidden="true">'+
   '<circle cx="20" cy="20" r="'+r+'" fill="none" stroke="var(--line)" stroke-width="4"/>'+
   '<circle cx="20" cy="20" r="'+r+'" fill="none" stroke="'+(done?"var(--good)":"var(--accent)")+'" stroke-width="4" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 20 20)"/>'+
   (done?'<path d="M13 20.5 l5 5 l9 -11" fill="none" stroke="var(--good)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>':'')+'</svg>';
}
function viewMastery(){
  host.appendChild(sectionBand(6));
  host.appendChild(learnerBar());
  if(!rec){host.appendChild(el("div","note",tr().nolearner));return;}
  const sum=el("div","card");sum.style.marginTop="14px";
  const m=SKILLS.filter(s=>rec.skills[s.id]&&rec.skills[s.id].m).length;
  const f=el("div","facts");
  let ip=0,nz=0;
  SKILLS.forEach(s=>{const d=rec.skills[s.id];if(!d)return;
    if(d.m)return; if(d.a>0)ip++; else nz++;});
  [[tr().mastered,m+" / "+SKILLS.length],[tr().inprog,String(ip)],
   [tr().notyet,String(nz)]].forEach(x=>{
    const d=el("div","fact");d.appendChild(el("div","k",x[0]));d.appendChild(el("div","v",x[1]));f.appendChild(d);});
  sum.appendChild(f);
  sum.appendChild(whyNote("masterhint",tr().masterhint));
  host.appendChild(sum);

  const br=el("div","chiprow");
  const sk=streakChip(true);if(sk)br.appendChild(sk);
  const pb=el("span","streak big");pb.style.background="var(--accent-soft)";pb.style.color="var(--accent)";
  pb.appendChild(svg(P_TROPHY));
  pb.appendChild(document.createTextNode((rec.bestStreak||0)+" "+tr().stBest));
  br.appendChild(pb);
  host.appendChild(br);

  const rp=el("div","chiprow");
  const rpb=el("button","pbtn",tr().report);rpb.type="button";
  rpb.onclick=()=>{subView="report";render();try{window.scrollTo({top:0});}catch(e){}};
  rp.appendChild(rpb);host.appendChild(rp);

  /* the folds are built here but laid out by FORDER below, so that reading
     down this screen follows the same order as the tabs across the top */
  const FD=[];
  /* this one answers to no tab, so it carries its own mark: come back round */
  /* #E2366F put this tile the same colour as בנינים - measured 3.3 apart,
     which is no difference at all. It answers to no tab, so it is the one
     neutral on the screen and says so. */
  const BWEAK={g:"linear-gradient(135deg,#5A6377,#8A93A8)",
    icon:"M12 4V1L7.5 5.5 12 10V7a5 5 0 11-5 5H5a7 7 0 107-7z",
    ink2:"#3C4454",ink3:"#C7CEDD",tint:"rgba(90,99,119,.18)",
    wash:"rgba(90,99,119,.11)",edge:"rgba(90,99,119,.28)"};
  const weak=SKILLS.filter(sk=>{const d=rec.skills[sk.id];return d&&d.a>0&&d.c<d.a&&!d.m;})
    .map(sk=>({sk:sk,d:rec.skills[sk.id]}))
    .sort((x,y)=>(x.d.c/x.d.a)-(y.d.c/y.d.a)).slice(0,40);
  /* a heap of chips does not tell a melamed WHICH of the five is shaky, so
     they stand under their own topic, the same as everywhere else */
  const wSec={};
  weak.forEach(x=>{const k=x.sk.cat||"grammar";(wSec[k]=wSec[k]||[]).push(x);});
  FD.push(fold("weak",tr().weakTitle,weak.length?String(weak.length):"",box=>{
    if(!weak.length){box.appendChild(el("div","note",tr().weakNone));return;}
    box.appendChild(whyNote("weakHint",tr().weakHint));
    const LB=CATLAB();
    Object.keys(wSec).forEach(k=>{
      const h3=el("div","k2",(LB[k]||k)+"  \u00b7  "+wSec[k].length);
      h3.style.marginTop="10px";box.appendChild(h3);
      const wr=el("div","chiprow");
      wSec[k].forEach(x=>{
        /* On the English side the score used to be dragged to the wrong end of
           a label that finishes in loshon kodesh - "Binyan 5/7 הפעיל". It is
           its own bidi island now, so it stays where it was written. */
        const c=pill(skillLabel(x.sk)+"  ");
        const sc=el("span",null,x.d.c+"/"+x.d.a);
        sc.style.cssText="direction:ltr;unicode-bidi:isolate";
        c.appendChild(sc);
        c.style.background="var(--bad-bg)";c.style.color="var(--bad)";
        wr.appendChild(c);});
      box.appendChild(wr);});
  },true,BWEAK));

  FD.push(fold("badges",tr().badges,medCount(rec)+" / "+MEDALS.length,box=>{
    box.appendChild(badgeWall());
  },false,6));

  const rowFor=(s2,box)=>{
    const d=rec.skills[s2.id]||{a:0,c:0,st:0,m:false};
    const row=el("div","card");
    row.style.cssText="display:flex;align-items:center;gap:10px;padding:7px 12px;margin-top:6px";
    const rg=el("div");rg.style.cssText="flex:0 0 auto;display:flex";rg.innerHTML=ring(d.m?1:Math.min(d.st,4)/4,d.m,30);row.appendChild(rg);
    const mid=el("div");mid.style.cssText="flex:1 1 auto;min-width:0";
    const t=el("div",null,lang==="yi"?s2.he:s2.en);
    t.style.cssText="font-family:"+(lang==="yi"?"var(--f-heb)":"var(--f-en)")+";font-size:.97rem;font-weight:600;line-height:1.35;direction:"+(lang==="yi"?"rtl":"ltr");
    mid.appendChild(t);
    const st=el("div","note",d.m?tr().mastered:(d.a?tr().learning+" · "+d.c+"/"+d.a:tr().notstarted));
    st.style.fontSize=".78rem";mid.appendChild(st);
    row.appendChild(mid);
    if(!d.m&&d.a){const dots=el("div");dots.style.cssText="display:flex;gap:4px";
      for(let i=0;i<4;i++){const o=el("span");o.style.cssText="width:7px;height:7px;border-radius:50%;background:"+(i<d.st?"var(--accent)":"var(--line)");dots.appendChild(o);}
      row.appendChild(dots);}
    box.appendChild(row);
  };
  const section=(cat,title,band)=>{
    const list=SKILLS.filter(s2=>s2.cat===cat);
    if(!list.length)return;
    const done=list.filter(s2=>rec.skills[s2.id]&&rec.skills[s2.id].m).length;
    FD.push(fold("c_"+cat,title,done+" / "+list.length,box=>{
      list.sort((x,y)=>{const A=rec.skills[x.id]||{},B=rec.skills[y.id]||{};
        const ra=A.m?2:(A.a?1:0),rb=B.m?2:(B.a?1:0);return ra-rb;})
        .forEach(s2=>rowFor(s2,box));
    },false,band));
  };
  section("shimush",tr().secShimush,7);   /* taught in כללים */
  section("shoresh",tr().secShoresh,2);
  /* גוף און זמן and the 36 cards were two tiles of one subject, in one colour,
     under one icon - no wash is going to tell those apart, and it should not
     have to. They are one tile, the way the tab across the top is one tab. */

  const wdone=allWords().filter(w=>{const d=rec.skills["w_"+w.k];return d&&d.m;}).length;
  FD.push(fold("words",tr().secWords,wdone+" / "+allWords().length,wbox=>{
  wbox.appendChild(whyNote("wordhint2",tr().wordhint));
  const wb=el("div");
  wb.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px;margin-top:10px";
  VSETS.forEach(st=>{
    const c=el("div","card");c.style.padding="12px";
    const h=el("div",null,lang==="yi"?st.he:st.en);
    h.style.cssText="font-family:var(--f-heb);font-weight:700;direction:rtl;text-align:right;margin-bottom:8px;font-size:1rem";
    c.appendChild(h);
    const row=el("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:5px;direction:rtl";
    st.words.forEach(w=>{
      const d=(rec.skills["w_"+w.k])||{a:0,st:0,m:false};
      const chip=el("span",null,w.t);
      const bg=d.m?"var(--good-bg)":(d.a?"var(--accent-soft)":"var(--panel2)");
      const bd=d.m?"var(--good)":(d.a?"var(--accent)":"var(--line)");
      const fg=d.m?"var(--good)":(d.a?"var(--accent)":"var(--muted)");
      chip.style.cssText="font-family:var(--f-heb);font-size:1.05rem;font-weight:700;background:"+bg+";border:1px solid "+bd+";color:"+fg+";border-radius:7px;padding:3px 9px;direction:rtl";
      chip.title=teitch(w);
      row.appendChild(chip);});
    c.appendChild(row);wb.appendChild(c);});
  wbox.appendChild(wb);
  },false,1));

  /* the same board the words get, so it is plain what sits in each level */
  function levelBoard(key,title,hint,sets,band){
    let done=0,all=0;
    sets.forEach(st=>st.items.forEach(it=>{all++;
      const d=rec.skills[it.id];if(d&&d.m)done++;}));
    FD.push(fold(key,title,done+" / "+all,box=>{
    if(hint)box.appendChild(el("div","note",hint));
    const wrap=el("div");
    wrap.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px;margin-top:10px";
    sets.forEach(st=>{
      const c=el("div","card");c.style.padding="12px";
      const h=el("div",null,st.label);
      h.style.cssText="font-family:var(--f-heb);font-weight:700;direction:rtl;text-align:right;margin-bottom:8px;font-size:1rem";
      c.appendChild(h);
      const row=el("div");row.style.cssText="display:flex;flex-wrap:wrap;gap:5px;direction:rtl";
      st.items.forEach(it=>{
        const d=(rec.skills[it.id])||{a:0,st:0,m:false};
        const chip=el("span",null,it.t);
        const bg=d.m?"var(--good-bg)":(d.a?"var(--eitan-bg)":"var(--panel2)");
        const bd=d.m?"var(--good)":(d.a?"var(--eitan)":"var(--line)");
        const fg=d.m?"var(--good)":(d.a?"var(--eitan)":"var(--muted)");
        chip.style.cssText="font-family:var(--f-heb);font-size:1.05rem;font-weight:700;background:"+bg+";border:1px solid "+bd+";color:"+fg+";border-radius:7px;padding:3px 9px;direction:rtl";
        if(it.tip)chip.title=it.tip;
        row.appendChild(chip);});
      c.appendChild(row);wrap.appendChild(c);});
    box.appendChild(wrap);
    },false,band));
  }
  const NR=SHSETS.reduce((a,x)=>a+x.roots.length,0);
  levelBoard("roots",lang==="yi"?("די "+NR+" שרשים"):("The "+NR+" shoroshim"),
    lang==="yi"?(SHSETS.length+" לעוועלס."):(SHSETS.length+" levels."),
    SHSETS.map(st=>({label:(lang==="yi"?st.he:st.en),
      items:st.roots.map(r=>({t:shTxt(r),id:"r_"+r}))})),2);
  levelBoard("affix",lang==="yi"?"תחיליות און סופיות":"Prefixes and suffixes","",
    AGROUPS.map(g=>({label:(lang==="yi"?g.he:g.en),
      items:AFFIX.filter(g.f).map(a=>({t:a.t,id:a.id,tip:lang==="yi"?a.yi:a.en}))})),8);
  levelBoard("binyan",lang==="yi"?"די זיבן בנינים":"The seven binyanim","",
    [{label:lang==="yi"?"איין לעוועל פאַר יעדן בנין":"One level per binyan",
      items:BINYANIM.map(b=>({t:b.he,id:"b_"+b.id,tip:b.formula}))}],4);
  if(typeof TSETS!=="undefined")levelBoard("trop",lang==="yi"?"טעמים מפסיקים":"Stop signs","",
    TSETS.map(st=>({label:(lang==="yi"?"לעוועל ":"Level ")+st.n+" · "+(lang==="yi"?st.he:st.en),
      items:st.ids.map(id=>({t:(SKMAP[id]?(lang==="yi"?SKMAP[id].he:SKMAP[id].en):id),id:id}))})),9);

  let cdone=0,call=0;
  GROUPS.forEach(g=>TENSES.forEach(t=>[0,1,2].forEach(pi=>{call++;
    const d=rec.skills["c_"+g.id+"_"+t.id+"_"+pi];if(d&&d.m)cdone++;})));
  const gram=SKILLS.filter(s2=>s2.cat==="grammar");
  const gdone=gram.filter(s2=>rec.skills[s2.id]&&rec.skills[s2.id].m).length;
  FD.push(fold("c_grammar",tr().tabs[3],(cdone+gdone)+" / "+(call+gram.length),cbox=>{
  gram.sort((x,y)=>{const A=rec.skills[x.id]||{},B=rec.skills[y.id]||{};
    const ra=A.m?2:(A.a?1:0),rb=B.m?2:(B.a?1:0);return ra-rb;})
    .forEach(s2=>rowFor(s2,cbox));
  const csec=el("h3","sec",tr().secCells);csec.style.marginTop="14px";cbox.appendChild(csec);
  cbox.appendChild(whyNote("cellhint",tr().cellhint));
  const boards=el("div");
  boards.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px;margin-top:10px";
  GROUPS.forEach(g=>{
    const c=el("div","card");c.style.padding="12px";
    const h=el("div",null,g.he);
    h.style.cssText="font-family:var(--f-heb);font-weight:700;direction:rtl;text-align:right;margin-bottom:8px;font-size:1rem";
    c.appendChild(h);
    const gr=el("div");gr.style.cssText="display:grid;grid-template-columns:auto repeat(3,1fr);gap:4px;direction:rtl";
    gr.appendChild(el("div"));
    /* on the mastery board the columns are read by a melamed, not by a boy
       learning the clock, so they carry the names */
    TENSES.forEach(t=>{const x=el("div","vtname",t.he);x.style.justifySelf="center";gr.appendChild(x);});
    [0,1,2].forEach(pi=>{
      const lb=el("div",null,["א","ב","ג"][pi]);
      lb.style.cssText="font-family:var(--f-heb);font-size:.85rem;font-weight:700;color:var(--muted);display:flex;align-items:center;padding-inline-end:3px";
      gr.appendChild(lb);
      TENSES.forEach(t=>{
        /* three states a melamed can read across the room: grey untouched,
           amber started with a pip per right answer in a row, green mastered */
        const d=rec.skills["c_"+g.id+"_"+t.id+"_"+pi]||{a:0,c:0,st:0,m:false};
        const cell=el("div");
        const bg=d.m?"var(--good-bg)":(d.a?"var(--eitan-bg)":"var(--panel2)");
        const bd=d.m?"var(--good)":(d.a?"var(--eitan)":"var(--line)");
        const fg=d.m?"var(--good)":(d.a?"var(--eitan)":"var(--muted)");
        cell.style.cssText="background:"+bg+";border:1.5px solid "+bd+";color:"+fg+";border-radius:7px;height:30px;display:flex;align-items:center;justify-content:center;gap:3px;font-size:.95rem;font-weight:800";
        if(d.m)cell.textContent="\u2713";
        else if(d.a){for(let i=0;i<4;i++){const dot=el("i");
          dot.style.cssText="width:6px;height:6px;border-radius:50%;background:"+(i<(d.st||0)?"var(--eitan)":"transparent")+";border:1px solid var(--eitan);display:inline-block";
          cell.appendChild(dot);}}
        cell.title=g.he+" · "+t.he+" · "+PERSONS[pi];
        gr.appendChild(cell);
      });
    });
    c.appendChild(gr);boards.appendChild(c);
  });
  cbox.appendChild(boards);
  const lg=el("div","legend");lg.style.marginTop="10px";
  [["var(--panel2)","var(--line)",lang==="yi"?"נאָך נישט אָנגערירט":"not started"],
   ["var(--eitan-bg)","var(--eitan)",lang==="yi"?"אין אַרבעט":"in progress"],
   ["var(--good-bg)","var(--good)",lang==="yi"?"געקענט":"mastered"]].forEach(x=>{
    const sp=el("span");const sw=el("i");
    sw.style.cssText="width:13px;height:13px;border-radius:4px;background:"+x[0]+";border:1.5px solid "+x[1]+";display:inline-block";
    sp.appendChild(sw);sp.appendChild(document.createTextNode(" "+x[2]));lg.appendChild(sp);});
  const rows=el("span");rows.textContent=(lang==="yi"
    ?"א׳ ב׳ ג׳ = גוף ראשון, שני, שלישי":"א׳ ב׳ ג׳ = first, second, third person");
  lg.appendChild(rows);
  cbox.appendChild(lg);
  },false,3));

  const advs=SKILLS.filter(s=>s.adv);
  if(advs.length){
    const adone=advs.filter(s2=>rec.skills[s2.id]&&rec.skills[s2.id].m).length;
    FD.push(fold("adv",tr().advanced,adone+" / "+advs.length,box=>{
      box.appendChild(whyNote("advhint",tr().advhint));
      advs.forEach(s2=>rowFor(s2,box));
    },false,7));
  }
  /* what to do now first, then the sections in the Learn row's order —
     ווערטער, שורש, תחיליות און סופיות, טעמים מפסיקים, גוף און זמן, בנינים */
  const FORDER=["badges","weak","words","c_shoresh","roots","c_shimush","affix",
                "trop","c_grammar","binyan","adv"];
  FD.sort((a,b)=>{const x=FORDER.indexOf(a.dataset.k),y=FORDER.indexOf(b.dataset.k);
    return (x<0?99:x)-(y<0?99:y);});
  /* nine strips down a page is a long scroll of nothing. As tiles they fit on
     one screen, and the one he opens grows to the full width in place. */
  const grid=el("div","folds");
  FD.forEach(d=>grid.appendChild(d));
  host.appendChild(grid);
}

