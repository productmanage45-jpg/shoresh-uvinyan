"use strict";
/* ---------- VIEW 4: rules ---------- */
const RULES=[
 {h:'אוֹתִיּוֹת הַשִּׁמּוּשׁ — מֹשֶׁה וְכָלֵב',yh:'די אותיות השימוש — משה וכלב',eh:"The שימוש letters — מֹשֶׁה וְכָלֵב",
  b:'זיבן אותיות קענען זיך צולייגן פאָרנט צו אַ וואָרט, און זיי זיינען נישט פונעם שורש: מ׳ שׁ׳ ה׳ ו׳ כ׳ ל׳ ב׳.  מ׳ מיינט פון — אָבער נישט תמיד; זע דעם קומענדיגן כלל.  שׁ׳ מיינט אַז.  ה׳ מיינט די אָדער דער — אָדער עס פרעגט אַ פראַגע.  ו׳ מיינט און.  כ׳ מיינט אַזוי ווי.  ל׳ מיינט צו אָדער פאַר.  ב׳ מיינט אין אָדער מיט.',
  eb:"Seven letters can be added to the front of a word and are not part of the shoresh: מ שׁ ה ו כ ל ב. מ means from — but not always; see the next rule. שׁ means that. ה is the, or a question. ו means and. כ means like. ל means to or for. ב means in or with."},
 {h:'אֵימָתַי מ׳ מַשְׁמָעָהּ „מִן“',yh:'ווען מיינט אַ מ׳ פאָרנט „פון“',eh:"When a מ at the front means from",
  b:'אַ מ׳ פאָרנט מיינט נישט תמיד „פון“. דאָ זיינען די צוויי פאַלן וואו יאָ:\n— אַ מ׳ מיט אַ חיריק, און אַ דגש אין דער אות נאָך איר: מִמִּצְרַיִם — פון מצרים.\n— אַ מ׳ מיט אַ צירי, און די אות נאָך איר איז איינע פון א ה ח ע ר אָן אַ דגש: מֵאֶרֶץ — פון דער ערד.\nאין אַלע אַנדערע פאַלן מיינט די מ׳ פאָרנט נישט „פון“.',
  eb:"A מ at the front does not always mean from. These are the two cases where it does:\n— a מ with a חיריק, and a דגש in the letter after it: מִמִּצְרַיִם — from Mitzrayim.\n— a מ with a צירי, and the letter after it is one of א ה ח ע ר with no דגש: מֵאֶרֶץ — from the land.\nIn every other case a מ at the front does not mean from."},
 {h:'אֲבָל לֹא כָּל ב׳ אוֹ מ׳ הִיא אוֹת שִׁמּוּשׁ',yh:'נישט יעדער ב׳ אָדער מ׳ איז אַן אות השימוש',eh:"But not every ב or מ is a שימוש letter",
  b:'בֹּקֶר, בֵּין, מַיִם, מָקוֹם, לַיְלָה, כֵּן — ביי זיי אַלע געהערט די ערשטע אות צום וואָרט אַליין.  דער פּרואוו איז גרינג: נעם אַראָפּ די אות.  אויב וואָס עס בלייבט איז נישט קיין וואָרט, איז זי קיין מאָל נישט געווען קיין אות השימוש.',
  eb:"בֹּקֶר, בֵּין, מַיִם, מָקוֹם, לַיְלָה, כֵּן — in all of them the first letter belongs to the word itself. The test: take the letter off. If what is left is not a word, it was never a שימוש letter."},
 {h:'אַרְבַּע צוּרוֹת שֶׁל וָי"ו הַחִבּוּר',yh:'פיר פאָרעמען פון ו׳ החיבור',eh:"The four shapes of וָי\"ו הַחִבּוּר",
  b:'וְ — דער געוויינטלעכער (וְאֵת, וְחֹשֶׁךְ).  וּ — פאַר אַן אות פון בּוּמַ"ף, אָדער פאַר אַן אות מיט אַ שוא (וּבֵין, וּלְמִקְוֵה).  וִ — פאַר אַ יו"ד מיט אַ שוא (וְ + יְהִי = וִיהִי).  וָ — ווען דער וואָרט האָט אַ גרויסן טראָפּ וואָס שטעלט אָפּ די רייד; דערפאַר איז עס וָבֹהוּ און נישט וּבֹהוּ.',
  eb:"וְ is the usual one (וְאֵת, וְחֹשֶׁךְ). וּ comes before a בומ\"ף letter or before a letter with a sheva (וּבֵין, וּלְמִקְוֵה). וִ comes before a י with a sheva (וְ + יְהִי = וִיהִי). וָ comes when the word carries a big trop that brings the sentence to a stop \u2014 that is why it is וָבֹהוּ and not וּבֹהוּ."},
 {h:'הֵ"א הַיְדִיעָה שֶׁנִּבְלְעָה',yh:'די ה׳ הידיעה וואָס פאַלט אַרויס',eh:"The swallowed הֵ\"א הַיְדִיעָה",
  b:'ווען אַ ב׳, כ׳ אָדער ל׳ קומט פאַר דער ה׳ פון „די“, פאַלט די ה׳ אַרויס, און איר נקודה גייט אַריבער אויף דער אות השימוש: לְ + הָאוֹר = לָאוֹר, לְ + הַחֹשֶׁךְ = לַחֹשֶׁךְ, לְ + הַיַּבָּשָׁה = לַיַּבָּשָׁה.  די ה׳ איז מער נישטאָ אויפן בלאַט.  דער איינציגער סימן וואָס בלייבט איז די נקודה אונטער דער ב׳, כ׳ אָדער ל׳ — אַ קמץ אָדער אַ פּתח, דאָרט וואו מען וואָלט געדאַרפט זען אַ שוא.',
  eb:"When ב, כ or ל comes in front of the ה of \"the\", the ה drops out and its vowel moves onto the שימוש letter: לְ + הָאוֹר = לָאוֹר, בְּ + הַיּוֹם = בַּיּוֹם. The ה is gone from the page. The only sign left is the vowel that moved down onto the ב, כ or ל \u2014 a קמץ or a פתח where you would otherwise expect a שוא."},
 {h:'וָי"ו הַהִפּוּךְ',yh:'דער ו׳ ההיפוך — פון עתיד אויף עבר',eh:"The flipping וָי\"ו",
  b:'אַ ו׳ מיט אַ פּתח, און אַ דגש אין דער אות נאָך איר, דרייט איבער עתיד אויף עבר: יֹאמֶר → וַיֹּאמֶר.  יִקְרָא → וַיִּקְרָא.  דאָס איז נישט קיין ו׳ החיבור, און זי איז נישט פונעם שורש.',
  eb:"A ו with a patach, and a dagesh in the letter after it, turns future into past: יֹאמֶר → וַיֹּאמֶר, יִקְרָא → וַיִּקְרָא. It is the most common ו in Chumash."},
 {h:'שְׁתֵּי וָוִי"ן שֶׁל הִפּוּךְ',yh:'דער ו׳ ההיפוך דרייט אין ביידע וועגן',eh:"Two kinds of flipping וָי\"ו",
  b:'אַ ו׳ מיט אַ פּתח אויף אַ פּועל אין עתיד מאַכט אים עבר: יֹאמֶר → וַיֹּאמֶר.  און פאַרקערט: אַ ו׳ מיט אַ שוא אויף אַ פּועל אין עבר מאַכט אים עתיד: הָיָה → וְהָיָה.  ביידע זעען אויס ווי אַ ו׳ החיבור, און זיי זיינען עס נישט.',
  eb:"A ו with a patach on a future verb makes it past: יֹאמֶר → וַיֹּאמֶר. And the other way round: a ו with a sheva on a past verb makes it future: הָיָה → וְהָיָה."},
 {h:'כְּשֶׁאֵין שׁוּם אוֹת נוֹסֶפֶת',yh:'ווען עס איז נישטאָ קיין צוגעלייגטע אות',eh:"When there is no added letter at all",
  b:'כָּתַב · שָׁמַר · אָמַר · דִּבֵּר\nביי זיי אַלע איז נישטאָ קיין איין אות אויסער דעם שורש, און דאָס אַליין איז דער סימן: אַ וואָרט אָן קיין צוגעלייגטע אות איז תמיד עבר, גוף שלישי, זכר יחיד.\nדאָס איז די פּשוטע פאָרעם וואָס אַלץ ווערט דערפון געבויט, און אַזוי זאָגט מען איבער דעם פּועל ווען מען זוכט דעם שורש.\nנעם אָבער אַכט: כָּתְבָה און כָּתְבוּ זיינען אויך גוף שלישי אין עבר, אָבער זיי האָבן יאָ אַ צוגעלייגטע אות — אַ ה׳ אָדער אַ ו׳ — און זיי זיינען נישט זכר יחיד.',
  eb:"כָּתַב · שָׁמַר · אָמַר · דִּבֵּר\nIn each one there is not a single letter outside the shoresh, and that itself is the sign: a word with no added letter is always past, third person, masculine singular.\nThat is the plain form everything else is built from, and it is how you say a verb over when you are looking for the shoresh.\nBut watch: כָּתְבָה and כָּתְבוּ are also third person past, and they DO have an added letter — a ה or a ו — so they are not masculine singular."},
 /* This כלל used to try to say WHO each letter stands for, and it could not
    do it in four lines. י is גוף שלישי זכר, singular or plural off the ending;
    ת is the whole of גוף שני AND גוף שלישי נקבה, which is six forms of the
    ten; and two pairs are spelled alike, so only the פסוק separates them. The
    one place that already teaches all of it correctly is גוף און זמן, whose
    cards carry every form for five פעלים - including both תִּכְתֹּבְנָה twins.
    His call, 2026-12-11: split them by job. The meaning belongs to the cards.
    What belongs HERE is the one thing the cards never say - that the letter
    comes off when you are hunting the שורש. */
/* His ask, 2026-12-14: "the letters that fly away from a shoresh". Researched
   before it was written - the traditional weak letters are א ה ו י נ, and the
   split that matters to a boy hunting a שורש is that FOUR of them go missing
   and the א does not: it stays written and goes silent. So the rule teaches
   the four, names the א separately, and sits right after the rule about there
   being no added letter at all - the two halves of "the word does not look
   like its שורש". Every example checked against the chumash data. */
 {h:'אוֹתִיּוֹת שֶׁנּוֹפְלוֹת מִן הַשֹּׁרֶשׁ',yh:'אותיות וואָס פליען אַוועק',eh:"Letters that fly away from the shoresh",
  b:'אַ מאָל זעסטו נאָר צוויי אותיות פונעם שורש. איינע פון זיי איז אַוועקגעפלויגן.  די פיר אותיות וואָס פליען אַוועק זיינען י׳ ו׳ נ׳ ה׳ — זיי שרייבן זיך יונה. אַ יונה פליט, און אַזוי פליען זיי אויך אַוועק.\n— אַ י׳ פאָרנט פליט אַוועק: פון י-ש-ב ווערט וַיֵּשֶׁב, פון י-צ-א ווערט וַיֵּצֵא, פון י-ר-ד ווערט וַיֵּרֶד.\n— אַ ו׳ אין מיטן באַהאַלט זיך, און אַזוי אויך אַ י׳ אין מיטן: פון ק-ו-ם ווערט קָם, פון ב-ו-א ווערט בָּא, פון ש-י-ם ווערט שָׂם.\n— אַ נ׳ פאָרנט פליט אַוועק, און לאָזט איבער אַ דגש אין דער אות נאָך איר: פון נ-פ-ל ווערט יִפֹּל, פון נ-ג-ש ווערט וַיִּגַּשׁ, פון נ-ת-ן ווערט יִתֵּן.\n— אַ ה׳ צום סוף פליט אַוועק: פון ע-ש-ה ווערט עָשׂוּ, פון ב-נ-ה ווערט וַיִּבֶן, פון ר-א-ה ווערט וַיַּרְא.\nאַן א׳ איז נישט פון יונה. זי פליט נישט אַוועק — זי בלייבט געשריבן, נאָר מען הערט זי נישט: וַיֹּאמֶר, תֹּאכַל.\nצוויי פרשיות הייסן מיט אַזאַ וואָרט: וַיֵּצֵא — די י׳ פון י-צ-א איז אַוועק, און וַיִּגַּשׁ — די נ׳ פון נ-ג-ש זיצט אין דעם דגש.',
  eb:"Sometimes you see only two letters of the shoresh. One of them has flown away. The four letters that fly are י ו נ ה — they spell יונה, a dove. A dove flies, and so do they.\n— a י at the front flies away: י-ש-ב becomes וַיֵּשֶׁב, י-צ-א becomes וַיֵּצֵא, י-ר-ד becomes וַיֵּרֶד.\n— a ו in the middle hides, and so does a י in the middle: ק-ו-ם becomes קָם, ב-ו-א becomes בָּא, ש-י-ם becomes שָׂם.\n— a נ at the front flies away and leaves a דגש in the letter after it: נ-פ-ל becomes יִפֹּל, נ-ג-ש becomes וַיִּגַּשׁ, נ-ת-ן becomes יִתֵּן.\n— a ה at the end flies away: ע-ש-ה becomes עָשׂוּ, ב-נ-ה becomes וַיִּבֶן, ר-א-ה becomes וַיַּרְא.\nAn א is not one of the יונה letters. It does not fly away — it stays written, you just do not hear it: וַיֹּאמֶר, תֹּאכַל.\nTwo parshios are named with such a word: וַיֵּצֵא — the י of י-צ-א is gone, and וַיִּגַּשׁ — the נ of נ-ג-ש is sitting inside the דגש."},
 {h:'אוֹתִיּוֹת אית"ן',yh:'די אותיות אית"ן — נישט פונעם שורש',eh:"The אית\"ן letters — not part of the shoresh",
  b:'פיר אותיות — א׳ י׳ ת׳ נ׳ — קומען פאָרנט ביי אַ פּועל אין עתיד.\nזיי זיינען נישט פונעם שורש. ווען דו זוכסט דעם שורש, נעם זיי אַראָפּ.',
  eb:"Four letters — א י ת נ — come at the front of a verb in the future.\nThey are not part of the shoresh. When you are looking for the shoresh, take them off."},
 /* His klal, handed over ready on 2026-12-10. The heading is the word
    itself, loshon kodesh on both sides - his call, and there is nothing
    to translate: אֶת IS the name of the thing. yh is set rather than left
    out so it reads as a decision and not as the i3 omission.
    The body is written as lines, not as one run of sentences - it has
    bullets and worked examples, and the renderer keeps typed lines as
    they were typed. */
 {h:'אֶת',yh:'אֶת',eh:"אֶת",
  b:"אֶת האָט נישט קיין אייגענעם טייטש. עס איז אַ סימן.\nעס זאָגט דיר צוויי זאַכן:\n— דער וואָרט וואָס קומט נאָך אים איז דאָס וואָס מען טוט מיט אים.\n— דער וואָרט וואָס קומט נאָך אים איז אַ באַקאַנטער וואָרט: דער, די אָדער דעם — נישט „אַ“.\n\nדערפאַר ווערט אֶת אין טייטש דער, די אָדער דעם פון דעם קומענדיגן וואָרט.\nווען דער קומענדיגער וואָרט איז אַ נאָמען, האָט אֶת גאָרנישט קיין טייטש.\n\nקוק אָן:\nאָדָם כִּי יַקְרִיב מִכֶּם קָרְבָּן — נישטאָ קיין אֶת, ווייל עס איז אַ קרבן.\nוְאֵת קָרְבַּן הָעָם — דאָ איז יאָ אַן אֶת, ווייל עס איז דער קרבן פון דעם פאָלק.\n\nוְאֶת איז דער זעלבער אֶת מיט אַ ו׳ החיבור: און.\nאַ מאָל איז אֵת נישט קיין סימן נאָר אַ וואָרט וואָס מיינט „מיט“.\n\nדי נקודה אונטערן א׳:\nשטייט אֶת אַליין מיט זיין אייגענעם טראָפּ — אֵת מיט אַ צירי.\nאיז ער צוגעבונדן צום קומענדיגן וואָרט — אֶת מיט אַ סגול.\nבראשית א:א — אֵת הַשָּׁמַיִם.   בראשית א:ד — אֶת־הָאוֹר.",
  eb:"אֶת has no teitch of its own. It is a sign.\nIt tells you two things:\n— the word after it is the thing the action is being done to\n— the word after it is a known thing: the, not a\n\nThat is why in teitch אֶת becomes the der, di or dem of the word that follows it.\nWhen the next word is a name, אֶת gets no teitch at all.\n\nLook:\nאָדָם כִּי יַקְרִיב מִכֶּם קָרְבָּן — no אֶת, because it is a korban.\nוְאֵת קָרְבַּן הָעָם — here there is an אֶת, because it is the korban of the people.\n\nוְאֶת is the same אֶת with a ו׳ החיבור: and.\nSometimes אֵת is not a sign at all, but a word meaning with.\n\nThe nekuda under the א:\nאֶת standing alone with its own trup — אֵת, with a צירי.\nאֶת tied to the next word — אֶת, with a סגול.\nBereishis 1:1 — אֵת הַשָּׁמַיִם.   Bereishis 1:4 — אֶת־הָאוֹר."}
];
/* Eight tabs and a wall of level buttons is a lot to meet first. A boy gets
   three doors; the tabs are one tap behind them and unchanged for the melamed. */
