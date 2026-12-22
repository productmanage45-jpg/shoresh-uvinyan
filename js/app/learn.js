"use strict";
/* ---------- VIEW 0: learn ---------- */
/* The first perek of every parsha, 54 of them, loaded beside the page. Each
   word arrives with its אותיות השימוש already split off (בְּ/רֵאשִׁית), which
   is what lets the colours be right on words the program has never been told
   about. Words it does know are overlaid with their own teitch and card. */
let CH=null, CHKEY=[], CHfail=false, chIdx=0, chBook=0;
/* A parsha is no longer one perek. Each posuk carries its own chapter as a
   third element, so one entry per parsha still holds the whole thing. */
function vCh(pk,vv){ return (vv&&vv[2])||pk.c; }
/* The teitchen as Rabbi Schulman wrote them, grouped the way he grouped them:
   "<parsha>|<perek>:<posuk>" -> [[first word, how many, the teitch], ...] */
let TG=null, TGfail=false;
/* The booklet is his, in Yiddish. teitch_en.json is the English made from it,
   keyed by the Yiddish line it came from - derived, never his own words, and
   it never touches teitch.json. */
let TGEN=null, TGENfail=false;
/* WEBSITE: a phone on a weak connection drops a big file now and then; try
   three times before calling it failed. */
function fetchJ(url){
  const go=(n)=>fetch(url).then(r=>r.ok?r.json():Promise.reject(r.status))
    .catch(e=>n>1?new Promise(res=>setTimeout(res,n===3?800:2500)).then(()=>go(n-1)):Promise.reject(e));
  return go(3);
}
function dataRetry(){CHfail=false;TGfail=false;TGENfail=false;PENfail=false;METfail=false;WKfail=false;fpPool=null;render();}
function failNote(host){
  const d=el("div","note",lang==="yi"
    ?"מ'האָט נישט געקענט אַראָפברענגען דעם חומש־טעקסט."
    :"Could not load the chumash text.");
  const b=el("button","btn",lang==="yi"?"פרוביר נאָך אַ מאָל":"Try again");b.type="button";
  b.style.marginInlineStart="10px";b.onclick=dataRetry;d.appendChild(b);host.appendChild(d);
}
function loadTeitchEn(){
  if(TGEN||TGENfail||loadTeitchEn.busy)return;
  loadTeitchEn.busy=true;
  fetchJ("teitch_en.json")
    .then(j=>{TGEN=j||{};loadTeitchEn.busy=false;render();},
          ()=>{TGENfail=true;loadTeitchEn.busy=false;});
}
/* The whole posuk in English, for the line on top of the Build the posuk
   board on the English side. MET is the Metsudah Chumash (Metsudah
   Publications, 2009, CC-BY, from Sefaria's public export) for all five
   chumashim, keyed "<book>|<perek>:<posuk>", with Adonoy written Hashem,
   Elohim and God written G-d, and its brackets taken off - so any posuk
   added later already has its English. PEN is the program's own translation
   of the game's pesukim, keyed like teitch.json, used only where Metsudah
   has no line. */
let PEN=null, PENfail=false, MET=null, METfail=false;
function loadPasukEn(){
  const done=()=>{if(typeof PFULL!=="undefined")PFULL=null;render();};
  if(!MET&&!METfail&&!loadPasukEn.mbusy){
    loadPasukEn.mbusy=true;
    fetchJ("metsudah_en.json")
      .then(j=>{MET=j||{};loadPasukEn.mbusy=false;done();},
            ()=>{METfail=true;loadPasukEn.mbusy=false;done();});
  }
  if(!PEN&&!PENfail&&!loadPasukEn.busy){
    loadPasukEn.busy=true;
    fetchJ("pasuk_en.json")
      .then(j=>{PEN=j||{};loadPasukEn.busy=false;done();},
            ()=>{PENfail=true;loadPasukEn.busy=false;done();});
  }
}
function loadTeitch(){
  loadTeitchEn();loadWK();loadPasukEn();
  if(TG||TGfail||loadTeitch.busy)return;
  loadTeitch.busy=true;
  fetchJ("teitch.json")
    .then(j=>{TG=j.g||{};loadTeitch.busy=false;render();},
          ()=>{TGfail=true;loadTeitch.busy=false;});
}
function tgOf(pk,vv){
  if(!TG||!pk||!vv)return null;
  return TG[pk.p+"|"+vCh(pk,vv)+":"+vv[0]]||null;
}
/* which group a word belongs to, and whether it opens or closes it */
function tgAt(gs,i){
  if(!gs)return null;
  for(let k=0;k<gs.length;k++){
    const g=gs[k];
    if(i>=g[0]&&i<g[0]+g[1])
      return {i:g[0],n:g[1],y:g[2],first:i===g[0],last:i===g[0]+g[1]-1};
  }
  return null;
}
/* The cheder is learning one parsha this week, and the חומש should open on it
   the way it opens on the right day of the calendar. There is no network in
   here, so the schedule is baked: one Shabbos per step from 3 January 2026,
   two base-36 digits for the parsha, "zz" for a week a yom tov takes. Built
   from the Hebrew calendar, chutz la'aretz reading, and spot-checked. */
const PSH_ANCHOR=Date.UTC(2026,0,3);
const PSH_WK="0b0c0d0e0f0g0h0i0j0k0l0n0ozz0p0q0s0u0v0xzz0y0z10111214151718191a1b1c1d1ezz1gzzzz000102030405060708090a0b0c0d0e0f0g0h0i0j0k0l0m0n0o0p0q0rzz0s0t0u0v0w0xzz0y0z10111214151718191a1b1c1d1ezz1gzzzz000102030405060708090a0b0c0d0e0f0g0h0i0j0k0l0n0ozz0p0q0s0u0v0x0y0z1011121314151718191a1b1c1d1e1gzzzz000102030405060708090a0b0c0d0e0f0g0h0i0j0k0l0n0ozzzz0p0q0s0u0v0x0y0z1011121314151718191a1b1c1d1e1f1gzz000102030405060708090a0b0c0d0e0f0g0h0i0j0k0l0m0n0o0p0q0rzz0s0t0u0v0w0xzz0y0z10111214151718191a1b1c1d1ezz1gzzzz000102030405060708090a0b0c0d0e0f0g0h0i0j0k0l0n0ozz0p0q0s0u0v0x0y0z1011121314151718191a1b1c1d1e1gzzzz000102030405060708090a0b0c0d0e0f0g0h0i0j0k0l0n0ozzzz0p0q0s0u0v0x0y0z1011121314151718191a1b1c1d1e1f1gzz000102030405060708090a0b0c0d0e0f0g0h0i0j0k0l0m0n0o0p0q0rzz0s0t0u0v0w0xzz0y0z10111214151718191a1b1c1d1ezz1gzzzz000102030405060708090a0b0c0d0e0f0g0h0i0j0k0l0n0ozz0p0q0s0u0v0x0y0z1011121314151718191a1b1c1d1e1gzzzz000102030405060708090a0b0c0d";
function parshaOfWeek(){
  const n=new Date();
  const d=new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()));
  /* the week a boy is in runs to its Shabbos, so Sunday already belongs to the
     coming parsha */
  d.setUTCDate(d.getUTCDate()+((6-d.getUTCDay()+7)%7));
  const wk=Math.round((d.getTime()-PSH_ANCHOR)/604800000);
  if(wk<0||(wk*2+2)>PSH_WK.length)return -1;
  const c=PSH_WK.substr(wk*2,2);
  if(c==="zz")return -1;
  const i=parseInt(c,36);
  return (i>=0&&i<54)?i:-1;
}
let chPicked=false;   /* he chose a parsha himself this session */
const CHBOOKS=["בראשית","שמות","ויקרא","במדבר","דברים"];
function loadChumash(){
  if(CH||CHfail||loadChumash.busy)return;
  loadChumash.busy=true;
  loadTeitch();
  fetchJ("chumash.json")
    .then(j=>{CHKEY=j.k||[];CH=j.p||j;loadChumash.busy=false;},
          ()=>{CHfail=true;loadChumash.busy=false;})
    .then(()=>render());
}
const WBYTEXT={};
function wbText(){
  if(WBYTEXT.__b)return;
  Object.keys(W).forEach(k=>{const c=canonHe(W[k].t);if(!WBYTEXT[c])WBYTEXT[c]=k;});
  WBYTEXT.__b=1;
}
/* a word the program has no entry for still knows where its prefix ends */
/* Each word arrives with a role per letter from the chumash's own morphology:
   "s" a שימוש letter in front, "k" a כנוי on the end, "." the word itself. A
   word the program has its own entry for is drawn from that entry instead.
   The fourth slot, when present, names the list word this one is built on,
   taken from the lemma the text is tagged with - so בְּנֵי finds בֵּן and
   יָמִים finds יוֹם without guessing from the letters. */
/* Tap a word and it comes apart: the שימוש letters in front, the word itself,
   the ending on the back - each piece in its own colour with a word for what
   it is doing. This is the whole idea of the program, shown instead of said. */
