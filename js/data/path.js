"use strict";
/* ================================================================
   THE PATH - one road of fifty levels through the whole language.

   Every level brings six words (WORDORDER in lists.js, one line a level).
   What else a level brings is written here, and nowhere else: to move a
   subject, move its level number. A subject joins on the first level it is
   named in and never leaves; everything already met keeps coming back.

   The order (Levi's meeting notes, and his correction of 2026-12-24):
   words, shoresh, prefixes and suffixes, person and tense, stop signs,
   binyanim. The possuk is not a subject of its own. It is an activity at the
   end of every level, made from what the boy knows by then.
   ================================================================ */
const PATHN=50;
/* the numbers a melamed may want to change, all in one place */
const PATHRULE={
  pass:.8,        /* this much of the big test right, and the level is passed */
  near:2,         /* an item three quarters known when the level ends: seen this many more times */
  miss:4,         /* an item missed outright: this many */
  round:12,       /* questions in one practice */
  carry:4,        /* of those, at most this many from earlier levels */
  due:2,          /* and this many that have simply not been seen for a while */
  test:16         /* questions in the big test, at most */
};
/* the level each set joins on: the first shoresh set on level 4, and so on */
const PATHAT={
  roots:[4,5,6,7,8,11,14,20,25,28,33,36,39,42],
  affix:[9,10,12,13,15,16,17],
  trop:[26,27,28,29,30,31],
  binyan:[32,34,35,37,38,40,41]
};
/* person and tense comes chart by chart, and the big first chart in two halves */
const PATHCELLS={18:["zy",["avar","hove"]],19:["zy",["asid"]],21:["zr",["avar","hove"]],22:["zr",["asid"]],
  23:["ny",["avar","hove","asid"]],24:["nr",["avar","hove","asid"]]};
/* the stretches of the path. v is the section it opens, for its name and color. */
const PATHSTAGES=[
  {from:1, v:1,key:"words"},
  {from:4, v:2,key:"roots"},
  {from:9, v:8,key:"affix"},
  {from:17,v:3,key:"cells"},
  {from:26,v:9,key:"trop"},
  {from:32,v:4,key:"binyan"},
  {from:43,v:0,key:"all"}
];
/* What is taught at the start of a level, for the levels that bring something
   new to understand. ex: Hebrew examples, [word, yiddish, english]. */
