#!/usr/bin/env python3
"""Turns the teaching content into js/content.js and js/icons.js.
   base.json   words, roots, verbs and binyanim, taken from the first site
   phrases.txt the pieces of pesukim:  level;consonants;yiddish/...;english/...
   affix.txt   examples for each added letter:  id;pieces;yiddish;english;...
   pics.txt    which picture goes with which word
Run:  python3 build.py path/to/fluent-icons.json"""
import json,re,sys,os
here=os.path.dirname(os.path.abspath(__file__));J=lambda f:json.load(open(os.path.join(here,f),encoding='utf8'))
D=J('base.json');C=json.load(open(os.path.join(here,'../../chumash.json'),encoding='utf8'))
con=lambda s:re.sub(r'[^א-ת]','',s)
nk=lambda s:re.sub('[\u05bd\u05be]','',s)
# ---------- words
words={};order=[];bycon={}
pics=dict(l.split() for l in open(os.path.join(here,'pics.txt')) if l.strip())
clean=lambda s:s.replace('\\',' / ').replace('\u200e','')
fix=J('fix.json') if os.path.exists(os.path.join(here,'fix.json')) else {}
for i,l in enumerate(D['vs']):
    ks=[]
    for w in l:
        o={'t':w['t'],'y':clean(w['yi']),'e':clean(w['en']),'l':i+1}
        o.update(fix.get(w['k'],{}))
        if w['k'] in pics:o['p']=pics[w['k']]
        words[w['k']]=o;ks.append(w['k']);bycon.setdefault(con(w['t']),[]).append(w['k'])
    order.append(ks)
# ---------- phrases
idx={}
TR=json.load(open(os.path.join(here,'../../trop.json'),encoding='utf8'))
def heb(n):
    if n in(15,16):return 'ט'+'וז'[n-15]
    s=''
    for v,l in((100,'ק'),(90,'צ'),(80,'פ'),(70,'ע'),(60,'ס'),(50,'נ'),(40,'מ'),(30,'ל'),(20,'כ'),(10,'י')):
        while n>=v:s+=l;n-=v
    return s+(' אבגדהוזחט'[n] if n else '')
for pi,p in enumerate(C['p']):
    for vi,v in enumerate(p['v']):
        at=TR[pi][vi][0].split('.')
        idx.setdefault(None,[]).append(([con(t[0]) for t in v[1]],[nk(t[0]) for t in v[1]],p['p']+' '+heb(int(at[1]))+':'+heb(int(at[2]))))
def find(q):
    n=len(q)
    for c,t,r in idx[None]:
        for a in range(len(c)-n+1):
            if c[a:a+n]==q:return t[a:a+n],r,(a==0 and n==len(c))
    return None
bad=0;ph=[[] for _ in range(50)]
PRE={'ו':'s_vav_hib','ה':'s_hey_yed','ב':'s_bet','ל':'s_lamed','מ':'s_mem','כ':'s_kaf'}
for ln in open(os.path.join(here,'phrases.txt'),encoding='utf8'):
    ln=ln.rstrip('\n')
    if not ln:continue
    # a piece written with ! brings its own nekudos and its place
    L,h,y,e,*own=ln.split(';');L=int(L);hand=h[0]=='!';h=h.lstrip('!');q=[con(x) for x in h.split()];y=y.split('/');e=e.split('/')
    if not(len(q)==len(y)==len(e)):print('COUNT',ln);bad+=1;continue
    f=(h.split(),own[0],False) if hand else find(q)
    if not f:print('NOTFOUND',ln);bad+=1;continue
    ws=[]
    for t,yy,ee,c in zip(f[0],y,e,q):
        k=None
        for kk in bycon.get(c,[]):
            if words[kk]['l']<=L:k=kk
        if not k and L>=9 and c[0] in PRE:
            b=c[1:]
            if c[0] in 'מכ' and L<10:b=''
            for kk in bycon.get(b,[]):
                if words[kk]['l']<=L:k=kk
        if not k and L>=9 and len(c)>3 and c[0]=='ו' and c[1] in 'הבל':
            for kk in bycon.get(c[2:],[]):
                if words[kk]['l']<=L:k=kk
        if not k:
            # the same word spelled without its ו or י
            sq=lambda x:re.sub('[וי]','',x)
            for kk,w in words.items():
                x=con(w['t'])
                if w['l']<=L and len(sq(x))>2 and (sq(x)==sq(c) or (L>=10 and c[0] in PRE and sq(x)==sq(c[1:]))):k=kk
        if c=='ימים' and 'yomw' in words:k='yomw'
        if not k and L>=12 and c not in('אדמת','ושערה','שערה'):
            # a word he knows with an ending on it: אֲמָתְךָ is אָמָה
            fin=str.maketrans('ךםןףץ','כמנפצ')
            for b in ([c,c[1:]] if c[0] in PRE else [c]):
                for su in ('יכם','יהם','ינו','כם','הם','נו','יך','יו','ים','ות','ך','ו','י','ה','ם','ת',''):
                    if su and not b.endswith(su) or k:continue
                    st=(b[:-len(su)] if su else b).translate(fin)
                    for kk,w in words.items():
                        x=con(w['t']).translate(fin);x2=x[:-1] if x.endswith('ה') and len(x)>3 or x=='אמה' else x
                        if w['l']<=L and st in (x,x2) and (len(st)>2 or st in('אמ','יד','שמ','עמ','בנ','אח','אב')):k=kk
            if k:print('  ending',L,t,ee,'->',words[k]['e'])
        ws.append([t,yy,ee,k] if yy!='·' else [t,'','',None])
    ph[L-1].append({'r':f[1],'w':ws})
