"use strict";
/* ---------- VIEW 0: figure out the posuk ----------
   A supply of unseen pesukim, not a chumash to browse. The posuk opens in
   plain grey; the boy earns the colour code letter by letter, word by word.

   The floor is the שימוש letters, because that is what the data actually
   knows for every word: chumash.json marks "s" for a שימוש letter in front
   and "k" for a כנוי on the end, and leaves the word itself unmarked. The
   שורש is known only where the word matches the program's own bank - about
   one word in a posuk - so finding it is the deeper step, worth more, and
   it is the only thing that turns letters green.

   Nothing takes a colour before he has answered for it. If the whole word
   lit up the moment he broke it, the orange would be sitting there giving
   away the next question. */
const FP_BOOKS=["ויקרא","במדבר"];
let fpPool=null, fpAt=0, fpOpen=-1, fpSkipped={};
/* which language the pool was built for. The pool is shaped by the Yiddish
   booklet, and the English key TGEN is keyed off the Yiddish LINE, so a posuk
   the Yiddish booklet answers completely can still have English holes in it.
   It therefore has to be filtered per language and rebuilt when he switches. */
let fpPoolL=null;
let fpSel={}, fpMode="teitch", fpTyped="", fpResult=null;

/* --- the matcher: award only, never punish ---
   He will type געשיקט where the booklet says "און פרעה האט געשיקט", and he
   will spell it by ear. So: strip the helper words, compare what is left on
   a skeleton that survives ear-spelling, and award on any hit. A miss shows
   his line beside the booklet's and costs him nothing - there is exactly one
   place below that scores the meaning, and it sits inside "if he had it". */
const FP_HELP_EN=("the a an and or of to in on at for with from by as is are was were be been "
+"am do does did will would should could may might have has had not no he she it they we i you "
+"his her its their our your my this that these those there here one into out up down over "
+"who what which when where why how all any some so then than").split(/\s+/);
const FP_HELP=("און דער די דעם דאָס אַ אַן צו פון אין מיט אויף פאַר פאַרן ביי בײַ ער זי זיי עס מען "
+"האָט האָבן האָב האָסט איז זיינען זענען בין ביסט וועט וועל וועלן וועסט זאָל זאָלן געווען "
+"נישט ניט אַז ווי אַזוי זיך קיין נאָך שוין אויך דאָרט דאָ אַלע אַלץ נאָר אָבער ווען וואָס "
+"ווער וועלכער וועלכע איך דו מיר דיר אים איר אונדז אונז זייער מיין דיין זיין "
+"אַרויס אַריין אַראָפּ אַרויף ווייטער אויס אָן אָפּ איבער ביז").split(/\s+/).filter(Boolean);
const FP_FIN={"ך":"כ","ם":"מ","ן":"נ","ף":"פ","ץ":"צ"};
function fpBare(s){
  return String(s||"").replace(/[֑-ׇ]/g,"")
    .replace(/װ/g,"וו").replace(/ױ/g,"וי").replace(/ײ/g,"יי")
    .replace(/[^א-תA-Za-z\s]/g," ").replace(/\s+/g," ").trim().toLowerCase();
}
function fpSkel(w){
  let s=fpBare(w).replace(/[ךםןףץ]/g,c=>FP_FIN[c]);
  /* A doubled letter is collapsed so a stutter does not count - but וו and
     יי are not stutters, they are how Yiddish writes two of its sounds.
     Collapsing them made זיי the same as זי, and "zey" was being settled as
     right for "zi". */
  s=s.replace(/([^וי])\1+/g,"$1");
  /* The silent daytshmerish hei (זעהן/זען, יאהר/יאר) and the aleph of the
     three-vov spelling (געוואוסט) are never the FIRST letter of a word, so
     only a later one is dropped. Dropping every one of them made יאר and
     איר the same skeleton, and אדער the same as דער - "oder" was being
     settled as right for "der". */
  const t=s.charAt(0)+s.slice(1).replace(/[אה]/g,"");
  return t.length>=2?t:s;
}
let FP_HELPSET=null;
function fpContent(s){
  if(!FP_HELPSET){FP_HELPSET={};
    FP_HELP.concat(FP_HELP_EN).forEach(h=>FP_HELPSET[fpSkel(h)]=1);}
  return fpBare(s).split(" ").filter(Boolean)
    .filter(w=>{const k=fpSkel(w);return k.length>=2&&!FP_HELPSET[k];});
}
function fpLev(a,b){
  if(a===b)return 0;
  const m=a.length,n=b.length;
  if(Math.abs(m-n)>2)return 9;
  let prev=[],cur=[];
  for(let j=0;j<=n;j++)prev[j]=j;
  for(let i=1;i<=m;i++){cur[0]=i;
    for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));
    const t=prev;prev=cur;cur=t;}
  return prev[n];
}
function fpNear(a,b){
  if(!a||!b)return false;
  if(a===b)return true;
  const L=Math.max(a.length,b.length);
  /* The slack is there for a boy spelling by ear, and it has to SHRINK with
     the word. The affix wordings are tiny - די, דער, ער, אין, the, he, her -
     and a flat one-edit allowance turned them into each other: "them" passed
     for "the", "her" for "he", "זיי" for "די", "ער" for "דער". Measured by
     sweeping every pickable run in the pool with another row's wording: 77
     wrong pieces settled as right on the Yiddish side, 30 on the English.
     Three letters or fewer leave no room for a mistake that is not simply a
     different word, so they must match exactly. */
  if(L<=4)return false;
  if(L>=6&&(a.indexOf(b)===0||b.indexOf(a)===0)&&Math.min(a.length,b.length)>=4)return true;
  /* Two edits only on a long word. At six letters two edits reach a different
     word: chatas was being settled as the teitch of challos, which skeletons
     to chalos - two edits apart and nothing to do with each other. */
  return fpLev(a,b)<=(L>=8?2:1);
}
/* Every content word of the booklet line has to be there, not just one of
   them. On .some() a boy who typed "him" was being settled as right for
   "in him a blemish", and "like" for "just like a hired worker" - he had
   given one word of the line and been told he had the line. A unit whose
   teitch is a single word is unaffected: every and some are the same thing
   on a list of one. */
/* The WORD path can afford one edit on a four-letter word. He typed זעלע for
   זעל and was marked WRONG - a boy spelling by ear, told his right answer was
   wrong, which is the one thing that must never happen. The strict version
   below exists for the PIECE path, where four-letter chart wordings sit one
   edit from each other (them/the, you/your) and an edit really is a different
   answer. Two paths, two tolerances, measured separately. */
function fpNearW(a,b){
  if(fpNear(a,b))return true;
  /* A free edit on a four-letter word leaked - 39 wrong answers settled as
     right across the three sweeps. His case is not a free edit: it is one
     vowel letter on the end, which is how a boy hears the word. זעלע / זעל
     passes; them / the does not, because m is not a vowel letter. */
  if(!a||!b)return false;
  const lo=(a.length>b.length)?a:b, sh=(a.length>b.length)?b:a;
  /* Only ע and א. י and ו are real letters that change the word - בני is not
     בן, and allowing them settled "the bnei Yisroel cut off from there" as
     the teitch of בן. */
  return lo.length===sh.length+1 && lo.indexOf(sh)===0
      && "עא".indexOf(lo.charAt(lo.length-1))>=0;
}
function fpMatch(typed,booklet){
  const mine=fpContent(typed).map(fpSkel), theirs=fpContent(booklet).map(fpSkel);
  if(!mine.length||!theirs.length)return false;
  if(!theirs.every(t=>mine.some(m=>fpNearW(m,t))))return false;
  /* THE THIRD DIRECTION, and it was never measured here. partial.js drops a
     word and swaps a word; it never ADDS one, and it cannot reach this
     function at all, because fpJudge sends every line of more than one word
     to fpAllHelpers and partial.js only probes multi-word lines. So this
     asked for years only whether the booklet's words were PRESENT.
     Measured before this guard: on a one-word booklet line, the right answer
     plus one real content word from elsewhere was settled as right 68.8% of
     the time in Yiddish and 70.1% in English - "goats gather" credited for a
     word teitched "goats". Worse, typing the WHOLE posuk's teitchen into one
     word was accepted on 170 words a side: he identified nothing and was
     told he was right.
     Same rule as fpAllHelpers at seq 290 and fpOwnWord at seq 294. Helper
     words are free. A content word the booklet does not carry means he said
     something it does not say, and that is not settled here - it goes to the
     second opinion, which is where his own standard lives ("if the kid wrote
     anything about death, i would mark it green"). Nothing is marked wrong. */
  const said=mine.filter(m=>!theirs.some(t=>fpNearW(m,t)));
  return said.length===0;
}
/* fpMatch asks whether ANY content word of the booklet's line is in his answer.
   That is right for a line about one word and badly wrong for a line about
   several: a booklet group covering [יבא אהרן] teitches "זאל אהרן קומען", so
   tapping אַהֲרֹן - a NAME - and writing "קומען" was marked RIGHT, and tapping
   יָבֹא and writing "אהרן" was marked right too. Measured live on אחרי מות טז:ג.
   On a long group that lets him answer every word with the same word.
   So for a phrase the only thing this page settles by itself is the WHOLE
   phrase - every content word of it. Anything less goes out, and the question
   there names which word he was actually asked about. */
/* One rule for a booklet line that covers more than the thing he was asked
   about, wherever it is used: he must give the WHOLE line. fpMatchAll handles
   a line with content words; a line of nothing but helper words - "and these
   are", "he should be with you" - needs every word of it, because otherwise
   any ONE of them passes and "you" was being accepted for the whole phrase. */
/* A line of more than one word is settled only on the whole line - every
   word of it, helper words included. Judging on content words alone let a
   line that is nearly all helpers collapse to one word: "who will have in
   him" came down to "him", and a boy who typed "him" was told he had the
   line. A single-word teitch still goes through fpMatch, which carries the
   spelling slack he needs. */
function fpWholeLine(typed,theirs){
  return fpAllHelpers(typed,theirs);
}
/* MY COPY + WEBSITE, 2026-12-16 - Moses: "I don't want to ever come up where I
   type something up and it says I can't check. That should never happen."
   wordkey.json is a per-word answer key for every posuk in the pool: for each
   word its own teitch in this place (several acceptable wordings, Yiddish and
   English), and for a word with prefixes or endings, the teitch of the word
   itself without them. With it every answer gets a verdict here, on the page:
   the booklet line, the word's own teitch, its pieces. Where Claude is there
   (the artifact) a miss still goes to Claude first; where it is not (the
   website) the key has the last word. Nothing is ever left unjudged. */
let WK=null,WKfail=false;
function loadWK(){
  if(WK||WKfail||loadWK.busy)return;
  loadWK.busy=true;
  fetchJ("wordkey.json").then(j=>{WK=j||{};loadWK.busy=false;render();},
    ()=>{WKfail=true;loadWK.busy=false;});
}
function fpWKAt(p,i){
  if(!WK)return null;
  const a=WK[fpKeyOf(p)];return (a&&a[i])||null;
}
function fpAltList(ent,core){
  if(!ent)return [];
  const yi=(lang==="yi");
  const c=core?(yi?ent.cy:ent.ce):null;
  return (c&&c.length?c:(yi?ent.y:ent.e))||[];
}
function fpHitAlt(typed,alt){
  if(!alt||!String(alt).trim())return false;
  return fpAskable(alt)?fpMatch(typed,alt):fpAllHelpers(typed,alt);
}
function fpHitAny(typed,alts){
  for(let k=0;k<(alts||[]).length;k++)if(fpHitAlt(typed,alts[k]))return true;
  return false;
}
/* a unit of n words from s - one word, or an es with the word after it */
function fpWKUnit(p,s,n,typed){
  if(!WK)return false;
  if(n<=1)return fpHitAny(typed,fpAltList(fpWKAt(p,s)));
  const toks=CH[p.pi].v[p.vi][1]||[];
  const lists=[];
  for(let q=s;q<s+n&&q<toks.length;q++)lists.push(fpAltList(fpWKAt(p,q)).slice(0,5));
  /* the es carries no teitch of its own - the other word's teitch answers */
  for(let q=s;q<s+n&&q<toks.length;q++)
    if(!fpIsJoinEs(toks[q])&&fpHitAny(typed,fpAltList(fpWKAt(p,q))))return true;
  let combos=[""];
  lists.forEach(l=>{const nx=[];combos.forEach(c=>l.forEach(a=>nx.push((c+" "+a).trim())));
    combos=nx.slice(0,300);});
  return fpHitAny(typed,combos);
}
/* the meanings the chart gives one affix letter, as a list */
function fpAfxAlts(letter,group){
  const a=affixByLetter(letter,group); if(!a)return [];
  return String((lang==="yi"?a.yi:a.en)||"").split(/[\/,;]/).map(x=>x.trim()).filter(Boolean);
}
/* The posuk's own markings now and then call a letter a prefix that cannot be
   one (the ע of עָלָי, the א of אִמְּךָ). Only ו ב כ ל מ ש ה can stand in front
   of a word, so any other letter marked that way is read as the word itself. */