const PATHTEACH={
 4:{yt:"וואָס איז אַ שורש?",et:"What is a shoresh?",
    y:"כמעט יעדעס וואָרט אין חומש איז געבויט אויף דריי אותיות. די דריי אותיות הייסן דער שורש. אַז דו קענסט דעם שורש, ווייסטו שוין וואָס דאָס וואָרט זאָגט.",
    e:"Almost every word in Chumash is built on three letters. Those three letters are the shoresh. When you know the shoresh, you already know what the word is about.",
    ex:[["יָדַע","ער האָט געוואוסט","he knew"],["וַיֵּדַע","און ער האָט געוואוסט","and he knew"],["יָדַעְתִּי","איך האָב געוואוסט","I knew"]]},
 9:{yt:"איין אות פאָרנט",et:"One letter in front",
    y:"אַן אות פאַרן וואָרט לייגט צו אַ וואָרט: ו׳ מיינט און, ה׳ מיינט דער אָדער די, ב׳ מיינט אין אָדער מיט, ל׳ מיינט צו אָדער פאַר. נעם אַראָפּ די אות, און דו זעסט דאָס וואָרט וואָס דו קענסט.",
    e:"A letter in front of a word adds a word: ו means and, ה means the, ב means in or with, ל means to or for. Take the letter off and you see the word you already know.",
    ex:[["הַיּוֹם","דער טאָג, היינט","the day, today"],["וְאִם","און אויב","and if"],["לַיְלָה","דאָ איז די ל׳ אַ טייל פון וואָרט","here the ל is part of the word"]]},
 10:{yt:"נאָך אותיות פאָרנט",et:"More letters in front",
    y:"מ׳ מיינט פון. כ׳ מיינט אַזוי ווי. שֶׁ מיינט וואָס אָדער אַז. נישט יעדע מ׳ פאָרנט מיינט פון: אויב עס בלייבט נישט קיין וואָרט ווען מען נעמט זי אַראָפּ, איז זי אַ טייל פון וואָרט.",
    e:"מ means from. כ means like. שֶׁ means that. Not every מ in front means from: if no word is left when you take it off, it is part of the word itself.",
    ex:[["מִמִּצְרַיִם","פון מצרים","from Mitzrayim"],["מַיִם","וואַסער, די מ׳ געהערט צום וואָרט","water, the מ belongs to the word"]]},
 11:{yt:"אותיות וואָס פליען אַוועק",et:"Letters that fly away",
    y:"אַמאָל זעסטו נישט אַלע דריי אותיות פון שורש. א׳, ה׳, ו׳, י׳ און נ׳ זיינען שוואַכע אותיות, און זיי קענען אַוועקפליען. בלייבן נאָר צוויי אותיות, זוך וועלכע פון זיי פעלט.",
    e:"Sometimes you cannot see all three letters of the shoresh. א, ה, ו, י and נ are weak letters and can fly away. If only two letters are left, look for which weak one is missing.",
    ex:[["וַיִּתֵּן","שורש נתן, די נ׳ איז אַוועק","shoresh נתן, the נ is gone"],["וַיֵּלֶךְ","שורש הלך, די ה׳ איז אַוועק","shoresh הלך, the ה is gone"]]},
 12:{yt:"אַן אות אין סוף",et:"A letter at the end",
    y:"אַן אות אין סוף פון וואָרט זאָגט וועמענס, אָדער צו וועמען: י איז מיין, ךָ איז דיין, וֹ איז זיין.",
    e:"A letter at the end of a word tells you whose, or to whom: י is my, ךָ is your, וֹ is his.",
    ex:[["לִי","צו מיר","to me"],["לְךָ","צו דיר","to you"],["לוֹ","צו אים","to him"]]},
 13:{yt:"איר, אים, און דו",et:"Her, him, and you",
    y:"הּ אין סוף מיט אַ פּינטל איז איר. הוּ איז אים אָדער זיין. תָּ אין סוף פון אַ פּועל מיינט דו: דו האָסט געטאָן.",
    e:"הּ at the end, with the dot, is her. הוּ is him or his. תָּ at the end of a verb means you: you did it.",
    ex:[["לָהּ","צו איר","to her"],["כָּמֹהוּ","אַזוי ווי ער","like him"],["יָדַעְתָּ","דו האָסט געוואוסט","you knew"]]},
 15:{yt:"ווען עס זיינען דאָ אַ סך",et:"When there are many",
    y:"וּ אין סוף פון אַ פּועל מיינט זיי. ם מיינט זיי אָדער זייער. נוּ מיינט מיר, אונז אָדער אונזער.",
    e:"וּ at the end of a verb means they. ם means them or their. נוּ means we, us or our.",
    ex:[["לָנוּ","צו אונז","to us"],["אֹתָם","זיי","them"],["שָׁמְעוּ","זיי האָבן געהערט","they heard"]]},
 16:{yt:"אייך און זיי",et:"You and them",
    y:"כֶם מיינט אייך אָדער אייער. הֶם מיינט זיי אָדער זייער. תֶּם אין סוף פון אַ פּועל מיינט איר, ווען מען רעדט צו אַ סך.",
    e:"כֶם means you or your, for many. הֶם means them or their. תֶּם at the end of a verb means you, when speaking to many.",
    ex:[["לָכֶם","צו אייך","to you (many)"],["לָהֶם","צו זיי","to them"],["שְׁמַעְתֶּם","איר האָט געהערט","you (many) heard"]]},
 17:{yt:"עתיד, און דער ו׳ ההיפוך",et:"The future, and the ו that flips it",
    y:"אַן א׳, י׳, ת׳ אָדער נ׳ פאַר אַ פּועל זאָגט אַז עס וועט ערשט זיין: יֹאמַר, ער וועט זאָגן. שטעלט זיך פאַר איר וַ, דרייט זיך עס איבער און עס איז שוין געווען: וַיֹּאמֶר, און ער האָט געזאָגט.",
    e:"One of the letters א, י, ת or נ in front of a verb says it will happen: יֹאמַר, he will say. Put וַ in front of that and it flips, and it already happened: וַיֹּאמֶר, and he said.",
    ex:[["יֹאמַר","ער וועט זאָגן","he will say"],["וַיֹּאמֶר","און ער האָט געזאָגט","and he said"]]},
 18:{yt:"ווער און ווען",et:"Who and when",
    y:"אַ פּועל זאָגט דיר ווער עס טוט און ווען. עָבָר איז נעכטן, הֹוֶה איז היינט, עָתִיד איז מאָרגן. מיר הויבן אָן מיט איינעם: אֲנִי, אַתָּה, הוּא.",
    e:"A verb tells you who does it and when. עָבָר is yesterday, הֹוֶה is today, עָתִיד is tomorrow. We start with one person: אֲנִי, אַתָּה, הוּא."},
 19:{yt:"עס וועט זיין",et:"It will be",
    y:"אין עָתִיד שטייט די אות פאָרנט, און זי זאָגט ווער: א׳ איז איך, ת׳ איז דו, י׳ איז ער.",
    e:"In עָתִיד the letter stands in front, and it tells you who: א is I, ת is you, י is he."},
 21:{yt:"אַ סך וואָס טוען",et:"Many who do it",
    y:"יעצט אַ סך: אֲנַחְנוּ, אַתֶּם, הֵם. קוק אויפן סוף פון וואָרט: נוּ איז מיר, תֶּם איז איר, וּ איז זיי.",
    e:"Now many: אֲנַחְנוּ, אַתֶּם, הֵם. Look at the end of the word: נוּ is we, תֶּם is you, וּ is they."},
 22:{yt:"אַ סך, און עס וועט זיין",et:"Many, and it will be",
    y:"אין עָתִיד פאַר אַ סך קוקט מען אויף ביידע זייטן: די אות פאָרנט, און וּ אין סוף.",
    e:"In עָתִיד for many you look at both sides: the letter in front, and וּ at the end."},
 23:{yt:"נְקֵבָה",et:"נְקֵבָה, one",
    y:"אַזוי זאָגט מען ווען עס טוט אַ נקבה: הִיא כָּתְבָה, מיט אַ ה׳ אין סוף, און אַתְּ כָּתַבְתְּ, מיט אַ שוא.",
    e:"This is how it is said when a girl or woman does it: הִיא כָּתְבָה, with a ה at the end, and אַתְּ כָּתַבְתְּ, with a sheva."},
 24:{yt:"נְקֵבָה, אַ סך",et:"נְקֵבָה, many",
    y:"און ווען עס זיינען אַ סך נקבות: אַתֶּן און הֵן. אין הֹוֶה ענדיגט זיך עס מיט וֹת.",
    e:"And when there are many: אַתֶּן and הֵן. In הֹוֶה it ends with וֹת."},
 26:{yt:"וואו שטעלט מען זיך אָפּ?",et:"Where do you stop?",
    y:"די טעמים זיינען ווי סטאָפּ־צייכנס אויפן וועג. זיי זאָגן דיר וואו דער פסוק שטעלט זיך אָפּ. דער גרעסטער אין מיטן פסוק איז דער אֶתְנַחְתָּא.",
    e:"The trop marks are like stop signs on the road. They tell you where the possuk stops. The biggest one in the middle of a possuk is the esnachta."},
 27:{yt:"די מלכים",et:"The kings",
    y:"די מלכים שטעלן אָפּ שטאַרק, אָבער נישט אַזוי שטאַרק ווי דער אֶתְנַחְתָּא. זיי טיילן יעדע העלפט פון פסוק.",
    e:"The kings are strong stops, but not as strong as the esnachta. They divide each half of the possuk."},
 28:{yt:"די משנים",et:"The dukes",
    y:"די משנים שטעלן אָפּ שוואַכער, צווישן די מלכים.",e:"The dukes are weaker stops, between the kings."},
 29:{yt:"די שלישים",et:"The counts",
    y:"די שלישים זיינען די שוואַכסטע סטאָפּס. מען שטעלט זיך אָפּ נאָר אַ רגע.",e:"The counts are the weakest stops. You stop only for a moment."},
 30:{yt:"דער גאַנצער פסוק",et:"The whole possuk",
    y:"יעצט טיילסטו אַליין אַ גאַנצן פסוק. ערשט דער גרעסטער סטאָפּ.",e:"Now you divide a whole possuk yourself. The biggest stop first."},
 31:{yt:"שטעל אָפּ אָדער גיי",et:"Stop or go",
    y:"ביי יעדן וואָרט פרעגט מען זיך: שטעל איך מיר אָפּ, אָדער גיי איך ווייטער?",e:"At every word you ask: do I stop, or do I keep going?"},
 43:{yt:"אַלץ צוזאַמען",et:"Everything together",
    y:"פון יעצט איז נישטאָ קיין נייער טייל. דו נעמסט אַ גאַנצן פסוק און נוצסט אַלץ וואָס דו קענסט: די ווערטער, דעם שורש, די אותיות, ווער און ווען, דעם בנין און די סטאָפּ־צייכנס.",
    e:"From here on there is no new subject. You take a whole possuk and use everything you know: the words, the shoresh, the letters, who and when, the binyan and the stop signs."}
};
/* ---- the teitch of a word with ה, ב or ל in front, for the possuk step ----
   The dictionary holds the bare word, and "די" was put before every one of
   them. Here each noun has its own article: r דער, i די, s דאָס, p many. A word
   with a second entry is said that way after the article. */
