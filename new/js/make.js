"use strict";
/* Makes the questions. Each one is a plain object that lesson.js draws:
   k is the kind, ids are the things it teaches, opts are the answers. */
const he=t=>'<span class="he" dir="rtl" lang="he">'+esc(t)+"</span>";
const letters=t=>String(t).match(/[א-ת][^א-ת]*/g)||[];
const rtxt=r=>r.split("-").map((x,i,a)=>i===a.length-1?({"כ":"ך","מ":"ם","נ":"ן","פ":"ף","צ":"ץ"}[x]||x):x).join(" ");
const Wd=k=>C.words[k];
const strip=s=>String(s).replace(/[^א-ת]/g,"");

/* n wrong answers that cannot also be right, in either language */
function foils(right,pool,n){
  const out=[],bad=o=>o.y===right.y||o.e===right.e||(o.t&&right.t&&o.t===right.t);
  for(const o of pool){if(out.length>=n)break;if(bad(o)||out.some(x=>x.y===o.y||x.e===o.e||(x.t&&x.t===o.t)))continue;out.push(o);}
  return out;
}
/* words near him on the road first, so that the wrong answers are familiar */
function wordPool(k){
  const L=Wd(k).l-1,near=[],far=[];
  C.levels.forEach((v,i)=>v.w.forEach(x=>{if(x!==k)(i<=L&&i>=L-3?near:i<=Math.max(L,2)?far:[]).push(Wd(x));}));
  return shuffle(near).concat(shuffle(far));
}
const mc=(o,right,wrong)=>Object.assign({k:"mc",opts:shuffle([Object.assign({ok:1},right)].concat(wrong))},o);

/* ------------ words ------------ */
const PICS=Object.keys(C.words).filter(k=>Wd(k).p);
function wNew(k){
  const w=Wd(k);
  if(w.p){
    const o=shuffle(PICS.filter(x=>x!==k&&Wd(x).p!==w.p&&Wd(x).e!==w.e)).sort((a,b)=>Math.abs(Wd(a).l-w.l)-Math.abs(Wd(b).l-w.l)).slice(0,8);
    const f=[];shuffle(o).forEach(x=>{if(f.length<3&&!f.some(y=>Wd(y).p===Wd(x).p))f.push(x);});
    return {k:"mc",look:"pics",nw:1,ids:["w:"+k],say:T("וואָס מיינט „"+mean(w)+"“?","Which one is “"+mean(w)+"”?"),opts:shuffle([k].concat(f)).map(x=>({he:Wd(x).t,pic:Wd(x).p,ok:x===k?1:0})),sol:he(w.t)+" · "+esc(mean(w))};
  }
  return {k:"new",ids:["w:"+k],w:w};
}
function wMc(k){const w=Wd(k);return mc({ids:["w:"+k],say:T("וואָס מיינט דאָס וואָרט?","What does this word mean?"),big:w.t,sol:he(w.t)+" · "+esc(mean(w))},{tx:mean(w)},foils(w,wordPool(k),3).map(x=>({tx:mean(x)})));}
function wRev(k){const w=Wd(k),f=foils(w,wordPool(k),3).map(x=>({he:x.t}));
  return mc({ids:["w:"+k],look:"grid",say:w.p?T("וועלכעס וואָרט איז דאָס?","Which word is this?"):T("ווי זאָגט חומש „"+mean(w)+"“?","How does Chumash say “"+mean(w)+"”?"),pic:w.p,sub:w.p?mean(w):"",sol:he(w.t)+" · "+esc(mean(w))},{he:w.t},f);}
function wTf(k){const w=Wd(k),yes=Math.random()<.5,x=yes?w:foils(w,wordPool(k),1)[0];
  return {k:"mc",look:"tf",ids:["w:"+k],say:T("איז עס ריכטיג?","Is this right?"),big:w.t,eq:mean(x),opts:[{tx:T("יאָ","Yes"),ok:yes?1:0,cls:"yes"},{tx:T("ניין","No"),ok:yes?0:1,cls:"no"}],sol:he(w.t)+" · "+esc(mean(w))};}