function fpCleanCut(info){
  const c={};
  /* the prefixes are one run at the front; one impossible letter in it means
     the whole run was marked wrongly, so none of it counts as a prefix */
  let bad=false;
  for(let k=0;k<info.L.length&&info.cut[k]==="s";k++)
    if("ובכלמשה".indexOf(fpBare(info.L[k]).charAt(0))<0)bad=true;
  for(const k in info.cut){
    if(info.cut[k]==="s"&&(bad||"ובכלמשה".indexOf(fpBare(info.L[k]).charAt(0))<0))continue;
    c[k]=info.cut[k];
  }
  return c;
}
/* a piece of a word: s..e of its letters */
function fpWKPiece(p,w,info,s,e,typed){
  if(!WK)return false;
  info={L:info.L,cut:fpCleanCut(info),eit:info.eit};
  const ent=fpWKAt(p,w); if(!ent)return false;
  const n=info.L.length;
  if(s===0&&e===n-1)return fpHitAny(typed,fpAltList(ent));
  let isCore=true;
  for(let k=s;k<=e;k++)if(info.cut[k])isCore=false;
  for(let k=0;k<n;k++)if(!info.cut[k]&&(k<s||k>e))isCore=false;
  const core=fpAltList(ent,true).concat(fpPrepAlts(info));
  if(isCore)return fpHitAny(typed,core);
  /* letters of one kind and the word itself: say both, in either order */
  const pre=[],suf=[];let hasCore=false,allCore=true;
  for(let k=0;k<n;k++){if(!info.cut[k]&&(k<s||k>e))allCore=false;}
  for(let k=s;k<=e;k++){
    if(info.cut[k]==="s")pre.push(fpAfxAlts(info.L[k],"pre"));
    else if(info.cut[k]==="k")suf.push(info.L[k]);
    else hasCore=true;
  }
  if(!hasCore){
    /* only prefix letters, or only an ending: say what they mean */
    const sufStr=suf.join("");
    const sufAlts=sufStr?fpSufAlts(sufStr,info):[];
    let combos=[""];
    pre.forEach(l=>{const nx=[];combos.forEach(h=>(l.length?l:[""]).forEach(x=>nx.push((h+" "+x).trim())));combos=nx.slice(0,80);});
    if(sufAlts.length){const nx=[];combos.forEach(h=>sufAlts.forEach(x=>nx.push((h+" "+x).trim())));combos=nx;}
    return fpHitAny(typed,combos.filter(Boolean));
  }
  if(!allCore)return false;
  const sufA=suf.length?fpAfxAlts(suf.join(""),"suf").concat(fpAfxAlts(suf[suf.length-1],"suf")):[];
  let heads=[""];
  pre.forEach(l=>{const nx=[];heads.forEach(h=>(l.length?l:[""]).forEach(a=>nx.push((h+" "+a).trim())));heads=nx.slice(0,60);});
  const tries=[];
  heads.forEach(h=>core.slice(0,6).forEach(c=>{
    if(sufA.length)sufA.forEach(x=>{tries.push((h+" "+c+" "+x).trim());tries.push((h+" "+x+" "+c).trim());});
    else tries.push((h+" "+c).trim());
  }));
  /* and the whole word's own wordings, when the piece is all of it but an ending or a prefix */
  return fpHitAny(typed,tries.slice(0,400))||fpHitAny(typed,fpAltList(ent));
}
/* WHO the future-tense letter is: א I, י he/they, ת you/she, נ we */
const FP_EIS_YI={"א":["איך"],"י":["ער","זיי","עס"],"ת":["דו","איר","זי","עס"],"נ":["מיר"]};
const FP_EIS_EN={"א":["I"],"י":["he","they","it"],"ת":["you","she","it"],"נ":["we"]};
function fpEisAlts(letter){
  const b=fpBare(letter).charAt(0);
  return ((lang==="yi")?FP_EIS_YI:FP_EIS_EN)[b]||[];
}
/* is this word a verb said by someone (will / should / I / we ...)? read off
   the word's own key, its booklet line, and the line just before it, where the
   booklet often puts "you should not" on the לֹא */
const FP_VERB_YI=/(^|\s)(זאל|זאלסט|זאלסטו|זאלט|זאלן|וועט|וועסט|וועל|וועלן|וועלט|פלעגט|לאמיר|קען|קענען)(\s|$)/;
const FP_VERB_EN=/\b(should|will|shall|would|let|can|may|must)\b/i;
function fpVerbish(p,w,letter,s){
  /* the shape of the word first: a pronoun (אֲנִי, וְאָנֹכִי) has no future
     letter; only ו or ש can stand before a future letter (בְּתוֹכְכֶם is
     "among you", not a verb); and a past ending (תִּי, תֶּם, תֶּן) means the
     front letter is the root's own (אָמַרְתִּי, וּתְקַעְתֶּם) */
  try{
    const tok=(CH[p.pi].v[p.vi][1]||[])[w]||[""];
    const bw=fpBare(String(tok[0]));
    if(/^[וש]?(אני|אנכי|אנחנו|נחנו|אנו|אתם|אתן|אתה)$/.test(bw))return false;
    /* a PAST ending - תִּי, תֶּם, תֶּן - sits right after a root letter
       with a sheva (אָמַרְתִּי, וּתְקַעְתֶּם) or after a vowel-yud
       (עֲשִׂיתֶם). יִתֵּן and יִנָּתֶן end the same way on paper, but there the
       ת is the shoresh's own and the letter before it carries a full vowel
       (Major Arnold Green, 2026-12-17). */
    if(/(תי|תם|תן)$/.test(bw)){
      const LL=splitLetters(String(tok[0])), pv=LL[LL.length-3]||"";
      if(pv.indexOf("\u05B0")>=0||pv==="י")return false;   /* a bare yud, no vowel of its own */
    }
    if(typeof s==="number"&&s>0){
      const L=splitLetters(String(tok[0]));
      for(let i=0;i<s;i++){ if(!/^[וש]$/.test(fpBare(L[i]||"").charAt(0)))return false; }
    }
  }catch(_){}
  /* Is the letter really the future-tense WHO here? Read the word's own key.
     א needs "I", נ needs "we" - a past form like וְנָסְעוּ ("and they
     travelled") or וְאָמַרְתָּ ("and you should say") has the letter in its
     שורש, not in front of it. ת and י may also go by "should / will", unless
     the key names some other person. A לֹא right before lends only its
     "should", never its person. */
  const toks=CH[p.pi].v[p.vi][1]||[];
  const own=[].concat((fpWKAt(p,w)||{}).y||[],(fpWKAt(p,w)||{}).e||[]);
  let modal=own.some(t=>FP_VERB_YI.test(fpBare(t))||FP_VERB_EN.test(String(t)));
  if(!modal&&w>0&&/^(לא|אל|ולא|ואל)$/.test(fpBare(String(toks[w-1][0])))){
    const prev=[].concat((fpWKAt(p,w-1)||{}).y||[],(fpWKAt(p,w-1)||{}).e||[]);
    modal=prev.some(t=>FP_VERB_YI.test(fpBare(t))||FP_VERB_EN.test(String(t)));
  }
  const words={};own.forEach(t=>fpBare(t).split(" ").forEach(x=>{if(x)words[x]=1;}));
  const has=l=>l.some(x=>words[x]);
  const L0=fpBare(letter||"").charAt(0);
  if(L0==="א")return has(["i","איך"]);
  if(L0==="נ")return has(["we","מיר","לאמיר"])||own.some(t=>/\blet us\b/i.test(t));
  if(L0==="ת")return has(["you","she","דו","זי","זאלסטו","זאלסט","וועסט"])||(modal&&!has(["he","they","we","i","ער","זיי","מיר","איך"]));
  if(L0==="י")return has(["he","they","ער","זיי"])||(modal&&!has(["you","we","i","she","דו","מיר","איך","זי"]));
  return false;
}
/* does the word's own meaning carry this ending's meaning? (ךָ "your" in
   "your friend", תֶם "you" in "you should make") - then the ending is real even
   where the posuk's markings left it unmarked */
function fpKeyHasEn(p,w,alts){
  const ent=fpWKAt(p,w); if(!ent)return false;
  const words=fpBare((ent.e||[]).join(" ")).split(" ").filter(Boolean);
  return alts.some(a=>fpBare(a).split(" ").filter(Boolean).every(x=>words.indexOf(x)>=0));
}
function fpKeyHas(p,w,alts){
  const ent=fpWKAt(p,w); if(!ent)return false;
  const said=[].concat(ent.y||[],ent.e||[]).join(" ");
  const words=fpBare(said).split(" ").filter(Boolean);
  return alts.some(a=>fpBare(a).split(" ").filter(Boolean).every(x=>words.indexOf(x)>=0));
}
/* When the body of a word is a little word like ל, ב, עִם or עַל with an ending
   on it (לָהֶם, בּוֹ, עִמָּךְ, עָלָיו), the body is that little word - "to",
   "in", "with", "on" - and that is a right answer for it. */
const FP_PREP_YI={"ל":["צו","פאר"],"ב":["אין","מיט","ביי"],"כ":["ווי"],"מ":["פון"],"ממ":["פון"],"מנ":["פון"],"מן":["פון"],
  "עמ":["מיט","ביי"],"את":["מיט","ביי"],"אות":["מיט","ביי"],"אית":["מיט"],"על":["אויף","איבער"],"אל":["צו"],
  "אצל":["ביי","נעבן"],"תחת":["אונטער","אנשטאט"],"לפנ":["פאר"],"אחר":["נאך"],"בינ":["צווישן"],"בעד":["פאר"]};
const FP_PREP_EN={"ל":["to","for"],"ב":["in","with","by"],"כ":["like","as"],"מ":["from"],"ממ":["from"],"מנ":["from"],"מן":["from"],
  "עמ":["with"],"את":["with"],"אות":["with"],"אית":["with"],"על":["on","upon","over"],"אל":["to","unto"],
  "אצל":["by","beside"],"תחת":["under","instead of"],"לפנ":["before"],"אחר":["after"],"בינ":["between"],"בעד":["for"]};
function fpPrepAlts(info){
  let c="";for(let k=0;k<info.L.length;k++)if(!info.cut[k])c+=info.L[k];
  c=fpBare(c).replace(/[ךםןףץ]/g,x=>FP_FIN[x]).replace(/י+$/,"");
  const T=(lang==="yi")?FP_PREP_YI:FP_PREP_EN;
  return (T[c]||T[c.replace(/ו/g,"")]||[]).slice();
}
/* what an ending means, for the endings the chart does not list on its own
   (the ו of בָּנָיו, the ךְ of עִמָּךְ, the ה of קֵדְמָה that means "toward") */
const FP_SUF_YI={"ו":["זיין","אים","זיינע","עס"],"יו":["זיין","אים","זיינע"],"ך":["דיין","דיר","דיך","דו"],
  "ה":["איר","זי","צו","קיין","אהין","צום"],"הו":["זיין","אים"],"י":["מיין","מיר","מיך","מיינע"],"ני":["מיר","מיך"],
  "נו":["אונז","אונדז","אונזער","מיר"],"כם":["אייך","אייער","אייערע","איר"],"הם":["זיי","זייער","זייערע"],
  "ם":["זיי","זייער","זייערע"],"הן":["זיי","זייער"],"ן":["זיי","זייער"],"תי":["איך"],"תם":["איר"]};
const FP_SUF_EN={"ו":["his","him","its","it"],"יו":["his","him","its"],"ך":["your","you"],
  "ה":["her","it","its","to","toward","towards","she"],"הו":["his","him"],"י":["my","me"],"ני":["me","my"],
  "נו":["us","our","we"],"כם":["you","your"],"הם":["them","their","they"],"ם":["them","their","they"],
  "הן":["them","their"],"ן":["them","their"],"תי":["I"],"תם":["you"]};
function fpSufAlts(letters,info){
  const b=fpBare(letters).replace(/[ךםןףץ]/g,c=>FP_FIN[c]).replace(/[כמנפצ]$/,c=>({"כ":"ך","מ":"ם","נ":"ן","פ":"ף","צ":"ץ"})[c]);
  const T=(lang==="yi")?FP_SUF_YI:FP_SUF_EN;
  const out=[].concat(T[b]||[],T[b.slice(-2)]||[],T[b.slice(-1)]||[]);
  fpAfxAlts(letters,"suf").forEach(x=>out.push(x));
  return out.filter((x,i,a)=>x&&a.indexOf(x)===i);
}
/* the whole posuk in his own words: every word that means something must be there */
function fpWKWhole(p,typed){
  if(!WK)return false;
  const toks=CH[p.pi].v[p.vi][1]||[];
  const mine=fpContent(typed).map(fpSkel);
  if(!mine.length)return false;
  let need=0,have=0;
  for(let q=0;q<toks.length;q++){
    if(fpIsJoinEs(toks[q]))continue;
    /* A word whose key is all helper words ("unto", "with that") used to be
       dropped from the count, so a boy who wrote it got no credit for it
       while every other word still had to carry 85% - a right word-for-word
       posuk was refused (Major Arnold Green, 2026-12-17). Such a word now
       counts, and its helper words must all be there. */
    const all=fpAltList(fpWKAt(p,q));
    if(!all.length)continue;
    const hw=fpBare(typed).split(" ").filter(Boolean).map(fpSkel);
    need++;
    if(all.some(a=>{const c=fpContent(a);
      if(c.length)return c.map(fpSkel).every(t=>mine.some(m=>fpNearW(m,t)));
      const ws=fpBare(a).split(" ").filter(Boolean).map(fpSkel);
      return ws.length&&ws.every(t=>hw.some(m=>fpNearW(m,t)));}))have++;
  }
  return need>0&&have>=Math.ceil(need*0.85);
}
/* A booklet line made of nothing but helper words - "און דעם", "who will have
   in him". fpMatchAffix must NOT be used on these: it reads the words as
   ALTERNATIVES, which is right for a chart row ("די / דער / דעם", any one of
   them) and wrong for a sentence, where any one word was passing for the whole
   thing - "him" for "who will have in him". He must give all of it. */
function fpAllHelpers(typed,theirs){
  const mine=fpBare(typed).split(" ").filter(Boolean).map(fpSkel);
  const words=fpBare(theirs).split(" ").filter(Boolean).map(fpSkel);
  if(!mine.length||!words.length)return false;
  if(!words.every(w=>mine.some(m=>fpNearW(m,w))))return false;
  /* Containment is not equality, and this half was never measured. The line
     above only asks whether the booklet's words are all PRESENT - it never
     asked what else he wrote beside them. So on a line carrying no content
     word of its own, לֹא teitched נישט, "נישט זאַלץ" was accepted and he was
     told he was right. Measured before this guard: 125 units on the Yiddish
     side and 117 on the English had an all-helper line, and the right answer
     plus arbitrary words was settled as right on every one of them.
     The floor missed it because partial.js probes DROPPING a word and
     SWAPPING a word, and never ADDING one.
     So: he may add as many helper words as he likes - קיין, אַ, דער change
     nothing - but a CONTENT word the booklet line does not carry is him
     saying something the line does not say, and that is not settled here.
     It is not marked wrong either: it falls to the second opinion, and
     failing that he is shown the booklet and credited nothing. */
  const said=fpContent(typed).map(fpSkel)
    .filter(m=>!words.some(w=>fpNearW(m,w)));
  return said.length===0;
}
function fpMatchAll(typed,booklet){
  const mine=fpContent(typed).map(fpSkel), theirs=fpContent(booklet).map(fpSkel);
  if(!mine.length||!theirs.length)return false;
  return theirs.every(t=>mine.some(m=>fpNearW(m,t)));
}
/* ---- the second opinion ----
   The matcher below knows one thing: did he write the booklet's words, spelled
   by ear. A melamed knows more - a boy who writes געזאָגט where the booklet
   says גערעדט said something right, and would be marked right. The matcher
   cannot see that, and building it out of the booklet's own alternatives was
   tried and measured: only a third of word forms gain anything and much of
   what they gain is a neighbouring word's teitch leaking in.
   So when the local check misses, the page asks Claude. Local first because it
   is instant and works with no connection; Claude only on a miss, and only
   where there is a booklet teitch to judge against.
   If Claude cannot be reached, the local answer does NOT stand as a verdict.
   That is the correction of 2026-12-14. A local miss means only that he did
   not write the booklet's words - it is not evidence that he is wrong, and he
   showed six screenshots of right answers marked wrong to prove it: די דאזיקע
   for הָאֵלֶּה, צו יהודה for לִיהוּדָה, זין for בְּנֵי. So with nobody to judge,
   the honest third answer is given and the booklet is shown. Nothing here can
   block a boy, and nothing here calls him wrong on its own authority. */
