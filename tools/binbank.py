# Builds the binyan bank (BPOOL_X in js/data/lists.js) from the Open Scriptures
# Hebrew Bible morphology (Leningrad Codex) and the Strong's lexicon (HebrewLexicon).
import json,re,collections,random,unicodedata
import xml.etree.ElementTree as ET
d=json.load(open('/home/claude/repo/chumash.json'))
BOOK={'בראשית':'Gen','שמות':'Exod','ויקרא':'Lev','במדבר':'Num','דברים':'Deut'}
NS='{http://www.bibletechnologies.net/2003/OSIS/namespace}'
cons=lambda s:re.sub('[^\u05D0-\u05EA]','',s)
# Strong's: verb lemma -> consonants with shin/sin dot
S={}
for e in ET.parse('/home/claude/lex/HebrewLexicon/HebrewStrong.xml').getroot().iter():
    if e.tag.endswith('entry'):
        w=[x for x in e if x.tag.endswith('w')]
        if w and w[0].get('pos')=='v': S[e.get('id')]=w[0].text
def root_of(lem):
    L=[];txt=unicodedata.normalize('NFD',lem)
    for c in txt:
        if '\u05D0'<=c<='\u05EA':L.append(c)
        elif c in '\u05C1\u05C2' and L and L[-1]=='ש':L[-1]+=c
    return L
order={};text={}
for bk in set(BOOK.values()):
    t=ET.parse(f'/home/claude/trop/morphhb/wlc/{bk}.xml');lst=[]
    for v in t.iter(NS+'verse'):
        lst.append(v.get('osisID'));text[v.get('osisID')]=v
    order[bk]=lst
def words(osis):
    out=[]
    for el in text[osis]:
        if el.tag==NS+'w':
            ps=[p for p in el.text.split('\u05BE') if cons(p)]
            for k,p in enumerate(ps): out.append((p,el if len(ps)==1 else None))
        elif el.tag==NS+'note':
            for w in el.iter(NS+'w'):
                for p in (w.text or '').split('\u05BE'):
                    if cons(p): out.append((p,None))
    return out
STEM={'q':'קל','N':'נפעל','p':'פיעל','P':'פועל','h':'הפעיל','H':'הופעל','t':'התפעל'}
WEAK=set('אהוינחער')
found=[];stats=collections.Counter()
for ch in d['p']:
    bk=BOOK[ch['b']];L=order[bk];pos={o:i for i,o in enumerate(L)}
    byText={}
    for o in L: byText.setdefault(cons(''.join(p for p,_ in words(o))),[]).append(o)
    prev=-1
    for vv in ch['v']:
        cands=byText.get(''.join(cons(t[0]) for t in vv[1]),[])
        if not cands: continue
        after=[c for c in cands if pos[c]>prev];osis=(after or cands)[0];prev=pos[osis]
        ws=words(osis)
        if len(ws)!=len(vv[1]): continue
        for (p,el),tok in zip(ws,vv[1]):
            if el is None: continue
            morph=el.get('morph','');lem=el.get('lemma','')
            segs=morph[1:].split('/');lems=lem.split('/')
            vi=[i for i,s in enumerate(segs) if s.startswith('V')]
            if len(vi)!=1: continue
            s=segs[vi[0]];stem=s[1]
            if stem not in STEM: stats['stem_other']+=1;continue
            ln=[x for x in lems if re.match(r'\d',x)]
            if len(ln)!=1: continue
            sid='H'+re.match(r'\d+',ln[0]).group()
            if sid not in S: continue
            R=root_of(S[sid])
            if len(R)!=3: stats['not3']+=1;continue
            a,m,z=R[0][0],R[1][0],R[2][0]
            GUT=set('אהחער')
            bad= a in 'ינו' or m in 'וי' or z in 'ה' or a=='ה'
            b0=STEM[stem]
            if b0 in ('פיעל','פועל','התפעל') and m in GUT: bad=True
            if b0=='נפעל' and a in GUT: bad=True
            if b0 in ('הפעיל','הופעל') and a in GUT: bad=True
            if bad: stats['weak']+=1;continue
            if R[1][0]==R[2][0]: continue  # doubled roots
            # verbal suffix forms keep; infinitive/participle keep
            found.append({'t':tok[0],'b':STEM[stem],'sh':'-'.join(R),'osis':osis,'m':s})
print(stats,len(found))
by=collections.defaultdict(list)
seen=set()
for f in found:
    k=unicodedata.normalize('NFC',f['t'])
    if k in seen: continue
    seen.add(k);by[f['b']].append(f)
for b,l in by.items(): print(b,len(l),len({x['sh'] for x in l}))
json.dump(by,open('/home/claude/bin/found.json','w'),ensure_ascii=False,indent=0)
