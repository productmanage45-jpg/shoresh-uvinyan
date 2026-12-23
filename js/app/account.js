"use strict";
/* ---------- one's own account ----------
   His call, 2026-12-23: changing a password was backwards. Now
   - every password or PIN box has an eye, to see what was typed;
   - coming in from an emailed link (first time, or a forgotten password)
     goes straight to "choose a new password", and nothing else opens
     until it is saved;
   - Settings always has "My account": name, PIN or password, sign out. */

const P_EYE="M12 5C6.5 5 2.7 8.6 1 12c1.7 3.4 5.5 7 11 7s9.3-3.6 11-7c-1.7-3.4-5.5-7-11-7zm0 11.5a4.5 4.5 0 110-9 4.5 4.5 0 010 9zm0-7a2.5 2.5 0 100 5 2.5 2.5 0 000-5z";
const P_EYEOFF="M2.3 3.7l1.4-1.4 18 18-1.4 1.4-3.3-3.3A11.8 11.8 0 0112 19C6.5 19 2.7 15.4 1 12a13 13 0 014.1-4.9zM12 7.5a4.5 4.5 0 014.4 5.6l-5.5-5.5c.4-.1.7-.1 1.1-.1zM12 5c5.5 0 9.3 3.6 11 7a13 13 0 01-3 4l-2.9-2.9A6.5 6.5 0 009.9 5.3 12 12 0 0112 5zM7.6 10.4l1.6 1.6a2.8 2.8 0 003 3l1.6 1.6a4.5 4.5 0 01-6.2-6.2z";

/* wraps a password or PIN box with an eye that shows / hides it */
function pwEye(inp){
  const w=el("span","pwwrap");
  w.appendChild(inp);
  const b=el("button","pweye");b.type="button";b.tabIndex=-1;
  const set=show=>{
    inp.type=show?"text":"password";
    b.textContent="";b.appendChild(svg(show?P_EYEOFF:P_EYE));
    const t=show?(lang==="yi"?"באַהאַלטן":"Hide"):(lang==="yi"?"ווייזן":"Show");
    b.title=t;b.setAttribute("aria-label",t);
    b.setAttribute("aria-pressed",show?"true":"false");
  };
  /* keep the caret where it was when he flips it */
  b.onmousedown=e=>e.preventDefault();
  b.onclick=()=>{set(inp.type==="password");try{inp.focus();}catch(e){}};
  set(false);
  w.appendChild(b);
  return w;
}
function pwBox(ph,auto){
  const i=document.createElement("input");i.type="password";i.className="welin";
  i.placeholder=ph;i.setAttribute("autocomplete",auto||"new-password");
  i.setAttribute("aria-label",ph);
  return i;
}
function pinBox(ph){
  const i=document.createElement("input");i.type="password";i.className="welin pin";
  i.inputMode="numeric";i.maxLength=4;i.autocomplete="off";i.placeholder=ph;i.setAttribute("aria-label",ph);
  i.oninput=()=>{i.value=i.value.replace(/\D/g,"").slice(0,4);};
  return i;
}
function acField(lbl,node){
  const f=el("label","acfield");
  f.appendChild(el("span","aclab",lbl));
  f.appendChild(node);
  return f;
}
function acMsg(m,ok,t){m.className="acmsg "+(ok?"good":"bad");m.textContent=t;}

/* the new-password form, used by the forced screen and by My account.
   needOld: ask for the current password first. done(): after it is saved. */
