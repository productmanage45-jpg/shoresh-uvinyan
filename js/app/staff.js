"use strict";
/* ---------- the front page, signing in, and the staff pages ----------
   His design, approved 2026-12-23. Two buttons on the front page: a student
   goes class -> name -> PIN; everyone on the staff has one sign-in and lands
   on his own page (admin: all the classes; principal: the classes of his
   grades; teacher: his class; tutor: his
   boys). One line for each boy, and everything about him in a panel.
   Used whenever the site has accounts; without them (demo mode) the old list
   in rules.js is shown.

   A screen is a function in NXV that gives its HTML; a button names what it
   does in data-a (and data-v), and NXA has the action. Every name typed by a
   person goes through nxE before it joins the HTML. */
const NX={r:"",cls:null,boy:null,pin:"",show:false,msg:"",good:"",q:"",filt:"all",edit:"",draft:null,done:null,tq:"",tsel:null,
  mail:"",sent:false,busy:false,toast:"",loading:false,school:null,schoolErr:false};
let NXROOT=null,NXKEY="",nxToastT=0;
if(window.SHORESH_AUTH&&SHORESH_AUTH.linkErr)NX.r="first";
const nxT=(e,y)=>lang==="yi"?y:e;
const nxE=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nxN=s=>"<bdi>"+nxE(s)+"</bdi>";

/* ---------- small pieces ---------- */
const nxArrow='<svg class="n-flip" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
function nxB(act,txt,cls,v,type){return `<button type="${type||"button"}" class="n-btn ${cls||""}"${act?` data-a="${act}"`:""}${v!=null?` data-v="${nxE(v)}"`:""}>${txt}</button>`;}
function nxFld(id,l,v,o,small){return `<label class="n-fld"><span>${l}</span><input id="${id}" value="${nxE(v||"")}" ${o||""}>${small?`<small>${small}</small>`:""}</label>`;}
function nxEyeSvg(open){return `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="${open?P_EYEOFF:P_EYE}"/></svg>`;}
function nxPw(id,l,auto,small){const s=nxT("Show","ווייזן");
  return `<div class="n-fld"><label for="${id}">${l}</label><span class="n-pw"><input id="${id}" type="password" autocomplete="${auto}"><button type="button" data-a="eye" data-v="${id}" title="${s}" aria-label="${s}" aria-pressed="false">${nxEyeSvg(false)}</button></span>${small?`<small>${small}</small>`:""}</div>`;}
const nxMsg=()=>`<p class="${NX.good?"n-ok":"n-err"}" role="status">${nxE(NX.good||NX.msg)}</p>`;
const nxLangB=()=>nxB("lang",lang==="yi"?"English":"אידיש","n-quiet n-lang");
const nxDoor=(body,l)=>`<div class="n-door"><div class="n-tree"><b>שרש ובנין</b><img src="logo_tree.webp" alt="" width="320" height="320"></div><div class="n-side">${l===false?"":nxLangB()}${body}</div></div>`;
const nxKid=(h,back,body)=>`<div class="n-kidtop"><button type="button" data-a="go" data-v="${back}">${nxT("‹ Back","‹ צוריק")}</button><h2>${h}</h2><img src="logo_tree.webp" alt=""></div><div class="n-kbody">${body}</div>`;
const nxPanel=(name,body)=>`<div class="n-shade" data-a="close"></div><div class="n-panel" role="dialog" aria-modal="true" aria-label="${nxE(name)}"><button type="button" class="n-x" data-a="close" aria-label="${nxT("Close","צומאַכן")}">✕</button>${body}</div>`;

/* ---------- what is on the lists ---------- */
const nxHasPw=()=>!!(AUTH.pwSet&&AUTH.pwSet());
const nxBoys=cid=>ACCT.students.filter(s=>(s.class_id||"")===cid).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
const nxLearner=id=>learners.find(l=>l.id===id)||{id:id,skills:{}};
const nxLocked=m=>!!(m.pin_locked_until&&new Date(m.pin_locked_until)>new Date());
const nxClsName=c=>c?clsParts(c.name)[0]:"";
const nxTeachers=cid=>ACCT.ct.filter(x=>x.class_id===cid).map(x=>x.name||staffName(x.email));
const nxMyBoys=()=>{const me=acctMe(),ids=new Set(ACCT.tutors.filter(t=>t.email===me).map(t=>t.student_id));
  return ACCT.students.filter(s=>ids.has(s.id)).sort((a,b)=>String(a.name).localeCompare(String(b.name)));};
const nxIsPrin=()=>gradesOf(acctMe()).length>0;
/* he has the page with all his classes: an admin, or a principal */
const nxHasAll=()=>AUTH.isAdmin||nxIsPrin();
const nxIsTutor=()=>ACCT.staff.some(s=>s.email===acctMe()&&s.is_tutor)||nxMyBoys().length>0;
/* everybody on the staff, once each: those who can sign in, and teachers who
   are only a name so far (no email). tut is null, or the boys he tutors. */
function nxPeople(){
  const out=ACCT.staff.map(s=>{const ct=ACCT.ct.filter(x=>x.email===s.email),bs=ACCT.tutors.filter(t=>t.email===s.email).map(t=>t.student_id);
    return {key:s.email,n:s.name||(ct.find(x=>x.name)||{}).name||"",e:s.email,adm:!!s.is_admin,gr:gradesOf(s.email),ct:ct,tut:s.is_tutor||bs.length?bs:null};});
  const by=new Map();
  ACCT.ct.filter(x=>!x.email).forEach(x=>{const k="name:"+String(x.name||"").trim().toLowerCase();
    if(!by.has(k))by.set(k,{key:k,n:x.name||"",e:"",adm:false,gr:[],ct:[],tut:null});by.get(k).ct.push(x);});
  return out.concat([...by.values()]).sort((a,b)=>(a.n||a.e).localeCompare(b.n||b.e));
}
/* where he is holding in each section: to look at, not to set */
function nxLevels(l){
  /* first the path, which is the one number to look at; then each part of it */
  const path={n:nxT("Level","לעוועל"),at:Math.min(PATHN,pathNow(l)+1),of:PATHN};
  const S=[["Words","ווערטער",VSETS,st=>st.words.map(w=>"w_"+w.k)],["Shoroshim","שרשים",SHSETS,st=>st.roots.map(r=>"r_"+r)],
    ["Prefixes & endings","תחיליות און סופיות",ASETS,aIdsOf],["Person & tense","גוף און זמן",GSETS,gIdsOf],["Stop signs","טעמים מפסיקים",TSETS,tIdsOf],["Binyanim","בנינים",BSETS,bIdsOf]];
  /* 0: this part has not joined his path yet */
  return [path].concat(S.map(s=>({n:nxT(s[0],s[1]),at:pathOpen(l,s[2],s[3])+1,of:s[2].length})));
}
const nxLv=x=>`<span class="n-lv">${x.at}<small> / ${x.of}</small></span>`;