function wMatch(ks){const u=[];ks.forEach(k=>{if(u.length<5&&!u.some(x=>Wd(x).y===Wd(k).y||Wd(x).e===Wd(k).e))u.push(k);});
  return u.length<3?null:{k:"match",ids:u.map(k=>"w:"+k),say:T("וואָס געהערט צוזאַמען?","Tap the pairs"),pairs:u.map(k=>({id:"w:"+k,a:Wd(k).t,b:mean(Wd(k))}))};}
const wAny=k=>pick([wMc,wRev,wRev,wMc,wTf])(k);

/* ------------ shoresh ------------ */
/* words that still show all three letters, so they can be tapped */
const rWords=r=>C.roots[r].x.filter(x=>letters(x[0]).length===x[3].length);
const rFull=r=>rWords(r).filter(x=>(x[3].match(/r/g)||[]).length===3&&x[3].length>3);
function rNew(r){const o=C.roots[r];return {k:"root",ids:["r:"+r],r:r,x:rWords(r).slice(0,3),o:o};}
const rPool=r=>{const L=LEVOF["r:"+r],a=[];Object.keys(C.roots).forEach(x=>{if(x!==r)a.push(x);});return shuffle(a.filter(x=>LEVOF["r:"+x]<=Math.max(L,4)));};
function rTap(r){const f=rFull(r);if(!f.length)return rPick(r);const x=pick(f);
  return {k:"tap",ids:["r:"+r],say:T("טאַפּ אויף די דריי אותיות פון שורש","Tap the three letters of the shoresh"),sub:x[yi()?1:2],L:letters(x[0]),want:x[3].split("").map((c,i)=>c==="r"?i:-1).filter(i=>i>=0),hint:C.roots[r][yi()?"y":"e"],sol:he(rtxt(r))+" · "+esc(C.roots[r][yi()?"y":"e"])};}
function rPick(r){const x=pick(rWords(r));if(!x)return rMean(r);const have=r.split("-");
  const near=rPool(r).sort((a,b)=>b.split("-").filter(c=>have.indexOf(c)>=0).length-a.split("-").filter(c=>have.indexOf(c)>=0).length);
  return mc({ids:["r:"+r],look:"grid",say:T("וואָס איז דער שורש?","What is the shoresh?"),big:x[0],sub:x[yi()?1:2],sol:he(rtxt(r))+" · "+esc(C.roots[r][yi()?"y":"e"])},{he:rtxt(r)},near.slice(0,3).map(z=>({he:rtxt(z)})));}
function rMean(r){const o=C.roots[r],f=foils(o,rPool(r).map(x=>C.roots[x]),3);
  return mc({ids:["r:"+r],say:T("וואָס מיינט דער שורש?","What does this shoresh mean?"),big:rtxt(r),sol:he(rtxt(r))+" · "+esc(mean(o))},{tx:mean(o)},f.map(x=>({tx:mean(x)})));}
function rFam(r){const x=pick(rWords(r));if(!x)return rMean(r);const f=[];
  rPool(r).forEach(z=>{const y=pick(rWords(z));if(y&&f.length<3)f.push({he:y[0]});});
  return mc({ids:["r:"+r],look:"grid",say:T("וועלכעס וואָרט קומט פון דעם שורש?","Which word comes from this shoresh?"),big:rtxt(r),sub:C.roots[r][yi()?"y":"e"],sol:he(x[0])+" · "+esc(x[yi()?1:2])},{he:x[0]},f);}
const rAny=r=>pick([rTap,rTap,rPick,rMean,rFam])(r);

/* ------------ letters that are added ------------ */
const A=a=>C.aff[a];
const PLAIN=["אויף","צו","פאַר"];
const aSay=(a,x)=>{const p=x[yi()?1:2];return A(a).g==="pre"||PLAIN.indexOf(x[1][0])>=0?p.join(" "):p[1]+" "+p[0];};
const aLit=(a,x)=>A(a).g==="pre"?0:1;
const aKnown=(a,side)=>Object.keys(C.aff).filter(z=>z!==a&&A(z).g===side&&LEVOF["a:"+z]<=Math.max(LEVOF["a:"+a],side==="pre"?9:12)&&A(z).y!==A(a).y);
function aNew(a){return {k:"aff",ids:["a:"+a],a:a,x:A(a).x.slice(0,3)};}
function aTap(a){const x=pick(A(a).x),p=aLit(a,x),n=letters(x[0][0]).length,L=letters(x[0].join("")),want=[];
  L.forEach((_,i)=>{if((p===0)===(i<n))want.push(i);});
  return {k:"tap",ids:["a:"+a],say:T("וואָס זאָגט דאָ „"+x[1][p]+"“? טאַפּ עס אָן","Tap what says “"+x[2][p]+"”"),sub:aSay(a,x),L:L,want:want,sol:he(A(a).t)+" · "+esc(mean(A(a)))};}
