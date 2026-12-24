/* A shoresh is STORED with hyphens - "א-כ-ל" - because almost everything in
   here splits it back into letters. On the screen it is one word: אכל.
   It lives in this block because the skill list below is built here. */
/* Scrambling the letters of a shoresh for a wrong answer left tells a boy
   spots without reading: א-מ-ר shuffled came out "ארמ", and no word ends in
   an open mem, so that option was obviously the wrong one. Whatever order the
   letters land in, the last one is written in its final form and the rest in
   their open form, so every option has the shape of a real word. */
const SH_FIN={"\u05db":"\u05da","\u05de":"\u05dd","\u05e0":"\u05df","\u05e4":"\u05e3","\u05e6":"\u05e5"};
const SH_OPN={"\u05da":"\u05db","\u05dd":"\u05de","\u05df":"\u05e0","\u05e3":"\u05e4","\u05e5":"\u05e6"};
/* the root's letters one at a time, so a game can hand them over one at a
   time - the final form belongs to the last letter of the WHOLE root, which
   is why this cannot be done by splitting shTxt's output */
function shLetters(r){
  const P=String(r||"").split("-").filter(x=>x.length);
  return P.map((c,i)=>{
    const head=SH_OPN[c.charAt(0)]||c.charAt(0), rest=c.slice(1);
    return (i===P.length-1?(SH_FIN[head]||head):head)+rest;
  });
}
function shTxt(r){return shLetters(r).join("");}
/* Two short clauses read better one above the other than as a paragraph that
   leaves "ריכטיגן." alone on the second line. Break at the writer's own
   punctuation - a full stop, a dash or a comma - nearest the middle. */
function splitLines(t){
  t=String(t||"").trim();
  if(t.length<26)return t;
  const marks=[];
  const re=/(\.|\u2014|\u2013|,|\?|!)\s+/g; let m;
  while((m=re.exec(t)))marks.push(m.index+m[0].length);
  if(!marks.length)return t;
  const mid=t.length/2;
  let at=marks[0];
  marks.forEach(x=>{if(Math.abs(x-mid)<Math.abs(at-mid))at=x;});
  if(at<8||t.length-at<8)return t;
  return t.slice(0,at).trim()+"\n"+t.slice(at).trim();
}
/* ---------------- verb conjugation boards (4 groups x 9 cards) ---------------- */
const PERSONS=["גּוּף רִאשׁוֹן","גּוּף שֵׁנִי","גּוּף שְׁלִישִׁי"];
const GROUPS=[
 {id:"zy",he:"זָכָר יָחִיד",p:PERSONS},
 {id:"zr",he:"זָכָר רַבִּים",p:PERSONS},
 {id:"ny",he:"נְקֵבָה יְחִידָה",p:PERSONS},
 {id:"nr",he:"נְקֵבָה רַבּוֹת",p:PERSONS}
];
/* A clock face asked a boy to know the time before he could read the tense.
   נעכטן / היינט / מאָרגן is the thing itself. */
const TENSES=[{id:"avar",he:"עָבָר",time:"2:00",yi:"נעכטן",en:"yesterday"},
              {id:"hove",he:"הֹוֶה",time:"3:00",yi:"היינט",en:"today"},
              {id:"asid",he:"עָתִיד",time:"4:00",yi:"מאָרגן",en:"tomorrow"}];
const VERBS=[
{id:"ksav",inf:"כָּתַב",sh:"כ-ת-ב",b:"קל",yi:"שרייבן",en:"to write",
 f:{zy:{avar:["כָּתַבְתִּי","כָּתַבְתָּ","כָּתַב"],hove:["כּוֹתֵב","כּוֹתֵב","כּוֹתֵב"],asid:["אֶכְתֹּב","תִּכְתֹּב","יִכְתֹּב"]},
    zr:{avar:["כָּתַבְנוּ","כְּתַבְתֶּם","כָּתְבוּ"],hove:["כּוֹתְבִים","כּוֹתְבִים","כּוֹתְבִים"],asid:["נִכְתֹּב","תִּכְתְּבוּ","יִכְתְּבוּ"]},
    ny:{avar:["כָּתַבְתִּי","כָּתַבְתְּ","כָּתְבָה"],hove:["כּוֹתֶבֶת","כּוֹתֶבֶת","כּוֹתֶבֶת"],asid:["אֶכְתֹּב","תִּכְתְּבִי","תִּכְתֹּב"]},
    nr:{avar:["כָּתַבְנוּ","כְּתַבְתֶּן","כָּתְבוּ"],hove:["כּוֹתְבוֹת","כּוֹתְבוֹת","כּוֹתְבוֹת"],asid:["נִכְתֹּב","תִּכְתֹּבְנָה","תִּכְתֹּבְנָה"]}}},
{id:"amar",inf:"אָמַר",sh:"א-מ-ר",b:"קל",yi:"זאָגן",en:"to say",
 f:{zy:{avar:["אָמַרְתִּי","אָמַרְתָּ","אָמַר"],hove:["אוֹמֵר","אוֹמֵר","אוֹמֵר"],asid:["אֹמַר","תֹּאמַר","יֹאמַר"]},
    zr:{avar:["אָמַרְנוּ","אֲמַרְתֶּם","אָמְרוּ"],hove:["אוֹמְרִים","אוֹמְרִים","אוֹמְרִים"],asid:["נֹאמַר","תֹּאמְרוּ","יֹאמְרוּ"]},
    ny:{avar:["אָמַרְתִּי","אָמַרְתְּ","אָמְרָה"],hove:["אוֹמֶרֶת","אוֹמֶרֶת","אוֹמֶרֶת"],asid:["אֹמַר","תֹּאמְרִי","תֹּאמַר"]},
    nr:{avar:["אָמַרְנוּ","אֲמַרְתֶּן","אָמְרוּ"],hove:["אוֹמְרוֹת","אוֹמְרוֹת","אוֹמְרוֹת"],asid:["נֹאמַר","תֹּאמַרְנָה","תֹּאמַרְנָה"]}}},
{id:"shamar",inf:"שָׁמַר",sh:"שׁ-מ-ר",b:"קל",yi:"היטן",en:"to guard",
 f:{zy:{avar:["שָׁמַרְתִּי","שָׁמַרְתָּ","שָׁמַר"],hove:["שׁוֹמֵר","שׁוֹמֵר","שׁוֹמֵר"],asid:["אֶשְׁמֹר","תִּשְׁמֹר","יִשְׁמֹר"]},
    zr:{avar:["שָׁמַרְנוּ","שְׁמַרְתֶּם","שָׁמְרוּ"],hove:["שׁוֹמְרִים","שׁוֹמְרִים","שׁוֹמְרִים"],asid:["נִשְׁמֹר","תִּשְׁמְרוּ","יִשְׁמְרוּ"]},
    ny:{avar:["שָׁמַרְתִּי","שָׁמַרְתְּ","שָׁמְרָה"],hove:["שׁוֹמֶרֶת","שׁוֹמֶרֶת","שׁוֹמֶרֶת"],asid:["אֶשְׁמֹר","תִּשְׁמְרִי","תִּשְׁמֹר"]},
    nr:{avar:["שָׁמַרְנוּ","שְׁמַרְתֶּן","שָׁמְרוּ"],hove:["שׁוֹמְרוֹת","שׁוֹמְרוֹת","שׁוֹמְרוֹת"],asid:["נִשְׁמֹר","תִּשְׁמֹרְנָה","תִּשְׁמֹרְנָה"]}}},
{id:"zachar",inf:"זָכַר",sh:"ז-כ-ר",b:"קל",yi:"געדענקן",en:"to remember",
 f:{zy:{avar:["זָכַרְתִּי","זָכַרְתָּ","זָכַר"],hove:["זוֹכֵר","זוֹכֵר","זוֹכֵר"],asid:["אֶזְכֹּר","תִּזְכֹּר","יִזְכֹּר"]},
    zr:{avar:["זָכַרְנוּ","זְכַרְתֶּם","זָכְרוּ"],hove:["זוֹכְרִים","זוֹכְרִים","זוֹכְרִים"],asid:["נִזְכֹּר","תִּזְכְּרוּ","יִזְכְּרוּ"]},
    ny:{avar:["זָכַרְתִּי","זָכַרְתְּ","זָכְרָה"],hove:["זוֹכֶרֶת","זוֹכֶרֶת","זוֹכֶרֶת"],asid:["אֶזְכֹּר","תִּזְכְּרִי","תִּזְכֹּר"]},
    nr:{avar:["זָכַרְנוּ","זְכַרְתֶּן","זָכְרוּ"],hove:["זוֹכְרוֹת","זוֹכְרוֹת","זוֹכְרוֹת"],asid:["נִזְכֹּר","תִּזְכֹּרְנָה","תִּזְכֹּרְנָה"]}}},
{id:"lamad",inf:"לָמַד",sh:"ל-מ-ד",b:"קל",yi:"לערנען",en:"to learn",
 f:{zy:{avar:["לָמַדְתִּי","לָמַדְתָּ","לָמַד"],hove:["לוֹמֵד","לוֹמֵד","לוֹמֵד"],asid:["אֶלְמַד","תִּלְמַד","יִלְמַד"]},
    zr:{avar:["לָמַדְנוּ","לְמַדְתֶּם","לָמְדוּ"],hove:["לוֹמְדִים","לוֹמְדִים","לוֹמְדִים"],asid:["נִלְמַד","תִּלְמְדוּ","יִלְמְדוּ"]},
    ny:{avar:["לָמַדְתִּי","לָמַדְתְּ","לָמְדָה"],hove:["לוֹמֶדֶת","לוֹמֶדֶת","לוֹמֶדֶת"],asid:["אֶלְמַד","תִּלְמְדִי","תִּלְמַד"]},
    nr:{avar:["לָמַדְנוּ","לְמַדְתֶּן","לָמְדוּ"],hove:["לוֹמְדוֹת","לוֹמְדוֹת","לוֹמְדוֹת"],asid:["נִלְמַד","תִּלְמַדְנָה","תִּלְמַדְנָה"]}}},
{id:"shama",inf:"שָׁמַע",sh:"שׁ-מ-ע",b:"קל",yi:"הערן",en:"to hear",
 f:{zy:{avar:["שָׁמַעְתִּי","שָׁמַעְתָּ","שָׁמַע"],hove:["שׁוֹמֵעַ","שׁוֹמֵעַ","שׁוֹמֵעַ"],asid:["אֶשְׁמַע","תִּשְׁמַע","יִשְׁמַע"]},
    zr:{avar:["שָׁמַעְנוּ","שְׁמַעְתֶּם","שָׁמְעוּ"],hove:["שׁוֹמְעִים","שׁוֹמְעִים","שׁוֹמְעִים"],asid:["נִשְׁמַע","תִּשְׁמְעוּ","יִשְׁמְעוּ"]},
    ny:{avar:["שָׁמַעְתִּי","שָׁמַעַתְּ","שָׁמְעָה"],hove:["שׁוֹמַעַת","שׁוֹמַעַת","שׁוֹמַעַת"],asid:["אֶשְׁמַע","תִּשְׁמְעִי","תִּשְׁמַע"]},
    nr:{avar:["שָׁמַעְנוּ","שְׁמַעְתֶּן","שָׁמְעוּ"],hove:["שׁוֹמְעוֹת","שׁוֹמְעוֹת","שׁוֹמְעוֹת"],asid:["נִשְׁמַע","תִּשְׁמַעְנָה","תִּשְׁמַעְנָה"]}}},
{id:"achal",inf:"אָכַל",sh:"א-כ-ל",b:"קל",yi:"עסן",en:"to eat",
 f:{zy:{avar:["אָכַלְתִּי","אָכַלְתָּ","אָכַל"],hove:["אוֹכֵל","אוֹכֵל","אוֹכֵל"],asid:["אֹכַל","תֹּאכַל","יֹאכַל"]},
    zr:{avar:["אָכַלְנוּ","אֲכַלְתֶּם","אָכְלוּ"],hove:["אוֹכְלִים","אוֹכְלִים","אוֹכְלִים"],asid:["נֹאכַל","תֹּאכְלוּ","יֹאכְלוּ"]},
    ny:{avar:["אָכַלְתִּי","אָכַלְתְּ","אָכְלָה"],hove:["אוֹכֶלֶת","אוֹכֶלֶת","אוֹכֶלֶת"],asid:["אֹכַל","תֹּאכְלִי","תֹּאכַל"]},
    nr:{avar:["אָכַלְנוּ","אֲכַלְתֶּן","אָכְלוּ"],hove:["אוֹכְלוֹת","אוֹכְלוֹת","אוֹכְלוֹת"],asid:["נֹאכַל","תֹּאכַלְנָה","תֹּאכַלְנָה"]}}},
{id:"kara",inf:"קָרָא",sh:"ק-ר-א",b:"קל",yi:"רופן",en:"to call",
 f:{zy:{avar:["קָרָאתִי","קָרָאתָ","קָרָא"],hove:["קוֹרֵא","קוֹרֵא","קוֹרֵא"],asid:["אֶקְרָא","תִּקְרָא","יִקְרָא"]},
    zr:{avar:["קָרָאנוּ","קְרָאתֶם","קָרְאוּ"],hove:["קוֹרְאִים","קוֹרְאִים","קוֹרְאִים"],asid:["נִקְרָא","תִּקְרְאוּ","יִקְרְאוּ"]},
    ny:{avar:["קָרָאתִי","קָרָאת","קָרְאָה"],hove:["קוֹרֵאת","קוֹרֵאת","קוֹרֵאת"],asid:["אֶקְרָא","תִּקְרְאִי","תִּקְרָא"]},
    nr:{avar:["קָרָאנוּ","קְרָאתֶן","קָרְאוּ"],hove:["קוֹרְאוֹת","קוֹרְאוֹת","קוֹרְאוֹת"],asid:["נִקְרָא","תִּקְרֶאנָה","תִּקְרֶאנָה"]}}},
{id:"bara",inf:"בָּרָא",sh:"ב-ר-א",b:"קל",yi:"באַשאַפן",en:"to create",
 f:{zy:{avar:["בָּרָאתִי","בָּרָאתָ","בָּרָא"],hove:["בּוֹרֵא","בּוֹרֵא","בּוֹרֵא"],asid:["אֶבְרָא","תִּבְרָא","יִבְרָא"]},
    zr:{avar:["בָּרָאנוּ","בְּרָאתֶם","בָּרְאוּ"],hove:["בּוֹרְאִים","בּוֹרְאִים","בּוֹרְאִים"],asid:["נִבְרָא","תִּבְרְאוּ","יִבְרְאוּ"]},
    ny:{avar:["בָּרָאתִי","בָּרָאת","בָּרְאָה"],hove:["בּוֹרֵאת","בּוֹרֵאת","בּוֹרֵאת"],asid:["אֶבְרָא","תִּבְרְאִי","תִּבְרָא"]},
    nr:{avar:["בָּרָאנוּ","בְּרָאתֶן","בָּרְאוּ"],hove:["בּוֹרְאוֹת","בּוֹרְאוֹת","בּוֹרְאוֹת"],asid:["נִבְרָא","תִּבְרֶאנָה","תִּבְרֶאנָה"]}}},
{id:"diber",inf:"דִּבֵּר",sh:"ד-ב-ר",b:"פיעל",yi:"רעדן",en:"to speak",
 f:{zy:{avar:["דִּבַּרְתִּי","דִּבַּרְתָּ","דִּבֵּר"],hove:["מְדַבֵּר","מְדַבֵּר","מְדַבֵּר"],asid:["אֲדַבֵּר","תְּדַבֵּר","יְדַבֵּר"]},
    zr:{avar:["דִּבַּרְנוּ","דִּבַּרְתֶּם","דִּבְּרוּ"],hove:["מְדַבְּרִים","מְדַבְּרִים","מְדַבְּרִים"],asid:["נְדַבֵּר","תְּדַבְּרוּ","יְדַבְּרוּ"]},
    ny:{avar:["דִּבַּרְתִּי","דִּבַּרְתְּ","דִּבְּרָה"],hove:["מְדַבֶּרֶת","מְדַבֶּרֶת","מְדַבֶּרֶת"],asid:["אֲדַבֵּר","תְּדַבְּרִי","תְּדַבֵּר"]},
    nr:{avar:["דִּבַּרְנוּ","דִּבַּרְתֶּן","דִּבְּרוּ"],hove:["מְדַבְּרוֹת","מְדַבְּרוֹת","מְדַבְּרוֹת"],asid:["נְדַבֵּר","תְּדַבֵּרְנָה","תְּדַבֵּרְנָה"]}}}
];

/* ---------------- skills ---------------- */
const SKILLS=[
 {id:"s_vav_hib",cat:"shimush",he:'ו׳ הַחִבּוּר — וְ',en:"ו of connection — וְ"},
 {id:"s_vav_shuruk",cat:"shimush",he:'ו׳ הַחִבּוּר — וּ',en:'ו as וּ, before בומ"ף or a sheva'},
 {id:"s_vav_chirik",cat:"shimush",he:'ו׳ הַחִבּוּר — וִ',en:"ו as וִ, before a י with a sheva"},
 {id:"s_vav_hipuch",cat:"shimush",he:'ו׳ הַהִפּוּךְ',en:"ו that flips the tense"},
 {id:"s_hey_yed",cat:"shimush",he:'ה׳ הַיְדִיעָה',en:"ה meaning the"},
 {id:"s_hey_nivla",cat:"shimush",he:'ה׳ הַיְדִיעָה שֶׁנִּבְלְעָה — לָ לַ',en:"The swallowed ה in לָ and לַ"},
 {id:"s_lamed",cat:"shimush",he:'ל׳ הַשִּׁמּוּשׁ',en:"ל as a שימוש letter"},
 {id:"s_bet",cat:"shimush",he:'ב׳ הַשִּׁמּוּשׁ',en:"ב as a שימוש letter"},
 {id:"s_mem",cat:"shimush",he:'מ׳ הַשִּׁמּוּשׁ — מִן',en:"מ as a שימוש letter"},
 {id:"s_kaf",cat:"shimush",he:'כ׳ הַשִּׁמּוּשׁ — כְּמוֹ',en:"כ as a שימוש letter"},
 {id:"s_none",cat:"shimush",he:'אוֹת הַנִּרְאֵית כְּשִׁמּוּשׁ וְאֵינָהּ',en:"A letter that only looks like a שימוש letter"},
 {id:"zman",cat:"grammar",he:"זְמַן — עָבָר הֹוֶה עָתִיד",en:"Tense"},
 {id:"guf",cat:"grammar",he:"גּוּף — רִאשׁוֹן שֵׁנִי שְׁלִישִׁי",en:"Person — 1st, 2nd, 3rd"},
 {id:"minmispar",cat:"grammar",he:"מִין וּמִסְפָּר",en:"Gender and number"},
 {id:"b_קל",cat:"binyan",he:"בִּנְיַן קַל",en:"Binyan קל"},
 {id:"b_נפעל",cat:"binyan",he:"בִּנְיַן נִפְעָל",en:"Binyan נפעל"},
 {id:"b_פיעל",cat:"binyan",he:"בִּנְיַן פִּעֵל",en:"Binyan פיעל"},
 {id:"b_הפעיל",cat:"binyan",he:"בִּנְיַן הִפְעִיל",en:"Binyan הפעיל"},
 {id:"b_פועל",cat:"binyan",he:"בִּנְיַן פֻּעַל",en:"Binyan פועל"},
 {id:"b_הופעל",cat:"binyan",he:"בִּנְיַן הֻפְעַל",en:"Binyan הופעל"},
 {id:"b_התפעל",cat:"binyan",he:"בִּנְיַן הִתְפַּעֵל",en:"Binyan התפעל"}
];
function cellKey(gid,tid,pi){return "c_"+gid+"_"+tid+"_"+pi;}
GROUPS.forEach((g,gi)=>TENSES.forEach((t,ti)=>[0,1,2].forEach(pi=>{
  const nm=g.he+" · "+t.he+" · "+PERSONS[pi];
  SKILLS.push({id:cellKey(g.id,t.id,pi),cat:"cells",cell:[gi,ti,pi],he:nm,en:nm});
})));
const SKMAP={}; SKILLS.forEach(s=>SKMAP[s.id]=s);

