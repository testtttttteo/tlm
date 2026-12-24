import json,re
import gente5 as G
import gente10 as G10
from base import grid,stamp,limb,rows
j=lambda o: json.dumps(o,separators=(',',':'))
def pack(f,base,items):
    b=f(*base); o={'q0':b}
    for k,a in items.items(): o[k]={i:x for i,(x,y) in enumerate(zip(f(*a),b)) if x!=y}
    return o
Q=(0,'q'); T=lambda ps:{p+str(f):(f,p) for p in ps for f in(0,1,2) if (p,f)!=('q',0)}
D={'vatrius':pack(G.vatrius,Q,{**T(['q','golpe','x']),'p0':(0,'q',True)}),
   'gaia':pack(G10.gaia,Q,{**T(['q','x']),'p0':(0,'q',True)}),
   'zeal':pack(G.zeal,Q,{**T(['q','x','golpe']),'p0':(0,'q',True)}),
   'kaio':pack(G.kaio,Q,{**T(['q','der','izq','alza']),'p0':(0,'q',True)}),
   'robot':pack(G.robot,Q,T(['q','golpe','alza'])),
   'solo':pack(lambda f,p:G.robot(f,p,False),Q,T(['q'])),
   'enano':pack(G.enano,Q,T(['q','x']))}
out='''// =====================================================================
//  TREELINE — VATRIUS, GAIA, ZEAL, KAIO Y BIPPER, DE NUEVO (Seba 22-12).
//  Sprites generados por src/sprites/gente5.py + exporta5.py. Cada pose
//  guarda solo las filas que cambian respecto de la quieta (q0).
// =====================================================================
const TANDA1_ROWS = {
'''+''.join(f'  {k}: {j(v)},\n' for k,v in D.items())+'''};
const T1_MEMO = {};
function t1(k, pose) {
  const id = k + pose; if (T1_MEMO[id]) return T1_MEMO[id];
  const b = TANDA1_ROWS[k].q0, d = TANDA1_ROWS[k][pose], F = !d || d === b ? b : b.map((r, i) => d[i] || r);
  return (T1_MEMO[id] = grandeDe('t1' + id, F[0].length, F.length, F));
}
'''
open('../render-tanda1.js','w').write(out); print(len(out))