function aMean(a){const x=pick(A(a).x),p=aLit(a,x),f=foils(A(a),shuffle(aKnown(a,A(a).g)).map(A),3);
  return mc({ids:["a:"+a],say:T("וואָס זאָגט די געפאַרבטע אות?","What do the colored letters say?"),mark:x[0],mp:p,sol:he(x[0].join(""))+" · "+esc(aSay(a,x))},{tx:mean(A(a))},f.map(z=>({tx:mean(z)})));}
function aWord(a){const x=pick(A(a).x),right={y:0,e:0},me=aSay(a,x),f=[];
  /* the same word with another letter, or the same letter on another word */
  const p=aLit(a,x),i=yi()?1:2;
  shuffle(aKnown(a,A(a).g)).forEach(z=>{const y=A(z).x[0],q=[0,0,0];const parts=x[i].slice();parts[p]=y[i][p];const s=A(a).g==="pre"||PLAIN.indexOf(x[1][0])>=0?parts.join(" "):parts[1]+" "+parts[0];if(f.length<2&&s!==me&&f.indexOf(s)<0)f.push(s);});
  shuffle(A(a).x).forEach(y=>{const s=aSay(a,y);if(f.length<3&&s!==me&&f.indexOf(s)<0)f.push(s);});
  return mc({ids:["a:"+a],say:T("וואָס מיינט דאָס גאַנצע וואָרט?","What does the whole word mean?"),big:x[0].join(""),sol:he(x[0].join(""))+" · "+esc(me)},{tx:me},f.map(s=>({tx:s})));}
function aBuild(a){const x=pick(A(a).x),p=aLit(a,x),t=x[0].slice();
  const more=shuffle(aKnown(a,A(a).g)).map(z=>A(z).x[0][0][p]).filter(z=>t.indexOf(z)<0).slice(0,2);
  const w2=pick(A(a).x.filter(y=>y[0][1-p]!==t[1-p]));if(w2)more.push(w2[0][1-p]);
  return {k:"build",glue:1,ids:["a:"+a],say:T("בוי דאָס וואָרט","Build the word"),ask:aSay(a,x),want:t,bank:shuffle(t.concat(uniq(more))),he:1,sol:he(t.join(""))+" · "+esc(aSay(a,x))};}
const aAny=a=>pick([aTap,aMean,aWord,aBuild,aBuild])(a);

/* ------------ who and when ------------ */
const WHO={zy:[["אֲנִי","איך","I"],["אַתָּה","דו","you"],["הוּא","ער","he"]],zr:[["אֲנַחְנוּ","מיר","we"],["אַתֶּם","איר","you (many)"],["הֵם","זיי","they"]],
  ny:[["אֲנִי","איך","I"],["אַתְּ","דו (נקבה)","you (f.)"],["הִיא","זי","she"]],nr:[["אֲנַחְנוּ","מיר","we"],["אַתֶּן","איר (נקבה)","you (f., many)"],["הֵן","זיי (נקבה)","they (f.)"]]};