function segLabel(role){
  /* i3: the ending slot said כנוי הגוף, which the program teaches nowhere and a
     boy has never met. Its own tray two inches away is labelled סופיות and the
     tab is called תחיליות און סופיות, so סופית is the word he already has.
     אות השימוש and אות אית"ן stay: those are loshon kodesh the program teaches
     by name, in Yiddish sentences, on the כללים tab and in every word card. */
  const yi={s:'אות השימוש',k:'סופית',r:'שורש',a:'אות אית"ן',x:'צוגעלייגט','':'דער וואָרט'};
  const en={s:"שימוש letter",k:"ending",r:"root",a:'אית"ן letter',x:"added",'':"the word"};
  return (lang==="yi"?yi:en)[role]||(lang==="yi"?"דער וואָרט":"the word");
}
function breakApart(word,roles){
  const L=splitLetters(word);
  if(L.length<2)return null;
  const segs=[];
  L.forEach((ch,i)=>{
    const r=(roles&&roles[i])||"";
    const last=segs[segs.length-1];
    if(last&&last.r===r)last.t+=ch; else segs.push({r:r,t:ch});
  });
  if(segs.length<2)return null;
  const box=el("div","bapart");
  segs.forEach((sg,i)=>{
    if(i)box.appendChild(el("span","bplus","+"));
    const d=el("div","bseg "+(sg.r||""));
    d.appendChild(el("div","bl",sg.t));
    d.appendChild(el("div","bc",segLabel(sg.r)));
    box.appendChild(d);
  });
  requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.add("go")));
  return box;
}
function chTok(tok){
  wbText();
  const whole=String(tok[0]);
  const k=WBYTEXT[canonHe(whole)];
  if(k)return {key:k,w:W[k],roles:roleArr(W[k]),mq:tok[1],bi:tok[3]};
  const roles=String(tok[2]||"").split("").map(c=>c==="."?"":c);
  while(roles.length<splitLetters(whole).length)roles.push("");
  return {key:null,w:{t:whole,r:roles.map(c=>c||"x").join("")},roles:roles,mq:tok[1],bi:tok[3]};
}
/* The word list carries the teitch a boy meets most often. Where a perek
   uses one of those words in another sense, that perek's own teitch wins -
   keyed by the perek and by the list word, so every form of it is covered. */
const CHSENSE={
 /* keyed by the parsha, then by the key of the list word. To add one, put the
    parsha's name here and the word's key under it with its teitch in the perek. */
 "בראשית":{
   eretzw:{yi:"די ערד",en:"the earth"},
   nefesh:{yi:"אַ לעבעדיגע באַשעפעניש",en:"a living creature"},
   zera:  {yi:"זוימען",en:"seed"},
   bokerw:{yi:"פרימאָרגן",en:"morning"},
   ruachw:{yi:"דער גייסט",en:"the spirit"}
 },
 "נח":{
   eretzw:{yi:"די ערד",en:"the earth"}
 },
 "שמות":{
   nefesh:{yi:"מענטשן",en:"people"}
 }
};
function chSense(PK,tk,hit){
  const m=CHSENSE[PK.p];
  if(!m)return null;
  const o=(hit&&hit.w&&m[hit.w.k])||m[canonHe(tk.w.t)]||null;
  if(!o)return null;
  return lang==="yi"?o.yi:o.en;
}
let CHBASE=null;
function chFind(tk){
  const h=vFind(tk.w);
  if(h)return h;
  if(tk.bi===undefined||!CHKEY[tk.bi])return null;
  vbIndex();
  if(!CHBASE){CHBASE={};VSETS.forEach(st=>st.words.forEach(w=>{CHBASE[w.k]={w:w,lvl:st.n};}));}
  const b=CHBASE[CHKEY[tk.bi]];
  return b?{w:b.w,lvl:b.lvl,base:1}:null;
}
const VBYTEXT={};
/* A pasuk word and the same word on the list are often spelled a hair apart:
   a dagesh the pasuk drops, a kamatz where the list has a patach (בֹקֶר/בֹּקֶר,
   שָׁמָיִם/שָׁמַיִם). Comparing the raw text missed those. Comparing bare
   consonants is worse - it married שָׁם to שֵׁם - so keep the vowels and only
   blur the ones that really do shift: the a/e family that the article and the
   pause move around. Checked against all 300: no two list words collide. */
/* Our own words were typed vowel-before-dagesh; the chumash text that loads
   beside the page uses the standard order, dagesh and the shin dot first. The
   letters are identical either way, so the marks on each letter are sorted
   into one order before anything is compared. */
const MRANK={0x05BC:0,0x05C1:1,0x05C2:1,0x05BF:1,0x05BD:3};
function canonHe(t){
  const out=[];let cur=null;
  for(const ch of t){
    const c=ch.codePointAt(0);
    if(c>=0x0591&&c<=0x05C7){ if(cur)cur.m.push(ch); }
    else {cur={b:ch,m:[]};out.push(cur);}
  }
  return out.map(x=>x.b+x.m.map(ch=>{
      const c=ch.codePointAt(0);
      return [(MRANK[c]!==undefined?MRANK[c]:(c>=0x05B0&&c<=0x05BB)||c===0x05C7?2:4),ch];
    }).sort((a,b)=>a[0]-b[0]).map(z=>z[1]).join("")).join("");
}


/* THE CHART PRINTS a.ex RAW. afxWords has deduped canonically since the
   תֹּאכַל round - but that guards the DRILL, and affixLearn walks a.ex itself,
   so a duplicate written by hand reaches the card and nothing catches it. He
   found two כָּמֹהוּ on the הוּ card, 2026-12-15, and the same fault sat on
   sy_yud and sr_kaf. All three were invisible because each pair differs in the
   ORDER of its marks: two different strings, one word on screen, and a raw
   compare calls them fine. canonHe is the file's one normaliser - never
   compare pointed Hebrew raw.

   IT HAS TO LIVE HERE, NOT BESIDE AFFIX. AFFIX is built in the first script
   block and canonHe is declared in this one, so the same loop placed next to
   the table throws "canonHe is not defined" and takes the whole block with
   it - node --check passes it happily, because the syntax is perfect. It cost
   one walk to find and would have shipped a blank program. */
AFFIX.forEach(a=>{if(!a.ex)return;const seen={},keep=[];
  a.ex.forEach(x=>{const k=canonHe(x);if(seen[k])return;seen[k]=1;keep.push(x);});
  a.ex=keep;});
function vnorm(t){
  t=canonHe(t);
  return t.replace(/[\u0591-\u05AE\u05BD\u05BF\u05BE\u05C0\u05C3\u05C6\u05BC]/g,"")
          .replace(/[\u05B7\u05B8\u05B2\u05B3\u05B1\u05B6]/g,"A");
}
const VBYNORM={}, VBYSKEL={};
/* Hashing alone misses words the chumash spells with a different vowel of the
   same family - בֶּן for בֵּן, אָרֶץ for אֶרֶץ. Comparing bare consonants was
   worse (it married שָׁם to שֵׁם), so the last resort is a letter-by-letter
   compare that allows only vowels that really do swap, and a short list of
   pairs that must never be treated as one word however alike they look. */
const V_A="\u05B8\u05B7\u05B2\u05B3", V_E="\u05B5\u05B6\u05B1";
/* Words the vowel tolerance would otherwise marry. Each pair looks alike to
   the letter-by-letter compare - only the nekudos tell them apart - but they
   are two different words, and a boy must not see one teitched as the other.
   אָשֵׁר the shevet was being read as אֲשֶׁר "that"; כָּלֵב as כֶּלֶב, a dog. */
const NEVER=[["אֶל","אֵל"],["אַל","אֶל"],["אָשֵׁר","אֲשֶׁר"],["אֶתֵּן","אַתֶּן"],
 ["כָּלֵב","כֶּלֶב"],["עָרַב","עֶרֶב"],["מַטָּה","מַטֶּה"],["מָטָה","מַטֶּה"],
 ["דֶּבֶר","דָּבָר"],["דָּרַךְ","דֶּרֶךְ"],["אִשֶּׁה","אִשָּׁה"],["עַשֵּׂר","עֶשֶׂר"],
 ["זָרַע","זֶרַע"],["כֶּן","כֵּן"]];
const NEVERSET=(function(){const o={};NEVER.forEach(pr=>{
  const a=canonHe(pr[0]),b=canonHe(pr[1]);o[a+"|"+b]=1;o[b+"|"+a]=1;});return o;})();
function vowOf(c){const m=c.match(/[\u05B0-\u05BB\u05C7]/);return m?m[0]:"";}
function dotOf(c){return c.indexOf("\u05C2")>=0?"s":(c.indexOf("\u05C1")>=0?"h":"");}
function vowEq(x,y){
  if(x===y)return true;
  const inA=c=>V_A.indexOf(c)>=0, inE=c=>V_E.indexOf(c)>=0;
  if(inA(x)&&inA(y))return true;                 /* kamatz, patach and their chatafs */
  if(inE(x)&&inE(y))return true;                 /* tzere and segol */
  if((x==="\u05B6"&&inA(y))||(y==="\u05B6"&&inA(x)))return true;  /* אֶרֶץ / הָאָרֶץ */
  if((x==="\u05BB"&&y==="")||(y==="\u05BB"&&x===""))return true;  /* kubbutz / shuruk */
  return false;
}
function skelOf(t){return splitLetters(t).map(c=>baseLetter(c)).join("");}
function sameWord(a,b){
  if(a===b)return true;
  if(NEVERSET[canonHe(a)+"|"+canonHe(b)])return false;
  const A=splitLetters(a),B=splitLetters(b);
  if(A.length!==B.length)return false;
  for(let i=0;i<A.length;i++){
    if(baseLetter(A[i])!==baseLetter(B[i]))return false;
    if(dotOf(A[i])!==dotOf(B[i]))return false;
    if(!vowEq(vowOf(A[i]),vowOf(B[i])))return false;
  }
  return true;
}
function vbIndex(){
  if(VBYTEXT.__built)return VBYTEXT;
  VSETS.forEach((st,li)=>st.words.forEach(w=>{
    VBYTEXT[canonHe(w.t)]={w:w,lvl:st.n};
    const n=vnorm(w.t); if(!VBYNORM[n])VBYNORM[n]={w:w,lvl:st.n};
    const sk=skelOf(w.t);(VBYSKEL[sk]=VBYSKEL[sk]||[]).push({w:w,lvl:st.n});
  }));
  VBYTEXT.__built=true;return VBYTEXT;
}
/* Find the list word behind a pasuk word. First the word itself; then the word
   with its אותיות השימוש taken off, because a boy who knows אֶרֶץ knows
   הָאָרֶץ - that is the whole idea of the program. The second kind is marked
   with a dotted line instead of a solid one, so the two never look alike. */
