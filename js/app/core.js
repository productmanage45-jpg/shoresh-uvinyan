"use strict";
const $=(s,r)=>(r||document).querySelector(s);
const el=(t,c,txt)=>{const n=document.createElement(t); if(c)n.className=c; if(txt!=null)n.textContent=txt; return n;};
const MARK=/[֑-ׇ]/;
function splitLetters(s){const o=[];for(const ch of s){ if(MARK.test(ch)&&o.length) o[o.length-1]+=ch; else o.push(ch);} return o;}
/* ONE drill length for every section - his board, 2026-12-21: it was 59 in
   shoresh, 8 in words, 20 in prefixes, 14-15 in stop signs and different
   every time in binyanim. 24 a level is what he set. A queue longer than that
   is cut (it was built weakest-first, so the cut drops what he knows best);
   a shorter one is dealt again in a fresh order, never the same item twice in
   a row, with any answer the item remembered (its buttons) cleared. */
const QN=24;
/* more than one level open: 12 more for each extra level, never more than 48 */
function qLen(nLv){return Math.min(48,QN+12*Math.max(0,(nLv|0)-1));}
function qKey(x){if(typeof x!=="object"||x===null)return String(x);
  if(Array.isArray(x))return x.join("|");
  return [x.kind||"",x.t||"",x.k||"",x.i!==undefined?x.i:"",x.b||"",x.sid||"",x.flip?1:0].join("|");}
function qFit(q,nLv){
  if(!q||!q.length)return q;
  const N=qLen(nLv||1);
  if(q.length>=N)return q.slice(0,N);
  const out=q.slice();
  let guard=0;
  while(out.length<N&&guard++<50){
    shuffle(q.slice()).forEach(it=>{
      if(out.length>=N)return;
      let c=it;
      if(Array.isArray(it))c=it.slice();
      else if(typeof it==="object"&&it){c=Object.assign({},it);delete c.opts;delete c.optsLang;delete c.one;}
      const k=qKey(c);
      if(q.length>1&&qKey(out[out.length-1])===k){out.splice(Math.max(1,out.length-2),0,c);return;}
      out.push(c);});
  }
  return out.slice(0,N);
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const REDUCED=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- state ---------- */
/* This key is written raw by the two language switches but JSON-quoted by
   lsSet, and an unknown value here makes tr() undefined, which throws on
   every single render - a blank program. Read it forgivingly. */
let lang=(function(){try{
  let v=localStorage.getItem("sb_lang")||"yi";
  if(v&&v.charAt(0)==='"'){try{v=JSON.parse(v);}catch(e){}}
  return (v==="en"||v==="yi")?v:"yi";
}catch(e){return "yi";}})();
const V_RULES=7, V_GAMES=5, V_AFFIX=8;
let subView=null;   /* "place" | "report" */
let view=0, pIdx=0, selWord=null;
let rec=null;            // {id,name,skills,pts}
let learners=[], booting=true;
const host=document.createElement("section");host.className="hostsec";
const wrap=$("#wrap"); wrap.innerHTML=""; wrap.appendChild(host);
const tr=()=>T[lang];

/* ---------- storage ---------- */
function deepCopy(o){
  try{ return JSON.parse(JSON.stringify(o)); }
  catch(e){ return o; }
}
function lsGet(k){try{return JSON.parse(localStorage.getItem("sb_"+k)||"null");}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem("sb_"+k,JSON.stringify(v));}catch(e){}}
function lsAll(){const o=lsGet("learners")||{};return Object.keys(o).map(k=>o[k]).filter(r=>r&&r.id);}
function lsPut(r){const o=lsGet("learners")||{};o[r.id]=r;lsSet("learners",o);}
function lsDrop(id){const o=lsGet("learners")||{};delete o[id];lsSet("learners",o);}

/* old skill ids from earlier versions -> current ids */
const RENAME={vav_hib:"s_vav_hib",vav_shuruk:"s_vav_shuruk",vav_chirik:"s_vav_chirik",
  vav_hipuch:"s_vav_hipuch",hey_yed:"s_hey_yed",hey_nivla:"s_hey_nivla",
  lamed:"s_lamed",bet:"s_bet",mem:"s_mem",kaf:"s_kaf",not_shimush:"s_none",
  /* affixes used to be numbered by position; שֶׁ (1) and כְּשֶׁ (7) are gone */
  af_0:"af_pre_mem",af_2:"af_pre_hey",af_3:"af_pre_vav",af_4:"af_pre_kaf",af_5:"af_pre_lamed",af_6:"af_pre_bet",/* The four אית"ן rows became one on 2026-12-11. These do NOT get dropped:
   a boy who had mastered them would lose the "18 תחיליות און סופיות" medal he
   had already won - measured, it really did - and a medal that goes away is
   the program taking back something it told him. They FOLD into the new row,
   which migrate does by summing the attempts and OR-ing the mastery. Every
   one points straight at af_e_asid, never at another renamed id, so nothing
   here depends on the order Object.keys returns. */
  af_8:"af_e_asid",af_9:"af_e_asid",af_10:"af_e_asid",af_11:"af_e_asid",
  af_e_tav:"af_e_asid",af_e_nun:"af_e_asid",af_e_yud:"af_e_asid",af_e_alef:"af_e_asid",af_12:"af_sy_yud",af_13:"af_sy_kaf",af_14:"af_sy_vav",af_15:"af_sy_hey",af_16:"af_sy_hu",af_17:"af_sy_tav",af_18:"af_sr_mem",af_19:"af_sr_nun",af_20:"af_sr_kaf",af_21:"af_sr_hey"};
const DROPPED=["af_1","af_7","sh_full","sh_under","sh_hidden"];
/* foldSkill, not fold. There are TWO functions in this file called fold: this
   one, which merges two records of the same skill, and the UI fold() that
   draws a banded <details>, 480 lines further down. The later declaration wins
   for the whole scope, so every call here was reaching the UI fold and dying
   on `build is not a function`. It never showed because migrate only folds
   when the rename TARGET already carries activity, which no rename had ever
   produced - until the four אית"ן skills were pointed at one row on
   2026-12-11, which folds three times out of four. mergeRec was broken the
   same way the whole time: two records of one boy would have thrown. */
function foldSkill(t,s){ if(!t)return s; if(!s)return t;
  return {a:(t.a||0)+(s.a||0),c:(t.c||0)+(s.c||0),st:Math.max(t.st||0,s.st||0),m:!!(t.m||s.m)}; }
function migrate(r){ if(!r||!r.skills)return r;
  DROPPED.forEach(id=>{delete r.skills[id];});
  Object.keys(RENAME).forEach(o=>{ const s=r.skills[o]; if(!s)return; delete r.skills[o];
    if(!(s.a||s.c))return; const n=RENAME[o];
    const t=r.skills[n]; r.skills[n]=(t&&(t.a||t.c))?foldSkill(t,s):s; });
  return r; }
function mergeRec(a,b){ /* two records of the same boy -> one */
  a.pts=(a.pts||0)+(b.pts||0);
  a.bestStreak=Math.max(a.bestStreak||0,b.bestStreak||0);
  a.best=a.best||{}; const bb=b.best||{};
  Object.keys(bb).forEach(g=>{a.best[g]=Math.max(a.best[g]||0,bb[g]||0);});
  Object.keys(b.skills||{}).forEach(id=>{ a.skills[id]=foldSkill(a.skills[id],b.skills[id]); });
  if(String(b.updated||"")>String(a.updated||""))a.updated=b.updated;
  /* MY COPY: medals, high-water marks, posuk record, levels and PIN survive too */
  a.md=Object.assign({},b.md||{},a.md||{});
  a.hw=a.hw||{}; Object.keys(b.hw||{}).forEach(k=>{a.hw[k]=Math.max(+a.hw[k]||0,+b.hw[k]||0);});
  if(JSON.stringify(b.fp||{}).length>JSON.stringify(a.fp||{}).length)a.fp=b.fp;
  a.unl=a.unl||{}; Object.keys(b.unl||{}).forEach(k=>{a.unl[k]=Math.max(+a.unl[k]||0,+b.unl[k]||0);});
  if(!(a.tlv&&Object.keys(a.tlv).length)&&b.tlv)a.tlv=b.tlv;
  if(!a.pin&&b.pin)a.pin=b.pin;
  if(!a.placed&&b.placed)a.placed=b.placed;
  a.pln=Math.max(a.pln||0,b.pln||0);
  if(!a.plskip&&b.plskip)a.plskip=b.plskip;
  return a; }

