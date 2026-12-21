# Second step: keeps only words that visibly show their binyan's sign.
import json,unicodedata,random,re,collections
by=json.load(open('found.json'))
def letters(t):
    L=[]
    for c in unicodedata.normalize('NFD',t):
        if '\u05D0'<=c<='\u05EA': L.append([c,''])
        elif L: L[-1][1]+=c
    return L
FIN={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'}
base=lambda c:FIN.get(c,c)
def rootpos(L,R):
    # rightmost-consistent: find R0,R1,R2 in order, R2 searched last-first
    R=[base(r[0]) for r in R]
    for i in range(len(L)):
        if base(L[i][0])!=R[0]: continue
        for j in range(i+1,len(L)):
            if base(L[j][0])!=R[1]: continue
            for k in range(j+1,len(L)):
                if base(L[k][0])==R[2]: return i,j,k
    return None
DAG='\u05BC'
def ok(x):
    L=letters(x['t']);R=x['sh'].split('-');p=rootpos(L,R)
    if not p: return False
    i,j,k=p;b=x['b']
    if b in('פיעל','פועל','התפעל') and DAG not in L[j][1]: return False
    if b=='פועל' and not ('\u05BB' in L[i][1] or (i+1<len(L) and L[i+1][0]=='ו' and DAG in L[i+1][1])): return False
    if b=='התפעל' and not ((i>0 and L[i-1][0]=='ת' and '\u05B0' in L[i-1][1]) or (i+1<len(L) and L[i+1][0] in 'תטד' and i+1<j)): return False
    if b=='נפעל':
        if not ((i>0 and L[i-1][0]=='נ') or DAG in L[i][1]): return False
    if b=='הפעיל':
        if not ((j+1<k and L[j+1][0]=='י') or (i>0 and '\u05B7' in L[i-1][1])): return False
        if i==0: return False
    if b=='הופעל':
        if not (i>0 and ('\u05BB' in L[i-1][1] or '\u05B8' in L[i-1][1] or L[i-1][0]=='ו')): return False
    if b=='קל':
        if i>0 and L[i-1][0] in 'הנמ' and i==1: return False   # looks like a prefix-binyan
        if DAG in L[j][1]: return False
    return True
random.seed(21)
out=[];rep=collections.Counter()
CAP={'קל':40,'פיעל':40,'הפעיל':40,'נפעל':40,'התפעל':30,'פועל':30,'הופעל':30}
for b,l in by.items():
    good=[x for x in l if ok(x)]
    random.shuffle(good);per=collections.Counter();pick=[]
    for x in good:
        if per[x['sh']]>=2: continue
        per[x['sh']]+=1;pick.append(x)
        if len(pick)>=CAP[b]: break
    rep[b]=(len(l),len(good),len(pick));out+=pick
print(rep)
json.dump(out,open('picked.json','w'),ensure_ascii=False)
for b in CAP:
    print(b,' '.join(x['t'] for x in out if x['b']==b)[:400])