function vFind(w){
  if(!w)return null;
  vbIndex();
  const look=t=>{
    let h=VBYTEXT[canonHe(t)]||VBYNORM[vnorm(t)];
    if(h)return h;
    const c=VBYSKEL[skelOf(t)];
    if(c)for(const x of c){if(sameWord(x.w.t,t))return x;}
    return null;
  };
  let h=look(w.t);
  if(h)return {w:h.w,lvl:h.lvl,base:0};
  if(!w.r)return null;
  const L=splitLetters(w.t), r=w.r.split("");
  if(r.indexOf("s")<0)return null;
  const stem=L.filter((c,i)=>r[i]!=="s").join("");
  h=look(stem);
  return h?{w:h.w,lvl:h.lvl,base:1}:null;
}
/* The letters of the pasuk are coloured; the teitch under them was not, so a
   boy had no way to see that the orange ב is the "אין" he is reading. Where a
   word opens with a שימוש letter or ends in a כנוי הגוף, the piece of the
   teitch that says it is coloured to match. */
/* Two rows can share a base letter and differ only by the dot: וֹ is "his" and
   וּ is the plural ending. baseLetter() throws the dot away, so a mark-blind
   match hands EVERY final vov to whichever row sits first in the chart - which
   would have told a boy that the vov of וַיֹּאמְרוּ means "his". The exact match
   is tried first; the loose pass below is the old behaviour, unchanged, so a
   letter the chart writes bare (י, ם) still matches whatever marks it wears. */
function affixByLetter(letter,group){
  const b=baseLetter(letter);
  const want=fpUnits(String(letter))[0];
  const inGroup=a=>group==="pre"?(a.g==="pre"):(a.g==="sy"||a.g==="sr");
  const oneLetter=a=>affixForms(a).some(f=>f.length===1&&f[0]===b);
  const sameMarks=(x,y)=>{
    const kx=Object.keys(x),ky=Object.keys(y);
    return kx.length===ky.length&&kx.every(k=>y[k]);
  };
  for(let i=0;i<AFFIX.length;i++){
    const a=AFFIX[i];
    if(!inGroup(a)||!oneLetter(a))continue;
    const t=fpUnits(String(a.t||"").split(" / ")[0]);
    if(t.length===1&&want&&sameMarks(t[0].m,want.m))return a;
  }
  for(let i=0;i<AFFIX.length;i++){
    const a=AFFIX[i];
    if(!inGroup(a))continue;
    if(oneLetter(a))return a;
  }
  return null;
}
function teitchSpans(txt,tk){
  const f=document.createDocumentFragment();
  const w=tk&&tk.w, roles=w&&w.r;
  if(!roles||!txt){f.appendChild(document.createTextNode(txt||""));return f;}
  const L=splitLetters(w.t);
  if(L.length!==roles.length){f.appendChild(document.createTextNode(txt));return f;}
  const paint=(piece,cls)=>{const sp=el("span",cls,piece);f.appendChild(sp);};
  let rest=txt;
  /* every שימוש letter at the front, in order, and the word of the teitch
     that carries it - וְלַחֹשֶׁךְ is "און צו דער פינסטערניש", two of them */
  for(let i=0;i<roles.length&&roles[i]==="s"&&i<2;i++){
    const a=affixByLetter(L[i],"pre");
    if(!a)break;
    const alts=(lang==="yi"?a.yi:a.en).split(" / ").map(x=>x.trim()).filter(Boolean)
      .sort((x,y)=>y.length-x.length);
    let hit=null;
    for(const alt of alts){
      if(rest===alt){hit=alt;break;}
      if(rest.indexOf(alt)===0&&/[\s.,;!?]/.test(rest.charAt(alt.length))){hit=alt;break;}
    }
    if(!hit)break;
    paint(hit,"s");
    rest=rest.slice(hit.length);
    if(rest.charAt(0)===" "){f.appendChild(document.createTextNode(" "));rest=rest.slice(1);}
  }
  /* a כנוי הגוף at the end */
  let tail=null;
  if(roles[roles.length-1]==="k"){
    const a=affixByLetter(L[L.length-1],"suf");
    if(a){
      const alts=(lang==="yi"?a.yi:a.en).split(" / ").map(x=>x.trim()).filter(Boolean);
      for(const alt of alts){
        if(rest.length>alt.length+1&&rest.slice(-(alt.length+1))===" "+alt){
          tail=alt;rest=rest.slice(0,rest.length-alt.length-1);break;}
      }
    }
  }
  f.appendChild(document.createTextNode(rest));
  if(tail){f.appendChild(document.createTextNode(" "));paint(tail,"x");}
  return f;
}
/* The letter in front is part of the teitch. Where the teitch comes from the
   word underneath - בָּאָרֶץ out of אֶרֶץ - the שימוש letters still have to be
   said, or a boy reads "land" where the possuk says "in the land". A בַּ לַ כַּ
   A word the program has its own entry for already says the whole thing -
   לֵאמֹר is "אַזוי צו זאָגן", not "צו" + "אַזוי צו זאָגן" - so only a teitch
   borrowed from the word underneath gets the letter put in front of it. */
/* A word met in the plural must read in the plural: הַדְּבָרִים is "זאַכן",
   not "זאַך". The chumash form is matched to the word on the list, which is
   singular, so the plural teitch is kept here beside the word's key. Verbs are
   left alone - לִהְיוֹת ends in a ות and is no plural. */
const PLURAL={
 yomw:["טעג","days"],
 shanah:["יאָרן","years"],
 shem:["נעמען","names"],
 davar:["זאַכן","things"],
 eved:["קנעכט","servants"],
 kodesh:["הייליקע זאַכן","holy things"],
 parah:["קי","cows"],
 am:["פעלקער","nations"],
 elef:["טויזנטער","thousands"],
 ir:["שטעט","cities"],
 rav:["פילע","many"],
 isha:["פרויען","women"],
 ben:["זין","sons"],
 amud:["זוילן","pillars"],
 ra:["שלעכטע","bad"],
 gadol:["גרויסע","big"],
 etz:["בוימער","trees"],
 even:["שטיינער","stones"],
 bayis:["הייזער","houses"],
 regel:["פיס","feet"],
 roeh:["פּאַסטוכער","shepherds"],
 tovw:["גוטע","good"],
 ayil:["ווידערס","rams"],
 rosh:["קעפּ","heads"],
 ger:["פרעמדע","strangers"],
 har:["בערג","mountains"],
 chamor:["אייזלען","donkeys"],
 par:["אָקסן","bulls"],
 beged:["קליידער","garments"],
 naar:["יונגען","lads"],
 ohel:["געצעלטן","tents"],
 malei:["פולע","full"],
 eretzw:["לענדער","lands"],
 keves:["שעפּסן","sheep"],
 nefesh:["זעלן","souls"],
 melech:["קעניגן","kings"],
 karov:["נאָענטע","near"],
 chadash:["נייע","new"]
};
const PLEND=/(\u05D9\u05DD|\u05D5\u05EA|\u05D9\u05DF)$/;
function bareLetters(t){return canonHe(t).replace(/[\u0591-\u05C7]/g,"");}
function looksPlural(t){return PLEND.test(bareLetters(t));}
/* the plural teitch of a list word, when this form of it is plural and the
   word on the list is not */
/* a tzere and a yud on the end is a plural leaning on the next word:
   בְּנֵי יִשְׂרָאֵל is "די זין פון", not "זון". A chirik and a yud is a
   different thing altogether - אָבִי is "מיין פאָטער" - so only the tzere
   counts here. */
const SMI_END=/\u05B5\u05D9$/;
function pluralSay(tk,w){
  if(!w||!w.k||!PLURAL[w.k])return "";
  if(w.d&&w.d.kind==="verb")return "";
  if(w.kind==="verb")return "";
  const pl=PLURAL[w.k], form=canonHe(tk.w.t);
  if(SMI_END.test(form)&&!SMI_END.test(canonHe(w.t)))
    return lang==="yi"?("די "+pl[0]+" פון"):("the "+pl[1]+" of");
  if(!looksPlural(tk.w.t)||looksPlural(w.t))return "";
  return lang==="yi"?pl[0]:pl[1];
}
/* a few of these are not on the list at all, and the word underneath says
   something else - כַּאֲשֶׁר is "ווי", not the "וואָס" of אֲשֶׁר */
const CHWHOLE={};
[["כַּאֲשֶׁר","ווי","as"],["בַּאֲשֶׁר","וואו","where"],["כָּכָה","אַזוי","so"],
 ["לָכֵן","דעריבער","therefore"],["כְּמוֹ","ווי","like"]]
 .forEach(r=>{CHWHOLE[canonHe(r[0])]={yi:r[1],en:r[2]};});
function chWhole(tk){
  const o=CHWHOLE[canonHe(tk&&tk.w?tk.w.t:"")];
  return o?(lang==="yi"?o.yi:o.en):"";
}
/* ---- the chumash word bank ----
   The fifty levels carry three hundred words; the chumash carries thousands.
   These are the words a boy meets most often in the 54 perakim and that the
   levels do not reach - names above all, where a blank under the word looked
   like something broken. They give a teitch and nothing else: no underline,
   no skill, no place in the "words from the list" count.
   CHFLEX holds names, nouns and small words. A שימוש letter in front of one
   of these is only ever "and", "the", "in", "to", so the letter is glossed and
   put in front of the teitch: הַכֹּהֵן comes out "דער כֹּהֵן" on its own.
   CHFIX holds verbs and preposition-with-pronoun forms, where that trick would
   lie - a ו in front of a past verb makes it future - so each one is written
   out whole and matched exactly, never by its stem. */
