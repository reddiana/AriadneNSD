# Quartz v5 이전 스파이크(2026-12-10 → atelier/04-spikes/quartz-v5-spike.md)에서 쓴 비교.
# 두 빌드 결과(public/)의 같은 경로 페이지에서 제목 앵커(id)가 v5에서 빠진 것과, 본문(<article> 뒤)의 <br> 수를 센다.
# 쓰는 법: python -I diary/assets/2026-12-10-quartz-v5-compare.py <v4 public> <v5 public>
import re,sys,os,html
v4,v5=sys.argv[1],sys.argv[2]
hid=re.compile(r'<h[1-6][^>]*\sid="([^"]+)"')
sp=re.compile(r'<span id="([^"]+)"')
diffs=[];n=0;br4=br5=0;pages=0
for root,_,fs in os.walk(v4):
  for f in fs:
    if not f.endswith('.html'): continue
    rel=os.path.relpath(os.path.join(root,f),v4)
    p5=os.path.join(v5,rel)
    if not os.path.exists(p5): continue
    a=open(os.path.join(root,f),encoding='utf-8').read(); b=open(p5,encoding='utf-8').read()
    ia=set(hid.findall(a))|set(sp.findall(a)); ib=set(hid.findall(b))|set(sp.findall(b))
    pages+=1; n+=len(ia)
    miss=sorted(ia-ib)
    if miss: diffs.append((rel,miss[:4],len(miss)))
    ca=a.find('<article'); cb=b.find('<article')
    br4+=a[ca:].count('<br'); br5+=b[cb:].count('<br')
print('pages compared',pages,'ids in v4',n,'pages with v4 ids missing in v5',len(diffs))
for d in diffs[:25]: print(d)
print('br in article v4',br4,'v5',br5)