/* i83: this used to restore itself from the stored "home" key, and that was
   half a pair. `view` beside it is `let view=0` and is written NOWHERE, so it
   resets on every load. A boy who left the home screen through a door stored
   home:false, came back with atHome false and view 0, and the dispatch opened
   whatever section sits at index 0 - דער פסוק - which is neither where he was
   nor home. Reproduced in both languages on 2026-12-14: out through the games
   door, reload, land in דער פסוק.
   His call: it opens on the home screen. So the pair is consistent again in
   the only honest way - NEITHER half is restored. Restoring both would be
   "resume where you were", a feature nobody asked for.
   The fourteen writes of that key went with it rather than being left
   write-only: a key nothing reads is a key somebody reads again one day, and
   then this comes straight back. */
let atHome=true;
/* A door on the home screen is a job, not a tab. While he is inside one, the
   way back to the home screen rides with him - the lesson bar's X when the
   job is a drill, and a plain bar at the top when it is not. */
let fromHome=false;
/* MY COPY: the first screen. Before, the program opened straight onto the
   home band (or, for a new boy, a section) and said nothing about what to do.
   Now it opens here: type your name, or tap it if you are already in, and
   see the leaderboard. Once he has picked, the rest of the visit is as it was. */
let welcomed=false;
function enterAs(r){if(G&&typeof gStop==="function")gStop();flushSave();sess=null;medQ.length=0;mq=null;mFit=false;dq=null;dFit=false;revPlan=null;
  welcomed=true;rec=r;if(!r.guest)lsSet("cur",r.id);
  atHome=true;subView=null;lessonOn=false;fromHome=false;gSel=null;
  render();try{window.scrollTo({top:0});}catch(e){}}
/* WEBSITE: the tutor signs in (Google, through Supabase), picks a student
   from the class list, and the student works under his name. Students have
   no password. Without Supabase settings the page runs in local demo mode. */
const AUTH=window.SHORESH_AUTH||{configured:false,isTutor:true,email:""};
let teacherOK=!AUTH.configured,welMsg="",authReady=!AUTH.configured;
if(AUTH.ready)AUTH.ready.then(()=>{teacherOK=!!AUTH.isTutor;authReady=true;try{render();}catch(e){}});
async function signOut(){
  if(stuSession()){
    /* his work goes up first, then this computer forgets him */
    flushSave();try{await saveChain;}catch(e){}
    await SHORESH_AUTH.studentLogout();return;
  }
  flushSave();welcomed=false;welMsg="";subView=null;lessonOn=false;
  if(G&&typeof gStop==="function")gStop();gSel=null;G=null;render();try{window.scrollTo({top:0});}catch(e){}}
/* the logo: the tree with the name under it, on the sign-in screens */
function wLogo(){
  const d=el("div","wellogo");
  const im=document.createElement("img");im.src="logo_tree.webp";im.alt="";im.width=150;im.height=150;
  d.appendChild(im);d.appendChild(el("div","wellogoname","שרש ובנין"));
  return d;
}
function wHero(t,sub){
  const top=el("div","welhero");
  top.appendChild(el("div","welt",t));
  if(sub)top.appendChild(el("div","wels",sub));
  return top;
}
function wordsLearned(l){let wm=0;Object.keys(l.skills||{}).forEach(k=>{
  if(k.indexOf("w_")===0&&l.skills[k]&&l.skills[k].m)wm++;});
  /* the words always match the level his teacher set: below it they count,
     and above it only what he earned himself counts */
  try{const t=CLASSLV[l.id]||l.tlv||{},T0=t[unlKey(VSETS)],T=(typeof T0==="number"&&T0>0)?T0:0;
    VSETS.forEach((st,i)=>st.words.forEach(w=>{
      const sk=l.skills&&l.skills["w_"+w.k];
      if(i<T){if(!(sk&&sk.m))wm++;}
      else if(sk&&sk.m&&sk.lc)wm--;}));}catch(e){}
  return wm;}
/* ---------- grades, classes, boys ----------
   A class name starts with its grade: "א-ב" is in grade א. The
   sign-in screen, the "who is learning now?" picker and the class page all
   go grade -> class -> boy, so a whole school is three short taps away. */
const GRADE_ABC="אבגדהוזחטי";
function gradeOf(name){const m=/^\s*([א-ת])\s*[-–]/.exec(String(name||""));return m?m[1]:"";}
function gradeLabel(g){const yi=lang==="yi";
  /* the only classes without a grade are the testers' - an admin's own */
  if(!g)return yi?"אַדמין":"Admin";
  const n=GRADE_ABC.indexOf(g)+1;return yi?"כיתה "+g+"׳":"Grade "+(n||g);}
/* classes [{id,name,...}] -> [{g,label,cls:[...]}], in grade order, "other" last */
function byGrade(classes){
  const m=new Map();classes.forEach(c=>{const g=gradeOf(c.name);if(!m.has(g))m.set(g,[]);m.get(g).push(c);});
  const at=g=>g?GRADE_ABC.indexOf(g):99;
  return [...m.entries()].sort((a,b)=>at(a[0])-at(b[0])).map(([g,cls])=>({g,label:gradeLabel(g),cls}));
}
/* "א-ב · Rabbi X" -> big "א-ב", small "Rabbi X" */
function clsParts(name){const i=String(name).indexOf(" · ");
  return i<0?[String(name),""]:[String(name).slice(0,i),String(name).slice(i+3)];}
/* the tapping way to a boy. st {g,c} is where he is (kept by the caller);
   groups [{id,name,boys:[{id,name}]}]; kid(b) makes the button for one boy */
function drillPick(st,groups,kid,save,extra){
  const yi=lang==="yi",box=el("div","drill");
  const grades=byGrade(groups);
  let cls=st.c!=null?groups.find(x=>x.id===st.c):null;
  if(!cls)st.c=null;else st.g=gradeOf(cls.name);
  if(grades.length===1)st.g=grades[0].g;
  let gr=st.g!=null?grades.find(x=>x.g===st.g):null;
  if(!gr)st.g=null;
  if(gr&&!cls&&gr.cls.length===1){cls=gr.cls[0];st.c=cls.id;}
  const go=(g,c)=>{st.g=g;st.c=c;if(save)save();render();};
  const crumb=el("div","drcrumb");
  if(gr&&grades.length>1){const b=el("button","drback","‹ "+(yi?"אַלע כיתות":"All grades"));b.type="button";
    b.onclick=()=>go(null,null);crumb.appendChild(b);}
  if(cls&&gr&&gr.cls.length>1){const b=el("button","drback","‹ "+gr.label);b.type="button";
    b.onclick=()=>go(gr.g,null);crumb.appendChild(b);}
  if(crumb.children.length)box.appendChild(crumb);
  if(cls){
    const [a,b2]=clsTitle(cls);
    const h=el("div","drh",a);if(b2)h.appendChild(el("span","drsub",b2));box.appendChild(h);
    const grid=el("div","welgrid");cls.boys.slice().sort((x,y)=>String(x.name).localeCompare(String(y.name))).forEach(b=>grid.appendChild(kid(b)));box.appendChild(grid);
  }else if(gr){
    box.appendChild(el("div","drh",gr.label));
    const grid=el("div","drgrid");
    gr.cls.forEach(c=>{const [a,b2]=clsTitle(c);
      const b=el("button","drbtn");b.type="button";
      b.appendChild(el("span","drbig",a));if(b2)b.appendChild(el("span","drsmall",b2));
      b.onclick=()=>go(gr.g,c.id);grid.appendChild(b);});
    /* only one grade, so its classes are the first thing shown: the extra
       button goes with them */
    if(extra&&grades.length===1){const b=el("button","drbtn drextra");b.type="button";
      b.appendChild(el("span","drbig",extra.label));b.onclick=extra.go;grid.appendChild(b);}
    box.appendChild(grid);
  }else{
    box.appendChild(el("div","note",yi?"דריק אויף דיין כיתה.":"Tap your grade."));
    const grid=el("div","drgrid drgrades");
    grades.forEach(x=>{const b=el("button","drbtn");b.type="button";
      b.appendChild(el("span","drbig",x.label));
      b.onclick=()=>go(x.g,null);grid.appendChild(b);});
    /* one more button that is not a grade at all (the boys' screen: "Admin") */
    if(extra){const b=el("button","drbtn drextra");b.type="button";
      b.appendChild(el("span","drbig",extra.label));b.onclick=extra.go;grid.appendChild(b);}
    box.appendChild(grid);
  }
  return {el:box,cls:cls};
}
/* a section that folds up: a header to tap and what is under it. Open or
   shut is remembered for the visit; def is how it starts. */
let folds=new Map();
function tFold(key,title,count,def,body,cls){
  const open=folds.has(key)?folds.get(key):def;
  const w=el("div","tfold"+(cls?" "+cls:""));
  const h=el("button","tgrp"+(open?" open":""));h.type="button";h.setAttribute("aria-expanded",open?"true":"false");
  h.appendChild(el("span","tgarrow",open?"\u25BE":"\u25B8"));
  const nm=el("span","tgname");
  if(Array.isArray(title)){nm.appendChild(document.createTextNode(title[0]));if(title[1])nm.appendChild(el("span","drsub",title[1]));}
  else nm.textContent=title;
  h.appendChild(nm);
  if(count!=null&&count!=="")h.appendChild(el("span","tgcount",String(count)));
  h.onclick=()=>{folds.set(key,!open);render();};
  w.appendChild(h);
  if(open){const b=el("div","tgbody");body(b);w.appendChild(b);}
  return w;
}
function nBoys(n){const yi=lang==="yi";return n+" "+(yi?(n===1?"תלמיד":"תלמידים"):(n===1?"student":"students"));}
/* ---------- a boy signs in on his own ----------
   His grade, his class, his name, then his PIN. The class he picked is
   remembered on this computer, so next time he starts at his class.
   He stays signed in here until he signs out. */