let FPSAMPLE=null, FPSAMPLE_OFF=false, FPASKSEQ=0, FPSAMPLE_P=null, FPSAMPLE_SET=false;
(function(){
  try{
    if(typeof claude==="undefined"||!claude||!claude.use){FPSAMPLE_P=Promise.resolve(null);FPSAMPLE_SET=true;return;}
    FPSAMPLE_P=claude.use("sample").then(s=>{FPSAMPLE=s||null;FPSAMPLE_SET=true;return FPSAMPLE;})
                     .catch(()=>{FPSAMPLE=null;FPSAMPLE_SET=true;return null;});
  }catch(e){FPSAMPLE_P=Promise.resolve(null);FPSAMPLE_SET=true;}
})();
function fpAskable2(){return !!FPSAMPLE&&!FPSAMPLE_OFF;}
/* The capability resolves a moment AFTER the page opens, and until it did, the
   very first answer a boy gave fell straight through to a local-only verdict.
   He hit exactly that: "the nation" was marked wrong, and "nation" a moment
   later was accepted - the same answer, a different second. Wait for it briefly
   before deciding a miss, rather than judging him on a race. */
function fpSampleReady(){
  if(FPSAMPLE_OFF)return Promise.resolve(false);
  if(FPSAMPLE)return Promise.resolve(true);
  if(!FPSAMPLE_P)return Promise.resolve(false);
  return Promise.race([FPSAMPLE_P,new Promise(r=>setTimeout(r,2500))])
    .then(()=>!!FPSAMPLE&&!FPSAMPLE_OFF).catch(()=>false);
}
/* yes or no, and null for "could not tell" - which is treated as a miss */
/* THE RULE, and it is the one this section has broken twice: A JUDGE WITH NO
   ANSWER KEY MUST SAY SO, NEVER GUESS. Twice a boy was told "good" with
   nothing to check him against - once where stripping both sides of a helper
   word left nothing to compare, once where he picked letters the data records
   no role for. Both were fixed where they happened, which is two fixes and no
   rule, so a third was waiting in the whole-posuk step. The guard lives HERE
   now, in the one place every path goes through: no booklet line, no question
   asked, and the caller gets null, which every caller already treats as a
   miss. Do not add a call site that works around this. */
async function fpAskClaude(posuk,word,booklet,mine,piece,alt,candidate){
  if(!fpAskable2())return null;
  const haveKey=!!(String(booklet||"").trim()||(alt&&(String(alt.y||"").trim()||String(alt.e||"").trim())));
  if(!haveKey)return null;
  /* The melamed's own line is the Yiddish one. The English beside it is a
     translation of that Yiddish, so it can be thinner than the Yiddish is -
     it leaves some words standing as they are said in cheder (shevet, Ohel,
     tahor). A boy who writes the plain English of one of those is right, and
     Claude only knows that if it is shown both lines. */
  const q=
(candidate?
/* The chart says a letter THAT SHAPE can be an affix. It is not evidence that
   it IS one here - the alef of אֱלֹהִים is shaped like the אית"ן alef and is a
   root letter. Measured over the whole chumash, the chart's shapes match
   27,979 runs the text does not confirm. So this question must not hand Claude
   the answer: it asks whether those letters really are that affix in THIS
   word, and the boy is right only if they are AND he said what it means. */
"A boy in cheder is learning Chumash. He has picked out some letters of one "+
"word in a possuk and said what they mean.\n\n"+
"Possuk: "+posuk+"\n"+
"The word: "+word+"\n"+
"The letters he picked: "+(piece||"")+"\n"+
"The boy wrote: "+mine+"\n\n"+
"The program's chart lists letters of that shape as a possible "+
((alt&&alt.y)?("prefix or ending meaning: "+alt.y+((alt.e&&alt.e!==alt.y)?(" / "+alt.e):"")):booklet)+
". That is only what letters of that shape CAN be. Very often they are not: "+
"the א of אֱלֹהִים and the ב of בָּרָא are root letters, not an אית\"ן alef or a "+
"ב of \"in\".\n\n"+
"Two questions, and he is right only if both are yes. First: in THIS word, in "+
"THIS possuk, are the letters he picked actually that prefix or that ending - "+
"rather than part of the root? Second: does what he wrote give their meaning? "+
"Spelling mistakes and missing nekudos are acceptable; different wording with "+
"the same meaning is acceptable.\n\n"+
"Answer with one word only: yes or no."
:
"A boy in cheder is learning Chumash. He is giving the teitch of "+
(piece?("these letters of one word: "+piece):"ONE word")+" in a possuk.\n\n"+
"Possuk: "+posuk+"\n"+
"The word: "+word+"\n"+
(piece?("The letters he picked out of it: "+piece+"\n"):"")+
((alt&&alt.y)?("His melamed's booklet teitches it, in Yiddish: "+alt.y+"\n"):"")+
((alt&&alt.e)?("That Yiddish put into English: "+alt.e+"\n"):"")+
((alt&&alt.n>1)?(
  "\nTHAT BOOKLET LINE IS NOT ABOUT THIS WORD ALONE. It covers "+alt.n+
  " words together: "+(alt.ph||"")+". He was asked about one of them, "+
  (alt.word||word)+".\nSo accept what gives THAT word's share of the meaning, "+
  "in any reasonable wording, and accept the meaning of the whole phrase too. "+
  "Do NOT accept the meaning of a DIFFERENT word of the phrase: if he was asked "+
  "about a name and wrote what the verb means, that is not right.\n"):"")+
((!alt||(!alt.y&&!alt.e))?("His melamed's booklet teitches it: "+booklet+"\n"):"")+
"The boy wrote: "+mine+"\n\n"+
/* His ruling, 2026-12-14, after six screenshots of right answers marked wrong:
   "the whole idea is that first a boy tries to translate each word on its own.
   it doesn't have to match my translation exactly, it's just to see if he can
   recognize the words correctly... if the boy correctly recognizes a word, you
   mark it right. it doesn't have to fit my teitch book exactly." The old
   wording asked whether what he wrote was an acceptable TEITCH, which reads as
   a test against the booklet, and די דאזיקע for הָאֵלֶּה, צו יהודה for
   לִיהוּדָה and זין for בְּנֵי were all turned down by it. The points for
   putting the whole posuk together coherently are a separate, later step - so
   nothing is lost by being generous here, and a boy who is told he is wrong
   when he is right stops trusting the program inside a day. */
"WHAT THIS STEP IS FOR. He is going through the possuk one word at a time, and "+
"the only question here is whether he RECOGNISES this word. He is not being "+
"asked to reproduce the booklet and he earns nothing here for matching its "+
"wording - the credit for putting the whole possuk together in coherent "+
"language comes later and is scored separately. So judge what he wrote "+
"against what the WORD means in this possuk. The booklet line is there to tell "+
"you what the word means in this place; it is not an answer he has to copy.\n\n"+
"Say YES if what he wrote shows he knows what the word means. His own plainer "+
"words, a looser wording, a shorter answer that still names the thing, the "+
"word with or without its \u05d3\u05d9 or \u05d0\u05b7 in front, Yiddish or English, spelling "+
"mistakes, missing nekudos - all yes. If the booklet line says more than this "+
"one word does, he only has to give this word's share of it.\n\n"+
"Say NO only if he has not recognised the word: a different meaning, the "+
"meaning of a DIFFERENT word in the possuk, or something that does not answer "+
"at all.\n\n"+
"Where the booklet leaves a loshon kodesh word standing as it is said in "+
"cheder (shevet, Ohel, Moed, tahor, korban), or leaves the word untranslated "+
"altogether, accept the plain meaning of the word and accept the loshon "+
"kodesh word.\n\n"+
"Answer with one word only: yes or no.");
  try{
    const r=await FPSAMPLE(q,{modelTier:"quick"});
    const t=String((r&&r.text)||"").trim().toLowerCase();
    if(/^y/.test(t))return true;
    if(/^n/.test(t))return false;
    return null;
  }catch(e){
    if(e&&e.code==="not_granted")FPSAMPLE_OFF=true;
    return null;
  }
}
/* a teitch with nothing in it but helper words is never asked about */
function fpAskable(t){return fpContent(t).length>0;}
/* Some words ARE a helper word - the booklet teitches וְאֶת as "און". The
   content-word matcher strips both sides to nothing there and would refuse a
   right answer, the same bug the affix matcher was written for. So when there
   is no content word to compare, compare the whole line instead. */
function fpJudge(typed,theirs){
  if(!theirs)return false;
  /* A line of more than one word needs all of it. A single word needs
     fpMatch only when it HAS a content word - a line that is one helper
     word ("dem", "tsu") strips to nothing on both sides and fpMatch refuses
     it, which marked his right answer wrong on 62 of 1084 units. Those go to
     fpAllHelpers, which compares the word itself. */
  const w=fpBare(theirs).split(" ").filter(Boolean);
  if(w.length>1)return fpAllHelpers(typed,theirs);
  return fpAskable(theirs)?fpMatch(typed,theirs):fpAllHelpers(typed,theirs);
}
/* An אות השימוש means exactly the kind of little word the matcher above
   throws away - פאַר, צו, אין, און. So a piece of a word is checked against the
   affix's own wording with nothing stripped, and any one of the alternatives
   it lists counts. */
/* every single word the affix chart gives as a meaning, by skeleton */
let FP_AFXSAY=null;
function fpAfxSay(){
  if(!FP_AFXSAY){
    FP_AFXSAY={};
    AFFIX.forEach(a=>[a.yi,a.en].forEach(t=>String(t||"").split(/[\/,;]/).forEach(alt=>{
      const w=fpBare(alt).split(" ").filter(Boolean).map(fpSkel);
      if(w.length===1)FP_AFXSAY[w[0]]=1;
    })));
  }
  return FP_AFXSAY;
}
/* Returns "exact", "near" or false - not a yes/no.
   i35's ruling, from Drills through him: a near-miss is where a boy is
   LEARNING, not where he has MASTERED, so a fuzzy match must never credit a
   skill or points. Exact credits; near goes out to the second opinion; if
   nothing can settle it he is shown the booklet and told plainly that it
   could not be checked - never a red X for a boy who spelled by ear. */
function fpMatchAffix(typed,theirs){
  const mine=fpBare(typed).split(" ").filter(Boolean).map(fpSkel);
  if(!mine.length)return false;
  const alts=String(theirs||"").split(/[\/,;]/);
  /* exactly what this piece means - always right */
  for(let a=0;a<alts.length;a++){
    const words=fpBare(alts[a]).split(" ").filter(Boolean).map(fpSkel);
    if(!words.length)continue;
    if(words.length===mine.length&&words.every((w,k)=>w===mine[k]))return "exact";
    if(mine.length===1&&words.some(w=>w===mine[0]))return "exact";
  }
  /* He wrote, exactly, a meaning the chart gives SOME OTHER piece. That is not
     a boy spelling by ear, it is a different answer, and the spelling slack
     must never reach it - "them" is one letter from "the" and they are two
     different endings. Measured: this and the length rule above together take
     wrong pieces settled as right from 107 to 0. */
  if(mine.length===1&&fpAfxSay()[mine[0]])return false;
  /* otherwise, room for a boy spelling by ear */
  for(let a=0;a<alts.length;a++){
    const words=fpBare(alts[a]).split(" ").filter(Boolean).map(fpSkel);
    if(!words.length)continue;
    if(words.length===mine.length&&words.every((w,k)=>fpNear(w,mine[k])))return "near";
    if(mine.length===1&&words.some(w=>fpNear(w,mine[0])))return "near";
  }
  return false;
}

/* --- the supply of pesukim --- */
/* Not every word's role string can carry a question. The שימוש letters are a
   run at the front of a word and there are at most two of them; a string that
   says otherwise is marking something else. בְּקָרְבָתָם comes through as
   "sssss." - that would tell a boy ק־ר־ב is שימוש and the ם is the word, which
   is backwards. Measured against the program's own bank, every such word it
   could check disagreed with the bank (זַרְעוֹ: the chumash string says ז־ר־ע
   are שימוש, the bank says they are the שורש). So a posuk is only served when
   every one of its words passes this - 660 of the pool's 1,312, which is far
   more than a boy will ever work through. Nothing is guessed and no word is
   ever asked about on an answer key we do not trust. */
function fpTrust(r){
  let i=0; while(i<r.length&&r.charAt(i)==="s")i++;
  if(i>2)return false;
  if(r.indexOf("s",i)>=0)return false;
  return i<r.length;
}
function fpKeyOf(p){const pk=CH[p.pi],vv=pk.v[p.vi];return pk.p+"|"+vCh(pk,vv)+":"+vv[0];}
function fpRec(){
  if(!rec)return null;
  if(!rec.fp||typeof rec.fp!=="object")rec.fp={k:"",h:{},n:0};
  if(!rec.fp.h||typeof rec.fp.h!=="object")rec.fp.h={};
  if(typeof rec.fp.n!=="number")rec.fp.n=0;
  return rec.fp;
}
/* where he is: the posuk he left part-done, otherwise the next one he has
   not touched. A part-done posuk waits for him and every word he already
   broke has already scored. */
/* chumash.json marks prefixes and pronoun suffixes, but it has no concept of a
   VERB PERSON ENDING - so the תָּ of וְהִבְדַּלְתָּ comes through as part of the
   word, and a boy who taps it gets the whole body instead of the one letter.
   The program's own affix chart does teach it: row sy_tav, תָּ, "דו". So the
   chart supplies what the text leaves out, for this one ending only.

   Safe because it is measured, not guessed: of every word in the chumash whose
   last letter is a tof carrying a kamatz - 103 distinct words, 233 occurrences
   - every single one is a second-person verb. Not one noun, not one word where
   that tof is a root letter. No other unmarked ending has been measured, so no
   other one is added here.

   Marks are read order-independently, because the text spells it
   tav+dagesh+kamatz and the chart spells it tav+kamatz+dagesh. */
