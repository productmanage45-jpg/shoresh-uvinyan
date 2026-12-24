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
function enterAs(r){if(G&&typeof gStop==="function")gStop();flushSave();sess=null;plQ=null;medQ.length=0;mq=null;mFit=false;dq=null;dFit=false;revPlan=null;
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
function nBoys(n){const yi=lang==="yi";return n+" "+(yi?(n===1?"תלמיד":"תלמידים"):(n===1?"student":"students"));}
/* The first screen. With accounts it is in staff.js; what is left here is the
   list of names for a site without them: demo mode, or a database where
   supabase-accounts.sql was never run. */
function nxShown(){return !!(AUTH.configured&&!(authReady&&!booting&&!AUTH.pwMust&&AUTH.session&&AUTH.isTutor&&!AUTH.accounts));}
function viewWelcome(){
  const yi=lang==="yi";
  const w=el("div","wel");
  w.appendChild(wLogo());
  w.appendChild(wHero(yi?"ברוך הבא!":"Welcome!",
    yi?"דאָ לערנט מען די ווערטער פון חומש, די שרשים, און ווי אַזוי אַ וואָרט איז געבויט."
      :"Learn the words of the Chumash, their shoroshim, and how a word is built."));
  const nc=el("div","card welcard");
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
    nc.appendChild(el("div","note",yi?"נאָך קיין תלמידים נישט. לייג צו אין „"+hubName()+"“.":"No students yet. Add them under “"+hubName()+"”."));
  }else{
    const lastId=lsGet("cur");
    const kids=list=>{const grid=el("div","welgrid");
      list.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name))).forEach(l=>{
        const b=el("button","welkid"+(l.id===lastId?" last":""),l.name);b.type="button";
        b.onclick=()=>enterAs(ensure(l));
        grid.appendChild(b);
      });
      return grid;};
    nc.appendChild(kids(real));
  }
  w.appendChild(nc);
  if(real.length){
    const lb=el("div","card welcard");
    lb.appendChild(el("div","welh",yi?"ווער קען די מערסטע":"Who knows the most"));
    real.slice().sort((a,b)=>(wordsLearned(b)+medCount(b))-(wordsLearned(a)+medCount(a))).slice(0,15).forEach((l,i)=>{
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
    const so=el("button","welguest",(yi?"אַרויס":"Sign out")+(AUTH.email?" ("+AUTH.email+")":""));so.type="button";
    so.onclick=()=>AUTH.signOut();foot.appendChild(so);
  }else foot.appendChild(el("span","welwd",yi?"דעמאָ: אַלץ ווערט געהיט נאָר אויף דעם קאָמפיוטער":"Demo mode: saved in this browser only"));
  w.appendChild(foot);
  host.appendChild(w);
}
const hubName=()=>lang==="yi"?"מיין כיתה":"My class";
let classOK=false;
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
async function loadTutors(){
  if(!AUTH.client){tutorList=[];return;}
  const {data,error}=await AUTH.client.from("shoresh_tutors").select("email,name").order("email");
  tutorList=error?[]:(data||[]);
}
/* ---------- accounts: classes, staff, tutors (supabase-accounts.sql) ----------
   Loaded when the staff pages open and again after every change. What comes
   back is already only what this person may see. */
let ACCT=null,acctErr="";
async function loadAcct(){
  const A=SHORESH_AUTH.acct;
  const [st,cl,ct,su,tu,pr]=await Promise.all([A.staff(),A.classes(),A.classTeachers(),A.students(),A.tutors(),A.principals()]);
  const bad=[st,cl,ct,su,tu,pr].find(r=>r.error);
  ACCT={staff:st.data||[],classes:cl.data||[],ct:ct.data||[],students:su.data||[],tutors:tu.data||[],prin:pr.data||[],noPrin:!!pr.gone};
  if(bad)acctErr=acctMsg(bad.error);
}
function acctMsg(e){
  const m=String((e&&e.message)||e||"");const yi=lang==="yi";
  if(/at least one admin/i.test(m))return yi?"עס מוז בלייבן כאָטש איין אַדמין.":"There must always be at least one admin.";
  if(/duplicate|already exists|unique/i.test(m))return yi?"דאָס איז שוין דאָ.":"That is already there.";
  if(/row-level security|permission|not allowed|own class/i.test(m))return yi?"דאָס מעגסטו נישט טאָן.":"You are not allowed to do that.";
  return m||(yi?"עפּעס האָט נישט געאַרבעט.":"Something didn't work.");
}
function acctMe(){return String((SHORESH_AUTH&&SHORESH_AUTH.email)||"").toLowerCase();}
/* the classes this person may put a boy into */
function myClasses(){
  if(!ACCT)return [];
  if(SHORESH_AUTH.isAdmin)return ACCT.classes;
  const me=acctMe(),gr=gradesOf(me);
  return ACCT.classes.filter(c=>gr.includes(gradeOf(c.name))||ACCT.ct.some(x=>x.class_id===c.id&&x.email===me));
}
/* the grades this person is principal of, in order; [] for anyone else */
function gradesOf(email){return ACCT.prin.filter(x=>x.email===email).map(x=>x.grade).sort();}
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
const okMail=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v||"").trim());
/* the class page of a site without accounts (the staff pages are in staff.js) */
function viewTeacher(){
  const yi=lang==="yi";
  const w=el("div","wel wide");
  w.appendChild(wHero(hubName(),
    yi?"צולייגן תלמידים, און זען אויף וועלכן לעוועל יעדער האַלט."
      :"Add students and see the level each one is on."));
  const add=el("div","card welcard");
  add.appendChild(el("div","welh",yi?"צולייגן אַ תלמיד":"Add a student"));
  const row=el("div","welrow");
  const nm=document.createElement("input");nm.type="text";nm.className="welin";nm.maxLength=40;
  nm.placeholder=yi?"נאָמען":"Name";
  const ab=el("button","btn",yi?"צולייגן":"Add");ab.type="button";
  const err=el("div","welerr","");
  ab.onclick=async()=>{const n=(nm.value||"").trim();
    if(!n){nm.focus();return;}
    if(AUTH.configured&&(store.mode!=="db"||store.failed)){err.textContent=yi?"די רשימה האָט זיך נישט אָנגעלאָדן — לייג נישט צו יעצט.":"The class list did not load - don't add now.";return;}
    if(learners.some(l=>(l.name||"").trim().toLowerCase()===n.toLowerCase())){
      err.textContent=yi?"דער נאָמען איז שוין דאָ":"That name is already on the list";return;}
    ab.disabled=true;
    try{await addLearner(n);}
    catch(e){ab.disabled=false;err.textContent=acctMsg(e);return;}
    render();
    setTimeout(()=>{const x=document.querySelector(".wel .welin");if(x)x.focus();},50);};
  nm.onkeydown=e=>{if(e.key==="Enter")ab.onclick();};
  row.appendChild(nm);row.appendChild(ab);
  add.appendChild(row);add.appendChild(err);
  w.appendChild(add);
  const list=el("div","card welcard");
  const real=learners.filter(l=>!l.guest&&l.name).sort((a,b)=>String(a.name).localeCompare(String(b.name)));
  list.appendChild(el("div","welh",(yi?"תלמידים":"Students")+" ("+real.length+")"));
  if(!real.length)list.appendChild(el("div","note",yi?"נאָך קיינער נישט.":"No students yet."));
  /* where he is holding in each section: to look at, not to set. The test
     places him and he earns his way up from there. */
  const lvBox=l=>{
    const b=el("div","tlvs");
    nxLevels(l).forEach(s=>{const x=el("div","tlv");
      x.appendChild(el("span","tlvn",s.n));
      x.appendChild(el("b",null,tr().lvlOf.replace("{a}",s.at).replace("{b}",s.of)));
      b.appendChild(x);});
    return b;
  };
  const rowOf=l=>{
    const r=el("div","trow tstu");
    const top=el("div","trtop");
    /* his name, with a pencil to fix the spelling */
    top.appendChild(nameEdit("st:"+l.id,l.name,async v=>{
      const r0=ensure(l);r0.name=v;
      /* his saved record carries the name too; the merge keeps every other
         thing in it exactly as his own computer last saved it */
      saveChain=saveChain.then(()=>store.save(r0)).catch(()=>{});
      try{await saveChain;}catch(e){}
      render();},"welnm"));
    top.appendChild(el("span","welwd",wordsLearned(l)+" "+(yi?"ווערטער":"words")+" · "+medCount(l)+" "+(yi?"מעדאַלן":"medals")));
    if(!l.placed)top.appendChild(el("span","welwd",yi?"נאָך נישט געטאָן די אַרבעט „וואו האַלט איך?”":"Has not taken the test yet"));
    r.appendChild(top);
    r.appendChild(lvBox(l));
    const ctl=el("div","trctl");
    if(tDel===l.id){
      const y=el("button","btn sdanger",yi?"יאָ, אַראָפנעמען":"Yes, remove");y.type="button";
      y.onclick=async()=>{tDel=null;
        try{await store.drop(l.id);}catch(e){render();return;}
        learners=learners.filter(x=>x.id!==l.id);if(rec&&rec.id===l.id)rec=null;
        render();};
      const n=el("button","btn ghost",yi?"ניין":"No");n.type="button";n.onclick=()=>{tDel=null;render();};
      ctl.appendChild(y);ctl.appendChild(n);
    }else{
      const d=el("button","welguest tdel",yi?"אַראָפנעמען":"Remove");d.type="button";
      d.onclick=()=>{tDel=l.id;render();};ctl.appendChild(d);
    }
    r.appendChild(ctl);
    return r;
  };
  real.forEach(l=>list.appendChild(rowOf(l)));
  list.appendChild(el("div","note",yi?"די אַרבעט „וואו האַלט איך?” געפינט אויף וועלכן לעוועל ער הויבט אָן; פון דאָרט גייט ער ווייטער ווען ער קען."
    :"The test finds the level he starts on; from there he earns his way up."));
  w.appendChild(list);
  if(AUTH.configured){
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
  const out=el("button","btn",yi?"צוריק צו דער רשימה":"Back to the class list");out.type="button";
  out.onclick=()=>{subView=null;tDel=null;classOK=false;render();};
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

