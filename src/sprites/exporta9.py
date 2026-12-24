import json
import gente9 as G
from exporta5 import pack
j=lambda o: json.dumps(o,separators=(',',':'))
Q=(0,'q'); fix=lambda r:r.replace('z','t'); D={}
for f in G.TODOS:
    n=f.__name__; P={p+str(i):(i,p) for p in('q','golpe','x') for i in(0,1,2) if (p,i)!=('q',0)}
    if n in('buki','anya','clare','henrik'): P['p0']=(0,'p')
    d=pack(f,Q,P); D[n]={k:([fix(r) for r in v] if isinstance(v,list) else {i:fix(r) for i,r in v.items()}) for k,v in d.items()}
CARA={n:[G.PX+round((c[0]+c[2])/2)-10,None] for n,c in G.CARA.items() if n not in('golagore','om','legios','smok','arkion')}
CARA['henrik'][0]=11; CARA['ronin'][0]=12; CARA['anya'][0]=9
for n in CARA:
    CARA[n][1]=next(i for i,r in enumerate(D[n]['q0']) if sum(c!='.' for c in r)>3)-1
out='''// =====================================================================
//  TREELINE — TANDA 4 (Seba 23-12): los 23 que faltaban, desde su sprite
//  exacto, mismo tamaño y mismos agarres. Para volver un héroe a su modelo
//  anterior basta con poner su clave en MODELOS_BASE.
//  Sprites: src/sprites/gente9.py + exporta9.py.
// =====================================================================
Object.assign(TANDA1_ROWS, {
'''+''.join(f'  t4_{k}: {j(v)},\n' for k,v in D.items())+'''});
const T4_CARA = '''+j(CARA)+''', T4_PX = '''+str(G.PX)+''', T4_PY = '''+str(G.PY)+''';
'''+open('t4.js').read()
open('../render-tanda4.js','w').write(out); print(len(out))