function fpLastUnit(txt){
  let cur=null;
  for(const ch of String(txt)){
    const c=ch.codePointAt(0);
    if(c>=0x0591&&c<=0x05C7){ if(cur)cur.m[ch]=1; }
    else cur={b:ch,m:{}};
  }
  return cur;
}
/* THE PLURAL VOV, added 2026-12-14 at his word: "now that we are adding it, it
   should be in the passuk section colored". Measured exactly the way the tof
   above was, and this one was NOT a clean sweep, so the exceptions are named
   instead of assumed. Of every word in the chumash whose last letter is a vov
   carrying the dot inside, with neither a ה nor a נ before it - 633 distinct
   words, 1326 occurrences - every one is a plural ending but two:
     וַיִּשְׁתַּחוּ   he bowed. Singular, and the vov belongs to the word. 6 times.
     בָּאָחוּ       a noun, in the marsh grass (41:2, 41:18). 2 times.
   Both are listed below. The ה and נ cases are left alone on purpose: נוּ and
   הוּ are endings of their own on the chart, and תֹהוּ (1:2) ends in a vov that
   is simply part of the word - his point exactly, that the shuruk there is no
   suffix. The plural forms of that same verb carry TWO vovs (וַיִּשְׁתַּחֲוּוּ) and
   are correctly caught. */
const FP_END_NOT={"וישתחו":1,"באחו":1};
function fpPersonEnd(txt){
  const u=fpLastUnit(txt);
  if(!u)return false;
  if(u.b==="\u05EA"&&u.m["\u05B8"])return true;
  if(u.b==="\u05D5"&&u.m["\u05BC"]){
    const L=String(txt).replace(/[\u0591-\u05C7]/g,"");
    if(L.length<3||FP_END_NOT[L])return false;
    const prev=L.charAt(L.length-2);
    return prev!=="\u05D4"&&prev!=="\u05E0";
  }
  return false;
}
/* EVERY AFFIX THE DRILLS SECTION TEACHES MUST BE CLICKABLE HERE. His rule,
   2026-12-10: "all the affixes that are drilled in the affixes section, need
   to be able to be clicked on here." The chart has 21 - seven shimush letters
   and four אית"ן letters at the front, ten endings at the back - and
   chumash.json marks only some of them. affixByLetter() could only ever match
   a SINGLE letter, so נוּ, כֶם, הוּ and הֶם were unreachable however he tapped.
   This matches a whole picked run, at the end of the word for an ending and at
   the front for a prefix, honouring the nekudos the chart actually writes and
   ignoring the ones it leaves out. Marks are compared order-independently. */
function fpUnits(txt){
  const out=[];let cur=null;
  for(const ch of String(txt)){
    const c=ch.codePointAt(0);
    if(c>=0x0591&&c<=0x05C7){ if(cur)cur.m[ch]=1; }
    else { cur={b:ch,m:{}}; out.push(cur); }
  }
  return out;
}
function fpAffixForms(a){
  /* the אית"ן row lists its four letters in forms - its t is "א י ת נ" with
     spaces, which matched nothing, so the future-tense letter was never found */
  if(a&&a.forms&&a.forms.length)return a.forms.slice();
  return String(a.t||"").split("/").map(x=>x.trim()).filter(Boolean);
}
function fpRunIsForm(info,s,e,form){
  const want=fpUnits(form);
  if(want.length!==e-s+1)return false;
  for(let i=0;i<want.length;i++){
    const got=fpUnits(info.L[s+i])[0];
    if(!got)return false;
    if(baseLetter(want[i].b)!==baseLetter(got.b))return false;
    /* i43, his finding, twice: he taps the תם of a word and is told it cannot
       be checked. The chart writes the ending with a dagesh - תֶּם - and this
       loop demands every mark the chart carries. A dagesh is not what makes an
       ending that ending: it comes and goes with what stands before it, so
       וְהִבְדַּלְתֶּם has one and וַעֲלִיתֶם has none, and the second matched no
       row at all. The vowels still have to match, which is what keeps תָּ and
       תְּ apart. Only the dagesh is forgiven. */
    /* ...but NOT on a ה or a ו. The dot in a final ה is a mappiq and it is the
       whole difference between הּ meaning "her" and the silent ה of מֹשֶׁה and
       יְהוּדָה; the dot in a ו is a shuruk. Forgiving it everywhere took the
       ה-ending from 13 tail runs to 222 and would have told a boy that the ה
       of מֹשֶׁה means "her" - the other half of the rule, a wrong answer marked
       right. Measured, not reasoned: the count is what showed it. */
    const hard=(want[i].b!=="\u05D4"&&want[i].b!=="\u05D5");
    for(const k in want[i].m){if(hard&&k==="\u05BC")continue;if(!got.m[k])return false;}
  }
  return true;
}
/* Prefixes stack: in וַיִּרֶץ the ו is the shimush letter and the י is the
   אית"ן letter sitting behind it, so "at the front" is not the test. A prefix
   may start wherever everything before it is itself a prefix - marked so by
   the text, or shaped like one. */
function fpPrefixZone(info,s){
  if(s===0)return true;
  for(let i=0;i<s;i++){
    if(info.cut[i]==="s")continue;
    if(info.eit&&info.eit[i])continue;
    let shaped=false;
    for(let k=0;k<AFFIX.length&&!shaped;k++){
      const a=AFFIX[k]; if(a.g!=="pre")continue;
      const forms=fpAffixForms(a);
      for(let f=0;f<forms.length;f++)if(fpRunIsForm(info,i,i,forms[f])){shaped=true;break;}
    }
    if(!shaped)return false;
  }
  return true;
}
/* Endings CONTAIN each other: הֶם and כֶם and תֶּם all end in the ם that is
   itself a row, and נוּ and הוּ both end in the ו that is a row. So on לָכֶם
   two rows are tail-aligned at once - ם saying "זיי" and כֶם saying "אייך" -
   and they do not mean the same thing. Measured over the whole chumash: 1,327
   words carry two tail-aligned rows, and on 234 of them the text marks the
   last letter as an ending, which used to be enough for this section to award
   the SHORT row on the spot. A boy picking the ם of לָכֶם and writing "זיי"
   was told he was right about an ending that means "to you".
   So when a longer ending is tail-aligned too, the short one is never settled
   here: it is marked ambiguous and goes out for a second opinion, which is
   asked whether those letters really are that ending in this word. */
function fpAffixRun(info,s,e){
  const n=info.L.length;
  if(e-s+1>=n)return null;              /* an affix is never the whole word */
  const atBack=(e===n-1);
  let found=null;
  for(let i=0;i<AFFIX.length&&!found;i++){
    const a=AFFIX[i], pre=(a.g==="pre");
    /* a prefix is never the last letter of the word - without this the ה of
       לָהּ matched the ה of "the" before it could match the ending "her" */
    if(pre&&e>=n-1)continue;
    if(pre?!fpPrefixZone(info,s):!atBack)continue;
    const forms=fpAffixForms(a);
    for(let f=0;f<forms.length;f++)
      if(fpRunIsForm(info,s,e,forms[f])){found={a:a,role:a.c,amb:false};break;}
  }
  if(!found)return null;
  if(found.a.g!=="pre"&&atBack){
    for(let s2=0;s2<s&&!found.amb;s2++){
      for(let i=0;i<AFFIX.length;i++){
        const a=AFFIX[i]; if(a.g==="pre")continue;
        const forms=fpAffixForms(a);
        for(let f=0;f<forms.length;f++)
          if(fpRunIsForm(info,s2,e,forms[f])){found.amb=true;break;}
        if(found.amb)break;
      }
    }
  }
  return found;
}
/* what the data knows about one word */
function fpInfo(tok){
  const tk=chTok(tok);
  /* the role string is aligned to the posuk's own spelling of the word, so
     the letters have to be split off that and not off a bank entry that
     matched it with different nekudos */
  const txt=String(tok[0]);
  const L=splitLetters(txt);
  const raw=String(tok[2]||"");
  const cut={};           /* letters that are not part of the word itself */
  for(let i=0;i<L.length;i++){
    const c=raw.charAt(i);
    if(c==="s")cut[i]="s"; else if(c==="k")cut[i]="k";
  }
  /* the one ending the text does not mark and the chart does */
  if(L.length>1&&!cut[L.length-1]&&fpPersonEnd(txt))cut[L.length-1]="k";
  /* the shoresh, only where the program's own bank knows it */
  const br=(tk.key&&tk.w&&tk.w.r&&canonHe(tk.w.t)===canonHe(txt))?String(tk.w.r):"";
  let root=null,eit=null;
  if(br&&br.length===L.length){
    if(br.indexOf("r")>=0){root={};for(let i=0;i<br.length;i++)if(br.charAt(i)==="r")root[i]=1;}
    /* the אית"ן letters are the person markers, so they turn gold with the
       בנין step and not before */
    if(br.indexOf("a")>=0){eit={};for(let i=0;i<br.length;i++)if(br.charAt(i)==="a")eit[i]=1;}
  }
  return {tk:tk,t:txt,L:L,cut:cut,root:root,eit:eit,
          sh:(tk.key&&tk.w.sh)||null,bn:(br&&tk.key&&tk.w.b)||null,gr:(br&&tk.key&&tk.w.g)||null};
}
function fpCount(o){let n=0;for(const k in o)n++;return n;}
function fpSameSet(a,b){
  if(fpCount(a)!==fpCount(b))return false;
  for(const k in a)if(!b[k])return false;
  return true;
}
function fpSkills(info){
  const ids=[];
  for(const i in info.cut){
    if(info.cut[i]!=="s")continue;
    const a=affixByLetter(info.L[i],"pre");
    if(a&&AFXMERGE[a.k])ids.push(AFXMERGE[a.k]);
  }
  if(!ids.length&&!fpCount(info.cut))ids.push("s_none");
  return ids;
}
function fpTeitchFor(p,i){
  const pk=CH[p.pi],vv=pk.v[p.vi];
  const gs=tgOf(pk,vv);
  const g=gs?tgAt(gs,i):null;
  if(!g||!g.y)return null;
  const y=String(g.y);
  const e=(TGEN&&TGEN[y])||"";
  const ws=[];
  for(let k=g.i;k<g.i+g.n&&k<vv[1].length;k++)ws.push(String(vv[1][k][0]));
  /* NO YIDDISH ON THE ENGLISH SIDE - his rule, 2026-12-10. Where a line has
     no English, the English side has no answer key for it and says so, rather
     than putting Yiddish in front of a boy reading English. The pool has no
     such line today (612 of 612 are translated); this is for when it widens. */
  return {y:y,e:e,t:(lang==="yi"?y:e),ph:ws.join(" "),n:g.n};
}

/* The booklet teaches a phrase, not always a word: "es ohel" is one teitch,
   "the Ohel". Asking for one word of it and judging the answer against the
   whole phrase told a boy he was wrong when he was right. So the unit he
   works on is the booklet's own group, and every word of it lights together.
   The group's first word is where the answer is kept. */
function fpGroupOf(p,i){
  const pk=CH[p.pi],vv=pk.v[p.vi];
  const gs=tgOf(pk,vv);
  return gs?tgAt(gs,i):null;
}
function fpAnchor(p,i){
  const es=fpEsJoin(p,i); if(es)return es[0];
  if(!FP_GROUP_UNIT)return i;
  const g=fpGroupOf(p,i);return g?g.i:i;}
/* PARKED, at his word 2026-12-10: "i dont like your fix for the es issue. i
   like much more how it was before." One word at a time, as it was. The group
   plumbing stays and is switched off here, so turning it back on is one line -
   return the group's own span instead of this word alone. The problem it was
   solving is still there: a word inside a multi-word booklet group is judged
   against the whole phrase, so es in "es ohel" is marked against "dem Ohel". */
const FP_GROUP_UNIT=false;
/* אֶת is the one word that is joined to the next one, and only it. It has no
   teitch of its own: it is the sign that the word after it is the thing being
   acted on, and that that word is a known thing - der, di or dem, not "a".
   So asking a boy what אֶת means on its own is a question with no answer.
   Joined, "אֶת־הָאוֹר" is one thing he can teitch: "דעם ליכט".
   The nekuda under the alef decides, and it is in the text already: a segol
   means it is leaning on the next word (1,406 of them), a tzere means it
   stands on its own with its own trup (183) and is left alone. */
const FP_MAQ="\u05BE";
function fpIsJoinEs(tok){
  if(!tok)return false;
  const t=String(tok[0]);
  const b=t.replace(/[\u0591-\u05C7]/g,"");
  if(b!=="את"&&b!=="ואת")return false;
  return t.indexOf("\u05B5")<0;        /* tzere stands alone */
}
function fpEsJoin(p,i){
  const vv=CH[p.pi].v[p.vi],ws=vv[1]||[];
  if(i+1<ws.length&&fpIsJoinEs(ws[i]))return [i,2];
  if(i>0&&fpIsJoinEs(ws[i-1]))return [i-1,2];
  return null;
}
function fpGroupSpan(p,i){
  const es=fpEsJoin(p,i); if(es)return es;
  if(!FP_GROUP_UNIT)return [i,1];
  const g=fpGroupOf(p,i);
  const vv=CH[p.pi].v[p.vi],n=(vv[1]||[]).length;
  if(!g)return [i,1];
  return [g.i,Math.min(g.n,n-g.i)];
}
/* every unit once, by its first word */
function fpAnchors(p){
  const vv=CH[p.pi].v[p.vi],toks=vv[1]||[],out=[];
  let i=0;
  while(i<toks.length){const sp=fpGroupSpan(p,i);out.push(sp[0]);i=sp[0]+sp[1];}
  return out;
}
/* The booklet may give אֶת its own line ("די") and the next word another, or
   it may already treat the two as one. Either way the unit's answer is every
   group it covers, each taken once, in order. */
function fpUnitTeitch(p,gs,n){
  if(n<=1)return fpTeitchFor(p,gs);
  const pk=CH[p.pi],vv=pk.v[p.vi],toks=vv[1]||[];
  const seen={},ys=[],es=[],ph=[];
  for(let q=gs;q<gs+n&&q<toks.length;q++){
    ph.push(String(toks[q][0]));
    const g=fpTeitchFor(p,q);
    if(!g||!g.y||seen[g.y])continue;
    seen[g.y]=1; ys.push(g.y); es.push(g.e||"");
  }
  if(!ys.length)return null;
  const y=ys.join(" "), e=es.every(x=>x)?es.join(" "):"";
  return {y:y,e:e,t:(lang==="yi"?y:e),ph:ph.join(FP_MAQ),n:n};
}
/* --- the screen --- */
function fpWordState(R,key,i){const h=R&&R.h[key];return (h&&h[i])||null;}
/* Only pesukim the booklet answers completely, so "nobody can check this one"
   never happens. Sorted by how long the posuk is into FOUR buckets of equal
   size, shuffled inside each, and handed out 1-2-3-4-1-2-3-4: he meets a short
   one, a longer one and a long one in turn instead of climbing a ramp. */