let stuSchool=null,stuSt=null,stuPick=null,stuMsg="",stuBusy=false;
function studentCard(){
  const yi=lang==="yi";
  const c=el("div","card welcard stucard");
  c.appendChild(el("div","welh",yi?"איך בין אַ תלמיד":"I'm a student"));
  const msg=el("div","welerr",stuMsg);
  if(!stuSchool){
    if(!stuBusy){stuBusy=true;
      SHORESH_AUTH.school().then(r=>{stuBusy=false;
        if(r.error){stuMsg=yi?"עס האָט נישט געאַרבעט. פּרוביר נאָכאַמאָל.":"That didn't work. Try again.";stuSchool=null;}
        else{stuMsg="";stuSchool=r.data||[];}
        render();});}
    if(stuMsg){c.appendChild(msg);
      const rt=el("button","btn",yi?"נאָכאַמאָל":"Try again");rt.type="button";rt.style.marginTop="8px";
      rt.onclick=()=>{stuMsg="";render();};c.appendChild(rt);}
    else c.appendChild(el("div","note",tr().loading));
    return c;
  }
  if(!stuSchool.length){c.appendChild(el("div","note",yi?"נאָך קיין כיתות נישט.":"No classes yet."));return c;}
  if(!stuSt){const k=lsGet("stucls");stuSt={g:null,c:k||null};}
  if(!stuPick){
    /* 1-3. his grade, his class, his name */
    const d=drillPick(stuSt,stuSchool,n=>{const b=el("button","welkid",n.name);b.type="button";
      b.onclick=()=>{stuPick=n;stuMsg="";render();};return b;},
      ()=>lsSet("stucls",stuSt.c||""),
      /* the testers' class is not on this list at all; "Admin" goes straight
         to the email and password sign-in */
      {label:yi?"אַדמין":"Admin",go:()=>{telOpen=true;render();
        setTimeout(()=>{const x=document.querySelector('.welcard input[type=email]');if(x)x.focus();},60);}});
    c.appendChild(d.el);
    return c;
  }
  /* 4. his PIN: four numbers; it goes as soon as the fourth is typed */
  c.appendChild(el("div","stuname",stuPick.name));
  c.appendChild(el("div","note",yi?"שרייב אַריין דיין PIN (4 נומערן).":"Type your PIN (4 numbers)."));
  const pin=document.createElement("input");pin.type="password";pin.className="welin pin stupin";
  pin.inputMode="numeric";pin.maxLength=4;pin.autocomplete="off";pin.setAttribute("aria-label","PIN");
  const try1=async()=>{
    const v=(pin.value||"").replace(/\D/g,"");if(v.length!==4){pin.focus();return;}
    pin.disabled=true;
    const r=await SHORESH_AUTH.studentLogin(null,stuPick.id,v);
    if(r&&r.ok){lsSet("cur",stuPick.id);location.reload();return;}
    pin.disabled=false;pin.value="";
    stuMsg=(r&&r.why==="nopin")?(yi?"דיין מלמד האָט נאָך נישט געמאַכט קיין PIN פאַר דיר.":"Your teacher hasn't made a PIN for you yet.")
      :(r&&r.why==="locked")?(yi?"צו פיל מאָל נישט ריכטיג. וואַרט "+(r.minutes||15)+" מינוט, אָדער בעט דיין מלמד."
          :"Too many wrong tries. Wait "+(r.minutes||15)+" minutes, or ask your teacher.")
      :(r&&r.why==="wrong"&&r.left<=2)?(yi?"נישט ריכטיג. דו קענסט נאָך פּרובירן "+r.left+" מאָל."
          :"Not right. "+r.left+(r.left===1?" try":" tries")+" left.")
      :(r&&r.why==="wrong")?(yi?"נישט ריכטיג — פּרוביר נאָכאַמאָל.":"Not right - try again.")
      :(yi?"עס האָט נישט געאַרבעט. פּרוביר נאָכאַמאָל.":"That didn't work. Try again.");
    msg.textContent=stuMsg;pin.focus();
  };
  pin.oninput=()=>{pin.value=pin.value.replace(/\D/g,"").slice(0,4);if(pin.value.length===4)try1();};
  pin.onkeydown=e=>{if(e.key==="Enter")try1();};
  const r=el("div","welrow");r.style.marginTop="8px";
  const go=el("button","btn",yi?"אַריין":"Go in");go.type="button";go.onclick=try1;
  r.appendChild(pwEye(pin));r.appendChild(go);c.appendChild(r);c.appendChild(msg);
  const back=el("button","welguest",yi?"דאָס בין איך נישט":"That's not me");back.type="button";
  back.onclick=()=>{stuPick=null;stuMsg="";render();};c.appendChild(back);
  setTimeout(()=>{try{pin.focus();}catch(e){}},60);
  return c;
}
function viewWelcome(){
  const yi=lang==="yi";
  const w=el("div","wel");
  w.appendChild(wLogo());
  w.appendChild(wHero(yi?"ברוך הבא!":"Welcome!",
    yi?"דאָ לערנט מען די ווערטער פון חומש, די שרשים, און ווי אַזוי אַ וואָרט איז געבויט."
      :"Learn the words of the Chumash, their shoroshim, and how a word is built."));
  const nc=el("div","card welcard");
  if(!authReady){nc.appendChild(el("div","note",tr().loading));w.appendChild(nc);host.appendChild(w);return;}
  if(AUTH.configured&&AUTH.student&&booting){
    nc.appendChild(el("div","note",tr().loading));w.appendChild(nc);host.appendChild(w);return;
  }
  if(AUTH.configured&&AUTH.student){
    /* signed in as a boy whose record is not there (removed, or not loaded) */
    nc.appendChild(el("div","welh",yi?"מיר געפינען נישט דיין חשבון":"We can't find your account"));
    nc.appendChild(el("div","note",store.failed
      ?(yi?"עס האָט זיך נישט אָנגעלאָדן. פּרוביר נאָכאַמאָל.":"It didn't load. Try again.")
      :(yi?"בעט דיין מלמד.":"Ask your teacher.")));
    const rt=el("button","btn",yi?"נאָכאַמאָל":"Try again");rt.type="button";rt.style.marginTop="10px";
    rt.onclick=()=>location.reload();nc.appendChild(rt);
    const o=el("button","welguest",yi?"אַרויס":"Sign out");o.type="button";o.style.marginTop="8px";
    o.onclick=()=>AUTH.studentLogout();nc.appendChild(o);
    w.appendChild(nc);host.appendChild(w);return;
  }
  let ncOff=false;
  if(AUTH.configured&&!AUTH.session&&AUTH.accounts&&!telOpen){
    /* the page is for the boys: the staff sign-in waits behind one button */
    w.appendChild(studentCard());
    const tb=el("button","welguest weltch",yi?"איך בין אַ מלמד אָדער טוטאָר":"I'm a teacher or tutor");tb.type="button";
    tb.onclick=()=>{telOpen=true;render();setTimeout(()=>{const x=document.querySelector('.welcard input[type=email]');if(x)x.focus();},60);};
    w.appendChild(tb);ncOff=true;
  }else if(AUTH.configured&&!AUTH.session){
    if(AUTH.accounts)w.appendChild(studentCard());
    nc.appendChild(el("div","welh",AUTH.accounts?(yi?"מלמדים, טוטאָרן און אַדמינס":"Teachers, tutors and admins"):(yi?"דער מלמד לייגט זיך אַריין":"Tutor sign-in")));
    nc.appendChild(el("div","note",yi?"דער מלמד לייגט זיך אַריין, און דערנאָך קלייבט ער דעם תלמיד."
                                    :"The tutor signs in, then picks the student."));
    if(AUTH.linkErr){const le=el("div","welerr",AUTH.linkErr==="otp_expired"
        ?(yi?"דער לינק איז שוין אויסגעגאַנגען אָדער שוין גענוצט. שרייב דיין אימעיל און בעט אַ נייעם.":"That link has run out or was already used. Type your email and ask for a new one.")
        :(yi?"דער לינק האָט נישט געאַרבעט. בעט אַ נייעם.":"That link didn't work. Ask for a new one."));
      le.style.marginTop="8px";nc.appendChild(le);}
    const em=document.createElement("input");em.type="email";em.className="welin";em.style.width="100%";
    em.placeholder=yi?"אימעיל":"Email";em.setAttribute("autocomplete","email");
    const pw=document.createElement("input");pw.type="password";pw.className="welin";
    pw.placeholder=yi?"פאַסוואָרט":"Password";pw.setAttribute("autocomplete","current-password");
    const go=el("button","btn",yi?"אַריין":"Sign in");go.type="button";
    const r=el("div","welrow");r.style.marginTop="8px";r.appendChild(pwEye(pw));r.appendChild(go);
    const emw=el("div");emw.style.marginTop="12px";emw.appendChild(em);
    nc.appendChild(emw);nc.appendChild(r);
    const msg=el("div","welerr","");nc.appendChild(msg);
    const okEmail=()=>{const e2=(em.value||"").trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e2)){em.focus();return null;}return e2;};
    go.onclick=async()=>{const e2=okEmail();if(!e2)return;if(!pw.value){pw.focus();return;}
      go.disabled=true;const res=await AUTH.signInPw(e2,pw.value);go.disabled=false;
      if(res&&res.error){msg.style.color="var(--bad)";
        msg.textContent=yi?"דער אימעיל אָדער פאַסוואָרט איז נישט ריכטיג.":"Email or password is not right.";}
      else location.reload();};
    pw.onkeydown=e=>{if(e.key==="Enter")go.onclick();};
    const lk=el("button","welguest",yi?"פאַרגעסן דאָס פאַסוואָרט, אָדער דאָס ערשטע מאָל? שיק מיר אַ לינק":"Forgot your password, or first time? Email me a link");
    lk.type="button";lk.style.marginTop="6px";
    lk.onclick=async()=>{const e2=okEmail();if(!e2)return;lk.disabled=true;const res=await AUTH.emailLink(e2);lk.disabled=false;
      msg.style.color=res&&res.error?"var(--bad)":"var(--good)";
      msg.textContent=res&&res.error?linkErrText(res.error)
        :(yi?"געשיקט! עפן דעם אימעיל און דריק אויף דעם לינק. עס וועט דיר גלייך בעטן צו קלייבן אַ נייע פאַסוואָרט.":"Sent! Open the email and tap the link. It will take you straight to choosing a new password.");};
    nc.appendChild(lk);
    if(AUTH.google){
      const g=el("button","btn ghost welgo",yi?"אַריין מיט Google":"Sign in with Google");g.type="button";
      g.style.marginTop="10px";g.onclick=()=>AUTH.signIn();
      nc.appendChild(g);}
  }else if(AUTH.configured&&!AUTH.isTutor){
    nc.appendChild(el("div","welh",yi?"דער חשבון איז נישט אויף דער רשימה":"This account is not on the tutor list"));
    nc.appendChild(el("div","note",(AUTH.email||"")+" — "+(yi?"בעט דעם מלמד אים צולייגן.":"ask a tutor to add it.")));
    const o=el("button","btn ghost",yi?"אַרויס":"Sign out");o.type="button";o.style.marginTop="12px";
    o.onclick=()=>AUTH.signOut();nc.appendChild(o);
  }else{
    const real=learners.filter(l=>!l.guest&&l.name);
    if(AUTH.configured&&(store.mode!=="db"||store.failed)){
      nc.appendChild(el("div","welh",yi?"די רשימה האָט זיך נישט אָנגעלאָדן":"The class list did not load"));
      nc.appendChild(el("div","note",yi?"נישט צולייגן קיין תלמידים יעצט — פרוביר נאָכאַמאָל.":"Don't add students now - try again."));
      const rt=el("button","btn",yi?"נאָכאַמאָל":"Try again");rt.type="button";rt.style.marginTop="10px";
      rt.onclick=()=>location.reload();nc.appendChild(rt);
      w.appendChild(nc);host.appendChild(w);return;
    }
    nc.appendChild(el("div","welh",yi?"ווער לערנט יעצט?":"Who is learning now?"));
    if(!real.length){
      nc.appendChild(el("div","note",(acctOn()&&!SHORESH_AUTH.isAdmin)
        ?(yi?"נאָך קיין תלמידים פאַר דיר. לייג צו אין „"+hubName()+"“, אָדער בעט אַן אַדמין דיר צו געבן אַ כיתה.":"No students for you yet. Add them under “"+hubName()+"”, or ask an admin to give you a class.")
        :(yi?"נאָך קיין תלמידים נישט. לייג צו אין „"+hubName()+"“.":"No students yet. Add them under “"+hubName()+"”.")));
    }else{
      const lastId=lsGet("cur");
      const kids=list=>{const grid=el("div","welgrid");
        list.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name))).forEach(l=>{
          const b=el("button","welkid"+(l.id===lastId?" last":""),l.name);b.type="button";
          b.onclick=()=>enterAs(ensure(l));
          grid.appendChild(b);
        });
        return grid;};
      /* a whole school: pick the class first, then the boy (or find him by name) */
      if(acctOn()&&real.length>30&&!ACCT){
        nc.appendChild(el("div","note",tr().loading));loadAcct().then(render,render);
      }else if(acctOn()&&real.length>30){
        const byCls=new Map();
        real.forEach(l=>{const m=stuMeta(l.id),k=m&&m.class_id||"";
          if(!byCls.has(k))byCls.set(k,[]);byCls.get(k).push(l);});
        const groups=ACCT.classes.filter(c=>byCls.has(c.id)).map(c=>({id:c.id,name:c.name,boys:byCls.get(c.id)}));
        if(byCls.has(""))groups.push({id:"",name:yi?"אָן אַ כיתה":"No class",boys:byCls.get("")});
        if(!pickSt){let c0=pickCls;
          if(!groups.some(g=>g.id===c0)&&lastId){const m=stuMeta(lastId);c0=m?(m.class_id||""):null;}
          pickSt={g:null,c:groups.some(g=>g.id===c0)?c0:null};}
        if(!pickBox){pickBox=document.createElement("input");pickBox.type="search";pickBox.className="welin tfind";
          pickBox.oninput=()=>{pickFind=pickBox.value;const at=pickBox.selectionStart;render();
            pickBox.focus();try{pickBox.setSelectionRange(at,at);}catch(e){}};}
        pickBox.placeholder=yi?"זוך אַ תלמיד":"Find a student";pickBox.setAttribute("aria-label",pickBox.placeholder);
        if(pickBox.value!==pickFind)pickBox.value=pickFind;
        const fr=el("div","welrow tfindrow");fr.appendChild(pickBox);nc.appendChild(fr);
        const q=pickFind.trim().toLowerCase();let cur=null;
        if(q){
          const hits=real.filter(l=>String(l.name).toLowerCase().includes(q));
          if(!hits.length)nc.appendChild(el("div","note",yi?"קיינער נישט געפונען.":"Nobody found."));
          else nc.appendChild(kids(hits.slice(0,40)));
        }else{
          /* grade, then class, then the boy - the same taps as the boys' own sign-in */
          const d=drillPick(pickSt,groups,l=>kids([l]).firstChild,()=>{pickCls=pickSt.c;lsSet("pickcls",pickCls||"");});
          nc.appendChild(d.el);
          cur=d.cls;
        }
        pickShown=q?null:(cur?cur.boys:null);
      }else nc.appendChild(kids(real));
    }
    w.appendChild(nc);
    /* with a whole school, "who knows the most" is for the class that is open */
    const board=(acctOn()&&real.length>30)?(pickShown||[]):real;
    if(board.length){
      const lb=el("div","card welcard");
      lb.appendChild(el("div","welh",yi?"ווער קען די מערסטע":"Who knows the most"));
      board.slice().sort((a,b)=>(wordsLearned(b)+medCount(b))-(wordsLearned(a)+medCount(a))).slice(0,15).forEach((l,i)=>{
        const r=el("div","welrank");
        r.appendChild(el("span","welno",String(i+1)));
        r.appendChild(el("span","welnm",l.name));
        r.appendChild(el("span","welwd",wordsLearned(l)+" "+(yi?"ווערטער":"words")));
        r.appendChild(el("span","welpt",medCount(l)+" "+(yi?"מעדאַלן":"medals")));
        lb.appendChild(r);
      });
      w.appendChild(lb);
    }
    const foot=el("div","welfoot");
    const tb=el("button","welguest",hubName());tb.type="button";
    tb.onclick=()=>{subView=(AUTH.configured&&AUTH.pwSet&&AUTH.pwSet()&&!classOK)?"tlogin":"teacher";render();};
    foot.appendChild(tb);
    if(AUTH.configured){
      const ma=el("button","welguest",yi?"מיין חשבון":"My account");ma.type="button";
      ma.onclick=()=>{subView="account";render();};foot.appendChild(ma);
      const so=el("button","welguest",(yi?"אַרויס":"Sign out")+(AUTH.email?" ("+AUTH.email+")":""));so.type="button";
      so.onclick=()=>AUTH.signOut();foot.appendChild(so);
    }else foot.appendChild(el("span","welwd",yi?"דעמאָ: אַלץ ווערט געהיט נאָר אויף דעם קאָמפיוטער":"Demo mode: saved in this browser only"));
    w.appendChild(foot);
    host.appendChild(w);return;
  }
  if(!ncOff)w.appendChild(nc);
  const gl=el("button","welguest",yi?"נאָר קוקן (עס ווערט נישט געהיט)":"Just looking (nothing is saved)");gl.type="button";
  gl.onclick=()=>enterAs(guestRec());
  w.appendChild(gl);
  host.appendChild(w);
}
/* the staff page is named for who opens it: an admin runs the whole school
   there, a teacher sees his own class, a tutor only his boys */
function hubName(){
  const yi=lang==="yi",A=SHORESH_AUTH;
  if(A&&A.accounts&&A.isAdmin)return yi?"כיתות און מלמדים":"Classes and staff";
  if(A&&A.accounts&&!A.isTeacher&&A.session)return yi?"מיינע תלמידים":"My boys";
  return yi?"מיין כיתה":"My class";
}
let classOK=false;
let telOpen=!!(window.SHORESH_AUTH&&SHORESH_AUTH.linkErr);   /* the staff sign-in, opened on the first screen (at once if a link failed) */
function viewTLogin(){
  const yi=lang==="yi";
  const w=el("div","wel");
  w.appendChild(wLogo());
  w.appendChild(wHero(hubName()));
  const c=el("div","card welcard");
  c.appendChild(el("div","welh",yi?"שרייב דיין פאַסוואָרט":"Type your password"));
  const r=el("div","welrow");
  const pw=document.createElement("input");pw.type="password";pw.className="welin";pw.setAttribute("autocomplete","current-password");
  const go=el("button","btn",yi?"אַריין":"Open");go.type="button";
  const msg=el("div","welerr","");
  go.onclick=async()=>{go.disabled=true;const ok=await AUTH.verifyPw(pw.value||"");go.disabled=false;
    if(ok){classOK=true;subView="teacher";render();}
    else{msg.textContent=yi?"נישט ריכטיג":"Not right";pw.value="";pw.focus();}};
  pw.onkeydown=e=>{if(e.key==="Enter")go.onclick();};
  r.appendChild(pwEye(pw));r.appendChild(go);c.appendChild(r);c.appendChild(msg);
  const fg=el("button","welguest",yi?"פאַרגעסן? שיק מיר אַ לינק":"Forgot it? Email me a link");fg.type="button";
  fg.onclick=async()=>{fg.disabled=true;const res=await AUTH.emailLink(AUTH.email);fg.disabled=false;
    msg.style.color=res&&res.error?"var(--bad)":"var(--good)";
    msg.textContent=res&&res.error?linkErrText(res.error)
      :(yi?"געשיקט צו "+AUTH.email+". עפן דעם אימעיל און דריק אויף דעם לינק.":"Sent to "+AUTH.email+". Open the email and tap the link.");};
  c.appendChild(fg);
  w.appendChild(c);
  const back=el("button","welguest",yi?"צוריק":"Back");back.type="button";
  back.onclick=()=>{subView=null;render();};w.appendChild(back);
  host.appendChild(w);setTimeout(()=>{try{pw.focus();}catch(e){}},60);
}
let tDel=null,tutorList=null,tutErr="";
/* the class page, grouped by class: which classes are open, and the "find a boy" box */
let stuFind="",findBox=null;
/* the "who is learning now?" picker: the class picked, and its find box */
let pickCls=lsGet("pickcls")||null,pickFind="",pickBox=null,pickShown=null,pickSt=null;
async function loadTutors(){
  if(!AUTH.client){tutorList=[];return;}
  const {data,error}=await AUTH.client.from("shoresh_tutors").select("email,name").order("email");
  tutorList=error?[]:(data||[]);
}
/* ---------- accounts: classes, staff, tutors (supabase-accounts.sql) ----------
   Loaded when the class page opens and again after every change. What comes
   back is already only what this person may see. */
let ACCT=null,acctErr="",acctBusy=false;
async function loadAcct(){
  const A=SHORESH_AUTH.acct;
  const [st,cl,ct,su,tu]=await Promise.all([A.staff(),A.classes(),A.classTeachers(),A.students(),A.tutors()]);
  const bad=[st,cl,ct,su,tu].find(r=>r.error);
  ACCT={staff:st.data||[],classes:cl.data||[],ct:ct.data||[],students:su.data||[],tutors:tu.data||[]};
  if(bad)acctErr=acctMsg(bad.error);
}
function acctMsg(e){
  const m=String((e&&e.message)||e||"");const yi=lang==="yi";
  if(/at least one admin/i.test(m))return yi?"עס מוז בלייבן כאָטש איין אַדמין.":"There must always be at least one admin.";
  if(/duplicate|already exists|unique/i.test(m))return yi?"דאָס איז שוין דאָ.":"That is already there.";
  if(/row-level security|permission|not allowed|own class/i.test(m))return yi?"דאָס מעגסטו נישט טאָן.":"You are not allowed to do that.";
  return m||(yi?"עפּעס האָט נישט געאַרבעט.":"Something didn't work.");
}
async function acctDo(p){
  if(acctBusy)return;acctBusy=true;
  try{const r=await p;acctErr=r&&r.error?acctMsg(r.error):"";}catch(e){acctErr=acctMsg(e);}
  try{await loadAcct();}catch(e){}
  acctBusy=false;render();
}
function acctMe(){return String((SHORESH_AUTH&&SHORESH_AUTH.email)||"").toLowerCase();}
/* the classes this person may put a boy into */
function myClasses(){
  if(!ACCT)return [];
  if(SHORESH_AUTH.isAdmin)return ACCT.classes;
  const me=acctMe();
  return ACCT.classes.filter(c=>ACCT.ct.some(x=>x.class_id===c.id&&x.email===me));
}
/* looked up for every row on every redraw, so kept in a map (a school is 600+ boys) */
let stuMap=null,stuMapOf=null;
function stuMeta(id){
  if(!ACCT)return null;
  if(stuMapOf!==ACCT.students){stuMapOf=ACCT.students;stuMap=new Map(ACCT.students.map(x=>[x.id,x]));}
  return stuMap.get(id)||null;}
function canManage(id){
  if(SHORESH_AUTH.isAdmin)return true;
  const m=stuMeta(id);return !!(m&&myClasses().some(c=>c.id===m.class_id));
}
function staffName(email){const s=ACCT&&ACCT.staff.find(x=>x.email===email);return s&&s.name?s.name:email;}
function selectOf(opts,val,onch,blank){
  const sel=document.createElement("select");sel.className="tsel";
  if(blank){const o=document.createElement("option");o.value="";o.textContent=blank;sel.appendChild(o);}
  opts.forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;sel.appendChild(o);});
  sel.value=val==null?"":val;if(onch)sel.onchange=()=>onch(sel.value);return sel;
}
/* ---------- editing a name in place ----------
   A small pencil beside a name; tapped, the name becomes a box with Save.
   key says which name is open, so only one is open at a time. */
