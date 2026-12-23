"use strict";
/* ---------- one's own account ----------
   His call, 2026-12-23: changing a password was backwards. Now
   - every password or PIN box has an eye, to see what was typed;
   - coming in from an emailed link (first time, or a forgotten password)
     goes straight to "choose a new password" (staff.js), and nothing else
     opens until it is saved;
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

/* Settings -> My account, for a boy signed in on his own. Staff have theirs
   on the staff pages (staff.js). */
function viewAccount(){
  const yi=lang==="yi";
  const w=el("div","wel acpage");
  const top=el("div","actop");
  const bk=el("button","btn ghost",yi?"→ צוריק":"← Back");bk.type="button";
  bk.onclick=()=>{subView=null;render();};
  top.appendChild(bk);
  top.appendChild(el("h2","achead",yi?"מיין חשבון":"My account"));
  w.appendChild(top);

  if(stuSession()&&rec){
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

  if(stuSession()){
    const so=el("button","btn ghost acout",yi?"אַרויס":"Sign out");so.type="button";
    so.onclick=()=>signOut();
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