/* ---------- what a boy's saved record holds ----------
   THE LIST IS THE RECORD. Anything on a learner that is not named here is
   thrown away the moment he closes the program - the local copy keeps the
   whole record, so on a computer with no database everything looks as though
   it persists. That is how md (his medals), hw (bars that never walk back)
   and fp (דער פסוק's record) were once lost after weeks of work. If you add
   state to a learner, add it here (with its empty value); checkSaveKeys()
   warns in the console about anything left out. */
const SAVE_KEYS={name:"",skills:{},pts:0,streak:0,bestStreak:0,best:{},md:{},hw:{},fp:{},
  pin:"",tlv:{},unl:{},placed:"",pln:0,plskip:"",park:{},cst:{},skin:""};
/* on a learner but deliberately never saved */
const LOCAL_KEYS={id:1,guest:1,updated:1};
function pickSaved(r){
  const o={};
  Object.keys(SAVE_KEYS).forEach(k=>{
    const v=r[k];
    o[k]=deepCopy((v===undefined||v===null||(k==="pts"&&typeof v!=="number"))?SAVE_KEYS[k]:v);
  });
  return o;
}
function checkSaveKeys(r){
  Object.keys(r).forEach(k=>{
    if(!(k in SAVE_KEYS)&&!LOCAL_KEYS[k]&&!checkSaveKeys.told[k]){
      checkSaveKeys.told[k]=1;
      try{console.warn('Learner field "'+k+'" is not saved: add it to SAVE_KEYS (or LOCAL_KEYS) in js/app/core.js');}catch(e){}
    }});
}
checkSaveKeys.told={};

/* ---------- combining two copies of one boy's record ----------
   base   - the stored copy as this computer last saw it
   mine   - this computer's copy now
   stored - the stored copy now (another computer may have saved since)
   For each value: if only one side changed it, that change stands. If both
   did, it depends what it is:
     - counts that only grow by answering (attempts, right answers, points)
       keep BOTH sides' additions: stored + (mine - base);
     - high-water marks (best streak, best scores, bars) keep the higher;
     - anything else: this computer's value, the latest thing done.
   With no base at all (an old copy from before this existed), counts take
   the higher of the two rather than risk counting the same work twice. */
const MERGE_ADD=/^(pts|pln|skills\.[^.]+\.(a|c))$/;
const MERGE_MAX=/^(bestStreak|best\.[^.]+|hw\.[^.]+)$/;
function isPlainObj(v){return !!v&&typeof v==="object"&&!Array.isArray(v);}
function sameVal(a,b){
  if(a===b)return true;
  if(typeof a!=="object"||typeof b!=="object"||!a||!b)return false;
  if(Array.isArray(a)!==Array.isArray(b))return false;
  const ka=Object.keys(a),kb=Object.keys(b);
  if(ka.length!==kb.length)return false;
  return ka.every(k=>Object.prototype.hasOwnProperty.call(b,k)&&sameVal(a[k],b[k]));
}
function merge3(b,l,r,path,hasBase){
  const num=v=>typeof v==="number";
  if(MERGE_ADD.test(path)&&(num(l)||num(r))){
    const L=num(l)?l:0,R=num(r)?r:0;
    if(!hasBase)return Math.max(L,R);
    return R+(L-(num(b)?b:0));
  }
  if(MERGE_MAX.test(path)&&num(l)&&num(r))return Math.max(l,r);
  /* two equal objects are still walked through: each side may have added
     the same count, and both additions have to be kept */
  if(!isPlainObj(l)&&sameVal(l,r))return l;
  if(hasBase&&sameVal(l,b))return r;      /* only the stored copy changed */
  if(hasBase&&sameVal(r,b))return l;      /* only this computer changed */
  if(isPlainObj(l)&&isPlainObj(r)){
    const o={},bb=isPlainObj(b)?b:undefined;
    const keys={};[l,r,bb||{}].forEach(x=>Object.keys(x).forEach(k=>{keys[k]=1;}));
    Object.keys(keys).forEach(k=>{
      const v=merge3(bb&&bb[k],l[k],r[k],path?path+"."+k:k,hasBase);
      if(v!==undefined)o[k]=v;
    });
    return o;
  }
  if(!hasBase&&l===undefined)return r;    /* with no base, never drop what the other side has */
  return l;
}
/* both sides put through the same tidy-up the program does on loading, so
   an old stored copy and a migrated local one compare like for like */
function savedForm(x){
  return pickSaved(ensure(migrate(deepCopy(Object.assign({},x)))));
}
function mergeSaved(base,mine,stored){
  const B=base?savedForm(base):null, L=savedForm(mine), R=savedForm(stored);
  const o={};
  Object.keys(SAVE_KEYS).forEach(k=>{
    const v=merge3(B?B[k]:undefined,L[k],R[k],k,!!B);
    o[k]=v===undefined?deepCopy(SAVE_KEYS[k]):v;
  });
  return o;
}
/* make t's saved fields equal to src's without replacing the objects the
   screens are holding (rec.skills[id] is kept and written to in place) */
function intoPlace(t,src){
  Object.keys(SAVE_KEYS).forEach(k=>{
    const a=t[k],b=src[k];
    if(isPlainObj(a)&&isPlainObj(b))intoObj(a,b); else t[k]=deepCopy(b);
  });
}
function intoObj(a,b){
  Object.keys(a).forEach(k=>{ if(!(k in b))delete a[k]; });
  Object.keys(b).forEach(k=>{
    if(isPlainObj(a[k])&&isPlainObj(b[k]))intoObj(a[k],b[k]); else a[k]=deepCopy(b[k]);
  });
}
/* the stored copy as this computer last saw it, per boy; kept with the local
   copy so work saved while offline can still be combined correctly later */
let BASES=lsGet("bases")||{};
function getBase(id){return BASES[id]||null;}
function setBase(id,data,later){
  const d=deepCopy(data); delete d.id;
  BASES[id]=d; if(!later)lsSet("bases",BASES);
}