let edKey=null;
function nameEdit(key,cur,save,cls){
  const yi=lang==="yi";
  if(edKey!==key){
    const w=el("span","ednm"+(cls?" "+cls:""));w.appendChild(el("span","ednmt",cur||"—"));
    const b=el("button","edpen","\u270E");b.type="button";
    b.title=yi?"טוישן דעם נאָמען":"Edit the name";b.setAttribute("aria-label",b.title+(cur?" "+cur:""));
    b.onclick=e=>{e.stopPropagation();edKey=key;render();
      setTimeout(()=>{const x=document.querySelector(".edbox input");if(x){x.focus();x.select();}},40);};
    w.appendChild(b);return w;
  }
  const f=el("span","edbox");
  const inp=document.createElement("input");inp.type="text";inp.className="welin";inp.value=cur||"";inp.maxLength=60;
  inp.setAttribute("aria-label",yi?"נאָמען":"Name");
  const ok=el("button","btn",yi?"היטן":"Save");ok.type="button";
  const no=el("button","btn ghost",yi?"ניין":"Cancel");no.type="button";
  const go=async()=>{const v=(inp.value||"").trim();if(!v){inp.focus();return;}
    edKey=null;if(v!==cur)await save(v);else render();};
  ok.onclick=go;no.onclick=()=>{edKey=null;render();};
  inp.onkeydown=e=>{if(e.key==="Enter")go();if(e.key==="Escape"){edKey=null;render();}};
  f.appendChild(inp);f.appendChild(ok);f.appendChild(no);return f;
}
/* someone who is no longer a teacher, tutor or admin cannot sign in either:
   his row goes, so nobody is left on the list with nothing to do */
async function dropIfIdle(email){
  try{await loadAcct();}catch(e){}
  const s=ACCT&&ACCT.staff.find(x=>x.email===email);
  if(!s||s.is_admin||s.is_tutor||ACCT.ct.some(x=>x.email===email)||email===acctMe())return;
  await SHORESH_AUTH.acct.removeStaff(email);
}
/* add a person by email: a new one is made, one already there is kept */
async function staffBy(email,name,role){
  const A=SHORESH_AUTH.acct,e=String(email||"").trim().toLowerCase();
  const s=ACCT.staff.find(x=>x.email===e);
  if(!s){const r=await A.addStaff(e,name,role);if(r&&r.error)return r;return null;}
  if(name&&!s.name){const r=await A.renameStaff(e,name);if(r&&r.error)return r;}
  if(role&&role.admin&&!s.is_admin){const r=await A.setAdmin(e,true);if(r&&r.error)return r;}
  if(role&&role.tutor&&!s.is_tutor){const r=await A.setTutorRole(e,true);if(r&&r.error)return r;}
  return null;
}
const okMail=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v||"").trim());
/* an email box (with the people already known offered as you type), a name
   box, and a button */
function addPerson(yi,label,go){
  const r=el("div","welrow addppl");
  const em=document.createElement("input");em.type="email";em.className="welin";em.placeholder="email@school.org";
  em.setAttribute("aria-label",(yi?"אימעיל":"Email")+" - "+label);
  const dl=document.getElementById("staffmails")||(()=>{const d=document.createElement("datalist");d.id="staffmails";return d;})();
  dl.innerHTML="";(ACCT.staff||[]).forEach(s=>{const o=document.createElement("option");o.value=s.email;if(s.name)o.label=s.name;dl.appendChild(o);});
  em.setAttribute("list","staffmails");
  const nm=document.createElement("input");nm.type="text";nm.className="welin";nm.placeholder=yi?"נאָמען":"Name";
  nm.setAttribute("aria-label",(yi?"נאָמען":"Name")+" - "+label);
  const b=el("button","btn",label);b.type="button";
  b.onclick=()=>{const e2=(em.value||"").trim().toLowerCase();if(!okMail(e2)){em.focus();return;}
    go(e2,(nm.value||"").trim());};
  em.onkeydown=nm.onkeydown=e=>{if(e.key==="Enter")b.onclick();};
  r.appendChild(em);r.appendChild(nm);r.appendChild(b);r.appendChild(dl);
  return r;
}
/* a teacher's name and (when known) email, in one box */
let tEd=null;
function teacherBox(nm0,em0,save,cancel){
  const yi=lang==="yi",f=el("div","tbox");
  const nm=document.createElement("input");nm.type="text";nm.className="welin";nm.value=nm0;nm.maxLength=60;
  nm.placeholder=yi?"נאָמען":"Name";nm.setAttribute("aria-label",nm.placeholder);
  const em=document.createElement("input");em.type="email";em.className="welin";em.value=em0;
  em.placeholder=yi?"אימעיל (ווען מען האָט עס)":"Email (when you have it)";em.setAttribute("aria-label",yi?"אימעיל":"Email");
  const ok=el("button","btn",yi?"היטן":"Save");ok.type="button";
  const no=el("button","btn ghost",yi?"ניין":"Cancel");no.type="button";
  const msg=el("div","welerr","");
  ok.onclick=()=>{const n=(nm.value||"").trim(),e=(em.value||"").trim().toLowerCase();
    if(!n&&!e){nm.focus();return;}
    if(e&&!okMail(e)){msg.textContent=yi?"דער אימעיל איז נישט ריכטיג.":"That email is not right.";em.focus();return;}
    save(n,e);};
  no.onclick=cancel;
  nm.onkeydown=em.onkeydown=e=>{if(e.key==="Enter")ok.onclick();if(e.key==="Escape")cancel();};
  f.appendChild(nm);f.appendChild(em);f.appendChild(ok);f.appendChild(no);f.appendChild(msg);
  return f;
}
/* add or change a class's teacher. An email makes him someone who can sign
   in (added to the staff if new); a changed or cleared email lets the old
   one go if it was his only job. */
function saveTeacher(c,t,nm,em){
  tEd=null;
  const A=SHORESH_AUTH.acct;
  acctDo((async()=>{
    if(em&&ACCT.ct.some(x=>x.class_id===c.id&&x.email===em&&(!t||x.id!==t.id)))
      return {error:{message:"already exists"}};
    if(em){const r1=await staffBy(em,nm,null);if(r1)return r1;
      const s=ACCT.staff.find(x=>x.email===em);
      if(nm&&s&&s.name&&s.name!==nm){const r3=await A.renameStaff(em,nm);if(r3&&r3.error)return r3;}}
    const r2=t?await A.editTeacher(t.id,nm,em):await A.addTeacher(c.id,nm,em);
    if(r2&&r2.error)return r2;
    if(t&&t.email&&t.email!==em)await dropIfIdle(t.email);
  })());
}
/* "א-ב" and who teaches it */
function clsTitle(c){
  const [a,b]=clsParts(c.name);
  let t=c.teachers;
  if(!t&&ACCT&&c.id)t=ACCT.ct.filter(x=>x.class_id===c.id).map(x=>x.name||x.email);
  return [a,t&&t.length?t.join(", "):b];
}
function clsLabel(c){const [a,b]=clsTitle(c);return b?a+" · "+b:a;}
/* the classes (each with its teachers), the tutors (each with his boys) and
   the admins - each in its own card, folded */