const CHFLEX_RAW=[
 ["נֵרֹת","ליכט","lamps"],
 ["קַרְנֹת","הערנער","horns"],
 ["פְּקֻדֵי","די געציילטע פון","the counted of"],
 ["נֶדֶר","אַ נדר","a vow"],
 ["חֲשֻׁקֵי","די רייפן פון","the bands of"],
 ["קֹמָה","הויך","height"],
 ["אָרֹן","אָרוֹן","aron"],
 ["צִפֹּר","פויגל","bird"],
 ["יְמָנִית","רעכטע","right"],
 ["מִטַּהֵר","דער וואָס ווערט טָהוֹר","the one being purified"],
 ["יְתֵדֹת","טשוועקעס","pegs"],
 ["יִתְדֹת","טשוועקעס","pegs"],
 ["קַלְעֵי","די פאָרהאַנגען פון","the hangings of"],
 ["מִפְּנֵי","פון פאַר","from before"],
 ["שְׂעִיר","אַ ציגן־באָק","a goat"],
 ["צַדִּיק","אַ צַדִּיק","a tzaddik"],
 ["תָּמִים","גאַנץ","whole"],
 ["בְּנוֹת","די טעכטער פון","the daughters of"],
 ["נוּן","נוּן","Nun"],
 ["אֲבִירָם","אֲבִירָם","Aviram"],
 ["דָּתָן","דָּתָן","Doson"],
 ["פְּעוֹר","פְּעוֹר","Peor"],
 ["צוּר","צוּר","Tzur"],
 ["שֵׁם","שֵׁם","Shem"],
 ["חָם","חָם","Chom"],
 ["יֶפֶת","יֶפֶת","Yefes"],
 ["עֲמָלֵק","עֲמָלֵק","Amolek"],
 ["אֱדוֹם","אֱדוֹם","Edom"],
 ["חֶשְׁבּוֹן","חֶשְׁבּוֹן","Cheshbon"],
 ["שְׁכֶם","שְׁכֶם","Shechem"],
 ["בֵּית אֵל","בֵּית אֵל","Beis El"],
 ["גֹּשֶׁן","גֹּשֶׁן","Goshen"],
 ["עֲבֹדָה","אַרבעט","work"],
 ["שָׁמְעוֹ","זיין הערן","his hearing"],
 ["יְהֹוָה","ג-ט","Hashem"],
 ["אֱלֹהֶיךָ","דיין ג-ט","your G-d"],
 ["אֱלֹהֵיכֶם","אייער ג-ט","your G-d"],
 ["אֱלֹהֵינוּ","אונזער ג-ט","our G-d"],
 ["אֱלֹהֵיהֶם","זייער ג-ט","their gods"],
 ["אֱלֹהָיו","זיין ג-ט","his G-d"],
 ["אֱלֹהֵי","דער ג-ט פון","the G-d of"],
 ["אֱלֹהִים","ג-ט","G-d"],
 ["מֹשֶׁה","מֹשֶׁה","Moshe"],
 ["אַהֲרֹן","אַהֲרֹן","Aharon"],
 ["פַּרְעֹה","פַּרְעֹה","Pharaoh"],
 ["יוֹסֵף","יוֹסֵף","Yosef"],
 ["יַעֲקֹב","יַעֲקֹב","Yaakov"],
 ["אַבְרָהָם","אַבְרָהָם","Avraham"],
 ["אַבְרָם","אַבְרָם","Avram"],
 ["יִצְחָק","יִצְחָק","Yitzchok"],
 ["עֵשָׂו","עֵשָׂו","Esav"],
 ["בִּלְעָם","בִּלְעָם","Bilam"],
 ["בָּלָק","בָּלָק","Balak"],
 ["רְאוּבֵן","רְאוּבֵן","Reuven"],
 ["שִׁמְעוֹן","שִׁמְעוֹן","Shimon"],
 ["לֵוִי","לֵוִי","Levi"],
 ["יְהוּדָה","יְהוּדָה","Yehuda"],
 ["זְבוּלֻן","זְבוּלֻן","Zevulun"],
 ["דָן","דָן","Dan"],
 ["מְנַשֶּׁה","מְנַשֶּׁה","Menashe"],
 ["אֶפְרַיִם","אֶפְרַיִם","Efraim"],
 ["בִּנְיָמִין","בִּנְיָמִין","Binyomin"],
 ["יִשָּׂשכָר","יִשָּׂשכָר","Yissochor"],
 ["נַפְתָּלִי","נַפְתָּלִי","Naftali"],
 ["אָשֵׁר","אָשֵׁר","Asher"],
 ["גָּד","גָּד","Gad"],
 ["שָׂרָה","שָׂרָה","Sarah"],
 ["שָׂרַי","שָׂרַי","Sarai"],
 ["רִבְקָה","רִבְקָה","Rivkah"],
 ["רָחֵל","רָחֵל","Rochel"],
 ["לֵאָה","לֵאָה","Leah"],
 ["לָבָן","לָבָן","Lavan"],
 ["קֹרַח","קֹרַח","Korach"],
 ["אֶלְעָזָר","אֶלְעָזָר","Elazar"],
 ["אִיתָמָר","אִיתָמָר","Isamar"],
 ["יְהוֹשֻׁעַ","יְהוֹשֻׁעַ","Yehoshua"],
 ["כָּלֵב","כָּלֵב","Kalev"],
 ["יִשְׁמָעֵאל","יִשְׁמָעֵאל","Yishma'el"],
 ["יִתְרוֹ","יִתְרוֹ","Yisro"],
 ["קְהָת","קְהָת","Kehos"],
 ["גֵּרְשׁוֹן","גֵּרְשׁוֹן","Gershon"],
 ["מְרָרִי","מְרָרִי","Merari"],
 ["נֹחַ","נֹחַ","Noach"],
 ["עוֹג","עוֹג","Og"],
 ["סִיחֹן","סִיחֹן","Sichon"],
 ["חֵת","חֵת","Ches"],
 ["עֶפְרוֹן","עֶפְרוֹן","Efron"],
 ["לוֹט","לוֹט","Lot"],
 ["אֵשֶׁת","די ווייב פון","the wife of"],
 ["יִשְׂרָאֵל","יִשְׂרָאֵל","Yisroel"],
 ["מִצְרַיִם","מִצְרַיִם","Mitzrayim"],
 ["מִצְרָיִם","מִצְרַיִם","Mitzrayim"],
 ["מִצְרָיְמָה","קיין מִצְרַיִם","to Mitzrayim"],
 ["מִצְרִי","אַ מִצְרִי","an Egyptian"],
 ["מִצְרִים","מִצְרִים","Egyptians"],
 ["כְּנָעַן","כְּנַעַן","Cana'an"],
 ["כְּנַעַן","כְּנַעַן","Cana'an"],
 ["כְּנַעֲנִי","כְּנַעֲנִי","Cana'anite"],
 ["מוֹאָב","מוֹאָב","Mo'av"],
 ["מִדְיָן","מִדְיָן","Midyan"],
 ["אֲרָם","אֲרָם","Aram"],
 ["אֱמֹרִי","אֱמֹרִי","Emori"],
 ["יַרְדֵּן","יַרְדֵּן","Yarden"],
 ["בָּשָׁן","בָּשָׁן","Bashan"],
 ["גִּלְעָד","גִּלְעָד","Gilad"],
 ["שֵׂעִיר","שֵׂעִיר","Seir"],
 ["סוּף","סוּף","Suf"],
 ["סְדֹם","סְדֹם","Sedom"],
 ["חֶבְרוֹן","חֶבְרוֹן","Chevron"],
 ["סִינַי","סִינַי","Sinai"],
 ["חֹרֵב","חֹרֵב","Chorev"],
 ["כֹּהֵן","כֹּהֵן","kohen"],
 ["כֹּהֲנִים","כֹּהֲנִים","kohanim"],
 ["לְוִיִּם","לְוִיִּם","Levi'im"],
 ["מוֹעֵד","מוֹעֵד","meeting"],
 ["מִזְבֵּחַ","מִזְבֵּחַ","mizbeach"],
 ["מִזְבַּח","דער מִזְבֵּחַ פון","the mizbeach of"],
 ["מִזְבֵּחָה","אויפן מִזְבֵּחַ","to the mizbeach"],
 ["מִשְׁכָּן","מִשְׁכָּן","mishkan"],
 ["מִשְׁכַּן","דער מִשְׁכָּן פון","the mishkan of"],
 ["אֹהֶל","געצעלט","tent"],
 ["כַּפֹּרֶת","כַּפֹּרֶת","kapores"],
 ["אָרוֹן","אָרוֹן","aron"],
 ["אֲרוֹן","אָרוֹן","aron"],
 ["עֵדֻת","עֵדוּת","testimony"],
 ["עֵדוּת","עֵדוּת","testimony"],
 ["שֻׁלְחָן","טיש","table"],
 ["מְנֹרָה","מְנוֹרָה","menorah"],
 ["קְטֹרֶת","קְטֹרֶת","incense"],
 ["סַמִּים","בשמים","spices"],
 ["עֹלָה","עוֹלָה","burnt offering"],
 ["חַטָּאת","חַטָּאת","sin offering"],
 ["אָשָׁם","אָשָׁם","guilt offering"],
 ["מִנְחָה","מִנְחָה","meal offering"],
 ["תְּנוּפָה","תְּנוּפָה","waving"],
 ["תְּרוּמָה","תְּרוּמָה","gift"],
 ["תְּרוּמַת","די תְּרוּמָה פון","the gift of"],
 ["סֹלֶת","זעמל־מעל","fine flour"],
 ["שֶׁמֶן","אייל","oil"],
 ["מִשְׁחָה","זאַלבונג","anointing"],
 ["שִׁטִּים","שִׁטִּים־האָלץ","acacia wood"],
 ["תְּכֵלֶת","בלוי","blue"],
 ["אַרְגָּמָן","פּורפּל","purple"],
 ["תּוֹלַעַת","רויט","crimson"],
 ["שָׁנִי","רויט","scarlet"],
 ["שֵׁשׁ","לייוונט","linen"],
 ["מָשְׁזָר","געדרייט","twisted"],
 ["עֹרֹת","פעלן","hides"],
 ["עוֹר","הויט","skin"],
 ["קְלָעִים","פאָרהאַנגען","hangings"],
 ["אַדְנֵי","די זוקלען פון","the sockets of"],
 ["אֲדָנִים","זוקלען","sockets"],
 ["וָוֵי","די האָקן פון","the hooks of"],
 ["בַּדִּים","שטאַנגען","poles"],
 ["קָנִים","רערן","branches"],
 ["כֵּלִים","כלים","vessels"],
 ["כְּלֵי","די כלים פון","the vessels of"],
 ["מִקְשָׁה","איין שטיק","one piece"],
 ["כִּכָּר","אַ צענטנער","a talent"],
 ["שֶׁקֶל","שֶׁקֶל","shekel"],
 ["כַּף","לעפל","pan"],
 ["אֶצְבַּע","פינגער","finger"],
 ["בֹּהֶן","גרויסער פינגער","thumb"],
 ["קֶרֶן","האָרן","horn"],
 ["רֵיחַ","ריח","smell"],
 ["צִפּוֹר","פויגל","bird"],
 ["שָׂעִיר","אַ ציגן־באָק","a goat"],
 ["תֵּבָה","תֵּבָה","ark"],
 ["פְּאַת","די זייט פון","the side of"],
 ["קְצֵה","דער עק פון","the end of"],
 ["קוֹמָה","הויך","height"],
 ["אַמּוֹת","אַמות","amos"],
 ["אַמָּה","אַמָּה","amah"],
 ["תּוֹרָה","תּוֹרָה","Torah"],
 ["תּוֹרַת","די תּוֹרָה פון","the Torah of"],
 ["חֻקִּים","חוקים","statutes"],
 ["מִשְׁפָּטִים","משפטים","laws"],
 ["מִצְוֺת","מצוות","mitzvos"],
 ["טָהוֹר","טָהוֹר","pure"],
 ["טָמֵא","טמא","unclean"],
 ["נֶגַע","נֶגַע","affliction"],
 ["מוּם","אַ מום","a blemish"],
 ["צֶדֶק","גערעכט","just"],
 ["אִסָּר","אַ זיך־פאַרבינדן","a vow of abstaining"],
 ["מִדְבָּר","מִדְבָּר","desert"],
 ["נַחַל","טייך","stream"],
 ["יָם","ים","sea"],
 ["בּוֹר","גרוב","pit"],
 ["עֵבֶר","די זייט פון","the far side of"],
 ["גּוֹיִם","פעלקער","nations"],
 ["אַנְשֵׁי","די מענטשן פון","the men of"],
 ["זִקְנֵי","די עלטערע פון","the elders of"],
 ["שָׂרֵי","די האַרן פון","the officers of"],
 ["אָתוֹן","אייזעלין","she-donkey"],
 ["מַלְאַךְ","אַ מלאך","an angel"],
 ["חֲלוֹם","אַ חלום","a dream"],
 ["כְּתֹנֶת","אַ העמד","a tunic"],
 ["שִׁירָה","אַ ליד","a song"],
 ["חֵן","חן","favor"],
 ["אֲדֹנִי","מיין האַר","my master"],
 ["תּוֹלְדֹת","די דורות פון","the generations of"],
 ["פְּקֻדִים","די געציילטע","the counted ones"],
 ["מִסְפָּר","צאָל","number"],
 ["מַעֲשֵׂה","די אַרבעט פון","the work of"],
 ["פֶּטֶר","דער ערשטער","the first to open"],
 ["בַּעַל","דער בעל־הבית פון","the owner of"],
 ["חֹתֵן","שווער","father-in-law"],
 ["אִישָׁהּ","איר מאַן","her husband"],
 ["שְׁנַיִם","צוויי","two"],
 ["שְׁתֵּי","צוויי","two"],
 ["שָׁלֹשׁ","דריי","three"],
 ["שְׁלֹשָׁה","דריי","three"],
 ["שְׁלִישִׁי","דריטער","third"],
 ["אַרְבַּע","פיר","four"],
 ["אַרְבָּעָה","פיר","four"],
 ["חָמֵשׁ","פינף","five"],
 ["חֲמִשָּׁה","פינף","five"],
 ["חֲמֵשׁ","פינף","five"],
 ["שֶׁבַע","זיבן","seven"],
 ["שִׁבְעָה","זיבן","seven"],
 ["עֶשְׂרִים","צוואַנציק","twenty"],
 ["עֶשְׂרֵה","צען","-teen"],
 ["אַרְבָּעִים","פערציק","forty"],
 ["שִׁבְעִים","זיבעציק","seventy"],
 ["חֵצִי","אַ האַלב","a half"],
 ["פְּעָמִים","מאָל","times"],
 ["רִאשׁוֹן","ערשטער","first"],
 ["אֵין","עס איז נישטאָ","there is not"],
 ["אֵינֶנּוּ","ער איז נישטאָ","he is not here"],
 ["יֵשׁ","עס איז דאָ","there is"],
 ["אַף","אויך","also"],
 ["פֶּן","טאָמער","lest"],
 ["הִוא","זי","she"],
 ["הֵנָּה","אַהער","here"],
 ["אֵצֶל","ביי","beside"],
 ["מוּל","אַנטקעגן","opposite"],
 ["קֵדְמָה","מזרח־צו","eastward"],
 ["מַעְלָה","אַרויף","upward"],
 ["שְׁאֹלָה","אין קבר אַריין","to the grave"],
 ["אֲחֵרִים","אַנדערע","other"],
 ["קָדֹשׁ","הייליק","holy"],
 ["שָׂבָע","זעט","plenty"]
];
const CHFIX_RAW=[
 ["כֵּלָיו","זיינע כלים","its vessels"],
 ["בַּדָּיו","זיינע שטאַנגען","its poles"],
 ["נְדָרֶיהָ","אירע נדרים","her vows"],
 ["קַרְנֹתָיו","זיינע הערנער","its horns"],
 ["נֵרֹתֶיהָ","אירע ליכט","its lamps"],
 ["עֲבֹדָתָם","זייער אַרבעט","their work"],
 ["קֹמָתוֹ","זיין הויך","its height"],
 ["פְּקֻדֵיהֶם","זייערע געציילטע","their counted ones"],
 ["וְאַדְנֵיהֶם","און זייערע זוקלען","and their sockets"],
 ["וַחֲשֻׁקֵיהֶם","און זייערע רייפן","and their bands"],
 ["אָמַר","ער האָט געזאָגט","he said"],
 ["וְאָמַרְתָּ","און דו זאָלסט זאָגן","and you shall say"],
 ["וְאָמְרוּ","און זיי זאָלן זאָגן","and they shall say"],
 ["וָאֹמַר","און איך האָב געזאָגט","and I said"],
 ["וַתֹּאמֶר","און זי האָט געזאָגט","and she said"],
 ["דִּבֶּר","ער האָט גערעדט","he spoke"],
 ["לְדַבֵּר","צו רעדן","to speak"],
 ["נָתַן","ער האָט געגעבן","he gave"],
 ["וְנָתַן","און ער זאָל געבן","and he shall give"],
 ["וְנָתְנוּ","און זיי זאָלן געבן","and they shall give"],
 ["וְנָתַתָּ","און דו זאָלסט געבן","and you shall give"],
 ["וְנָתַתָּה","און דו זאָלסט געבן","and you shall give"],
 ["נֹתֵן","ער גיט","he gives"],
 ["יִתֵּן","ער זאָל געבן","he shall give"],
 ["תִתֵּן","דו זאָלסט געבן","you shall give"],
 ["עָשׂוּ","זיי האָבן געמאַכט","they made"],
 ["וְעָשִׂיתָ","און דו זאָלסט מאַכן","and you shall make"],
 ["וַעֲשִׂיתֶם","און איר זאָלט מאַכן","and you shall make"],
 ["וַעֲשֵׂה","און מאַך","and make"],
 ["תַּעֲשֶׂה","דו זאָלסט מאַכן","you shall make"],
 ["תַעֲשׂוּ","איר זאָלט מאַכן","you shall make"],
 ["יַעֲשֶׂה","ער זאָל מאַכן","he shall do"],
 ["אֶעֱשֶׂה","איך וועל מאַכן","I shall do"],
 ["יָבֹא","ער זאָל קומען","he shall come"],
 ["יָבוֹא","ער זאָל קומען","he shall come"],
 ["יָבֹאוּ","זיי זאָלן קומען","they shall come"],
 ["בָּאוּ","זיי זיינען געקומען","they came"],
 ["בָא","ער איז געקומען","he came"],
 ["וּבָא","און ער זאָל קומען","and he shall come"],
 ["הֵבִיאוּ","זיי האָבן געבראַכט","they brought"],
 ["יָצָא","ער איז אַרויסגעגאַנגען","he went out"],
 ["וְיָצָא","און ער זאָל אַרויסגיין","and he shall go out"],
 ["יֹצֵא","ער גייט אַרויס","he goes out"],
 ["יֵצֵא","ער זאָל אַרויסגיין","he shall go out"],
 ["הוֹצֵאתִי","איך האָב אַרויסגענומען","I brought out"],
 ["יֵשֵׁב","ער זאָל זיצן","he shall sit"],
 ["יֹשֵׁב","ער זיצט","he sits"],
 ["לָלֶכֶת","צו גיין","to go"],
 ["וְכִפֶּר","און ער זאָל מכפּר זיין","and he shall atone"],
 ["לְכַפֵּר","צו זיין מכפּר","to atone"],
 ["נִשְׁבַּע","ער האָט געשוואוירן","he swore"],
 ["וְשָׁחַט","און ער זאָל שעכטן","and he shall slaughter"],
 ["וְרָחַץ","און ער זאָל וואַשן","and he shall wash"],
 ["וְהִזָּה","און ער זאָל שפּריצן","and he shall sprinkle"],
 ["וְהִקְרִיב","און ער זאָל דערנענטערן","and he shall bring near"],
 ["וְהִקְטִיר","און ער זאָל רייכערן","and he shall burn"],
 ["וְכִבֶּס","און ער זאָל וואַשן","and he shall launder"],
 ["יְכַבֵּס","ער זאָל וואַשן","he shall launder"],
 ["וְטָהֵר","און ער ווערט ריין","and he becomes clean"],
 ["יִטְמָא","ער ווערט טמא","he becomes unclean"],
 ["יֵאָכֵל","עס זאָל געגעסן ווערן","it shall be eaten"],
 ["וַאֲכַלְתֶּם","און איר זאָלט עסן","and you shall eat"],
 ["וְרָאָה","און ער זאָל זען","and he shall see"],
 ["רָאוּ","זיי האָבן געזען","they saw"],
 ["וַיִּרְאוּ","און זיי האָבן געזען","and they saw"],
 ["וַיֵּרָא","און ער האָט זיך באַוויזן","and he appeared"],
 ["יֵרָאֶה","ער זאָל זיך באַווייזן","he shall appear"],
 ["רְאֵה","זע","see"],
 ["וַיַּעַן","און ער האָט געענטפערט","and he answered"],
 ["וַיִּשְׁתַּחוּ","און ער האָט זיך געבוקט","and he bowed"],
 ["וַיַּקְרֵב","און ער האָט דערנענטערט","and he brought near"],
 ["וְשִׁלַּח","און ער זאָל אַוועקשיקן","and he shall send away"],
 ["פָּקַד","ער האָט געדענקט","he remembered"],
 ["יִבְחַר","ער וועט אויסקלייבן","he will choose"],
 ["אוּכַל","איך קען","I am able"],
 ["יַעֲבֹד","ער זאָל דינען","he shall serve"],
 ["נִצָּב","ער שטייט","he is standing"],
 ["וְיָרֵאתָ","און דו זאָלסט מורא האָבן","and you shall fear"],
 ["וּשְׁמַרְתֶּם","און איר זאָלט היטן","and you shall keep"],
 ["אָסְרָה","זי האָט אָנגעזאָגט אויף זיך","she bound herself"],
 ["עֹבְרִים","זיי גייען אַריבער","they are crossing"],
 ["לְרִשְׁתָּהּ","צו איר ירש'נען","to inherit it"],
 ["אֶתְכֶם","אייך","you"],
 ["אֹתָם","זיי","them"],
 ["אוֹתָם","זיי","them"],
 ["אֹתָנוּ","אונז","us"],
 ["אֹתִי","מיר","me"],
 ["אֹתְךָ","דיר","you"],
 ["אֹתוֹ","אים","him"],
 ["אֹתָהּ","איר","her"],
 ["לָךְ","צו דיר","to you"],
 ["לָכֶם","צו אייך","to you"],
 ["לָהֶם","צו זיי","to them"],
 ["לָנוּ","צו אונז","to us"],
 ["לוֹ","צו אים","to him"],
 ["לִי","צו מיר","to me"],
 ["בָּכֶם","אין אייך","among you"],
 ["בָּהֶם","אין זיי","in them"],
 ["בָּם","אין זיי","in them"],
 ["בִּי","אין מיר","in me"],
 ["מֵהֶם","פון זיי","from them"],
 ["מִכֶּם","פון אייך","from you"],
 ["אִתְּכֶם","מיט אייך","with you"],
 ["אִתָּךְ","מיט דיר","with you"],
 ["אִתָּם","מיט זיי","with them"],
 ["אִתּוֹ","מיט אים","with him"],
 ["עִמָּם","מיט זיי","with them"],
 ["לִפְנֵיכֶם","פאַר אייך","before you"],
 ["מִלִּפְנֵי","פון פאַר","from before"],
 ["בְּתוֹכְכֶם","צווישן אייך","among you"],
 ["לַאדֹנִי","צו מיין האַר","to my master"],
 ["הַהִוא","יענע","that"],
 ["הַהוּא","יענער","that"],
 ["וָמַעְלָה","און העכער","and upward"],
 ["בְּעֵבֶר","אויף יענער זייט","across"],
 ["וּבְעַד","און פאַר","and for"],
 ["פִּי","דער מויל פון","the mouth of"],
 ["פִּיו","זיין מויל","his mouth"]
];
const CHFLEX={},CHFIX={},CHFLEXN={},CHFIXN={},CHFLEXS={};
/* A ה or a ב in front puts a dagesh in the next letter and moves its vowel:
   הַמִּזְבֵּחַ is מִזְבֵּחַ with a dot. Comparing the raw text missed every one
   of them, so the bank is indexed the way the word list already is - exact,
   then with the marks that shift blurred, then letter by letter. */