/* ---------- the screens ---------- */
const NXV={
load:()=>nxDoor(`<p class="n-mut">${tr().loading}</p>`,false),
front:()=>nxDoor(`<h2>${nxT("Welcome! Who are you?","ברוך הבא! ווער ביסטו?")}</h2>
  ${AUTH.noAccounts?"":`<button type="button" class="n-big n-kid" data-a="student"><span>${nxT("I'm a student","איך בין אַ תלמיד")}</span>${nxArrow}</button>`}
  <button type="button" class="n-big n-st" data-a="go" data-v="login"><span>${nxT("I'm staff","איך בין פון די מלמדים")}<small>${nxT("Teacher, tutor, principal or admin","מלמד, טוטאָר, מנהל אָדער אַדמין")}</small></span>${nxArrow}</button>
  ${nxB("look",nxT("Just looking (nothing is saved)","נאָר קוקן (עס ווערט נישט געהיט)"),"n-quiet n-look")}`),
pickclass:()=>nxKid(nxT("Which class are you in?","אין וועלכער כיתה ביסטו?"),"front",nxSchool()||
  byGrade(NX.school).map(g=>`<div class="n-grow"><h3>${g.label}</h3><div class="n-tiles">${g.cls.map(c=>`<button type="button" class="n-tile" data-a="kcls" data-v="${nxE(c.id)}"><b>${nxN(clsParts(c.name)[0])}</b><span>${nxE((c.teachers||[]).join(", "))}</span></button>`).join("")}</div></div>`).join("")),
pickname:()=>{const c=(NX.school||[]).find(x=>x.id===NX.cls);
  return nxKid(nxT("What is your name?","ווי הייסטו?")+(c?" · "+nxN(clsParts(c.name)[0]):""),"pickclass",nxSchool()||
    `<div class="n-tiles">${(c?c.boys:[]).slice().sort((a,b)=>String(a.name).localeCompare(String(b.name))).map(b=>`<button type="button" class="n-tile n-nm" data-a="kboy" data-v="${nxE(b.id)}">${nxN(b.name)}</button>`).join("")}</div>`);},
pin:()=>nxKid(nxT("Type your PIN","שרייב אַריין דיין PIN"),"pickname",`<div class="n-pinbox"><h3>${nxN(NX.boy.name)}</h3>
  <div class="n-dots" role="img" aria-label="${nxT(NX.pin.length+" of 4 numbers",NX.pin.length+" פון 4 נומערן")}">${[0,1,2,3].map(i=>`<i class="${NX.pin[i]?"on":""}">${NX.pin[i]?(NX.show?NX.pin[i]:"●"):""}</i>`).join("")}</div>${nxMsg()}
  <div class="n-keys">${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-a="key" data-v="${n}">${n}</button>`).join("")}<button type="button" class="n-t" data-a="pinshow" aria-pressed="${NX.show}">${nxEyeSvg(NX.show)}<span>${NX.show?nxT("Hide","באַהאַלטן"):nxT("Show","ווייזן")}</span></button><button type="button" data-a="key" data-v="0">0</button><button type="button" class="n-t" data-a="key" data-v="x">${nxT("Erase","אויסמעקן")}</button></div>
  <p class="n-mut">${nxT("Forgot it? Your teacher can tell you.","פאַרגעסן? דיין מלמד קען דיר זאָגן.")}</p></div>`),
login:()=>nxDoor(`<h2>${nxT("Staff sign-in","מלמדים, טוטאָרן און אַדמינס")}</h2><form class="n-form" data-s="signin">
  ${nxFld("nx-em",nxT("Email","אימעיל"),NX.mail,'type="email" dir="ltr" autocomplete="username"')}${nxPw("nx-pw",nxT("Password","פאַסוואָרט"),"current-password")}
  ${nxMsg()}${nxB("",nxT("Sign in","אַריין"),"",null,"submit")}
  ${nxB("tofirst",nxT("First time here, or forgot your password?","דאָס ערשטע מאָל, אָדער פאַרגעסן דאָס פאַסוואָרט?"),"n-line")}
  ${AUTH.google?nxB("google",nxT("Sign in with Google","אַריין מיט Google"),"n-line"):""}
  ${nxB("go",nxT("Back","צוריק"),"n-quiet","front")}</form>`),
first:()=>nxDoor(NX.sent?`<h2>${nxT("Check your email","קוק אין דיין אימעיל")}</h2><p>${nxT("We sent a link to","מיר האָבן געשיקט אַ לינק צו")} <b dir="ltr">${nxE(NX.mail)}</b>. ${nxT("Press it, and you will choose a password.","דריק אויף אים, און דו וועסט קלייבן אַ פאַסוואָרט.")}</p>${nxB("go",nxT("Back","צוריק"),"n-quiet","login")}`
  :`<h2>${nxT("Get a sign-in link","באַקום אַ לינק")}</h2>${AUTH.linkErr&&!NX.msg?`<p class="n-err">${AUTH.linkErr==="otp_expired"?nxT("That link has run out or was already used. Type your email and ask for a new one.","דער לינק איז שוין אויסגעגאַנגען אָדער שוין גענוצט. שרייב דיין אימעיל און בעט אַ נייעם."):nxT("That link didn't work. Ask for a new one.","דער לינק האָט נישט געאַרבעט. בעט אַ נייעם.")}</p>`:""}
  <form class="n-form" data-s="send">${nxFld("nx-em",nxT("The email the school has for you","דער אימעיל וואָס די ישיבה האָט פון דיר"),NX.mail,'type="email" dir="ltr" autocomplete="username"')}${nxMsg()}${nxB("",nxT("Email me a link","שיק מיר אַ לינק"),"",null,"submit")}${nxB("go",nxT("Back","צוריק"),"n-quiet","login")}</form>`),
newpw:()=>nxDoor(`<h2>${nxT("Choose a password","קלייב אַ פאַסוואָרט")}</h2><form class="n-form" data-s="newpw"><p class="n-mut">${nxT("For","פאַר")} <b dir="ltr">${nxE(AUTH.email)}</b></p><input type="email" autocomplete="username" value="${nxE(AUTH.email)}" hidden>
  ${nxPw("nx-n1",nxT("New password","נייע פאַסוואָרט"),"new-password",nxT("At least 8 characters","כאָטש 8 אותיות"))}${nxPw("nx-n2",nxT("Type it again","נאָכאַמאָל דאָס זעלבע"),"new-password")}
  ${nxMsg()}${nxB("",nxT("Save and go in","היטן און אַריין"),"",null,"submit")}${nxB("out",nxT("Sign out","אַרויס"),"n-quiet")}</form>`),
lost:()=>nxDoor(`${store.failed||store.mode!=="db"?`<h2>${nxT("Your work did not load","דיין אַרבעט האָט זיך נישט אָנגעלאָדן")}</h2>`:`<h2>${nxT("We can't find your account","מיר געפינען נישט דיין חשבון")}</h2><p>${nxT("Ask your teacher.","בעט דיין מלמד.")}</p>`}
  ${nxB("reload",nxT("Try again","נאָכאַמאָל"))}${nxB("stuout",nxT("Sign out","אַרויס"),"n-quiet")}`),
nolist:()=>nxDoor(`<h2>${nxT("This account is not on the staff list","דער חשבון איז נישט אויף דער רשימה")}</h2><p><b dir="ltr">${nxE(AUTH.email)}</b><br>${nxT("Ask an admin to add it.","בעט אַן אַדמין אים צולייגן.")}</p>${nxB("out",nxT("Sign out","אַרויס"),"n-line")}`),
fail:()=>nxDoor(`<h2>${nxT("The class list did not load","די רשימה האָט זיך נישט אָנגעלאָדן")}</h2>${nxB("reload",nxT("Try again","נאָכאַמאָל"))}${nxB("out",nxT("Sign out","אַרויס"),"n-quiet")}`),
/* a boy sat here with a teacher: the way back into the staff pages asks for
   the password, so that he cannot go in after him */
lock:()=>nxDoor(`<h2>${nxT("Back to the staff pages","צוריק צו די מלמדים")}</h2><form class="n-form" data-s="unlock">${nxPw("nx-lp",nxT("Your password","דיין פאַסוואָרט"),"current-password")}${nxMsg()}${nxB("",nxT("Go back","צוריק"),"",null,"submit")}
  ${rec&&!rec.guest?nxB("stay","<span>"+nxT("Keep learning with ","ווייטער לערנען מיט ")+nxN(rec.name)+"</span>","n-line"):""}${nxB("out",nxT("Sign out","אַרויס"),"n-quiet")}</form>`),

classes:()=>{const adm=AUTH.isAdmin,gs=byGrade(myClasses()),none=adm?nxBoys("").length:0;
  return nxBar("classes")+`<div class="n-pg"><div class="n-hd"><h2>${nxT("Classes","כיתות")}</h2>${adm?nxB("edit",nxT("+ New class","+ נייע כיתה"),"",NX.edit==="nc"?"":"nc"):""}</div>
  ${adm&&NX.edit==="nc"?`<div class="n-box"><div class="n-row"><select id="nx-ng" aria-label="${nxT("Grade","כיתה")}">${[...GRADE_ABC].map(g=>`<option value="${g}">${gradeLabel(g)}</option>`).join("")}</select><select id="nx-nl" aria-label="${nxT("Letter","אות")}">${[...GRADE_ABC].map(g=>`<option>${g}</option>`).join("")}</select>${nxB("mkcls",nxT("Make class","מאַכן"))}</div></div>`:""}
  ${nxMsg()}${nxFind()}${NX.q.trim()?"":gs.map(g=>`<div class="n-grow"><h3>${g.label}</h3><div class="n-tiles">${g.cls.map(nxTile).join("")}</div></div>`).join("")+
    (none?`<div class="n-grow"><h3>${nxT("No class","אָן אַ כיתה")}</h3><div class="n-tiles"><button type="button" class="n-tile n-cc" data-a="cls" data-v=""><b>${none}</b><span>${nxT("Need a class","דאַרפן אַ כיתה")}</span></button></div></div>`:"")+
    (gs.length?"":`<p class="n-mut">${nxT("No classes yet.","נאָך קיין כיתות נישט.")}</p>`)}</div>`;},
class:()=>{const c=ACCT.classes.find(x=>x.id===NX.cls),b=nxBoys(NX.cls),adm=AUTH.isAdmin,all=nxHasAll(),te=c?nxTeachers(c.id):[];
  return nxBar(all?"classes":"class")+`<div class="n-pg">${all?nxB("go",nxT("‹ All classes","‹ אַלע כיתות"),"n-quiet n-sm","classes"):""}
  <div class="n-hd"><h2>${c?nxT("Class ","כיתה ")+nxN(nxClsName(c)):nxT("No class","אָן אַ כיתה")}</h2>${c?nxB("edit",nxT("+ Add students","+ צולייגן תלמידים"),"",NX.edit==="add"?"":"add"):""}</div>
  ${c?`<div class="n-row n-tch"><span>${te.length?nxT("Teachers: ","מלמדים: ")+nxE(te.join(", ")):nxT("No teacher yet","נאָך קיין מלמד נישט")}</span>${adm?nxB("teach",nxT("Change teachers","טוישן מלמדים"),"n-quiet n-sm")+nxB("edit",nxT("Rename class","טוישן דעם נאָמען"),"n-quiet n-sm",NX.edit==="cn"?"":"cn"):""}${adm&&!b.length?nxB("rmcls",nxT("Remove this class","אַראָפּנעמען די כיתה"),"n-bad n-sm"):""}</div>`:""}
  ${NX.edit==="cn"?`<div class="n-box"><div class="n-row"><input id="nx-cn" maxlength="60" value="${nxE(c.name)}" aria-label="${nxT("Class name","נאָמען פון דער כיתה")}">${nxB("svcn",nxT("Save","היטן"))}</div><small>${nxT("Start with the grade, like א-ב. Without it students don't see the class when they sign in.","הויב אָן מיט דער כיתה, ווי א-ב. אָן דעם זעען די תלמידים נישט די כיתה ווען זיי קומען אַריין.")}</small></div>`:""}
  ${NX.edit==="te"?nxTeachBox():""}
  ${NX.edit==="add"?`<div class="n-box"><label class="n-fld"><span>${nxT("Names, one on each line","נעמען, איינער אויף יעדער שורה")}</span><textarea id="nx-nb" rows="4" dir="auto" placeholder="${nxT("Mendel Cohen 4821","מענדל כהן 4821")}"></textarea><small>${nxT("You can type his PIN after the name, or set it later.","מען קען שרייבן זיין PIN נאָך דעם נאָמען, אָדער עס שטעלן שפּעטער.")}</small></label>${nxB("addb",nxT("Add","צולייגן"))}</div>`:""}
  ${NX.boy?"":nxMsg()}${b.length?nxTable(b,false):`<p class="n-mut">${nxT("No students yet.","נאָך קיין תלמידים נישט.")}</p>`}</div>`+nxBoyPanel();},
myboys:()=>{const b=nxMyBoys();return nxBar("myboys")+`<div class="n-pg"><div class="n-hd"><h2>${nxT("My students","מיינע תלמידים")}</h2></div>${NX.boy?"":nxMsg()}
  ${b.length?nxTable(b,true):`<p class="n-mut">${nxT("You have no class or students yet. An admin can give you some.","דו האָסט נאָך נישט קיין כיתה אָדער תלמידים. אַן אַדמין קען דיר געבן.")}</p>`}</div>`+nxBoyPanel();},
people:()=>{const f=NX.filt,list=nxPeople().filter(p=>f==="all"||(f==="te"&&p.ct.length)||(f==="tu"&&p.tut)||(f==="pr"&&p.gr.length)||(f==="ad"&&p.adm));
  return nxBar("people")+`<div class="n-pg"><div class="n-hd"><h2>${nxT("Staff","מלמדים און טוטאָרן")}</h2>${nxB("newp",nxT("+ Add a person","+ צולייגן איינעם"))}</div>
  <div class="n-chips n-filt">${[["all",nxT("Everyone","אַלע")],["te",nxT("Teachers","מלמדים")],["tu",nxT("Tutors","טוטאָרן")],...(ACCT.noPrin?[]:[["pr",nxT("Principals","מנהלים")]]),["ad",nxT("Admins","אַדמינס")]].map(x=>`<button type="button" class="n-chip" data-a="filt" data-v="${x[0]}" aria-pressed="${f===x[0]}">${x[1]}</button>`).join("")}</div>
  ${NX.draft?"":nxMsg()}<div class="n-people">${list.map(p=>`<button type="button" class="n-ppl" data-a="per" data-v="${nxE(p.key)}"><span class="n-who"><b>${nxN(p.n||p.e)}</b>${p.n&&p.e?`<small>${nxN(p.e)}</small>`:""}</span><span class="n-jobs">${nxJobs(p)}</span><span class="n-warn">${p.e?"":`<i class="n-tag n-w">${nxT("No email yet","נאָך קיין אימעיל")}</i>`}</span></button>`).join("")||`<p class="n-mut">${nxT("Nobody yet.","נאָך קיינער נישט.")}</p>`}</div></div>`+nxPerPanel();},
/* not has: the site cannot tell whether there is a password, so it says nothing */
account:()=>{const me=ACCT.staff.find(s=>s.email===acctMe())||{},e=NX.edit,has=nxHasPw();
  return nxBar("account")+`<div class="n-pg n-acct"><div class="n-hd"><h2>${nxT("My account","מיין חשבון")}</h2></div>
  <div class="n-sec n-row"><div class="n-g"><span class="n-mut">${nxT("Name","נאָמען")}</span><b>${nxN(me.name||"—")}</b></div>${e==="nm"?`<input id="nx-mn" maxlength="60" value="${nxE(me.name)}" aria-label="${nxT("Name","נאָמען")}">${nxB("svnm",nxT("Save","היטן"))}`:nxB("edit",nxT("Change","טוישן"),"n-line n-sm","nm")}</div>
  <div class="n-sec n-row"><div class="n-g"><span class="n-mut">${nxT("Email","אימעיל")}</span><b>${nxN(AUTH.email)}</b></div>${AUTH.isAdmin?"":`<span class="n-mut">${nxT("Only an admin can change it","נאָר אַן אַדמין קען עס טוישן")}</span>`}</div>
  <div class="n-sec"><div class="n-row"><div class="n-g"><span class="n-mut">${nxT("Password","פאַסוואָרט")}</span>${has?`<b>${nxT("Saved","געהיט")}</b><small>${nxT("A saved password can't be shown, not even to you. The eye shows what you type.","אַ געהיטע פאַסוואָרט קען מען נישט ווייזן, אַפילו נישט דיר. דאָס אייגל ווייזט וואָס דו שרייבסט.")}</small>`:""}</div>${e==="pw"?"":nxB("edit",has?nxT("Change","טוישן"):nxT("Set a new password","שטעלן אַ נייע פאַסוואָרט"),"n-line n-sm","pw")}</div>
   ${e==="pw"?`<form class="n-form" data-s="svpw"><input type="email" autocomplete="username" value="${nxE(AUTH.email)}" hidden>${has?nxPw("nx-o",nxT("Current password","איצטיקע פאַסוואָרט"),"current-password"):""}${nxPw("nx-n1",nxT("New password","נייע פאַסוואָרט"),"new-password",nxT("At least 8 characters","כאָטש 8 אותיות"))}${nxMsg()}${nxB("",nxT("Save new password","היטן די נייע פאַסוואָרט"),"",null,"submit")}${has?nxB("forgot",nxT("Forgot the current one? Email me a link","פאַרגעסן די איצטיקע? שיק מיר אַ לינק"),"n-quiet"):""}</form>`:nxMsg()}</div>
  <div class="n-sec n-row"><div class="n-g"><span class="n-mut">${nxT("Language","שפּראַך")}</span><b>${nxT("English","אידיש")}</b></div>${nxB("lang",lang==="yi"?"English":"אידיש","n-line n-sm")}</div>
  <div class="n-sec">${nxB("out",nxT("Sign out","אַרויס"),"n-bad")}</div></div>`;}
};
/* the list of classes for a student: null when it is here, else what to say */
function nxSchool(){
  if(NX.school)return NX.school.length?"":`<p class="n-mut">${nxT("No classes yet.","נאָך קיין כיתות נישט.")}</p>`;
  if(NX.schoolErr)return `<p class="n-err">${nxT("That didn't work. Try again.","עס האָט נישט געאַרבעט. פּרוביר נאָכאַמאָל.")}</p>${nxB("student",nxT("Try again","נאָכאַמאָל"))}`;
  return `<p class="n-mut">${tr().loading}</p>`;
}
function nxTile(c){const b=nxBoys(c.id),np=b.filter(x=>!x.has_pin).length,te=nxTeachers(c.id);
  return `<button type="button" class="n-tile n-cc" data-a="cls" data-v="${nxE(c.id)}"><b>${nxN(nxClsName(c))}</b><span>${te.length?nxE(te.join(", ")):nxT("No teacher yet","נאָך קיין מלמד נישט")}</span><span>${nBoys(b.length)}</span>${np?`<i class="n-tag n-w">${nxT(np+" without a PIN",np+" אָן אַ PIN")}</i>`:""}</button>`;}
function nxBar(on){
  const it=[];
  if(AUTH.isAdmin)it.push(["classes",nxT("Classes","כיתות")],["people",nxT("Staff","מלמדים")]);
  else{const m=myClasses(),pr=nxIsPrin();
    if(pr)it.push(["classes",nxT("Classes","כיתות")]);
    else m.forEach(c=>it.push(["class",m.length>1?nxT("Class ","כיתה ")+nxN(nxClsName(c)):nxT("My class","מיין כיתה"),c.id]));
    if(nxIsTutor()||!pr&&!m.length)it.push(["myboys",nxT("My students","מיינע תלמידים")]);}
  it.push(["account",nxT("My account","מיין חשבון")]);
  return `<div class="n-bar"><span class="n-lg"><img src="logo_tree.webp" alt=""><span>שרש ובנין</span></span><nav>${it.map(x=>`<button type="button" data-a="${x[2]?"cls":"go"}" data-v="${nxE(x[2]||x[0])}"${x[0]===on&&(!x[2]||x[2]===NX.cls)?' aria-current="page"':""}>${x[1]}</button>`).join("")}</nav><button type="button" class="n-out" data-a="out">${nxT("Sign out","אַרויס")}</button></div>`;
}
function nxFind(){const q=NX.q.trim().toLowerCase();let r="";
  const adm=AUTH.isAdmin,mine=new Set(myClasses().map(c=>c.id));
  if(q){const b=ACCT.students.filter(x=>(adm||mine.has(x.class_id))&&String(x.name).toLowerCase().includes(q)),p=!adm?[]:nxPeople().filter(x=>(x.n+" "+x.e).toLowerCase().includes(q)).slice(0,10);
    r=`<div class="n-res">${b.slice(0,20).map(x=>`<button type="button" data-a="fb" data-v="${nxE(x.id)}"><b>${nxN(x.name)}</b><span class="n-mut">${nxN(nxClsName(ACCT.classes.find(c=>c.id===x.class_id)))}</span></button>`).join("")}${b.length>20?`<p class="n-mut">${nxT("And "+(b.length-20)+" more. Type more of the name.","און נאָך "+(b.length-20)+". שרייב מער פון דעם נאָמען.")}</p>`:""}${p.map(x=>`<button type="button" data-a="per" data-v="${nxE(x.key)}"><b>${nxN(x.n||x.e)}</b><span class="n-mut">${nxT("Staff","מלמדים")}</span></button>`).join("")}${b.length+p.length?"":`<p>${nxT("Nobody found.","קיינער נישט געפונען.")}</p>`}</div>`;}
  const l=adm?nxT("Find any student or staff member","זוך אַ תלמיד אָדער מלמד"):nxT("Find any student","זוך אַ תלמיד");
  return `<div class="n-find"><input type="search" id="nx-q" value="${nxE(NX.q)}" aria-label="${l}" placeholder="${l}"></div>${r}`;}
const nxPin=m=>nxLocked(m)?`<span class="n-tag n-w">${nxT("Locked","פאַרשלאָסן")}</span>`:m.pin_shown?`<span class="n-pn">${nxE(m.pin_shown)}</span>`
  :m.has_pin?`<span class="n-tag" title="${nxT("It will show after he next signs in","מ׳וועט עס זען ווען ער לייגט זיך אַריין נאָכאַמאָל")}">${nxT("Has a PIN","האָט אַ PIN")}</span>`:`<span class="n-tag n-w">${nxT("No PIN","קיין PIN")}</span>`;
function nxTable(b,tut){
  const hd=[{n:nxT("Level","לעוועל")},{n:nxT("Now learning","לערנט איצט")}];
  return `<table class="n-table"><thead><tr><th>${nxT("Name","נאָמען")}</th>${tut?`<th>${nxT("Class","כיתה")}</th>`:""}<th>PIN</th>${hd.map((s,i)=>`<th class="${i?"n-wide":""}">${s.n}</th>`).join("")}</tr></thead><tbody>${b.map(m=>{const l=nxLearner(m.id);
    return `<tr data-a="boy" data-v="${nxE(m.id)}"><td><button type="button" class="n-nmb">${nxN(m.name)}</button>${l.placed?"":`<small>${nxT("No test yet","נאָך נישט געטאָן די אַרבעט")}</small>`}</td>${tut?`<td>${nxN(nxClsName(ACCT.classes.find(c=>c.id===m.class_id)))}</td>`:""}<td>${nxPin(m)}</td><td>${nxLv(nxLevels(l)[0])}</td><td class="n-wide">${nxE(stageName(pathStage(pathNow(l))))}</td></tr>`;}).join("")}</tbody></table>`;}
const nxJobs=p=>{const o=[];if(p.adm)o.push(nxT("Admin","אַדמין"));
  if(p.gr.length)o.push(nxT("Principal of ","מנהל פון ")+p.gr.map(gradeLabel).join(", "));
  if(p.ct.length)o.push(nxT("Teacher of ","מלמד פון ")+p.ct.map(x=>nxClsName(ACCT.classes.find(c=>c.id===x.class_id))).filter(Boolean).sort().join(", "));
  if(p.tut)o.push(nxT("Tutor of ","טוטאָר פון ")+nBoys(p.tut.length));
  return o.length?o.map(x=>`<i class="n-tag">${nxE(x)}</i>`).join(""):`<i class="n-tag n-w">${nxT("No class or students","קיין כיתה אָדער תלמידים")}</i>`;};
/* who teaches this class: nothing is saved until he presses Save */
function nxTeachBox(){
  const sel=NX.tsel||[],gone=nxPeople().filter(p=>!p.e&&p.ct.length===1&&p.ct[0].class_id===NX.cls&&!sel.includes(p.key));
  return `<div class="n-box"><p>${nxT("Tap who teaches this class.","דריק ווער עס לערנט מיט דער כיתה.")}</p><div class="n-chips">${nxPeople().map(p=>`<button type="button" class="n-chip" data-a="tt" data-v="${nxE(p.key)}" aria-pressed="${sel.includes(p.key)}">${nxN(p.n||p.e)}</button>`).join("")}${nxB("newp",nxT("+ Someone new","+ אַ נייעם"),"n-line n-sm")}</div>
  ${gone.map(p=>`<p class="n-err">${nxN(p.n)} ${nxT("has no email and no other class, so the name will come off the staff list.","האָט נישט קיין אימעיל און קיין אַנדערע כיתה, און וועט אַראָפּ פון דער רשימה.")}</p>`).join("")}
  <div class="n-row">${nxB("svte",nxT("Save","היטן"))}${nxB("edit",nxT("Cancel","ניין"),"n-quiet","")}</div></div>`;}
function nxBoyPanel(){
  const b=NX.boy&&stuMeta(NX.boy);if(!b)return "";
  const adm=AUTH.isAdmin,man=canManage(b.id),l=nxLearner(b.id),lock=nxLocked(b),e=NX.edit,cls=ACCT.classes.find(c=>c.id===b.class_id);
  const tu=ACCT.tutors.filter(t=>t.student_id===b.id),mv=man?(adm?ACCT.classes:myClasses()):[];
  const free=adm?nxPeople().filter(p=>p.tut&&!tu.some(t=>t.email===p.e)):[];
  /* before he has done anything the "where am I holding" test would open in
     place of his report */
  const began=!!(l.placed||l.plskip||Object.keys(l.skills||{}).some(k=>l.skills[k]&&l.skills[k].a));
  return nxPanel(b.name,`${e==="bn"?`<div class="n-row n-first"><input id="nx-bn" maxlength="40" value="${nxE(b.name)}" aria-label="${nxT("Name","נאָמען")}">${nxB("svbn",nxT("Save","היטן"),"n-sm")}</div>`:`<h2>${nxN(b.name)}</h2>${man?nxB("edit",nxT("Fix the name","פאַרריכטן דעם נאָמען"),"n-quiet n-sm","bn"):""}`}
  <div class="n-row n-do">${nxB("learn",nxT("Learn with him","לערנען מיט אים"))}${began?nxB("rep",nxT("His report","זיין באַריכט"),"n-line"):""}</div>${nxMsg()}
  <div class="n-sec"><div class="n-row"><div class="n-g"><span class="n-mut">PIN</span>${b.pin_shown?`<b class="n-pn n-bigpin">${nxE(b.pin_shown)}</b>`:`<b>${b.has_pin?nxT("It will show after he next signs in","מ׳וועט עס זען ווען ער לייגט זיך אַריין נאָכאַמאָל"):nxT("None yet","נאָך נישט")}</b>`}</div>${lock?nxB("unl",nxT("Unlock now","אויפמאַכן"),"n-sm"):""}${e!=="pin"?nxB("edit",b.has_pin?nxT("Change PIN","טוישן PIN"):nxT("Set a PIN","שטעלן אַ PIN"),"n-line n-sm","pin"):""}</div>
   ${e==="pin"?`<div class="n-row n-pinrow"><input id="nx-np" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="${nxT("New PIN, 4 numbers","נייער PIN, 4 נומערן")}" placeholder="${nxT("4 numbers","4 נומערן")}">${nxB("svpin",nxT("Save","היטן"),"n-sm")}</div>`:""}
   ${lock?`<p class="n-mut">${nxT("Locked after 5 wrong tries. It opens by itself after 15 minutes.","פאַרשלאָסן נאָך 5 מאָל נישט ריכטיג. עס עפנט זיך אַליין נאָך 15 מינוט.")}</p>`:""}</div>
  <div class="n-sec"><p><b>${nxT("Where he is holding","וואו ער האַלט")}</b><br><span class="n-mut">${nxT("Words learned: ","געלערנטע ווערטער: ")}${wordsLearned(l)} · ${nxT("Medals: ","מעדאַלן: ")}${medCount(l)}</span></p>${l.placed?"":`<p class="n-mut">${nxT("He has not taken the test yet.","ער האָט נאָך נישט געטאָן די אַרבעט „וואו האַלט איך?”.")}</p>`}
   <div class="n-lvl">${nxLevels(l).map(s=>`<span>${s.n}</span><i><b style="width:${Math.round(100*s.at/s.of)}%"></b></i>${nxLv(s)}`).join("")}</div></div>
  <div class="n-sec">${mv.length>1||(adm&&!cls)?`<label class="n-fld"><span>${nxT("Class","כיתה")}</span><select id="nx-mv">${cls?"":`<option value="">—</option>`}${mv.map(c=>`<option value="${nxE(c.id)}"${c.id===b.class_id?" selected":""}>${nxE(nxClsName(c))}</option>`).join("")}</select></label>`:`<p>${nxT("Class ","כיתה ")}${nxN(nxClsName(cls)||"—")}</p>`}
   ${tu.length||adm?`<p class="n-lab">${nxT("Tutor","טוטאָר")}</p>`:""}<div class="n-chips">${tu.map(t=>adm?`<button type="button" class="n-chip" aria-pressed="true" data-a="untut" data-v="${nxE(t.email)}" aria-label="${nxT("Take off ","אַראָפּנעמען ")}${nxE(staffName(t.email))}">${nxN(staffName(t.email))} ✕</button>`:`<span class="n-tag">${nxN(staffName(t.email))}</span>`).join("")}</div>
   ${adm?(free.length?`<select id="nx-tu" aria-label="${nxT("Add a tutor","צולייגן אַ טוטאָר")}"><option value="">${nxT("Add a tutor…","צולייגן אַ טוטאָר…")}</option>${free.map(p=>`<option value="${nxE(p.e)}">${nxE(p.n||p.e)}</option>`).join("")}</select>`:tu.length?"":`<p class="n-mut">${nxT("Tutors are added on the Staff page.","טוטאָרן לייגט מען צו אונטער „מלמדים“.")}</p>`):""}</div>
  ${man?`<div class="n-sec">${e==="rm"?`<p><b>${nxT("Remove him, and everything he has learned here?","אים אַראָפּנעמען, מיט אַלץ וואָס ער האָט דאָ געלערנט?")}</b></p><div class="n-row">${nxB("rmb",nxT("Yes, remove","יאָ, אַראָפּנעמען"),"n-bad")}${nxB("edit",nxT("No","ניין"),"n-line","")}</div>`:nxB("edit",nxT("Remove student","אַראָפּנעמען דעם תלמיד"),"n-quiet n-sm","rm")}</div>`:""}`);}
function nxPerPanel(){
  const d=NX.draft;if(!d)return "";
  if(NX.done){const o=NX.done;return nxPanel(o.n,`<h2>${nxN(o.n)}</h2><p class="n-ok">${nxT("Saved.","געהיט.")}</p>${o.e?`<p>${nxT("Send this so they can get in:","שיק דאָס, אַז מען זאָל קענען אַריין:")}</p><div class="n-say" id="nx-say">${nxT("Open","עפן")} <bdi>${nxE(location.origin+location.pathname)}</bdi> ${nxT("and press “I'm staff”.\nThen press “First time here” and type this email: ","און דריק „איך בין פון די מלמדים“.\nדערנאָך דריק „דאָס ערשטע מאָל“ און שרייב דעם אימעיל: ")}<bdi>${nxE(o.e)}</bdi></div>${nxB("copy",nxT("Copy the message","קאָפּירן"),"n-line")}`
    :`<p>${nxT("Add an email when you have it. Until then this person cannot sign in.","לייג צו דעם אימעיל ווען דו האָסט אים. ביז דעמאָלט קען מען זיך נישט אַריינלייגן.")}</p>`}`);}
  const q=NX.tq.trim().toLowerCase(),mine=d.key===acctMe();
  const ch=(k,l,on,body,off)=>`<div class="n-job"><label><input type="checkbox" id="nx-j-${k}" ${on?"checked":""} ${off?"disabled":""}>${l}</label>${on?body:""}</div>`;
  return nxPanel(d.key?d.n:nxT("Add a person","צולייגן איינעם"),`<h2>${d.key?nxN(d.n||d.e):nxT("Add a person","צולייגן איינעם")}</h2>
  ${nxFld("nx-dn",nxT("Name","נאָמען"),d.n,'maxlength="60" autocomplete="off"')}${nxFld("nx-de",nxT("Email","אימעיל")+(mine?"":` <span class="n-mut">${nxT("(can wait)","(קען וואַרטן)")}</span>`),d.e,'type="email" dir="ltr" autocomplete="off"'+(mine?" readonly":""))}
  <p class="n-lab">${nxT("What does this person do?","וואָס טוט ער דאָ?")}</p>
  ${ch("te",nxT("Teaches a class","לערנט מיט אַ כיתה"),d.te,`<div class="n-chips">${ACCT.classes.map(c=>`<button type="button" class="n-chip" data-a="dc" data-v="${nxE(c.id)}" aria-pressed="${d.cls.includes(c.id)}">${nxN(nxClsName(c))}</button>`).join("")}</div>`)}
  ${ch("tu",nxT("Tutors certain students","טוטאָר פון געוויסע תלמידים"),d.tut,`<div class="n-chips">${(d.tut||[]).map(stuMeta).filter(Boolean).map(b=>`<button type="button" class="n-chip" aria-pressed="true" data-a="dt" data-v="${nxE(b.id)}" aria-label="${nxT("Take off ","אַראָפּנעמען ")}${nxE(b.name)}">${nxN(b.name)} ✕</button>`).join("")}</div><input id="nx-tq" type="search" value="${nxE(NX.tq)}" placeholder="${nxT("Type a student's name","שרייב אַ תלמידס נאָמען")}" aria-label="${nxT("Type a student's name","שרייב אַ תלמידס נאָמען")}">${q?`<div class="n-res">${ACCT.students.filter(b=>String(b.name).toLowerCase().includes(q)&&!d.tut.includes(b.id)).slice(0,8).map(b=>`<button type="button" data-a="dt" data-v="${nxE(b.id)}"><b>${nxN(b.name)}</b><span class="n-mut">${nxN(nxClsName(ACCT.classes.find(c=>c.id===b.class_id)))}</span></button>`).join("")||`<p>${nxT("Nobody found.","קיינער נישט געפונען.")}</p>`}</div>`:""}`)}
  ${ACCT.noPrin?"":ch("pr",nxT("Principal: sees and manages every student in the grades you pick","מנהל: זעט און פירט אָן מיט אַלע תלמידים אין די כיתות וואָס דו קלייבסט"),d.gr,`<div class="n-chips">${[...new Set(byGrade(ACCT.classes).map(g=>g.g).filter(Boolean).concat(d.gr||[]))].sort().map(g=>`<button type="button" class="n-chip" data-a="dg" data-v="${nxE(g)}" aria-pressed="${(d.gr||[]).includes(g)}">${gradeLabel(g)}</button>`).join("")}</div>`)}
  ${ch("ad",nxT("Admin: sees and changes everything","אַדמין: זעט און טוישט אַלץ"),d.adm,"",mine)}
  ${nxMsg()}<div class="n-row">${nxB("svp",nxT("Save","היטן"))}${d.key&&!mine?(NX.edit==="rp"?nxB("rmp",nxT("Yes, remove","יאָ, אַראָפּנעמען"),"n-bad"):nxB("edit",nxT("Remove from staff","אַראָפּנעמען"),"n-quiet","rp")):""}</div>`);}

/* ---------- which screen ---------- */
function nxHome(){if(nxHasAll())return ["classes",null];const m=myClasses();return m.length?["class",m[0].id]:["myboys",null];}
function nxRoute(){
  if(AUTH.pwMust&&authReady)return "newpw";
  if(!authReady||booting)return "load";
  if(AUTH.student)return "lost";
  if(!AUTH.session){
    if(lsGet("stafflock"))lsSet("stafflock",null);
    if(NX.r==="pin"&&!(NX.boy&&NX.boy.name))NX.r="pickname";
    return ["pickclass","pickname","pin","login","first"].indexOf(NX.r)>=0?NX.r:(NX.r="front");
  }
  if(!AUTH.isTutor)return "nolist";
  if(store.mode!=="db"||store.failed)return "fail";
  if(lsGet("stafflock")&&nxHasPw())return "lock";
  if(!ACCT){
    if(!NX.loading){NX.loading=true;const end=()=>{NX.loading=false;if(acctErr){NX.msg=acctErr;acctErr="";}render();};loadAcct().then(end,e=>{acctErr=acctMsg(e);ACCT=ACCT||{staff:[],classes:[],ct:[],students:[],tutors:[],prin:[]};end();});}
    return "load";
  }
  const adm=AUTH.isAdmin,ok={classes:nxHasAll(),people:adm,account:true,myboys:!adm,
    class:NX.cls===""?adm:(adm?ACCT.classes:myClasses()).some(c=>c.id===NX.cls)};
  if(!ok[NX.r]){const h=nxHome();NX.r=h[0];NX.cls=h[1];NX.boy=null;}
  return NX.r;
}
function viewNx(){
  document.body.classList.add("welcoming","nx-on");document.body.classList.remove("insec");
  const r=nxRoute(),key=[r,NX.cls,NX.boy&&NX.boy.id||NX.boy,NX.edit,NX.draft?NX.draft.key||"new":"",!!NX.done,NX.sent,lang].join("|");
  const old=NXROOT,same=old&&key===NXKEY,held={};let at=null;
  /* the page is drawn again after every change; what is half typed stays */
  if(old){old.querySelectorAll("input[id],textarea[id],#nx-ng,#nx-nl").forEach(i=>{held[i.id]=i.type==="checkbox"?null:[i.value,i.type];});at=old._at||null;}
  const w=NXROOT=el("div","nx");NXKEY=key;w.lang=lang;w.dir=tr().dir;
  w.innerHTML=NXV[r]()+(NX.toast?`<div class="n-toast" role="status">${nxE(NX.toast)}</div>`:"");
  const op=old&&old.querySelector(".n-panel"),sc=op?old._sc||0:0;
  host.appendChild(w);
  if(same)Object.keys(held).forEach(id=>{const i=w.querySelector("#"+id);if(!i||!held[id]||i.type==="checkbox")return;
    i.value=held[id][0];if(held[id][1]==="text"&&i.type==="password")NXA.eye(id);});
  const p=w.querySelector(".n-panel");
  if(p){if(op)p.scrollTop=sc;p.addEventListener("scroll",()=>{w._sc=p.scrollTop;});w._sc=p.scrollTop;}
  document.body.classList.toggle("nx-panel",!!p);
  w.addEventListener("focusin",e=>{const t=e.target;w._at=t.id?"#"+t.id:t.dataset&&t.dataset.a?`[data-a="${t.dataset.a}"]`+(t.dataset.v!=null?`[data-v="${CSS.escape(t.dataset.v)}"]`:""):null;});
  let f=null;
  if(at&&same)f=w.querySelector(at);
  else if(!same)f=w.querySelector("#nx-bn,#nx-np,#nx-mn,#nx-cn,#nx-nb,#nx-lp,#nx-o")||(p&&!op?p.querySelector(".n-x"):null);
  if(f){try{f.focus({preventScroll:true});}catch(e){}}
}
/* Back on the phone, one step at a time (back.js) */
function nxDeep(){
  if(!authReady||booting||!ACCT&&AUTH.session)return false;
  if(!AUTH.session)return !!NX.r&&NX.r!=="front";
  const h=nxHome();return !!(NX.boy||NX.draft||NX.r!==h[0]||(h[1]&&NX.cls!==h[1]));
}
function nxBack(){
  if(NX.boy&&AUTH.session||NX.draft)return NXA.close();
  if(!AUTH.session)return nxGo({pin:"pickname",pickname:"pickclass",first:"login"}[NX.r]||"front");
  const h=nxHome();nxGo(h[0],{cls:h[1]});
}

/* ---------- what the buttons do ---------- */
function nxGo(r,o){Object.assign(NX,{r:r,msg:"",good:"",edit:"",q:"",draft:null,done:null,tq:"",tsel:null,pin:"",show:false,sent:false},r==="pin"?{}:{boy:null},o||{});
  render();try{window.scrollTo({top:0});}catch(e){}}
const nxVal=id=>{const e=NXROOT&&NXROOT.querySelector("#nx-"+id);return e?e.value.trim():"";};
/* passwords are taken exactly as typed */
const nxRaw=id=>{const e=NXROOT&&NXROOT.querySelector("#nx-"+id);return e?e.value:"";};
function nxSay(m){NX.toast=m;clearTimeout(nxToastT);nxToastT=setTimeout(()=>{NX.toast="";const e=document.querySelector(".n-toast");if(e)e.remove();},2800);}
function nxErr(m){NX.good="";NX.msg=m;render();}
/* saves something and reads the lists again. fn throws or gives {error} when
   it did not work; ok() runs only when it did. */
async function nxDo(fn,ok){
  if(NX.busy)return;NX.busy=true;NX.msg="";NX.good="";let bad="";
  try{const r=await fn();if(r&&r.error)bad=acctMsg(r.error);}catch(e){bad=acctMsg(e);}
  try{await loadAcct();}catch(e){bad=bad||acctMsg(e);}
  if(acctErr){bad=bad||acctErr;acctErr="";}
  NX.busy=false;NX.msg=bad;if(!bad&&ok)ok();render();
}
async function nxStep(p){const r=await p;if(r&&r.error)throw r.error;}
/* the form for a person: what is typed is kept before the page is redrawn */
function nxKeep(){const d=NX.draft;if(d&&NXROOT.querySelector("#nx-dn")){d.n=nxVal("dn");d.e=nxVal("de").toLowerCase();}}
/* one person: his name and email, whether he is an admin, his classes, his
   boys. o is how he was (null for a new one). */
async function nxSavePerson(o,d){
  const A=AUTH.acct,cls=d.te?d.cls:[],em=d.e,was=o&&o.e?o:null;
  if(was&&em&&em!==was.e)await nxStep(A.changeEmail(was.e,em));
  if(em){
    if(!was)await nxStep(A.addStaff(em,d.n,{admin:d.adm,tutor:!!d.tut}));
    else{
      if(was.adm!==d.adm)await nxStep(A.setAdmin(em,d.adm));
      if(!!was.tut!==!!d.tut)await nxStep(A.setTutorRole(em,!!d.tut));
      if(was.n!==d.n)await nxStep(A.renameStaff(em,d.n));
    }
  }
  if(em){const hg=o?o.gr:[],ng=d.gr||[];
    for(const g of hg)if(ng.indexOf(g)<0)await nxStep(A.setGrade(em,g,false));
    for(const g of ng)if(hg.indexOf(g)<0)await nxStep(A.setGrade(em,g,true));}
  const rows=o?o.ct:[];
  for(const x of rows){
    if(cls.indexOf(x.class_id)<0)await nxStep(A.removeTeacher(x.id));
    else if((x.name||"")!==d.n||(x.email||"")!==em)await nxStep(A.editTeacher(x.id,d.n,em));
  }
  for(const c of cls)if(!rows.some(x=>x.class_id===c))await nxStep(A.addTeacher(c,d.n,em));
  const had=was&&was.tut||[],now=d.tut||[];
  for(const b of had)if(now.indexOf(b)<0)await nxStep(A.setTutor(b,em||was.e,false));
  for(const b of now)if(had.indexOf(b)<0)await nxStep(A.setTutor(b,em,true));
  if(was&&!em)await nxStep(A.removeStaff(was.e));
}
/* names, one on a line or with commas; four numbers after a name are his PIN */
function nxNames(t){
  const out=[];
  String(t||"").split(/[\n,;]+/).forEach(x=>{x=x.trim();if(!x)return;
    if(/^\d{4}$/.test(x)&&out.length&&!out[out.length-1].pin){out[out.length-1].pin=x;return;}
    const m=/^(.*?)[\s\-–:]+(\d{4})$/.exec(x);out.push(m?{n:m[1].trim().slice(0,40),pin:m[2]}:{n:x.slice(0,40),pin:""});});
  return out.filter(x=>x.n);
}
function nxLearn(id,report){
  const l=learners.find(x=>x.id===id);
  if(!l){nxErr(nxT("His work did not load. Reload the page and try again.","זיין אַרבעט האָט זיך נישט אָנגעלאָדן. פּרוביר נאָכאַמאָל."));return;}
  if(nxHasPw())lsSet("stafflock",1);
  NX.boy=null;NX.edit="";ACCT=null;
  enterAs(ensure(l));if(report){subView="report";render();}
}
async function nxKidIn(){
  NX.busy=true;const pin=NX.pin,b=NX.boy;
  const r=await AUTH.studentLogin(null,b.id,pin);
  if(r&&r.ok){lsSet("cur",b.id);location.reload();return;}
  NX.busy=false;NX.pin="";
  nxErr((r&&r.why==="nopin")?nxT("Your teacher hasn't made a PIN for you yet.","דיין מלמד האָט נאָך נישט געמאַכט קיין PIN פאַר דיר.")
    :(r&&r.why==="locked")?nxT("Too many wrong tries. Wait "+(r.minutes||15)+" minutes, or ask your teacher.","צו פיל מאָל נישט ריכטיג. וואַרט "+(r.minutes||15)+" מינוט, אָדער בעט דיין מלמד.")
    :(r&&r.why==="wrong"&&r.left<=2)?nxT("Not right. "+r.left+(r.left===1?" try":" tries")+" left.","נישט ריכטיג. דו קענסט נאָך פּרובירן "+r.left+" מאָל.")
    :(r&&r.why==="wrong")?nxT("Not right, try again.","נישט ריכטיג, פּרוביר נאָכאַמאָל.")
    :nxT("That didn't work. Try again.","עס האָט נישט געאַרבעט. פּרוביר נאָכאַמאָל."));
}
function nxPwErr(e){const t=String(e&&e.message||"");
  return /different from the old/i.test(t)?nxT("That is the same as the old one. Choose a new one.","דאָס איז די זעלבע ווי די אַלטע. קלייב אַ נייע."):nxT("That didn't work: ","עס האָט נישט געאַרבעט: ")+t;}
/* waits for one thing at a time, so a double press does it once */
async function nxWait(fn){if(NX.busy)return;NX.busy=true;try{await fn();}catch(e){NX.msg=acctMsg(e);}NX.busy=false;render();}
const NXA={
  go:v=>nxGo(v),
  lang:()=>{lang=lang==="yi"?"en":"yi";lsSet("lang",lang);try{localStorage.setItem("sb_lang",lang);}catch(e){}nxKeep();render();},
  reload:()=>location.reload(),stuout:()=>AUTH.studentLogout(),out:()=>AUTH.signOut(),google:()=>AUTH.signIn(),
  look:()=>enterAs(guestRec()),stay:()=>{if(rec)enterAs(rec);},
  /* the class picked last on this computer is remembered */
  student:()=>{NX.schoolErr=false;const k=lsGet("stucls");
    nxGo(k&&(!NX.school||NX.school.some(c=>c.id===k))?"pickname":"pickclass",{cls:k||null});
    AUTH.school().then(r=>{if(r.error){NX.schoolErr=!NX.school;}else{NX.school=r.data||[];
        if(NX.r==="pickname"&&!NX.school.some(c=>c.id===NX.cls))NX.r="pickclass";}
      if(!welcomed)render();});},
  kcls:v=>{lsSet("stucls",v);nxGo("pickname",{cls:v});},
  kboy:v=>{const c=NX.school.find(x=>x.id===NX.cls),b=c&&c.boys.find(x=>x.id===v);if(b)nxGo("pin",{boy:b});},
  pinshow:()=>{NX.show=!NX.show;render();},
  key:v=>{if(NX.busy)return;NX.msg="";NX.pin=v==="x"?NX.pin.slice(0,-1):(NX.pin+v).slice(0,4);render();if(NX.pin.length===4)nxKidIn();},
  eye:v=>{const i=NXROOT.querySelector("#"+v),b=i.nextElementSibling,s=i.type==="password";i.type=s?"text":"password";b.innerHTML=nxEyeSvg(s);
    b.title=s?nxT("Hide","באַהאַלטן"):nxT("Show","ווייזן");b.setAttribute("aria-label",b.title);b.setAttribute("aria-pressed",s);},
  tofirst:()=>{const m=nxVal("em");nxGo("first",{mail:m});},
  signin:()=>{const e=nxVal("em"),p=nxRaw("pw");NX.mail=e;
    if(!okMail(e))return nxErr(nxT("Type your email.","שרייב דיין אימעיל."));if(!p)return nxErr(nxT("Type your password.","שרייב דיין פאַסוואָרט."));
    nxWait(async()=>{const r=await AUTH.signInPw(e,p);if(r&&r.error)NX.msg=nxT("Email or password is not right.","דער אימעיל אָדער פאַסוואָרט איז נישט ריכטיג.");else location.reload();});},
  send:()=>{const e=nxVal("em");NX.mail=e;if(!okMail(e))return nxErr(nxT("Type your email.","שרייב דיין אימעיל."));
    nxWait(async()=>{const r=await AUTH.emailLink(e);if(r&&r.error)NX.msg=linkErrText(r.error);else{NX.msg="";NX.sent=true;}});},
  newpw:()=>{const a=nxRaw("n1");if(a.length<8)return nxErr(nxT("At least 8 characters.","כאָטש 8 אותיות."));if(a!==nxRaw("n2"))return nxErr(nxT("The two are not the same.","די צוויי זיינען נישט די זעלבע."));
    nxWait(async()=>{const r=await AUTH.setPassword(a);NX.msg=r&&r.error?nxPwErr(r.error):"";if(!NX.msg)lsSet("stafflock",null);});},
  unlock:()=>{const p=nxRaw("lp");if(!p)return;nxWait(async()=>{if(await AUTH.verifyPw(p)){lsSet("stafflock",null);NX.msg="";ACCT=null;}else NX.msg=nxT("Not right, try again.","נישט ריכטיג, פּרוביר נאָכאַמאָל.");});},
  edit:v=>{nxKeep();NX.edit=v||"";NX.msg="";NX.good="";render();},
  close:()=>{if(NX.busy)return;Object.assign(NX,{boy:null,draft:null,done:null,edit:"",msg:"",tq:""});render();},
  /* --- classes --- */
  cls:v=>nxGo("class",{cls:v}),
  fb:v=>{const m=stuMeta(v);nxGo("class",{cls:m.class_id||"",boy:v});},
  mkcls:()=>{const n=nxVal("ng")+"-"+nxVal("nl");if(ACCT.classes.some(c=>nxClsName(c).replace(/\s/g,"")===n))return nxErr(nxT("That class is already there.","די כיתה איז שוין דאָ."));
    nxDo(()=>AUTH.acct.addClass(n),()=>{const c=ACCT.classes.find(x=>x.name===n);if(c)Object.assign(NX,{r:"class",cls:c.id,edit:"add"});});},
  svcn:()=>{const n=nxVal("cn");if(n)nxDo(()=>AUTH.acct.renameClass(NX.cls,n),()=>{NX.edit="";});},
  rmcls:()=>nxDo(()=>AUTH.acct.removeClass(NX.cls),()=>{NX.r="classes";}),
  teach:()=>{NX.tsel=nxPeople().filter(p=>p.ct.some(x=>x.class_id===NX.cls)).map(p=>p.key);NXA.edit(NX.edit==="te"?"":"te");},
  tt:v=>{NX.tsel=NX.tsel.indexOf(v)>=0?NX.tsel.filter(x=>x!==v):NX.tsel.concat(v);render();},
  svte:()=>{const sel=NX.tsel,cid=NX.cls;nxDo(async()=>{for(const p of nxPeople()){const x=p.ct.find(y=>y.class_id===cid),on=sel.indexOf(p.key)>=0;
      if(on&&!x)await nxStep(AUTH.acct.addTeacher(cid,p.n||p.e,p.e));if(!on&&x)await nxStep(AUTH.acct.removeTeacher(x.id));}},()=>{NX.edit="";});},
  addb:()=>{const list=nxNames(nxVal("nb")),cid=NX.cls,have=new Set(nxBoys(cid).map(b=>String(b.name).trim().toLowerCase())),twice=[];let k=0;
    if(!list.length)return;
    nxDo(async()=>{for(const x of list){const key=x.n.toLowerCase();if(have.has(key)){twice.push(x.n);continue;}
        const l=await addLearner(x.n,cid);have.add(key);k++;if(x.pin)await nxStep(AUTH.setPin(l.id,x.pin));}},
      ()=>{NX.edit="";if(k)nxSay(nxT(k===1?"Added":k+" added",k===1?"צוגעלייגט":k+" צוגעלייגט"));if(twice.length)NX.msg=nxT("Already in this class: ","שוין אין דער כיתה: ")+twice.join(", ");});},
  /* --- one boy --- */
  boy:v=>{NX.boy=v;NX.edit="";NX.msg="";NX.good="";render();},
  svbn:()=>{const n=nxVal("bn"),id=NX.boy;if(!n)return;nxDo(async()=>{await nxStep(AUTH.acct.renameStudent(id,n));
      /* his saved record carries the name too; the merge keeps every other
         thing in it exactly as his own computer last saved it */
      const l=learners.find(x=>x.id===id);if(l){ensure(l).name=n;saveChain=saveChain.then(()=>store.save(l)).catch(()=>{});await saveChain;}},()=>{NX.edit="";});},
  svpin:()=>{const p=nxVal("np");if(!/^\d{4}$/.test(p))return nxErr(nxT("A PIN is 4 numbers.","אַ PIN איז 4 נומערן."));nxDo(()=>AUTH.setPin(NX.boy,p),()=>{NX.edit="";nxSay(nxT("PIN saved","דער PIN איז געהיט"));});},
  unl:()=>nxDo(()=>AUTH.unlockPin(NX.boy),()=>nxSay(nxT("Unlocked","אויפגעמאַכט"))),
  untut:v=>nxDo(()=>AUTH.acct.setTutor(NX.boy,v,false)),
  rmb:()=>{const id=NX.boy;nxDo(async()=>{await store.drop(id);learners=learners.filter(x=>x.id!==id);if(rec&&rec.id===id)rec=null;},()=>{NX.boy=null;NX.edit="";nxSay(nxT("Removed","אַראָפּגענומען"));});},
  learn:()=>nxLearn(NX.boy),rep:()=>nxLearn(NX.boy,true),
  /* --- staff --- */
  filt:v=>{NX.filt=v;render();},
  newp:()=>{const c=NX.r==="class"?[NX.cls]:[];nxGo("people",{draft:{key:"",n:"",e:"",cls:c,te:c.length>0,tut:null,gr:null,adm:false}});},
  per:v=>{const p=nxPeople().find(x=>x.key===v);if(p)nxGo("people",{draft:{key:p.key,n:p.n,e:p.e,cls:p.ct.map(x=>x.class_id),te:p.ct.length>0,tut:p.tut?p.tut.slice():null,gr:p.gr.length?p.gr.slice():null,adm:p.adm}});},
  dc:v=>{nxKeep();const d=NX.draft;d.cls=d.cls.indexOf(v)>=0?d.cls.filter(c=>c!==v):d.cls.concat(v);render();},
  dg:v=>{nxKeep();const d=NX.draft;d.gr=d.gr.indexOf(v)>=0?d.gr.filter(g=>g!==v):d.gr.concat(v);render();},
  dt:v=>{nxKeep();const d=NX.draft;d.tut=d.tut.indexOf(v)>=0?d.tut.filter(c=>c!==v):d.tut.concat(v);NX.tq="";const i=NXROOT.querySelector("#nx-tq");if(i)i.value="";render();},
  svp:()=>{nxKeep();const d=NX.draft,o=d.key?nxPeople().find(p=>p.key===d.key):null;
    const m=!d.n?nxT("Type a name.","שרייב אַ נאָמען."):d.e&&!okMail(d.e)?nxT("That email is not right.","דער אימעיל איז נישט ריכטיג."):d.gr&&!d.gr.length?nxT("Pick at least one grade for the principal.","קלייב כאָטש איין כיתה פאַר דעם מנהל."):!(d.te&&d.cls.length)&&!d.tut&&!d.gr&&!d.adm?nxT("Choose what this person does.","קלייב וואָס ער טוט דאָ.")
      :(d.tut||d.gr||d.adm)&&!d.e?nxT("A tutor, principal or admin needs an email.","אַ טוטאָר, מנהל אָדער אַדמין דאַרף האָבן אַן אימעיל."):d.e&&ACCT.staff.some(s=>s.email===d.e&&s.email!==d.key)?nxT("That email is already on the list.","דער אימעיל איז שוין דאָ."):"";
    if(m)return nxErr(m);
    nxDo(()=>nxSavePerson(o,d),()=>{if(d.key&&d.key===d.e){NX.draft=null;nxSay(nxT("Saved","געהיט"));}else NX.done={n:d.n,e:d.e};});},
  rmp:()=>{const p=nxPeople().find(x=>x.key===NX.draft.key);nxDo(async()=>{for(const x of p.ct)await nxStep(AUTH.acct.removeTeacher(x.id));if(p.e)await nxStep(AUTH.acct.removeStaff(p.e));},()=>{NX.draft=null;NX.edit="";nxSay(nxT("Removed","אַראָפּגענומען"));});},
  copy:()=>{const t=NXROOT.querySelector("#nx-say").textContent;const no=()=>{nxSay(nxT("Select the text and copy it","קאָפּיר עס מיט דער האַנט"));render();};
    try{navigator.clipboard.writeText(t).then(()=>{nxSay(nxT("Copied","קאָפּירט"));render();},no);}catch(e){no();}},
  /* --- my account --- */
  svnm:()=>{const n=nxVal("mn");if(n)nxDo(()=>AUTH.setMyName(n),()=>{NX.edit="";});},
  svpw:()=>{const o=nxRaw("o"),a=nxRaw("n1"),has=nxHasPw();if(has&&!o)return nxErr(nxT("Type your current password.","שרייב דאָס איצטיקע פאַסוואָרט."));if(a.length<8)return nxErr(nxT("At least 8 characters.","כאָטש 8 אותיות."));
    nxWait(async()=>{NX.good="";if(has&&!await AUTH.verifyPw(o)){NX.msg=nxT("The current password is not right.","דאָס איצטיקע פאַסוואָרט איז נישט ריכטיג.");return;}
      const r=await AUTH.setPassword(a);if(r&&r.error){NX.msg=nxPwErr(r.error);return;}NX.msg="";NX.edit="";NX.good=nxT("Saved. From now on, sign in with your new password.","געהיט. פון יעצט לייגסטו זיך אַריין מיט דער נייער פאַסוואָרט.");});},
  forgot:()=>nxWait(async()=>{const r=await AUTH.emailLink(AUTH.email);if(r&&r.error)NX.msg=linkErrText(r.error);else{NX.msg="";NX.good=nxT("Sent! Open the email and press the link.","געשיקט! עפן דעם אימעיל און דריק אויף דעם לינק.");}})
};
/* the page is redrawn all the time, so the listeners sit on the document */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".nx [data-a]");if(b&&NXA[b.dataset.a]){e.preventDefault();NXA[b.dataset.a](b.dataset.v);}});
document.addEventListener("submit",e=>{const f=e.target;if(f.dataset&&f.dataset.s&&f.closest(".nx")){e.preventDefault();NXA[f.dataset.s]();}});
document.addEventListener("input",e=>{const i=e.target;if(!i.closest||!i.closest(".nx"))return;
  if(i.id==="nx-q"||i.id==="nx-tq"){const at=i.selectionStart;if(i.id==="nx-q")NX.q=i.value;else{nxKeep();NX.tq=i.value;}
    render();const n=NXROOT.querySelector("#"+i.id);if(n){n.focus({preventScroll:true});try{n.setSelectionRange(at,at);}catch(x){}}}
  else if(i.id==="nx-np")i.value=i.value.replace(/\D/g,"").slice(0,4);});
document.addEventListener("change",e=>{const i=e.target,v=i.value,d=NX.draft;if(!i.closest||!i.closest(".nx"))return;
  if(i.id==="nx-mv"&&v){const id=NX.boy;nxDo(()=>AUTH.acct.moveStudent(id,v),()=>{if(NX.r==="class")NX.cls=v;nxSay(nxT("Moved to ","אַריבער צו ")+nxClsName(ACCT.classes.find(c=>c.id===v)));});}
  if(i.id==="nx-tu"&&v)nxDo(()=>AUTH.acct.setTutor(NX.boy,v,true));
  if(!d||!/^nx-j-/.test(i.id))return;nxKeep();
  if(i.id==="nx-j-te")d.te=i.checked;if(i.id==="nx-j-tu")d.tut=i.checked?[]:null;if(i.id==="nx-j-pr")d.gr=i.checked?[]:null;if(i.id==="nx-j-ad")d.adm=i.checked;render();});
document.addEventListener("keydown",e=>{if(welcomed||!NXROOT||!NXROOT.isConnected)return;const t=e.target,typing=/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
  if(e.key==="Escape"&&(NX.draft||NX.boy&&AUTH.session)){NXA.close();return;}
  if(NX.r==="pin"&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(/^\d$/.test(e.key)||e.key==="Backspace")){e.preventDefault();NXA.key(e.key==="Backspace"?"x":e.key);return;}
  if(e.key==="Enter"&&t.tagName==="INPUT"){const m={"nx-bn":"svbn","nx-np":"svpin","nx-mn":"svnm","nx-cn":"svcn","nx-dn":"svp","nx-de":"svp"}[t.id];if(m){e.preventDefault();NXA[m]();}}
  /* Tab stays inside an open panel */
  if(e.key==="Tab"){const p=NXROOT.querySelector(".n-panel");if(!p)return;const f=[...p.querySelectorAll("button,input,select")].filter(x=>!x.disabled&&x.offsetParent);
    if(!f.length)return;const a=f[0],z=f[f.length-1];if(!p.contains(document.activeElement)){e.preventDefault();a.focus();}
    else if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