const store={db:null,mode:"local",
 async init(){try{
   if(window.claude&&claude.use){
     const d=await Promise.race([claude.use("db"),
       new Promise(r=>setTimeout(()=>r(null),(window.SHORESH_AUTH&&window.SHORESH_AUTH.configured)?45000:8000))]);
     if(d){this.db=d;this.mode="db";}
   }}catch(e){}},
 async readDb(){
   const s=await Promise.race([this.db.collection("progress").get(),
     new Promise((_,rej)=>setTimeout(()=>rej(new Error("slow")),8000))]);
   /* The store hands back FROZEN documents. Everything here writes into a
      learner in place - ensure() fills missing skills, mark() does s.a++ -
      so a frozen record throws on the first answer and the screen just sits
      there. Take a private, writable copy on the way in. */
   return s.docs.map(d=>deepCopy(Object.assign({id:d.id},d.data())));},
 async list(){
   this.failed=false;
   const byId={}; lsAll().forEach(r=>{byId[r.id]=r;});
   await loadGone();
   /* and clear him out of this device's own copy while we are here */
   Object.keys(GONE).forEach(id=>{ if(byId[id]){delete byId[id];lsDrop(id);} });
   if(this.db){
     let docs=null;
     for(let tryN=0;tryN<2&&!docs;tryN++){
       try{ docs=await this.readDb(); }
       catch(e){ if(tryN===0)await new Promise(r=>setTimeout(r,1200)); }
     }
     /* A failed read must never look like "no learners yet" - that is how a
        boy ends up typing his name again and getting a second, empty record. */
     if(!docs){this.failed=true;}
     else this.needSync={};
     /* With accounts, this computer may still hold boys from before who are
        not this person's (a shared computer, another teacher's class). They
        are not shown, and not written back - the database would refuse. */
     if(docs&&acctOn()){
       let mine=null;
       try{const a=await SHORESH_AUTH.acct.students();if(!a.error)mine=new Set((a.data||[]).map(s=>s.id));}catch(e){}
       if(mine)Object.keys(byId).forEach(id=>{if(!mine.has(id))delete byId[id];});
     }
     if(docs)Object.keys(byId).forEach(id=>{this.needSync[id]=1;});
     if(docs)docs.forEach(r=>{
       if(GONE[r.id]){  /* a delete that did not land the first time */
         try{this.db.doc("progress/"+r.id).delete();}catch(e){}
         return;
       }
       const l=byId[r.id];
       if(!l||String(r.updated||"")>=String(l.updated||"")){byId[r.id]=r;delete this.needSync[r.id];
         setBase(r.id,r,true);}});   /* the stored copy this computer now starts from */
     if(docs)lsSet("bases",BASES);
   }
   return Object.keys(byId).map(k=>byId[k]);},
 /* One save at a time on this computer, so two saves of the same boy can
    never cross each other. */
 save(r){
   const run=this.saveQ.then(()=>this.saveNow(r));
   this.saveQ=run.catch(()=>{});
   return run;},
 saveQ:Promise.resolve(),
 async saveNow(r){
   if(GONE[r.id])return;            /* never write back a talmid who was removed */
   r.updated=new Date().toISOString();
   lsPut(r);                                  /* always keep a local copy too */
   checkSaveKeys(r);
   if(!this.db)return;
   /* TWO COMPUTERS, ONE BOY. Saving used to put this computer's copy over
      the stored one, so whichever computer saved last wiped out the work done
      on the other (or in a tab left open since yesterday). Now: read the
      stored copy, combine it with this one (mergeSaved, below), write that. */
   const path="progress/"+r.id;
   const mine=pickSaved(r);
   let stored;
   try{ const d=await this.db.doc(path).get();
        stored=(d&&d.exists)?d.data():null; }
   catch(e){ saveFail(true); return; }   /* could not read: write nothing, keep the local copy */
   if(GONE[r.id])return;
   const out=stored?mergeSaved(getBase(r.id),mine,stored):mine;
   out.updated=r.updated;
   try{ await this.db.doc(path).set(out); saveFail(false); }
   catch(e){ saveFail(true); return; }
   setBase(r.id,out);
   /* The boy may have answered more while we were waiting on the network:
      keep that, and take in whatever the other computer added. */
   if(stored){
     const now=pickSaved(r);
     const both=mergeSaved(mine,now,out);
     intoPlace(r,both);
     lsPut(r);
   }},
 /* MY COPY: the teacher's own PIN, kept where every device reads it */
 async getT(){
   if(this.db){try{const d=await this.db.doc("class/settings").get();
     if(d&&d.exists){const v=d.data()||{};if(v.tpin)lsSet("tpin",v.tpin);return v.tpin||"";}}catch(e){}}
   return lsGet("tpin")||"";},
 async setT(pin){lsSet("tpin",pin);
   if(this.db){try{await this.db.doc("class/settings").set({tpin:pin});}catch(e){}}},
 async drop(id){
   /* Taking a talmid off only deleted him HERE: the record stayed in every
      other device's own copy, and the first time that device saved anything
      it wrote him back into the shared store. A removal is now written down
      where every device reads it, so he stays gone. */
   lsDrop(id);
   if(BASES[id]){delete BASES[id];lsSet("bases",BASES);}
   GONE[id]=new Date().toISOString();
   if(this.db&&acctOn()){
     /* taking him off his class list takes his saved work with it */
     const a=await SHORESH_AUTH.acct.removeStudent(id);
     if(a.error)throw a.error;
   }
   if(this.db){
     try{await this.db.doc("progress/"+id).delete();}catch(e){}
     try{
       const d=await this.db.doc("gone/list").get();
       const cur=(d&&d.exists&&d.data()&&d.data().ids)||{};
       cur[id]=GONE[id];
       await this.db.doc("gone/list").set({ids:cur,updated:new Date().toISOString()});
     }catch(e){}
   }}
};
/* the ids a melamed has taken off, as every device sees them */
let GONE={};
async function loadGone(){
  if(!store.db)return GONE;
  try{
    const d=await store.db.doc("gone/list").get();
    const v=d&&d.exists&&d.data();
    if(v&&v.ids&&typeof v.ids==="object"){
      Object.keys(v.ids).forEach(id=>{GONE[id]=v.ids[id];});
    }
  }catch(e){}
  return GONE;
}
let saveTimer=null, saveChain=Promise.resolve();
/* MY COPY: when the database refuses a save, say so instead of failing quietly */
function saveFail(on){try{
  let b=document.getElementById("savefail");
  if(!on){if(b)b.remove();return;}
  if(b)return;
  b=document.createElement("div");b.id="savefail";b.setAttribute("dir",tr().dir);
  b.textContent=lang==="yi"?"⚠ די אַרבעט ווערט נישט געהיט — לייג זיך אַריין נאָכאַמאָל אָדער לאָד איבער די זייט.":"⚠ Work is not being saved - sign in again or reload the page.";
  b.onclick=()=>location.reload();document.body.appendChild(b);
}catch(e){}}
function doSave(){ if(!rec)return; const r=rec; saveChain=saveChain.then(()=>store.save(r)).catch(()=>{}); }
function queueSave(){
  if(rec&&rec.guest)return;   /* the guest leaves no trace */ if(!rec)return; clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>{saveTimer=null;doSave();},600); }
function flushSave(){ if(saveTimer){clearTimeout(saveTimer);saveTimer=null;doSave();} }
addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")flushSave();});
addEventListener("pagehide",flushSave);

function blankSkills(){const o={};SKILLS.forEach(s=>o[s.id]={a:0,c:0,st:0,m:false});return o;}
/* a boy who had worked on af_pre_bet and on s_bet keeps both lots of work */
function mergeOldSkills(r){
  if(!r||!r.skills)return r;
  Object.keys(AFXMERGE).forEach(k=>{
    const old="af_"+k,nid=AFXMERGE[k],o=r.skills[old];
    if(!o)return;
    const n=r.skills[nid]||{a:0,c:0,st:0,m:false};
    r.skills[nid]={a:(n.a||0)+(o.a||0),c:(n.c||0)+(o.c||0),
      st:Math.max(n.st||0,o.st||0),m:!!(n.m||o.m)};
    delete r.skills[old];
  });
  return r;
}
function ensure(r){ if(!r.skills)r.skills=blankSkills();
  mergeOldSkills(r);
  SKILLS.forEach(s=>{ if(!r.skills[s.id]) r.skills[s.id]={a:0,c:0,st:0,m:false}; });
  if(typeof r.pts!=="number")r.pts=0;
  if(typeof r.streak!=="number")r.streak=0;
  if(typeof r.bestStreak!=="number")r.bestStreak=0;
  if(!r.best||typeof r.best!=="object")r.best={};
  return r; }
/* same name = same boy: never mint a second record for him */
/* "just looking" - everything works, nothing is written down */
function guestRec(){
  const g=ensure({id:"__guest",name:tr().guest,skills:{},pts:0,streak:0,bestStreak:0,best:{},updated:""});
  g.guest=true;return g;
}
/* With accounts, a boy is first put on the list of his class (which is what
   lets anyone save his work at all), then his record is saved as before.
   cid is the class he goes into. Throws if the database says no. */
function acctOn(){return !!(window.SHORESH_AUTH&&SHORESH_AUTH.accounts&&store.db);}
async function addLearner(nm,cid){
  const key=nm.trim().toLowerCase();
  /* with classes, two boys may share a name (one in each class), so the
     class page checks for a twin in the same class instead */
  let hit=acctOn()?null:learners.find(l=>(l.name||"").trim().toLowerCase()===key);
  if(hit)return ensure(hit);
  /* last check against the live store, in case this page's list is stale */
  if(store.db&&!acctOn()){
    try{
      const docs=await store.readDb();
      const m=docs.find(r=>(r.name||"").trim().toLowerCase()===key);
      if(m){ hit=ensure(m);
             if(!learners.some(l=>l.id===hit.id))learners.push(hit);
             return hit; }
    }catch(e){}
  }
  const id="t"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const r=ensure({id:id,name:nm.trim(),skills:blankSkills(),pts:0});
  if(acctOn()){
    const a=await SHORESH_AUTH.acct.addStudent(id,nm.trim(),cid||null);
    if(a.error)throw a.error;
  }
  learners.push(r); await store.save(r); return r; }

/* ---------- scoring ---------- */
let lastMastered=null;
function today(){const d=new Date();
  return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);}
/* Two guards on mastery, both for the same reason - the four pips are supposed
   to mean he knows it:
   - a right answer given with the hints showing never carries the streak past
     one, so the last three have to be cold;
   - four in a row inside one sitting is good practice, not knowing it, so the
     four have to touch two different days. */
/* Mastery was a one-way door: four pips and the word never came back. A boy
   who knew בְּרֵאשִׁית in Tishrei has not necessarily got it in Nisan. Every
   mastered skill now carries a date it wants to be seen again - two days,
   then five, twelve, thirty, seventy-five - and the level's own queue quietly
   mixes those in. Get it right and the gap grows; get it wrong and the star
   comes off, exactly as it would have. */