function bankAdd(raw,exact,norm){
  raw.forEach(r=>{
    const v=[r[1],r[2]];
    const c=canonHe(r[0]);
    if(!exact[c])exact[c]=v;
    const n=vnorm(r[0]);
    if(!norm[n])norm[n]=v;
  });
}
bankAdd(CHFLEX_RAW,CHFLEX,CHFLEXN);
bankAdd(CHFIX_RAW,CHFIX,CHFIXN);
/* the skeleton index waits: baseLetter is not ready this early in the file */
function bankSkel(){
  if(CHFLEXS.__b)return CHFLEXS;
  CHFLEX_RAW.forEach(r=>{
    const k=skelOf(canonHe(r[0]));
    (CHFLEXS[k]=CHFLEXS[k]||[]).push({t:r[0],v:[r[1],r[2]]});});
  CHFLEXS.__b=1;return CHFLEXS;
}
function bankSay(e){return e?(lang==="yi"?e[0]:e[1]):"";}
function bankLook(t){
  const c=canonHe(t);
  if(CHFLEX[c])return CHFLEX[c];
  const n=vnorm(t);
  if(CHFLEXN[n])return CHFLEXN[n];
  const c2=bankSkel()[skelOf(c)];
  if(c2)for(const x of c2){if(sameWord(x.t,t))return x.v;}
  return null;
}
/* the ending on the back, said the way a teitch says it: in front of the word */
const SUFWORD={sy_vav:["זיין","his"],sy_hu:["זיין","his"],sy_kaf:["דיין","your"],
  sy_tav:["דיין","your"],sy_yud:["מיין","my"],sy_hey:["איר","her"],
  sr_mem:["זייער","their"],sr_hey:["זייער","their"],sr_nun:["אונזער","our"],
  sr_kaf:["אייער","your"]};