/* which שימוש skill each word trains */
const SK={
 breishis:["s_bet"],besoch:["s_bet"],
 vees:["s_vav_hib"],vechoshech:["s_vav_hib"],veruach:["s_vav_hib"],veseraeh:["s_vav_hib"],
 vehaaretz:["s_vav_hib","s_hey_yed"],velachoshech:["s_vav_hib","s_lamed","s_hey_nivla"],
 uvein:["s_vav_shuruk"],ulemikveh:["s_vav_shuruk","s_lamed"],vihi:["s_vav_chirik"],
 /* His call, 2026-12-11, on Prizes' finding: the ו' החיבור with a shuruk had
    TWO words behind it, so אאלע 11 אותיות השימוש hung on whether a one-word
    skill happened to come up - two of the thin ones had ZERO attempts on a
    boy's record after weeks of use. He had not failed them, he had never
    been asked. These thirteen were already in the bank and simply carried no
    שימוש tag, so the drill could not see them: the pool is 'has a shoresh
    OR has a tag'. Supply goes 2 -> 15. The shape is honest - a vav carrying a
    shuruk at the front of a word the data marks שימוש IS the ו' החיבור.
    Only that one tag is written. Several of them also carry a ל or ב, and one
    may have a swallowed ה - those are his word-by-word call, not a scan. */
 sw44:["s_vav_shuruk"], c_ulemoadim:["s_vav_shuruk"], c_uleyamim:["s_vav_shuruk"], c_uvalayla:["s_vav_shuruk"], c_ulahavdil:["s_vav_shuruk"], c_urvu:["s_vav_shuruk"], c_umilu:["s_vav_shuruk"], c_uveof:["s_vav_shuruk"], c_uvabehemah:["s_vav_shuruk"], c_uvechol:["s_vav_shuruk"], c_unekeivah:["s_vav_shuruk"], c_urdu:["s_vav_shuruk"], c_ulechol:["s_vav_shuruk"],
 vayomer:["s_vav_hipuch"],vayhi:["s_vav_hipuch"],vayar:["s_vav_hipuch"],vayavdel:["s_vav_hipuch"],
 vayikra:["s_vav_hipuch"],vayaas:["s_vav_hipuch"],
 hashamayim:["s_hey_yed"],haaretz:["s_hey_yed"],haor:["s_hey_yed"],hachoshech:["s_hey_yed"],
 harakia:["s_hey_yed"],hamayim2:["s_hey_yed"],hamayim3:["s_hey_yed"],hayabasha:["s_hey_yed"],
 laor:["s_lamed","s_hey_nivla"],larakia:["s_lamed","s_hey_nivla"],layabasha:["s_lamed","s_hey_nivla"],
 lamayim:["s_lamed"],mitachas:["s_mem"],meal:["s_mem"],
 bein:["s_none"],ki:["s_none"],layla:["s_none"],boker:["s_none"],mayim:["s_none"],ken:["s_none"],
 makom:["s_none"],merachefes:["s_none"],mavdil:["s_none"],yamim:["s_none"],shamayim:["s_none"]
};

/* ---------------- the chumash word list ----------------
   Sets 1-4 of Year 3/5.  d = drill data, so a word can also feed the שורש drill. */
/* The most common chumash words, in the order the source list gives them,
   broken into levels of six — small enough that a boy can actually finish one. */