const WHEN={avar:["עָבָר","נעכטן","yesterday"],hove:["הֹוֶה","היינט","today"],asid:["עָתִיד","מאָרגן","tomorrow"]};
const cp=c=>{const p=c.split("_");return {g:p[1],t:p[2],p:+p[3]};};
/* every who-and-when a form can be, so a second right answer is never marked wrong */
function cAll(v,form){const o=[];for(const g in v.f)for(const t in v.f[g])v.f[g][t].forEach((x,p)=>{if(x===form)o.push(g+t+p);});return o;}
function cNew(c){const q=cp(c),v=C.verbs[5]||C.verbs[0];return {k:"cell",ids:C.levels[LEVOF["c:"+c]].c.filter(x=>cp(x).t===q.t).map(x=>"c:"+x),g:q.g,t:q.t,v:v};}
function cWW(c){const q=cp(c),v=pick(C.verbs),f=v.f[q.g][q.t][q.p],all=cAll(v,f);
  const same=C.levels[LEVOF["c:"+c]].c.concat(LEVOF["c:"+c]>17?C.levels[17].c:[]);
  const who=q.t==="hove"?null:shuffle([0,1,2]).map(p=>({b:WHO[q.g][p],ok:all.indexOf(q.g+q.t+p)>=0?1:0}));
  return {k:"ww",ids:["c:"+c],say:who?T("ווער טוט עס, און ווען?","Who does it, and when?"):T("ווען טוט מען עס?","When is it done?"),big:f,sub:T(v.y,v.e),who:who,
    when:["avar","hove","asid"].map(t=>({b:WHEN[t],ok:t===q.t?1:0})),sol:he(f)+" · "+esc(T(q.t==="hove"?WHEN.hove[1]:WHO[q.g][q.p][1]+", "+WHEN[q.t][1],q.t==="hove"?WHEN.hove[2]:WHO[q.g][q.p][2]+", "+WHEN[q.t][2]))};}
function cForm(c){const q=cp(c),v=pick(C.verbs),f=v.f[q.g][q.t][q.p],o=[],i=yi()?1:2;
  for(const g in v.f)for(const t in v.f[g])v.f[g][t].forEach((x,p)=>{if(x!==f&&(g===q.g||g==="zy")&&!(q.t==="hove"&&t==="hove"&&g===q.g)&&cAll(v,x).indexOf(q.g+q.t+q.p)<0)o.push(x);});
  return mc({ids:["c:"+c],look:"grid",say:T("וועלכעס וואָרט פּאַסט?","Which word fits?"),chips:[WHO[q.g][q.p][0],WHEN[q.t][i]],sub:T(v.y,v.e),sol:he(WHO[q.g][q.p][0]+" "+f)},{he:f},uniq(shuffle(o)).slice(0,3).map(x=>({he:x})));}
function cBins(cs){const ts=["avar","hove","asid"],have=uniq(cs.map(c=>cp(c).t));const v=pick(C.verbs),cards=[];
  shuffle(ts.concat(ts)).forEach(t=>{const c=pick(cs.filter(x=>cp(x).t===t).concat(have.indexOf(t)<0?["c_zy_"+t+"_2"]:[]));const q=cp(c),vv=pick(C.verbs),f=vv.f[q.g][q.t][q.p];if(!cards.some(x=>x.he===f))cards.push({he:f,b:ts.indexOf(t),id:"c:"+c});});
  return {k:"bins",ids:uniq(cards.map(x=>x.id)),say:T("ווען איז עס?","When is it?"),bins:ts.map(t=>({t:T(WHEN[t][1],WHEN[t][2]),s:WHEN[t][0]})),cards:cards};}
const cAny=c=>pick([cWW,cWW,cForm])(c);

/* ------------ stop signs ------------ */
const SG={sl:["סוֹף פָּסוּק","Sof possuk",0,"׃"],et:["אֶתְנַחְתָּא","Esnachta",1,"֑"],sg:["סֶגּוֹל","Segol",2,"֒"],sh:["שַׁלְשֶׁלֶת","Shalsheles",2,"֓"],zk:["זָקֵף קָטֹן","Zakef katan",2,"֔"],zg:["זָקֵף גָּדוֹל","Zakef gadol",2,"֕"],tp:["טִפְּחָא","Tipcha",2,"֖"],
 rv:["רְבִיעִי","Revi'i",3,"֗"],zr:["זַרְקָא","Zarka",3,"֮"],pa:["פַּשְׁטָא","Pashta",3,"֙"],ys:["יְתִיב","Yesiv",3,"֚"],tv:["תְּבִיר","Tevir",3,"֛"],gr:["גֵּרֵשׁ","Geresh",4,"֜"],gs:["גֵּרְשַׁיִם","Gershayim",4,"֞"],pz:["פָּזֵר","Pazer",4,"֡"],tg:["תְּלִישָׁא גְדוֹלָה","Telisha gedola",4,"֠"],lg:["מֻנַּח לְגַרְמֵיהּ","Munach legarmeh",4,"֣ ׀"]};