function sufWord(tk){
  const w=tk&&tk.w, roles=w&&w.r?w.r.split(""):null;
  if(!roles)return "";
  const L=splitLetters(w.t);
  if(L.length!==roles.length||roles[roles.length-1]!=="k")return "";
  /* ־ֵיהֶם is three letters, ־ָיו is two: the last one names the owner */
  const a=affixByLetter(L[L.length-1],"suf");
  if(!a||!SUFWORD[a.k])return "";
  return lang==="yi"?SUFWORD[a.k][0]:SUFWORD[a.k][1];
}
/* exact first, then the word with its שימוש letters and its ending taken off */
/* the שם הוי׳ is written with and without its sheva, and a letter in front
   takes the sheva away. The four bare letters settle it. */
const SHEM=/^\u05D9\u05D4\u05D5\u05D4$/;
function chBank(tk){
  const w=tk&&tk.w;if(!w)return null;
  const c=canonHe(w.t);
  if(SHEM.test(bareLetters(w.t)))return {t:(lang==="yi"?"ג-ט":"Hashem"),pre:false};
  if(CHFIX[c])return {t:bankSay(CHFIX[c]),pre:false};
  const n=vnorm(w.t);
  if(CHFIXN[n])return {t:bankSay(CHFIXN[n]),pre:false};
  const hit=bankLook(w.t);
  if(hit)return {t:bankSay(hit),pre:false};
  const roles=w.r?w.r.split(""):null;
  if(!roles)return null;
  const L=splitLetters(w.t);
  if(L.length!==roles.length)return null;
  if(roles.indexOf("s")<0&&roles[roles.length-1]!=="k")return null;
  /* every ending letter comes off, not only the last one */
  let end=roles.length;
  while(end>0&&roles[end-1]==="k")end--;
  const core=L.filter((x,i)=>roles[i]!=="s"&&i<end).join("");
  /* לַיהוָה and וַיהוָה are the Name with a letter in front */
  if(SHEM.test(bareLetters(core)))return {t:(lang==="yi"?"ג-ט":"Hashem"),pre:true};
  /* what is left once the ending comes off still carries the letter that
     joined them: קַרְנֹתָיו leaves קַרְנֹתָי, and עֲבֹדָתָם leaves עֲבֹדָת,
     where the ה of the word turned into a ת. Both are tried. */
  let h2=bankLook(core);
  if(!h2){
    const Lc=splitLetters(core);
    if(Lc.length>1&&baseLetter(Lc[Lc.length-1][0])==="י")
      h2=bankLook(Lc.slice(0,-1).join(""));
    if(!h2&&Lc.length>1&&baseLetter(Lc[Lc.length-1][0])==="ת")
      h2=bankLook(Lc.slice(0,-1).join("")+"ה");
  }
  if(!h2)return null;
  const sw=sufWord(tk), body=bankSay(h2);
  return {t:sw?(sw+" "+body):body,pre:true};
}
/* read whole, never as a letter plus a word */
/* only these three swallow the ה; a ו, a ה or a מ never does */
const SWALLOW=/[\u05B7\u05B8]/;
const SWALLOWS={pre_bet:1,pre_lamed:1,pre_kaf:1};
const PREWHOLE=(function(){const o={};
  ["כַּאֲשֶׁר","בַּאֲשֶׁר","כְּמוֹ","לָכֵן","לָמָּה","לְמַעַן","בַּעֲבוּר","לִפְנֵי","הַיּוֹם","כָּכָה","לָכֶם","לָהֶם","לָנוּ"]
   .forEach(t=>o[canonHe(t)]=1);return o;})();
