import json,re
import takichi2 as K
from base import grid,rows
j=lambda o: json.dumps(o,separators=(',',':'))
def pack(f,base,items):
    b=f(*base); return {'q0':b,**{k:{i:x for i,(x,y) in enumerate(zip(f(*a),b)) if x!=y} for k,a in items.items()}}
D=pack(K.takichi,(0,'q'),{'q1':(1,'q'),'q2':(2,'q'),'golpe0':(0,'golpe'),'golpe1':(1,'golpe'),'golpe2':(2,'golpe'),'c0':(0,'c'),'x0':(0,'x'),'x1':(1,'x'),'x2':(2,'x'),'p0':(0,'q',True)})
g=grid(12,12); K.cabeza(g,0,0); PU={'q':{'cadera':[17,19],'mano':[24,19],'nudo':[11,6]},'x':{'cadera':[17,19],'mano':[24,19],'nudo':[11,6]},'golpe':{'cadera':[17,19],'mano':[30,15],'nudo':[13,6]},'c':{'cadera':[19,21],'mano':[19,21],'nudo':[11,10]}}
out='''// =====================================================================
//  TREELINE — TAKICHI NINJA (Seba 24-12): el modelo de lola_123 rehecho
//  sobre su misma base: cabeza envuelta, cinta morada, kimono negro,
//  hakama y una sola katana. Se elige en modelos.js (TAKICHI_MODELO).
//  Sprites: src/sprites/takichi2.py + exporta_takichi.py.
// =====================================================================
TANDA1_ROWS.takNinja = '''+j(D)+''';
const TK_CABEZA = '''+j(rows(g))+''';
const TK_PUNTOS = '''+j(PU)+''';   // [columna, fila] sobre el sprite, según la pose
'''+open('tk.js').read()
open('../render-takichi.js','w').write(out); print(len(out))
