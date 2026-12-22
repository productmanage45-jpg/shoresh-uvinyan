"""Give every local file that index.html loads a ?v=<content hash>, so a
browser never mixes a new page with old saved copies of the code or style.
Run before each deploy:  python3 tools/stamp.py"""
import hashlib,re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p=os.path.join(R,'index.html');s=open(p,encoding='utf8').read()
def fix(m):
    a,f=m.group(1),m.group(2)
    fp=os.path.join(R,f)
    if not os.path.isfile(fp):return m.group(0)
    h=hashlib.sha1(open(fp,'rb').read()).hexdigest()[:8]
    return f'{a}="{f}?v={h}"'
s2=re.sub(r'\b(src|href)="((?!https?:|//|#)[^"?]+\.(?:js|css|png|webp))(?:\?v=[0-9a-f]+)?"',fix,s)
open(p,'w',encoding='utf8').write(s2)
print(len(re.findall(r'\?v=',s2)),'files stamped')
