# Builds trop.json: the Leningrad Codex's trop marks (openscriptures/morphhb, public domain),
# matched to every posuk in chumash.json letter for letter and word for word.
# Run from a folder holding a clone of https://github.com/openscriptures/morphhb .
import json,re,collections
import xml.etree.ElementTree as ET
d=json.load(open('chumash.json'))
BOOK={'בראשית':'Gen','שמות':'Exod','ויקרא':'Lev','במדבר':'Num','דברים':'Deut'}
NS='{http://www.bibletechnologies.net/2003/OSIS/namespace}'
order={};text={}
for bk in set(BOOK.values()):
    t=ET.parse(f'morphhb/wlc/{bk}.xml');lst=[]
    for v in t.iter(NS+'verse'):
        ws=[w.text for w in v.iter(NS+'w')]
        # keep paseq / sof pasuq that sit in <seg> after words
        segs=[(s.get('type'),s.text) for s in v.iter(NS+'seg')]
        lst.append(v.get('osisID'));text[v.get('osisID')]=(ws,v)
    order[bk]=lst
cons=lambda s:re.sub('[^\u05D0-\u05EA]','',s)
def flat(osis):
    ws,v=text[osis];out=[]
    # walk children in order to attach paseq (U+05C0) to the preceding word
    for el in v:
        tag=el.tag.replace(NS,'')
        if tag=='w':
            ps=el.text.split('\u05BE')
            for k,part in enumerate(ps):
                if cons(part):out.append(part+('\u05BE' if k<len(ps)-1 else ''))
        elif tag=='seg' and el.text and '\u05C0' in el.text and out: out[-1]+='\u05C0'
        elif tag=='seg' and el.get('type')=='x-maqqef' and out: out[-1]+='\u05BE'
        elif tag=='note':
            for w in el.iter(NS+'w'):
                for part in (w.text or '').split('\u05BE'):
                    if cons(part):out.append(part)
    return out
ACC=lambda c:('\u0591'<=c<='\u05AF') or c=='\u05C0'
res=[];stats=collections.Counter();u598=[]
for ci,ch in enumerate(d['p']):
    bk=BOOK[ch['b']];L=order[bk];vs=ch['v']
    pos={o:i for i,o in enumerate(L)}
    byText={}
    for o in L: byText.setdefault(cons(''.join(flat(o))),[]).append(o)
    cv=[];prev=-1
    for j,vv in enumerate(vs):
        cands=byText.get(''.join(cons(t[0]) for t in vv[1]),[])
        if not cands: stats['missing']+=1;cv.append(None);continue
        after=[c for c in cands if pos[c]>prev]
        osis=(after or cands)[0]
        if len(cands)>1: stats['ambiguous_resolved_by_order']+=1
        if not after: stats['order_break']+=1
        prev=pos[osis];fw=flat(osis);toks=vv[1]
        assert [cons(x) for x in fw]==[cons(t[0]) for t in toks],(osis)
        row=[]
        for x in fw:
            li=-1;m=[]
            for c in x:
                if '\u05D0'<=c<='\u05EA': li+=1
                elif ACC(c): m.append(f"{ord(c):X}:{li}")
                if c=='\u0598': u598.append(osis)
            v=','.join(m) if (m or re.search('[\u05B0-\u05BC]',x)) else 'K'
            if x.endswith('\u05BE'): v+='~'
            row.append(v)
        cv.append([osis,row])
    res.append(cv)
print(stats, 'U+0598 at', u598)
json.dump(res,open('trop.json','w'),ensure_ascii=False,separators=(',',':'))
import os;print('size',os.path.getsize('trop.json'))