const sName=s=>T(SG[s][0],SG[s][1]);
const rank=ids=>ids.length?Math.min.apply(null,ids.map(i=>SG[i]?SG[i][2]:9)):9;
const lines=f=>{const a=C.trop.filter(f).sort((x,y)=>x[1].length-y[1].length);return a.slice(0,Math.max(8,Math.ceil(a.length*.4)));};
const cnt=(l,s)=>l[1].filter(w=>w[1].indexOf(s)>=0).length;
function tFind(s){const l=pick(lines(l=>cnt(l,s)===1));if(!l)return tName(s);const at=l[1].findIndex(w=>w[1].indexOf(s)>=0);
  return {k:"line",ids:["t:t_"+s],say:s==="et"?T("וואו שטעלט זיך דער פסוק אָפּ אין מיטן?","Where does the possuk stop in the middle?"):T("וואו שטייט אַ "+sName(s)+"?","Where is the "+sName(s)+"?"),sign:s,l:l,want:[at],sol:he(l[1][at][0])+" · "+esc(sName(s))};}
function tName(s){const o=shuffle(Object.keys(SG).filter(x=>x!==s&&x!=="sl"&&x!=="sh"&&SG[x][2]<=Math.max(2,SG[s][2]))).slice(0,3);
  return mc({ids:["t:t_"+s],say:T("ווי הייסט דער סטאָפּ־צייכן?","What is this stop sign called?"),big:"ב"+SG[s][3],sol:esc(sName(s))},{tx:sName(s)},o.map(x=>({tx:sName(x)})));}
function tNew(s){const l=lines(l=>cnt(l,s)>=1)[0];return {k:"sign",ids:["t:t_"+s],s:s,l:l};}
function tStrong(){for(let n=0;n<40;n++){const l=pick(C.trop),a=l[1].map((w,i)=>[rank(w[1]),i]).filter(x=>x[0]>0&&x[0]<9);const x=pick(a),y=pick(a);
    if(!x||x[0]===y[0])continue;const w=x[0]<y[0]?x:y,z=w===x?y:x;
    return mc({ids:["t:t_imp"],look:"grid",say:T("וועלכעס שטעלט אָפּ שטאַרקער?","Which one is the stronger stop?"),sol:he(l[1][w[1]][0])+" · "+esc(sName(l[1][w[1]][1][0]))},{he:l[1][w[1]][0]},[{he:l[1][z[1]][0]}]);}
  return tName("et");}
function tSplit(){const l=pick(lines(l=>l[1].length>=6&&cnt(l,"et")===1)),e=l[1].findIndex(w=>w[1].indexOf("et")>=0);
  const half=(a,b)=>{let r=9,at=-1;for(let i=a;i<b;i++){const k=rank(l[1][i][1]);if(k<r){r=k;at=i;}}return at;};
  const first=half(0,e),want=[e];if(e>=2&&first>=0)want.push(first);
  return {k:"line",ids:["t:t_split"],say:want.length>1?T("טאַפּ דעם גרעסטן סטאָפּ, און דערנאָך דעם גרעסטן פאַר אים","Tap the biggest stop, then the biggest one before it"):T("טאַפּ דעם גרעסטן סטאָפּ","Tap the biggest stop"),l:l,want:want,ord:1,sol:want.map(i=>he(l[1][i][0])).join(" · ")};}
function tGo(){const a=[],l=shuffle(C.trop);let s=0,g=0;for(const x of l){for(const w of shuffle(x[1])){const st=rank(w[1])<9;if(/׃/.test(w[0])||a.some(z=>z.he===w[0]))continue;if(st&&s<3){s++;a.push({he:w[0],b:0,id:"t:t_go"});break;}if(!st&&g<3&&/[֑-֮]/.test(w[0])){g++;a.push({he:w[0],b:1,id:"t:t_go"});break;}}if(s+g===6)break;}
  return {k:"bins",ids:["t:t_go"],say:T("שטעלט מען זיך אָפּ, אָדער גייט מען ווייטער?","Do you stop, or go on?"),bins:[{t:T("שטעל אָפּ","Stop"),i:"stop-sign"},{t:T("גיי ווייטער","Go on"),c:"go"}],cards:shuffle(a)};}
const tAny=t=>{const s=t.slice(2);return s==="imp"?tStrong():s==="split"?tSplit():s==="go"?tGo():pick([tFind,tFind,tName])(s);};