const VWORDS=[
 {k:"kol",t:"כָּל",yi:"אַלע",en:"all",d:{r:"xx",sk:["s_none"],lh:'הַכֹּל, כָּל אֶחָד. הַכַּ"ף שַׁיֶּכֶת לַמִּלָּה עַצְמָהּ וְאֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"ki",t:"כִּי",yi:"ווייל",en:"because",d:{r:"xx",sk:["s_none"],lh:'מִלַּת קִשּׁוּר. הַכַּ"ף אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"al",t:"עַל",yi:"אויף",en:"on"},
 {k:"elto",t:"אֶל",yi:"צו",en:"to"},
 {k:"lo",t:"לֹא",yi:"נישט",en:"not",d:{r:"xx",sk:["s_none"],lh:'לְשׁוֹן שְׁלִילָה. הַלָּמֶ"ד מִן הַמִּלָּה עַצְמָהּ.'}},
 /* אֵל was here, teitched ג-ט. A boy drilling a level says a word a
    hundred times over, and Hashem's name is not a drill word. פֹּה takes its
    place: just as short, just as common, and it pairs with שָׁם below the
    way אֶל and אֵל used to pair. */
 {k:"poh",t:"פֹּה",yi:"דאָ",en:"here",note:"פֹּה וְשָׁם — פֹּה בַּמָּקוֹם הַזֶּה, וְשָׁם בְּמָקוֹם אַחֵר.",enote:"פֹּה and שָׁם — פֹּה is in this place, שָׁם is in another one."},
 {k:"im",t:"עִם",yi:"מיט",en:"with"},
 {k:"imif",t:"אִם",yi:"אויב",en:"if",note:"עִם וְאִם — שְׁתֵּיהֶן נִשְׁמָעוֹת דּוֹמוֹת, וְהָעַיִן וְהָאָלֶף מַבְדִּילוֹת.",enote:"עִם and אִם sound alike — the ע and the א are what tell them apart."},
 {k:"gam",t:"גַּם",yi:"אויך",en:"also"},
 {k:"ken",t:"כֵּן",yi:"אַזוי",en:"so",d:{r:"xx",sk:["s_none"],lh:'כָּךְ, כְּמוֹ שֶׁנֶּאֱמַר. הַכַּ"ף אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"sham",t:"שָׁם",yi:"דאָרטן",en:"there",d:{r:"xx",sk:["s_none"],lh:'בְּאוֹתוֹ מָקוֹם. הַשִּׁי"ן אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"ad",t:"עַד",yi:"ביז",en:"until"},
 {k:"am",t:"עַם",yi:"פאָלק",en:"nation"},
 {k:"shem",t:"שֵׁם",yi:"נאָמען",en:"name",d:{r:"xx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַשִּׁי"ן מִן הַמִּלָּה עַצְמָהּ.'}},
 {k:"yad",t:"יָד",yi:"האַנט",en:"hand"},
 {k:"regel",t:"רֶגֶל",yi:"פוס",en:"foot"},
 {k:"min",t:"מִן",yi:"פון",en:"from",d:{r:"xx",sk:["s_none"],lh:'מִתּוֹךְ, מֵאֵת. כָּאן הַמֵּ"ם הִיא מִלָּה שְׁלֵמָה בִּפְנֵי עַצְמָהּ, וְלֹא אוֹת שִׁמּוּשׁ הַנִּסְמֶכֶת לְמִלָּה.'}},
 {k:"mah",t:"מָה",yi:"וואָס",en:"what",d:{r:"xx",sk:["s_none"],lh:'מִלַּת שְׁאֵלָה. הַמֵּ"ם אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"o",t:"אוֹ",yi:"אָדער",en:"or"},
 {k:"mi",t:"מִי",yi:"ווער",en:"who",d:{r:"xx",sk:["s_none"],lh:'מִלַּת שְׁאֵלָה עַל אָדָם. הַמֵּ"ם אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"na",t:"נָא",yi:"ביטע",en:"please"},
 {k:"har",t:"הַר",yi:"באַרג",en:"mountain",d:{r:"xx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַהֵ"א כָּאן אֵינָהּ הֵ"א הַיְדִיעָה.'}},
 {k:"ach",t:"אַךְ",yi:"נאָר",en:"but"},
 {k:"achiha",t:"אָחִיהָ",yi:"איר ברודער",en:"her brother"},
 {k:"lev",t:"לֵב",yi:"האַרץ",en:"heart",d:{r:"xx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַלָּמֶ"ד אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"esh",t:"אֵשׁ",yi:"פייער",en:"fire"},
 {k:"rak",t:"רַק",yi:"נאָר",en:"only"},
 {k:"bas",t:"בַּת",yi:"טאָכטער",en:"daughter",d:{r:"xx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַבֵּי"ת אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"ben",t:"בֵּן",yi:"זון",en:"son",d:{r:"xx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַבֵּי"ת מִן הַמִּלָּה עַצְמָהּ.'}},
 {k:"bni",t:"בְּנִי",yi:"מיין זון",en:"my son"},
 {k:"beinw",t:"בֵּין",yi:"צווישן",en:"between",note:'בֵּן וּבֵין — יוֹ"ד אַחַת מַבְדִּילָה בֵּינֵיהֶן.'},
 {k:"zeh",t:"זֶה",yi:"דאָס (זָכָר)",en:"this (male)"},
 {k:"veim",t:"וְאִם",yi:"און אויב",en:"and if",d:{r:"sxx",sk:["s_vav_hib"],lh:'וָ"ו הַחִבּוּר + אִם.'}},
 {k:"zos",t:"זֹאת",yi:"דאָס (נְקֵבָה)",en:"this (female)"},
 {k:"az",t:"אָז",yi:"דעמאָלט",en:"then"},
 {k:"etz",t:"עֵץ",yi:"בוים",en:"tree"},
 {k:"even",t:"אֶבֶן",yi:"שטיין",en:"stone"},
 {k:"mes",t:"מֵת",yi:"איז געשטאָרבן",en:"died",d:{r:"rr",sh:"מ-ו-ת",kind:"verb",b:"קל",g:"עָבָר · גּוּף שְׁלִישִׁי · זָכָר יָחִיד",sk:["s_none"],lh:'מִשֹּׁרֶשׁ מ-ו-ת. הַוָּי"ו נֶעֱלֶמֶת, וְהַמֵּ"ם הִיא אוֹת הַשֹּׁרֶשׁ וְלֹא אוֹת שִׁמּוּשׁ.'}},
 {k:"kach",t:"קַח",yi:"נעם",en:"take",d:{r:"rr",sh:"ל-ק-ח",kind:"verb",b:"קל",g:"צִוּוּי · גּוּף שֵׁנִי · זָכָר יָחִיד",lh:'מִשֹּׁרֶשׁ ל-ק-ח. הַלָּמֶ"ד נוֹפֶלֶת בַּצִּוּוּי וְנִשְׁאָרוֹת שְׁתֵּי אוֹתִיּוֹת בִּלְבַד.'}},
 {k:"ish",t:"אִישׁ",yi:"מאַן",en:"man"},
 {k:"adon",t:"אָדוֹן",yi:"האַר",en:"master"},
 {k:"isha",t:"אִשָּׁה",yi:"פרוי",en:"woman"},
 {k:"meod",t:"מְאֹד",yi:"זייער",en:"very",d:{r:"xxx",sk:["s_none"],lh:'תֹּאַר הַפֹּעַל. הַמֵּ"ם אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"tachas",t:"תַּחַת",yi:"אונטער, אַנשטאָט",en:"under, instead"},
 {k:"lifnei",t:"לִפְנֵי",yi:"פאַר",en:"before",d:{r:"sxxx",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + פְּנֵי. מַה שֶּׁנִּשְׁאָר אַחֲרֵי הַלָּמֶ"ד הוּא כְּבָר הַיְסוֹד.'}},
 {k:"lefanav",t:"לְפָנָיו",yi:"פאַר אים",en:"before him",d:{r:"sxxxk",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + פָּנָיו. הַוָּא"ו כִּנּוּי הַגּוּף. מַה שֶּׁנִּשְׁאָר אַחֲרֵי הַלָּמֶ"ד הוּא כְּבָר הַיְסוֹד.'}},
 {k:"lefanecha",t:"לְפָנֶיךָ",yi:"פאַר דיר",en:"before you",d:{r:"sxxxk",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + פָּנֶיךָ. הַכָּ"ף כִּנּוּי הַגּוּף. מַה שֶּׁנִּשְׁאָר אַחֲרֵי הַלָּמֶ"ד הוּא כְּבָר הַיְסוֹד.'}},
 {k:"acharei",t:"אַחֲרֵי",yi:"נאָך",en:"after",d:{r:"rrrx",sh:"א-ח-ר",lh:'מִשֹּׁרֶשׁ א-ח-ר. הַיּוֹ"ד בַּסּוֹף הִיא אוֹת נוֹסֶפֶת שֶׁל הַסְּמִיכוּת.'}},
 {k:"atah",t:"עַתָּה",yi:"יעצט",en:"now"},
 {k:"atahyou",t:"אַתָּה",yi:"דו (זָכָר)",en:"you (male)",note:"עַתָּה וְאַתָּה — הָעַיִן וְהָאָלֶף מַבְדִּילוֹת בֵּין זְמַן וּבֵין גּוּף.",enote:"עַתָּה and אַתָּה — the ע and the א are the difference between a time and a person."},
 {k:"at",t:"אַתְּ",yi:"דו (נְקֵבָה)",en:"you (f.)"},
 {k:"hinei",t:"הִנֵּה",yi:"אָט",en:"here is",d:{r:"xxx",sk:["s_none"],lh:'מִלַּת הַצְבָּעָה. הַהֵ"א אֵינָהּ הֵ"א הַיְדִיעָה.'}},
 {k:"asherw",t:"אֲשֶׁר",yi:"וואָס",en:"that"},
 {k:"dam",t:"דָּם",yi:"בלוט",en:"blood"},
 {k:"bo",t:"בּוֹ",yi:"אין אים",en:"in him / in it",d:{r:"sk",sk:["s_bet"],lh:'בֵּי"ת הַשִּׁמּוּשׁ + כִּנּוּי הַגּוּף: בְּ + הוּא = בּוֹ.'}},
 {k:"bah",t:"בָּהּ",yi:"אין איר",en:"in her / in it",d:{r:"sk",sk:["s_bet"],lh:'בֵּי"ת הַשִּׁמּוּשׁ + כִּנּוּי הַגּוּף: בְּ + הִיא = בָּהּ.'}},
 {k:"yomw",t:"יוֹם",yi:"טאָג",en:"day",d:{r:"xxx",lh:'שֵׁם עֶצֶם שֶׁל שָׁלֹשׁ אוֹתִיּוֹת, וְאֵין מַה לְּהוֹרִיד.'}},
 {k:"laylaw",t:"לַיְלָה",yi:"נאַכט",en:"night",d:{r:"xxxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַלָּמֶ"ד אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"hayom",t:"הַיּוֹם",yi:"היינט",en:"today",d:{r:"sxxx",sk:["s_hey_yed"],lh:'הֵ"א הַיְדִיעָה + יוֹם. הַדָּגֵשׁ בַּיּוֹ"ד בָּא אַחַר הֵ"א הַיְדִיעָה.'}},
 {k:"machar",t:"מָחָר",yi:"מאָרגן",en:"tomorrow",d:{r:"xxx",sk:["s_none"],lh:'תֹּאַר הַזְּמַן. הַמֵּ"ם אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"shanah",t:"שָׁנָה",yi:"יאָר",en:"year"},
 {k:"eretzw",t:"אֶרֶץ",yi:"לאַנד",en:"land",d:{r:"xxx",lh:'שֵׁם עֶצֶם שֵׁם עֶצֶם.'}},
 {k:"shamayimw",t:"שָׁמַיִם",yi:"הימל",en:"heaven",d:{r:"xxxx",sk:["s_none"],lh:'שֵׁם עֶצֶם בִּלְשׁוֹן רַבִּים. הַשִּׁי"ן אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"mayimw",t:"מַיִם",yi:"וואַסער",en:"water",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם בִּלְשׁוֹן רַבִּים. הַמֵּ"ם מִן הַמִּלָּה עַצְמָהּ.'}},
 {k:"lamah",t:"לָמָּה",yi:"פאַרוואָס",en:"why",d:{r:"sxx",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + מָה: לְ + מָה = לָמָּה.'}},
 {k:"melech",t:"מֶלֶךְ",yi:"קעניג",en:"king",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַמֵּ"ם אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"koach",t:"כֹּחַ",yi:"שטאַרקייט",en:"strength",d:{r:"xx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַכַּ"ף אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"peh",t:"פֶּה",yi:"מויל",en:"mouth"},

 {k:"koh",t:"כֹּה",yi:"אַזוי",en:"so",d:{r:"xx",sk:["s_none"],lh:'תֹּאַר הַפֹּעַל. הַכַּ"ף אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"odw",t:"עוֹד",yi:"נאָך",en:"still"},
 {k:"kesef",t:"כֶּסֶף",yi:"זילבער",en:"silver",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַכַּ"ף אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"zahav",t:"זָהָב",yi:"גאָלד",en:"gold"},
 {k:"osw",t:"אוֹת",yi:"צייכן",en:"sign"},
 {k:"ach2",t:"אָח",yi:"ברודער",en:"brother"},

 {k:"eis",t:"עֵת",yi:"צייט",en:"time"},
 {k:"derech",t:"דֶּרֶךְ",yi:"וועג",en:"way"},
 {k:"hayahw",t:"הָיָה",yi:"איז געווען",en:"was",d:{r:"rrr",sh:"ה-י-ה",kind:"verb",b:"קל",g:"עָבָר · גּוּף שְׁלִישִׁי · זָכָר יָחִיד",lh:'מִשֹּׁרֶשׁ ה-י-ה. אֵין כָּאן אוֹת נוֹסֶפֶת כְּלָל — וְזֶהוּ הַסִּימָן שֶׁזֶּה עָבָר, גּוּף שְׁלִישִׁי, זָכָר יָחִיד.'}},
 {k:"vehayah",t:"וְהָיָה",yi:"און עס וועט זיין",en:"and it will be",d:{r:"srrr",sh:"ה-י-ה",kind:"verb",b:"קל",g:"עָתִיד (עָבָר + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'וָי"ו הַהִפּוּךְ הַשְּׁנִיָּה: וָי"ו בִּשְׁוָא עַל פֹּעַל בְּעָבָר הוֹפֶכֶת אוֹתוֹ לֶעָתִיד. הָיָה — הוּא הָיָה; וְהָיָה — הוּא יִהְיֶה.'}},
 {k:"eved",t:"עֶבֶד",yi:"קנעכט",en:"servant"},
 {k:"amah",t:"אָמָה",yi:"דינסט",en:"maidservant"},
 {k:"davar",t:"דָּבָר",yi:"זאַך",en:"thing",d:{r:"xxx",lh:'שֵׁם עֶצֶם. קָרוֹב לַמִּלָּה דִּבֵּר.'}},
 {k:"ger",t:"גֵּר",yi:"פרעמדער",en:"stranger"},
 {k:"tzivah",t:"צִוָּה",yi:"באַפוילן",en:"commanded",d:{r:"rrr",sh:"צ-ו-ה",kind:"verb",b:"פיעל",g:"עָבָר · גּוּף שְׁלִישִׁי · זָכָר יָחִיד",lh:'בִּנְיַן פִּעֵל. אֵין אוֹת נוֹסֶפֶת — הַדָּגֵשׁ בַּוָּי"ו הוּא סִימַן הַבִּנְיָן.'}},
 {k:"bokerw",t:"בֹּקֶר",yi:"אין דער פרי",en:"morning",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַבֵּי"ת שַׁיֶּכֶת לַמִּלָּה עַצְמָהּ, לֹא אוֹת שִׁמּוּשׁ.'}},
 {k:"erevw",t:"עֶרֶב",yi:"אָוונט",en:"evening",d:{r:"xxx",lh:'שֵׁם עֶצֶם — שְׁעַת הִתְעָרְבוּת הָאוֹר בַּחֹשֶׁךְ.'}},
 {k:"ohel",t:"אֹהֶל",yi:"געצעלט",en:"tent"},
 {k:"katon",t:"קָטֹן",yi:"קליין",en:"small"},
 {k:"gadol",t:"גָּדוֹל",yi:"גרויס",en:"big"},
 {k:"malei",t:"מָלֵא",yi:"פול",en:"full"},
 {k:"eleh",t:"אֵלֶּה",yi:"די דאָזיקע",en:"these"},
 {k:"seh",t:"שֶׂה",yi:"שעפּס",en:"lamb"},
 {k:"par",t:"פַּר",yi:"אָקס",en:"bull"},
 {k:"parah",t:"פָּרָה",yi:"קו",en:"cow"},
 {k:"tzon",t:"צֹאן",yi:"שאָף",en:"flock"},
 {k:"bakar",t:"בָּקָר",yi:"רינדער",en:"cattle",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַבֵּי"ת אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"gdi",t:"גְּדִי עִזִּים",yi:"ציגעלע",en:"young goat"},
 {k:"shor",t:"שׁוֹר",yi:"אָקס",en:"ox"},
 {k:"ayil",t:"אַיִל",yi:"ווידער",en:"ram"},
 {k:"sus",t:"סוּס",yi:"פערד",en:"horse"},
 {k:"chamor",t:"חֲמוֹר",yi:"אייזל",en:"donkey"},
 {k:"kelev",t:"כֶּלֶב",yi:"הונט",en:"dog",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַכַּ"ף אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"keves",t:"כֶּבֶשׂ",yi:"שעפּס",en:"sheep",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַכַּ"ף אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"nefesh",t:"נֶפֶשׁ",yi:"זעל",en:"soul"},
 {k:"shemesh",t:"שֶׁמֶשׁ",yi:"זון",en:"sun",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַשִּׁי"ן אֵינָהּ אוֹת שִׁמּוּשׁ.'}},

 {k:"meat",t:"מְעַט",yi:"ביסל",en:"little",d:{r:"xxx",sk:["s_none"],lh:'הַמֵּ"ם שַׁיֶּכֶת לַמִּלָּה עַצְמָהּ, אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"rov",t:"רוֹב",yi:"מערסטע",en:"most"},
 {k:"rav",t:"רַב",yi:"פיל",en:"many"},
 {k:"kodesh",t:"קֹדֶשׁ",yi:"הייליק",en:"holy"},
 {k:"chodesh",t:"חֹדֶשׁ",yi:"מאָנאַט",en:"month"},
 {k:"chadash",t:"חָדָשׁ",yi:"ניי",en:"new"},
 {k:"ani2",t:"עָנִי",yi:"אָרעמאַן",en:"poor man"},
 {k:"tovw",t:"טוֹב",yi:"גוט",en:"good",d:{r:"xxx",lh:'שֵׁם תֹּאַר.'}},
 {k:"ra",t:"רָע",yi:"שלעכט",en:"bad"},
 {k:"sadeh",t:"שָׂדֶה",yi:"פעלד",en:"field",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַשִּׂי"ן אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"bayis",t:"בַּיִת",yi:"הויז",en:"house",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַבֵּי"ת אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"adam",t:"אָדָם",yi:"מענטש",en:"person"},
 {k:"mateh",t:"מַטֶּה",yi:"שטעקן",en:"staff",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַמֵּ"ם אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"lechem",t:"לֶחֶם",yi:"ברויט",en:"bread",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַלָּמֶ"ד אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"elef",t:"אֶלֶף",yi:"טויזנט",en:"thousand"},
 {k:"meah",t:"מֵאָה",yi:"הונדערט",en:"hundred",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם מִסְפָּר. הַמֵּ"ם נִרְאֵית כְּמֵ"ם הַשִּׁמּוּשׁ וְאֵינָהּ.'}},
 {k:"eser",t:"עֶשֶׂר",yi:"צען",en:"ten"},
 {k:"echad",t:"אֶחָד",yi:"איינס",en:"one"},
 {k:"cherev",t:"חֶרֶב",yi:"שווערד",en:"sword"},
 {k:"anan",t:"עָנָן",yi:"וואָלקן",en:"cloud"},
 {k:"pri",t:"פְּרִי",yi:"פרוכט",en:"fruit"},
 {k:"zera",t:"זֶרַע",yi:"קינדער",en:"offspring"},
 {k:"terem",t:"טֶרֶם",yi:"נאָך נישט",en:"not yet"},
 {k:"aniw",t:"אֲנִי",yi:"איך",en:"I"},
 {k:"atem",t:"אַתֶּם",yi:"איר (רַבִּים)",en:"you (plural)"},
 {k:"aten",t:"אַתֶּן",yi:"איר (נְקֵבָה)",en:"you (f. pl.)"},
 {k:"hu",t:"הוּא",yi:"ער",en:"he"},
 {k:"hiw",t:"הִיא",yi:"זי",en:"she"},
 {k:"anachnu",t:"אֲנַחְנוּ",yi:"מיר",en:"we"},
 {k:"hem",t:"הֵם",yi:"זיי",en:"they"},
 {k:"hen",t:"הֵן",yi:"זיי (נְקֵבָה)",en:"they (f.)"},
 {k:"imadi",t:"עִמָּדִי",yi:"מיט מיר",en:"with me"},
 {k:"imcha",t:"עִמְּךָ",yi:"מיט דיר",en:"with you"},
 {k:"imo",t:"עִמּוֹ",yi:"מיט אים",en:"with him"},
 {k:"ito",t:"אִתּוֹ",yi:"מיט אים",en:"with him"},
 {k:"imah",t:"עִמָּהּ",yi:"מיט איר",en:"with her"},
 {k:"imanu",t:"עִמָּנוּ",yi:"מיט אונז",en:"with us"},
 {k:"imachem",t:"עִמָּכֶם",yi:"מיט אייך",en:"with you (plural)"},
 {k:"orw",t:"אוֹר",yi:"ליכט",en:"light",d:{r:"xxx",lh:'שֵׁם עֶצֶם.'}},
 {k:"choshechw",t:"חֹשֶׁךְ",yi:"פינסטערניש",en:"darkness",d:{r:"rrr",sh:"ח-שׁ-ך",lh:'מִשֹּׁרֶשׁ ח-שׁ-ך.'}},
 {k:"meeis",t:"מֵאֵת",yi:"פון",en:"from",d:{r:"sxx",sk:["s_mem"],lh:'מֵ"ם הַשִּׁמּוּשׁ (מִן) + אֵת.'}},
 {k:"lemaan",t:"לְמַעַן",yi:"צוליב",en:"so that",d:{r:"sxxx",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + מַעַן.'}},
 {k:"alken",t:"עַל כֵּן",yi:"דערפאַר",en:"therefore"},
 {k:"elai",t:"אֵלַי",yi:"צו מיר",en:"to me"},
 {k:"elecha",t:"אֵלֶיךָ",yi:"צו דיר",en:"to you"},
 {k:"elav",t:"אֵלָיו",yi:"צו אים",en:"to him"},
 {k:"eleha",t:"אֵלֶיהָ",yi:"צו איר",en:"to her"},
 {k:"aleichem",t:"אֲלֵיכֶם",yi:"צו אייך",en:"to you (plural)"},
 {k:"aleihem",t:"אֲלֵיהֶם",yi:"צו זיי",en:"to them"},
 {k:"mimeni",t:"מִמֶּנִּי",yi:"פון מיר",en:"from me",d:{r:"sxxk",sk:["s_mem"],lh:'מֵ"ם הַשִּׁמּוּשׁ (מִן) + כִּנּוּי הַגּוּף: מִן + אֲנִי = מִמֶּנִּי.'}},
 {k:"leimor",t:"לֵאמֹר",yi:"אַזוי צו זאָגן",en:"saying",d:{r:"srrr",sh:"א-מ-ר",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + אֱמֹר, מִשֹּׁרֶשׁ א-מ-ר.'}},
 {k:"adamah",t:"אֲדָמָה",yi:"ערד",en:"ground",d:{r:"rrrx",sh:null,lh:'מִשֹּׁרֶשׁ א-ד-ם — מִמֶּנָּה נִבְרָא הָאָדָם.'}},
 {k:"vayhiw",t:"וַיְהִי",yi:"און עס איז געווען",en:"and it was",d:{r:"sxrr",sh:"ה-י-ה",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'וָי"ו הַהִפּוּךְ + יְהִי.'}},
 {k:"bechor",t:"בְּכוֹר",yi:"ערשט געבוירן",en:"firstborn",d:{r:"xxxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַבֵּי"ת כָּאן אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"chayim",t:"חַיִּים",yi:"לעבן",en:"life"},
 {k:"bris",t:"בְּרִית",yi:"בונד",en:"covenant",d:{r:"xxxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַבֵּי"ת אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"makomw",t:"מָקוֹם",yi:"אָרט",en:"place",d:{r:"xxxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַמֵּ"ם אוֹת הַמִּשְׁקָל, לֹא אוֹת שִׁמּוּשׁ.'}},
 {k:"besochw",t:"בְּתוֹךְ",yi:"אינמיטן",en:"inside",d:{r:"sxxx",sk:["s_bet"],lh:'בֵּי"ת הַשִּׁמּוּשׁ + תּוֹךְ.'}},
 {k:"ruachw",t:"רוּחַ",yi:"ווינט\\גייסט",en:"wind / spirit",d:{r:"xxx",lh:'שֵׁם עֶצֶם.'}},
 {k:"vayomerw",t:"וַיֹּאמֶר",yi:"און ער האָט געזאָגט",en:"and he said",d:{r:"sxrrr",sh:"א-מ-ר",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'וָי"ו הַהִפּוּךְ הוֹפֶכֶת אֶת יֹאמֶר לְעָבָר.'}},
 {k:"vayaasw",t:"וַיַּעַשׂ",yi:"און ער האָט געמאַכט\\געטאָן",en:"and he made / did",d:{r:"sxrr",sh:"ע-שׂ-ה",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'הַהֵ"א שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"vayikraw",t:"וַיִּקְרָא",yi:"און ער האָט גערופן",en:"and he called",d:{r:"sxrrr",sh:"ק-ר-א",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'וָי"ו הַהִפּוּךְ + יִקְרָא.'}},
 {k:"vayishma",t:"וַיִּשְׁמַע",yi:"און ער האָט געהערט",en:"and he heard",d:{r:"sxrrr",sh:"שׁ-מ-ע",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'וָי"ו הַהִפּוּךְ + יִשְׁמַע.'}},
 {k:"vayarw",t:"וַיַּרְא",yi:"און ער האָט געזען",en:"and he saw",d:{r:"sxrr",sh:"ר-א-ה",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'הַהֵ"א נֶעֱלֶמֶת וְנִשְׁאֲרוּ רֵ"ישׁ וְאָלֶ"ף.'}},
 {k:"yada",t:"יָדַע",yi:"ער האָט געוואוסט",en:"he knew",d:{r:"rrr",sh:"י-ד-ע",kind:"verb",b:"קל",lh:'שֹׁרֶשׁ גָּלוּי: י-ד-ע, בְּלִי אוֹתִיּוֹת נוֹסָפוֹת.'}},
 {k:"vaydaber",t:"וַיְדַבֵּר",yi:"און ער האָט גערעדט",en:"and he spoke",d:{r:"sxrrr",sh:"ד-ב-ר",kind:"verb",b:"פיעל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'בִּנְיַן פִּעֵל עִם וָי"ו הַהִפּוּךְ.'}},
 {k:"shalom",t:"שָׁלוֹם",yi:"פרידן",en:"peace"},
 {k:"chutz",t:"חוּץ",yi:"אינדרויסן",en:"outside"},
 {k:"basar",t:"בָּשָׂר",yi:"פלייש",en:"flesh",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַבֵּי"ת אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"leolam",t:"לְעוֹלָם",yi:"אויף אייביק",en:"forever",d:{r:"sxxxx",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + עוֹלָם.'}},
 {k:"olam",t:"עוֹלָם",yi:"וועלט",en:"world"},
 {k:"kolw",t:"קוֹל",yi:"שטימע",en:"voice"},
 {k:"anashim",t:"אֲנָשִׁים",yi:"מענטשן",en:"men"},
 {k:"mishpachah",t:"מִשְׁפָּחָה",yi:"פאַמיליע",en:"family",d:{r:"xxxxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַמֵּ"ם אוֹת הַמִּשְׁקָל, לֹא אוֹת שִׁמּוּשׁ.'}},
 {k:"machaneh",t:"מַחֲנֶה",yi:"לאַגער",en:"camp",d:{r:"xrrr",sh:"ח-נ-ה",sk:["s_none"],lh:'הַמֵּ"ם אוֹת הַמִּשְׁקָל, לֹא אוֹת שִׁמּוּשׁ. הַשֹּׁרֶשׁ ח-נ-ה, כְּמוֹ וַיַּחֲנוּ.'}},
 {k:"levado",t:"לְבַדּוֹ",yi:"אַליין",en:"by himself",d:{r:"sxxk",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + בַּד + כִּנּוּי הַגּוּף.'}},
 {k:"tamid",t:"תָּמִיד",yi:"שטענדיק",en:"always"},
 {k:"vayikach",t:"וַיִּקַּח",yi:"און ער האָט גענומען",en:"and he took",d:{r:"sxrr",sh:"ל-ק-ח",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'הַלָּמֶ"ד שֶׁל הַשֹּׁרֶשׁ נוֹפֶלֶת, וּבִמְקוֹמָהּ דָּגֵשׁ בַּקּוּ"ף.'}},
 {k:"vayishlach",t:"וַיִּשְׁלַח",yi:"און ער האָט געשיקט",en:"and he sent",d:{r:"sxrrr",sh:"שׁ-ל-ח",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'וָי"ו הַהִפּוּךְ + יִשְׁלַח.'}},
 {k:"vayelech",t:"וַיֵּלֶךְ",yi:"און ער איז געגאַנגען",en:"and he went",d:{r:"sxrr",sh:"ה-ל-ך",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'הַהֵ"א שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"vayashov",t:"וַיָּשָׁב",yi:"און ער האָט זיך אומגעקערט",en:"and he returned",d:{r:"sarr",sh:"שׁ-ו-ב",kind:"verb",b:"קל",sk:["s_vav_hipuch"],lh:'וָא"ו הַהִפּוּךְ + יוֹ"ד אֵיתָ"ן, מִשֹּׁרֶשׁ שׁ-ו-ב. הַוָּא"ו שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"vayarotz",t:"וַיָּרָץ",yi:"און ער איז געלאָפן",en:"and he ran",d:{r:"sarr",sh:null,kind:"verb",b:"קל",sk:["s_vav_hipuch"],lh:'וָא"ו הַהִפּוּךְ + יוֹ"ד אֵיתָ"ן, מִשֹּׁרֶשׁ ר-ו-ץ. הַוָּא"ו שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"vayetzei",t:"וַיֵּצֵא",yi:"און ער איז אַרויסגעגאַנגען",en:"and he went out",d:{r:"sxrr",sh:"י-צ-א",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'הַיּוֹ"ד שֶׁל הַשֹּׁרֶשׁ נִבְלַעַת בְּאוֹת הָאֵיתָ"ן.'}},
 {k:"vayiten",t:"וַיִּתֵּן",yi:"און ער האָט געגעבן",en:"and he gave",d:{r:"sxrr",sh:"נ-ת-ן",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'הַנּוּ"ן הָרִאשׁוֹנָה נִבְלַעַת, וּבִמְקוֹמָהּ דָּגֵשׁ בַּתָּי"ו.'}},
 {k:"vayavo",t:"וַיָּבֹא",yi:"און ער איז געקומען",en:"and he came",d:{r:"sxrr",sh:"ב-ו-א",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'הַוָּי"ו שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"vayimtza",t:"וַיִּמְצָא",yi:"און ער האָט געפונען",en:"and he found",d:{r:"sarrr",sh:"מ-צ-א",kind:"verb",b:"קל",sk:["s_vav_hipuch"],lh:'וָא"ו הַהִפּוּךְ + יוֹ"ד אֵיתָ"ן, מִשֹּׁרֶשׁ מ-צ-א.'}},
 {k:"vayalen",t:"וַיָּלֶן",yi:"און ער האָט גענעכטיקט",en:"and he stayed overnight",d:{r:"sarr",sh:"ל-ו-ן",kind:"verb",b:"קל",sk:["s_vav_hipuch"],lh:'וָא"ו הַהִפּוּךְ + יוֹ"ד אֵיתָ"ן, מִשֹּׁרֶשׁ ל-ו-ן. הַוָּא"ו שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"karov",t:"קָרוֹב",yi:"נאָענט",en:"near"},
 {k:"rachok",t:"רָחוֹק",yi:"ווייט",en:"far"},
 {k:"rosh",t:"רֹאשׁ",yi:"קאָפּ",en:"head",d:{r:"rrr",sh:"ר-א-שׁ",lh:'מִשֹּׁרֶשׁ ר-א-שׁ — כְּמוֹ רֵאשִׁית.'}},
 {k:"baavur",t:"בַּעֲבוּר",yi:"צוליב",en:"so that",d:{r:"sxxxx",sk:["s_bet"],lh:'בֵּי"ת הַשִּׁמּוּשׁ + עֲבוּר.'}},
 {k:"bilti",t:"בִּלְתִּי",yi:"אָן",en:"without",d:{r:"xxxx",sk:["s_none"],lh:'מִלַּת שְׁלִילָה. הַבֵּי"ת אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"saviv",t:"סָבִיב",yi:"אַרום",en:"around"},
 {k:"avodah",t:"עֲבוֹדָה",yi:"אַרבעט",en:"work",d:{r:"rrxrx",sh:"ע-ב-ד",lh:'מִשֹּׁרֶשׁ ע-ב-ד — כְּמוֹ עֶבֶד.'}},
 {k:"yabashahw",t:"יַבָּשָׁה",yi:"טרוקענע ערד",en:"dry land",d:{r:"rrrx",sh:"י-ב-שׁ",lh:'מִשֹּׁרֶשׁ י-ב-שׁ.'}},
 {k:"osam",t:"אֹתָם",yi:"זיי",en:"them"},
 {k:"osah",t:"אֹתָהּ",yi:"איר",en:"her"},
 {k:"shaar",t:"שַׁעַר",yi:"טויער",en:"gate",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַשִּׁי"ן אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"shemen",t:"שֶׁמֶן",yi:"בוימל",en:"oil",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַשִּׁי"ן אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"mitoch",t:"מִתּוֹךְ",yi:"פון צווישן",en:"from between",d:{r:"sxxx",sk:["s_mem"],lh:'מֵ"ם הַשִּׁמּוּשׁ (מִן) + תּוֹךְ.'}},
 {k:"cheit",t:"חֵטְא",yi:"זינד",en:"sin"},
 {k:"melachah",t:"מְלָאכָה",yi:"אַרבעט",en:"work",d:{r:"xxxxx",sk:["s_none"],lh:'הַמֵּ"ם אוֹת הַמִּשְׁקָל, לֹא אוֹת שִׁמּוּשׁ.'}},
 {k:"pesach",t:"פֶּתַח",yi:"עפענונג",en:"entrance"},
 {k:"madua",t:"מַדּוּעַ",yi:"פאַרוואָס",en:"why",d:{r:"xxxx",sk:["s_none"],lh:'מִלַּת שְׁאֵלָה. הַמֵּ"ם אֵינָהּ אוֹת שִׁמּוּשׁ.'}},

 {k:"reishis",t:"רֵאשִׁית",yi:"אָנהויב פון",en:"beginning of",d:{r:"rrrxx",sh:"ר-א-שׁ",lh:'מִשֹּׁרֶשׁ ר-א-שׁ.'}},
 {k:"hayeor",t:"הַיְאֹר",yi:"דער טייך",en:"the river",d:{r:"sxxx",sk:["s_hey_yed"],lh:'הֵ"א הַיְדִיעָה + יְאֹר.'}},
 {k:"nechoshes",t:"נְחֹשֶׁת",yi:"קופּער",en:"copper"},
 {k:"vayakom",t:"וַיָּקָם",yi:"און ער איז אויפגעשטאַנען",en:"and he got up",d:{r:"sxrr",sh:"ק-ו-ם",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'הַוָּי"ו שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"vayaamod",t:"וַיַּעֲמֹד",yi:"און ער איז געשטאַנען",en:"and he stood",d:{r:"sxrrr",sh:"ע-מ-ד",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'וָי"ו הַהִפּוּךְ + יַעֲמֹד.'}},
 {k:"vayisu",t:"וַיִּסְעוּ",yi:"און זיי זיינען געפאָרן",en:"and they traveled",d:{r:"sxrrx",sh:"נ-ס-ע",kind:"verb",b:"קל",g:"עָבָר · גּוּף שְׁלִישִׁי · זָכָר רַבִּים",sk:["s_vav_hipuch"],lh:'הַנּוּ"ן הָרִאשׁוֹנָה נִבְלַעַת.'}},
 {k:"vayisa",t:"וַיִּשָּׂא",yi:"און ער האָט אויפגעהויבן",en:"and he lifted",d:{r:"sarr",sh:"נ-שׂ-א",kind:"verb",b:"קל",sk:["s_vav_hipuch"],lh:'וָא"ו הַהִפּוּךְ + יוֹ"ד אֵיתָ"ן, מִשֹּׁרֶשׁ נ-שׂ-א. הַנּוּ"ן שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"negef",t:"נֶגֶף",yi:"מאָרד",en:"plague"},
 {k:"vayachanu",t:"וַיַּחֲנוּ",yi:"און זיי האָבן געלאַגערט",en:"and they camped",d:{r:"sxrrx",sh:"ח-נ-ה",kind:"verb",b:"קל",g:"עָבָר · גּוּף שְׁלִישִׁי · זָכָר רַבִּים",sk:["s_vav_hipuch"],lh:'הַהֵ"א שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"vayeshev",t:"וַיֵּשֶׁב",yi:"און ער האָט זיך באַזעצט",en:"and he settled",d:{r:"sarr",sh:"י-שׁ-ב",kind:"verb",b:"קל",sk:["s_vav_hipuch"],lh:'וָא"ו הַהִפּוּךְ + יוֹ"ד אֵיתָ"ן, מִשֹּׁרֶשׁ י-שׁ-ב. הַיּוֹ"ד שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},

 {k:"maher",t:"מַהֵר",yi:"איילט זיך / גיך",en:"hurry / quickly",d:{r:"xxx",sk:["s_none"],lh:'הַמֵּ"ם שַׁיֶּכֶת לַמִּלָּה עַצְמָהּ, אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"liros",t:"לִרְאוֹת",yi:"צו זען",en:"to see",d:{r:"srrxx",sh:"ר-א-ה",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ עַל שֵׁם הַפֹּעַל, מִשֹּׁרֶשׁ ר-א-ה.'}},
 {k:"lishtos",t:"לִשְׁתּוֹת",yi:"צו טרינקען",en:"to drink",d:{r:"srrxx",sh:"שׁ-ת-ה",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ עַל שֵׁם הַפֹּעַל, מִשֹּׁרֶשׁ שׁ-ת-ה.'}},
 {k:"leechol",t:"לֶאֱכֹל",yi:"צו עסן",en:"to eat",d:{r:"srrr",sh:"א-כ-ל",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ עַל שֵׁם הַפֹּעַל, מִשֹּׁרֶשׁ א-כ-ל.'}},
 {k:"lishmor",t:"לִשְׁמוֹר",yi:"צו היטן",en:"to guard",d:{r:"srrxr",sh:"שׁ-מ-ר",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ עַל שֵׁם הַפֹּעַל, מִשֹּׁרֶשׁ שׁ-מ-ר.'}},
 {k:"gvul",t:"גְּבוּל",yi:"גרענעץ",en:"border"},

 {k:"eidah",t:"עֵדָה",yi:"געמיינדע",en:"congregation"},
 {k:"zavas",t:"זָבַת",yi:"פליסנדיק",en:"flowing with",d:{r:"rrx",sh:null,sk:["s_none"],lh:'מִשֹּׁרֶשׁ ז-ו-ב. הַוָּא"ו נֶעֱלֶמֶת.'}},
 {k:"chalav",t:"חָלָב",yi:"מילך",en:"milk"},
 {k:"dvash",t:"דְּבַשׁ",yi:"האָניק",en:"honey"},

 /* HIS CALL 2026-12-15: "the word kamohu - it should be azoi vi im, as in
     the affixes section." The chart already reads כ = אַזוי ווי and הוּ = זיין /
     אים, so the word teitched ווי ער was telling him something else two tabs
     away from where it teaches the pieces. */
  {k:"kamohu",t:"כָּמֹהוּ",yi:"אַזוי ווי אים",en:"like him",d:{r:"sxkk",sk:["s_kaf"],lh:'כַּ"ף הַשִּׁמּוּשׁ (כְּמוֹ) + כִּנּוּי הַגּוּף.'}},
 {k:"chatzer",t:"חָצֵר",yi:"הויף",en:"courtyard"},
 {k:"zecher",t:"זֵכֶר",yi:"אָנדענק",en:"remembrance"},
 {k:"hineni",t:"הִנְנִי",yi:"אָט בין איך",en:"here I am"},
 {k:"raav",t:"רָעָב",yi:"הונגער",en:"famine"},
 {k:"beer",t:"בְּאֵר",yi:"ברונעם",en:"well",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַבֵּי"ת אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"kahal",t:"קָהָל",yi:"פאַרזאַמלונג",en:"assembly"},
 {k:"eisev",t:"עֵשֶׂב",yi:"גראָז",en:"grass"},
 {k:"reieihu",t:"רֵעֵהוּ",yi:"זיין פריינט",en:"his fellow"},
 {k:"naar",t:"נַעַר",yi:"יונג",en:"lad"},
 {k:"naarah",t:"נַעֲרָה",yi:"מיידל",en:"girl"},
 {k:"orech",t:"אֹרֶךְ",yi:"לענג",en:"length"},
 {k:"oyev",t:"אוֹיֵב",yi:"פיינט",en:"enemy"},
 {k:"chitah",t:"חִטָּה",yi:"ווייץ",en:"wheat"},
 {k:"matar",t:"מָטָר",yi:"רעגן",en:"rain",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַמֵּ"ם אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"einai",t:"עֵינַי",yi:"מיינע אויגן",en:"my eyes"},
 {k:"ayin",t:"עַיִן",yi:"אויג",en:"eye"},
 {k:"einav",t:"עֵינָיו",yi:"זיינע אויגן",en:"his eyes"},
 {k:"oznei",t:"אָזְנֵי",yi:"די אויערן פון",en:"the ears of"},
 {k:"eimek",t:"עֵמֶק",yi:"טאָל",en:"valley"},
 {k:"liw",t:"לִי",yi:"צו מיר",en:"to me",d:{r:"sk",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + כִּנּוּי הַגּוּף.'}},
 {k:"lecha",t:"לְךָ",yi:"צו דיר",en:"to you",d:{r:"sk",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + כִּנּוּי הַגּוּף.'}},
 {k:"low",t:"לוֹ",yi:"צו אים",en:"to him",d:{r:"sk",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + כִּנּוּי הַגּוּף.'}},
 {k:"lahw",t:"לָהּ",yi:"צו איר",en:"to her",d:{r:"sk",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + כִּנּוּי הַגּוּף.'}},
 {k:"lanu",t:"לָנוּ",yi:"צו אונז",en:"to us",d:{r:"skk",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + כִּנּוּי הַגּוּף.'}},
 {k:"lachem",t:"לָכֶם",yi:"צו אייך",en:"to you (plural)",d:{r:"skk",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + כִּנּוּי הַגּוּף.'}},
 {k:"lahem",t:"לָהֶם",yi:"צו זיי",en:"to them",d:{r:"skk",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + כִּנּוּי הַגּוּף.'}},
 {k:"mimcha",t:"מִמְּךָ",yi:"פון דיר",en:"from you",d:{r:"sxk",sk:["s_mem"],lh:'מֵ"ם הַשִּׁמּוּשׁ (מִן) + כִּנּוּי הַגּוּף.'}},

 {k:"vayitzak",t:"וַיִּצְעַק",yi:"און ער האָט געשריען",en:"and he cried out",d:{r:"sarrr",sh:null,kind:"verb",b:"קל",sk:["s_vav_hipuch"],lh:'וָא"ו הַהִפּוּךְ + יוֹ"ד אֵיתָ"ן, מִשֹּׁרֶשׁ צ-ע-ק.'}},
 {k:"vayivku",t:"וַיִּבְכּוּ",yi:"און זיי האָבן געוויינט",en:"and they cried",d:{r:"sarrx",sh:"ב-כ-ה",kind:"verb",b:"קל",sk:["s_vav_hipuch"],lh:'וָא"ו הַהִפּוּךְ + יוֹ"ד אֵיתָ"ן, מִשֹּׁרֶשׁ ב-כ-ה. הַהֵ"א נֶעֱלֶמֶת, הַוָּא"ו בַּסּוֹף לְרַבִּים.'}},
 {k:"mosw",t:"מוֹת",yi:"שטאַרבן",en:"dying",note:'מוֹת יוּמָת — הַכְּפָלַת הַפֹּעַל בָּאָה לְחִזּוּק: בְּוַדַּאי יוּמַת.'},
 {k:"yumas",t:"יוּמָת",yi:"זאָל גע'הרג'עט ווערן",en:"he shall be put to death",d:{r:"xxrr",sh:"מ-ו-ת",kind:"verb",b:"הופעל",g:"עָתִיד · גּוּף שְׁלִישִׁי",lh:'בִּנְיַן הֻפְעַל — סָבִיל: עוֹשִׂים לוֹ.'}},
 {k:"shalem",t:"שַׁלֵּם",yi:"באַצאָלן",en:"paying"},
 {k:"yeshalem",t:"יְשַׁלֵּם",yi:"ער זאָל באַצאָלן",en:"he shall pay",d:{r:"xrrr",sh:"שׁ-ל-ם",kind:"verb",b:"פיעל",g:"עָתִיד · גּוּף שְׁלִישִׁי · זָכָר יָחִיד",lh:'בִּנְיַן פִּעֵל. הַיּוֹ"ד אוֹת הָאֵיתָ"ן.'}},
 {k:"vayiven",t:"וַיִּבֶן",yi:"און ער האָט געבויט",en:"and he built",d:{r:"sxrr",sh:"ב-נ-ה",kind:"verb",b:"קל",g:"עָבָר (עָתִיד + ו׳ הַהִפּוּךְ)",sk:["s_vav_hipuch"],lh:'הַהֵ"א שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"itcha",t:"אִתְּךָ",yi:"מיט דיר",en:"with you"},
 {k:"baruch",t:"בָּרוּךְ",yi:"געבענטשט",en:"blessed"},
 {k:"mimenu",t:"מִמֶּנּוּ",yi:"פון אים / פון אונז",en:"from him / from us",d:{r:"sxkk",sk:["s_mem"],lh:'מֵ"ם הַשִּׁמּוּשׁ (מִן) + כִּנּוּי הַגּוּף.'}},
 {k:"kulanu",t:"כֻּלָּנוּ",yi:"מיר אַלע",en:"all of us"},
 {k:"aviv",t:"אָבִיו",yi:"זיין פאָטער",en:"his father"},
 {k:"av",t:"אָב",yi:"פאָטער",en:"father"},
 {k:"imahm",t:"אִמָּהּ",yi:"איר מוטער",en:"her mother"},
 {k:"eim",t:"אֵם",yi:"מוטער",en:"mother"},
 {k:"chazakah",t:"חֲזָקָה",yi:"שטאַרק",en:"strong"},
 {k:"kaved",t:"כָּבֵד",yi:"שווער",en:"heavy"},
 {k:"reikam",t:"רֵיקָם",yi:"מיט ליידיקע הענט",en:"empty-handed"},
 {k:"hataf",t:"הַטָּף",yi:"די קליינע קינדער",en:"the little children",d:{r:"sxx",sk:["s_hey_yed"],lh:'הֵ"א הַיְדִיעָה + טָף.'}},
 {k:"kerem",t:"כֶּרֶם",yi:"וויינגאָרטן",en:"vineyard",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַכַּ"ף אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"nachash",t:"נָחָשׁ",yi:"שלאַנג",en:"snake"},
 {k:"shneihem",t:"שְׁנֵיהֶם",yi:"זיי ביידע",en:"both of them"},
 {k:"anochi",t:"אָנֹכִי",yi:"איך",en:"I"},
 {k:"lezikaron",t:"לְזִכָּרוֹן",yi:"פאַר אַן אָנדענק",en:"as a remembrance",d:{r:"srrrxx",sh:"ז-כ-ר",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ + זִכָּרוֹן, מִשֹּׁרֶשׁ ז-כ-ר.'}},
 {k:"dag",t:"דָּג",yi:"פיש",en:"fish"},
 {k:"iver",t:"עִוֵּר",yi:"בלינדער",en:"blind man"},
 {k:"banos",t:"בָּנוֹת",yi:"טעכטער",en:"daughters"},


 {k:"amud",t:"עַמּוּד",yi:"זויל",en:"pillar"},
 {k:"tzava",t:"צָבָא",yi:"מיליטער",en:"army"},
 {k:"ir",t:"עִיר",yi:"שטאָט",en:"city"},
 {k:"beged",t:"בֶּגֶד",yi:"קלייד",en:"garment",d:{r:"xxx",sk:["s_none"],lh:'שֵׁם עֶצֶם. הַבֵּי"ת אֵינָהּ אוֹת שִׁמּוּשׁ.'}},
 {k:"avos",t:"אָבוֹת",yi:"פאָטערס",en:"fathers"},
 {k:"panav",t:"פָּנָיו",yi:"זיין פּנים",en:"his face"},
 {k:"ishto",t:"אִשְׁתּוֹ",yi:"זיין ווייב",en:"his wife"},
 {k:"yachdav",t:"יַחְדָּו",yi:"צוזאַמען",en:"together"},
 {k:"afar",t:"עָפָר",yi:"שטויב",en:"dust"},
 {k:"roeh",t:"רֹעֶה",yi:"פּאַסטאַך",en:"shepherd"},
 {k:"lases",t:"לָתֵת",yi:"צו געבן",en:"to give",d:{r:"srr",sh:"נ-ת-ן",kind:"verb",b:"קל",sk:["s_lamed"],lh:'לָמֶ"ד הַשִּׁמּוּשׁ עַל שֵׁם הַפֹּעַל, מִשֹּׁרֶשׁ נ-ת-ן. הַנּוּ"ן שֶׁל הַשֹּׁרֶשׁ נֶעֱלֶמֶת.'}},
 {k:"gmalim",t:"גְּמַלִּים",yi:"קעמלען",en:"camels"},
 {k:"gamal",t:"גָּמָל",yi:"קעמל",en:"camel"},
 {k:"ulai",t:"אוּלַי",yi:"אפשר",en:"perhaps"},
 {k:"ochel",t:"אֹכֶל",yi:"עסן",en:"food"},
 {k:"kumw",t:"קוּם",yi:"שטיי אויף!",en:"get up!",d:{r:"rrr",sh:"ק-ו-ם",kind:"verb",b:"קל",g:"צִוּוּי · גּוּף שֵׁנִי · זָכָר יָחִיד",lh:'צִוּוּי מִשֹּׁרֶשׁ ק-ו-ם.'}},
 {k:"sheini",t:"שֵׁנִי",yi:"צווייטער",en:"second",d:{r:"rrx",sh:null,sk:["s_none"],lh:'מִשֹּׁרֶשׁ שׁ-נ-ה. הַהֵ"א נֶעֱלֶמֶת.'}},

];
/* ---------- the order the words are learned in ----------
   One line is one level of the path (js/data/path.js), six words each. Short,
   common words come first. A word with an ending comes after the endings, a
   word with ו ההיפוך after that rule, and a word with a shoresh in the list
   after (or together with) its shoresh. To move a word, move its key here:
   what a boy knows is kept by the key, so nobody loses anything. */
const WORDORDER=[
 "lo kol al elto ki gam",
 "im imif sham ken ad poh",
 "yad shem am min mah mi",
 "ben bas har esh lev dam",
 "zeh zos eleh o na rak",
 "ish isha ach2 av eim adam",
 "yomw laylaw bokerw erevw shanah rosh",
 "eretzw shamayimw mayimw regel etz even",
 "hayom veim hu hiw aniw tovw",
 "asherw bayis derech ach az machar",
 "hayahw yada tzivah atah atahyou at",
 "bo liw lecha low beinw bni",
 "bah lahw imo imah imcha imadi",
 "elai elecha elav eleha leimor kach",
 "lanu imanu osam osah vehayah hem",
 "lachem lahem imachem aleichem aleihem atem",
 "vayomerw vayhiw vayaasw vayikraw vaydaber hinei",
 "vayarw vayishma vayelech echad rav koh",
 "vayikach vayiten vayishlach lamah davar kumw",
 "vayavo vayashov vayiven lifnei lefanav lefanecha",
 "vayetzei vayakom vayaamod acharei aviv ishto",
 "ito itcha imahm achiha einav ayin",
 "panav mimeni mimcha mimenu einai anachnu",
 "vayeshev vayitzak vayivku aten hen anochi",
 "vayisu vayimtza tachas ohel ir makomw",
 "kesef zahav sadeh lechem nefesh mateh",
 "melech eved shalom meod odw kodesh",
 "chodesh shemesh orw choshechw olam ruachw",
 "tzon bakar shor seh par parah",
 "ayil keves sus chamor kelev gdi",
 "katon gadol chadash malei ra rov",
 "elef meah eser kolw osw eis",
 "vayachanu machaneh vayisa vayalen yeshalem shalem",
 "mes mosw yumas vayarotz yachdav adamah",
 "ani2 ger adon amah koach peh",
 "yabashahw anan pri zera eisev basar",
 "liros lishtos leechol lishmor lases ochel",
 "besochw mitoch chutz karov rachok saviv",
 "lezikaron zecher lemaan baavur bilti alken",
 "cherev bechor chayim bris mishpachah anashim",
 "chalav dvash zavas gvul eidah kahal",
 "avodah melachah cheit pesach shaar chatzer",
 "naar naarah oyev roeh reieihu kamohu",
 "tamid leolam terem meat ulai madua",
 "shemen nechoshes beged amud tzava negef",
 "hineni kulanu shneihem levado meeis hataf",
 "maher raav beer matar eimek hayeor",
 "orech chitah kerem nachash dag afar",
 "banos avos gamal gmalim iver oznei",
 "reishis sheini baruch chazakah kaved reikam",
].join(" ").split(" ");
(function(){const at={};WORDORDER.forEach((k,i)=>{at[k]=i;});
  VWORDS.sort((a,b)=>at[a.k]-at[b.k]);})();
const LEVEL_COUNT=50;
const VSETS=[];
(function(){
  /* spread the words evenly so no level is left a stub */
  const total=VWORDS.length;
  const count=Math.min(LEVEL_COUNT,total);
  const base=Math.floor(total/count),extra=total-base*count;
  let at=0;
  for(let i=0;i<count;i++){
    const size=base+(i<extra?1:0);
    const n=i+1;
    VSETS.push({id:"L"+n,n:n,he:"לעוועל "+n,en:"Level "+n,words:VWORDS.slice(at,at+size)});
    at+=size;
  }
})();

/* every word is its own tracked skill, and the drillable ones join the שורש drill */
VSETS.forEach(set=>set.words.forEach(w=>{
  SKILLS.push({id:"w_"+w.k,cat:"words",set:set.id,he:w.t,en:w.t});
  if(w.d){
    const key="v_"+w.k;
    W[key]={t:w.t,r:w.d.r,sh:w.d.sh||null,k:w.d.kind||"noun",b:w.d.b||null,
            g:w.d.g||"",lh:w.d.lh,yi:w.yi,en:w.en};
    if(w.d.sk)SK[key]=w.d.sk;
    w.dk=key;
  }
}));

/* ---------------- the seven binyanim ---------------- */
/* The pointed name of a binyan, for anywhere a boy reads one. The bare ids
   in BIDS and BORDER are keys - binPick, bKinds, rec.unl.binyan and the skill
   ids b_<name> are all keyed on them - so they cannot be pointed in place.
   BINYANIM is the one table that already holds both, so everything that puts
   a binyan on screen goes through here and nothing has two spellings. */
function binName(id){
  for(let i=0;i<BINYANIM.length;i++)if(BINYANIM[i].id===id)return BINYANIM[i].he;
  return id;
}
const BINYANIM=[
 {id:"קל",lab:"פּשוט",labe:"Plain",formula:"הוּא עוֹשֶׂה",fyi:"ער טוט",efyi:"He does it",he:"קַל (פָּעַל)",avar:"פָּעַל",hove:"פּוֹעֵל",asid:"יִפְעַל",
  mean:"הַפְּעֻלָּה הַפְּשׁוּטָה — הוּא עָשָׂה.",
  sign:"בֶּעָבָר אֵין שׁוּם אוֹת נוֹסֶפֶת לַשֹּׁרֶשׁ, וְאֵין דָּגֵשׁ בְּאוֹת הַשֹּׁרֶשׁ הָאֶמְצָעִית: שָׁמַר. בַּהֹוֶה חוֹלָם אַחַר אוֹת הַשֹּׁרֶשׁ הָרִאשׁוֹנָה: שׁוֹמֵר. בֶּעָתִיד אוֹת אית\"ן בְּחִירִיק לְפָנִים, וְחוֹלָם לִפְנֵי אוֹת הַשֹּׁרֶשׁ הָאַחֲרוֹנָה: יִשְׁמֹר.",
  signy:"אין עבר קומט גאָרנישט צו צום שורש, און אין דער מיטלסטער שורש־אות איז נישטאָ קיין דגש: שָׁמַר. אין הוה איז אַ חולם נאָך דער ערשטער שורש־אות: שׁוֹמֵר. אין עתיד שטייט פאָרנט אַן אות פון אית\"ן מיט אַ חיריק, און אַ חולם פאַר דער לעצטער שורש־אות: יִשְׁמֹר.",signe:"In the past nothing is added to the shoresh, and the middle ROOT letter has no dagesh: שָׁמַר. In the present a cholam comes after the first ROOT letter: שׁוֹמֵר. In the future an אית\"ן letter stands in front with a chirik, and a cholam comes before the last ROOT letter: יִשְׁמֹר.",
  yi:"די פּשוטע פּעולה — ער האָט געטאָן.",en:"The plain action — he did it.",
  ex:["בָּרָא","אָמַר","שָׁמַר","הָיָה"]},
 {id:"נפעל",lab:"מען טוט צו אים",labe:"Done to him",formula:"עוֹשִׂים לוֹ",fyi:"מען טוט צו אים",efyi:"It is done to him",he:"נִפְעַל",avar:"נִפְעַל",hove:"נִפְעָל",asid:"יִפָּעֵל",
  mean:"סָבִיל שֶׁל קַל — הַפְּעֻלָּה נַעֲשֵׂית לוֹ.",
  sign:"נוּ\"ן לִפְנֵי הַשֹּׁרֶשׁ בֶּעָבָר וּבַהֹוֶה: נִשְׁמַר. בֶּעָתִיד הַנּוּ\"ן נִבְלַעַת, וְנִשְׁאָר דָּגֵשׁ בְּאוֹת הַשֹּׁרֶשׁ הָרִאשׁוֹנָה: יִשָּׁמֵר — אֵין שָׁם נוּ\"ן כְּלָל. בְּא ה ח ע ר אֵין דָּגֵשׁ, וְצֵירֵי בָּאוֹת שֶׁלְּפָנִים: וְתֵרָאֶה.",
  signy:"אַ נו\"ן פאַרן שורש אין עבר און אין הוה: נִשְׁמַר. אין עתיד ווערט די נו\"ן איינגעשלונגען, און עס בלייבט אַ דגש אין דער ערשטער שורש־אות: יִשָּׁמֵר. דאָ זעסטו בכלל נישט קיין נו\"ן! איז די ערשטע שורש־אות א ה ח ע ר, קען זי נישט נעמען קיין דגש — דאַן האָט די אות פאָרנט אַ צירי: וְתֵרָאֶה.",signe:"A nun in front of the shoresh in the past and present: נִשְׁמַר. In the future the nun is swallowed and leaves a dagesh in the FIRST ROOT letter: יִשָּׁמֵר — no nun at all. If that root letter is א ה ח ע ר it cannot take the dagesh, and the letter in front takes a tsere instead: וְתֵרָאֶה.",
  yi:"פּאַסיוו פון קל — מען טוט עס צו אים.",en:"The passive of קל — it was done to him.",
  ex:["נִשְׁמַר","יִשָּׁמֵר","יִקָּווּ","וְתֵרָאֶה"]},
 {id:"פיעל",lab:"אָפט שטאַרק",labe:"Often strong",formula:"הוּא עוֹשֶׂה בְּחָזְקָה",fyi:"ער טוט שטאַרק",efyi:"He does it strongly",he:"פִּעֵל",avar:"פִּעֵל",hove:"מְפַעֵל",asid:"יְפַעֵל",
  mean:"פְּעֻלָּה חֲזָקָה אוֹ חוֹזֶרֶת.",
  sign:"דָּגֵשׁ בְּאוֹת הַשֹּׁרֶשׁ הָאֶמְצָעִית. בֶּעָבָר חִירִיק בְּאוֹת הַשֹּׁרֶשׁ הָרִאשׁוֹנָה: דִּבֵּר. בַּהֹוֶה מְדַבֵּר, בֶּעָתִיד יְדַבֵּר — שְׁוָא בָּאוֹת שֶׁלְּפָנִים. בְּא ה ח ע ר בָּאֶמְצַע אֵין דָּגֵשׁ, וְהַנְּקֻדּוֹת מְלַמְּדוֹת: בֵּרֵךְ.",
  signy:"אַ דגש אין דער מיטלסטער שורש־אות. אין עבר אַ חיריק אונטער דער ערשטער שורש־אות: דִּבֵּר. אין הוה מְדַבֵּר, אין עתיד יְדַבֵּר — די אות פאָרנט האָט אַ שוא. איז די מיטלסטע שורש־אות א ה ח ע ר, קען זי נישט נעמען קיין דגש — דאַן קוק אויף די נקודות: בֵּרֵךְ.",signe:"A dagesh in the middle ROOT letter. In the past a chirik under the first ROOT letter: דִּבֵּר. In the present מְדַבֵּר and the future יְדַבֵּר the letter in front carries a sheva. If the middle root letter is א ה ח ע ר it takes no dagesh — go by the vowels: בֵּרֵךְ.",
  yi:"אָפט אַ שטאַרקע אָדער איבערגעחזרטע פעולה — אָבער נישט תמיד.",en:"Often a strengthened or repeated action — but not always.",
  hy:"אָפט טוט ער עס שטאַרקער — אָבער נישט תמיד. דִּבֵּר איז פשוט רעדן.",he2:"Often he does it more strongly — but not always. דִּבֵּר is simply speaking.",
  hfyi:"אָפט: ער טוט שטאַרק",hefyi:"Often: he does it strongly",
  ex:["דִּבֵּר","צִוָּה","יְדַבֵּר","וַיְקַדֵּשׁ"]},
 {id:"פועל",lab:"מען טוט צו אים",labe:"Done to him",formula:"עוֹשִׂים לוֹ בְּחָזְקָה",fyi:"מען טוט שטאַרק צו אים",efyi:"It is done to him strongly",he:"פֻּעַל",avar:"פֻּעַל",hove:"מְפֻעָל",asid:"יְפֻעַל",
  mean:"סָבִיל שֶׁל פִּעֵל.",
  sign:"דָּגֵשׁ בְּאוֹת הַשֹּׁרֶשׁ הָאֶמְצָעִית, כְּמוֹ בְּפִעֵל — אֲבָל בְּאוֹת הַשֹּׁרֶשׁ הָרִאשׁוֹנָה תְּנוּעַת אוּ: קֻבּוּץ אוֹ שׁוּרוּק. עָבָר: לֻמַּד. הֹוֶה: מְקֻלָּל. עָתִיד: וַיְכֻלּוּ — שְׁוָא בָּאוֹת שֶׁלְּפָנִים.",
  signy:"אַ דגש אין דער מיטלסטער שורש־אות, ווי ביי פִּעֵל — נאָר די ערשטע שורש־אות האָט אַן ״אוּ״: אַ קובוץ אָדער אַ שורוק. עבר: לֻמַּד. הוה: מְקֻלָּל. עתיד: וַיְכֻלּוּ — די אות פאָרנט האָט אַ שוא.",signe:"A dagesh in the middle ROOT letter, as in פיעל — but the FIRST ROOT letter carries an \"oo\": a kubutz or a shuruk. Past לֻמַּד. Present מְקֻלָּל. Future וַיְכֻלּוּ — the letter in front carries a sheva.",
  yi:"פּאַסיוו פון פִּעֵל.",en:"The passive of פיעל.",
  ex:["וַיְכֻלּוּ","לֻמַּד","צֻוֵּיתִי","קֻבַּר"]},
 {id:"הפעיל",lab:"געווענליך גורם",labe:"Usually causing",formula:"הוּא גּוֹרֵם לְאַחֵר לַעֲשׂוֹת",fyi:"ער מאַכט אַז אַן אַנדערער זאָל טאָן",efyi:"He makes someone else do it",he:"הִפְעִיל",avar:"הִפְעִיל",hove:"מַפְעִיל",asid:"יַפְעִיל",
  mean:"גְּרִימָה — הוּא גָּרַם שֶׁאַחֵר יַעֲשֶׂה.",
  sign:"אוֹת נוֹסֶפֶת לִפְנֵי הַשֹּׁרֶשׁ: הֵ\"א בֶּעָבָר, מֵ\"ם בַּהֹוֶה, יוֹ\"ד בֶּעָתִיד — בַּהֹוֶה וּבֶעָתִיד בְּפַתָּח. וְחִירִיק עִם יוֹ\"ד לִפְנֵי אוֹת הַשֹּׁרֶשׁ הָאַחֲרוֹנָה: הִבְדִּיל · מַבְדִּיל · יַבְדִּיל. אַחֲרֵי וַ הוּא נַעֲשֶׂה צֵירֵי: וַיַּבְדֵּל.",
  signy:"אַן אות פאַרן שורש: אַ ה\"א אין עבר, אַ מ\"ם אין הוה, אַ יו\"ד אין עתיד — אין הוה און אין עתיד מיט אַ פתח. און פאַר דער לעצטער שורש־אות אַ חיריק מיט אַ יו\"ד: הִבְדִּיל · מַבְדִּיל · יַבְדִּיל. נאָך אַ וַ ווערט עס אַ צירי: וַיַּבְדֵּל.",signe:"A letter added in front of the shoresh: ה in the past, מ in the present, י in the future — with a patach in the present and future. And a chirik-yud before the last ROOT letter: הִבְדִּיל · מַבְדִּיל · יַבְדִּיל. After a וַ it becomes a tsere: וַיַּבְדֵּל.",
  yi:"געווענליך: ער מאַכט אַז אַן אַנדערער זאָל טאָן — אָבער נישט תמיד.",en:"Usually causing — he makes someone else do it. But not always.",
  hy:"געווענליך מאַכט ער אַן אַנדערן טאָן — אָבער אַ סך פעלים וואוינען פשוט אין הפעיל. הִגִּיד (ער האָט דערציילט) מאַכט קיינעם נישט טאָן.",he2:"Usually he makes someone else do it — but many verbs simply live in הפעיל. הִגִּיד (he told) makes nobody do anything.",
  hfyi:"געווענליך: ער מאַכט אַן אַנדערן טאָן",hefyi:"Usually: he makes someone else do it",
  ex:["הִבְדִּיל","מַבְדִּיל","וַיַּבְדֵּל","הִגִּיד"]},
 {id:"הופעל",lab:"מען מאַכט אַז ער זאָל",labe:"Made to",formula:"גּוֹרְמִים שֶׁיֵּעָשֶׂה לוֹ",fyi:"מען מאַכט אַז מען זאָל טאָן צו אים",efyi:"Someone makes it be done to him",he:"הֻפְעַל",avar:"הֻפְעַל",hove:"מֻפְעָל",asid:"יֻפְעַל",
  mean:"סָבִיל שֶׁל הִפְעִיל.",
  sign:"אוֹת נוֹסֶפֶת לִפְנֵי הַשֹּׁרֶשׁ — הֵ\"א בֶּעָבָר, מֵ\"ם בַּהֹוֶה, יוֹ\"ד בֶּעָתִיד — וּבָאוֹת הַנּוֹסֶפֶת תְּנוּעַת אוּ: קֻבּוּץ, שׁוּרוּק, אוֹ קָמַץ קָטָן. הַשֹּׁרֶשׁ עַצְמוֹ לֹא מִשְׁתַּנֶּה: הֻגַּד · מֻגָּד · וַיֻּגַּד.",
  signy:"אַן אות פאַרן שורש — אַ ה\"א אין עבר, אַ מ\"ם אין הוה, אַ יו\"ד אין עתיד — און די צוגעלייגטע אות האָט אַן ״אוּ״: אַ קובוץ, אַ שורוק, אָדער אַ קמץ קטן. דער שורש אַליין בלייבט ווי ער איז: הֻגַּד · מֻגָּד · וַיֻּגַּד.",signe:"A letter added in front of the shoresh — ה in the past, מ in the present, י in the future — and that ADDED letter carries an \"oo\": a kubutz, a shuruk, or a kamatz katan. The shoresh itself is untouched: הֻגַּד · מֻגָּד · וַיֻּגַּד.",
  yi:"פּאַסיוו פון הִפְעִיל.",en:"The passive of הפעיל.",
  ex:["הֻגַּד","וַיֻּגַּד","הוּרַד","מֻשְׁלָךְ"]},
 {id:"התפעל",lab:"צו זיך אַליין",labe:"To himself",formula:"הוּא עוֹשֶׂה לְעַצְמוֹ",fyi:"ער טוט צו זיך אַליין",efyi:"He does it to himself",he:"הִתְפַּעֵל",avar:"הִתְפַּעֵל",hove:"מִתְפַּעֵל",asid:"יִתְפַּעֵל",
  mean:"חוֹזֵר — הוּא עוֹשֶׂה לְעַצְמוֹ.",
  sign:"הִתְ לִפְנֵי הַשֹּׁרֶשׁ בֶּעָבָר, מִתְ בַּהֹוֶה, יִתְ בֶּעָתִיד — וְדָגֵשׁ בְּאוֹת הַשֹּׁרֶשׁ הָאֶמְצָעִית. כְּשֶׁאוֹת הַשֹּׁרֶשׁ הָרִאשׁוֹנָה שׁ שׂ ס אוֹ צ, הַתָּי\"ו מִתְחַלֶּפֶת עִמָּהּ: הִשְׁתַּמֵּר · מִסְתַּתֵּר.",
  signy:"הִתְ פאַרן שורש אין עבר, מִתְ אין הוה, יִתְ אין עתיד — און אַ דגש אין דער מיטלסטער שורש־אות. איז די ערשטע שורש־אות אַ שׁ, שׂ, ס אָדער צ, בייטן זיך די תּי\"ו און די אות אויס די ערטער: הִשְׁתַּמֵּר · מִסְתַּתֵּר. ביי אַ צ ווערט די ת אַפילו אַ ט: הִצְטַיַּדְנוּ.",signe:"הִתְ in front of the shoresh in the past, מִתְ in the present, יִתְ in the future — and a dagesh in the middle ROOT letter. If the first root letter is שׁ, שׂ, ס or צ, the ת swaps places with it: הִשְׁתַּמֵּר · מִסְתַּתֵּר. With a צ the ת even becomes a ט: הִצְטַיַּדְנוּ.",
  yi:"ער טוט עס צו זיך אַליין.",en:"Reflexive — he does it to himself.",
  ex:["הִתְפַּלֵּל","מִתְהַלֵּךְ","וַיִּתְהַלֵּךְ","יִשְׁתַּמֵּר"]}
];
/* Words that stay OUT of every binyan question, though the bank keeps them
   for everything else. Drills' handover, 2026-12-17: where the lexicons
   disagree, or the word cannot show the sign the card prints, it is not a
   fair thing to ask a boy to name.
     יֻקַּח     BDB and Gesenius call it הופעל; some call it a qal passive; no
               one calls it פועל, and its first root letter has vanished.
     לֻקֳחָה    correct פועל, but its middle letter takes no דגש - it cannot
               show the sign on the card.
     אוּכַל נוּכַל יוּכַל   קל of י-כ-ל wearing a הופעל shape; the lexicons
               argue over it, and an "oo" on the front letter is the very
               thing the card teaches as הופעל.
     יְעוֹפֵף   a polel; the grammars do not agree that it is פיעל.
     נִבְנֶה    קל ("we shall build"), but letter for letter it is the נפעל
               נִבְנָה with one vowel changed. */
const BIN_SKIP_T=["הַרְבֵּה","יֻקַּח","לֻקֳחָה","אוּכַל","נוּכַל","יוּכַל","יְעוֹפֵף","נִבְנֶה"];
/* its own key, marks sorted inside each letter, so two spellings of the same
   pointing match - canonHe lives in an inner scope this table cannot see */
function binKey(t){const out=[];let cur=null;
  for(const ch of String(t)){const c=ch.codePointAt(0);
    if(c>=0x0591&&c<=0x05C7){if(cur)cur.m.push(ch);}
    else{cur={b:ch,m:[]};out.push(cur);}}
  return out.map(x=>x.b+x.m.sort().join("")).join("");}
let BIN_SKIP=null;
function binUsable(t){
  if(!BIN_SKIP){BIN_SKIP={};BIN_SKIP_T.forEach(x=>{BIN_SKIP[binKey(x)]=1;});}
  return !!t&&!BIN_SKIP[binKey(t)];}
/* Said on the learn board and in the rules, both languages, word for word. */
const BMEANLINE={
  yi:"די באַדייטונגען זאָגן וואָס אַ בנין טוט געווענליך. נישט דערפון דערקענסטו דעם בנין! דעם בנין דערקענסטו פון זיין פאָרעם — די אותיות און די נקודות.",
  en:"THESE MEANINGS ARE WHAT EACH BINYAN USUALLY DOES. THEY ARE NOT HOW YOU IDENTIFY IT. You identify a binyan by its shape — its letters and its vowels."};
/* one shoresh, several binyanim — the nekudos are the only thing that changes the meaning */
const BMEAN=[
 {sh:"ל-מ-ד",rows:[
  {t:"לָמַד",b:"קל",yi:"ער האָט געלערנט",en:"he learned"},
  {t:"לִמֵּד",b:"פיעל",yi:"ער האָט געלערנט אַן אַנדערן",en:"he taught someone"},
  {t:"לֻמַּד",b:"פועל",yi:"מען האָט אים געלערנט",en:"he was taught"}]},
 {sh:"כ-ת-ב",rows:[
  {t:"כָּתַב",b:"קל",yi:"ער האָט געשריבן",en:"he wrote"},
  {t:"נִכְתַּב",b:"נפעל",yi:"עס איז געשריבן געוואָרן",en:"it was written"},
  {t:"הִכְתִּיב",b:"הפעיל",yi:"ער האָט געהייסן שרייבן",en:"he dictated"}]},
 {sh:"ל-ב-שׁ",rows:[
  {t:"לָבַשׁ",b:"קל",yi:"ער האָט אָנגעטאָן",en:"he wore"},
  {t:"הִלְבִּישׁ",b:"הפעיל",yi:"ער האָט אָנגעטאָן אַן אַנדערן",en:"he dressed someone"},
  {t:"הֻלְבַּשׁ",b:"הופעל",yi:"מען האָט אים אָנגעטאָן",en:"he was dressed"},
  {t:"הִתְלַבֵּשׁ",b:"התפעל",yi:"ער האָט זיך אָנגעטאָן",en:"he dressed himself"}]},
 {sh:"ר-א-ה",rows:[
  {t:"רָאָה",b:"קל",yi:"ער האָט געזען",en:"he saw"},
  {t:"נִרְאָה",b:"נפעל",yi:"עס האָט זיך געוויזן",en:"it appeared"},
  {t:"הֶרְאָה",b:"הפעיל",yi:"ער האָט געוויזן",en:"he showed"}]},
 {sh:"א-כ-ל",rows:[
  {t:"אָכַל",b:"קל",yi:"ער האָט געגעסן",en:"he ate"},
  {t:"נֶאֱכַל",b:"נפעל",yi:"עס איז געגעסן געוואָרן",en:"it was eaten"},
  {t:"הֶאֱכִיל",b:"הפעיל",yi:"ער האָט געשפּייזט",en:"he fed someone"}]},
 {sh:"ב-ד-ל",rows:[
  {t:"נִבְדַּל",b:"נפעל",yi:"ער איז אָפּגעטיילט געוואָרן",en:"he was separated"},
  {t:"הִבְדִּיל",b:"הפעיל",yi:"ער האָט אָפּגעטיילט",en:"he separated"}]}
];
const BPOOL=[
 {t:"בָּרָא",b:"קל",sh:"ב-ר-א",yi:"ער האָט באַשאַפן",en:"he created"},{t:"אָמַר",b:"קל",sh:"א-מ-ר",yi:"ער האָט געזאָגט",en:"he said"},{t:"שָׁמַר",b:"קל",sh:"שׁ-מ-ר",yi:"ער האָט געהיט",en:"he watched"},
 {t:"וַיֹּאמֶר",b:"קל",sh:"א-מ-ר",yi:"און ער האָט געזאָגט",en:"and he said"},{t:"וַיַּעַשׂ",b:"קל",sh:"ע-שׂ-ה",yi:"און ער האָט געמאַכט",en:"and he made"},{t:"הָיָה",b:"קל",sh:"ה-י-ה",yi:"ער איז געווען",en:"he was"},
 {t:"וַיִּקְרָא",b:"קל",sh:"ק-ר-א",yi:"און ער האָט גערופן",en:"and he called"},{t:"שׁוֹמֵר",b:"קל",sh:"שׁ-מ-ר",yi:"ער היט",en:"he watches"},
 {t:"יִקָּווּ",b:"נפעל",sh:"ק-ו-ה",yi:"מען זאָל זיי צוזאַמענזאַמלען",en:"they are to be gathered"},{t:"וְתֵרָאֶה",b:"נפעל",sh:"ר-א-ה",yi:"און עס זאָל געזען ווערן",en:"and let it be seen"},{t:"נִשְׁמַר",b:"נפעל",sh:"שׁ-מ-ר",yi:"מען האָט אים געהיט",en:"he was watched"},
 {t:"יִשָּׁמֵר",b:"נפעל",sh:"שׁ-מ-ר",yi:"מען וועט אים היטן",en:"he will be watched"},
 {t:"דִּבֵּר",b:"פיעל",sh:"ד-ב-ר",yi:"ער האָט גערעדט",en:"he spoke"},{t:"צִוָּה",b:"פיעל",sh:"צ-ו-ה",yi:"ער האָט באַפוילן",en:"he commanded"},{t:"מְרַחֶפֶת",b:"פיעל",sh:"ר-ח-ף",yi:"זי שוועבט",en:"she hovers"},
 {t:"וַיְבָרֶךְ",b:"פיעל",sh:"ב-ר-ך",yi:"און ער האָט געבענטשט",en:"and he blessed"},{t:"יְדַבֵּר",b:"פיעל",sh:"ד-ב-ר",yi:"ער וועט רעדן",en:"he will speak"},
 {t:"וַיְכֻלּוּ",b:"פועל",sh:"כ-ל-ה",yi:"און זיי זיינען פאַרטיק געוואָרן",en:"and they were finished"},{t:"לֻמַּד",b:"פועל",sh:"ל-מ-ד",yi:"מען האָט אים געלערנט",en:"he was taught"},
 {t:"צֻוֵּיתִי",b:"פועל",sh:"צ-ו-ה",yi:"מען האָט מיר באַפוילן",en:"I was commanded"},{t:"קֻבַּר",b:"פועל",sh:"ק-ב-ר",yi:"מען האָט אים באַגראָבן",en:"he was buried"},{t:"יֻלַּד",b:"פועל",sh:"י-ל-ד",yi:"עס איז געבוירן געוואָרן",en:"was born"},
 {t:"הִבְדִּיל",b:"הפעיל",sh:"ב-ד-ל",yi:"ער האָט געמאַכט אַז אַן אַנדערער זאָל אָפּטיילן",en:"he made someone else separate"},{t:"וַיַּבְדֵּל",b:"הפעיל",sh:"ב-ד-ל",yi:"און ער האָט געמאַכט אַן אָפּטיילונג",en:"and he made a separation"},{t:"מַבְדִּיל",b:"הפעיל",sh:"ב-ד-ל",yi:"ער מאַכט אַן אָפּטיילונג",en:"he makes a separation"},
 {t:"הִגִּיד",b:"הפעיל",sh:"נ-ג-ד",yi:"ער האָט דערציילט",en:"he told"},{t:"מַגִּיד",b:"הפעיל",sh:"נ-ג-ד",yi:"ער דערציילט",en:"he tells"},

 {t:"וַיֻּגַּד",b:"הופעל",sh:"נ-ג-ד",yi:"און מען האָט אים דערציילט",en:"and he was told"},{t:"הֻגַּד",b:"הופעל",sh:"נ-ג-ד",yi:"מען האָט אים דערציילט",en:"he was told"},
 {t:"הֻלְבַּשׁ",b:"הופעל",sh:"ל-ב-שׁ",yi:"מען האָט אים אָנגעטאָן",en:"he was dressed"},{t:"הוּרַד",b:"הופעל",sh:"י-ר-ד",yi:"מען האָט אים אַראָפגעברענגט",en:"he was brought down"},
 {t:"מֻשְׁלָךְ",b:"הופעל",sh:"שׁ-ל-ך",yi:"אַוועקגעוואָרפן",en:"thrown down"},{t:"וְהוּבָא",b:"הופעל",sh:"ב-ו-א",yi:"און מען וועט אים ברענגען",en:"and he shall be brought"},
 {t:"וַיִּתְהַלֵּךְ",b:"התפעל",sh:"ה-ל-ך",yi:"און ער איז זיך געגאַנגען",en:"and he walked about"},{t:"מִתְהַלֵּךְ",b:"התפעל",sh:"ה-ל-ך",yi:"ער גייט זיך",en:"he walks about"},{t:"הִתְפַּלֵּל",b:"התפעל",sh:"פ-ל-ל",yi:"ער האָט זיך געדאַוונט",en:"he prayed"},
 {t:"יִשְׁתַּמֵּר",b:"התפעל",sh:"שׁ-מ-ר",yi:"ער וועט זיך היטן",en:"he will keep himself"},{t:"מִסְתַּתֵּר",b:"התפעל",sh:"ס-ת-ר",yi:"ער באַהאַלט זיך",en:"he hides himself"},
 {t:"וַיִּתְחַבֵּא",b:"התפעל",sh:"ח-ב-א",yi:"און ער האָט זיך באַהאַלטן",en:"and he hid himself"}
];
/* His board, 2026-12-21: "a much bigger word bank - the same questions keep
   repeating". Every word below is from the site's own pesukim, and its binyan
   is the Leningrad Codex morphology (Open Scriptures Hebrew Bible), not a guess;
   the shoresh is the Strong's lemma of that verb. Only words that SHOW the sign
   the binyan card teaches were kept - a dagesh in the middle root letter for
   פיעל / פועל / התפעל, a נ in front or a dagesh for נפעל, the added letter for
   הפעיל - and no root with a letter that falls away (י נ in front, ו י in the
   middle, ה at the end). Built by tools/binbank.py and tools/binbank_pick.py; [word, binyan, shoresh, ref]. */
const BPOOL_X=[
["תַעֲבֹר", "קל", "ע-ב-ר", "Gen.18.3"],
["וּלְדָבְקָה", "קל", "ד-ב-ק", "Deut.11.22"],
["וַאֲמַרְתֶּם", "קל", "א-מ-ר", "Gen.32.21"],
["יֹאכֲלֶנָּה", "קל", "א-כ-ל", "Lev.6.11"],
["אֹבֵד", "קל", "א-ב-ד", "Deut.26.5"],
["וְשָׁכַנְתִּי", "קל", "שׁ-כ-ן", "Exod.25.8"],
["סָפוּן", "קל", "ס-פ-ן", "Deut.33.21"],
["וְגָעֲלָה", "קל", "ג-ע-ל", "Lev.26.30"],
["וְשָׁכַב", "קל", "שׁ-כ-ב", "Num.5.13"],
["וַיַּחֲלֹם", "קל", "ח-ל-ם", "Gen.28.12"],
["וּזְרָקוֹ", "קל", "ז-ר-ק", "Exod.9.8"],
["וּזְבַחְתֶּם", "קל", "ז-ב-ח", "Exod.8.24"],
["כְּלָאֵם", "קל", "כ-ל-א", "Num.11.28"],
["יִמְשֹׁל", "קל", "מ-שׁ-ל", "Exod.21.8"],
["תָּמְכוּ", "קל", "ת-מ-ך", "Exod.17.12"],
["וְזָרְקוּ", "קל", "ז-ר-ק", "Lev.1.5"],
["וְעָבַרְתִּי", "קל", "ע-ב-ר", "Exod.12.12"],
["לִקְטוּ", "קל", "ל-ק-ט", "Gen.31.46"],
["תֹאמְרוּ", "קל", "א-מ-ר", "Lev.25.20"],
["וְאֶשְׁמְעָה", "קל", "שׁ-מ-ע", "Num.9.8"],
["לְרִבְעָהּ", "קל", "ר-ב-ע", "Lev.18.23"],
["תִמְצֶאןָ", "קל", "מ-צ-א", "Deut.31.21"],
["וּזְרַעְתֶּם", "קל", "ז-ר-ע", "Gen.47.23"],
["יַעַרְכֶנּוּ", "קל", "ע-ר-ך", "Lev.24.8"],
["אָסַף", "קל", "א-ס-ף", "Gen.30.23"],
["שָׂרוּעַ", "קל", "שׂ-ר-ע", "Lev.21.18"],
["תִּשְׁמָעוּן", "קל", "שׁ-מ-ע", "Deut.1.17"],
["וְאֹרֵג", "קל", "א-ר-ג", "Exod.35.35"],
["רָכַבְתָּ", "קל", "ר-כ-ב", "Num.22.30"],
["תִּשְׁמְרוּן", "קל", "שׁ-מ-ר", "Deut.11.22"],
["וּמָלְאוּ", "קל", "מ-ל-א", "Exod.8.17"],
["גָּנוּב", "קל", "ג-נ-ב", "Gen.30.33"],
["וְקָלוּט", "קל", "ק-ל-ט", "Lev.22.23"],
["וַיַּעֲבֹד", "קל", "ע-ב-ד", "Gen.29.20"],
["אֶפְרֹשׂ", "קל", "פ-ר-שׂ", "Exod.9.29"],
["בְּקֻצְרֶךָ", "קל", "ק-צ-ר", "Lev.23.22"],
["הַמַּקְרִיב", "הפעיל", "ק-ר-ב", "Num.7.12"],
["תַּקְרִיב", "הפעיל", "ק-ר-ב", "Lev.6.14"],
["תַּשְׁלִיכֻהוּ", "הפעיל", "שׁ-ל-ך", "Exod.1.22"],
["וְהִשְׁלִיכוּ", "הפעיל", "שׁ-ל-ך", "Lev.14.40"],
["וְהַמַּמְעִיט", "הפעיל", "מ-ע-ט", "Exod.16.17"],
["הַהַסְכֵּן", "הפעיל", "ס-כ-ן", "Num.22.30"],
["יַקְדִּישׁוּ", "הפעיל", "ק-ד-שׁ", "Lev.22.3"],
["מַשְׁחִיתָם", "הפעיל", "שׁ-ח-ת", "Gen.6.13"],
["הִשְׁמִיד", "הפעיל", "שׁ-מ-ד", "Deut.31.4"],
["תַזְרִיעַ", "הפעיל", "ז-ר-ע", "Lev.12.2"],
["הֲתַשְׁחִית", "הפעיל", "שׁ-ח-ת", "Gen.18.28"],
["וַיַּשְׁכִּמוּ", "הפעיל", "שׁ-כ-ם", "Num.14.40"],
["אַשְׁבִּיתָה", "הפעיל", "שׁ-ב-ת", "Deut.32.26"],
["יַמְעִיט", "הפעיל", "מ-ע-ט", "Exod.30.15"],
["יַקְדִּשׁ", "הפעיל", "ק-ד-שׁ", "Lev.27.14"],
["וַיַּכְבֵּד", "הפעיל", "כ-ב-ד", "Exod.8.28"],
["יַשְׁמִיד", "הפעיל", "שׁ-מ-ד", "Deut.31.3"],
["הַסְתֵּר", "הפעיל", "ס-ת-ר", "Deut.31.18"],
["מַשְׁלִיחַ", "הפעיל", "שׁ-ל-ח", "Exod.8.17"],
["וּבְהַקְהִיל", "הפעיל", "ק-ה-ל", "Num.10.7"],
["וְהִשְׁבִּיעַ", "הפעיל", "שׁ-ב-ע", "Num.5.19"],
["בְּהַפְרִידוֹ", "הפעיל", "פ-ר-ד", "Deut.32.8"],
["וְהִסְגִּיר", "הפעיל", "ס-ג-ר", "Lev.14.38"],
["אַשְׁכִּיר", "הפעיל", "שׁ-כ-ר", "Deut.32.42"],
["וְהַכְבֵּד", "הפעיל", "כ-ב-ד", "Exod.8.11"],
["תַּשְׁבִּיתוּ", "הפעיל", "שׁ-ב-ת", "Exod.12.15"],
["וַיַּמְצִאוּ", "הפעיל", "מ-צ-א", "Lev.9.12"],
["הַשְׁבֵּעַ", "הפעיל", "שׁ-ב-ע", "Exod.13.19"],
["תַצְמִחַ", "הפעיל", "צ-מ-ח", "Deut.29.22"],
["הִסְגִּירָם", "הפעיל", "ס-ג-ר", "Deut.32.30"],
["יַפְלִא", "הפעיל", "פ-ל-א", "Lev.27.2"],
["וַיַּדְבֵּק", "הפעיל", "ד-ב-ק", "Gen.31.23"],
["וַיַּפְשִׁיטוּ", "הפעיל", "פ-שׁ-ט", "Gen.37.23"],
["וַיַּשְׁכֵּם", "הפעיל", "שׁ-כ-ם", "Gen.28.18"],
["יַקְנִאֻהוּ", "הפעיל", "ק-נ-א", "Deut.32.16"],
["מַזְכֶּרֶת", "הפעיל", "ז-כ-ר", "Num.5.15"],
["אַכְעִיסֵם", "הפעיל", "כ-ע-ס", "Deut.32.21"],
["וָאֶתְחַנַּן", "התפעל", "ח-נ-ן", "Deut.3.23"],
["וַיִּתְעַבֵּר", "התפעל", "ע-ב-ר", "Deut.3.26"],
["הִתְאַנַּף", "התפעל", "א-נ-ף", "Deut.1.37"],
["וַיִּתְעַצֵּב", "התפעל", "ע-צ-ב", "Gen.6.6"],
["נִּצְטַדָּק", "התפעל", "צ-ד-ק", "Gen.44.16"],
["וַיִּתְאַבְּלוּ", "התפעל", "א-ב-ל", "Num.14.39"],
["וְהִתְחַזַּקְתֶּם", "התפעל", "ח-ז-ק", "Num.13.20"],
["נִתְחַכְּמָה", "התפעל", "ח-כ-ם", "Exod.1.10"],
["הִתְגַּלְּחוֹ", "התפעל", "ג-ל-ח", "Num.6.19"],
["בְּהִתְאַסֵּף", "התפעל", "א-ס-ף", "Deut.33.5"],
["הִתְקַדְּשׁוּ", "התפעל", "ק-ד-שׁ", "Num.11.18"],
["יִתְקַדָּשׁוּ", "התפעל", "ק-ד-שׁ", "Exod.19.22"],
["יִתְחַטָּא", "התפעל", "ח-ט-א", "Num.19.12"],
["וַיִּתְאַפַּק", "התפעל", "א-פ-ק", "Gen.43.31"],
["וַיִּתְאַבֵּל", "התפעל", "א-ב-ל", "Gen.37.34"],
["תִתְחַתֵּן", "התפעל", "ח-ת-ן", "Deut.7.3"],
["וַיִּתְחַטְּאוּ", "התפעל", "ח-ט-א", "Num.8.21"],
["תִתְעַמֵּר", "התפעל", "ע-מ-ר", "Deut.21.14"],
["מִתְלַקַּחַת", "התפעל", "ל-ק-ח", "Exod.9.24"],
["נִטְמְאָה", "נפעל", "ט-מ-א", "Num.5.27"],
["וְהִשָּׁעֲנוּ", "נפעל", "שׁ-ע-ן", "Gen.18.4"],
["וַתִּבָּקַע", "נפעל", "ב-ק-ע", "Num.16.31"],
["נִטְמְאוּ", "נפעל", "ט-מ-א", "Lev.18.24"],
["וַתִּפָּעֶם", "נפעל", "פ-ע-ם", "Gen.41.8"],
["יִמָּצְאוּן", "נפעל", "מ-צ-א", "Gen.18.29"],
["בְּהִכָּבְדִי", "נפעל", "כ-ב-ד", "Exod.14.18"],
["תִכָּלֵם", "נפעל", "כ-ל-ם", "Num.12.14"],
["הַנִּלְחָם", "נפעל", "ל-ח-ם", "Deut.3.22"],
["הִלָּחֵם", "נפעל", "ל-ח-ם", "Exod.17.9"],
["וְנִזְרְעָה", "נפעל", "ז-ר-ע", "Num.5.28"],
["וְנִסְלַח", "נפעל", "ס-ל-ח", "Lev.19.22"],
["וַיִּשָּׁבַע", "נפעל", "שׁ-ב-ע", "Gen.25.33"],
["נִשְׁבַּעְתָּ", "נפעל", "שׁ-ב-ע", "Num.11.12"],
["נִשְׁחָתָה", "נפעל", "שׁ-ח-ת", "Gen.6.12"],
["תִכָּרֵת", "נפעל", "כ-ר-ת", "Gen.41.36"],
["וַתִּלָּחֵץ", "נפעל", "ל-ח-ץ", "Num.22.25"],
["תִּבָּחֵנוּ", "נפעל", "ב-ח-ן", "Gen.42.15"],
["יִפָּרֵדוּ", "נפעל", "פ-ר-ד", "Gen.25.23"],
["הֲיִפָּלֵא", "נפעל", "פ-ל-א", "Gen.18.14"],
["הַנִּמְצָא", "נפעל", "מ-צ-א", "Gen.47.14"],
["יִמָּכֵר", "נפעל", "מ-כ-ר", "Lev.25.34"],
["נִכְסֹף", "נפעל", "כ-ס-ף", "Gen.31.30"],
["תִשָּׁאֵר", "נפעל", "שׁ-א-ר", "Exod.10.26"],
["וְיִכָּחֲשׁוּ", "נפעל", "כ-ח-שׁ", "Deut.33.29"],
["וַיִּצָּמֶד", "נפעל", "צ-מ-ד", "Num.25.3"],
["נִמְכַּר", "נפעל", "מ-כ-ר", "Lev.25.48"],
["וְנִגְרַע", "נפעל", "ג-ר-ע", "Lev.27.18"],
["וְנִבְרְכוּ", "נפעל", "ב-ר-ך", "Gen.12.3"],
["נִתְפָּשָׂה", "נפעל", "ת-פ-שׂ", "Num.5.13"],
["הִבָּדְלוּ", "נפעל", "ב-ד-ל", "Num.16.21"],
["וְנִסְתְּרָה", "נפעל", "ס-ת-ר", "Num.5.13"],
["יִסָּקֵל", "נפעל", "ס-ק-ל", "Exod.19.13"],
["הִשָּׁמְרוּ", "נפעל", "שׁ-מ-ר", "Exod.19.12"],
["וַיִּבָּקְעוּ", "נפעל", "ב-ק-ע", "Exod.14.21"],
["תִזָּרַע", "נפעל", "ז-ר-ע", "Deut.29.22"],
["הַנִּצְמָדִים", "נפעל", "צ-מ-ד", "Num.25.5"],
["וְנִשְׁכַּח", "נפעל", "שׁ-כ-ח", "Gen.41.30"],
["וַתִּשָּׁחֵת", "נפעל", "שׁ-ח-ת", "Gen.6.11"],
["נִגָּרַע", "נפעל", "ג-ר-ע", "Num.9.7"],
["וַיְאַבְּדֵם", "פיעל", "א-ב-ד", "Deut.11.4"],
["וְכִבְּסוּ", "פיעל", "כ-ב-ס", "Exod.19.10"],
["מְאַלְּמִים", "פיעל", "א-ל-ם", "Gen.37.7"],
["וְלַמְכַשְּׁפִים", "פיעל", "כ-שׁ-ף", "Exod.7.11"],
["לְשַׁלַּח", "פיעל", "שׁ-ל-ח", "Exod.7.14"],
["וְקִדְּשׁוֹ", "פיעל", "ק-ד-שׁ", "Lev.16.19"],
["כִּמְרַגְּלִים", "פיעל", "ר-ג-ל", "Gen.42.30"],
["לְפַלֵּא", "פיעל", "פ-ל-א", "Lev.22.21"],
["קַדֶּשׁ", "פיעל", "ק-ד-שׁ", "Exod.13.2"],
["וּמִלֵּא", "פיעל", "מ-ל-א", "Lev.21.10"],
["תְּשַׁקְּצֶנּוּ", "פיעל", "שׁ-ק-ץ", "Deut.7.26"],
["וּבִשְּׁלוּ", "פיעל", "ב-שׁ-ל", "Num.11.8"],
["יְזַנֵּק", "פיעל", "ז-נ-ק", "Deut.33.22"],
["וַתְּדַבֵּר", "פיעל", "ד-ב-ר", "Num.12.1"],
["וְחִלְּצוּ", "פיעל", "ח-ל-ץ", "Lev.14.40"],
["בְּשַׁלַּח", "פיעל", "שׁ-ל-ח", "Exod.13.17"],
["וַיְבַקֵּשׁ", "פיעל", "ב-ק-שׁ", "Gen.43.30"],
["וַאֲגַדְּלָה", "פיעל", "ג-ד-ל", "Gen.12.2"],
["אֲעַשְּׂרֶנּוּ", "פיעל", "ע-שׂ-ר", "Gen.28.22"],
["מְרַגְּלִים", "פיעל", "ר-ג-ל", "Gen.42.9"],
["וְשִׁסַּע", "פיעל", "שׁ-ס-ע", "Lev.1.17"],
["מִכַּפֵּר", "פיעל", "כ-פ-ר", "Lev.16.20"],
["וְאִבַּדְתֶּם", "פיעל", "א-ב-ד", "Num.33.52"],
["תְּשַׁבֵּרוּ", "פיעל", "שׁ-ב-ר", "Deut.7.5"],
["וַיְמַלֵּא", "פיעל", "מ-ל-א", "Gen.29.28"],
["יְגַלֵּחוּ", "פיעל", "ג-ל-ח", "Lev.21.5"],
["וְשִׁכְּלָה", "פיעל", "שׁ-כ-ל", "Lev.26.22"],
["וַיְפַצֵּל", "פיעל", "פ-צ-ל", "Gen.30.37"],
["הַמְקַנֵּא", "פיעל", "ק-נ-א", "Num.11.29"],
["אֲחַלֵּק", "פיעל", "ח-ל-ק", "Exod.15.9"],
["תְשַׁקְּצוּ", "פיעל", "שׁ-ק-ץ", "Lev.20.25"],
["וְחִטֵּא", "פיעל", "ח-ט-א", "Lev.14.52"],
["יְגַלַּח", "פיעל", "ג-ל-ח", "Lev.14.9"],
["בְּטַמַּאֲכֶם", "פיעל", "ט-מ-א", "Lev.18.28"],
["יְכַפֶּר", "פיעל", "כ-פ-ר", "Num.5.8"],
["מְבַקֵּשׁ", "פיעל", "ב-ק-שׁ", "Gen.37.16"],
["וַיְחַלֵּף", "פיעל", "ח-ל-ף", "Gen.41.14"],
["הַמְקֻשָּׁרוֹת", "פועל", "ק-שׁ-ר", "Gen.30.41"],
["וְשֻׁטַּף", "פועל", "שׁ-ט-ף", "Lev.6.21"],
["מְשֻׁקָּדִים", "פועל", "שׁ-ק-ד", "Exod.25.33"],
["בֻּשָּׁלָה", "פועל", "ב-שׁ-ל", "Lev.6.21"],
["מְבֻשָּׁל", "פועל", "ב-שׁ-ל", "Exod.12.9"],
["יְבֻכַּר", "פועל", "ב-כ-ר", "Lev.27.26"],
["טֻבְּעוּ", "פועל", "ט-ב-ע", "Exod.15.4"],
["שֻׁלְּחוּ", "פועל", "שׁ-ל-ח", "Gen.44.3"],
["מְחֻשָּׁקִים", "פועל", "ח-שׁ-ק", "Exod.27.17"],
["חֻפָּשָׁה", "פועל", "ח-פ-שׁ", "Lev.19.20"],
["עֻבַּד", "פועל", "ע-ב-ד", "Deut.21.3"],
["מָשְׁזָר", "הופעל", "שׁ-ז-ר", "Exod.27.9"]];
BPOOL_X.forEach(x=>BPOOL.push({t:x[0],b:x[1],sh:x[2],ref:x[3]}));

/* ---------------- תחיליות וסופיות (from the cheder chart) ---------------- */
const AFFIX=[
 {g:"pre",k:"pre_mem",c:"s",t:"מ",yi:"פון",en:"from",ex:["מִתַּחַת","מֵאֵת"]},
 {g:"pre",k:"pre_shin",c:"s",t:"שֶׁ",yi:"אַז",en:"that",rare:1,
  ex:["שֶׁאָהֲבָה","שֶׁלֹּא","שֶׁחֻבְּרָה","בְּשַׁגַּם","שַׁקַּמְתִּי"]},
 {g:"pre",k:"pre_hey",c:"s",t:"ה",yi:"די / דער / דעם",en:"the",ex:["הָאָרֶץ","הַיּוֹם"]},
 {g:"pre",k:"pre_vav",c:"s",t:"ו",yi:"און",en:"and",ex:["וְאֵת","וְהָאָרֶץ"]},
 {g:"pre",k:"pre_kaf",c:"s",t:"כ",yi:"אַזוי ווי",en:"like",ex:["כָּמֹהוּ","כַּאֲשֶׁר","כִּדְבַר","כַּדָּבָר","כַּמִּשְׁפָּט","כִּימֵי","כְּבוֹא"]},
 {g:"pre",k:"pre_lamed",c:"s",t:"ל",yi:"צו / פאַר",en:"to / for",ex:["לָאוֹר","לֵאמֹר"]},
 /* same fault as sy_hu, found by looking rather than by being told: the gloss
   says אין / מיט and both examples were אין. בַּמַּטֶּה is the clear מיט - מַכֶּה
   בַּמַּטֶּה, striking WITH the staff (וארא 6:17, and again at 6:20). */
 {g:"pre",k:"pre_bet",c:"s",t:"ב",yi:"אין / מיט",en:"in / with",ex:["בְּרֵאשִׁית","בְּתוֹךְ","בַּמַּטֶּה"]},
/* The four אית"ן letters were four rows, each claiming one גוף: ת "she / you",
   י "he", נ "we", א "I". Two of those were wrong - י is also "they", and ת is
   the whole of גוף שני AND גוף שלישי נקבה, six of the ten forms. The one place
   that teaches this correctly is גוף און זמן, whose cards already carry every
   future form for five פעלים, both תִּכְתֹּבְנָה twins included. His call,
   2026-12-11: split them by job. What this chart owes a boy is not WHO - it is
   what the piece IS, and that it comes off when he hunts the שורש. One row,
   four letters, one thing that is true of all four.
   t is what he sees; forms is what matches. A straight cut of these rows was
   measured first: it would have cost בוי דעם וואָרט 8 of its 54 words for ever
   and dropped the affix ladder to three rungs, because the 8 words carrying a
   י prefix would then map to no affix at all. This keeps 33/41/50/54. */
 {g:"pre",k:"e_asid",c:"a",t:'א י ת נ',forms:["א","י","ת","נ"],
  yi:"אַ פּועל אין עתיד",en:"a verb in the future",
  ex:["אֶזְכֹּר","יִהְיֶה","יְהִי","תִּזְכֹּר","נַעֲשֶׂה"]},
 {g:"sy",k:"sy_yud",c:"x",t:"י",yi:"מיר / מיין",en:"me / my",ex:["מִמֶּנִּי","אֵלַי","לַאדֹנִי","לְפָנַי","בְּרִיתִי","שְׁמָעֵנִי"]},
 {g:"sy",k:"sy_kaf",c:"x",t:"ךָ",yi:"דיר / דיין",en:"you / your (singular)",ex:["עִמְּךָ","אֵלֶיךָ","עַבְדְּךָ","לְפָנֶיךָ","אָבִיךָ","אֱלֹקֶיךָ"]},
 {g:"sy",k:"sy_vav",c:"x",t:"וֹ",yi:"זיין / אים",en:"his / him",ex:["בּוֹ","לְבַדּוֹ","אִשְׁתּוֹ","בְּיָדוֹ","בְּשָׂרוֹ","קֹמָתוֹ","רַגְלוֹ","שָׁמְעוֹ"]},
 {g:"sy",k:"sy_hey",c:"x",t:"הּ",yi:"איר",en:"her",ex:["בָּהּ","עִמָּהּ","נַפְשָׁהּ","לְרִשְׁתָּהּ","אִישָׁהּ","מִדָּמָהּ","רָחְבָּהּ","בְּקִרְבָּהּ"]},
 /* His call, 2026-12-14, on לְמִינֵהוּ: הוּ on a VERB is the object - 
    וַיִּזְרְקֵהוּ, he threw HIM - but on a noun it is possessive, and
    לְמִינֵהוּ is 'to ITS kind'. The row said אים only, so a boy tapping
    the הו of a noun was being shown half of what it means. Taken off וֹ,
    its exact counterpart, which has read זיין / אים all along - grepped,
    not invented, so the two cannot drift apart. That closes the set: every
    object/possessive ending now says both sides, י מיר/מיין, ךָ דיר/דיין,
    וֹ and הוּ זיין/אים, נוּ מיר/אונז/אונזער, ם and הֶם/הֶן זיי/זייער,
    כֶם/כֶן אייך/אייער. הּ stays איר, which already carries both. */
 /* His find, 2026-12-15: every example here meant "him" and none meant "his",
   under a gloss that promises both. הוּ really is both - רֵעֵהוּ is his fellow,
   שָׂדֵהוּ his field, מַטֵּהוּ his staff - so the gloss was right and the examples
   were telling him otherwise. Four possessive ones first, then the object
   ones. The duplicate he spotted went with them - the two כָּמֹהוּ differed only
   in the ORDER of their marks, so they were two strings and one word. */
 {g:"sy",k:"sy_hu",c:"x",t:"הוּ",yi:"זיין / אים",en:"his / him",
  ex:["רֵעֵהוּ","שָׂדֵהוּ","מַטֵּהוּ","מִקְנֵהוּ","כָּמֹהוּ","וְהִכָּהוּ","וַיִּזְרְקֵהוּ","אֲכָלָתְהוּ"]},
 {g:"sy",k:"sy_tav",c:"x",t:"תָּ / תְּ",forms:["תָּ","תְּ"],yi:"דו",en:"you",ex:["צָחָקְתְּ","הִתְעַלַּלְתְּ","כָּתַבְתָּ","וְאָמַרְתָּ","וְנָתַתָּ","וְלָקַחְתָּ","יָדַעְתָּ","דִּבַּרְתָּ","וְאָסַפְתָּ"]},
 /* His call, 2026-12-14: on a noun ־ָם is THEIR - לְצִבְאֹתָם, their hosts;
    חַטֹּאתָם, their sin; סוּסָם, their horse. On a verb or a preposition it is
    THEM, as in שְׁמָרָם and אֹתָם. The row said זיי only, so half of what it
    means was missing. It now reads exactly like הֶם / הֶן, which says both - his
    words, 'the same as הֶם / הֶן'. Taken off that row rather than written
    fresh, so the two cannot drift apart. The feminine ־ָן works the same way.
    He also gave the pair that shows why the nekudos matter: חַטֹּאתָם is
    'their sin', חֲטָאתֶם is 'you sinned' - same letters, two words. */
 /* His call, 2026-12-14. A vov with the dot INSIDE at the end of a word is the
   plural ending, and its twin with the dot ON TOP is sy_vav, "his" - same
   letter, two dots, two meanings. It is not always זיי: with a ת in front it
   is איר (תַּעֲשׂוּ, 35 times in the chumash) and so is a command (לְכוּ, קְחוּ).
   What decides is the letter at the FRONT, which is the אית"ן teaching, so
   the row names both and the cards do the rest. */
 {g:"sr",k:"sr_vav",c:"x",t:"וּ",yi:"זיי / איר",en:"they / you (plural)",
  /* Hand-checked, and every one is a verb whose final vov IS the plural
     ending. Words ending נוּ or הוּ are deliberately left out, even the ones
     that are right - וַיַּחֲנוּ and וְלִינוּ carry a root נ - because the drill
     must not have to tell those apart from לָנוּ by the letters, which is the
     very thing that cannot be done. */
  ex:["וַיֹּאמְרוּ","וַיַּעֲשׂוּ","הָיוּ","בָּאוּ","שָׁמְעוּ","תַּעֲשׂוּ","לְכוּ",
      "וְיָלְדוּ","וַיָּבֹאוּ","וַיֵּלְכוּ","וּסְעוּ","נִקְּבוּ","צָבְאוּ","וַיָּשֻׁבוּ",
      "תִּשְׁלְחוּ","שִׁמְעוּ","תִּשְׁמֹרוּ","וַיִּשְׁמְעוּ","וַיְדַבֵּרוּ","וַיִּמְצְאוּ",
      "וַיִּרְבּוּ","וַיִּפְרוּ","וַיַּעֲלוּ","וַיִּקְרְבוּ","וַיִּשְׁאֲלוּ","וַיֵּצְאוּ",
      "תַּעֲבֹרוּ","יִרְאוּ","מָכְרוּ","יָכְלוּ","יִקָּווּ","וְהָיוּ","יִשְׁרְצוּ",
      "שָׁרְצוּ","פְּרוּ","וּרְבוּ","וּמִלְאוּ","וְיִרְדּוּ","וּרְדוּ","וַיְכֻלּוּ",
      "וַיִּסְעוּ","וַיִּבְכּוּ"]},
 {g:"sr",k:"sr_mem",c:"x",t:"ם",yi:"זיי / זייער",en:"them / their",ex:["אֹתָם","וּנְתָנָם","בְּתוֹכָם","מִיָּדָם","אַדְמָתָם"]},
 {g:"sr",k:"sr_nun",c:"x",t:"נוּ",yi:"מיר / אונז / אונזער",en:"us / our",ex:["אָבִינוּ","אָחִינוּ","כַּסְפֵּנוּ","רָאִינוּ","בָּאנוּ","מָצָאנוּ","עִמָּנוּ","כֻּלָּנוּ","עָלֵינוּ","אִתָּנוּ","אֵלֵינוּ"]},
 {g:"sr",k:"sr_kaf",c:"x",t:"כֶם / כֶן",forms:["כֶם","כֶן"],yi:"אייך / אייער",en:"you / your (plural)",ex:["עִמָּכֶם","אֲלֵיכֶם","לִפְנֵיכֶם","לַאֲבֹתֵיכֶם","לְדֹרֹתֵיכֶם","אֱלֹקֵיכֶם"]},
 {g:"sr",k:"sr_hey",c:"x",t:"הֶם / הֶן",forms:["הֶם","הֶן"],yi:"זיי / זייער",en:"them / their",ex:["שְׁנֵיהֶם","וְאַדְנֵיהֶם","עֲלֵיהֶם","וַחֲשֻׁקֵיהֶם","עַמֻּדֵיהֶם"]},
 /* the plural of the tav ending: one boy did it, or they all did. It is the
    only ending in the plural group that names who DID something rather than
    whose a thing is - exactly as its singular sits last in the singular group,
    so this one sits last here.
    Yiddish has one word for both jobs: the teitch here also means "her", which
    the hey ending already carries. The drill drops any option whose teitch is
    the same string, so the two can never turn up in one question. English has
    no such pair, so the English side spells the number out instead.
    His wording, 2026-12-10, asked and answered.
    The feminine form is in the chart and not in the examples on purpose: the
    whole chumash has three words that end in it. The kaf and hey rows above
    are written the same way for the same reason. */
 {g:"sr",k:"sr_tav",c:"x",t:"תֶּם / תֶּן",forms:["תֶּם","תֶּן"],yi:"איר (רַבִּים)",en:"you (plural)",
  ex:["וּשְׁמַרְתֶּם","וַעֲשִׂיתֶם","וַאֲכַלְתֶּם","וְהִקְרַבְתֶּם","וִידַעְתֶּם","וִישַׁבְתֶּם","יְדַעְתֶּם","רְאִיתֶם"]}
];
/* What the CHART shows: six examples a box, the same in every box - his board,
   2026-12-21 (some boxes had two, some nine). The drills still use all of ex.
   The feminine כֶן / הֶן / תֶּן now get two examples each, all from the
   chumash: אֲבִיכֶן (בראשית לא:ה), בְּיַלֶּדְכֶן (שמות א:טז), אַחֲרֵיהֶן,
   אֲלֵיהֶן, יְדַעְתֶּן (בראשית לא:ו), עֲשִׂיתֶן (שמות א:יח). Every word here
   was checked against the site's own chumash text. */
const AFX_CX={
  pre_mem:["מִתַּחַת","מֵאֵת","מֵאֶרֶץ","מִפְּנֵי","מִבֵּית","מִתּוֹךְ"],
  pre_hey:["הָאָרֶץ","הַיּוֹם","הַכֹּהֵן","הַמִּזְבֵּחַ","הַקֹּדֶשׁ","הָעֵדָה"],
  pre_vav:["וְאֵת","וְהָאָרֶץ","וַיֹּאמֶר","וַיְדַבֵּר","וְאַהֲרֹן","וְעָשִׂיתָ"],
  pre_lamed:["לָאוֹר","לֵאמֹר","לִפְנֵי","לְבֵית","לִבְנֵי","לַעֲשׂוֹת"],
  pre_bet:["בְּרֵאשִׁית","בְּתוֹךְ","בַּמַּטֶּה","בְּאֶרֶץ","בַּיּוֹם","בְּאֹהֶל"],
  e_asid:["אֶזְכֹּר","יִהְיֶה","יְהִי","תִּזְכֹּר","נַעֲשֶׂה","תֹּאכַל"],
  sy_hu:["רֵעֵהוּ","שָׂדֵהוּ","מַטֵּהוּ","וְהִכָּהוּ","וַיִּזְרְקֵהוּ","אֲכָלָתְהוּ"],
  sy_tav:["כָּתַבְתָּ","וְאָמַרְתָּ","יָדַעְתָּ","וְנָתַתָּ","צָחָקְתְּ","הִתְעַלַּלְתְּ"],
  sr_mem:["אֹתָם","וּנְתָנָם","בְּתוֹכָם","מִיָּדָם","אַדְמָתָם","חַטֹּאתָם"],
  sr_kaf:["עִמָּכֶם","אֲלֵיכֶם","לִפְנֵיכֶם","אֱלֹקֵיכֶם","אֲבִיכֶן","בְּיַלֶּדְכֶן"],
  sr_hey:["שְׁנֵיהֶם","עֲלֵיהֶם","וְאַדְנֵיהֶם","עַמֻּדֵיהֶם","אַחֲרֵיהֶן","אֲלֵיהֶן"],
  sr_tav:["וּשְׁמַרְתֶּם","וַעֲשִׂיתֶם","וִידַעְתֶּם","רְאִיתֶם","יְדַעְתֶּן","עֲשִׂיתֶן"]};
AFFIX.forEach(a=>{a.cx=(AFX_CX[a.k]||a.ex||[]).slice(0,6);});
/* the id is the affix's own key, not its place in the array, so dropping one
   does not renumber every boy's record */
/* ב ל מ כ ה ו were each TWO skills with one letter: a rule-skill drilled
   inside the shoresh drill, and a letter on the תחיליות chart. A boy could
   master one and not the other and the program told him both at once. They
   are one skill now - answering it in either place counts in both. The rule-
   skills with no letter on the chart (the other three vovs, the swallowed
   ה, and the letter that only looks like a שימוש) stay as they were. */
const AFXMERGE={pre_bet:"s_bet",pre_lamed:"s_lamed",pre_mem:"s_mem",
  pre_kaf:"s_kaf",pre_hey:"s_hey_yed",pre_vav:"s_vav_hib"};
AFFIX.forEach((a,i)=>{a.id=AFXMERGE[a.k]||("af_"+a.k);
  if(AFXMERGE[a.k])return;
  /* a letter the drill never asks about is not a skill: שֶׁ sitting in the
     list held back the תחיליות וסופיות medal, which asks for all of them, and
     sat in וואָס איך קען for ever as one that was never started */
  if(a.nd)return;
  SKILLS.push({id:a.id,cat:"affix",he:a.t+" — "+a.yi,en:a.t+" — "+a.en});});

/* ---------------- the shoroshim, in levels ---------------- */
/* the easy ones first: a shoresh whose word in the list is simply its three
   letters (ידע, ברא, עמד) comes before one that hides behind other letters */
const SHSETS=[
 {id:"R1",n:1,he:"לעוועל 1",en:"Level 1",roots:["ה-י-ה","ע-שׂ-ה","י-ד-ע","ב-ר-א","ק-ר-א"]},
 {id:"R2",n:2,he:"לעוועל 2",en:"Level 2",roots:["ק-ו-ם","שׁ-מ-ע","ע-מ-ד","שׁ-ל-ח","ד-ב-ר"]},
 {id:"R3",n:3,he:"לעוועל 3",en:"Level 3",roots:["ב-ר-ך","שׁ-ב-ת","צ-ו-ה","ח-שׁ-ך","ז-ר-ע"]},
 {id:"R4",n:4,he:"לעוועל 4",en:"Level 4",roots:["ר-מ-שׂ","א-ה-ב","ר-א-שׁ","ח-מ-שׁ","שׁ-ב-ע"]},
 {id:"R5",n:5,he:"לעוועל 5",en:"Level 5",roots:["א-ח-ר","ע-י-ר","ע-ל-ה","שׂ-י-ם","שׁ-א-ל"]},
 {id:"R6",n:6,he:"לעוועל 6",en:"Level 6",roots:["א-מ-ר","ר-א-ה","נ-ת-ן","ל-ק-ח","ה-ל-ך"]},
 {id:"R7",n:7,he:"לעוועל 7",en:"Level 7",roots:["י-צ-א","י-שׁ-ב","שׁ-מ-ר","א-כ-ל","שׁ-ת-ה"]},
 {id:"R8",n:8,he:"לעוועל 8",en:"Level 8",roots:["ב-ו-א","שׁ-ו-ב","מ-ו-ת","ב-כ-ה","ב-נ-ה"]},
 {id:"R9",n:9,he:"לעוועל 9",en:"Level 9",roots:["נ-ס-ע","מ-צ-א","כ-ל-ה","ק-ד-שׁ","ב-ד-ל"]},
 {id:"R10",n:10,he:"לעוועל 10",en:"Level 10",roots:["מ-שׁ-ל","ר-ד-ה","פ-ר-ה","ר-ב-ה","מ-ל-א"]},
 {id:"R11",n:11,he:"לעוועל 11",en:"Level 11",roots:["נ-שׂ-א","ל-ו-ן","ח-נ-ה","שׁ-ל-ם","ע-ב-ר"]},
 {id:"R12",n:12,he:"לעוועל 12",en:"Level 12",roots:["י-ב-שׁ","י-ר-א","צ-ל-ם","ח-י-ה","י-כ-ל"]},
 {id:"R13",n:13,he:"לעוועל 13",en:"Level 13",roots:["שׁ-ל-שׁ","ר-ב-ע","י-ו-ם","ג-ד-ל","ז-כ-ר"]},
 {id:"R14",n:14,he:"לעוועל 14",en:"Level 14",roots:["ע-ב-ד","מ-כ-ר","ק-ר-ב","י-ר-ד","י-ל-ד"]}
];
/* what each shoresh itself means, so a level shows more than three letters */
const ROOTMEAN={
 "ה-י-ה":["זיין","to be"],
 "ע-שׂ-ה":["מאַכן","to make"],
 "א-מ-ר":["זאָגן","to say"],
 "ר-א-ה":["זען","to see"],
 "נ-ת-ן":["געבן","to give"],
 "ל-ק-ח":["נעמען","to take"],
 "י-ד-ע":["וויסן","to know"],
 "ב-ר-א":["באַשאַפן","to create"],
 "ק-ר-א":["רופן","to call"],
 "ה-ל-ך":["גיין","to go"],
 "י-צ-א":["אַרויסגיין","to go out"],
 "י-שׁ-ב":["זיצן, וואוינען","to sit, to dwell"],
 "ק-ו-ם":["אויפשטיין","to get up"],
 "שׁ-מ-ע":["הערן","to hear"],
 "שׁ-מ-ר":["היטן","to guard"],
 "א-כ-ל":["עסן","to eat"],
 "שׁ-ת-ה":["טרינקען","to drink"],
 "ב-ו-א":["קומען","to come"],
 "שׁ-ו-ב":["זיך אומקערן","to return"],
 "מ-ו-ת":["שטאַרבן","to die"],
 "ב-כ-ה":["וויינען","to cry"],
 "ב-נ-ה":["בויען","to build"],
 "נ-ס-ע":["פאָרן","to travel"],
 "ע-מ-ד":["שטיין","to stand"],
 "מ-צ-א":["געפינען","to find"],
 "שׁ-ל-ח":["שיקן","to send"],
 "ד-ב-ר":["רעדן","to speak"],
 "ב-ר-ך":["בענטשן","to bless"],
 "כ-ל-ה":["ענדיגן","to finish"],
 "שׁ-ב-ת":["רוען, שַׁבָּת","to rest, Shabbos"],
 "ק-ד-שׁ":["הייליק","holy"],
 "ב-ד-ל":["אָפּטיילן","to separate"],
 "מ-שׁ-ל":["הערשן","to rule"],
 "ר-ד-ה":["געוועלטיגן","to rule over"],
 "פ-ר-ה":["זיך פרוכפּערן","to be fruitful"],
 "ר-ב-ה":["זיך מערן","to increase"],
 "מ-ל-א":["פול","full"],
 "נ-שׂ-א":["טראָגן","to carry"],
 "ל-ו-ן":["איבערנעכטיקן","to stay the night"],
 "ח-נ-ה":["לאַגערן","to camp"],
 "צ-ו-ה":["באַפעלן","to command"],
 "שׁ-ל-ם":["באַצאָלן","to pay"],
 "ע-ב-ר":["אַריבערגיין","to cross over"],
 "ח-שׁ-ך":["פינסטערניש","darkness"],
 "י-ב-שׁ":["טרוקן","dry"],
 "י-ר-א":["מורא האָבן","to fear"],
 "ז-ר-ע":["זייען, זאָמען","to sow, seed"],
 "צ-ל-ם":["געשטאַלט","image"],
 "ר-מ-שׂ":["קריכן","to creep"],
 "א-ה-ב":["ליב האָבן","to love"],
 "ח-י-ה":["לעבן","to live"],
 "י-כ-ל":["קענען","to be able"],
 "ר-א-שׁ":["קאָפּ, אָנהויב","head, beginning"],
 "שׁ-ל-שׁ":["דריי","three"],
 "ר-ב-ע":["פיר","four"],
 "ח-מ-שׁ":["פינף","five"],
 "שׁ-ב-ע":["זיבן","seven"],
 "י-ו-ם":["טאָג","day"],
 "א-ח-ר":["נאָך","after"],
 "ע-י-ר":["שטאָט","city"],
 "ג-ד-ל":["גרויס","big"],
 "ז-כ-ר":["געדענקען","to remember"],
 "ע-ב-ד":["אַרבעטן, דינען","to work, to serve"],
 "מ-כ-ר":["פאַרקויפן","to sell"],
 "ע-ל-ה":["אַרויפגיין","to go up"],
 "ק-ר-ב":["דערנענטערן","to bring near"],
 "שׂ-י-ם":["לייגן","to put"],
 "י-ר-ד":["אַראָפּגיין","to go down"],
 "י-ל-ד":["געבוירן","to bear a child"],
 "שׁ-א-ל":["פרעגן","to ask"]
};
const SHLEVEL={};
SHSETS.forEach(st=>st.roots.forEach(r=>{SHLEVEL[r]=st;
  SKILLS.push({id:"r_"+r,cat:"roots",set:st.id,he:shTxt(r),en:shTxt(r)});}));