function fpBuildPool(){
  if(fpPool&&fpPoolL===lang)return;
  if(!CH||!(TG||TGfail))return;
  if(lang!=="yi"&&!(TGEN||TGENfail)){loadTeitchEn();return;}
  fpPool=null; fpAt=0; fpOpen=-1;
  const out=[];
  CH.forEach((pk,pi)=>{
    if(FP_BOOKS.indexOf(pk.b)<0)return;
    (pk.v||[]).forEach((vv,vi)=>{
      const ws=vv[1]||[];
      if(ws.length<3)return;
      for(let q=0;q<ws.length;q++)if(!fpTrust(String(ws[q][2]||"")))return;
      const gs=tgOf(pk,vv);
      const cov={};
      /* A group whose teitch is BLANK does not cover its words. It used to:
         the test was truthiness, and a line of nothing but a space is truthy,
         so the posuk counted as complete and was served - and then the boy was
         asked a word the booklet has no answer for. Measured: EIGHT groups in
         the booklet carry nothing but an orphan nekuda - a bare dagesh, a lone
         cholom, a kamatz with a sof-posuk - import artifacts of i14's family.
         They are truthy, and they even survive a trim; only the program's own
         fpBare reduces them to nothing, which is what a boy could actually
         type. Invisible until the i25 repair admitted the parshios they sit in,
         and floor.js caught it in the same run: אחרי מות טז:כד, one unit of 1788
         on the Yiddish side. The section's own rule is to serve only pesukim
         the booklet answers completely. */
      if(gs)for(let q=0;q<gs.length;q++){
        const g=gs[q];if(!g||!fpBare(String(g[2]||"")).trim())continue;
        for(let z=g[0];z<g[0]+g[1]&&z<ws.length;z++)cov[z]=1;
      }
      let c=0;for(const z in cov)c++;
      if(c!==ws.length)return;
      /* HIS CALL, 2026-12-14: the English side serves only the pesukim it can
         answer completely. Everything above this line tests the YIDDISH
         booklet, which is the master; the English key TGEN is keyed off the
         Yiddish line and does not have every one of them. So a posuk could be
         complete in Yiddish and full of holes in English, and that is exactly
         what he met - he tapped צַו in 27:20, wrote "command", which is
         right, and was told "I can't check this one", because with no key the
         program never asked anybody at all.
         Measured: 524 of 1775 English units had no line, across 59 of the 161
         pesukim. Dropping those 59 leaves 102 and makes the English side
         answerable all the way through. Yiddish is untouched and keeps all
         161 - it has no blank lines anywhere. */
      if(lang!=="yi"&&gs){
        for(let q=0;q<gs.length;q++){
          const g=gs[q]; if(!g)continue;
          const y=String(g[2]||""); if(!fpBare(y).trim())continue;
          if(!fpBare(String((TGEN&&TGEN[y])||"")).trim())return;
        }
      }
      /* the booklet sometimes cuts one Yiddish word across two groups
         (un na / khdem). Neither half can be answered, so drop the posuk. */
      if(gs)for(let q=0;q+1<gs.length;q++){
        const a=gs[q],b=gs[q+1];
        if(!a||!b||!a[2]||!b[2])continue;
        if(a[0]+a[1]!==b[0])continue;
        if(FPCUT[fpLastTok(a[2])+"|"+fpFirstTok(b[2])])return;
      }
      /* 2026-12-21 those cut words were joined back in teitch.json (his board:
         "האָ ב גערעדט"), so the test above no longer sees them. These pesukim
         still have no answer key (wordkey.json), so they stay out exactly as
         before - the pool is unchanged. */
      if(FP_WASCUT[pk.p+"|"+vCh(pk,vv)+":"+vv[0]])return;
      let letters=0;
      ws.forEach(t=>{letters+=splitLetters(String(t[0])).length;});
      out.push({pi:pi,vi:vi,sc:ws.length*2+letters/ws.length,n:ws.length});
    });
  });
  out.sort((a,b)=>a.sc-b.sc);
  const quarter=Math.ceil(out.length/4);
  out.forEach((p,i)=>{p.lv=Math.min(4,Math.floor(i/quarter)+1);});
  shuffle(out);
  if(!out.length){fpPool=null;return;}   /* never cache an empty pool */
  fpPool=out;
  fpPoolL=lang;   /* so a switch of language rebuilds it, not reuses it */
}
const FP_WASCUT={};["אחרי מות|טז:יז", "אחרי מות|טז:כו", "אחרי מות|טז:כח", "אחרי מות|יח:ז", "אחרי מות|יח:יא", "במדבר|ב:יב", "במדבר|ג:כח", "במדבר|ד:ו", "בהעלותך|ח:טו", "בהעלותך|ט:ו", "בהעלותך|ט:ז", "בהעלותך|ט:יז", "בהעלותך|י:יט", "בהעלותך|יא:כג", "בהעלותך|יא:כו", "בהר|כה:ד", "בהר|כה:י", "בהר|כה:כג", "בהר|כה:לג", "בהר|כה:לד", "בהר|כה:מח", "בשלח|טו:טז", "בשלח|טז:לה", "בא|יא:א", "בא|יא:ח", "בא|יב:כב", "בא|יב:כט", "אמור|כד:יא", "קדושים|יט:יט", "נשא|ד:כו", "נשא|ד:מד", "נשא|ד:מח", "נשא|ה:יט", "נשא|ה:כ", "נשא|ו:ה", "נשא|ו:כ", "שלח|יג:לב", "שלח|יד:לד", "שלח|טו:לא", "וארא|ז:יז", "ויצא|כט:יב", "ויצא|לא:מו", "יתרו|יט:יג", "יתרו|כ:יט", "מקץ|מא:כח", "מקץ|מא:לא", "מקץ|מב:ב", "מקץ|מב:יד", "מקץ|מג:ח", "מקץ|מד:ד", "מקץ|מד:טז"].forEach(k=>{FP_WASCUT[k]=1;});
/* the joins the booklet makes mid-word, by the two halves it leaves behind */
const FPCUT={};
"גע|רעדט מילי|טער ני|שט הא|ט שטא|רבן ארויסגעגא|נגען פ|יין הא|ב טויז|נט געוו|ען זיינ|ען וו|עסטו הא|בן ווע|רט אויפהי|יבונג נא|כדעם בער|גל"
  .split(" ").forEach(x=>{FPCUT[x]=1;});
function fpBareTok(s){return String(s||"").replace(/[\u0591-\u05C7]/g,"").replace(/[()]/g," ").trim();}
function fpFirstTok(s){const a=fpBareTok(s).split(/\s+/);return a[0]||"";}
function fpLastTok(s){const a=fpBareTok(s).split(/\s+/);return a[a.length-1]||"";}
function fpDoneRec(){const R=fpRec();if(!R)return null;if(!R.done||typeof R.done!=="object")R.done={};return R.done;}
/* He is handed bucket 1, then 2, then 3, then 4, then 1 again. fpTurn is where
   the rotation stands; it is not his level and nothing unlocks. */
let fpTurn=1;
function fpPick(level,notKey){
  const R=fpRec(),dn=fpDoneRec();
  const by={1:[],2:[],3:[],4:[]},any=[];
  for(let q=0;q<fpPool.length;q++){
    const kk=fpKeyOf(fpPool[q]);
    if(kk===notKey)continue;
    if(fpSkipped[kk])continue;
    if(dn&&dn[kk])continue;
    any.push(q);
    (by[fpPool[q].lv]||any).push(q);
  }
  if(!any.length)return -1;
  for(let t=0;t<4;t++){
    const b=by[fpTurn];
    fpTurn=fpTurn===4?1:fpTurn+1;
    if(b&&b.length)return b[Math.floor(Math.random()*b.length)];
  }
  return any[Math.floor(Math.random()*any.length)];
}
function fpHere(){
  fpBuildPool();
  if(!fpPool||!fpPool.length)return null;
  const R=fpRec();
  if(R&&R.k){
    const i=fpPool.findIndex(p=>fpKeyOf(p)===R.k);
    if(i>=0){fpAt=i;return fpPool[i];}
  }
  let j=fpPick(1,null);
  if(j<0){fpSkipped={};j=fpPick(1,null);}
  if(j<0)j=0;
  fpAt=j;
  const nk0=fpKeyOf(fpPool[j]);
  fpWipe(nk0);                 /* he arrives at a clean posuk, always */
  if(R){R.k=nk0;queueSave();}
  return fpPool[j];
}
/* A posuk is wiped on the way OUT and again on the way IN. Wiping only on the
   way out covers one door: anything already in his record - left by an older
   build, by a session he closed mid-posuk, by any path that is not the skip
   button - came back wearing green boxes he never earned. Cleaning on arrival
   closes every door at once. The posuk he is in the middle of (R.k) is not an
   arrival, so a reload still finds his work waiting. What he typed is kept in a
   short log, because he asked for the guesses to be stored from day one. */
function fpWipe(key){
  const R=fpRec();if(!R)return;
  const h=R.h&&R.h[key];
  if(h){
    if(!R.log||!R.log.length)R.log=[];
    R.log.push({k:key,h:h,t:Date.now()});
    while(R.log.length>120)R.log.shift();
    delete R.h[key];
  }
  const dn=fpDoneRec(); if(dn)delete dn[key];
}
function fpGoPosuk(level,fromKey,wipe){
  if(wipe)fpWipe(fromKey);
  fpSkipped[fromKey]=1;
  let j=fpPick(level,fromKey);
  if(j<0){fpSkipped={};fpSkipped[fromKey]=1;j=fpPick(level,fromKey);}
  if(j<0)j=0;
  const R=fpRec();
  const nk=fpKeyOf(fpPool[j]);
  fpWipe(nk);                  /* and clean on the way in, not only on the way out */
  if(R){R.k=nk;queueSave();}
  fpAt=j;fpOpen=-1;fpWmode=false;fpClear();render();
}

function viewLearn(){
  /* i27, his call: בוי דעם פּסוק is posuk work and belongs next to the real
     thing, not on the games shelf with the others. GAMES STILL OWNS THE GAME -
     its rules, its board, its questions - only the room moved. It draws here,
     and its own back button lands back in this section without being taught
     to, because gameHead just clears gSel and re-renders whatever view is
     open, and that is now this one. */
  if(gSel==="pasuk"){ if(pasukOpen())return gamePasuk(); gSel=null; }
  host.appendChild(sectionBand(0));
  /* Two things live here - teitching a posuk and building one - and the build
     tile used to sit under the posuk he was teitching, in the way. The teachers
     asked (2026-12-21) for two squares first; each opens on its own. */
  if(fpRoom!=="tr"){
    const two=el("div","fpgtile fptwo");
    const t=el("button","gtile");t.type="button";
    const ic=el("div","gi");ic.style.background="linear-gradient(145deg,#4F7BFF,#2F4FD8)";
    const sv=svg(P_BOOK2);sv.setAttribute("fill","#fff");ic.appendChild(sv);t.appendChild(ic);
    t.appendChild(el("div","gt",lang==="yi"?"טייטש דעם פּסוק":"Translate the possuk"));
    t.appendChild(el("div","gs",lang==="yi"?"קלאַפּ אויף אַ וואָרט און שרייב וואָס עס מיינט.":"Tap a word and write what it means."));
    t.onclick=()=>{fpRoom="tr";render();try{window.scrollTo({top:0});}catch(e){}};
    two.appendChild(t);
    two.appendChild(pasukTile().firstChild);
    host.appendChild(two);
    return;
  }
  {const bk=el("button","drback","\u2039 "+(lang==="yi"?"צוריק":"Back"));bk.type="button";
   bk.style.margin="10px 0 0";bk.onclick=()=>{fpRoom=null;render();};host.appendChild(bk);}
  loadChumash();
  if(CHfail){failNote(host);return;}
  if(!CH){host.appendChild(el("div","note",lang==="yi"?"לאָדט…":"Loading…"));return;}
  const p=fpHere();
  if(WKfail)failNote(host);   /* without the word key, answers could be marked wrong that are right */
  if(!p){if(TGfail||(lang!=="yi"&&TGENfail)){failNote(host);return;}
    host.appendChild(el("div","note",lang==="yi"?"לאָדט…":"Loading…"));return;}
  const pk=CH[p.pi],vv=pk.v[p.vi],toks=vv[1]||[],key=fpKeyOf(p);
  const R=fpRec(), dn=fpDoneRec();
  const graded=dn&&dn[key];

  host.appendChild(el("div","note",pk.p+" · "+vCh(pk,vv)+":"+vv[0]));
  host.appendChild(el("div","fpq",tr().fpHow));

  const box=el("div","fpsk");
  /* once he has met the esnachta, the posuk is shown cut at it, so a posuk
     he divided is a posuk he then teitches (טעמים מפסיקים, Part 9) */
  if(typeof loadTrop==="function")loadTrop();
  const trCut=(typeof trPosukCut==="function")?trPosukCut(p):-1;
  toks.forEach((tok,i)=>{
    const an=fpAnchor(p,i);
    const ast=fpWordState(R,key,an);   /* the group's answer */
    const st=fpWordState(R,key,i);     /* this word's own pieces and shoresh */
    const info=fpInfo(tok);
    let cls="fpw";
    if(ast&&ast.m)cls+=" right";
    else if(fpSettled(ast))cls+=" done";
    else if(ast&&ast.wrong)cls+=" wrong";
    if(fpOpen===an&&!graded)cls+=" on";
    const w=el("span",cls);
    const show=nikOn?info.L:splitLetters(bareHe(info.t));
    show.forEach((ch,li)=>{w.appendChild(el("span",fpLetterCls(info,st,ast,li),ch));});
    if(!graded)w.onclick=()=>{if(fpOpen!==an){fpOpen=an;fpClear();}else{fpOpen=-1;fpClear();}render();};
    else w.style.cursor="default";
    box.appendChild(w);
    const es=fpEsJoin(p,i);
    if(i===trCut&&i<toks.length-1){box.appendChild(document.createTextNode(" "));
      const cutEl=el("span","trcut fpcut","\u2016");
      cutEl.title=lang==="yi"?"אֶתְנַחְתָּא — די צוויי העלפטן פון פסוק":"Esnachta - the two halves of the possuk";
      box.appendChild(cutEl);}
    box.appendChild(document.createTextNode(es&&es[0]===i?FP_MAQ:" "));
  });
  host.appendChild(box);

  const ancs=fpAnchors(p);
  let worked=0,allGreen=ancs.length>0;
  ancs.forEach(a=>{
    const stx=fpWordState(R,key,a);
    if(fpTouched(stx))worked++;
    if(!(stx&&stx.m))allGreen=false;
  });
  for(let i=0;i<toks.length&&!worked;i++)if(fpTouched(fpWordState(R,key,i)))worked++;

  const bar=el("div","fprow2");
  const addB=(txt,cls,fn)=>{const b=el("button",cls,txt);b.type="button";b.onclick=fn;bar.appendChild(b);return b;};
  if(!graded){
    /* Every group green, and the pieces still do not read as a sentence. So
       before he finishes, he is offered the whole posuk in one go - his idea,
       and it is worth more than any single word. */
    const Wst=(R&&R.h[key]&&R.h[key].W)||null;
    if(allGreen&&!(Wst&&Wst.m))addB(tr().fpWholeBtn,"btn small",()=>{
      fpOpen=-1;fpClear();fpWmode=true;render();});
    /* nothing grades itself - he says when he is finished */
    if(worked>0)addB(tr().fpGrade,"btn small",()=>{
      const r=fpScore(R,key,toks,ancs);
      const d=fpDoneRec(); if(d){d[key]=r;queueSave();}
      fpOpen=-1;fpClear();fpWmode=false;render();});
    addB(tr().fpOther,"btn ghost small",()=>fpGoPosuk(p.lv,key,true));
  }
  host.appendChild(bar);

  if(graded){
    const c=el("div","card");
    c.appendChild(el("div","fpdone",tr().fpWhole));
    const sc=el("div","fpscore");
    sc.appendChild(el("div","fpbig2",String(graded.s)));
    sc.appendChild(el("div","fpnote2",
      tr().fpScoreLine.replace("#1",String(graded.r)).replace("#2",String(graded.n))
        .replace("#3",String(graded.b))+(graded.x?(" · "+tr().fpExtra.replace("#4",String(graded.x))
        .replace("#5",String(graded.pc)).replace("#6",String(graded.ro))):"")
        +(graded.wh?(" · "+tr().fpWholeExtra.replace("#7",String(graded.wh))):"")));
    c.appendChild(sc);
    const gs2=tgOf(pk,vv)||[];
    const tl=el("div","fpteitch");
    tl.appendChild(el("div","lb2",tr().fpTheirs));
    gs2.forEach(g=>{
      if(!g||!g[2])return;
      const y=String(g[2]);
      const en=(TGEN&&TGEN[y])||"";
      const line=el("div","fptrow");
      const ws2=[];
      for(let z=g[0];z<g[0]+g[1]&&z<toks.length;z++)ws2.push(String(toks[z][0]));
      line.appendChild(el("span","he",ws2.join(" ")));
      /* an untranslated line shows nothing here rather than Yiddish */
      line.appendChild(el("span","tr2",lang==="yi"?y:(en||"\u2014")));
      tl.appendChild(line);
    });
    c.appendChild(tl);
    const row=el("div","row");row.style.marginTop="10px";
    const nb=el("button","btn",tr().fpNextP);nb.type="button";
    nb.onclick=()=>fpGoPosuk(p.lv,key,true);row.appendChild(nb);
    const ab=el("button","btn ghost",tr().fpAgain);ab.type="button";
    ab.onclick=()=>{fpWipe(key);queueSave();fpOpen=-1;fpClear();render();};row.appendChild(ab);
    c.appendChild(row);
    host.appendChild(c);
    return;                     /* no word panel once it is graded */
  }
  if(fpWmode)host.appendChild(fpWholePanel(p,key,toks));
  else if(fpOpen>=0&&fpOpen<toks.length)host.appendChild(fpPanel(p,key,fpOpen));
}
/* The games shelf drew this tile for years; it is the same tile, in its new
   room. It keeps the lock it always had - a boy still sees what he is working
   toward rather than an empty space - and the lock wording is the shelf's own
   strings, not a second copy that could drift from it. */
