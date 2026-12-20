"use strict";
/* ---------- settings ----------
   He asked for one button to hold everything that does not need to sit on the
   screen all day: the language, the sound, the full screen, and the three
   things you do to a talmid's name. The top bar keeps only what a boy uses. */
const P_GEAR="M19.4 13a7.6 7.6 0 000-2l2-1.6a.5.5 0 00.1-.6l-1.9-3.3a.5.5 0 00-.6-.2l-2.4 1a7.4 7.4 0 00-1.7-1l-.4-2.5a.5.5 0 00-.5-.4h-3.8a.5.5 0 00-.5.4l-.4 2.5a7.4 7.4 0 00-1.7 1l-2.4-1a.5.5 0 00-.6.2L2.5 8.8a.5.5 0 00.1.6L4.6 11a7.6 7.6 0 000 2l-2 1.6a.5.5 0 00-.1.6l1.9 3.3c.1.2.4.3.6.2l2.4-1c.5.4 1.1.8 1.7 1l.4 2.5c0 .2.2.4.5.4h3.8c.3 0 .5-.2.5-.4l.4-2.5c.6-.2 1.2-.6 1.7-1l2.4 1c.2.1.5 0 .6-.2l1.9-3.3a.5.5 0 00-.1-.6zM12 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z";
let setOpen=false, setMode="";   /* "" | "ren" | "del" */
function closeSettings(){
  setOpen=false;setMode="";
  const old=document.getElementById("setscrim");
  if(old)old.remove();
  if(typeof backSync==="function")backSync();
}
function openSettings(){
  /* redrawing the sheet must not forget which step it is on - closeSettings
     clears that on purpose, so the node is dropped here instead */
  const prev=document.getElementById("setscrim");
  if(prev)prev.remove();
  setOpen=true;
  if(typeof backSync==="function")backSync();
  const scrim=el("div","scrim");scrim.id="setscrim";
  scrim.setAttribute("dir",tr().dir);
  scrim.onclick=(e)=>{if(e.target===scrim)closeSettings();};
  const box=el("div","sheet");scrim.appendChild(box);
  box.appendChild(el("h3",null,tr().settings));

  /* language */
  const r1=el("div","setrow");
  r1.appendChild(el("span","slab",tr().sLang));
  const seg=el("div","sseg");
  [["yi","אידיש"],["en","English"]].forEach(o=>{
    const b=el("button",null,o[1]);b.type="button";
    b.setAttribute("aria-pressed",lang===o[0]?"true":"false");
    b.onclick=()=>{lang=o[0];lsSet("lang",o[0]);
      try{localStorage.setItem("sb_lang",o[0]);}catch(e){}
      render();openSettings();};
    seg.appendChild(b);});
  r1.appendChild(seg);box.appendChild(r1);

  /* sound */
  const r2=el("div","setrow");
  r2.appendChild(el("span","slab",tr().sSnd));
  const seg2=el("div","sseg");
  [[true,tr().sOn],[false,tr().sOff]].forEach(o=>{
    const b=el("button",null,o[1]);b.type="button";
    b.setAttribute("aria-pressed",sndOn===o[0]?"true":"false");
    b.onclick=()=>{sndOn=o[0];lsSet("snd",sndOn);
      const sb=$("#sndbtn");if(sb){sb.setAttribute("aria-pressed",sndOn?"true":"false");}
      if(sndOn)sGood();openSettings();};
    seg2.appendChild(b);});
  r2.appendChild(seg2);box.appendChild(r2);

  /* the colours. They used to be a prize that opened at 5,000 to 100,000
     points; his call, 2026-12-10, is that unlocking a colour is no reason
     for a boy to do another twenty questions. All seven are open from the
     first day and they sit here beside the language and the sound. The four
     letter colours are not among them and never change. */
  {
    /* Seven colour tiles open in your face is a lot of screen for a thing a
       boy sets once and leaves. It is a drop now, shut by default, with the
       colour he is on shown beside the label - the same details.drop the
       drills already use, so it looks like the rest of the program. */
    const d=document.createElement("details");d.className="drop skindrop";
    const sum=document.createElement("summary");
    sum.appendChild(el("span","dlab",tr().clPick));
    const now=SKINS.filter(x=>x.id===skinNow())[0]||SKINS[0];
    const val=el("span","dval");
    val.appendChild(skinSwatch(now,"pzsw sw2"));
    val.appendChild(el("span",null,lang==="yi"?now.he:now.en));
    sum.appendChild(val);
    d.appendChild(sum);
    const body=el("div","dbody");
    body.appendChild(skinPicker());
    d.appendChild(body);
    box.appendChild(d);
  }

  /* Full screen is not a setting - it is a thing a boy flips on and off in
     the middle of a drill, so it lives as its own button beside the gear. */

  /* a boy signed in on his own never gets the teacher-mode row */
  if(!stuSession()){
    const rm=el("div","setrow");
    rm.appendChild(el("span","slab",tr().mlmd));
    if(melamed){
      const sg=el("div","sseg");
      [[true,tr().sOn],[false,tr().sOff]].forEach(o=>{
        const b=el("button",null,o[1]);b.type="button";
        b.setAttribute("aria-pressed",melamed===o[0]?"true":"false");
        b.onclick=()=>{melamed=o[0];lsSet("melamed",melamed);
          /* view 0 is open to everyone now */
          buildTabs();render();openSettings();};
        sg.appendChild(b);});
      rm.appendChild(sg);
    }else{
      const op=el("button","btn ghost",tr().mcOpen);op.type="button";
      op.style.cssText="padding:6px 16px;font-size:.9rem";
      op.onclick=()=>{setMode="mcode";mcErr="";openSettings();};
      rm.appendChild(op);
    }
    box.appendChild(rm);
  }
  if(!melamed&&setMode==="mcode"){
    const lab=el("div","ssub",mCode?tr().mcAsk:tr().mcNew);
    lab.style.cssText="font-size:.85rem;color:var(--muted);margin:-4px 0 8px";
    box.appendChild(lab);
    if(mcErr){const e2=el("div","ssub",mcErr);
      e2.style.cssText="font-size:.85rem;color:var(--bad);font-weight:600;margin:-4px 0 8px";
      box.appendChild(e2);}
    const row=el("div","sacts");
    const inp=document.createElement("input");
    inp.type="password";inp.className="sinp";inp.inputMode="numeric";
    inp.autocomplete="off";inp.setAttribute("aria-label",tr().mcAsk);
    const go=async()=>{
      const v=(inp.value||"").trim();
      if(!v)return;
      if(!mCode){ await saveMCode(v); }
      else if(v!==mCode){ mcErr=tr().mcBad; openSettings(); return; }
      mcErr="";setMode="";melamed=true;lsSet("melamed",true);
      buildTabs();render();openSettings();
      mlFlash(tr().mlmdOn);
    };
    inp.onkeydown=(e)=>{if(e.key==="Enter")go();
      if(e.key==="Escape"){setMode="";mcErr="";openSettings();}};
    const ok=el("button","btn",mCode?tr().mcOpen:tr().mcSet);ok.type="button";ok.onclick=go;
    const no=el("button","btn ghost",tr().delNo);no.type="button";
    no.onclick=()=>{setMode="";mcErr="";openSettings();};
    row.appendChild(inp);row.appendChild(ok);row.appendChild(no);
    box.appendChild(row);
    setTimeout(()=>{try{inp.focus();}catch(e){}},30);
  }
  if(melamed){

    /* The "בנין־פראַגע אין שורש־דריל" row stood here until 2026-12-14, the
       last survivor of the old שווערער / Advanced switch. He ruled that the
       שורש section should not ask binyan questions at all, so the thing it
       switched is gone and the switch went with it. */

    const nt=el("div","ssub",tr().mlmdNote);
    nt.style.cssText="font-size:.82rem;color:var(--muted);margin:-4px 0 10px;line-height:1.5";
    box.appendChild(nt);
  }

  /* the talmid: who is sitting here, a new name, taking him off.
     The picker lived on the home screen and in the section bars only, so
     settings - the one place anybody looks for it - could not switch boys. */
  const r4=el("div","setrow last");
  r4.appendChild(el("span","slab",tr().sTalmid));
  if(learners.length>1||(rec&&rec.guest)){
    const sel=learnerSelect();
    const was=sel.onchange;
    /* "switch student" leaves for the first screen - the sheet closes first,
       or it was drawn again right on top of the page he went to */
    sel.onchange=async(e)=>{ if(sel.value==="__out"){closeSettings();await was.call(sel,e);return;}
      await was.call(sel,e); if(setOpen)openSettings(); };
    sel.style.cssText="font:inherit;font-size:.92rem;padding:6px 10px;border-radius:8px;"+
      "border:1px solid var(--line);background:var(--panel2);color:var(--ink);"+
      "max-width:100%;min-width:0;margin-inline-start:auto";
    r4.appendChild(sel);
  } else r4.appendChild(el("span","sname",rec?rec.name:"—"));
  box.appendChild(r4);

  if(rec&&!rec.guest&&teacherOK){
    if(setMode==="ren"){
      const row=el("div","sacts");
      const inp=document.createElement("input");inp.type="text";inp.className="sinp";inp.value=rec.name;
      const go=()=>{const nm=(inp.value||"").trim();
        if(nm&&nm!==rec.name){
          if(learners.some(l=>l!==rec&&(l.name||"").trim().toLowerCase()===nm.toLowerCase())){
            inp.value=rec.name;inp.focus();mlFlash(lang==="yi"?"דער נאָמען איז שוין דאָ":"That name is already taken");return;}
          rec.name=nm;queueSave();render();}
        setMode="";openSettings();};
      inp.onkeydown=(e)=>{if(e.key==="Enter")go();if(e.key==="Escape"){setMode="";openSettings();}};
      const ok=el("button","btn",tr().renSave);ok.type="button";ok.onclick=go;
      const no=el("button","btn ghost",tr().delNo);no.type="button";
      no.onclick=()=>{setMode="";openSettings();};
      row.appendChild(inp);row.appendChild(ok);row.appendChild(no);
      box.appendChild(row);
      setTimeout(()=>{try{inp.focus();inp.select();}catch(e){}},30);
    }else if(setMode==="del"){
      const q=el("div","ssub",tr().delAsk.replace("{n}",rec.name));
      q.style.cssText="color:var(--bad);font-weight:600;font-size:.9rem;margin:0 0 8px";
      box.appendChild(q);
      const row=el("div","sacts");
      const yes=el("button","btn sdanger",tr().delYes);yes.type="button";
      yes.onclick=async()=>{
        const id=rec.id;setMode="";
        /* a queued save would put him straight back */
        if(saveTimer){clearTimeout(saveTimer);saveTimer=null;}
        try{await store.drop(id);}catch(e){}
        learners=learners.filter(l=>l.id!==id);
        rec=learners.length?ensure(learners[0]):null;
        lsSet("cur",rec?rec.id:null);
        render();openSettings();};
      const no=el("button","btn ghost",tr().delNo);no.type="button";
      no.onclick=()=>{setMode="";openSettings();};
      row.appendChild(yes);row.appendChild(no);box.appendChild(row);
    }else{
      const row=el("div","sacts");
      const rn=el("button","btn ghost",tr().renL);rn.type="button";
      rn.onclick=()=>{setMode="ren";openSettings();};
      const dl=el("button","btn ghost",tr().delL);dl.type="button";
      dl.style.color="var(--bad)";dl.style.borderColor="var(--bad)";
      dl.onclick=()=>{setMode="del";openSettings();};
      row.appendChild(rn);row.appendChild(dl);box.appendChild(row);
    }
  }

  const done=el("button","btn",tr().sDone);done.type="button";
  done.style.marginTop="14px";done.style.width="100%";
  done.onclick=closeSettings;
  box.appendChild(done);
  document.body.appendChild(scrim);
}