const PATHART={
 eretzw:["s"],am:["s"],yomw:["r"],kodesh:["s","הייליקע"],mayimw:["s"],ohel:["s"],ish:["r"],machaneh:["r"],har:["r"],sadeh:["s"],
 yad:["i"],ben:["r"],davar:["i"],bayis:["s"],dam:["s"],mateh:["r"],shemen:["r"],makomw:["s"],chodesh:["r"],anashim:["p"],
 isha:["i"],echad:["r","איינער"],shamayimw:["r"],eidah:["i"],adam:["r"],tzon:["p"],ger:["r"],adamah:["i"],nefesh:["i"],chatzer:["r"],
 laylaw:["i"],erevw:["r"],derech:["r"],shanah:["s"],anan:["r"],esh:["s"],ir:["i"],katon:["r","קליינער"],raav:["r"],kesef:["s"],
 bakar:["p"],eis:["i"],shor:["r"],even:["r"],etz:["r"],naar:["r"],sheini:["r"],shemesh:["i"],lechem:["s"],shalom:["r"],basar:["s"],
 beer:["r"],kolw:["i"],kahal:["i"],yabashahw:["i"],shem:["r"],pesach:["i"],ra:["s","שלעכטע"],tovw:["s","גוטע"],amud:["r"],amah:["i"],
 ayil:["r"],afar:["r"],bechor:["r","ערשט געבוירענער"],gadol:["r","גרויסער"],seh:["s"],cherev:["i"],nechoshes:["s"],orw:["s"],
 choshechw:["i"],zahav:["s"],par:["r"],parah:["i"],gmalim:["p"],keves:["s"],banos:["p"],matar:["r"],shaar:["r"],melachah:["i"],beged:["s"],
 gamal:["r"],eved:["r"],eisev:["s"],olam:["i"],bris:["r"],eimek:["r"],ochel:["s"],rosh:["r"]};
/* and the ones that mean something of their own together: letter|word */
const PATHSAY={
 "ה|zeh":["דער דאָזיקער","this"],"ה|zos":["די דאָזיקע","this"],"ה|eleh":["די דאָזיקע","these"],"ה|hu":["יענער","that"],"ה|hem":["יענע","those"],
 "ה|lo":["צי נישט","is it not"],"ה|bokerw":["דער פרימאָרגן","the morning"],"ל|bilti":["נישט צו","not to"],"מ|im":["פון","from"],
 "ל|mi":["צו וועמען","to whom"],"ל|mah":["פאַרוואָס","why"],"ב|terem":["איידער","before"],"ה|meat":["צי ווייניק","is it little"],
 "ה|odw":["צי נאָך","still?"],"ל|ken":["דעריבער","therefore"],"מ|chutz":["פון אינדרויסן","outside"],"ב|yomw":["אין דעם טאָג","on the day"]};