let fpRoom=null;   /* null: the two squares; "tr": teitching a posuk */
const P_BOOK2="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 014 17.5zM13 4h5.5c.8 0 1.5.7 1.5 1.5v12c0 .8-.7 1.5-1.5 1.5H13z";
function pasukTile(){
  const open=pasukOpen();
  const wrap=el("div","fpgtile");
  const t=el("button","gtile"+(open?"":" locked"));t.type="button";
  const ic=el("div","gi");
  ic.style.background="linear-gradient(145deg,#FFB03A,#E0553B)";
  const sv=svg(open?P_SCROLL:P_LOCK);sv.setAttribute("fill","#fff");ic.appendChild(sv);
  t.appendChild(ic);
  t.appendChild(el("div","gt",tr().gPasuk));
  t.appendChild(el("div","gs",splitLines(open?tr().gPasukT:tr().gLock)));
  if(!open){
    const c=pCount();
    const need=el("div","gneed");
    need.innerHTML=tr().gLockHow
      .replace("{w}","<b>"+PGATE.words+"</b>")
      .replace("{r}","<b>"+PGATE.roots+"</b>")
      .replace("{a}","<b>"+PGATE.affix+"</b>");
    t.appendChild(need);
    const now=el("div","gneed");
    now.textContent=tr().gLockNow
      .replace("{w}",c.words).replace("{r}",c.roots).replace("{a}",c.affix);
    t.appendChild(now);
    t.onclick=()=>{sBad();};
  }else{
    const best=gBest("pasuk");
    if(best)t.appendChild(el("div","gb",tr().gBest+": "+best));
    t.onclick=()=>{gSel="pasuk";G=null;sStart();render();};
  }
  wrap.appendChild(t);
  return wrap;
}
/* The whole posuk, written out in his own words. The pieces he has already
   earned do not string together on their own, so this is where it becomes a
   sentence. Nobody can match a free sentence letter for letter, so the local
   check is only a first pass and Claude is what really reads it. */
let fpWmode=false;
function fpWholePanel(p,key,toks){
  const pk=CH[p.pi],vv=pk.v[p.vi];
  const R=fpRec();
  const c=el("div","card");
  c.appendChild(el("div","fpq",tr().fpWholeQ));
  const gs2=tgOf(pk,vv)||[];
  let theirs="",wy="",we="";   /* either goes null if any line lacks English */
  gs2.forEach(g=>{
    if(!g||!g[2])return;
    const y=String(g[2]);
    const en=(TGEN&&TGEN[y])||"";
    wy+=(wy?" ":"")+y; if(we!==null)we=en?((we?we+" ":"")+en):null;
    const t1=(lang==="yi"?y:en);
    if(theirs!==null)theirs=t1?((theirs?theirs+" ":"")+t1):null;
  });
  const Wst=(R&&R.h[key]&&R.h[key].W)||null;
  const done=(good,byClaude)=>{
    if(good&&rec&&!rec.guest)rec.pts+=25;
    if(R){ if(!R.h[key])R.h[key]={};
      R.h[key].W={t:fpTyped,m:good?1:0,b:theirs,c:byClaude?1:0}; queueSave(); }
    fpResult={kind:"whole",ok:good,byClaude:byClaude,mine:fpTyped,theirs:theirs};
    if(good)fpTyped="";
    render();
  };
  const asking=!!(fpResult&&fpResult.asking);
  const got=!!(Wst&&Wst.m);
  if(got){
    if(fpResult)c.appendChild(fpSay(fpResult));
    const row=el("div","row");row.style.marginTop="8px";
    const bk=el("button","btn",tr().fpBack);bk.type="button";
    bk.onclick=()=>{fpWmode=false;fpClear();render();};row.appendChild(bk);
    c.appendChild(row);
    return c;
  }
  if(!asking){
    const inp=document.createElement("input");
    inp.type="text";inp.className="fpin";inp.value=fpTyped;
    inp.setAttribute("dir",lang==="yi"?"rtl":"ltr");
    inp.placeholder=lang==="yi"?"שרייב דאָ":"type here";
    inp.oninput=()=>{fpTyped=inp.value;};
    const go=()=>{
      const t=String(fpTyped||"").trim();
      if(!t){fpResult={kind:"empty",empty:true};render();return;}
      if(fpJudge(t,theirs)||fpWKWhole(p,t)){done(true,false);return;}
      if(!String(theirs||"").trim()){done(false,false);return;}
      if(fpAskable2()){
        const seq=++FPASKSEQ;
        fpResult={kind:"asking",asking:true,mine:t,theirs:theirs};render();
        const posuk=(vv[1]||[]).map(x=>String(x[0])).join(" ");
        fpAskClaude(posuk,posuk,theirs,t,null,{y:wy,e:we||""}).then(v=>{
          if(seq!==FPASKSEQ||!fpWmode)return; done(v===true,true);
        }).catch(()=>{if(seq!==FPASKSEQ||!fpWmode)return;done(false,true);});
        return;
      }
      done(false,false);
    };
    inp.onkeydown=(e)=>{if(e.key==="Enter"){fpTyped=inp.value;go();}};
    c.appendChild(inp);
    c.appendChild(fpKeyboard(inp));
    const row=el("div","row");row.style.marginTop="8px";
    const b=el("button","btn",tr().check);b.type="button";
    b.onclick=()=>{fpTyped=inp.value;go();};row.appendChild(b);
    const bk=el("button","btn ghost",tr().fpBack);bk.type="button";
    bk.onclick=()=>{fpWmode=false;fpClear();render();};row.appendChild(bk);
    c.appendChild(row);
  }
  if(fpResult)c.appendChild(fpSay(fpResult));
  return c;
}
/* up to 100 for the words themselves, extra on top for pieces and shoroshim */
function fpScore(R,key,toks,ancs){
  let right=0,pieces=0,roots=0;
  const list=ancs&&ancs.length?ancs:toks.map((t,q)=>q);
  list.forEach(q=>{const st=fpWordState(R,key,q);if(st&&st.m)right++;});
  for(let q=0;q<toks.length;q++){
    const st=fpWordState(R,key,q);if(!st)continue;
    if(st.r)roots++;
    if(st.p)for(const kk in st.p)if(st.p[kk]&&st.p[kk].m)pieces++;
  }
  const n=list.length;
  const h=R&&R.h[key]&&R.h[key].W;       /* the whole posuk, written out */
  const wh=(h&&h.m)?25:0;
  const b=Math.round(100*right/n), x=pieces*5+roots*10;
  return {s:b+x+wh,b:b,x:x,r:right,n:n,pc:pieces,ro:roots,wh:wh};
}
/* settled = he has finished with this word one way or another */
function fpSettled(st){return !!(st&&(st.m||st.shown||st.keep));}
/* Nothing locks, and a MISS is not an answer. Once he has it right, or has
   asked to be shown it, that question is over and he can still take the word
   apart; but a word he got wrong stays open for another try, however he left
   it. His words: "it's not letting me go back and try to retranslate a word
   I got wrong after I pressed next." */
function fpTransDone(st){return !!(st&&(st.m||st.shown||st.keep));}
/* "next" walks past words whose teitch is settled; he can still tap back */
function fpClosed(st){return fpTransDone(st);}
function fpTouched(st){
  if(!st)return false;
  if(fpSettled(st)||st.r||st.wrong)return true;
  if(st.p)for(const k in st.p)if(st.p[k]&&st.p[k].m)return true;
  return false;
}
/* every letter colour on the screen is one he earned */
function fpLetterCls(info,st,ast,li){
  if(st){
    if(st.p)for(const k in st.p){
      const q=st.p[k];if(!q||!q.m)continue;
      const a=k.split("-"),s=+a[0],e=+a[1];
      if(li>=s&&li<=e)return q.rl||info.cut[li]||"core";
    }
    /* Finding the שורש turns the שורש green AND NOTHING ELSE. His words,
       2026-12-10: "it should just give me the shoresh highlited, so i can
       also work on the other letters." It is the founding rule of this
       section too - a colour he has not answered for hands him the answer
       to the next question, so the אית"ן letter and the endings stay grey
       until he picks them and says what they mean. */
    if(st.r&&info.root&&info.root[li])return "r";
  }
  if(fpSettled(ast||st))return "core";
  return "";
}
function fpClear(){fpSel={};fpMode="teitch";fpTyped="";fpResult=null;}
/* fpSel is keyed "<word>:<letter>", because a group can hold more than one
   word and a piece never spans two of them. */
function fpSelList(){
  const o=[];
  for(const k in fpSel){const a=k.split(":");o.push([+a[0],+a[1]]);}
  o.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  return o;
}
function fpSelRun(){
  const l=fpSelList();
  if(!l.length)return null;
  const w=l[0][0];
  for(let i=0;i<l.length;i++)if(l[i][0]!==w)return null;
  for(let i=1;i<l.length;i++)if(l[i][1]!==l[i-1][1]+1)return null;
  return {w:w,s:l[0][1],e:l[l.length-1][1]};
}
/* the שורש letters do not touch each other, so that mode needs a looser read */
function fpSelRunAny(){
  const l=fpSelList();
  if(!l.length)return null;
  const w=l[0][0];
  for(let i=0;i<l.length;i++)if(l[i][0]!==w)return null;
  return {w:w,s:l[0][1],e:l[l.length-1][1]};
}

/* The one word he is on. No question, no chain: the letters are tiles he can
   tap to narrow down to a piece, and under them the box and the alef-beis are
   simply there. */