function dayNum(){return Math.floor(Date.now()/86400000);}
const RVSTEPS=[2,5,12,30,75,120];
function nextIv(iv){
  for(let i=0;i<RVSTEPS.length;i++)if(RVSTEPS[i]>(iv||0))return RVSTEPS[i];
  return RVSTEPS[RVSTEPS.length-1];
}
function isDue(id){
  const s=rec&&rec.skills[id];
  return !!(s&&s.m&&typeof s.rv==="number"&&s.rv<=dayNum());
}
function dueIds(ids){return (ids||[]).filter(isDue);}
function dueTotal(){let n=0;SKILLS.forEach(k=>{if(isDue(k.id))n++;});return n;}
/* pull a few due things in beside the level he is on, never the whole backlog */
function withDue(cur,all,idOf,room){
  const have={};cur.forEach(x=>have[idOf(x)]=1);
  const back=[];
  all.forEach(x=>{const id=idOf(x);if(have[id])return;if(isDue(id))back.push(x);});
  if(!back.length)return cur;
  shuffle(back);
  const n=Math.max(1,Math.min(room||4,Math.ceil(cur.length*0.25),back.length));
  return cur.concat(back.slice(0,n));
}
function mark(ids,ok,quiet,hinted){
  if(!rec)return;
  if(ok)rec.pts+=10;
  if(ok){ rec.streak=(rec.streak||0)+1;
          if(rec.streak>(rec.bestStreak||0))rec.bestStreak=rec.streak; }
  else rec.streak=0;
  let mastered=false;
  const td=today();
  (ids||[]).forEach(id=>{ const s=rec.skills[id]; if(!s)return;
    s.a++;
    if(ok){ s.c++;
            s.st=hinted?Math.min((s.st||0)+1,1):(s.st||0)+1;
            if(s.ld!==td){ s.ld=td; s.nd=(s.nd||0)+1; } }
    else s.st=FIT?Math.max(0,(s.st||0)-1):0;
    /* It used to also want (s.nd||0)>=2 - right on two different days. The
       screen never said so, so a boy who ran a level clean got four dots, a
       100% card, and no medal, which reads as broken. The spaced review below
       is the honest version of that idea: he masters it now, it comes back in
       two days, and if he has lost it the medal comes off. */
    if(!s.m&&s.st>=4){ s.m=true; if(!s.em){rec.pts+=50;s.em=1;} lastMastered=id; mastered=true;
      s.iv=RVSTEPS[0]; s.rv=dayNum()+s.iv; }
    else if(s.m&&ok&&typeof s.rv==="number"&&s.rv<=dayNum()){
      /* he still has it - push the next look further out */
      s.iv=nextIv(s.iv); s.rv=dayNum()+s.iv; }
    /* he said it plainly: if he messes up something he knew, it is not known
       any more and he masters it again. The level he had already opened stays
       open - only the star and the count come off. */
    if(s.m&&!ok){s.m=false;s.st=FIT?FIT_N-2:0;s.iv=RVSTEPS[0];delete s.rv;}
  });
  const wasDone=sessDone();
  if(ok)sessRight(ids);
  if(ok&&mastered){const s3=sessLoad();s3.mast=(s3.mast||0)+1;lsSet("sess",s3);}
  if(!quiet){ if(mastered){sWin();confetti(70);}
              else if(ok){sGood(); if((rec.streak%5)===0)confetti(30);}
              else sBad(); }
  queueSave();
  /* anything newly won goes on the screen the moment it is won. It used to
     appear silently in a back room and a boy could earn one without ever
     finding out. */
  if(!quiet&&ok){
    const fresh=medSweep();
    if(fresh.length){const s4=sessLoad();s4.md=(s4.md||0)+fresh.length;lsSet("sess",s4);}
    if(fresh.length)medShow(fresh[0]);
    else if(!wasDone&&sessDone())sessShow();
  }
}
function celebrate(){
  if(REDUCED)return;
  const c=document.createElement("canvas");
  c.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:50";
  c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);
  const x=c.getContext("2d"),cols=["#0D7A66","#AC4726","#6A52A3","#2A6A8C","#D9A441"];
  const ps=[];for(let i=0;i<90;i++)ps.push({x:c.width/2,y:c.height*0.35,vx:(Math.random()-0.5)*11,vy:Math.random()*-9-2,r:Math.random()*5+2,col:cols[i%cols.length],a:1});
  let t=0;(function f(){t++;x.clearRect(0,0,c.width,c.height);
    ps.forEach(p=>{p.vy+=0.28;p.x+=p.vx;p.y+=p.vy;p.a=Math.max(0,1-t/70);
      x.globalAlpha=p.a;x.fillStyle=p.col;x.fillRect(p.x,p.y,p.r,p.r*1.6);});
    if(t<70)requestAnimationFrame(f);else c.remove();})();
}

/* ---------- shared bits ---------- */
const SWKEYS=Object.keys(W).filter(k=>W[k]&&W[k].sw);
function roleArr(w){
  const r=((w&&w.r)||"").split("");
  /* no shoresh means nothing was added ONTO a root, so "x" goes plain - but a
     כנוי הגוף hanging on the end is a real added piece either way, and "k"
     keeps its colour (מְלַאכְתּוֹ: the וֹ is "his", and it has to show) */
  if(w&&!w.sh)return r.map(c=>c==="x"?"":c);
  return r;
}
function wordSpans(w,roles){
  const L=splitLetters(w.t), f=document.createDocumentFragment();
  L.forEach((ch,i)=>{const s=el("span",roles?(roles[i]||""):"",ch);f.appendChild(s);});
  return f;
}
function rootCount(w){return (w.r.match(/r/g)||[]).length;}
/* There used to be three skills here - שרש גלוי, שרש תחת אותיות נוספות,
   שרש שאות נעלמת. They were credited silently and never taught or named
   anywhere, so on the mastery screen they read as three riddles under the
   heading שורש. Taken out; the shoresh itself is what gets tracked. */
function skillsForShoresh(w){return [];}
function pill(txt,cls){const s=el("span","chip "+(cls||""),txt);return s;}

/* ---------- header ---------- */
const tabsEl=$("#tabs");
/* The strip is drawn in TABORDER, not in index order: a boy opens the program
   to play and to see where he holds, so those two come first. The numbers are
   still the view indexes, so nothing else has to move. */
const TABORDER=[5,6,1,2,8,0,9,3,4,7];
/* "melamed": a teacher, tutor or admin is signed in on this computer (not a
   boy on his own PIN). It used to be a switch in settings behind a code, for a
   חומש section that is gone; the staff sign-in answers the question now. Only
   the proposed "teacher" change (changes.js) reads it. */
let melamed=false;
if(window.SHORESH_AUTH&&SHORESH_AUTH.ready)SHORESH_AUTH.ready.then(()=>{melamed=!!SHORESH_AUTH.session;
  if(FX.teacher&&melamed){try{buildTabs();render();}catch(e){}}});
try{localStorage.removeItem("sb_melamed");localStorage.removeItem("sb_mcode");}catch(e){}
/* a boy signed in on his own (class code + PIN): no teacher screens, and
   "switch student" signs him out instead of showing the class list */
function stuSession(){return !!(window.SHORESH_AUTH&&SHORESH_AUTH.student);}
function mlFlash(txt){
  const n=el("div","mlflash",txt);
  document.body.appendChild(n);
  setTimeout(()=>{try{n.remove();}catch(e){}},2200);
}
/* the חומש section is gone; "figure out the possuk" stands in its place
   and it is open to every boy. */
function tabOpen(i){return true;}
/* FX.tabs: the seven learning sections - the Posuk, Words, Shoresh,
   Prefixes & suffixes, Person & Tense, Binyanim and Stop signs - are one
   "Learn" tab, so the top bar is four: Learn, Games, Mastery, Rules. Inside
   Learn the seven sit as a second row of tabs right under the bar, each in
   its own colour with its name, so it is plain how to move between them.
   The Learn tab opens whichever of the seven he was in last. */
const LEARNV=[1,2,8,0,9,3,4];
const LEARN_BAND={g:"linear-gradient(135deg,#5B3FE0,#8B6CFF)",
  icon:"M12 3L1 9l11 6 9-4.9V17h2V9zM5 13.2v4L12 21l7-3.8v-4L12 17z"};