function pwForm(needOld,done){
  const yi=lang==="yi";
  const f=el("div","acform");
  let old=null;
  if(needOld){
    old=pwBox(yi?"דאָס איצטיקע פאַסוואָרט":"Current password","current-password");
    f.appendChild(acField(yi?"איצטיקע פאַסוואָרט":"Current password",pwEye(old)));
  }
  const p1=pwBox(yi?"כאָטש 8 אותיות":"At least 8 characters");
  const p2=pwBox(yi?"נאָכאַמאָל דאָס זעלבע":"Type it again");
  f.appendChild(acField(yi?"נייע פאַסוואָרט":"New password",pwEye(p1)));
  f.appendChild(acField(yi?"נאָכאַמאָל די נייע פאַסוואָרט":"Confirm new password",pwEye(p2)));
  /* a live tick when the two match, so he knows before he presses Save */
  const hint=el("div","achint","");
  const chk=()=>{const a=p1.value,b=p2.value;
    if(!a&&!b){hint.textContent="";hint.className="achint";return;}
    if(a.length<8){hint.className="achint";hint.textContent=yi?("נאָך "+(8-a.length)+" אותיות"):((8-a.length)+" more characters");return;}
    if(!b){hint.className="achint";hint.textContent="";return;}
    if(a===b){hint.className="achint good";hint.textContent=yi?"✓ זיי זיינען די זעלבע":"✓ They match";}
    else{hint.className="achint bad";hint.textContent=yi?"זיי זיינען נאָך נישט די זעלבע":"They don't match yet";}};
  p1.oninput=chk;p2.oninput=chk;
  f.appendChild(hint);
  const sv=el("button","btn acsave",yi?"היטן די נייע פאַסוואָרט":"Save new password");sv.type="button";
  const m=el("div","acmsg","");
  sv.onclick=async()=>{
    const a=p1.value||"",b=p2.value||"";
    if(needOld&&!old.value){old.focus();acMsg(m,false,yi?"שרייב דאָס איצטיקע פאַסוואָרט.":"Type your current password.");return;}
    if(a.length<8){p1.focus();acMsg(m,false,yi?"די נייע פאַסוואָרט דאַרף האָבן כאָטש 8 אותיות.":"The new password needs at least 8 characters.");return;}
    if(a!==b){p2.focus();acMsg(m,false,yi?"די צוויי זיינען נישט די זעלבע.":"The two new passwords don't match.");return;}
    sv.disabled=true;acMsg(m,true,yi?"היט…":"Saving…");
    if(needOld){
      const ok=await SHORESH_AUTH.verifyPw(old.value);
      if(!ok){sv.disabled=false;old.value="";old.focus();
        acMsg(m,false,yi?"דאָס איצטיקע פאַסוואָרט איז נישט ריכטיג.":"The current password is not right.");return;}
    }
    const r=await SHORESH_AUTH.setPassword(a);
    sv.disabled=false;
    if(r&&r.error){
      const t=String(r.error.message||"");
      acMsg(m,false,/different from the old/i.test(t)
        ?(yi?"דאָס איז די זעלבע ווי די אַלטע. קלייב אַ נייע.":"That is the same as the old one. Choose a new one.")
        :(yi?"עס האָט נישט געאַרבעט: ":"That didn't work: ")+t);
      return;}
    if(old)old.value="";p1.value=p2.value="";chk();
    acMsg(m,true,yi?"✓ געהיט! פון יעצט לייגסטו זיך אַריין מיט דער נייער פאַסוואָרט.":"✓ Saved! From now on, sign in with your new password.");
    if(done)done();
  };
  [p1,p2].forEach(i=>i.addEventListener("keydown",e=>{if(e.key==="Enter")sv.onclick();}));
  f.appendChild(sv);f.appendChild(m);
  f._first=old||p1;
  return f;
}

/* He came in from an emailed link: choosing a new password is the only
   thing on the screen until it is saved. */
function viewNewPw(){
  const yi=lang==="yi";
  document.body.classList.add("welcoming");document.body.classList.remove("insec");
  const w=el("div","wel");
  if(typeof wLogo==="function")w.appendChild(wLogo());
  const c=el("div","card welcard accard");
  c.appendChild(el("div","welh",yi?"קלייב אַ נייע פאַסוואָרט":"Choose a new password"));
  const n=el("div","note");
  n.appendChild(document.createTextNode(yi?"דו ביסט אַריין מיט דעם לינק פאַר ":"You're signed in with the email link for "));
  const em=el("b",null,SHORESH_AUTH.email||"");em.dir="ltr";n.appendChild(em);
  n.appendChild(document.createTextNode(yi?". קלייב יעצט אַ נייע פאַסוואָרט — מיט איר לייגסטו זיך אַריין די קומענדיגע מאָל.":". Now choose a new password - you'll use it to sign in next time."));
  c.appendChild(n);
  const f=pwForm(false,()=>{
    setTimeout(()=>{classOK=true;render();},1200);
  });
  c.appendChild(f);
  w.appendChild(c);
  const so=el("button","welguest",yi?"אַרויס":"Sign out");so.type="button";
  so.onclick=()=>SHORESH_AUTH.signOut();w.appendChild(so);
  host.appendChild(w);
  setTimeout(()=>{try{f._first.focus();}catch(e){}},60);
}