/* ------------ binyanim ------------ */
const Bn=b=>C.bin.find(x=>x.id===b);
const bKnown=b=>C.bin.filter(x=>x.id!==b&&LEVOF["b:"+x.id]<=Math.max(LEVOF["b:"+b],33));
function bNew(b){return {k:"bin",ids:["b:"+b],b:Bn(b),x:(C.bp[b]||[]).slice(0,3)};}
function bPick(b){const w=pick(C.bp[b]);return mc({ids:["b:"+b],say:T("וועלכער בנין איז דאָס?","Which binyan is this?"),big:w[0],sub:w[yi()?1:2],sol:he(Bn(b).he)+" · "+esc(mean(Bn(b)))},{he:Bn(b).he,tx:mean(Bn(b))},shuffle(bKnown(b)).slice(0,3).map(x=>({he:x.he,tx:mean(x)})));}
function bForm(b){const m=shuffle(C.bm.filter(r=>r.rows.some(x=>x.b===b)))[0];if(!m)return bPick(b);const r=m.rows.find(x=>x.b===b);
  return mc({ids:["b:"+b],look:"grid",say:T("ווי זאָגט מען „"+r.yi+"“?","How do you say “"+r.en+"”?"),chips:[rtxt(m.sh)],sol:he(r.t)+" · "+esc(T(r.yi,r.en))},{he:r.t},m.rows.filter(x=>x!==r).map(x=>({he:x.t})));}
function bWord(b){const w=pick(C.bp[b]),o=C.bp[b].concat.apply([],bKnown(b).map(x=>C.bp[x.id]||[]));
  return mc({ids:["b:"+b],look:"grid",say:T("וועלכעס וואָרט איז אין דעם בנין?","Which word is in this binyan?"),big:Bn(b).he,sub:mean(Bn(b)),sol:he(w[0])+" · "+esc(w[yi()?1:2])},{he:w[0]},shuffle(o.filter(x=>C.bp[b].indexOf(x)<0)).slice(0,3).map(x=>({he:x[0]})));}
function bBins(b){const o=pick(bKnown(b));if(!o)return bPick(b);const mk=(z,i)=>shuffle(C.bp[z]).slice(0,3).map(x=>({he:x[0],b:i,id:"b:"+z}));
  return {k:"bins",ids:["b:"+b,"b:"+o.id],say:T("צו וועלכן בנין געהערט עס?","Which binyan does it belong to?"),bins:[Bn(b),o].map(x=>({t:x.he,h:1,s:mean(x)})),cards:shuffle(mk(b,0).concat(mk(o.id,1)))};}
const bAny=b=>pick([bPick,bForm,bWord])(b);

/* ------------ pieces of pesukim ------------ */
const pIds=p=>uniq(p.w.filter(w=>w[3]).map(w=>"w:"+w[3]));
const pg=w=>w[yi()?1:2];
/* he fills in the words he knows; the rest stand there in grey */
function pTr(p){
  const know=p.w.map((w,i)=>w[3]?i:-1).filter(i=>i>=0),bank=know.map(i=>pg(p.w[i]));
  const ex=[];shuffle(Object.keys(C.words)).forEach(k=>{const m=mean(Wd(k));if(ex.length<Math.max(2,4-bank.length)&&Wd(k).l<=Math.max(3,S.lv+1)&&bank.indexOf(m)<0&&ex.indexOf(m)<0&&p.w.every(w=>pg(w)!==m)&&m.length<16)ex.push(m);});
  return {k:"poss",ids:pIds(p),say:T("טייטש דעם פסוק","Translate the possuk"),p:p,need:know,bank:shuffle(bank.concat(ex)),sol:he(p.w.map(w=>w[0]).join(" "))+"<br>"+esc(p.w.map(pg).filter(Boolean).join(" · "))};
}
function pOrd(p){const t=p.w.map(w=>w[0]);
  return {k:"build",ids:pIds(p),say:T("שטעל צוזאַמען דעם פסוק","Put the possuk together"),ask:p.w.map(pg).filter(Boolean).join(" · "),ref:p.r,want:t,bank:shuffle(t),he:1,sol:he(t.join(" "))};}