function preWords(tk){
  if(PREWHOLE[canonHe(tk&&tk.w?tk.w.t:"")])return [];
  const w=tk&&tk.w, roles=w&&w.r?w.r.split(""):null;
  if(!roles)return [];
  const L=splitLetters(w.t);
  if(L.length!==roles.length)return [];
  const out=[];
  for(let i=0;i<roles.length&&roles[i]==="s"&&i<2;i++){
    const a=affixByLetter(L[i],"pre");
    if(!a)break;
    const g=(lang==="yi"?a.yi:a.en).split(" / ")[0].trim();
    if(!g)break;
    out.push({g:g,k:a.k});
  }
  return out;
}
/* English will not read "in land". After in / to / like / from the article is
   put back, unless the teitch already carries one, names itself a person or a
   place, or is a piece of a sentence rather than a thing. The Yiddish teitch
   in cheder says "אין לאַנד" and is left alone. */
const PREP_EN={pre_bet:1,pre_lamed:1,pre_kaf:1,pre_mem:1};
const NO_ART=/^(the|a|an|his|her|its|their|my|your|our|all|one|two|three|four|five|six|seven|ten|and|to|in|of|he|she|they|you|i|we|it|there|this|that|these|those|let|do|not|saying|before|after|between|across)\b/i;
function needsArt(body){
  if(!body)return false;
  if(/^[A-Z]/.test(body))return false;     /* a name */
  if(NO_ART.test(body))return false;
  return true;
}
function withPre(tk,t,fromBase){
  if(!fromBase)return t;
  const pre=preWords(tk);
  if(!pre.length||!t)return t;
  /* a word whose own teitch already says it - וַיָּשֶׂם "און ער האָט
     געלייגט" - is left exactly as it is */
  const first=pre[0].g;
  if(t===first||t.indexOf(first+" ")===0)return t;
  const words=pre.map(x=>x.g);
  /* הַכְּתֹנֶת came out "די אַ העמד": the ה adds "די" and the word's own teitch
     already opened with "אַ". One article to a word. */
  const DEF=/^(די|דער|דעם|דאָס)$/;
  if(DEF.test(words[words.length-1]))t=t.replace(/^(אַן|אַ)\s+/,"");
  if(lang!=="yi"&&PREP_EN[pre[pre.length-1].k]&&needsArt(t)&&!PREWHOLE[canonHe(tk.w.t)])
    words.push("the");
  return words.join(" ")+" "+t;
}
/* The program knows more words than the fifty levels carry - שִׂים sits in the
   word bank but in no level - so a stem that is not "on the list" can still
   hand the boy a teitch. It gives a teitch and nothing else: no underline, no
   skill, no place in the count. */
function chExtra(tk){
  wbText();
  const look=t=>{const k=WBYTEXT[canonHe(t)];return k?W[k]:null;};
  const w=tk.w, roles=w.r?w.r.split(""):null;
  if(!roles)return null;
  const L=splitLetters(w.t);
  if(L.length!==roles.length||roles.indexOf("s")<0)return null;
  const stem=L.filter((c,i)=>roles[i]!=="s").join("");
  return look(stem);
}
function chGloss(w2){return w2?((lang==="yi"?(w2.tt||w2.yi):(w2.te||w2.en))||""):"";}
let teitchMode="on", shown={};
/* A boy in kitah alef who cannot read a word has nobody to ask at eleven at
   night. The device reads it to him - his own browser's Hebrew voice, no
   account and no microphone. Where there is no Hebrew voice we say so rather
   than reading Hebrew letters with an English mouth. */
/* Read-aloud was taken out. Every Hebrew voice a browser has is Modern
   Israeli: it says בְּרֵאשִׁית with a tav, בָּרָא with two patachs and שָׁלוֹם
   with a cholam, and it puts the stress milra. In a cheder that is not a
   help with a hard word, it is a machine teaching the wrong havara with
   authority. The version worth having is the rebbi's own voice recorded,
   which is a recording job, not a code one. */
