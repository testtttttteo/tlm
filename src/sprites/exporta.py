import json
from bestias import *; from dragon import *; from gente2 import *; from armas import *
def pack(f, poses, extra={}):
    """pose q completa; las demás guardan solo las filas que cambian"""
    base=f(0,'q'); o={'q0':base}
    def dif(r): return {i:x for i,(x,y) in enumerate(zip(r,base)) if x!=y}
    for p in poses:
        for fr in (0,1,2):
            if (p,fr)!=('q',0): o[p+str(fr)]=dif(f(fr,p))
    for k,a in extra.items(): o[k]=dif(f(*a))
    return o
D={
 'beast': pack(beast,['q','zarpa','arriba'],{'p0':(0,'q',True)}),
 'maidas':pack(maidas,['q','x'],{'p0':(0,'q',True)}),
 'monh':pack(monh,['q','x'],{'p0':(0,'q',True)}),
 'biteroi':pack(biteroi,['q','x'],{'p0':(0,'q',True)}),
 'driiar':pack(driiar,['q','x'],{'p0':(0,'q',True)}),
 'neph':pack(neph,['q','golpe']),
}
af={}
for fl in (0,1):
    af[fl]={'q0':ash(0,'q',fl)}
D['ash']=pack(lambda fr,p,b=False:ash(fr,p,0,b),['q','golpe','patada','alza'],{'p0':(0,'q',True)})
D['ashB']=pack(lambda fr,p,b=False:ash(fr,p,1,b),['q','golpe','patada','alza'],{'p0':(0,'q',True)})
Y={f'{fr}{int(r)}{p}':yeti(fr,r,p) for fr in(0,1,2) for r in(False,True) for p in(0,1)}
b=Y['000']; Y={k:(v if k=='000' else {i:x for i,(x,y) in enumerate(zip(v,b)) if x!=y}) for k,v in Y.items()}
DR={f'{f}{int(b)}':dragon(f,b) for f in range(6) for b in (False,True)}
b0=DR['00']; DR={k:(v if k=='00' else {i:x for i,(x,y) in enumerate(zip(v,b0)) if x!=y}) for k,v in DR.items()}
j=lambda o: json.dumps(o,separators=(',',':'))
out='const CLASICOS_ROWS = {\n'+''.join(f'  {k}: {j(v)},\n' for k,v in D.items())+'};\n'
out+='const YETI_ROWS = '+j(Y)+';\n'+'const BOLA_ROWS = '+j([bola(i) for i in range(4)])+';\n'
out+='const CLASICOS_ARMA = '+j({'baston':BASTON,'farol':FAROL,'hala':HALA})+';\n'+'const HALA_ACOSTADA = '+j(HH)+';\n'
out+='const DRAGON_ROWS = '+j(DR)+';\n'
open('datos.js','w').write(out); print(len(out))