function acctCards(w){
  const yi=lang==="yi",adm=SHORESH_AUTH.isAdmin,me=acctMe(),A=SHORESH_AUTH.acct;
  const vis=adm?ACCT.classes:ACCT.classes.filter(c=>myClasses().some(m=>m.id===c.id));
  const nOf=(n,one,many)=>n+" "+(n===1?one:many);
  /* ----- classes ----- */
  const cc=el("div","card welcard");
  cc.appendChild(el("div","welh",adm?(yi?"כיתות און מלמדים":"Classes and teachers"):(yi?"מיינע כיתות":"My classes")));
  if(!vis.length)cc.appendChild(el("div","note",yi?"נאָך קיין כיתות נישט.":"No classes yet."));
  const clsRow=c=>{
    const r=el("div","trow");const top=el("div","trtop");
    if(adm)top.appendChild(nameEdit("cls:"+c.id,c.name,v=>acctDo(A.renameClass(c.id,v)),"welnm"));
    else top.appendChild(el("span","welnm",c.name));
    const n=ACCT.students.filter(s=>s.class_id===c.id).length;
    top.appendChild(el("span","welwd",nBoys(n)));
    r.appendChild(top);
    const ctl=el("div","trctl tcol");
    /* his teachers, one line each: the name, and the email once it is known */
    const tch=ACCT.ct.filter(x=>x.class_id===c.id);
    const tl=el("div","tlist");
    tl.appendChild(el("div","tlabt",yi?"מלמדים":"Teachers"));
    if(!tch.length)tl.appendChild(el("div","welwd",yi?"נאָך קיינער נישט":"None yet"));
    tch.forEach(t=>{
      if(adm&&tEd===t.id){tl.appendChild(teacherBox(t.name||"",t.email||"",(nm,em)=>saveTeacher(c,t,nm,em),
        ()=>{tEd=null;render();}));return;}
      const ln=el("div","tline");
      ln.appendChild(el("span","tlnm",t.name||t.email));
      ln.appendChild(t.email?el("span","tlem",t.email):el("span","tlem none",yi?"נאָך קיין אימעיל — קען זיך נישט אַריינלייגן":"no email yet - cannot sign in"));
      if(adm){
        const e=el("button","btn ghost tadd",t.email?(yi?"✎ טוישן":"✎ Edit"):(yi?"✎ צולייגן אימעיל":"✎ Add email"));e.type="button";
        e.setAttribute("aria-label",(yi?"טוישן ":"Edit ")+(t.name||t.email));
        e.onclick=()=>{tEd=t.id;render();setTimeout(()=>{const x=document.querySelector(".tbox input[type=email]");if(x)x.focus();},40);};
        const x=el("button","tx","\u2715");x.type="button";x.title=yi?"אַראָפּנעמען":"Remove";
        x.setAttribute("aria-label",(yi?"אַראָפּנעמען ":"Remove ")+(t.name||t.email));
        x.onclick=()=>acctDo((async()=>{const r2=await A.removeTeacher(t.id);if(r2&&r2.error)return r2;
          if(t.email)await dropIfIdle(t.email);})());
        ln.appendChild(e);ln.appendChild(x);
      }
      tl.appendChild(ln);});
    if(adm&&tEd==="new:"+c.id)tl.appendChild(teacherBox("","",(nm,em)=>saveTeacher(c,null,nm,em),()=>{tEd=null;render();}));
    else if(adm){
      const ob=el("button","btn ghost tadd",yi?"+ מלמד":"+ Teacher");ob.type="button";
      ob.onclick=()=>{tEd="new:"+c.id;render();setTimeout(()=>{const x=document.querySelector(".tbox input");if(x)x.focus();},40);};
      tl.appendChild(ob);
    }
    ctl.appendChild(tl);
    if(adm){
      if(!n){const d=el("button","welguest tdel",yi?"אַראָפּנעמען די כיתה":"Remove this class");d.type="button";
        d.onclick=()=>acctDo(A.removeClass(c.id));ctl.appendChild(d);}
    }
    r.appendChild(ctl);return r;
  };
  const few=vis.length<=6,gs=byGrade(vis);
  if(few||gs.length===1)vis.forEach(c=>cc.appendChild(clsRow(c)));
  else gs.forEach(x=>cc.appendChild(tFold("cg:"+x.g,x.label,nOf(x.cls.length,yi?"כיתה":"class",yi?"כיתות":"classes"),
    false,b=>x.cls.forEach(c=>b.appendChild(clsRow(c))),"fgrade")));
  if(adm){
    const r2=el("div","welrow");r2.style.marginTop="10px";
    const nm=document.createElement("input");nm.type="text";nm.className="welin";nm.maxLength=60;
    nm.placeholder=yi?"נאָמען פון דער נייער כיתה, למשל א-ב":"New class name, e.g. א-ב";
    const b=el("button","btn",yi?"מאַכן":"Make");b.type="button";
    b.onclick=()=>{const v=(nm.value||"").trim();if(!v){nm.focus();return;}acctDo(A.addClass(v));};
    nm.onkeydown=e=>{if(e.key==="Enter")b.onclick();};
    r2.appendChild(nm);r2.appendChild(b);cc.appendChild(r2);
    cc.appendChild(el("div","note",yi?"אַ מלמד לייגט זיך אַריין מיט זיין אימעיל: „ערשטע מאָל? שיק מיר אַ לינק“. ער זעט נאָר די תלמידים פון זיינע כיתות."
      :"A teacher signs in with his email: \u201cFirst time? Email me a link\u201d. He sees only the boys in his classes."));
  }
  w.appendChild(cc);
  if(!adm)return;
  /* ----- tutors: each one with the boys he works with ----- */
  const tutors=ACCT.staff.filter(s=>s.is_tutor||ACCT.tutors.some(t=>t.email===s.email));
  const tc=el("div","card welcard");
  tc.appendChild(tFold("tutors",yi?"טוטאָרן":"Tutors",tutors.length,false,body=>{
    if(!tutors.length)body.appendChild(el("div","note",yi?"נאָך קיין טוטאָרן נישט.":"No tutors yet."));
    tutors.forEach(s=>{
      const boys=ACCT.tutors.filter(t=>t.email===s.email).map(t=>stuMeta(t.student_id)).filter(Boolean);
      body.appendChild(tFold("tu:"+s.email,[s.name||s.email,s.name?s.email:""],nBoys(boys.length),false,b=>{
        const r=el("div","trow");
        const top=el("div","trtop");
        top.appendChild(el("span","tlabt",yi?"נאָמען:":"Name:"));
        top.appendChild(nameEdit("tu:"+s.email,s.name||"",v=>acctDo(A.renameStaff(s.email,v)),"welnm"));
        r.appendChild(top);
        const chips=el("div","tchips");
        if(!boys.length)chips.appendChild(el("span","welwd",yi?"נאָך קיין תלמידים נישט":"No boys yet"));
        boys.forEach(m=>{const c=ACCT.classes.find(x=>x.id===m.class_id);
          const ch=el("span","tchip",m.name+(c?"  ·  "+clsParts(c.name)[0]:""));
          const x=el("button","tx","\u2715");x.type="button";
          x.setAttribute("aria-label",(yi?"אַראָפּנעמען ":"Remove ")+m.name);
          x.onclick=()=>acctDo(A.setTutor(m.id,s.email,false));ch.appendChild(x);chips.appendChild(ch);});
        r.appendChild(chips);
        /* add a boy: his class, then his name */
        const ar=el("div","welrow tuadd");
        const st=tuPick.get(s.email)||"";
        const cs=selectOf(ACCT.classes.map(c=>[c.id,clsTitle(c)[0]]),st,v=>{tuPick.set(s.email,v);render();},yi?"+ תלמיד: קלייב אַ כיתה…":"+ Boy: pick a class…");
        ar.appendChild(cs);
        if(st){const free=ACCT.students.filter(m=>m.class_id===st&&!boys.some(x=>x.id===m.id));
          ar.appendChild(selectOf(free.map(m=>[m.id,m.name]),"",v=>{if(v)acctDo(A.setTutor(v,s.email,true));},yi?"…און דער תלמיד":"…then the boy"));}
        r.appendChild(ar);
        const rm=el("button","welguest tdel",yi?"ער איז מער נישט קיין טוטאָר":"No longer a tutor");rm.type="button";
        rm.onclick=()=>acctDo((async()=>{for(const m of boys){const r2=await A.setTutor(m.id,s.email,false);if(r2&&r2.error)return r2;}
          const r3=await A.setTutorRole(s.email,false);if(r3&&r3.error)return r3;await dropIfIdle(s.email);})());
        r.appendChild(rm);
        b.appendChild(r);
      },"fcls"));
    });
    body.appendChild(addPerson(yi,yi?"+ טוטאָר":"+ Tutor",(e2,nm)=>acctDo(staffBy(e2,nm,{tutor:true}))));
    body.appendChild(el("div","note",yi?"אַ טוטאָר זעט נאָר די תלמידים וואָס מען האָט אים געגעבן.":"A tutor sees only the boys given to him."));
  }));
  w.appendChild(tc);
  /* ----- admins ----- */
  const admins=ACCT.staff.filter(s=>s.is_admin);
  const ac=el("div","card welcard");
  ac.appendChild(tFold("admins",yi?"אַדמינס":"Admins",admins.length,false,body=>{
    admins.forEach(s=>{
      const r=el("div","welrank");
      const nm=el("span","welnm");nm.appendChild(nameEdit("ad:"+s.email,s.name||"",v=>acctDo(A.renameStaff(s.email,v))));
      r.appendChild(nm);
      r.appendChild(el("span","welwd",s.email));
      if(s.email!==me){const x=el("button","welguest tdel",yi?"מער נישט קיין אַדמין":"No longer an admin");x.type="button";
        x.onclick=()=>acctDo((async()=>{const r2=await A.setAdmin(s.email,false);if(r2&&r2.error)return r2;await dropIfIdle(s.email);})());
        r.appendChild(x);}
      body.appendChild(r);
    });
    body.appendChild(addPerson(yi,yi?"+ אַדמין":"+ Admin",(e2,nm)=>acctDo(staffBy(e2,nm,{admin:true}))));
    body.appendChild(el("div","note",yi?"אַן אַדמין זעט אַלע תלמידים, און שטעלט אַוועק די כיתות, מלמדים און טוטאָרן."
      :"An admin sees every boy, and sets up the classes, teachers and tutors."));
  }));
  w.appendChild(ac);
  /* anyone left over from before, who is none of these */
  const idle=ACCT.staff.filter(s=>!s.is_admin&&!tutors.includes(s)&&!ACCT.ct.some(x=>x.email===s.email));
  if(idle.length){
    const oc=el("div","card welcard");
    oc.appendChild(tFold("idle",yi?"אַנדערע וואָס קענען זיך אַריינלייגן":"Others who can sign in",idle.length,false,body=>{
      body.appendChild(el("div","note",yi?"זיי זעען נישט קיין תלמידים. גיב זיי אַ כיתה, אָדער נעם זיי אַראָפּ.":"They see no boys. Give them a class, or remove them."));
      idle.forEach(s=>{const r=el("div","welrank");
        const nm=el("span","welnm");nm.appendChild(nameEdit("id:"+s.email,s.name||"",v=>acctDo(A.renameStaff(s.email,v))));
        r.appendChild(nm);r.appendChild(el("span","welwd",s.email));
        const x=el("button","welguest tdel",yi?"אַראָפּנעמען":"Remove");x.type="button";
        x.onclick=()=>acctDo(A.removeStaff(s.email));r.appendChild(x);body.appendChild(r);});
    }));
    w.appendChild(oc);
  }
}
let tuPick=new Map();
function viewTeacher(){
  const yi=lang==="yi";
  if(acctOn()&&!ACCT){
    const w0=el("div","wel wide");w0.appendChild(wHero(hubName()));
    const c0=el("div","card welcard");c0.appendChild(el("div","note",tr().loading));w0.appendChild(c0);
    host.appendChild(w0);loadAcct().then(render,render);return;
  }
  const w=el("div","wel wide");
  w.appendChild(wHero(hubName(),
    SHORESH_AUTH.isAdmin&&acctOn()
      ?(yi?"די כיתות, די מלמדים, די טוטאָרן און די אַדמינס — און אויף וועלכן לעוועל יעדער תלמיד האַלט."
          :"The classes, teachers, tutors and admins - and the level each boy is on.")
      :(yi?"צולייגן תלמידים, און אויף וועלכן לעוועל יעדער האַלט."
          :"Add students and choose the level each one is on.")));
  /* the password lives in Settings -> My account now; a teacher who
     never set one is pointed there */
  let pwLater=null;
  if(AUTH.configured&&!(AUTH.pwSet&&AUTH.pwSet())){
    const pc=el("div","card welcard");
    pc.appendChild(el("div","welh",yi?"שטעל אַריין אַ פאַסוואָרט":"Set your password"));
    pc.appendChild(el("div","note",yi?"דערנאָך לייגסטו זיך אַריין מיט אימעיל און פאַסוואָרט, אָן אַ לינק.":"Then you sign in with email and password, no email link needed."));
    const go=el("button","btn",yi?"צו מיין חשבון":"Go to My account");go.type="button";go.style.marginTop="8px";
    go.onclick=()=>{subView="account";render();};pc.appendChild(go);w.appendChild(pc);
  }
  const acct=acctOn(), mine=acct?myClasses():[];
  let addCid=acct&&mine.length?(mine.find(c=>c.id===lsGet("addcls"))||mine[0]).id:null;
  if(acct&&acctErr){const e0=el("div","card welcard");e0.style.borderColor="var(--bad)";
    e0.appendChild(el("div","welerr",acctErr));w.appendChild(e0);}
  const add=el("div","card welcard");
  add.appendChild(el("div","welh",yi?"צולייגן אַ תלמיד":"Add a student"));
  /* the class on its own line (class names are long), then the name and Add */
  if(acct&&mine.length>1){
    const cl=el("label","addcls");cl.appendChild(el("span","tlabt",yi?"כיתה":"Class"));
    const cs=selectOf(mine.map(c=>[c.id,clsTitle(c)[0]]),addCid,v=>{addCid=v;lsSet("addcls",v);});
    cs.classList.add("addclssel");cl.appendChild(cs);add.appendChild(cl);
  }
  const row=el("div","welrow");
  const nm=document.createElement("input");nm.type="text";nm.className="welin";nm.maxLength=40;
  nm.placeholder=yi?"נאָמען":"Name";
  const ab=el("button","btn",yi?"צולייגן":"Add");ab.type="button";
  const err=el("div","welerr","");
  ab.onclick=async()=>{const n=(nm.value||"").trim();
    if(!n){nm.focus();return;}
    if(AUTH.configured&&(store.mode!=="db"||store.failed)){err.textContent=yi?"די רשימה האָט זיך נישט אָנגעלאָדן — לייג נישט צו יעצט.":"The class list did not load - don't add now.";return;}
    if(learners.some(l=>(l.name||"").trim().toLowerCase()===n.toLowerCase()
        &&(!acct||(stuMeta(l.id)&&stuMeta(l.id).class_id===addCid)))){
      err.textContent=yi?"דער נאָמען איז שוין דאָ":"That name is already on the list";return;}
    ab.disabled=true;
    try{await addLearner(n,addCid);}
    catch(e){ab.disabled=false;err.textContent=acctMsg(e);return;}
    if(acct)await loadAcct();
    render();
    setTimeout(()=>{const x=document.querySelector(".wel .welin");if(x)x.focus();},50);};
  nm.onkeydown=e=>{if(e.key==="Enter")ab.onclick();};
  row.appendChild(nm);row.appendChild(ab);
  add.appendChild(row);add.appendChild(err);
  /* a tutor does not add boys - an admin assigns them to him */
  if(acct&&!mine.length){
    const n0=el("div","card welcard");
    n0.appendChild(el("div","note",SHORESH_AUTH.isAdmin
      ?(yi?"מאַך קודם אַ כיתה (אונטן), דערנאָך קענסטו צולייגן תלמידים.":"Make a class first (below), then you can add students.")
      :(yi?"דו האָסט נאָך נישט קיין כיתה. אַן אַדמין קען דיר געבן אַ כיתה אָדער תלמידים.":"You have no class yet. An admin can give you a class or students.")));
    w.appendChild(n0);
  }else w.appendChild(add);
  const list=el("div","card welcard");
  const real=learners.filter(l=>!l.guest&&l.name).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
  list.appendChild(el("div","welh",(yi?"תלמידים":"Students")+" ("+real.length+")"));
  if(!real.length)list.appendChild(el("div","note",yi?"נאָך קיינער נישט.":"No students yet."));
  const lvSel=(l,sets,key)=>{
    const sel=document.createElement("select");sel.className="tsel";
    sets.forEach((st,i)=>{const o=document.createElement("option");o.value=i;
      const nm=yi?st.he:st.en;
      /* a level with a real name (the stop signs) shows it; "Level 3" alone stays alone */
      o.textContent=tr().lvl+" "+st.n+(nm&&!String(nm).includes(String(st.n))?" · "+nm:"");sel.appendChild(o);});
    const src=CLASSLV[l.id]||l.tlv||{};
    const t=(typeof src[key]==="number")?src[key]:0;sel.value=String(t);
    /* only the class's level sheet is written - never the student's whole record,
       which may be newer on his own device */
    sel.onchange=async()=>{l.tlv=Object.assign({},l.tlv||{});l.tlv[key]=+sel.value;await setClassLv(l.id,key,+sel.value);};
    return sel;
  };
  const rowOf=l=>{
    const r=el("div","trow tstu");
    const top=el("div","trtop");
    /* his name, with a pencil to fix the spelling */
    if(!acct||canManage(l.id))top.appendChild(nameEdit("st:"+l.id,l.name,async v=>{
      const r0=ensure(l);r0.name=v;
      if(acct){const res=await SHORESH_AUTH.acct.renameStudent(l.id,v);if(res&&res.error){acctErr=acctMsg(res.error);render();return;}}
      /* his saved record carries the name too; the merge keeps every other
         thing in it exactly as his own computer last saved it */
      saveChain=saveChain.then(()=>store.save(r0)).catch(()=>{});
      try{await saveChain;}catch(e){}
      if(acct)await loadAcct();render();},"welnm"));
    else top.appendChild(el("span","welnm",l.name));
    top.appendChild(el("span","welwd",wordsLearned(l)+" "+(yi?"ווערטער":"words")+" · "+medCount(l)+" "+(yi?"מעדאַלן":"medals")));
    r.appendChild(top);
    const ctl=el("div","trctl");
    const lab=(t,node)=>{const x=el("label","tlab");x.appendChild(el("span",null,t));x.appendChild(node);ctl.appendChild(x);};
    lab(yi?"ווערטער":"Words",lvSel(l,VSETS,unlKey(VSETS)));
    lab(yi?"שרשים":"Shoroshim",lvSel(l,SHSETS,unlKey(SHSETS)));
    lab(yi?"תחיליות און סופיות":"Prefixes & endings",lvSel(l,ASETS,unlKey(ASETS)));
    lab(yi?"גוף און זמן":"Person & tense",lvSel(l,GSETS,unlKey(GSETS)));
    lab(yi?"בנינים":"Binyanim",lvSel(l,BSETS,unlKey(BSETS)));
    if(typeof TSETS!=="undefined")lab(yi?"טעמים מפסיקים":"Stop signs",lvSel(l,TSETS,unlKey(TSETS)));
    if(acct){
      const m=stuMeta(l.id),adm=SHORESH_AUTH.isAdmin;
      const cls=ACCT.classes.find(c=>m&&c.id===m.class_id);
      const movable=adm?ACCT.classes:myClasses();
      if(m&&canManage(l.id)&&movable.length>1)
        lab(yi?"כיתה":"Class",selectOf(movable.map(c=>[c.id,clsTitle(c)[0]]),m.class_id,
          v=>acctDo(SHORESH_AUTH.acct.moveStudent(l.id,v))));
      else top.appendChild(el("span","welwd",(yi?"כיתה: ":"Class: ")+(cls?cls.name:"—")));
      /* his tutors are shown here; they are set in the Tutors card below */
      const tus=ACCT.tutors.filter(t=>t.student_id===l.id);
      if(tus.length)top.appendChild(el("span","welwd",(yi?"טוטאָר: ":"Tutor: ")+tus.map(t=>staffName(t.email)).join(", ")));
      /* his PIN, for signing in on his own: shown beside his name, so whoever
         has him can remind him; and a box to set it, or change it */
      if(m){
        if(m.pin_shown){
          const ch=el("span","tpin","PIN: ");const b=el("b",null,m.pin_shown);b.dir="ltr";
          ch.appendChild(b);top.appendChild(ch);
        }else if(m.has_pin&&m.pin_shown===null)
          top.appendChild(el("span","welwd",yi?"PIN: מ׳וועט עס זען ווען ער לייגט זיך אַריין נאָכאַמאָל":"PIN: will show after he next signs in"));
        const pw=el("span","tlab");
        pw.appendChild(el("span",null,"PIN"+(m.has_pin?" \u2713":"")));
        const pr=el("span","tchips");
        const pi=document.createElement("input");pi.type="text";pi.className="welin pin";
        pi.inputMode="numeric";pi.maxLength=4;pi.autocomplete="off";
        pi.placeholder=m.has_pin?"····":"1234";pi.setAttribute("aria-label","PIN "+l.name);
        pi.oninput=()=>{pi.value=pi.value.replace(/\D/g,"").slice(0,4);};
        const ps=el("button","btn ghost",m.has_pin?(yi?"טוישן":"Change"):(yi?"שטעלן":"Set"));ps.type="button";
        ps.onclick=()=>{if(pi.value.length!==4){pi.focus();return;}
          acctDo(SHORESH_AUTH.setPin(l.id,pi.value));};
        pi.onkeydown=e=>{if(e.key==="Enter")ps.onclick();};
        pr.appendChild(pi);pr.appendChild(ps);
        /* 5 wrong tries locked it for a while: let him in now */
        if(m.pin_locked_until&&new Date(m.pin_locked_until)>new Date()){
          pr.appendChild(el("span","tchip tlock",yi?"🔒 פאַרשלאָסן":"🔒 Locked"));
          const un=el("button","btn ghost",yi?"אויפמאַכן":"Unlock");un.type="button";
          un.onclick=()=>acctDo(SHORESH_AUTH.unlockPin(l.id));pr.appendChild(un);
        }
        pw.appendChild(pr);ctl.appendChild(pw);
      }
    }
    if(acct&&!canManage(l.id)){/* a tutor works with him but does not remove him */}
    else if(tDel===l.id){
      const y=el("button","btn sdanger",yi?"יאָ, אַראָפנעמען":"Yes, remove");y.type="button";
      y.onclick=async()=>{tDel=null;
        try{await store.drop(l.id);}catch(e){acctErr=acctMsg(e);render();return;}
        learners=learners.filter(x=>x.id!==l.id);if(rec&&rec.id===l.id)rec=null;
        if(acct)await loadAcct();render();};
      const n=el("button","btn ghost",yi?"ניין":"No");n.type="button";n.onclick=()=>{tDel=null;render();};
      ctl.appendChild(y);ctl.appendChild(n);
    }else{
      const d=el("button","welguest tdel",yi?"אַראָפנעמען":"Remove");d.type="button";
      d.onclick=()=>{tDel=l.id;render();};ctl.appendChild(d);
    }
    r.appendChild(ctl);
    return r;
  };
  if(!acct||!ACCT)real.forEach(l=>list.appendChild(rowOf(l)));
  else{
    /* one group per class, closed until it is opened: an admin's page holds
       the whole school, so only the open classes are drawn */
    const byCls=new Map();
    real.forEach(l=>{const m=stuMeta(l.id),k=m&&m.class_id||"";
      if(!byCls.has(k))byCls.set(k,[]);byCls.get(k).push(l);});
    const groups=ACCT.classes.filter(c=>byCls.has(c.id)).map(c=>({id:c.id,name:c.name,code:c.code,boys:byCls.get(c.id)}));
    if(byCls.has(""))groups.push({id:"",name:yi?"אָן אַ כיתה":"No class",boys:byCls.get("")});
    /* a small school starts with every class open, a big one closed */
    const openDef=groups.length===1||real.length<=30;
    /* find a boy anywhere in the school */
    if(real.length>30){
      const fr=el("div","welrow tfindrow");
      /* the same box every time, so nothing typed is lost while the page redraws */
      if(!findBox){findBox=document.createElement("input");findBox.type="search";findBox.className="welin tfind";
        findBox.oninput=()=>{stuFind=findBox.value;const at=findBox.selectionStart;render();
          findBox.focus();try{findBox.setSelectionRange(at,at);}catch(e){}};}
      const fi=findBox;fi.placeholder=yi?"זוך אַ תלמיד":"Find a student";fi.setAttribute("aria-label",fi.placeholder);
      if(fi.value!==stuFind)fi.value=stuFind;
      fr.appendChild(fi);list.appendChild(fr);
    }
    const q=stuFind.trim().toLowerCase();
    if(q){
      const hits=real.filter(l=>String(l.name).toLowerCase().includes(q));
      if(!hits.length)list.appendChild(el("div","note",yi?"קיינער נישט געפונען.":"Nobody found."));
      hits.slice(0,40).forEach(l=>{const m=stuMeta(l.id),c=m&&ACCT.classes.find(x=>x.id===m.class_id);
        if(c)list.appendChild(el("div","tgrpof",clsLabel(c)));list.appendChild(rowOf(l));});
      if(hits.length>40)list.appendChild(el("div","note",(yi?"און נאָך ":"And ")+(hits.length-40)+(yi?" — שרייב מער.":" more - type more of the name.")));
    }else{
      /* grade -> class -> boys, each one folding. With one grade the grade
         level is skipped; with one class, the class level too. */
      const grades=byGrade(groups);
      const clsFold=c=>tFold("c:"+c.id,clsTitle(c),nBoys(c.boys.length),openDef,
        b=>c.boys.forEach(l=>b.appendChild(rowOf(l))),"fcls");
      if(groups.length===1)groups[0].boys.forEach(l=>list.appendChild(rowOf(l)));
      else if(grades.length===1)groups.forEach(c=>list.appendChild(clsFold(c)));
      else grades.forEach(x=>{const n=x.cls.reduce((a,c)=>a+c.boys.length,0);
        list.appendChild(tFold("g:"+x.g,x.label,(x.cls.length>1?x.cls.length+(yi?" כיתות · ":" classes · "):"")+nBoys(n),openDef,
          b=>x.cls.forEach(c=>b.appendChild(clsFold(c))),"fgrade"));});
    }
  }
  list.appendChild(el("div","note",yi?"דער לעוועל איז וואו ער הויבט אָן; ווען ער קען אים, גייט ער ווייטער אַליין."
    :"The level is where he starts; once he knows it, he moves up by himself."));
  w.appendChild(list);
  if(acct){acctCards(w);}
  else if(AUTH.configured){
    const tc=el("div","card welcard");
    tc.appendChild(el("div","welh",(FX.plain?(yi?"טוטאָרן":"Tutors"):(yi?"מלמדים (Google חשבונות)":"Tutors (Google accounts)"))));
    if(tutorList===null){tc.appendChild(el("div","note",tr().loading));loadTutors().then(render);}
    else{
      tutorList.forEach(t=>{
        const r=el("div","welrank");
        r.appendChild(el("span","welnm",(t.name?t.name+" · ":"")+t.email));
        if((t.email||"").toLowerCase()!==(AUTH.email||"").toLowerCase()){
          const x=el("button","welguest tdel",yi?"אַראָפנעמען":"Remove");x.type="button";
          x.onclick=async()=>{await AUTH.client.from("shoresh_tutors").delete().eq("email",t.email);await loadTutors();render();};
          r.appendChild(x);}
        tc.appendChild(r);
      });
      const r2=el("div","welrow");r2.style.marginTop="10px";
      const em=document.createElement("input");em.type="email";em.className="welin";em.placeholder="email@school.org";
      const tn=document.createElement("input");tn.type="text";tn.className="welin";tn.placeholder=yi?"נאָמען":"Name";
      const tb2=el("button","btn",yi?"צולייגן":"Add");tb2.type="button";
      tb2.onclick=async()=>{const e2=(em.value||"").trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e2)){em.focus();return;}
        const {error}=await AUTH.client.from("shoresh_tutors").insert({email:e2,name:(tn.value||"").trim()||null});
        tutErr=error?(error.message||"error"):"";await loadTutors();render();};
      r2.appendChild(em);r2.appendChild(tn);r2.appendChild(tb2);tc.appendChild(r2);
      tc.appendChild(el("div","welerr",tutErr));
    }
    w.appendChild(tc);
  }
  if(pwLater)w.appendChild(pwLater);
  const out=el("button","btn",yi?"צוריק צו דער רשימה":"Back to the class list");out.type="button";
  out.onclick=()=>{subView=null;tDel=null;classOK=false;ACCT=null;acctErr="";render();};
  w.appendChild(out);
  host.appendChild(w);
}
/* a game left running behind the home screen kept its clock going and
   marked words wrong that he never saw - the tabs stop it, so home does too */