function fpPanel(p,key,i){
  const pk=CH[p.pi],vv=pk.v[p.vi],toks=vv[1]||[];
  const sp=fpGroupSpan(p,i), gs=sp[0], gn=sp[1];
  const R=fpRec();
  const st=fpWordState(R,key,gs);          /* the group's own answer */
  const c=el("div","card");
  const saveAt=(idx,f)=>{
    if(!R)return;
    if(!R.h[key])R.h[key]={};
    const o=R.h[key][idx]||(R.h[key][idx]={});
    f(o);queueSave();
  };
  const save=(f)=>saveAt(gs,f);
  const run=fpSelRun();
  const noMoreWordHint=!run&&fpTransDone(st)&&!fpResult;

  /* Every word of the booklet's group, letter by letter. A letter that carries
     a role - a shimush letter or an ending - is a piece on its own; tapping any
     other letter takes the body of the word, because that is the only other
     thing the program can check. Nothing he can tap is unanswerable. */
  const big=el("div","fpbig");
  for(let w=gs;w<gs+gn&&w<toks.length;w++){
    const info=fpInfo(toks[w]);
    const wst=fpWordState(R,key,w);
    if(w>gs)big.appendChild(el("span","fpgap",fpEsJoin(p,gs)?FP_MAQ:" "));
    info.L.forEach((ch,li)=>{
      let cls="fpl";
      if(fpSel[w+":"+li])cls+=" pick";
      const earned=fpLetterCls(info,wst,st,li);
      if(earned&&earned!=="core")cls+=" "+earned;
      const sEl=el("span",cls,ch);
      /* Every letter is his to tap. The old rule - a letter with a role picks
         itself, anything else grabs the whole body - was built to stop him
         picking something the program could not judge, and it stopped him
         picking things it CAN judge: the yud of וַיַּהַס, the נוּ of וִירַשְׁנוּ,
         the letters of a שורש. Picking is free now and the CHECK decides; where
         nothing can judge a pick it says so plainly instead of hiding it. */
      sEl.onclick=()=>{
        const k=w+":"+li;
        if(fpMode==="shoresh"){
          const mine=fpSelRunAny();
          if(mine&&mine.w!==w)fpSel={};
          if(fpSel[k])delete fpSel[k]; else fpSel[k]=1;
        }else{
          const run=fpSelRun();
          if(!run||run.w!==w){ fpSel={}; fpSel[k]=1; }
          else if(li===run.s-1||li===run.e+1){ fpSel[k]=1; }
          else if(li===run.s&&run.s!==run.e){ delete fpSel[k]; }
          else if(li===run.e&&run.s!==run.e){ delete fpSel[k]; }
          else if(li===run.s&&run.s===run.e){ fpSel={}; }
          else { fpSel={}; fpSel[k]=1; }
        }
        fpResult=null;fpTyped="";render();};
      big.appendChild(sEl);
    });
  }
  c.appendChild(big);
  c.appendChild(el("div","fphint",run?tr().fpPieceOn:tr().fpPieceHint));

  const row=el("div","row");row.style.marginTop="8px";
  const addBtn=(txt,cls,fn)=>{const b=el("button",cls||"btn",txt);b.type="button";b.onclick=fn;row.appendChild(b);return b;};

  const rootWord=(gn===1||(run&&run.w!==undefined))?(run?run.w:gs):gs;
  const rootInfo=fpInfo(toks[rootWord]);
  const rootSt=fpWordState(R,key,rootWord);

  if(fpMode==="shoresh"){
    c.insertBefore(el("div","fpq",tr().fpRootQ),big);
    addBtn(tr().check,"btn",()=>{
      const sel={};
      for(const k in fpSel){const a=k.split(":");if(+a[0]===rootWord)sel[+a[1]]=1;}
      const ok=fpSameSet(sel,rootInfo.root||{});
      mark([],ok,false,false);
      if(ok){ if(rec&&!rec.guest)rec.pts+=20; saveAt(rootWord,o=>{o.r=1;}); fpResult={kind:"root",ok:true}; fpSel={}; fpMode="teitch"; }
      else fpResult={kind:"root",ok:false};
      render();});
    addBtn(tr().fpBack,"btn ghost",()=>{fpMode="teitch";fpSel={};fpResult=null;render();});
  }else{
    const asking=!!(fpResult&&fpResult.asking);
    const resolved=fpResult&&(fpResult.ok||fpResult.kept);
    const noMoreWord=!run&&fpTransDone(st)&&!fpResult;
    if(!resolved&&!asking&&!noMoreWord){
      const inp=document.createElement("input");
      inp.type="text";inp.className="fpin";inp.value=fpTyped;
      inp.setAttribute("dir",lang==="yi"?"rtl":"ltr");
      inp.placeholder=lang==="yi"?"שרייב דאָ":"type here";
      inp.oninput=()=>{fpTyped=inp.value;};
      inp.onkeydown=(e)=>{if(e.key==="Enter"){fpTyped=inp.value;fpSubmit(p,key,gs,run,saveAt);}};
      c.appendChild(inp);
      c.appendChild(fpKeyboard(inp));
      addBtn(tr().check,"btn",()=>{fpTyped=inp.value;fpSubmit(p,key,gs,run,saveAt);});
    }
    if(run)addBtn(tr().fpBack,"btn ghost",()=>{fpSel={};fpResult=null;fpTyped="";render();});
    if(rootInfo.root&&!(rootSt&&rootSt.r))addBtn(tr().fpRootBtn,"btn ghost",()=>{fpMode="shoresh";fpSel={};fpResult=null;render();});
  }

  if(noMoreWordHint)c.appendChild(el("div","fphint",tr().fpAlready));
  addBtn(tr().fpNextW,"btn ghost",()=>{
    const ancs=fpAnchors(p);
    let at=ancs.indexOf(gs); if(at<0)at=0;
    let j=-1;
    for(let k=1;k<=ancs.length;k++){
      const cand=ancs[(at+k)%ancs.length];
      if(!fpClosed(fpWordState(R,key,cand))){j=cand;break;}
    }
    fpOpen=j>=0?j:-1;fpClear();render();});
  if(fpResult)c.appendChild(fpSay(fpResult));
  c.appendChild(row);
  return c;
}

/* The same, for a piece of a word. One function, so the sweep drives the real
   decision. "accept" settles it here; "ask" sends it out; "nokey" means
   nothing can judge it and the boy is told so. */
function fpLocalPiece(info,T,s,e,typed){
  let theirs="",skill=null,altPair=null,role=null,askOnly=false;
  const am=fpAffixRun(info,s,e);
  if(am){
    theirs=(lang==="yi"?am.a.yi:am.a.en)||"";
    altPair={y:am.a.yi||"",e:am.a.en||""};
    role=am.role;
    if(am.a.g==="pre"&&role==="s"&&AFXMERGE[am.a.k])skill=AFXMERGE[am.a.k];
    const confirmed=(role==="s"&&info.cut[s]==="s")
                  ||(role==="a"&&info.eit&&info.eit[s])
                  ||(role==="x"&&info.cut[e]==="k");
    askOnly=!confirmed||!!am.amb;   /* a longer ending swallows this one */
  }else{
    let isCore=true;
    for(let k=s;k<=e;k++)if(info.cut[k])isCore=false;
    for(let k=0;k<info.L.length;k++)if(!info.cut[k]&&(k<s||k>e))isCore=false;
    if(isCore&&T){theirs=T.t;altPair={y:T.y,e:T.e,ph:T.ph,n:T.n};}
  }
  let ok=false,nearOnly=false;
  if(theirs&&!askOnly){
    if(am){const r=fpMatchAffix(typed,theirs); ok=(r==="exact"); nearOnly=(r==="near");}
    /* the body of the word, but the booklet's line covers more words than this
       one - the same rule the whole word gets */
    else if(T&&T.n>1)ok=fpWholeLine(typed,theirs);
    else ok=fpJudge(typed,theirs);
  }
  return {v:ok?"accept":(theirs?"ask":"nokey"),
          theirs:theirs,alt:altPair,role:role,askOnly:askOnly,am:am,skill:skill,
          nearOnly:nearOnly};
}
/* The verdict this page may reach ON ITS OWN, with nobody else consulted.
   One function, so the sweep that hunts for a wrong answer being marked right
   exercises the real decision rather than a copy of it that can drift.
   "accept" settles it here; "ask" sends it out; "nokey" means nothing can
   judge it and the boy is told so. */
/* i45, his ruling: the booklet is a REFERENCE, not an answer key. His words:
   "each word has it's own teitch, but when stringed together with other
   words, the teicth can be different... you should know that nefesh means
   soul, or zele, and if a boy writes that... as a teacher you would mark him
   correct." Both are true at once - the word has its own teitch, and the
   group's line is what those words mean strung together in that place.

   So where the key covers MORE words than he was asked about, the word's own
   teitch is a right answer too. 504 units of 1084 are in that shape.

   This only ever ADDS a way to be right. The booklet's line is still accepted
   exactly as before, and nothing that was accepted stops being accepted.

   A teitch still belongs to a place, so chSense comes first: where the parsha
   gives that word another sense, THAT is the word's teitch here and the bank's
   common one is not accepted. (שֵׁשׁ is זעקס where they are counting and לינען in
   the Mishkan; נֶפֶשׁ is מענטשן in שמות.)

   Only 131 of the 504 words are in the bank at all, and some of those carry a
   grammar note rather than a teitch ("A preposition: to, toward."), which
   simply never matches and costs nothing. The rest go to the second opinion,
   which is already asked the right question - it is told the line covers
   several words and to accept this word's share. Failing that he is shown the
   booklet and told plainly it could not be checked. This is not credit-
   anything: with no teitch to judge against, nothing is settled here. */
function fpOwnWord(p,gs,typed){
  const PK=CH[p.pi],toks=(PK.v[p.vi][1]||[]);
  if(!toks[gs])return false;
  const tk=chTok(toks[gs]);
  if(!tk||!tk.key||!tk.w)return false;
  const own=chSense(PK,tk,null)||((lang==="yi")?tk.w.yi:tk.w.en);
  if(!own||!String(own).trim())return false;
  if(!fpJudge(typed,own))return false;
  /* Containment is not equality - the same rule as seq 290, and this is where
     it bites hardest. fpMatch asks only whether the teitch's words are PRESENT,
     so without this a boy asked about אֹתוֹ, whose teitch is "him", was accepted
     for "they put him" - he had written the line, not the word. Measured: it
     turned 25 of partial.js's drop probes and 1 swap probe green on the
     Yiddish side, 55 and 5 on the English, which is the floor correctly
     refusing to move. He may add helper words freely; a CONTENT word the
     teitch does not carry means he said something else, and that goes out to
     the second opinion rather than being settled here.
     Comparing CONTENT words alone was not enough, and the reason is i47's
     again: the commonest of these teitchen are themselves helper words - נישט,
     אלע, צו איר - so "no extra content word" asked nothing at all, and "and
     the did not" was settled as right for לֹא. The key here is ONE word, and a
     word's share of the meaning is short by nature, so the answer must BE the
     teitch. He is not marked wrong for writing more: it goes out to the second
     opinion, which is i35's ruling - exact settles here, near goes out. */
  const ownW=fpBare(own).split(" ").filter(Boolean).map(fpSkel);
  const extra=fpBare(typed).split(" ").filter(Boolean).map(fpSkel)
    .filter(m=>!ownW.some(o=>fpNearW(m,o)));
  return extra.length===0;
}
function fpLocalWord(p,gs,typed){
  const sp=fpGroupSpan(p,gs);
  const T=fpUnitTeitch(p,sp[0],sp[1]);
  const theirs=T?T.t:"";
  if(!theirs)return {v:"nokey",T:T,theirs:""};
  const phrase=!!(T&&T.n>1);
  /* The booklet line can cover MORE words than the unit he was asked about -
     נֶפֶשׁ sits in a group teitched "זעל פון א". He is answering for one word
     and the only key we hold is for three. Nothing here can judge that, so a
     local miss must not come back as a red X: he typed זעלע, which is right
     for his word, and was told he was wrong. */
  const partial=!!(T&&T.n>sp[1]);
  const ok=phrase?(fpWholeLine(typed,theirs)||(partial&&fpOwnWord(p,sp[0],typed)))
                 :fpJudge(typed,theirs);
  return {v:ok?"accept":"ask",T:T,theirs:theirs,phrase:phrase,partial:partial};
}
/* What he wrote, checked against the booklet where the booklet has something
   to say. A right answer scores; a miss says so and leaves him free to try
   again, and the booklet's own line only appears if he asks for it. */
