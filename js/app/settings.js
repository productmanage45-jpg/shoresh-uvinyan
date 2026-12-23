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

  /* the talmid: who is sitting here, a new name, taking him off.
     The picker lived on the home screen and in the section bars only, so
     settings - the one place anybody looks for it - could not switch boys. */
  const r4=el("div","setrow last");
  r4.appendChild(el("span","slab",tr().sTalmid));
  r4.appendChild(el("span","sname",rec?rec.name:"—"));
  /* a boy signed in on his own gets "Sign out" below instead - switching to
     another boy would skip that boy's PIN */
  if(rec&&!stuSession()){
    const sw=el("button","btn ghost",lang==="yi"?"⇄ אַנדער תלמיד":"⇄ Switch student");sw.type="button";
    sw.id="setswitch";sw.style.cssText="padding:6px 14px;font-size:.9rem;margin-inline-start:10px";
    sw.onclick=()=>{closeSettings();signOut();};
    r4.appendChild(sw);
  }
  box.appendChild(r4);


  if(rec&&!rec.guest&&teacherOK){
    if(setMode==="ren"){
      const row=el("div","sacts");
      const inp=document.createElement("input");inp.type="text";inp.className="sinp";inp.value=rec.name;
      const go=async()=>{const nm=(inp.value||"").trim();
        if(nm&&nm!==rec.name){
          if(learners.some(l=>l!==rec&&(l.name||"").trim().toLowerCase()===nm.toLowerCase())){
            inp.value=rec.name;inp.focus();mlFlash(lang==="yi"?"דער נאָמען איז שוין דאָ":"That name is already taken");return;}
          if(typeof acctOn==="function"&&acctOn()&&SHORESH_AUTH.acct){
            /* the sign-in list keeps its own copy of the name */
            const r=await SHORESH_AUTH.acct.renameStudent(rec.id,nm);
            if(r&&r.error){mlFlash(lang==="yi"?"עס האָט נישט געאַרבעט":"That didn't work");return;}
            ACCT=null;}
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

  /* "where am I holding" - here for a boy who skipped it or never
     finished it, whenever he wants, and once more after he has finished it.
     After the second time it is gone (plLeft in placement.js). It only ever
     adds mastery, so taking it again cannot cost him anything. */
  if(rec&&!rec.guest&&plLeft()>0){
    const rp=el("div","setrow last");
    rp.appendChild(el("span","slab",tr().place));
    const pb=el("button","btn ghost",plTimes()?(lang==="yi"?"נאָך איין מאָל":"Take it one more time"):(lang==="yi"?"טו די אַרבעט":"Take the test"));pb.type="button";
    pb.id="setplace";pb.style.cssText="padding:6px 14px;font-size:.9rem;margin-inline-start:10px";
    pb.onclick=()=>{closeSettings();
      if(G&&typeof gStop==="function"){gStop();gSel=null;}
      lessonOn=false;atHome=false;fromHome=true;plQ=null;subView="place";
      render();try{window.scrollTo({top:0});}catch(e){}};
    rp.appendChild(pb);box.appendChild(rp);
  }

  /* My account: always here for anyone signed in - name, password or PIN */
  const A=window.SHORESH_AUTH;
  if(A&&A.configured&&(A.session||stuSession())){
    const ra=el("div","setrow last");
    const lb=el("span","slab",lang==="yi"?"מיין חשבון":"My account");
    ra.appendChild(lb);
    const ab=el("button","btn ghost",stuSession()?(lang==="yi"?"נאָמען און PIN":"Name & PIN"):(lang==="yi"?"נאָמען און פאַסוואָרט":"Name & password"));
    ab.type="button";ab.id="setaccount";ab.style.cssText="padding:6px 14px;font-size:.9rem;margin-inline-start:10px";
    ab.onclick=()=>{closeSettings();
      if(G&&typeof gStop==="function"){gStop();gSel=null;}
      lessonOn=false;subView="account";render();try{window.scrollTo({top:0});}catch(e){}};
    ra.appendChild(ab);box.appendChild(ra);
  }
  /* signing out was only on the first screen; it belongs here too */
  if(A&&A.configured&&(A.session||stuSession())){
    const ro=el("div","setrow last");
    /* staff see which email they are signed in with; a boy's name is right above */
    const lb=el("span","slab",stuSession()||!A.email?(lang==="yi"?"אַרויס":"Sign out"):A.email);
    if(!stuSession()&&A.email){lb.style.cssText="font-weight:500;color:var(--muted);overflow-wrap:anywhere;min-width:0";lb.dir="ltr";}
    ro.appendChild(lb);
    const so=el("button","btn ghost",lang==="yi"?"אַרויס":"Sign out");so.type="button";so.id="setsignout";
    so.style.cssText="padding:6px 14px;font-size:.9rem;margin-inline-start:10px;color:var(--bad);border-color:var(--bad)";
    so.onclick=async()=>{closeSettings();if(stuSession()){signOut();return;}
      /* a boy's last answers go up before the page reloads */
      if(G&&typeof gStop==="function")gStop();
      flushSave();try{await saveChain;}catch(e){}
      A.signOut();};
    ro.appendChild(so);box.appendChild(ro);
  }
  const done=el("button","btn",tr().sDone);done.type="button";
  done.style.marginTop="14px";done.style.width="100%";
  done.onclick=closeSettings;
  box.appendChild(done);
  /* the credit the Metsudah Chumash's licence asks for (CC-BY): the English
     posuk in Build the posuk is theirs. Small and at the very bottom, on
     his instruction, rather than under every posuk. */
  const cr=el("div","setcredit","English Chumash text: Metsudah Chumash, Metsudah Publications, 2009 \u00b7 via Sefaria \u00b7 CC BY");
  cr.setAttribute("dir","ltr");
  box.appendChild(cr);
  document.body.appendChild(scrim);
}