function goHome(){if(G&&typeof gStop==="function")gStop();fromHome=false;lessonOn=false;atHome=true;subView=null;gSel=null;render();try{window.scrollTo({top:0});}catch(e){}}
const P_ARROW="M14 5l7 7-7 7-1.4-1.4 4.6-4.6H3v-2h14.2l-4.6-4.6z";
const P_LADDER="M6 2h2v20H6zM16 2h2v20h-2zM8 5h8v2H8zM8 10h8v2H8zM8 15h8v2H8z";
function viewHome(){
  /* a coloured band carries the boy's name and where he holds, so the first
     screen says something about him instead of sitting there empty */
  const h=el("div","hero");
  const top=el("div","htop");
  /* His name was on this band twice: once in the picker and once in the big
     greeting under it. The picker is a control - with one boy on the device
     there is nobody to switch to, so it was pure repetition. It earns its
     place the moment there is a second learner, which is the same test
     settings already uses. His call, 2026-12-11. */
  /* His name was still on the band twice: in the small picker AND in the big
     greeting. The big name IS the picker now - tap it to switch student.
     His call, 2026-12-17. */
  h.appendChild(el("div","heyebrow",lang==="yi"?"ברוך הבא":"Welcome"));
  if(rec){
    const lsel=learnerSelect();lsel.style.cssText="";lsel.className="hname hnamesel";
    lsel.setAttribute("aria-label",lang==="yi"?"תלמיד":"Student");
    h.appendChild(lsel);
    /* a select is as wide as its LONGEST option ("Switch student"), which
       left a gap between the name and its arrow. Size it to the name. */
    if(!(window.CSS&&CSS.supports&&CSS.supports("field-sizing","content")))requestAnimationFrame(()=>{try{
      const cs=getComputedStyle(lsel),cv=document.createElement("canvas").getContext("2d");
      cv.font=cs.fontWeight+" "+cs.fontSize+" "+cs.fontFamily;
      const pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight);
      lsel.style.width=Math.ceil(cv.measureText(rec.name).width+pad+4)+"px";}catch(e){}});
  }else h.appendChild(el("div","hname","\u2014"));
  /* what he is wearing. It used to be a title that opened at a points
     number; now it is the medals themselves, which is the only collection
     left and the one he actually goes looking at. */
  /* the medals pill used to sit in a div of its own, directly above the row
     that held the streak pill - two pills of the same kind on two lines. They
     share the row now. */
  const hrow=el("div","hstats");
  if(rec&&!rec.guest){const tc=medChip();if(tc)hrow.appendChild(tc);}
  if(rec){
    /* This row carried five numbers at equal weight - mastered, in progress,
       points, due, streak - and nothing told a boy which one he was meant to
       care about, so none of them landed. Two were worse than noise.
       "138 געקענט" counts every mastered SKILL, while the bar four lines below
       counts WORDS and read "86 פון 300": two answers to one question with
       nothing on screen saying they count different things. And "אין אַרבעט"
       counts what he has started and not finished, so it GROWS as he works -
       the harder he works, the bigger his unfinished pile looks, on the first
       screen he sees.
       The due chip went too, and not only for room: it counted isDue, which
       means the spacing says show this again, while the review DOOR right
       under it counts skWeak, which means he keeps getting this wrong. Two
       different questions, both wearing the word חזרה, one above the other.
       The door is the one that leads somewhere, so the door kept it.
       What is left is what he is: his name, his medals, his streak, and how
       far along the words he is. His call, 2026-12-11. */
    if(rec.streak){
      const c=el("span","hstat");
      const v=svg(P_FLAME);v.setAttribute("fill","#fff");c.appendChild(v);
      c.appendChild(document.createTextNode(rec.streak+" "+tr().stStreak));
      hrow.appendChild(c);
    }
    if(hrow.childNodes.length)h.appendChild(hrow);
    /* FX.hero: the band is only who he is - name, medals, streak. The words
       bar here repeated the Words door right under it (one counted the
       level, one the whole list), so each door carries its own section's
       progress and the band carries none. His call, 2026-12-22. */
    if(FX.hero){h.classList.add("slim");}else{
    /* the bar is the words, because that is the spine of the whole program */
    const all2=allWords();
    /* MY COPY: "0 of 300" after a whole session read as broken. The bar now
       gives credit on the way to mastering a word, and the line says how many
       he has learned and how many he has started. */
    let wm=0,ws=0,wsum=0;all2.forEach(w=>{const d=rec.skills["w_"+w.k];if(!d)return;
      if(d.m){wm++;wsum+=1;}else if((d.a||0)>0){ws++;wsum+=Math.min(d.st||0,3)/4;}});
    const bar=el("div","hbar");const fill=el("i");
    fill.style.width=(all2.length?Math.max(wsum?1:0,Math.round(100*wsum/all2.length)):0)+"%";
    bar.appendChild(fill);h.appendChild(bar);
    h.appendChild(el("div","hbarlab",lang==="yi"
      ?tr().tpWords+": "+wm+" געקענט · "+ws+" אָנגעהויבן · "+all2.length+" אין גאַנצן"
      :tr().tpWords+": "+wm+" learned · "+ws+" started · "+all2.length+" in all"));
    }
  }
  host.appendChild(h);
  /* learnerBar returns just the confirm row while one of these is set */
  if((renAsk||delAsk)&&rec&&!rec.guest)host.appendChild(learnerBar());

  const g=el("div","doors");
  const acts={};
  const door=(cls,icon,col,t,sub,fn2,off,prog)=>{
    acts[cls]={fn:fn2,t:t,pct:prog?prog.pct:0};
    const b=el("button","door "+cls);b.type="button";
    if(off){b.disabled=true;b.classList.add("off");}
    const ic=el("div","di");ic.style.background=col;ic.appendChild(svg(icon));
    b.appendChild(ic);b.appendChild(el("div","dt",t));b.appendChild(el("div","ds",splitLines(sub)));
    /* MY COPY: how far through his level he is, right on the door */
    if(prog){const pb=el("div","dbar");const pf=el("i");pf.style.width=prog.pct+"%";pb.appendChild(pf);
      b.appendChild(pb);b.appendChild(el("div","dbl",prog.lab));b.classList.add("hasbar");}
    const go=el("div","dgo");go.appendChild(document.createTextNode(tr().gGo));
    const a=svg(P_ARROW);a.setAttribute("fill","currentColor");
    if(lang==="yi")a.style.transform="scaleX(-1)";
    go.appendChild(a);b.appendChild(go);
    b.onclick=()=>{fn2();try{window.scrollTo({top:0});}catch(e){}};g.appendChild(b);
  };
  /* Every door used to land on a chooser, and the first two landed on the SAME
     chooser. Each one now sets his level, builds its own queue and opens the
     lesson, so the first thing he sees is a question. */
  const wl=Math.min(myWordLevel(),unlockedUpTo(VSETS,st=>st.words.map(w=>"w_"+w.k))),
        rl=Math.min(myRootLevel(),unlockedUpTo(SHSETS,st=>st.roots.map(r=>"r_"+r)));
  /* the door used to count shaky WORDS and send him to a words-only drill */
  let nWeak=0;
  try{[1,2,V_AFFIX,3,4].forEach(v=>{nWeak+=revWeakIds(v).length;});}
  catch(e){nWeak=allWords().filter(isHardWord).length;}
  const nDue=dueTotal();
  door("d1",P_BOOK,"linear-gradient(140deg,#C98400,#E8A317)",tr().homeLesson,
    tr().homeLessonS+(FX.hero&&rec&&!rec.guest?"":" \u00b7 "+tr().lvl+" "+VSETS[wl].n),
    ()=>{atHome=false;fromHome=true;view=1;vwMode="quiz";vwReview=false;
      vsSel=[wl];buildMq(true);lessonOn=!!(mq&&mq.length);render();},false,
    rec&&!rec.guest?lvlProg(VSETS[wl].words.map(w=>"w_"+w.k),VSETS[wl].n,
      wl>0&&levelDone(VSETS,st=>st.words.map(w=>"w_"+w.k),wl-1)?VSETS[wl-1].n:null,VSETS.length):null);
  door("d4",P_SPROUT,"linear-gradient(140deg,#10B866,#35DC8B)",tr().homeRoot,
    tr().homeRootS+(FX.hero&&rec&&!rec.guest?"":" \u00b7 "+tr().lvl+" "+SHSETS[rl].n),
    ()=>{atHome=false;fromHome=true;view=2;
      shSel=[rl];dScope="r:all";buildQueue();fitShQueue(rl);
      lessonOn=!!(dq&&dq.length);render();},false,
    rec&&!rec.guest?lvlProg(SHSETS[rl].roots.map(r=>"r_"+r),SHSETS[rl].n,
      rl>0&&levelDone(SHSETS,st=>st.roots.map(r=>"r_"+r),rl-1)?SHSETS[rl-1].n:null,SHSETS.length):null);
  /* MY COPY: prefixes and endings get their own door, like words and shoroshim */
  {const al=Math.min(myLevel(ASETS,aIdsOf),unlockedUpTo(ASETS,aIdsOf));
   door("d5",ABAND[0].icon,"linear-gradient(140deg,#E8622B,#FFA06B)",
    lang==="yi"?"מיינע תחיליות און סופיות":"My prefixes & endings",
    (lang==="yi"?"וואָס יעדער שטיקל מיינט":"What each piece means")+(FX.hero&&rec&&!rec.guest?"":" \u00b7 "+tr().lvl+" "+ASETS[al].n),
    ()=>{atHome=false;fromHome=true;view=V_AFFIX;aLvl=[al];lsSet("asel",aLvl);syncAfx();
      aMode="afd";buildAq();lessonOn=!!(aq&&aq.length);render();},false,
    rec&&!rec.guest?lvlProg(ASETS[al].ids,ASETS[al].n,
      al>0&&levelDone(ASETS,aIdsOf,al-1)?ASETS[al-1].n:null,ASETS.length):null);}
  door("d2",P_TROPHY,"linear-gradient(140deg,#E8622B,#F59E0B)",tr().homeReview,
    nWeak?(tr().homeReviewS+" \u00b7 "+nWeak):tr().weakNone,
    ()=>{atHome=false;fromHome=true;
      if(!revStart()){view=1;vwMode="quiz";vwReview=true;buildMq(false);
        lessonOn=!!(mq&&mq.length);render();}},!nWeak);
  const wTop=weakTopic(), wGame=wTop?pickGame(wTop):null;
  /* "וואו האַלט ער?" was buried in the ווערטער tab, so a boy who had just been
     added never met it. It stands on the home screen until he has answered
     anything at all, and then it is gone. */
  if(rec&&!rec.guest&&!hasStarted()&&!rec.placed&&!(FX.teacher&&!melamed))
    door("dpl",P_STAR,"linear-gradient(140deg,#7C5CFF,#B14BE0)",tr().place,
      lang==="yi"?"געפין אויס וואו דו האַלטסט — דו דאַרפסט נישט אָנהויבן פון אָנהייב"
                 :"Find out where you're holding - no need to start from the beginning",
      ()=>{atHome=false;fromHome=true;plQ=null;subView="place";render();});
  /* the Play door is gone: it did exactly what the Games tab right above it
     does. His call, 2026-12-22. */
  /* FX.go: one big button over the doors. It opens whichever of his three
     lessons he is furthest behind in, so a boy who does not know where to
     start does not have to choose. */
  if(FX.go&&rec){
    const pick=["d1","d4","d5"].filter(k=>acts[k])
      .sort((a,b)=>acts[a].pct-acts[b].pct)[0];
    if(pick){
      const kg=el("button","btn keepgo");kg.type="button";
      kg.style.cssText="display:block;width:100%;margin:16px 0 4px;padding:18px 16px;font-size:1.25rem;font-weight:800;border-radius:16px";
      kg.appendChild(document.createTextNode((lang==="yi"?"גיי ווייטער ▸ ":"Keep going ▸ ")));
      const sm=el("div",null,acts[pick].t);sm.style.cssText="font-size:.9rem;font-weight:500;opacity:.9;margin-top:4px";
      kg.appendChild(sm);
      kg.onclick=acts[pick].fn;
      host.appendChild(kg);
    }
  }
  host.appendChild(g);
  if(rec){
    /* The medals used to be a label and a row of three little discs that said
       nothing, and the prizes were a second strip under it reading off the
       same points number. Both are gone. What stands here now is the three he
       is closest to, each with the number on it, because that number is the
       thing that pulls him and it should not be one tap away. */
    const near=medNear(rec,3);
    const card=el("div","mcase");
    const hd=el("div","mcaseh");
    hd.appendChild(el("span","ml",tr().badges));
    const cc=el("span","mcc");cc.textContent=medCount(rec)+" / "+MEDALS.length;
    hd.appendChild(cc);
    card.appendChild(hd);
    if(!near.length){
      card.appendChild(el("div","mn",lang==="yi"?"אַלע געוואונען":"All won"));
    }else near.forEach(x=>{
      const md=x.m,cur=Math.min(x.cur,md.n),left=md.n-cur;
      const row=el("div","mcrow");
      row.style.setProperty("--mf",'var(--mf-'+md.f+')');
      row.appendChild(medDisc(md,false,42));
      const t=el("div","mct");
      t.appendChild(el("div","mcn",lang==="yi"?md.he:md.en));
      t.appendChild(el("div","mcd",(lang==="yi"?md.dhe:md.den)+" · "+tr().mdMore.replace("{n}",nFmt(left))));
      const b=el("div","mbar");const f=el("i");
      f.style.width=Math.round(100*cur/md.n)+"%";b.appendChild(f);t.appendChild(b);
      row.appendChild(t);
      const n=el("div","mcnum");n.textContent=nFmt(cur)+" / "+nFmt(md.n);
      row.appendChild(n);
      card.appendChild(row);});
    card.onclick=()=>{atHome=false;fromHome=false;subView="badges";render();try{window.scrollTo({top:0});}catch(e){}};
    card.style.cursor="pointer";
    host.appendChild(card);
  }
}
/* Hebrew inside an English sentence: each run goes in its own <bdi> so the
   surrounding punctuation stays where it was typed */