/* Settings -> My account */
let acNameEdit=false;
function viewAccount(){
  const yi=lang==="yi",A=window.SHORESH_AUTH||{};
  const w=el("div","wel acpage");
  const top=el("div","actop");
  const bk=el("button","btn ghost",yi?"→ צוריק":"← Back");bk.type="button";
  bk.onclick=()=>{subView=null;acNameEdit=false;render();};
  top.appendChild(bk);
  top.appendChild(el("h2","achead",yi?"מיין חשבון":"My account"));
  w.appendChild(top);

  if(A.configured&&A.session){
    /* --- a teacher, tutor or admin --- */
    const c1=el("div","card welcard accard");
    c1.appendChild(el("div","welh",yi?"וועגן מיר":"About me"));
    const role=A.isAdmin?(yi?"אַדמין":"Admin"):A.isTeacher?(yi?"מלמד":"Teacher"):A.isTutor?(yi?"טוטאָר":"Tutor"):"";
    const em=el("div","acrow");
    em.appendChild(el("span","aclab",yi?"אימעיל":"Email"));
    const ev=el("span","acval",A.email||"");ev.dir="ltr";em.appendChild(ev);
    c1.appendChild(em);
    if(role){const rr=el("div","acrow");rr.appendChild(el("span","aclab",yi?"איך בין":"Role"));
      rr.appendChild(el("span","acval",role));c1.appendChild(rr);}
    const nr=el("div","acrow");
    nr.appendChild(el("span","aclab",yi?"נאָמען":"Name"));
    const nv=el("span","acval",A._myName||"…");nr.appendChild(nv);
    const nm=el("div","acmsg","");
    if(acNameEdit){
      nv.textContent="";
      const inp=document.createElement("input");inp.type="text";inp.className="welin";inp.maxLength=60;
      inp.value=A._myName||"";inp.placeholder=yi?"ווי מען זאָל דיר רופן":"How your name should show";
      const ok=el("button","btn",yi?"היטן":"Save");ok.type="button";
      const no=el("button","btn ghost",yi?"נישט":"Cancel");no.type="button";
      ok.onclick=async()=>{const v=(inp.value||"").trim();if(!v){inp.focus();return;}
        ok.disabled=true;const r=await A.setMyName(v);ok.disabled=false;
        if(r&&r.error){acMsg(nm,false,(yi?"עס האָט נישט געאַרבעט: ":"That didn't work: ")+(r.error.message||""));return;}
        A._myName=v;acNameEdit=false;if(typeof ACCT!=="undefined")ACCT=null;render();};
      no.onclick=()=>{acNameEdit=false;render();};
      inp.onkeydown=e=>{if(e.key==="Enter")ok.onclick();if(e.key==="Escape")no.onclick();};
      const er=el("div","acedit");er.appendChild(inp);er.appendChild(ok);er.appendChild(no);
      c1.appendChild(nr);c1.appendChild(er);
      setTimeout(()=>{try{inp.focus();inp.select();}catch(e){}},40);
    }else{
      const eb=el("button","btn ghost acsmall",yi?"טוישן":"Change");eb.type="button";
      eb.onclick=()=>{acNameEdit=true;render();};nr.appendChild(eb);
      c1.appendChild(nr);
    }
    c1.appendChild(nm);
    c1.appendChild(el("div","note acnote",yi?"דעם אימעיל קען נאָר אַן אַדמין טוישן.":"Only an admin can change the email."));
    w.appendChild(c1);
    if(A._myName===undefined&&A.myName){A._myName="";A.myName().then(n=>{A._myName=n;if(subView==="account")render();});}

    const c2=el("div","card welcard accard");
    const has=A.pwSet&&A.pwSet();
    c2.appendChild(el("div","welh",has?(yi?"טוישן מיין פאַסוואָרט":"Change my password"):(yi?"שטעל אַריין אַ פאַסוואָרט":"Set a password")));
    c2.appendChild(pwForm(has,null));
    if(has){
      const fg=el("button","welguest",yi?"פאַרגעסן דאָס איצטיקע? שיק מיר אַ לינק":"Forgot the current one? Email me a link");fg.type="button";
      const fm=el("div","acmsg","");
      fg.onclick=async()=>{fg.disabled=true;const r=await A.emailLink(A.email);fg.disabled=false;
        if(r&&r.error)acMsg(fm,false,linkErrText(r.error));
        else acMsg(fm,true,yi?"געשיקט! עפן דעם אימעיל און דריק אויף דעם לינק — דערנאָך קלייבסטו אַ נייע פאַסוואָרט.":"Sent! Open the email and press the link - then you'll choose a new password.");};
      c2.appendChild(fg);c2.appendChild(fm);
    }
    w.appendChild(c2);
  }else if(stuSession()&&rec){
    /* --- a boy signed in on his own --- */
    const c1=el("div","card welcard accard");
    c1.appendChild(el("div","welh",yi?"וועגן מיר":"About me"));
    const nr=el("div","acrow");nr.appendChild(el("span","aclab",yi?"נאָמען":"Name"));
    nr.appendChild(el("span","acval",rec.name||""));c1.appendChild(nr);
    c1.appendChild(el("div","note acnote",yi?"דעם נאָמען טוישט דיין מלמד.":"Your teacher can change your name."));
    w.appendChild(c1);

    const c2=el("div","card welcard accard");
    c2.appendChild(el("div","welh",yi?"טוישן מיין PIN":"Change my PIN"));
    const f=el("div","acform");
    const o=pinBox(yi?"איצטיקער PIN":"Current PIN"),n1=pinBox(yi?"נייער PIN":"New PIN"),n2=pinBox(yi?"נאָכאַמאָל":"Again");
    f.appendChild(acField(yi?"דער איצטיקער PIN":"Current PIN",pwEye(o)));
    f.appendChild(acField(yi?"נייער PIN (4 נומערן)":"New PIN (4 numbers)",pwEye(n1)));
    f.appendChild(acField(yi?"נאָכאַמאָל דער נייער PIN":"Confirm new PIN",pwEye(n2)));
    const sv=el("button","btn acsave",yi?"היטן דעם נייעם PIN":"Save new PIN");sv.type="button";
    const m=el("div","acmsg","");
    sv.onclick=async()=>{
      if(o.value.length!==4){o.focus();acMsg(m,false,yi?"שרייב דעם איצטיקן PIN.":"Type your current PIN.");return;}
      if(n1.value.length!==4){n1.focus();acMsg(m,false,yi?"דער נייער PIN איז 4 נומערן.":"The new PIN is 4 numbers.");return;}
      if(n1.value!==n2.value){n2.focus();acMsg(m,false,yi?"די צוויי נייע זיינען נישט די זעלבע.":"The two new PINs don't match.");return;}
      sv.disabled=true;const r=await SHORESH_AUTH.stuSetPin(o.value,n1.value);sv.disabled=false;
      if(r&&r.ok){o.value=n1.value=n2.value="";acMsg(m,true,yi?"✓ געהיט! פון יעצט ניצט דעם נייעם PIN.":"✓ Saved! Use your new PIN from now on.");return;}
      o.value="";o.focus();
      acMsg(m,false,(r&&r.why==="locked")?(yi?"צו פיל מאָל נישט ריכטיג. וואַרט "+(r.minutes||15)+" מינוט, אָדער בעט דיין מלמד.":"Too many wrong tries. Wait "+(r.minutes||15)+" minutes, or ask your teacher.")
        :(r&&r.why==="wrong")?(yi?"דער איצטיקער PIN איז נישט ריכטיג. נאָך "+r.left+" מאָל.":"The current PIN is not right. "+r.left+(r.left===1?" try":" tries")+" left.")
        :(yi?"עס האָט נישט געאַרבעט. פּרוביר נאָכאַמאָל.":"That didn't work. Try again."));
    };
    f.appendChild(sv);f.appendChild(m);c2.appendChild(f);
    c2.appendChild(el("div","note acnote",yi?"פאַרגעסן דעם PIN? דיין מלמד קען דיר זאָגן וואָס ער איז.":"Forgot your PIN? Your teacher can tell you what it is."));
    w.appendChild(c2);
  }else{
    const c=el("div","card welcard accard");
    c.appendChild(el("div","note",yi?"דאָ איז נישט קיין חשבון — מען איז נישט אַריינגעלייגט.":"There is no account here - nobody is signed in."));
    w.appendChild(c);
  }

  if(A.configured&&(A.session||stuSession())){
    const so=el("button","btn ghost acout",yi?"אַרויס":"Sign out");so.type="button";
    so.onclick=async()=>{if(stuSession()){signOut();return;}
      if(typeof G!=="undefined"&&G&&typeof gStop==="function")gStop();
      if(typeof flushSave==="function"){flushSave();try{await saveChain;}catch(e){}}
      A.signOut();};
    w.appendChild(so);
  }
  host.appendChild(w);
}

/* the email sender allows only a few emails an hour; say so plainly */
function linkErrText(e){
  const yi=lang==="yi",t=String(e&&e.message||"");
  if(/rate|too many|security purposes|seconds/i.test(t))
    return yi?"עס זיינען שוין געשיקט געוואָרן צו פיל אימעילס. וואַרט אַ שעה און פּרוביר נאָכאַמאָל, אָדער בעט אַן אַדמין.":"Too many emails were sent just now. Wait an hour and try again, or ask an admin.";
  return (yi?"עס האָט נישט געאַרבעט: ":"That didn't work: ")+t;
}