function fpSubmit(p,key,gs,run,saveAt){
  const typed=String(fpTyped||"").trim();
  if(!typed){fpResult={kind:"empty",empty:true};render();return;}

  if(run){
    const w=run.w,s=run.s,e=run.e,pkey=""+s+"-"+e;
    const info=fpInfo(CH[p.pi].v[p.vi][1][w]);
    const T=fpTeitchFor(p,w);
    /* What can judge this pick, in order of how much it is worth trusting:
       the chart, confirmed by the text or the bank -> judge it here;
       the chart alone -> a letter in the right place is not proof it is an
       affix (the ם of שָׁלוֹם is a root letter), so Claude reads it in context;
       the body of the word -> the booklet's teitch;
       nothing -> say so. Never a kind word with nothing behind it. */
    const LP=fpLocalPiece(info,T,s,e,typed);
    const theirs=LP.theirs, altPair=LP.alt, role=LP.role, askOnly=LP.askOnly,
          am=LP.am, skill=LP.skill;
    let ok=(LP.v==="accept"), nearOnly=LP.nearOnly, rootLetter=false, realPiece=false;
    /* the future-tense letter: it answers to WHO (I / you / he / we) as well
       as to what the chart says it is */
    if(!ok&&am&&am.role==="a"&&s===e){
      const who=fpEisAlts(info.L[s]);
      if((info.eit&&info.eit[s])||fpVerbish(p,w,info.L[s],s)){
        realPiece=true;
        if(fpHitAny(typed,who)||fpMatchAffix(typed,theirs)==="exact"){ok=true;nearOnly=false;}
      }
    }
    if(!ok&&am&&am.role==="x"&&askOnly&&!/^[וש]?(אני|אנכי|אנחנו|נחנו|אנו|אתם|אתן|אתה)$/.test(fpBare(String((CH[p.pi].v[p.vi][1][w]||[""])[0])))){
      const sa=String((lang==="yi"?am.a.yi:am.a.en)||"").split(/[\/,;]/).map(x=>x.replace(/\(.*?\)/g,"").trim()).filter(Boolean);
      /* confirmed by the ENGLISH key only: Yiddish זיי is both "they" and
         "them", so "זיי מאכן קלאגן" would vouch for the plural ם of מַלִּינִים */
      const enA=String(am.a.en||"").split(/[\/,;]/).map(x=>x.replace(/\(.*?\)/g,"").trim()).filter(Boolean);
      if(fpKeyHasEn(p,w,enA)){realPiece=true;if(fpHitAny(typed,sa)||fpMatchAffix(typed,theirs)==="exact"){ok=true;nearOnly=false;}}
      /* נוּ on a verb is "we" (זָכַרְנוּ, רָאִינוּ, וְיָרַשְׁנוּ), which the
         chart's "us / our" does not say: the word's own key decides */
      if(!ok&&am.a.k==="sr_nun"&&e===info.L.length-1&&fpKeyHasEn(p,w,["we"])){
        realPiece=true;
        if(fpHitAny(typed,lang==="yi"?["מיר"]:["we"])||fpMatchAffix(typed,theirs)==="exact"){ok=true;nearOnly=false;}
      }
      /* THE PLURAL וּ OF A FUTURE VERB. תְעוֹנֵנוּ ("be fortune tellers") was
         refused: its key names no "you", and the posuk's markings leave the
         וּ unmarked, while תֹאכְלוּ two words before it was accepted. A word
         whose front letter is a real future letter (checked the same way the
         א-י-ת-נ letter itself is) and which ends in a shuruk is the plural:
         ת...וּ is "you" (איר), י...וּ is "they" (זיי). Moses, 2026-12-17. */
      if(!ok&&am.a.k==="sr_vav"&&e===info.L.length-1){
        let s0=0;const cc=fpCleanCut(info);while(s0<info.L.length&&cc[s0]==="s")s0++;
        const f0=fpBare(info.L[s0]||"").charAt(0);
        if((f0==="ת"||f0==="י")&&s0<e-1&&((info.eit&&info.eit[s0])||fpVerbish(p,w,info.L[s0],s0))){
          realPiece=true;
          const who=f0==="ת"?(lang==="yi"?["איר"]:["you","you plural","ye"]):(lang==="yi"?["זיי"]:["they"]);
          if(fpHitAny(typed,who)||fpMatchAffix(typed,theirs)==="exact"){ok=true;nearOnly=false;}
        }
      }
    }
    if(!ok&&am&&askOnly){
      /* the chart says this could be a prefix or an ending. The posuk's own
         markings say whether it is one HERE: if so, judge it as one; if the
         letter belongs to the word itself, say exactly that. */
      const cc0=fpCleanCut(info);
      const isAff=(am.role==="s"&&cc0[s]==="s")||(am.role==="x"&&cc0[e]==="k")
                ||(am.role==="a"&&info.eit&&info.eit[s])||realPiece;
      if(isAff){const r0=fpMatchAffix(typed,theirs);ok=(r0==="exact");nearOnly=(r0==="near");}
      else rootLetter=true;
    }
    if(!ok&&fpWKPiece(p,w,info,s,e,typed)){ok=true;nearOnly=false;rootLetter=false;}
    /* a few letters out of the middle of the word itself mean nothing alone */
    let partCore=false;
    if(!ok&&!am){let allIn=true,anyOut=false;const cc=fpCleanCut(info);
      for(let k=s;k<=e;k++)if(cc[k])allIn=false;
      for(let k=0;k<info.L.length;k++)if(!cc[k]&&(k<s||k>e))anyOut=true;
      partCore=allIn&&anyOut;}
    const awardPart=(good,byClaude,ran)=>{
      /* nobody judged it: not right, not wrong - say so */
      /* A near-miss that the second opinion could not settle is the honest
         third answer, not a red X: he is shown the booklet and credited
         nothing. askOnly is left alone so the prompt shape stays right. */
      const kept=false;
      if(good){ mark(skill?[skill]:[],true,false,false); if(rec&&!rec.guest)rec.pts+=10; }
      saveAt(w,o=>{if(!o.p)o.p={};
        o.p[pkey]={t:typed,m:good?1:0,b:theirs||"",c:byClaude?1:0,rl:good?(role||""):""};});
      fpResult={kind:"part",ok:good,byClaude:byClaude,mine:typed,theirs:theirs,kept:kept,
        near:!good&&nearOnly,rootLetter:!good&&rootLetter,partCore:!good&&partCore};
      fpTyped="";fpSel={};render();
    };
    /* the plural וּ answers to WHO the future letter in front says it is:
       ת...וּ is "you", never "they"; י...וּ is "they", never "you" - the
       chart's own line names both, so it cannot settle this on its own */
    if(ok&&am&&am.a&&am.a.k==="sr_vav"&&e===info.L.length-1){
      let s0=0;const cc=fpCleanCut(info);while(s0<info.L.length&&cc[s0]==="s")s0++;
      const f0=fpBare(info.L[s0]||"").charAt(0);
      if((f0==="ת"||f0==="י")&&s0<e-1&&((info.eit&&info.eit[s0])||fpVerbish(p,w,info.L[s0],s0))){
        const you=["you","you plural","ye","איר"],they=["they","זיי"];
        if(f0==="ת"&&fpHitAny(typed,they)&&!fpHitAny(typed,you))ok=false;
        if(f0==="י"&&fpHitAny(typed,you)&&!fpHitAny(typed,they))ok=false;
        if(!ok){nearOnly=false;rootLetter=false;}
      }
    }
    if(ok){awardPart(true,false,false);return;}
    if(!theirs||rootLetter||nearOnly||partCore||FPSAMPLE_OFF||!(FPSAMPLE||(!FPSAMPLE_SET&&FPSAMPLE_P))){awardPart(false,false,true);return;}
    const piece=info.L.slice(s,e+1).join("");
    fpSecondOpinion(p,w,key,typed,theirs,awardPart,piece,altPair,askOnly);
    return;
  }else{
    const L=fpLocalWord(p,gs,typed);
    const T=L.T, theirs=L.theirs, checkable=!!theirs, partial=L.partial;
    let ok=(L.v==="accept");
    if(!ok){const sp0=fpGroupSpan(p,gs);if(fpWKUnit(p,sp0[0],sp0[1],typed))ok=true;}
    const awardWord=(good,byClaude,ran)=>{
      if(good){ mark([],true,false,false); if(rec&&!rec.guest)rec.pts+=10; }
      /* no key, or a key for more words than he was asked about, and nobody
         could settle it -> the honest third answer, not wrong.
         His finding, 2026-12-14, with screenshots of right answers marked
         wrong. The third parameter is `ran` - did the second opinion actually
         come back with a verdict - and this line ignored it, while the piece
         path beside it uses it. So whenever a booklet key EXISTED and covered
         exactly his word, a boy whose answer nobody could judge was written
         down as wrong: the local matcher had already failed, the second
         opinion had not run, and nothing in the program had formed an opinion
         at all. A key existing is not the same as the answer being checked.
         Now: wrong only when somebody actually judged it. */
      /* never "I can't check this one" any more - the key always answers */
      const kept=false;
      saveAt(gs,o=>{o.t=typed;o.m=good?1:0;if(theirs)o.b=theirs;if(byClaude)o.c=1;
               if(kept)o.keep=1; else if(good)o.wrong=0; else o.wrong=1;});
      fpResult={kind:"word",ok:good,byClaude:byClaude,mine:typed,theirs:theirs,kept:kept};
      fpTyped="";render();
    };
    if(ok){awardWord(true,false,false);return;}
    if(theirs&&!FPSAMPLE_OFF&&(FPSAMPLE||(!FPSAMPLE_SET&&FPSAMPLE_P))){fpSecondOpinion(p,gs,key,typed,theirs,awardWord,null,
      T?{y:T.y,e:T.e,ph:T.ph,n:T.n,word:String(CH[p.pi].v[p.vi][1][gs][0])}:null);return;}
    awardWord(false,false,true);
    return;
  }
}
/* Ask, and put the answer where he left it. He may have moved on while we were
   waiting, so the reply is dropped unless he is still on the same word with the
   same thing written. */
function fpSecondOpinion(p,i,key,typed,theirs,done,piece,alt,candidate){
  /* Guard on the panel that is OPEN, not on the word index. A piece belongs to
     a word, and the open panel is the unit's anchor - for an אֶת pair the two
     are different numbers, so comparing to the word index threw away the
     answer to a question the boy was still looking at. */
  const seq=++FPASKSEQ, atWord=fpOpen, atKey=key;
  fpResult={kind:"asking",asking:true,mine:typed,theirs:theirs};
  render();
  const pk=CH[p.pi],vv=pk.v[p.vi];
  const posuk=(vv[1]||[]).map(t=>String(t[0])).join(" ");
  const word=String(vv[1][i][0]);
  fpSampleReady().then(ready=>{
    if(seq!==FPASKSEQ||fpOpen!==atWord)return null;
    if(!ready){done(false,false,false);return null;}
    return fpAskClaude(posuk,word,theirs,typed,piece,alt,candidate).then(v=>{
      if(seq!==FPASKSEQ||fpOpen!==atWord||fpKeyOf(fpPool[fpAt])!==atKey)return;
      /* fpAskClaude answers true, false, OR NULL - null when sampling is not
         granted, when there is no key to judge against, when the reply is not
         a yes or a no, or when the call throws. v===true turned every one of
         those nulls into FALSE, and it passed byClaude=true with it, which
         switches off the "kept" path - so a boy whose answer nobody could
         check was shown a red X and told he was wrong. That is the rule this
         program exists to keep, broken in one expression.
         Three outcomes, not two: yes, no, and I cannot check this one. */
      if(v===true){done(true,true,true);return;}
      if(v===false){done(false,true,true);return;}
      done(false,false,false);
    });
  }).catch(()=>{
    if(seq!==FPASKSEQ||fpOpen!==atWord)return;
    done(false,false,false);
  });
}
/* A short verdict, and his line. The booklet's line is only here once he has
   asked to see it. */
function fpSay(r){
  const w=el("div","fppair");
  if(r.kind==="root"){
    w.appendChild(el("div","fpmsg "+(r.ok?"ok":"bad"),r.ok?tr().fpYes:tr().fpNotIt));
    return w;
  }
  if(r.empty){w.appendChild(el("div","fpmsg no",tr().fpEmpty));return w;}
  if(r.asking){w.appendChild(el("div","fpmsg no",tr().fpChecking));return w;}
  if(r.ok&&r.kind==="whole")w.appendChild(el("div","fpmsg ok",tr().fpWholeOk));
  else if(r.ok)w.appendChild(el("div","fpmsg ok",r.byClaude?tr().fpAlsoGood:tr().fpYes));
  else if(r.near)w.appendChild(el("div","fpmsg no",lang==="yi"?"כמעט! קוק איבער ווי דו האָסט עס געשריבן.":"Almost! Check the spelling."));
  else if(r.partCore)w.appendChild(el("div","fpmsg bad",lang==="yi"?"די אותיות זיינען נאָר אַ שטיקל פונעם וואָרט אַליין - קלייב דעם גאַנצן וואָרט, אָדער אַ תחילית אָדער אַ סופית.":"These letters are only part of the word itself - pick the whole word, or a prefix or an ending."));
  else if(r.rootLetter)w.appendChild(el("div","fpmsg bad",lang==="yi"?"נישט דאָ - דער אות געהערט דאָ צום וואָרט אַליין.":"Not here - this letter belongs to the word itself."));
  else w.appendChild(el("div","fpmsg bad",tr().fpNotIt));
  /* the teitch itself waits until he has worked the whole posuk */
  const r1=el("div","fprow");r1.appendChild(el("span","lb",tr().fpMine));
  r1.appendChild(el("span","vl",r.mine||"—"));w.appendChild(r1);
  return w;
}
const FP_ALEF=["א","ב","ג","ד","ה","ו","ז","ח","ט","י","כ","ך","ל","מ","ם","נ","ן",
  "ס","ע","פ","ף","צ","ץ","ק","ר","ש","ת"];
const FP_LATIN="abcdefghijklmnopqrstuvwxyz".split("");
function fpKeyboard(inp){
  const heb=(lang==="yi");
  const g=el("div","fpkb"+(heb?"":" lat"));
  (heb?FP_ALEF:FP_LATIN).forEach(ch=>{
    const b=el("button",null,ch);b.type="button";
    b.onclick=()=>{inp.value+=ch;fpTyped=inp.value;};
    g.appendChild(b);
  });
  const sp=el("button","wide",heb?"ספּעיס":"space");sp.type="button";
  sp.onclick=()=>{inp.value+=" ";fpTyped=inp.value;};g.appendChild(sp);
  const bs=el("button","wide",heb?"באַקספּעיס":"backspace");bs.type="button";
  bs.onclick=()=>{inp.value=inp.value.slice(0,-1);fpTyped=inp.value;};g.appendChild(bs);
  return g;
}
/* its own teitch where we have one, otherwise the teitch of the word it is
   built on, which the dotted line under it already announces. The word's own
   entry says the whole thing; a teitch borrowed from the word underneath still
   needs its שימוש letters said out loud. */
function tokTeitch(pk,tk,hit){
  const w=tk.w;
  if(hit===undefined)hit=chFind(tk);
  let t=chSense(pk,tk,hit)||"",borrowed=false;
  if(!tk.key){const cw=chWhole(tk);if(cw)t=cw;}
  if(t){borrowed=!tk.key&&!chWhole(tk);}
  else if(tk.key)t=(lang==="yi"?(w.tt||w.yi):(w.te||w.en))||"";
  /* hit.base means the match was the word underneath, not this word - only
     then does the letter in front still have to be said */
  else if(hit){
    t=pluralSay(tk,hit.w)||(lang==="yi"?hit.w.yi:hit.w.en)||"";
    borrowed=!!hit.base;}
  else{
    t=chGloss(chExtra(tk));borrowed=!!t;
    if(!t){const bk=chBank(tk);if(bk){t=bk.t;borrowed=bk.pre;}}
  }
  return withPre(tk,t,borrowed);
}
/* `here` is the teitch of this word in the posuk he is looking at. The card
   used to print the dictionary line regardless, so וַיִּתֵּן said
   "ער האָט געשטעלט" while the posuk right above it said "געגעבן" - two
   answers to one question. The posuk wins; the dictionary line is for when
   the posuk has nothing to say. */
function wordCard(key,here){
  const w=W[key],c=el("div","card");
  const big=el("div","bigword");big.appendChild(wordSpans(w,roleArr(w)));c.appendChild(big);
  const facts=el("div","facts");
  const add=(k,v,cls)=>{const f=el("div","fact"+(cls?" "+cls:""));f.appendChild(el("div","k",k));f.appendChild(el("div","v",v));facts.appendChild(f);};
  /* these four labels were hard-typed in Hebrew, so the English side of the
     word card came out half and half */
  if(w.sh)add(tr().shoresh,shTxt(w.sh),"k-root");
  if(w.b)add(lang==="yi"?"בנין":"Binyan",w.b);
  if(w.g)add(w.b?(lang==="yi"?"גוף וזמן":"Person & tense")
               :(lang==="yi"?"דקדוק":"Grammar"),w.g);
  c.appendChild(facts);
  if(w.lh)c.appendChild(el("div","lhbox",w.lh));
  const long=lang==="yi"?w.yi:w.en, short=lang==="yi"?w.tt:w.te;
  if(here){
    const h=el("div","help "+lang);
    h.appendChild(teitchSpans(here,{w:w,roles:roleArr(w)}));
    c.appendChild(h);
  }
  else if(long||short)c.appendChild(el("div","help "+lang,long||short));
  return c;
}

