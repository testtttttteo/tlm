import json
import gente8 as G
import gente10 as G10
from exporta5 import pack
from base import CH
j=lambda o: json.dumps(o,separators=(',',':'))
Q=(0,'q'); T=lambda ps:{p+str(f):(f,p) for p in ps for f in(0,1,2) if (p,f)!=('q',0)}
N=['lire','takichi','jurgen','vario','lei','aethar','pippin','bambaa','kazaro','ora','eliza','azka','shai','ann','aldor']
NUEVOS=['vario','pippin','bambaa','fatum']   # V23.4: desde el modelo original
N.append('fatum')
D={n:pack(getattr(G10 if n in NUEVOS else G,n),Q,{**T(['q','golpe','x']),'p0':(0,'q',True)}) for n in N}
def asc(f,p,b=False):   # Lire ascendida: tunica de luz y pelo encendido
    m=str.maketrans({'B':'P','b':'p','c':'q','G':'O','g':'o','l':'y'}); m2=str.maketrans({'y':'q','O':'y','o':'O','G':'y','l':'q'})
    return [r.translate(m2 if y<12 else m) for y,r in enumerate(G.lire(f,p,b))]
D['lireAsc']=pack(asc,Q,{**T(['q','golpe','x']),'p0':(0,'q',True)})
BASTON=["..nn.....",".nn1n....","OOkn1n...","..nnn1n..","..nnnn1nn","...nn.nn.","..mWm....",".mW.Wm...",".mw..W...",".Wmv.m...","..qvv....","..WmW....","...mw....","...Ww....","...mw....","..OyO....","...Ww....","...mw....","...mw....","...Ww....","...mw....","...Ww....","...mw....","...mw....","...Ww....","...ww...."]
# Escala (Seba 23-12): los mapas estan pensados para heroes de 22 a 27 pixeles. Se quitan filas [f] y columnas [c] lejos de la cara
REC={'lire':([5,17,20,25],[13,20]),'takichi':([4,16,21,23],[]),'jurgen':([4,16,21],[20]),'vario':([1,9,17,23,25],[20]),'lei':([3,5,19,22,25],[14,22]),
 'aethar':([4,13,19],[15,27]),'pippin':([4,19,24],[]),'bambaa':([6,22,25],[29]),'kazaro':([4,18,25],[20]),'ora':([5,15,18,21,24],[13,30]),'eliza':([3,20,24,26],[]),
 'azka':([5,14,18,24],[20]),'shai':([5,16,21,24],[]),'ann':([5,15,17,21,25],[]),'aldor':([5,15,21],[20])}
REC.update({n:([],[]) for n in NUEVOS})
def rec(n,d):
    f,c=REC['lire' if n=='lireAsc' else n]; col=lambda r:''.join(x for i,x in enumerate(r) if i not in c); nf=lambda i:i-sum(x<i for x in f)
    return {k:([col(r) for i,r in enumerate(v) if i not in f] if isinstance(v,list) else {nf(i):col(r) for i,r in v.items() if i not in f}) for k,v in d.items()}
D={n:rec(n,d) for n,d in D.items()}
# 'z' es el color del jugador en los retratos: la piel palida se exporta como 't'
fix=lambda r:r.replace('z','t')
D={n:{k:([fix(r) for r in v] if isinstance(v,list) else {i:fix(r) for i,r in v.items()}) for k,v in d.items()} for n,d in D.items()}
BASTON=[r for i,r in enumerate(BASTON) if i not in(13,20,22)]
out='''// =====================================================================
//  TREELINE — TANDA 3 (Seba 23-12): Lire, Takichi, Jürgen, Vario, Lei,
//  Æthar, Pippin, Bambaa, Kazaro, Ora, Eliza, Azka, Shai, Ann y Aldor,
//  sobre su misma base. Sprites: src/sprites/gente7.py, gente8.py y
//  exporta7.py. Cada pose guarda solo las filas que cambian.
// =====================================================================
Object.assign(CHAR, '''+j({('t' if k=='z' else k):CH[k] for k in 'sSzZad'}   )+''');   // pieles claras y pelirrojo
Object.assign(TANDA1_ROWS, {
'''+''.join(f'  {k}: {j(v)},\n' for k,v in D.items())+'''});
const BASTON_BAMBAA = '''+j(BASTON)+''';
const RECORTE_T3 = '''+j(REC)+''';
'''+open('t3.js').read()
open('../render-tanda3.js','w').write(out); print(len(out), {n:len(D[n]['q0']) for n in N}, len(D['lire']['q0'][0]))