function pFind(p){const a=p.w.map((w,i)=>i).filter(i=>p.w[i][3]&&p.w.filter(z=>pg(z)===pg(p.w[i])).length===1);const i=pick(a);if(i===undefined)return pTr(p);
  return {k:"line",plain:1,ids:["w:"+p.w[i][3]],say:T("וואָס מיינט דאָ „"+pg(p.w[i])+"“? טאַפּ עס אָן","Tap the word that means “"+pg(p.w[i])+"”"),l:[p.r,p.w.map(w=>[w[0],[]])],want:[i],sol:he(p.w[i][0])+" · "+esc(pg(p.w[i]))};}

/* ------------ whole lessons ------------ */
const any=id=>{const v=id.slice(2);return {w:wAny,r:rAny,a:aAny,c:cAny,t:tAny,b:bAny}[id[0]](v);};
const isNew=id=>it(id).k<2;
/* a few things from before, spread through the lesson */
function mixIn(q,L,n){
  const c=Object.keys(S.cr).filter(id=>LEVOF[id]<L),w=weak().filter(id=>LEVOF[id]<L&&c.indexOf(id)<0),a=shuffle(c).slice(0,Math.ceil(n*.7));
  w.slice(0,n-a.length).forEach(x=>a.push(x));
  a.forEach((id,i)=>{const x=any(id);x.back=1;q.splice(Math.min(q.length,3+i*4),0,x);});return q;
}
const ok=q=>q.filter(Boolean);
function lesWords(L){
  const ws=C.levels[L].w,q=[],nw=ws.filter(k=>isNew("w:"+k)),old=ws.filter(k=>nw.indexOf(k)<0);
  nw.forEach((k,i)=>{q.push(wNew(k));if(i>0)q.push((i%2?wMc:wRev)(nw[i-1]));if(i===2)q.push(wMatch(nw.slice(0,3)));});
  if(nw.length)q.push(wRev(nw[nw.length-1]));
  old.forEach(k=>q.push(wAny(k)));
  q.push(wMatch(shuffle(ws)));shuffle(nw).slice(0,3).forEach(k=>q.push(pick([wTf,wMc,wRev])(k)));
  return mixIn(ok(q),L,2);
}
function lesTopic(L){
  const v=C.levels[L],q=[],t=C.teach[L+1];if(t)q.push({k:"teach",ids:[],t:t});
  (v.a||[]).forEach((a,i)=>{q.push(aNew(a),aMean(a),aTap(a));if(i)q.push(aBuild(v.a[i-1]));});
  if(v.a)shuffle(v.a.concat(v.a)).slice(0,5).forEach((a,i)=>q.push((i%2?aWord:aBuild)(a)));
  const rs=v.r||[];rs.forEach((r,i)=>{q.push(rNew(r),i%2?rPick(r):rTap(r));if(i===2)q.push(rMean(rs[0]),rFam(rs[1]));});
  if(rs.length){q.push({k:"match",ids:rs.map(r=>"r:"+r),say:T("וואָס געהערט צוזאַמען?","Tap the pairs"),pairs:rs.map(r=>({id:"r:"+r,a:rtxt(r),b:mean(C.roots[r])}))});shuffle(rs).slice(0,3).forEach(r=>q.push(rTap(r)));}
  if(v.c){const ts=uniq(v.c.map(c=>cp(c).t));ts.forEach(tn=>{const cs=v.c.filter(c=>cp(c).t===tn);q.push(cNew(cs[0]));(tn==="hove"?cs.slice(0,1):cs).forEach((c,i)=>q.push((i%2?cForm:cWW)(c)));});
    q.push(cBins(v.c));shuffle(v.c.filter(c=>cp(c).t!=="hove")).slice(0,4).forEach((c,i)=>q.push((i%2?cWW:cForm)(c)));}
  (v.t||[]).forEach(z=>{const s=z.slice(2);if(SG[s]){q.push(tNew(s),tFind(s));if(s!=="et"){if(v.t.length<5)q.push(tName(s));}else q.push(tFind(s),tFind(s),tFind(s));}
    else if(s==="imp")q.push(tStrong(),tStrong());else if(s==="split")for(let i=0;i<6;i++)q.push(tSplit());else if(s==="go")q.push(tGo(),tStrong(),tGo(),tFind("zk"),tGo());});
  if((v.t||[]).some(z=>SG[z.slice(2)]&&z!=="t_et"))shuffle(v.t).slice(0,2).forEach(z=>q.push(tAny(z)));
  (v.b||[]).forEach(b=>{q.push(bNew(b),bPick(b),bForm(b),bBins(b),bWord(b),bPick(b),bBins(b),bForm(b));});
  if(!q.length||(q.length===1&&t)){
    /* no new subject on this level: a mixed walk through everything so far */
    shuffle(C.levels[L].w).slice(0,4).forEach(k=>q.push(wAny(k)));
    const seen=Object.keys(LEVOF).filter(id=>LEVOF[id]<=L&&id[0]!=="w"),by={};seen.forEach(id=>(by[id[0]]=by[id[0]]||[]).push(id));
    Object.keys(by).forEach(z=>shuffle(by[z]).slice(0,2).forEach(id=>q.push(any(id))));
    q.push(wMatch(shuffle(C.levels[L].w)));C.levels[L].p.slice(0,2).forEach(p=>q.push(pFind(p)));
    if(L<4)shuffle([].concat.apply([],C.levels.slice(0,L+1).map(v=>v.w))).slice(0,4).forEach(k=>q.push(wAny(k)));
  }else shuffle(v.w).slice(0,2).forEach((k,i)=>q.splice(4+i*5,0,wAny(k)));
  /* a full level: take away second questions on the same thing, never the first */
  let r=ok(q);for(let j=r.length-1;j>=0&&r.length>22;j--){const x=r[j];if(["new","teach","root","aff","cell","sign","bin"].indexOf(x.k)<0&&(x.ids||[]).every(id=>r.some((y,n)=>n<j&&y.k!=="sign"&&y.k!=="root"&&(y.ids||[]).indexOf(id)>=0)))r.splice(j,1);}
  return mixIn(r,L,2);
}
function lesPoss(L){
  const q=[],ps=C.levels[L].p,v=C.levels[L];
  ps.forEach((p,i)=>{q.push(pTr(p));q.push(i%2||p.w.length<3?pFind(p):pOrd(p));if(i===1&&topicOf(L).length)q.push(any(pick(topicOf(L))));});
  if(L){const b=pick(C.levels[Math.max(0,L-1-(Math.random()*3|0))].p);q.push(pTr(b));}
  ps.filter(p=>p.w.length>2).slice(0,2).forEach(p=>q.push(pOrd(p)));
  return mixIn(ok(q),L,1);
}
function lesBoss(L,only){
  if(only)return ok(only.map(any));
  let ids=idsOf(L);const seenH={};ids=ids.filter(id=>{if(id[0]==="c"&&/hove/.test(id)){const g=id.slice(0,9);if(seenH[g])return false;seenH[g]=1;}return true;});
  const hard=ids.filter(id=>!known(id)),easy=shuffle(ids.filter(known)),n=Math.min(RULE.boss,Math.max(10,hard.length));
  let a=shuffle(hard).concat(easy).slice(0,n);const q=shuffle(a).map(id=>{let x=any(id);if(x.look==="tf")x=wMc(id.slice(2));return x;});
  C.levels[L].p.slice(0,2).forEach(p=>q.push(pTr(p)));
  shuffle(Object.keys(S.cr).filter(id=>LEVOF[id]<L)).concat(shuffle(ids)).slice(0,Math.max(0,10-q.length)).forEach(id=>q.push(any(id)));return ok(q);
}
/* a test over a stretch of levels, two or three from each */
function lesRange(a,b,n){
  const q=[];const per=Math.max(1,Math.round(n/(b-a+1)));
  for(let L=a;L<=b;L++){const t=topicOf(L).filter(x=>!/hove_[12]/.test(x)),w=idsOf(L).filter(x=>x[0]==="w");
    const s=shuffle(t).slice(0,Math.ceil(per/2)).concat(shuffle(w)).slice(0,per);s.forEach(id=>{let x=any(id);if(x.look==="tf")x=wMc(id.slice(2));q.push(x);});}
  return shuffle(ok(q)).slice(0,n);
}
function lesReview(ids,n){const a=ids.slice(0,n||12),q=a.map(any),w=a.filter(x=>x[0]==="w").map(x=>x.slice(2));if(w.length>=4)q.unshift(wMatch(w.slice(0,5)));return ok(q);}