function learnLast(){const v=lsGet("lastlearn");return LEARNV.indexOf(v)>=0?v:LEARNV[0];}
function tabList(){
  let ord=TABORDER.filter(tabOpen);
  if(FX.teacher&&!melamed)ord=ord.filter(i=>i!==6);
  if(FX.tabs){
    const cur=LEARNV.indexOf(view)>=0?view:learnLast();
    ord=[cur].concat(ord.filter(i=>LEARNV.indexOf(i)<0));
  }
  return ord.map(i=>[(FX.tabs&&LEARNV.indexOf(i)>=0)?(lang==="yi"?"לערנען":"Learn"):tr().tabs[i],i]);
}
function learnRow(){
  if(LEARNV.indexOf(view)<0)return null;
  lsSet("lastlearn",view);
  const r=el("div","learnnav");r.setAttribute("role","tablist");
  LEARNV.filter(v=>TABORDER.indexOf(v)>=0||v===0).forEach(v=>{
    const b=el("button","tab");b.type="button";b.setAttribute("role","tab");
    const bd=BANDS[v];
    if(bd){
      b.style.setProperty("--tabg",bd.g);
      b.style.setProperty("--tabc",bandInk(v));
      b.style.setProperty("--tabt",bandTint(v));
      const ti=el("span","ti");ti.appendChild(svg(bd.icon));b.appendChild(ti);
    }
    b.appendChild(el("span","tl",tr().tabs[v]||(v===9?(lang==="yi"?"טעמים מפסיקים":"Stop signs"):"")));
    b.setAttribute("aria-selected",v===view?"true":"false");
    b.onclick=()=>{if(v===view)return;
      if(G&&typeof gStop==="function"){gStop();}
      gSel=null;subView=null;view=v;if(typeof fpRoom!=="undefined")fpRoom=null;
      render();try{window.scrollTo({top:0});}catch(e){}};
    r.appendChild(b);});
  /* on a phone the row is wider than the screen: bring the open one in */
  setTimeout(()=>{const o=r.querySelector('[aria-selected="true"]');
    if(o&&r.scrollWidth>r.clientWidth){try{o.scrollIntoView({inline:"center",block:"nearest"});}catch(e){}}},0);
  return r;
}
function buildTabs(){
  tabsEl.innerHTML="";
  tabList().forEach(([t,i])=>{const b=el("button","tab");b.type="button";b.setAttribute("role","tab");
    /* each tab wears its own section's icon; on a phone the icons carry the
       strip on their own and only the open tab shows its name */
    const isLearn=FX.tabs&&LEARNV.indexOf(i)>=0;
    b.dataset.v=String(i);if(isLearn)b.dataset.learn="1";
    const bd=isLearn?LEARN_BAND:BANDS[i];
    if(bd){
      b.style.setProperty("--tabg",bd.g);
      b.style.setProperty("--tabc",isLearn?"#4B32C8":bandInk(i));
      b.style.setProperty("--tabt",isLearn?"rgba(91,63,224,.18)":bandTint(i));
      const ti=el("span","ti");const v=svg(bd.icon);ti.appendChild(v);b.appendChild(ti);
    }
    b.appendChild(el("span","tl",t));
    b.title=t;b.setAttribute("aria-label",t);
    b.setAttribute("aria-selected",(!atHome&&(i===view||(FX.tabs&&LEARNV.indexOf(i)>=0&&LEARNV.indexOf(view)>=0)))?"true":"false");
    /* A tab tap leaves whatever is running - INCLUDING a tap on the tab you
       are already on, which is how you leave a game that lives on that tab.
       The old test was `view!==i`, so tapping שפּילן while playing skipped
       gStop and the game kept running behind the screen: כאַפּ went on
       dropping tiles, losing lives, and calling missed() -> mark(...,false).
       Measured on the version he crashed on: twelve seconds away marked
       w_ki, w_al and w_poh WRONG for words he never saw. It also left the
       loop alive to meet the next game's state, which is the crash itself. */
    b.onclick=()=>{if(G&&typeof gStop==="function"){gStop();gSel=null;}
      else if(view!==i){gSel=null;}
      subView=null;view=i;atHome=false;fromHome=false;if(typeof fpRoom!=="undefined")fpRoom=null;render();try{window.scrollTo({top:0});}catch(e){}};tabsEl.appendChild(b);});
  $("#subtitle").textContent=tr().sub;
  const d=tr().dir;
  /* the logo stays on the right and the round buttons on the left in both
     languages; only the tabs between them follow the language */
  $("#topin").setAttribute("dir","rtl"); tabsEl.setAttribute("dir",d); wrap.setAttribute("dir",d);
  const lsw=$("#langsw");if(lsw)lsw.setAttribute("dir",d);
  $("#lang-yi").setAttribute("aria-pressed",lang==="yi"?"true":"false");
  $("#lang-en").setAttribute("aria-pressed",lang==="en"?"true":"false");
}
$("#lang-yi").onclick=()=>{lang="yi";lsSet("lang","yi");try{localStorage.setItem("sb_lang","yi");}catch(e){}render();};
$("#lang-en").onclick=()=>{lang="en";try{localStorage.setItem("sb_lang","en");}catch(e){}render();};

/* ---------- learner bar ---------- */
/* The colour was only ever on the first screen, so every other tab opened
   grey. Each section now leads with a slim band in its own colour - the same
   hues the letters already use - carrying its name and where he holds in it. */
const BANDS=[
 {g:"linear-gradient(135deg,#1B4BDA,#3A66EC)",ink:0,icon:"M3.2 5.1c2.6-.9 5.1-.9 7.6 0 .3.1.4.3.4.6v12.6c0 .5-.5.8-.9.6-2.3-.8-4.5-.8-6.8-.1-.3.1-.7-.1-.7-.5V5.7c0-.3.1-.5.4-.6zm17.6 0c.3.1.4.3.4.6v12.6c0 .4-.4.6-.7.5-2.3-.7-4.5-.7-6.8.1-.4.2-.9-.1-.9-.6V5.7c0-.3.1-.5.4-.6 2.5-.9 5-.9 7.6 0z"},
 {g:"linear-gradient(135deg,#7697F9,#9DB6FB)",ink:1,icon:"M5 4h14a2 2 0 012 2v8a2 2 0 01-2 2h-7l-5 4v-4H5a2 2 0 01-2-2V6a2 2 0 012-2zm3 4v2h8V8zm0 4v2h5v-2z"},
 {g:"linear-gradient(135deg,#0E9E6E,#3BD69C)",ink:1,icon:"M11 21h2v-7h-2zM12 15C8 15 5 12.5 5 8.5c4 0 7 2.5 7 6.5zM12 13c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5z"},
 {g:"linear-gradient(135deg,#CE6FEC,#DC95F4)",ink:1,icon:"M12 3a9 9 0 110 18 9 9 0 010-18zm1 4h-2v6l4.6 2.8 1-1.7-3.6-2.1z"},
 {g:"linear-gradient(135deg,#9526BA,#B03AD8)",ink:0,icon:"M3 13h8v8H3zm10 0h8v8h-8zM7.5 3h9v8h-9z"},
 {g:"linear-gradient(135deg,#66D317,#85F038)",ink:1,icon:"M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zm3.2 3.4a1.7 1.7 0 100 3.4 1.7 1.7 0 000-3.4zm7.6 0a1.7 1.7 0 100 3.4 1.7 1.7 0 000-3.4zm-3.8 3.9a1.7 1.7 0 100 3.4 1.7 1.7 0 000-3.4zm-3.8 3.9a1.7 1.7 0 100 3.4 1.7 1.7 0 000-3.4zm7.6 0a1.7 1.7 0 100 3.4 1.7 1.7 0 000-3.4z"},
 {g:"linear-gradient(135deg,#0FCAF0,#45DAF7)",ink:1,icon:"M18 4h3v3a4 4 0 01-4 4h-.4A5 5 0 0113 14v2h3v3H8v-3h3v-2a5 5 0 01-3.6-3H7a4 4 0 01-4-4V4h3V3h12z"},
 {g:"linear-gradient(135deg,#0A6B80,#0C7E96)",ink:0,icon:"M9 2h6v2h2a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2h2zm-2 4v14h10V6h-2v2H9V6zm3.6 11.4l-2.8-2.8 1.4-1.4 1.4 1.4 3.6-3.6 1.4 1.4z"},
 {g:"linear-gradient(135deg,#E8622B,#FF9A63)",ink:1,icon:"M2 9.5a1 1 0 011-1h3.6v7H3a1 1 0 01-1-1zm7 -4a1 1 0 011-1h4a1 1 0 011 1v13a1 1 0 01-1 1h-4a1 1 0 01-1-1zm8.4 3H21a1 1 0 011 1v5a1 1 0 01-1 1h-3.6z"}
];
/* the band's own colour, pulled out of its gradient, so a tab can wear it as
   ink and as a soft tint without each one carrying three more fields */
