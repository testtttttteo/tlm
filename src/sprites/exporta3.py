import json,re
import gente3 as G, gente2 as V, partes as PA, golpes as GO, bestias as BE
from base import sheet,outline,CH
j=lambda o: json.dumps(o,separators=(',',':'))
def pack(f,poses,extra):
    b=f(0,'q'); d=lambda r:{i:x for i,(x,y) in enumerate(zip(r,b)) if x!=y}; o={'q0':b}
    for p in poses:
        for fr in(0,1,2):
            if (p,fr)!=('q',0): o[p+str(fr)]=d(f(fr,p))
    for k,a in extra.items(): o[k]=d(f(*a))
    return o
B={'p0':(0,'q',True)}
D={n:pack(getattr(G,n),['q','x'],B) for n in('monh','biteroi','driiar')}
D['neph']=pack(PA.neph,['q','golpe'],{})
D['ash']=pack(lambda fr,p,b=False:G.ash(fr,p,0,b),['q','golpe','patada','alza'],B)
D['ashB']=pack(lambda fr,p,b=False:G.ash(fr,p,1,b),['q','golpe','patada','alza'],B)
Y={f'{fr}{int(r)}{p}':BE.yeti(fr,r,p) for fr in(0,1,2) for r in(False,True) for p in(0,1)}; y0=Y['000']
Y={k:(v if k=='000' else {i:x for i,(x,y) in enumerate(zip(v,y0)) if x!=y}) for k,v in Y.items()}
R='/home/claude/v210/'; f=R+'render-clasicos.js'; s=open(f).read()
for k,v in D.items():
    m=re.search(r"^  "+k+r": \{.*\},$",s,re.M); assert m,k
    viejo=json.loads(m.group(0)[len(k)+4:-1]); assert set(viejo)==set(v),(k,set(viejo)^set(v)); assert len(viejo['q0'])==len(v['q0']) and len(set(map(len,v['q0'])))==1 and len(viejo['q0'][0])==len(v['q0'][0]),k
    s=s[:m.start()]+f'  {k}: {j(v)},'+s[m.end():]
m=re.search(r"^const YETI_ROWS = .*$",s,re.M); s=s[:m.start()]+'const YETI_ROWS = '+j(Y)+';'+s[m.end():]; open(f,'w').write(s)
P={}
for fr in(0,1,2): P[f'base{fr}']=PA.parts('base',fr); P[f'gordo{fr}']=PA.parts('gordo',fr)
for k in('golpe','agacha','flex'): P[k]=PA.parts(k)
b=P['base0']; P={k:(v if k=='base0' else {i:x for i,(x,y) in enumerate(zip(v,b)) if x!=y}) for k,v in P.items()}
f=R+'render-parts.js'; s=open(f).read()
i=s.index('const PARTS_FILAS = ')+20; k=s.index('};',i)+1
assert set(json.loads(s[i:k]))==set(P); s=s[:i]+j(P)+s[k:]
INC={'atras':-3,'lado':4,'arriba':0,'abajo':1,'fin':1}
BR={t:{e:GO.recorta(GO.brazo(t,e)) for e in INC} for t in 'fb'}
C={'base':PA.parts('base'),'gordo':PA.parts('gordo')}
K={c+t:{i:x for i,(x,y) in enumerate(zip(PA.parts(c,0,t),C[c])) if x!=y} for c in C for t in 'fb'}
i=s.index('const PARTS_BRAZOS'); e=s.index('const partsGolpes'); s=s[:i]+"const PARTS_BRAZOS = "+j(BR)+", PARTS_SIN = "+j(K)+", PARTS_INC = { atras: -3, lado: 4, arriba: 0, abajo: 1, fin: 1 };\n"+s[e:]
# el brazo suelto del Rearmado usa la misma piel
g=PA.grid(12,14); PA.limb(g,5,3,5,8,3.8,3.2,PA.TAN,3); PA.mano(g,1,8,PA.TAN); PA.puntada(g,[(x,7) for x in range(1,9)])
i=s.index('const PARTS_PIEZAS = ')+21; e=s.index(';\n',i); pz=json.loads(s[i:e]); pz[1]=PA.rows(g); s=s[:i]+j(pz)+s[e:]
open(f,'w').write(s)
from golpes import compone,brazo
sheet([PA.parts(),PA.parts('flex'),compone(PA.parts('base',0,'b'),brazo('b','lado'),4),PA.neph(),PA.neph(0,'golpe'),BE.yeti(),BE.yeti(0,True)],'r3.png',5,7)