function hebIsolate(t){
  const esc=String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  /* A short Hebrew run is held on one line. Letting one wrap inside an English
     sentence broke \u05DE \u05E9 \u05D4 \u05D5 \u05DB \u05DC \u05D1 across two lines and left the full stop on
     the wrong side of what was left of it. */
  return esc.replace(/[\u0591-\u05F4]+(?:[ "'\u05F3\u05F4\u05BE-]+[\u0591-\u05F4]+)*/g,
    m=>(m.length<=26?'<bdi style="white-space:nowrap">':"<bdi>")+m+"</bdi>");
}
function viewRules(){
  host.appendChild(sectionBand(7));
  /* There used to be a "שווערער / Advanced" switch here. It hid the סמיכות
     page and the seven binyanim behind it, which meant a boy who could have
     read them never saw they existed - his call, 2026-12-10: every כלל is
     simply listed. The switch ALSO gated the binyan step inside the שורש
     drill, which is a different thing entirely, so deleting it outright would
     have quietly changed what every boy is asked. That half kept its meaning
     and moved to settings under its own name, where a melamed can find it. */
  /* the rules read in whichever language is on, not only in loshon kodesh */
  /* Everything sat open, so the whole tab was one long scroll and he could
     not see what was in it. Each rule is a fold now - the first one open, the
     rest a list of headings he can open as he needs them. */
  RULES.forEach((r,ri)=>{
    const en=(lang!=="yi")&&r.eb;
    const ttl=el("span","foldt");
      /* i3: every rule carries yh, a heading in Yiddish. Before this there was
       no Yiddish heading field at all, so the Yiddish reader got Hebrew prose
       as the title of every rule - a title he could not read sitting on top of
       a body he could. r.h stays: it is the loshon-kodesh name of the rule and
       the fallback if a rule is ever added without yh. */
    if(en)ttl.innerHTML=hebIsolate(r.eh); else ttl.textContent=r.yh||r.h;
    /* One block of text read as a wall. Each sentence is its own paragraph
       now, and the type is bigger - these are the pages a boy actually has to
       read and understand, not a reference card. */
    /* A rule written as several lines keeps the lines it was typed with -
       bullets and worked examples do not survive being re-split on full
       stops. The older rules are single runs of sentences and still split
       the old way; none of them contains a newline, so nothing moved. */
    const raw=String(en?r.eb:r.b);
    const parts=(raw.indexOf("\n")>=0?raw.split("\n")
      :raw.split(/(?<=[.!?])\s+(?=[^\s])/)).filter(x=>x.trim());
    const wrap=el("div");
    (parts.length?parts:[en?r.eb:r.b]).forEach(t=>{
      const b=el("div","body rulep");
      /* in English every Hebrew run is its own bidi island, or the full stop at
         the end of an English sentence jumps to the wrong side of it */
      if(en){b.innerHTML=hebIsolate(t);
        b.style.cssText="direction:ltr;text-align:left;font-family:var(--f-en)";}
      else b.textContent=t;
      wrap.appendChild(b);});
    host.appendChild(fold("rl_"+ri,ttl,"",box=>{box.appendChild(wrap);},ri===0,7));});
  /* one block of pointed loshon kodesh, the same on the English side - a boy
     got nothing out of it either way. Short lines, in the language he is in. */
  const c2=document.createDocumentFragment();
  const yi2=(lang==="yi");
  (yi2?[
    'יעדער פּועל געהערט צו איינער פון פיר גרופּעס: זָכָר יָחִיד, זָכָר רַבִּים, נְקֵבָה יְחִידָה, נְקֵבָה רַבּוֹת.',
    'אין יעדער גרופּע זיינען דריי צייטן מאָל דריי גופים — צוזאַמען 9 קאַרטלעך.',
    'דער זייגער זאָגט די צייט: 2:00 עבר, 3:00 הוה, 4:00 עתיד. זיי שטייען פון רעכטס צו לינקס.',
    'די פּנימער זאָגן דעם גוף: גוף ראשון איז דער וואָס רעדט, גוף שני איז דער צו וועמען מען רעדט, גוף שלישי איז דער פון וועמען מען רעדט.',
    'אין הוה זיינען אַלע דריי גופים די זעלבע.'
  ]:[
    "Every verb belongs to one of four groups: זָכָר יָחִיד, זָכָר רַבִּים, נְקֵבָה יְחִידָה, נְקֵבָה רַבּוֹת.",
    "Each group holds three tenses times three persons \u2014 nine cards in all.",
    "The clock tells you the tense: 2:00 past, 3:00 present, 4:00 future. They run right to left.",
    "The faces tell you the person: first person is the one speaking, second person is the one spoken to, third person is the one spoken about.",
    "In the present, all three persons look the same."
  ]).forEach(t=>{
    const d2=el("div","body",t);
    d2.style.marginTop="6px";
    if(!yi2){d2.innerHTML=hebIsolate(t);
      d2.style.cssText+=";direction:ltr;text-align:left;font-family:var(--f-en)";}
    c2.appendChild(d2);});
  host.appendChild(fold("rl_groups",yi2?'פיר גרופּעס, 9 קאַרטלעך':"Four groups, nine cards","",
    box=>{box.appendChild(c2);},false,7));
  /* The seven used to be a three-column table of סימנים and nothing else. A
     boy cannot learn what a בנין IS from a column headed "how to spot it" -
     he learns to recognise one without ever being told what it does. Six of
     them are three ACTIVE/PASSIVE pairs and the seventh stands alone, and
     saying THAT out loud is the thing that makes seven of them hold together.
     The one-line meanings are the same ones already on the binyan card in
     ווערטער (seq 260), so a boy meets one wording, not two. */
  const yB=(lang==="yi");
  const B7=[
   {n:'קַל (פָּעַל)',
    ym:'ער טוט עס',em:'He does it',
    ys:'אין עבר קומט גאָרנישט צו צום שורש, און אין דער מיטלסטער שורש־אות איז נישטאָ קיין דגש. אין עתיד שטייט פאָרנט אַן אות פון אית״ן',
    es:'In the past nothing is added to the shoresh, and the middle ROOT letter has no דגש. In the future an אית״ן letter stands in front',
    ex:'בָּרָא · אָמַר · שָׁמַר',
    ymore:'די פּשוטע פאָרעם. ער טוט די זאַך אַליין.',
    emore:'The plain form. He does the thing himself.'},
   {n:'נִפְעַל',
    ym:'עס ווערט געטאָן צו אים',em:'It is done to him',
    ys:'אַ נ׳ פאַרן שורש אין עבר און אין הוה. אין עתיד ווערט די נ׳ איינגעשלונגען, און עס בלייבט אַ דגש אין דער ערשטער שורש־אות — ביי א ה ח ע ר קומט אַ צירי אַנשטאָט',
    es:'A נ in front of the shoresh in the past and present. In the future the נ is swallowed and leaves a דגש in the FIRST ROOT letter — with א ה ח ע ר a צירי stands in for it',
    ex:'נִמְצָא · נִשְׁבַּע · יִקָּווּ',
    ymore:'דער פּאַסיוו פון קל. נישט ער טוט די זאַך — מען טוט זי מיט אים.',
    emore:'The passive of קל. He is not doing the thing — it is being done to him.'},
   {n:'פִּעֵל',
    ym:'אָפט: ער טוט עס שטאַרק',em:'Often: he does it strongly',
    ys:'אַ דגש אין דער מיטלסטער שורש־אות. אין עבר אַ חיריק אונטער דער ערשטער שורש־אות (דִּבֵּר); אין הוה און עתיד האָט די אות פאָרנט אַ שוא (מְדַבֵּר, יְדַבֵּר) — ביי א ה ח ע ר אין מיטן אַ צירי אָדער אַ קמץ אַנשטאָט',
    es:'A דגש in the middle ROOT letter. In the past a חיריק under the first root letter (דִּבֵּר); in the present and future the letter in front carries a שוא (מְדַבֵּר, יְדַבֵּר) — with א ה ח ע ר in the middle a צירי or קמץ stands in',
    ex:'דִּבֶּר · צִוָּה · יְדַבֵּר',
    ymore:'אָפט ווי קל, נאָר שטאַרקער: מער, אָדער נאָך אַ מאָל און נאָך אַ מאָל. אָבער נישט תמיד — דִּבֵּר איז פשוט רעדן.',
    emore:'Often like קל but stronger: more of it, or again and again. But not always — דִּבֵּר is simply speaking.'},
   {n:'פֻּעַל',
    ym:'עס ווערט געטאָן צו אים שטאַרק',em:'It is done to him strongly',
    ys:'אַ דגש אין דער מיטלסטער שורש־אות ווי ביי פיעל — נאָר די ערשטע שורש־אות האָט אַן ״אוּ״ (אַ קובוץ אָדער אַ שורוק). אין הוה און עתיד האָט די אות פאָרנט אַ שוא',
    es:'A דגש in the middle ROOT letter as in פיעל — but the FIRST ROOT letter carries an "oo" (a קובוץ or a שורוק). In the present and future the letter in front carries a שוא',
    ex:'לֻקַּח · יֻלַּד · קֻבַּר',
    ymore:'דער פּאַסיוו פון פּיעל. דער זעלבער שטאַרקער פּועל, נאָר ער ווערט געטאָן צו אים.',
    emore:'The passive of פיעל. The same strong action, only it is being done to him.'},
   {n:'הִפְעִיל',
    ym:'געווענליך: ער מאַכט אַן אַנדערן טאָן',em:'Usually: he makes someone else do it',
    ys:'אַן אות פאַרן שורש: אַ ה׳ אין עבר, אַ מ׳ אין הוה, אַ י׳ אין עתיד — אין הוה און עתיד מיט אַ פתח. און אַ חיריק מיט אַ י׳ פאַר דער לעצטער שורש־אות',
    es:'A letter added in front of the shoresh: ה in the past, מ in the present, י in the future — with a פתח in the present and future. And a חיריק-י before the last ROOT letter',
    ex:'הִגִּיד · הִבְדִּיל · מַבְדִּיל',
    ymore:'געווענליך מאַכט ער אַז אַן אַנדערער זאָל טאָן. אָבער אַ סך פעלים וואוינען פשוט אין הפעיל: הִגִּיד (ער האָט דערציילט) מאַכט קיינעם נישט טאָן — און עס איז פונקט אַזוי אַ הפעיל.',
    emore:'Usually he makes someone else do it. But many verbs simply live in הפעיל: הִגִּיד (he told) makes nobody do anything — and it is still a הפעיל.'},
   {n:'הֻפְעַל',
    ym:'מען מאַכט אַז עס זאָל געטאָן ווערן צו אים',em:'Someone makes it be done to him',
    ys:'אַן אות פאַרן שורש ווי ביי הפעיל — ה׳ אין עבר, מ׳ אין הוה, י׳ אין עתיד — און די צוגעלייגטע אות האָט אַן ״אוּ״: אַ קובוץ, אַ שורוק, אָדער אַ קמץ קטן. דער שורש אַליין בלייבט ווי ער איז',
    es:'A letter added in front as in הפעיל — ה in the past, מ in the present, י in the future — and that ADDED letter carries an "oo": a קובוץ, a שורוק, or a קמץ קטן. The shoresh itself is untouched',
    ex:'הוּרַד · וְהוּבָא · וַיֻּגַּד',
    ymore:'דער פּאַסיוו פון הפעיל.',
    emore:'The passive of הפעיל.'},
   {n:'הִתְפַּעֵל',
    ym:'ער טוט עס צו זיך אַליין',em:'He does it to himself',
    ys:'הִתְ פאָרנט אין עבר, מִתְ אין הוה, יִתְ אין עתיד, און אַ דגש אין דער מיטלסטער שורש־אות. ביי שׁ שׂ ס צ בייט זיך די ת׳ אויס מיט דער ערשטער שורש־אות: הִשְׁתַּמֵּר',
    es:'הִתְ in front in the past, מִתְ in the present, יִתְ in the future, and a דגש in the middle ROOT letter. With שׁ שׂ ס צ the ת swaps places with the first root letter: הִשְׁתַּמֵּר',
    ex:'הִתְהַלֵּךְ · וַיִּתְחַבֵּא · וַיִּתְעַצֵּב',
    ymore:'דער וואָס טוט און דער וואָס מען טוט מיט אים איז דער זעלבער.',
    emore:'The one doing it and the one it is done to are the same person.'}
  ];
  const B7G=[
   {y:'די פּשוטע פּאָר',e:'The plain pair',r:[0,1]},
   {y:'די שטאַרקע פּאָר',e:'The strong pair',r:[2,3]},
   {y:'די פּאָר וואָס מאַכט אַן אַנדערן טאָן',e:'The pair that makes someone else do it',r:[4,5]},
   {y:'שטייט אַליין',e:'Stands on its own',r:[6]}
  ];
  const c=document.createDocumentFragment();
  [yB?'אַ בנין זאָגט דיר ווי אַזוי די זאַך געשעט: ווער טוט עס, און צו וועמען.'
     :'A binyan tells you how the action happens: who does it, and to whom.',
   yB?'זעקס פון זיי גייען אין דריי פּאָרן — איינער טוט, און ביי איינעם ווערט עס געטאָן צו אים. דער זיבעטער שטייט אַליין.'
     :'Six of them go in three pairs — one does it, and in the other it is done to him. The seventh stands on its own.'
  ].forEach(t=>{
    const d=el("div","body rulep");
    if(yB)d.textContent=t;
    else{d.innerHTML=hebIsolate(t);
      d.style.cssText="direction:ltr;text-align:left;font-family:var(--f-en)";}
    c.appendChild(d);});
  B7G.forEach(g=>{
    const gw=el("div","b7grp");
    gw.appendChild(el("div","b7gh",yB?g.y:g.e));
    g.r.forEach(i=>{
      const b=B7[i],card=el("div","b7card");
      const top=el("div","b7top");
      top.appendChild(el("span","b7n",b.n));
      top.appendChild(el("span","b7m",yB?b.ym:b.em));
      card.appendChild(top);
      const row=(k,v,heb)=>{
        const r=el("div","b7r");
        r.appendChild(el("span","b7k",k));
        const vv=el("span","b7v"+(heb?" heb":""));
        if(yB||heb)vv.textContent=v; else vv.innerHTML=hebIsolate(v);
        r.appendChild(vv);card.appendChild(r);};
      row(yB?'דער סימן':'How to spot it',yB?b.ys:b.es,false);
      row(yB?'ביישפּילן':'Examples',b.ex,true);
      const mo=el("div","b7more");
      if(yB)mo.textContent=b.ymore; else mo.innerHTML=hebIsolate(b.emore);
      card.appendChild(mo);
      gw.appendChild(card);});
    c.appendChild(gw);});
  host.appendChild(fold("rl_bin7",
    yB?"די זיבן בנינים":"The seven binyanim","",
    box=>{box.appendChild(c);},false,7));

  /* HOW TO TELL WHICH BINYAN - Drills' handover, 2026-12-17. A binyan is
     known by its SHAPE; the meaning only confirms afterwards. Every line
     below came out of a fault a boy or a melamed actually hit. Both languages,
     same lines, same examples. */
  const HT=yB?{
    t:'ווי אַזוי דערקענט מען אַ בנין?',
    steps:['שרייב קודם אויס דעם שורש.',
      'געפין די אותיות אינעם וואָרט וואָס זיינען נישט פונעם שורש.',
      'קוק וועלכע נקודה עס שטייט אויף זיי.',
      'ערשט יעצט קוק אויף דער באַדייטונג — נאָר כדי צו זען אַז דו האָסט גוט געטראָפן. פאַסט נישט די באַדייטונג? גיי צוריק צו נומער 1. די באַדייטונג איז נישט שטאַרקער ווי די פאָרעם.'],
    lines:['די אות פאָרנט זאָגט דיר די משפחה. אַן ״אוּ״ זאָגט דיר אַז עס איז דער פאַסיוו (מען טוט צו אים). און וואו דאָס ״אוּ״ שטייט — אויף אַ שורש־אות אָדער אויף אַ צוגעלייגטער אות — דאָס זאָגט דיר צי עס איז פֻּעַל אָדער הֻפְעַל.',
      'וַיְבָרֶךְ און וַיַּבְדֵּל הייבן זיך ביידע אָן מיט וַי. אין וַיְבָרֶךְ האָט די י׳ אַ שוא — די משפחה פון פִּעֵל. אין וַיַּבְדֵּל האָט די י׳ אַ פתח — די משפחה פון הִפְעִיל. די נקודה אויף דער אות פאָרנט מאַכט דעם גאַנצן חילוק.',
      'דאָס ״אוּ״ איז נישט תמיד אַ קובוץ. אין הֻפְעַל איז עס אָפט אַ קמץ קטן, וואָס זעט אויס פונקט ווי אַ קמץ: הָגְלָה, מָשְׁזָר. אין פֻּעַל קען עס זיין אַ שורוק. קוק נישט נאָר אויף איין סימן — קוק וועלכע אות עס טראָגט.',
      'ביי הִתְפַּעֵל: איז די ערשטע שורש־אות אַ שׁ, שׂ, ס אָדער צ, בייטן זיך די ת׳ און די אות אויס די ערטער: הִשְׁתַּמֵּר (שׁ-מ-ר), מִסְתַּתֵּר (ס-ת-ר). זוכסטו ״הִתְ״ פאָרנט, וועסטו עס דאָ נישט געפינען!']
  }:{
    t:'How to tell which binyan',
    steps:['Write the shoresh down first.',
      'Find the letters in the word that are NOT in the shoresh.',
      'See what vowel is sitting on them.',
      'Only now check the meaning — to confirm your answer, never to reach it. If the meaning does not fit, go back to step 1. The meaning does not overrule the shape.'],
    lines:['The prefix tells you the family. A u-vowel tells you it is the passive. And where that u sits — on a root letter or on an added letter — tells פועל from הופעל.',
      'Both וַיְבָרֶךְ and וַיַּבְדֵּל begin with וַי. The י of וַיְבָרֶךְ has a sheva — the פיעל family. The י of וַיַּבְדֵּל has a patach — the הפעיל family. The vowel on the prefix is the whole difference.',
      'The u is not always a kubutz. In הופעל it is often a kamatz katan, written exactly like a kamatz: הָגְלָה, מָשְׁזָר. In פועל it can be a shuruk. Don\'t hunt for one mark — look at which letter is carrying it.',
      'In התפעל: if the first root letter is שׁ, שׂ, ס or צ, the ת swaps places with it: הִשְׁתַּמֵּר (שׁ-מ-ר), מִסְתַּתֵּר (ס-ת-ר). Look for הִתְ in front and you will not find it there.']
  };
  const DG=yB?{
    t:'דריי פאַלן מיטן דגש',
    lines:['אַ דגש מיינט נישט תמיד אַז אַן אות איז טאָפל. אָפט איז עס אַן איינגעשלונגענע שורש־אות: אין הֻגַּד איז דער דגש אין דער ג׳ די נ׳ פונעם שורש (נ-ג-ד). אין יֻקַּח איז דער דגש אין דער ק׳ די ל׳ (ל-ק-ח). אין יִשָּׁמֵר איז דער דגש אין דער שׁ׳ די נ׳ פון נִפְעַל. אַלע דריי זעען אויס ווי פֻּעַל — און זיינען נישט.',
      'אַ דגש קל: ב ג ד כ פ ת אין אָנהייב פון אַ וואָרט האָבן אָפט אַ דגש, און ער זאָגט גאָרנישט וועגן דעם בנין. דִּבֵּר האָט צוויי דגשים — נאָר דער צווייטער, אין דער ב׳, איז פון פִּעֵל.',
      'א ה ח ע ר נעמען קיין מאָל נישט קיין דגש. אַ פִּעֵל אויף אַזאַ שורש ווייזט נישט קיין טאָפלטע אות: בֵּרֵךְ איז אַ פִּעֵל, און די ר׳ אין מיטן האָט גאָרנישט. דערפאַר ווערט די נקודה אויף דער ערשטער אות לענגער — אַ צירי. דאָרט גיי נאָך די נקודות, נישט נאָכן פינטל.']
  }:{
    t:'Three traps about the dagesh',
    lines:['A dagesh is not always a doubling. Often it is a SWALLOWED root letter: in הֻגַּד the dagesh in the ג is the נ of the root (נ-ג-ד); in יֻקַּח the dagesh in the ק is the ל (ל-ק-ח); in יִשָּׁמֵר the dagesh in the שׁ is the נפעל\'s נ. All three look like פועל and are not.',
      'A dagesh kal: ב ג ד כ פ ת at the start of a word often carry a dagesh, and it says nothing about the binyan. דִּבֵּר carries two dots — only the second one, in the ב, is the פיעל.',
      'א ה ח ע ר never take a dagesh, so a פיעל built on one shows no doubling anywhere: בֵּרֵךְ is a פיעל whose middle letter carries nothing, and the vowel on the first root letter stretches to a tsere to make up for it. There, go by the vowels and not the dot.']
  };
  const para=(box,t,bold)=>{const d=el("div","body rulep");
    if(yB)d.textContent=t;else{d.innerHTML=hebIsolate(t);
      d.style.cssText="direction:ltr;text-align:left;font-family:var(--f-en)";}
    d.style.marginTop="8px";if(bold)d.style.fontWeight="700";box.appendChild(d);};
  host.appendChild(fold("rl_binhow",HT.t,"",box=>{
    const ol=document.createElement("ol");ol.className="body rulep";
    ol.style.cssText="margin:6px 0;padding-inline-start:1.6em;"+(yB?"direction:rtl":"direction:ltr;font-family:var(--f-en)");
    HT.steps.forEach(t=>{const li=document.createElement("li");li.style.margin="6px 0";
      if(yB)li.textContent=t;else li.innerHTML=hebIsolate(t);ol.appendChild(li);});
    box.appendChild(ol);
    para(box,yB?BMEANLINE.yi:BMEANLINE.en,true);
    HT.lines.forEach(t=>para(box,t));
  },false,7));
  host.appendChild(fold("rl_dagesh",DG.t,"",box=>{
    DG.lines.forEach((t,i)=>para(box,(i+1)+". "+t));
  },false,7));

  /* The reason half the binyan examples look like they break their own סימן:
     five letters can never hold a דגש, so something else stands in for it. */
  const c3=document.createDocumentFragment();
  const en3=(lang!=="yi");
  const h3b=el("span","foldt");
  /* i3, found walking the tab: the heading was missing its נישט - "וואָס קריגן
     קיין דגש" does not parse, and the body right under it says it correctly. */
  const HE3='פינף אותיות וואָס קריגן נישט קיין דגש — א ה ח ע ר';
  const EN3='Five letters that never take a דגש — א ה ח ע ר';
  if(en3)h3b.innerHTML=hebIsolate(EN3); else h3b.textContent=HE3;
  /* It was one wall of pointed loshon kodesh on the Yiddish side and one
     unbroken English paragraph on the other. Five short pieces instead. */
  const P3=(lang==="yi")?[
   'פינף אותיות קריגן קיין מאָל נישט קיין דגש: א ה ח ע ר.',
   'ווען דער דגש פונעם בנין דאַרף קומען אויף איינער פון זיי, פּאַסירט איינס פון צוויי.  (1) די נקודה פאַר איר ווערט לענגער אַנשטאָט דעם דגש — אַ חיריק ווערט אַ צירי, אַ פּתח ווערט אַ קמץ.  (2) גאָרנישט בייט זיך — די נקודה בלייבט ווי זי איז, און דעם דגש פאַרשטייט מען פון זיך אַליין.',
   'א און ר גייען כּמעט תמיד דעם ערשטן וועג. ה, ח און ע גייען אַ מאָל אַזוי און אַ מאָל אַזוי.',
   'אין נפעל קומט דער דגש אויף דער ערשטער אות פונעם שורש: יִקָּווּ — די ק׳ נעמט אים.  אָבער יֵרָאֶה (ר-א-ה), יֵאָכֵל (א-כ-ל) און יֵעָשֶׂה (ע-שׂ-ה) הויבן זיך אָן מיט ר, א און ע, וואָס קענען נישט — דערפאַר איז דער חיריק געוואָרן אַ צירי.  דער צירי אַליין איז שוין אַ סימן פון נפעל.',
   'אין פּיעל קומט דער דגש אויף דער מיטלסטער אות: דִּבֶּר — די ב׳ נעמט אים.  אָבער בֵּרַךְ (ב-ר-ך) האָט אַ ר׳ אין מיטן, און דער חיריק איז געוואָרן אַ צירי.  וַיְמָאֵן (מ-א-ן) האָט אַן א׳, און דער פּתח איז געוואָרן אַ קמץ.  וַיְנַחֵם (נ-ח-ם) האָט אַ ח׳, און דער פּתח איז פשוט געבליבן ווי ער איז.'
  ]:[
   "Five letters never take a דגש: א ה ח ע ר.",
   "So when a binyan\u2019s דגש would fall on one of them, one of two things happens. (1) The vowel in front stretches to make up for it \u2014 a חיריק becomes a צירי, a פתח becomes a קמץ. (2) Nothing changes \u2014 the short vowel stays and the doubling is simply understood.",
   "א and ר almost always take the first path. ה, ח and ע go either way.",
   "In נפעל the דגש belongs on the first root letter: יִקָּווּ \u2014 the ק takes it. But יֵרָאֶה (ר-א-ה), יֵאָכֵל (א-כ-ל) and יֵעָשֶׂה (ע-שׂ-ה) begin with ר, א and ע, which cannot, so the חיריק became a צירי. That צירי is itself a sign of נפעל.",
   "In פיעל the דגש belongs on the middle letter: דִּבֶּר \u2014 the ב takes it. But בֵּרַךְ (ב-ר-ך) has a ר in the middle, so the חיריק became a צירי. וַיְמָאֵן (מ-א-ן) has an א, so the פתח became a קמץ. And וַיְנַחֵם (נ-ח-ם) has a ח, where the פתח simply stayed."
  ];
  P3.forEach(t=>{
    const b3=el("div","body");
    b3.style.marginTop="6px";
    if(en3){b3.innerHTML=hebIsolate(t);
      b3.style.cssText+=";direction:ltr;text-align:left;font-family:var(--f-en)";}
    else b3.textContent=t;
    c3.appendChild(b3);});
  host.appendChild(fold("rl_five",h3b,"",box=>{box.appendChild(c3);},false,7));

  smichusCard();
  if(typeof trRulesFold==="function")trRulesFold();
  rlGroup();
}
/* Related klalim under one button - his board, 2026-12-21: "all the prefix
   and suffix rules under one button, which opens the sub-rules". Built AFTER
   the folds, by moving them, so no rule's own code changed. */
const BT_SMALL=["a","an","the","and","or","but","of","at","in","on","to","by","for","from","as","is"];
function bookTitle(t){
  let first=true;const ws=String(t).match(/[A-Za-z][A-Za-z']*/g)||[];let n=0;
  return String(t).replace(/[A-Za-z][A-Za-z']*/g,w=>{
    const lo=w.toLowerCase();n++;
    const keep=!first&&n<ws.length&&BT_SMALL.indexOf(lo)>=0&&lo!=="is";
    first=false;
    return keep?lo:w.charAt(0).toUpperCase()+w.slice(1);
  });
}
function rlGroup(){
  const yi=lang==="yi";
  /* in the order of the sections across the top (board, 2026-12-22), with
     book-title names; the leftover word rules come last */
  const G=[
    {k:"shoresh",yi:"געפינען דעם שורש",en:"Finding the Shoresh",ids:["rl_7","rl_8"]},
    {k:"affix",yi:"תחיליות און סופיות",en:"Prefixes & Suffixes",ids:["rl_0","rl_1","rl_2","rl_3","rl_4","rl_5","rl_6","rl_9"]},
    {k:"verb",yi:"גוף און זמן",en:"Person & Tense",ids:["rl_groups"]},
    {k:"bin",yi:"בנינים",en:"Binyanim",ids:["rl_bin7","rl_binhow","rl_dagesh","rl_five"]},
    {k:"trop",yi:"טעמים מפסיקים",en:"Stop Signs",ids:["rl_trop"]},
    {k:"words",yi:"נאָך כללים",en:"Additional Rules",ids:["rl_10","rl_smichus"]}];
  const kids=Array.prototype.slice.call(host.children).filter(x=>x.tagName==="DETAILS"&&x.dataset&&x.dataset.k);
  if(!kids.length)return;
  const mark=document.createComment("rg");host.insertBefore(mark,kids[0]);
  const out=[];
  G.forEach(g=>{
    const items=g.ids.map(id=>kids.filter(x=>x.dataset.k===id)[0]).filter(Boolean);
    if(!items.length)return;
    items.forEach(x=>{if(x.parentNode)x.parentNode.removeChild(x);});
    /* one rule alone is already one button - it only takes the group's name */
    if(items.length<2){const t=items[0].querySelector("summary .foldt");if(t)t.textContent=yi?g.yi:g.en;out.push(items[0]);return;}
    items.forEach(x=>x.classList.add("subfold"));
    out.push(fold("rg_"+g.k,(yi?g.yi:g.en)+" ("+items.length+")","",box=>{
      const w=el("div","rgbox");items.forEach(x=>w.appendChild(x));box.appendChild(w);},false,7));
  });
  /* anything not in a group stays, after them */
  kids.forEach(x=>{if(x.parentNode===host)out.push(x);});
  out.forEach(x=>{if(x.parentNode)x.parentNode.removeChild(x);host.insertBefore(x,mark);});
  host.removeChild(mark);
  /* every title reads like a book title in English; the Hebrew in a title
     keeps its own direction */
  if(!yi)host.querySelectorAll("summary .foldt").forEach(t=>{
    t.innerHTML=hebIsolate(bookTitle(t.textContent));});
}
/* ---------- סמיכות, the part that has no exceptions ---------- */
const SMICHUS=[
 {g:"ה",a:"חַיָּה",b:"חַיַּת הַשָּׂדֶה",yi:"די חיה פונעם פעלד",en:"the animal of the field"},
 {g:"ה",a:"שָׂפָה",b:"שְׂפַת הַיְאֹר",yi:"דער ברעג פונעם טייך",en:"the bank of the river"},
 {g:"ה",a:"תּוֹרָה",b:"תּוֹרַת מֹשֶׁה",yi:"די תורה פון משה",en:"the Torah of Moshe"},
 {g:"ה",a:"בְּהֵמָה",b:"בֶּהֱמַת הָאָרֶץ",yi:"די בהמה פון דער ערד",en:"the animal of the land"},
 {g:"ים",a:"בָּנִים",b:"בְּנֵי יִשְׂרָאֵל",yi:"די קינדער פון ישראל",en:"the children of Yisroel"},
 {g:"ים",a:"אֲנָשִׁים",b:"אַנְשֵׁי הָעִיר",yi:"די מענטשן פון דער שטאָט",en:"the men of the city"},
 {g:"ים",a:"דְּבָרִים",b:"דִּבְרֵי הַתּוֹרָה",yi:"די ווערטער פון דער תורה",en:"the words of the Torah"},
 {g:"ים",a:"יָמִים",b:"יְמֵי הַשָּׁבוּעַ",yi:"די טעג פון דער וואָך",en:"the days of the week"}
];
function smichusCard(){
  const c=el("div","rule");
  /* i9: this was one block of four long sentences. It is a page a boy has to
     read and understand, so it reads the way the כללים folds do - a sentence
     to a paragraph, and the two changes on lines of their own, where they sit
     right above the two chips that say the same thing. The bigger type was
     already there: .rule .body carries it. */
  const SMP = (lang==="yi")?[
   'ווען צוויי ווערטער שטייען צוזאַמען — ווי "די חיה פון דעם פעלד" — בייט זיך דער ערשטער וואָרט.',
   'דאָ זיינען די צוויי בייטן וואָס גייען אַלע מאָל אַזוי, אָן קיין אויסנאַמען:',
   'אַ וואָרט וואָס ענדיגט זיך מיט ה׳ ענדיגט זיך איצט מיט ת׳.',
   'אַ וואָרט וואָס ענדיגט זיך מיט ים ענדיגט זיך איצט מיט י׳.',
   'דער ניקוד קען זיך אויך בייטן — דאָס נעמט מען אָפּ פון די ביישפּילן, נישט פון אַ כלל.'
  ]:[
   'When two words stand together \u2014 as in "the animal of the field" \u2014 the first word changes.',
   'These two changes never have exceptions:',
   'A word ending in ה now ends in ת.',
   'A word ending in ים now ends in י.',
   'The nikud can change too, and that is learned from the examples rather than from a rule.'
  ];
  SMP.forEach(t=>{
    const b=el("div","body rulep");
    /* in English every Hebrew run is its own bidi island, or the full stop at
       the end of an English sentence jumps to the wrong side of it - and these
       sentences end in a Hebrew letter, which is exactly that case */
    if(lang==="yi")b.textContent=t;
    else{b.innerHTML=hebIsolate(t);
      b.style.cssText="direction:ltr;text-align:left;font-family:var(--f-en)";}
    c.appendChild(b);});
  const lg=el("div","chiprow");lg.style.marginTop="10px";
  lg.appendChild(el("span","chiplab","ה ← ת"));
  lg.appendChild(el("span","chiplab","ים ← י"));
  c.appendChild(lg);
  const grid=el("div","smgrid");
  SMICHUS.forEach(x=>{
    /* The card used to be a button that revealed its own answer on a tap.
       A boy reading the page had to tap eight times to see eight examples,
       and nothing was gained by hiding them - his call, 2026-12-10: the card
       says everything. It is a div now, not a button, because nothing
       happens when you press it. */
    const t=el("div","smcard");
    t.appendChild(el("div","sma",x.a));
    /* the arrow means "becomes", so it has to point the way the reader is
       going - it was ← on both sides, which reads backwards in English */
    t.appendChild(el("div","smar",lang==="yi"?"←":"→"));
    t.appendChild(el("div","smb",x.b));
    t.appendChild(el("div","smm",lang==="yi"?x.yi:x.en));
    grid.appendChild(t);});
  c.appendChild(grid);
  /* A note here used to say the cards are only for looking and do not count
     toward mastery. It was answering a question the page itself raised back
     when each card was a button that opened on a tap - a boy could fairly
     wonder whether tapping them was earning him something. Nothing on this
     page is tappable now, and no other כלל tells him it does not count
     either, so the line singled סמיכות out for no reason. His call. */
  const smt=el("span","foldt");
  if(lang==="yi")smt.textContent="סמיכות"; else smt.innerHTML=hebIsolate("סמיכות");
  host.appendChild(fold("rl_smichus",smt,"",box=>{box.appendChild(c);},false,7));
}