const BANDC={};
function bandHex(i){
  if(BANDC[i])return BANDC[i];
  const m=/#([0-9A-Fa-f]{6})/.exec(BANDS[i]?BANDS[i].g:"");
  const h=m?m[1]:"6B4EFF";
  BANDC[i]=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
  return BANDC[i];
}
/* The ink a band writes with has to be readable on the band's OWN tint, and a
   lightness bracket cannot decide that - the old three-step version left the
   fold headers between 3.9 and 4.5 against their own wash, measured across all
   nine sections. It is measured per band now: darken the band's colour until it
   clears 4.6 against the strongest tint it is ever drawn on (.30 over white),
   which is the fold header. Dark bands stop on the first pass and are unchanged. */
function bandInk(i){
  const c=bandHex(i);
  const sr=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};
  const lum=p=>.2126*sr(p[0])+.7152*sr(p[1])+.0722*sr(p[2]);
  const bg=[c[0]*.30+178.5,c[1]*.30+178.5,c[2]*.30+178.5],Lb=lum(bg);
  let k=1,p=c.slice();
  for(let n=0;n<18;n++){
    p=[c[0]*k,c[1]*k,c[2]*k];
    const Lp=lum(p);
    if((Math.max(Lb,Lp)+.05)/(Math.min(Lb,Lp)+.05)>=4.6)break;
    k-=.06;
  }
  return "rgb("+Math.round(p[0])+","+Math.round(p[1])+","+Math.round(p[2])+")";
}
function bandTint(i){const c=bandHex(i);return "rgba("+c[0]+","+c[1]+","+c[2]+",.18)";}
/* A wash this pale collapses every hue into the same corner of the colour
   space: measured over a white panel, nine bands at 13% sat within a few
   points of each other, so שרשים and אותיות השימוש read as one green. The
   wash carries real colour now, and the edge carries the band outright. */
const WASH_A=.13;
function bandWash(i){const c=bandHex(i);return "rgba("+c[0]+","+c[1]+","+c[2]+",.13)";}
function bandEdge(i){const c=bandHex(i);return "rgba("+c[0]+","+c[1]+","+c[2]+",.30)";}
/* The wash is strong enough now that the band's own colour is too faint to
   write on it - measured 2.1 against its own green. The writing colour is
   worked out instead of chosen: walk the band toward black on a pale screen,
   toward white on a dark one, until it clears 4.6 against the wash behind it. */
function _lum(c){const v=c.map(x=>{x/=255;return x>.04045?Math.pow((x+.055)/1.055,2.4):x/12.92;});
  return .2126*v[0]+.7152*v[1]+.0722*v[2];}
function _cr(a,b){const la=_lum(a),lb=_lum(b),hi=Math.max(la,lb),lo=Math.min(la,lb);
  return (hi+.05)/(lo+.05);}
function bandText(i,dark){
  /* the wash sits on the page, which is a pale lavender and not white, so the
     sum is worked out against that */
  const c=bandHex(i), bg=dark?[21,22,42]:[246,245,253];
  /* NOT WASH_A: the fold header is the strongest tint this ink is ever drawn
     on, and it is .30, not .13. Measured against the wash, every one of the
     nine headers came out between 3.9 and 4.5 on its own header - the sum was
     being worked out against a paler background than the one on screen. */
  const INK_BG=.30;
  const wash=c.map((v,k)=>Math.round(v*INK_BG+bg[k]*(1-INK_BG)));
  let out=c.slice();
  for(let t=0;t<=24;t++){
    const f=t*0.05;
    out=c.map(v=>Math.round(dark?(v+(255-v)*f):(v*(1-f))));
    if(_cr(out,wash)>=4.9)break;
  }
  return "rgb("+out.join(",")+")";
}

/* A dropdown that remembers whether it was open, since every tick redraws
   the screen. isOn/toggle work on indexes; onAll turns the whole list on. */
let dropOpen=null;
function dropPick(key,label,items,isOn,toggle,onAll){
  const d=document.createElement("details");d.className="drop";
  d.open=(dropOpen===key);
  d.addEventListener("toggle",()=>{dropOpen=d.open?key:null;});
  const sum=document.createElement("summary");
  sum.appendChild(el("span","dlab",label));
  const n=items.filter((x,i)=>isOn(i)).length;
  sum.appendChild(el("span","dval",n===items.length
    ?(lang==="yi"?"אַלע":"All"):n+" / "+items.length));
  d.appendChild(sum);
  const body=el("div","dbody");
  items.forEach((txt,i)=>{
    const b=el("button","pbtn",txt);b.type="button";
    b.setAttribute("aria-pressed",isOn(i)?"true":"false");
    b.onclick=()=>toggle(i);
    body.appendChild(b);});
  if(onAll&&n<items.length){
    const a=el("button","btn ghost",lang==="yi"?"אַלע":"All");a.type="button";
    a.onclick=onAll;body.appendChild(a);
  }
  d.appendChild(body);
  return d;
}
const BANDSUB=[
 ["אַ פסוק וואָס דו האָסט נאָך נישט געלערנט","A possuk you have not learned yet"],
 ["{NW} ווערטער אין {NL} לעוועלס","{NW} words in {NL} levels"],
 ["{NR} שרשים, און די תחיליות און סופיות","{NR} roots, plus prefixes and endings"],
 ["פיר קאַרטלעך, ניין קעסטלעך אין יעדערן","Four charts, nine cards each"],
 ["די זיבן בנינים","The seven binyanim"],
 ["{NG} שפּילן","{NG} games"],
 ["וואָס דו קענסט שוין, און וואָס דאַרף נאָך אַרבעט","What you know already, and what still needs work"],
 ["די כללים פון חומש־לשון","The rules behind the words"],
 ["וואָס קומט פאַר דעם וואָרט, און וואָס קומט נאָך","What goes in front of a word, and what goes on the end"]
];
/* A boy meets the word שורש before he meets the idea. One drawing: the three
   root letters sit under the ground, and the words that grow out of them are
   the branches - so "שורש" is a picture before it is a term. */
function rootTree(root,words){
  const parts=(root||"ש-ר-ש").split("-");
  const box=el("div","rtree");
  const s=document.createElementNS("http://www.w3.org/2000/svg","svg");
  /* the leaves sit at cy 30 with ry 30, so their top edge landed exactly on
     the viewBox and the stroke was sliced off - the box starts higher now */
  s.setAttribute("viewBox","0 -10 320 242");
  s.setAttribute("role","img");
  s.setAttribute("aria-label",lang==="yi"
    ?"אַ בוים: די אותיות פונעם שורש אונטער דער ערד, און די ווערטער וואָס וואַקסן דערפון"
    :"A tree: the root letters under the ground and the words that grow from them");
  const mk=(n,a)=>{const e=document.createElementNS("http://www.w3.org/2000/svg",n);
    for(const k in a)e.setAttribute(k,a[k]);return e;};
  /* the three leaves */
  const leaf=[[80,44],[160,30],[240,44]];
  leaf.forEach((xy,i)=>{
    s.appendChild(mk("ellipse",{cx:xy[0],cy:xy[1],rx:52,ry:30,fill:"var(--root-bg)",
      stroke:"var(--root)","stroke-width":"2.5"}));
    const t=mk("text",{x:xy[0],y:xy[1]+7,"text-anchor":"middle",fill:"var(--root)",
      "font-family":"var(--f-heb)","font-size":"19","font-weight":"700",direction:"rtl"});
    t.textContent=(words&&words[i])||"";
    s.appendChild(t);
  });
  /* branches up to the leaves, and the trunk */
  [[80,70],[160,56],[240,70]].forEach(xy=>
    s.appendChild(mk("path",{d:"M160 132 C160 "+(xy[1]+36)+","+xy[0]+" "+(xy[1]+44)+","+xy[0]+" "+xy[1],
      stroke:"#9A7B4F","stroke-width":"7",fill:"none","stroke-linecap":"round"})));
  s.appendChild(mk("rect",{x:150,y:120,width:20,height:42,rx:5,fill:"#9A7B4F"}));
  /* the ground */
  s.appendChild(mk("rect",{x:0,y:158,width:320,height:74,fill:"var(--sefer)"}));
  s.appendChild(mk("line",{x1:8,y1:158,x2:312,y2:158,stroke:"var(--sefer-edge)","stroke-width":"3"}));
  /* the root letters below it, read right to left like the root itself */
  const at=[[228,194],[160,204],[92,194]];
  at.forEach((xy,i)=>{
    s.appendChild(mk("path",{d:"M160 162 C160 "+(xy[1]-26)+","+xy[0]+" "+(xy[1]-28)+","+xy[0]+" "+(xy[1]-14),
      stroke:"var(--root)","stroke-width":"5",fill:"none","stroke-linecap":"round","stroke-dasharray":"1 9"}));
    s.appendChild(mk("circle",{cx:xy[0],cy:xy[1],r:19,fill:"var(--root)"}));
    const t=mk("text",{x:xy[0],y:xy[1]+8,"text-anchor":"middle",fill:"#fff",
      "font-family":"var(--f-heb)","font-size":"22","font-weight":"700"});
    t.textContent=parts[i]||"";
    s.appendChild(t);
  });
  box.appendChild(s);
  box.appendChild(el("div","rtcap",lang==="yi"
    ?"די אותיות פון שורש ליגן אונטן. יעדער וואָרט פון דער משפּחה וואַקסט פון זיי אַרויס."
    :"The letters of the shoresh lie underneath. Every word in that family grows out of them."));
  return box;
}
/* The mastery screen holds six lists at once. Each one folds, and remembers
   whether it was left open, so a melamed opens the one he came for. */