/* the marks a letter carries, so a pasuk can be shown bare */
const NIKUD=/[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g;
function bareHe(t){return String(t).replace(NIKUD,"");}
let nikOn=lsGet("nik")!==false;
/* MyRabbi has a ready-made test for each of the 54 parshiyos. Ours is built
   out of the parsha itself - its own words, its own shoroshim, its own
   teitchen - so it tests what the class actually learned this week, and every
   answer says which pasuk it came from. It is a test, so it does not move
   mastery; it says where he is holding. */
let chMode="read", tLvl=lsGet("tlvl")||"easy";
let tq=null,tIdx=0,tSel=null,tTap=[],tShown=false,tRight=0,tTotal=0,tFor="";
const TGOAL=10;
/* A teitch belongs to a place, not to a word: שֵׁשׁ is זעקס where they are
   counting and לייוונט in the משכן, and nothing in the letters says which.
   So the test asks the way the booklet teaches - by the GROUP he grouped,
   with every word of it on the screen - and the dictionary stands in only
   where the booklet does not reach that parsha at all. */
function tPhraseTold(words,y){
  const t=canonHe(String(y||""));
  if(!t)return false;
  return words.every(w2=>{
    const b=canonHe(w2).replace(/[\u05BE\s]/g,"");
    return b.length>=2&&t.indexOf(b)>=0;
  });
}
function tqItems(){
  const PK=CH[chIdx],seen={},seenPh={},out=[];
  PK.v.forEach(v=>{
    const gs=tgOf(PK,v);
    v[1].forEach((arr,i)=>{
      const tk=chTok(arr);
      const id=canonHe(tk.w.t);
      const w=tk.key?W[tk.key]:null;
      const hit=chFind(tk);
      const base=(hit&&!hit.base)?hit.w:null;
      const g=gs?tgAt(gs,i):null;
      /* the phrase this word is teitched inside, and that phrase's teitch */
      let ph=tk.w.t, y="";
      if(g&&g.y){
        if(!g.first){ /* only the word that opens a group carries the question */
          if(!seen[id]){seen[id]=1;
            out.push({tk:tk,ref:vCh(PK,v)+":"+v[0],w:w||base,t:"",ph:tk.w.t,
              sh:(w&&w.sh)||(base&&base.sh)||null,
              bn:(w&&w.b)||(base&&base.b)||null});}
          return;
        }
        const ws=[];
        for(let k=g.i;k<g.i+g.n&&k<v[1].length;k++)ws.push(String(v[1][k][0]));
        ph=ws.join(" ");
        y=pasukClean(g.y);
        if(tPhraseTold(ws,y))y="";
      }else{
        y=tokTeitch(PK,tk,hit);
        if(y&&pTold(tk,y))y="";
      }
      const pid=canonHe(ph);
      if(y&&seenPh[pid])y="";          /* one question per phrase in a test */
      if(y)seenPh[pid]=1;
      if(seen[id]&&!y)return;
      seen[id]=1;
      out.push({tk:tk,ref:vCh(PK,v)+":"+v[0],w:w||base,t:y,ph:ph,
        sh:(w&&w.sh)||(base&&base.sh)||null,
        bn:(w&&w.b)||(base&&base.b)||null});
    });
  });
  return out;
}
function buildTq(){
  const PK=CH[chIdx];tFor=PK.p;
  const items=tqItems();
  const kinds=[];
  const add=(k,f)=>items.forEach(x=>{if(f(x))kinds.push({k:k,x:x});});
  add("teitch",x=>!!x.t&&x.t.length<40);
  if(tLvl!=="hard")add("word",x=>!!x.t&&x.t.length<40);
  if(tLvl!=="easy"){
    add("shoresh",x=>!!x.sh);
    add("rmean",x=>!!x.sh&&!!ROOTMEAN[x.sh]);
  }
  if(tLvl==="hard"){
    add("binyan",x=>!!x.bn);
    add("added",x=>!!(x.tk.key&&x.sh&&/r/.test(x.tk.w.r||"")&&/[^r]/.test(x.tk.w.r||"")));
  }
  /* one question per word, and spread over the kinds rather than ten of one */
  const byKind={};kinds.forEach(q=>{(byKind[q.k]=byKind[q.k]||[]).push(q);});
  Object.keys(byKind).forEach(k=>shuffle(byKind[k]));
  const ks=shuffle(Object.keys(byKind));
  const used={},out=[];
  let n=0;
  while(out.length<TGOAL&&n<400){
    const k=ks[n%ks.length];n++;
    const list=byKind[k];if(!list||!list.length)continue;
    const q=list.shift();
    const id=canonHe(q.x.tk.w.t);
    if(used[id])continue;used[id]=1;
    out.push(q);
  }
  tq=qFit(shuffle(out));
  tIdx=0;tSel=null;tTap=[];tShown=false;tRight=0;tTotal=0;
}
function tOpts(q,items){
  /* four answers, the wrong ones taken from this parsha so they are not a
     giveaway by being the only strange word on the screen */
  if(q.opts)return q.opts;
  const x=q.x;
  if(q.k==="teitch"){
    /* and never another teitch of these same words: the same word carries two
       meanings in one parsha often enough that the "wrong" one could be right */
    const mine=x.t,me=canonHe(x.ph||x.tk.w.t),seen={};seen[mine]=1;const o=[mine];
    shuffle(items.filter(y=>y.t&&y.t!==mine&&canonHe(y.ph||y.tk.w.t)!==me)).forEach(y=>{
      if(o.length>=4||seen[y.t])return;seen[y.t]=1;o.push(y.t);});
    q.opts=shuffle(o);
  }else if(q.k==="word"){
    const mine=x.ph||x.tk.w.t,seen={};seen[canonHe(mine)]=1;const o=[mine];
    shuffle(items.filter(y=>y.t&&canonHe(y.ph||y.tk.w.t)!==canonHe(mine))).forEach(y=>{
      const t2=y.ph||y.tk.w.t,c=canonHe(t2);
      if(o.length>=4||seen[c])return;seen[c]=1;o.push(t2);});
    q.opts=shuffle(o);
  }else if(q.k==="shoresh"){
    q.opts=optionsFor(x.sh);
  }else if(q.k==="rmean"){
    const mine=rootMean(x.sh),o=[x.sh];
    shuffle(Object.keys(ROOTMEAN).filter(r=>r!==x.sh&&rootMean(r)!==mine))
      .forEach(r=>{if(o.length<4)o.push(r);});
    q.opts=shuffle(o);
  }else if(q.k==="binyan"){
    q.opts=["קל","נפעל","פיעל","פועל","הפעיל","הופעל","התפעל"];
  }
  return q.opts;
}
function tRight2(q){
  const x=q.x;
  return q.k==="teitch"?x.t:q.k==="word"?(x.ph||x.tk.w.t)
    :q.k==="shoresh"?x.sh:q.k==="rmean"?x.sh:q.k==="binyan"?x.bn:null;
}
function chumashTestView(){
  loadChumash();
  if(CHfail){failNote(host);return;}
  if(!CH){host.appendChild(el("div","note",lang==="yi"?"לאָדט…":"Loading…"));return;}
  const pWk=parshaOfWeek();
  if(!chPicked&&pWk>=0&&pWk<CH.length&&chIdx!==pWk){
    chIdx=pWk;chBook=Math.max(0,CHBOOKS.indexOf(CH[pWk].b));tq=null;}
  const bb=el("div","scopebar");bb.style.marginTop="12px";
  CHBOOKS.forEach((bn,i)=>{const b=el("button","pbtn",bn);b.type="button";
    b.setAttribute("aria-pressed",chBook===i?"true":"false");
    b.onclick=()=>{chBook=i;const f=CH.findIndex(x=>x.b===CHBOOKS[i]);
      if(f>=0){chPicked=true;chIdx=f;tq=null;}render();};bb.appendChild(b);});
  host.appendChild(bb);
  const pr2=el("div","lvlmap scrollrow");
  CH.forEach((pk,i)=>{ if(pk.b!==CHBOOKS[chBook])return;
    const b=el("button","lvl",pk.p);b.type="button";
    b.style.cssText="width:auto;min-width:34px;padding:0 9px;font-family:var(--f-heb)";
    if(i===chIdx)b.classList.add("on");
    if(i===pWk){b.classList.add("wk");b.title=tr().thisWeek;}
    b.onclick=()=>{chPicked=true;chIdx=i;tq=null;render();};pr2.appendChild(b);});
  host.appendChild(pr2);
  const lr=el("div","chiprow");
  lr.appendChild(el("span","chiplab",tr().diff));
  [["easy",tr().tEasy],["mid",tr().tMid],["hard",tr().tHard]].forEach(o=>{
    const b=el("button","pbtn",o[1]);b.type="button";
    b.setAttribute("aria-pressed",tLvl===o[0]?"true":"false");
    b.onclick=()=>{tLvl=o[0];lsSet("tlvl",tLvl);tq=null;render();};lr.appendChild(b);});
  host.appendChild(lr);
  const h=el("h2","sec",tr().tOn+" "+CH[chIdx].p);host.appendChild(h);
  host.appendChild(whyNote("ptest",tr().tNote));
  chumashTest();
}
function chumashTest(){
  if(!tq||tFor!==CH[chIdx].p)buildTq();
  if(!tq.length){host.appendChild(el("div","note",tr().tFew));return;}
  const items=tqItems();
  const pr=el("div","prog");const b2=el("i");
  b2.style.width=(100*tIdx/tq.length)+"%";pr.appendChild(b2);host.appendChild(pr);
  const meta=el("div","pmeta");
  meta.appendChild(el("span",null,Math.min(tIdx+1,tq.length)+" "+tr().of+" "+tq.length));
  meta.appendChild(el("span",null,tRight+"/"+tTotal+" "+tr().right));
  host.appendChild(meta);
  if(tIdx>=tq.length){
    host.appendChild(finishCard("tq",tRight,tTotal,()=>{buildTq();render();}));return;}
  const q=tq[tIdx],x=q.x,c=el("div","card");
  c.appendChild(el("div","q",
    q.k==="teitch"?tr().qTeitch:q.k==="word"?tr().qMeanF:q.k==="shoresh"?tr().qShoresh
    :q.k==="rmean"?tr().qRmean:q.k==="binyan"?tr().qBinyan:tr().qRoot));
  const heb=(t2)=>{const d=el("div","bigword");d.appendChild(wordSpans({t:t2},null));return d;};
  if(q.k==="added"){
    const L=splitLetters(x.tk.w.t),roles=(x.tk.w.r||"").split("");
    const correct=[];roles.forEach((r,i)=>{if(r!=="r")correct.push(i);});
    const row=el("div","tapword");
    L.forEach((ch,i)=>{
      const b=el("button","lt",ch);b.type="button";
      if(tShown){b.disabled=true;
        if(correct.indexOf(i)>=0)b.classList.add(tTap.indexOf(i)>=0?"ok":"miss");
        else if(tTap.indexOf(i)>=0)b.classList.add("bad2");}
      else{if(tTap.indexOf(i)>=0)b.classList.add("on");
        b.onclick=()=>{const p2=tTap.indexOf(i);if(p2>=0)tTap.splice(p2,1);else tTap.push(i);render();};}
      row.appendChild(b);});
    c.appendChild(row);
    if(!tShown){
      const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=!tTap.length;
      ck.onclick=()=>{const a=tTap.slice().sort((m,n2)=>m-n2),bq=correct.slice().sort((m,n2)=>m-n2);
        const ok=a.length===bq.length&&a.every((v,i)=>v===bq[i]);
        tShown=true;tTotal++;if(ok)tRight++;render();};
      c.appendChild(ck);}
  }else{
    if(q.k==="word")c.appendChild(el("div","bigword",x.t));
    else if(q.k==="rmean"){const d=heb(shTxt(x.sh));d.style.color="var(--root)";c.appendChild(d);}
    else c.appendChild(heb(q.k==="teitch"?(x.ph||x.tk.w.t):x.tk.w.t));
    /* where it stands, because the teitch belongs to the place */
    if(q.k==="teitch"||q.k==="word"){
      const r2=el("div","note");r2.style.cssText="text-align:center;margin:-4px 0 8px";
      r2.textContent=CH[chIdx].b+" "+x.ref;
      c.appendChild(r2);
    }
    const want=tRight2(q);
    const box=el("div","opts"+((q.k==="binyan")?"":" col"));
    tOpts(q,items).forEach(o=>{
      const lab=(q.k==="rmean")?rootMeanQ(o):(q.k==="shoresh"?shTxt(o):o);
      const btn=el("button","optbtn",lab);btn.type="button";
      const he=(q.k==="word"||q.k==="shoresh"||q.k==="binyan"||(q.k==="teitch"&&lang==="yi")||(q.k==="rmean"&&lang==="yi"));
      btn.style.cssText+=";width:100%;font-family:"+(he?"var(--f-heb)":"var(--f-en)")+
        ";direction:"+(he?"rtl":"ltr")+";font-size:"+((q.k==="word"||q.k==="shoresh")?"1.4rem":"1.05rem");
      if(tShown){btn.disabled=true;
        if(o===want)btn.classList.add("ok");else if(tSel===o)btn.classList.add("bad");}
      else{if(tSel===o)btn.classList.add("on");btn.onclick=()=>{tSel=o;render();};}
      box.appendChild(btn);});
    c.appendChild(box);
    if(!tShown){
      const ck=el("button","btn",tr().check);ck.type="button";ck.disabled=tSel==null;
      ck.onclick=()=>{const ok=tSel===want;tShown=true;tTotal++;if(ok)tRight++;render();};
      c.appendChild(ck);}
  }
  if(tShown){
    /* a reason after every answer, and the pasuk it came from */
    const why=[];
    if(x.sh)why.push("שורש "+shTxt(x.sh)+(ROOTMEAN[x.sh]?" — "+rootMean(x.sh):""));
    if(x.bn)why.push("בנין "+x.bn);
    if(x.t&&q.k!=="teitch")why.push(x.tk.w.t+" — "+x.t);
    /* the red .answ line means "you got it wrong" everywhere else in the app,
       so the reason after a right answer is drawn plain */
    if(why.length)c.appendChild(el("div","help "+lang,why.join("  ·  ")));
    const wh=el("div","note");wh.style.marginTop="6px";
    wh.textContent=tr().tWhere+": "+CH[chIdx].b+" "+q.x.ref;
    c.appendChild(wh);
    const nx=el("button","btn",tr().next);nx.type="button";nx.style.marginTop="12px";
    nx.onclick=()=>{tIdx++;tSel=null;tTap=[];tShown=false;render();};
    c.appendChild(nx);
  }
  host.appendChild(c);
}
