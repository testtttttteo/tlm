import json
from partes import *
j=lambda o: json.dumps(o,separators=(',',':'))
P={}
for fr in(0,1,2): P[f'base{fr}']=parts('base',fr); P[f'gordo{fr}']=parts('gordo',fr)
for k in('golpe','agacha','flex'): P[k]=parts(k)
b=P['base0']; P={k:(v if k=='base0' else {i:x for i,(x,y) in enumerate(zip(v,b)) if x!=y}) for k,v in P.items()}
def brazo():
    g=grid(12,14); limb(g,5,3,5,8,3.8,3.2,TAN,3); mano(g,1,8,TAN); puntada(g,[(x,7) for x in range(1,9)]); return rows(g)
def guan():
    g=grid(12,14); limb(g,5,3,5,7,4,3.8,AZ,9); stamp(g,["yOyOyOyO"],1,6); guante(g,1,7); return rows(g)
def pierna():
    g=grid(12,14); limb(g,5,2,5,8,3.2,3.2,VE,5); stamp(g,["yOoOoOy","WmWWWWw","wWWWWWww","kwwwwwwk"],2,9); return rows(g)
def torso():
    g=grid(25,20); fur(g,12,9.6,11.2,9.2,GR,7,0.02,tex=0.28)
    stamp(g,["..PPPp.",".PPpPpp","PPpPPpm","PpPPppm",".pPppm.","..pmm.."],2,5); stamp(g,[".DDDDD.","DDIyIDD","DIyyyID","DyyOyyD","DIyyyID","DDyIyDD",".DDDDD."],14,7)
    puntada(g,[(11,y) for y in range(3,17)]); stamp(g,["..RRRRRRRRR..",".ReRRReRRRRr.","rRrRRrRRrRRrr"],6,0)
    for x in range(4,21): g[17][x]='W'
    stamp(g,[".qqq.","qkqkq",".q4q."],10,16); return rows(g)
sheet([brazo(),guan(),pierna(),CAL,torso()],'p2.png',8,5)
N={'q0':neph()}; bb=N['q0']
for p in('q','golpe'):
    for fr in(0,1,2):
        if (p,fr)!=('q',0): N[p+str(fr)]={i:x for i,(x,y) in enumerate(zip(neph(fr,p),bb)) if x!=y}
def frag(rs):
    return rs
R='/home/claude/v210/'
s=open(R+'render-parts.js').read()
i=s.index('const PARTS_POSES'); k=s.index('};',i)+2
s=s[:i]+'const PARTS_FILAS = '+j(P)+';   // r3 (Seba 22-12): cada pose guarda solo las filas que cambian\nconst PARTS_POSES = Object.fromEntries(Object.keys(PARTS_FILAS).map(k => [k, k === \'base0\' ? PARTS_FILAS.base0 : PARTS_FILAS.base0.map((r, i) => PARTS_FILAS[k][i] || r)]));'+s[k:]
i=s.index('const PARTS_PIEZAS'); k=s.index('const PARTS_GANCHO')
s=s[:i]+'const PARTS_PIEZAS = '+j([CAL,brazo(),guan(),pierna()])+';\nconst PARTS_NUCLEO = '+j(torso())+';\n'+s[k:]
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
r("grandeDe('parts2' + k","grandeDe('parts3' + k"); r("grandeDe('partsI_'","grandeDe('partsJ_'")
r("ox = this.gx(z.ox) + dir * 19, oy = this.gy(z.oy) - 4","ox = this.gx(z.ox) + dir * 20, oy = this.gy(z.oy) - 10")
r("ox = this.gx(z.ox) + dir * 3, oy = this.gy(z.oy) - 10","ox = this.gx(z.ox) + dir, oy = this.gy(z.oy) - 10")
r("fy = ly + 26","fy = ly + 18")
r("const k = nuc ? 1.5 : 1.6, w","const k = 1, w")
r("this.bolaPixel(cx, cy - 4, 9, PALETA.oro2)","this.bolaPixel(cx, cy - 7, 14, PALETA.oro2)")
open(R+'render-parts.js','w').write(s)
c=open(R+'render-clasicos.js').read()
import re
m=re.search(r"  neph: \{.*\},\n",c); c=c[:m.start()]+'  neph: '+j(N)+',\n'+c[m.end():]
a="k = 'neph'; eje = 16;"; assert c.count(a)==1; c=c.replace(a,"k = 'neph'; eje = 20;")
a="  // Dragón de Maidas"; assert c.count(a)==1
c=c.replace(a,"""  // Nephilim (Seba 22-12): más grande y con aura de poder — columna de luz, círculo de runas y brasas doradas que suben
  auraNephilim(cx, cy) {
    const g = this.g, T = this.time, late = 0.5 + 0.5 * Math.sin(T * 3), y = Math.round(cy) + 6; cx = Math.round(cx);
    g.fillStyle = PALETA.oro2; for (const [w, al] of [[34, 0.06], [22, 0.08], [10, 0.1]]) { g.globalAlpha = al + 0.04 * late; g.fillRect(cx - (w >> 1), y - 62, w, 62); }
    g.globalAlpha = 0.16 + 0.1 * late; this.bolaPixel(cx, y - 24, 24 + Math.round(late * 2), PALETA.antorcha);
    g.globalAlpha = 0.85; this.ring(cx, y, 21, PALETA.oro1, 0.5, 1); this.ring(cx, y, 25 + Math.round(late * 2), PALETA.oro2, 0.5, 1);
    for (let i = 0; i < 8; i++) { const a = T * 0.8 + i * Math.PI / 4, x = Math.round(cx + Math.cos(a) * 23), yy = Math.round(y + Math.sin(a) * 11); g.fillStyle = PALETA.pergamino2; g.fillRect(x, yy - 1, 1, 3); g.fillRect(x - 1, yy, 3, 1); }
    for (let i = 0; i < 9; i++) { const q = (T * 0.55 + i / 9) % 1, x = cx + Math.round(Math.sin(i * 2.4 + T * 1.5) * (22 - q * 8)); g.globalAlpha = 1 - q; g.fillStyle = i % 3 ? PALETA.oro2 : PALETA.carmesi2; g.fillRect(x, y - Math.round(q * 56), i % 3 ? 1 : 2, 2); }
    g.globalAlpha = this.alphaPj || 1;
  }
"""+a)
open(R+'render-clasicos.js','w').write(c)
q=open(R+'render.js').read()
a="if (p.f2 & 8192) this.alasNephilim(cx, cy - 9 - sube, 1.1, moviendo);"; assert q.count(a)==1
q=q.replace(a,"if (p.f2 & 8192) { this.auraNephilim(cx, cy); this.alasNephilim(cx, cy - 16 - sube, 1.7, moviendo); }")
a=".alto + (p.f2 & 8192 ? 6 : 0)"; assert q.count(a)==1; q=q.replace(a,".alto + (p.f2 & 8192 ? 11 : 0)")
open(R+'render.js','w').write(q)