# ---------- letters that are added
aff={}
meta={a['id']:a for a in D['affix']};meta['s_vav_hipuch']={'t':'וַ','yi':'און, און עס דרייט זיך איבער','en':'and, and it flips','g':'pre'}
for ln in open(os.path.join(here,'affix.txt'),encoding='utf8'):
    p=ln.rstrip('\n').split(';');m=meta[p[0]];ex=[]
    for i in range(1,len(p),3):
        ex.append([p[i].split('|'),p[i+1].split('|'),p[i+2].split('|')])
    aff[p[0]]={'t':m['t'],'y':m['yi'],'e':m['en'],'g':'pre' if m['g']=='pre' else 'suf','x':ex}
aff['af_pre_shin'].update(y='וואָס')
# ---------- roots
roots={}
for s in D['sh']:
    for r in s['roots']:
        x=[];seen=set()
        for w in D['W'].values():
            if w.get('sh')!=r:continue
            c=con(w['t'])
            if c in seen or re.search('אלקי|אלהי',c):continue
            seen.add(c);x.append([nk(w['t']),clean(w.get('tt') or w.get('yi') or ''),clean(w.get('te') or w.get('en') or ''),w['r']])
        roots[r]={'y':D['rm'][r][0],'e':D['rm'][r][1],'x':x}
# ---------- stop signs
HN=re.compile('יהוה|אלהי|שדי|אלוה|יה$')
tl=[]
for ref,ws in J('trop-lines.json'):
    t=[re.sub(r',\d+,[a-z.]*(,\d+)?','',w[0]) for w in ws]
    if any(HN.search(con(x)) for x in t) or any(w[1] is None or w[2] for w in ws):continue
    ids=[w[1] for w in ws]
    if not any('et' in i for i in ids):continue
    tl.append([ref,[[a,b] for a,b in zip(t,ids)]])
need=['sg','zk','zg','tp','rv','zr','pa','ys','tv','gr','gs','pz','tg','lg'];pick=[];cnt={n:0 for n in need}
for x in sorted(tl,key=lambda x:len(x[1])):
    if len(x[1])<5:continue
    have={i for w in x[1] for i in w[1]}&set(need)
    if any(cnt[h]<7 for h in have-{'tp','zk'}) or (len(pick)<30):
        pick.append(x)
        for h in have:cnt[h]+=1
print('trop',len(pick),cnt)
# ---------- binyanim
bp={}
for b in D['bpool']:
    if b.get('yi') and b.get('en'):bp.setdefault(b['b'],[]).append([b['t'],clean(b['yi']),clean(b['en']),b['sh']])
bp={k:v[:26] for k,v in bp.items()}
print({k:len(v) for k,v in bp.items()})
bn=[{'id':b['id'],'he':b['he'],'a':b['avar'],'h':b['hove'],'f':b['asid'],'y':b['fyi'],'e':b['efyi']} for b in D['bin']]
level=[]
for i,ids in enumerate(D['levels']):
    o={'w':order[i]}
    o['r']=[x[2:] for x in ids if x.startswith('r_')]
    o['a']=[x for x in ids if x.startswith('af_') or x.startswith('s_')]
    o['c']=[x for x in ids if x.startswith('c_')]
    o['t']=[x for x in ids if x.startswith('t_')]
    o['b']=[x[2:] for x in ids if x.startswith('b_')]
    o['p']=ph[i]
    level.append({k:v for k,v in o.items() if v})
out={'words':words,'levels':level,'aff':aff,'roots':roots,'verbs':[{'y':v['yi'],'e':v['en'],'sh':v['sh'],'f':v['f']} for v in D['verbs']],
 'teach':D['teach'],'trop':pick,'bin':bn,'bp':bp,'bm':D['bmean']}
js='/* Made by src/build.py. Change the files in src, not this one. */\nconst C='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open(os.path.join(here,'../js/content.js'),'w',encoding='utf8').write(js)
for i,l in enumerate(ph):
    for p in l:
        if not any(w[3] for w in p['w']):print('NOKNOWN',i+1,p)
print('content',len(js),'phrases',[len(x) for x in ph],'bad',bad)
if len(sys.argv)>1:
    I=json.load(open(sys.argv[1]));ic=I['icons'];al=I.get('aliases',{})
    want=set(pics.values())|set(open(os.path.join(here,'ui-icons.txt')).read().split())
    o={}
    for n in sorted(want):
        k=n if n in ic else al.get(n,{}).get('parent')
        if k not in ic:print('NOICON',n);continue
        b=ic[k]['body']
        # give every gradient or clip its own name
        for g in set(re.findall(r'id="([^"]+)"',b)):b=b.replace('"%s"'%g,'"%s-%s"'%(n,g)).replace('#%s)'%g,'#%s-%s)'%(n,g))
        o[n]=b
    s='/* Fluent Emoji by Microsoft, MIT licence. Made by src/build.py. */\nconst ICONS='+json.dumps(o,separators=(',',':'))+';\n'
    open(os.path.join(here,'../js/icons.js'),'w').write(s);print('icons',len(o),len(s),'grid',I.get('width'),I.get('height'))
