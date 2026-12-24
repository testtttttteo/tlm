import json
import gente6 as G
import trelgon2 as R
from exporta5 import pack
j=lambda o: json.dumps(o,separators=(',',':'))
Q=(0,'q'); T=lambda ps:{p+str(f):(f,p) for p in ps for f in(0,1,2) if (p,f)!=('q',0)}
D={'rin':pack(G.rin,Q,{**T(['q','estocada','saluda']),'p0':(0,'q',True)}),
   'kiro':pack(G.kiro,Q,{**T(['q','golpe','x']),'p0':(0,'q',True)}),
   'tenebris':pack(G.tenebris,Q,T(['q','x'])),
   'trelgon':pack(R.trelgon,Q,T(['q','golpe','alza','raiz'])),
   'trelgon1':pack(lambda f,p:R.escala(R.trelgon(f,p),1.17),Q,{'raiz0':(0,'raiz'),'alza0':(0,'alza')}),
   'trelgon2':pack(lambda f,p:R.escala(R.trelgon(f,p),1.34),Q,{'raiz0':(0,'raiz'),'alza0':(0,'alza')}),
   'trelgon3':pack(R.gig,Q,T(['q','golpe','alza'])),
   'rasho':pack(G.rasho,Q,{**{p+str(f):(f,p) for p in('q','golpe','alza') for f in(0,1) if (p,f)!=('q',0)},'p0':(0,'q',True)}),
   'nubeAtras':pack(lambda f,p:G.nube(0,f),Q,{f'q{f}':(f,'q') for f in(1,2,3)}),
   'nube':pack(lambda f,p:G.nube(1,f),Q,{f'q{f}':(f,'q') for f in(1,2,3)})}
out='''// =====================================================================
//  TREELINE — RIN, RASHO, KIRO, TENEBRIS Y TRELGON (Seba 22-12). Rin es
//  nueva; los otros cuatro mantienen su base. Los sprites salen de
//  src/sprites/gente6.py + exporta6.py y se guardan como en render-tanda1.
// =====================================================================
Object.assign(TANDA1_ROWS, {
'''+''.join(f'  {k}: {j(v)},\n' for k,v in D.items())+'''});
ARMAS_SPR.mazoTroll = { g: [2, 7], S: 45, rows: '''+j(R.MAZO)+''' };
ARMAS_SPR.mazoTrollG = { g: [3, 11], S: 67, rows: '''+j(R.escala(R.MAZO,1.5))+''' };
'''+open('t2.js').read()
open('../render-tanda2.js','w').write(out); print(len(out))