/* A fold wears the colour and the icon of the section it belongs to, the same
   one the tab across the top carries, so a melamed reading down this screen
   knows what he is looking at before he reads the name. */
function fold(key,title,count,build,openDefault,band){
  const d=document.createElement("details");d.className="fold";d.dataset.k=key;
  const K="fold_"+key,v=lsGet(K);
  d.open=(v===undefined||v===null)?!!openDefault:!!v;
  d.addEventListener("toggle",()=>lsSet(K,d.open));
  const sum=document.createElement("summary");
  const bd=(typeof band==="number")?BANDS[band]:band;
  if(bd){
    d.classList.add("banded");
    d.style.setProperty("--fg",bd.g);
    const ink=(typeof band==="number")?bandText(band,false):(bd.ink2||"var(--accent)");
    const inkd=(typeof band==="number")?bandText(band,true):(bd.ink3||bd.ink2||"var(--accent)");
    const tint=(typeof band==="number")?bandTint(band):(bd.tint||"var(--accent-soft)");
    const wash=(typeof band==="number")?bandWash(band):(bd.wash||"var(--accent-soft)");
    const edge=(typeof band==="number")?bandEdge(band):(bd.edge||"var(--line)");
    d.style.setProperty("--fc",ink);
    d.style.setProperty("--fcd",inkd);
    d.style.setProperty("--ft",tint);
    d.style.setProperty("--fw",wash);
    d.style.setProperty("--fe",edge);
    const ti=el("span","fi");const v2=svg(bd.icon);ti.appendChild(v2);
    sum.appendChild(ti);
  }
  sum.appendChild(title&&title.nodeType?title:el("span","foldt",title));
  /* the middle of the strip was empty, and the one thing worth putting there
     is how far he has gotten. The count already says "7 / 29"; the bar says
     the same thing in a shape a boy reads without counting. */
  const mm=/^(\d+)\s*\/\s*(\d+)$/.exec(String(count||""));
  if(mm&&+mm[2]>0){
    const bar=el("span","fbar");
    const fill=el("i");fill.style.width=Math.round(100*(+mm[1])/(+mm[2]))+"%";
    if(+mm[1]>=+mm[2])bar.classList.add("full");
    bar.appendChild(fill);sum.appendChild(bar);
  }
  if(count)sum.appendChild(el("span","foldn",count));
  d.appendChild(sum);
  const body=el("div","foldb");
  build(body);
  d.appendChild(body);
  return d;
}
const P_INFO="M12 2a10 10 0 100 20 10 10 0 000-20zm0 3.6a1.5 1.5 0 110 3 1.5 1.5 0 010-3zM10.7 10.6h2.6v7.8h-2.6z";
let whyOpen=lsGet("whyopen")||{};
/* One line a boy reads once. The chip keeps it one tap away and off the
   screen the other three hundred times he opens this view. */
function whyNote(key,text){
  if(!text)return null;
  const row=el("div","whyrow");
  const b=el("button","whyq");b.type="button";
  b.setAttribute("aria-label",lang==="yi"?"וואָס איז דאָס?":"What is this?");
  b.setAttribute("title",lang==="yi"?"וואָס איז דאָס?":"What is this?");
  b.appendChild(svg(P_INFO));
  const pan=el("div","whyp",text);
  const sync=()=>{const o=!!whyOpen[key];
    pan.hidden=!o;b.classList.toggle("on",o);b.setAttribute("aria-expanded",o?"true":"false");};
  b.onclick=()=>{whyOpen[key]=!whyOpen[key];lsSet("whyopen",whyOpen);sync();};
  sync();
  row.appendChild(b);
  const w=el("div");w.appendChild(row);w.appendChild(pan);
  return w;
}
/* The whole bank - every word, every shoresh, all four charts - is worth
   having somewhere, but not in front of a boy who is working one level at a
   time. It lives in a closed fold he can open if he wants to look, and the
   body is not built at all until he does. */
const REFBAND={g:"linear-gradient(135deg,#8B87B2,#BDB9DA)",ink2:"#4E4B74",ink3:"#D6D2EE",
  tint:"rgba(110,107,150,.14)",wash:"var(--panel)",edge:"var(--line)",
  icon:"M3 4h18v3.4H3V4zm0 5.3h18v3.4H3V9.3zm0 5.3h18V18H3v-3.4z"};
function lazyFold(key,title,count,build,band){
  let built=false;
  const d=fold(key,title,count,()=>{},false,band||REFBAND);
  const body=d.querySelector(".foldb");
  const go=()=>{if(d.open&&!built){built=true;build(body);}};
  d.addEventListener("toggle",go);
  go();
  return d;
}
function refHead(txt,shut){
  const h=el("div","k2",txt+(shut?" \u00b7 \ud83d\udd12":""));
  h.style.cssText="margin-top:12px;opacity:"+(shut?".55":"1");
  return h;
}
function allWordsFold(){
  const cap=unlockedUpTo(VSETS,st=>st.words.map(w=>"w_"+w.k));
  const n=allWords().length;
  return lazyFold("ref_words",(lang==="yi"?"אַלע "+n+" ווערטער":"All "+n+" words"),"",box=>{
    VSETS.forEach((st,i)=>{
      box.appendChild(refHead((lang==="yi"?"לעוועל ":"Level ")+st.n,i>cap));
      const g=el("div");
      g.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:5px;margin-top:5px;direction:rtl;opacity:"+(i>cap?".55":"1");
      st.words.forEach(w=>{
        const r=el("div");
        r.style.cssText="display:flex;gap:8px;align-items:baseline;font-size:.88rem;padding:2px 0";
        const t=el("b",null,w.t);t.style.cssText="font-family:var(--f-heb);font-size:1.05rem;font-weight:700";
        r.appendChild(t);
        const m=el("span",null,teitch(w));m.style.color="var(--muted)";r.appendChild(m);
        g.appendChild(r);});
      box.appendChild(g);});
  });
}
function allRootsFold(){
  const cap=unlockedUpTo(SHSETS,st=>st.roots.map(r=>"r_"+r));
  let n=0;SHSETS.forEach(st=>n+=st.roots.length);
  return lazyFold("ref_roots",(lang==="yi"?"אַלע "+n+" שרשים":"All "+n+" shoroshim"),"",box=>{
    SHSETS.forEach((st,i)=>{
      box.appendChild(refHead((lang==="yi"?"לעוועל ":"Level ")+st.n,i>cap));
      const g=el("div");
      g.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:5px;margin-top:5px;direction:rtl;opacity:"+(i>cap?".55":"1");
      st.roots.forEach(r=>{
        const row=el("div");
        row.style.cssText="display:flex;gap:8px;align-items:baseline;font-size:.88rem;padding:2px 0";
        const t=el("b",null,shTxt(r));t.style.cssText="font-family:var(--f-heb);font-size:1.05rem;font-weight:700;color:var(--root)";
        row.appendChild(t);
        const m=el("span",null,rootMean(r));m.style.color="var(--muted)";row.appendChild(m);
        g.appendChild(row);});
      box.appendChild(g);});
  });
}
function numWord(n){
  const yi={3:"דריי",4:"פיר",5:"פינף",6:"זעקס",7:"זיבן"},
        en={3:"Three",4:"Four",5:"Five",6:"Six",7:"Seven"};
  return lang==="yi"?(yi[n]||String(n)):(en[n]||String(n));
}
function sectionBand(i,sub2,why){
  if(sub2===undefined&&BANDSUB[i])sub2=BANDSUB[i][lang==="yi"?0:1];
  /* the counts are read off the banks, so trimming a root never leaves a
     stale number sitting in the band */
  if(sub2&&sub2.indexOf("{NG}")>=0){
    /* the games band used to say "five" on every topic, but גוף און זמן and
       בנינים only ever offered four - the count is read off GFITS now, the
       same list the tiles are drawn from, so it can never drift again */
    let ng=5;try{ng=(GFITS[gTopic]||GFITS.words).length;}catch(e){}
    sub2=sub2.replace("{NG}",numWord(ng));
  }
  if(sub2&&sub2.indexOf("{")>=0)sub2=sub2
    .replace("{NW}",String(allWords().length)).replace("{NW}",String(allWords().length))
    .replace("{NL}",String(VSETS.length)).replace("{NL}",String(VSETS.length))
    .replace("{NR}",String(SHSETS.reduce((a,x)=>a+x.roots.length,0)))
    .replace("{NR}",String(SHSETS.reduce((a,x)=>a+x.roots.length,0)));
  const b=BANDS[i]||BANDS[0];
  const d=el("div","sband");d.style.background=b.g;
  if(b.ink)d.classList.add("ink");
  const ic=el("span","sbi");const v=svg(b.icon);
  v.setAttribute("fill",b.ink?"#152033":"#fff");ic.appendChild(v);
  d.appendChild(ic);
  const tx=el("div","sbt");
  tx.appendChild(el("div","sbh",tr().tabs[i]));
  if(sub2)tx.appendChild(el("div","sbs",sub2));
  d.appendChild(tx);
  if(!why)return d;
  const key="band"+i;
  const qb=el("button","sbq");qb.type="button";
  qb.setAttribute("aria-label",lang==="yi"?"וואָס איז דאָס?":"What is this?");
  qb.setAttribute("title",lang==="yi"?"וואָס איז דאָס?":"What is this?");
  const iv=svg(P_INFO);iv.setAttribute("fill","currentColor");qb.appendChild(iv);
  d.appendChild(qb);
  const pan=el("div","whyp",why);
  const sync=()=>{const o=!!whyOpen[key];
    pan.hidden=!o;qb.classList.toggle("on",o);qb.setAttribute("aria-expanded",o?"true":"false");};
  qb.onclick=()=>{whyOpen[key]=!whyOpen[key];lsSet("whyopen",whyOpen);sync();};
  sync();
  const wrap=el("div");wrap.appendChild(d);wrap.appendChild(pan);
  return wrap;
}
/* who may leave this boy's page, and where it goes: with accounts, back to the
   staff pages (which ask for the password), else to the list of names */
function switchLabel(){
  return nxShown()?(rec&&rec.guest&&!SHORESH_AUTH.session?(lang==="yi"?"⇄ אַרויסגיין":"⇄ Go to the first page")
      :(lang==="yi"?"⇄ צוריק צו די מלמדים":"⇄ Back to the staff pages"))
    :(lang==="yi"?"⇄ אַנדער תלמיד":"⇄ Switch student");
}
function learnerSelect(){
  const sel=document.createElement("select");
  sel.id="learnersel";
  if(rec&&String(rec.name||"").length>14)sel.className="long";
  sel.style.cssText="font:inherit;font-size:.9rem;padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:var(--ink);max-width:180px";
  /* MY COPY: no switching to another boy from here - that would skip his
     PIN. The only other choice goes back to the welcome page. */
  const o1=document.createElement("option");o1.value="__me";o1.textContent=rec?rec.name:"—";o1.selected=true;sel.appendChild(o1);
  const o2=document.createElement("option");o2.value="__out";
  o2.textContent=stuSession()?(lang==="yi"?"⇄ אַרויסגיין":"⇄ Sign out")
    :switchLabel();sel.appendChild(o2);
  sel.onchange=async()=>{ if(sel.value==="__out")signOut(); };
  return sel;
}
/* Taking a boy off the list. It cannot be undone, so it asks first, right
   there in the bar, and it never offers to remove "just looking". */
let delAsk=false, renAsk=false;
function learnerBar(){
  const bar=el("div","card learnerbar");
  if(delAsk&&rec&&!rec.guest){
    bar.style.cssText="display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:14px 16px;margin-top:14px;border-color:var(--bad)";
    const q=el("div",null,tr().delAsk.replace("{n}",rec.name));
    q.style.cssText="flex:1 1 100%;font-size:.95rem;color:var(--bad);font-weight:600;line-height:1.5";
    bar.appendChild(q);
    const yes=el("button","btn",tr().delYes);yes.type="button";
    yes.style.cssText="background:var(--bad);border-color:var(--bad);box-shadow:0 4px 0 #A82259";
    yes.onclick=async()=>{
      const id=rec.id;delAsk=false;
      /* a save for him may already be queued - it would put him straight back */
      if(rec&&rec.id===id&&saveTimer){clearTimeout(saveTimer);saveTimer=null;}
      try{await store.drop(id);}catch(e){}
      learners=learners.filter(l=>l.id!==id);
      rec=learners.length?ensure(learners[0]):null;
      if(rec)lsSet("cur",rec.id);else lsSet("cur",null);
      render();};
    const no=el("button","btn ghost",tr().delNo);no.type="button";
    no.onclick=()=>{delAsk=false;render();};
    bar.appendChild(yes);bar.appendChild(no);
    return bar;
  }
  if(renAsk&&rec&&!rec.guest){
    bar.style.cssText="display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:14px 16px;margin-top:14px;border-color:var(--accent)";
    const q=el("div",null,tr().renAsk);
    q.style.cssText="flex:1 1 100%;font-size:.95rem;color:var(--accent);font-weight:600";
    bar.appendChild(q);
    const inp=document.createElement("input");inp.type="text";inp.value=rec.name;
    inp.style.cssText="flex:1 1 150px;font:inherit;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:var(--ink)";
    const go=()=>{const nm=(inp.value||"").trim();
      if(nm&&nm!==rec.name){rec.name=nm;queueSave();}
      renAsk=false;render();};
    inp.onkeydown=(e)=>{if(e.key==="Enter")go();if(e.key==="Escape"){renAsk=false;render();}};
    const ok=el("button","btn",tr().renSave);ok.type="button";ok.onclick=go;
    const no=el("button","btn ghost",tr().delNo);no.type="button";
    no.onclick=()=>{renAsk=false;render();};
    bar.appendChild(inp);bar.appendChild(ok);bar.appendChild(no);
    setTimeout(()=>{try{inp.focus();inp.select();}catch(e){}},30);
    return bar;
  }
  bar.style.cssText="display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 14px;margin-top:14px";
  const lab=el("span",null,tr().learner+":");lab.style.cssText="font-size:.85rem;color:var(--muted)";
  bar.appendChild(lab);
  bar.appendChild(learnerSelect());
  /* the pencil and the garbage can moved into the settings button - they do
     not belong on the screen a boy looks at every day */
  if(rec){
    const pts=el("span");pts.hidden=true;
    pts.style.cssText="margin-inline-start:auto;font-weight:700;color:var(--accent);font-variant-numeric:tabular-nums";
    bar.appendChild(pts);
    let n=0,ip=0;
    SKILLS.forEach(s=>{const d=rec.skills[s.id];if(!d)return;
      if(d.m)n++; else if(d.a>0)ip++;});
    const md=el("span",null,n+" "+tr().mastered+(ip?"  \u00b7  "+ip+" "+tr().inprog:""));
    md.style.cssText="font-size:.82rem;color:var(--muted);font-variant-numeric:tabular-nums";
    bar.appendChild(md);
  }
  return bar;
}
function prompt2(){
  const f=el("div","card");f.style.marginTop="10px";
  const inp=document.createElement("input");
  inp.type="text";inp.id="newname";inp.placeholder=tr().name;
  inp.style.cssText="font:inherit;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);color:var(--ink)";
  const b=el("button","btn",tr().add);b.type="button";
  b.onclick=async()=>{
    const nm=(inp.value||"").trim(); if(!nm)return;
    const r=await addLearner(nm); rec=r; lsSet("cur",r.id); render();
  };
  const row=el("div","row");row.appendChild(inp);row.appendChild(b);
  f.appendChild(row);host.insertBefore(f,host.children[1]||null);inp.focus();
}

