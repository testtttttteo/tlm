# Golpes de Parts: cuerpo sin un brazo + capa del brazo (lienzo 56x46, el cuerpo va en 6,8)
import json
from partes import *
W,H,OX,OY=66,72,8,20
PUNO=["...ccccccc..",".ccBBcBBcBB.","cBcBBcBBcBBb","cBBBBBBBBBBb","BBbBBbBBbBBb","BbbBbbBbbBbb","BBbBBbBBbBbb","bBBbBBbBBbbb",".bbbbbbbbbb.","..bb.bb.bb.."]
CARNE=["..ppppppp.",".pmmmpmmpm","pmmWmmWmmp","mmmWmmWmmW","mmWWmWWmWW","mWmmWmmWmW","mWmmWmmWWW",".WWWWWWWW.","..wWwwWw.."]
def ani(g,x,y,n=6,h_=False):  # brazalete de oro
    for i in range(n):
        for j in range(2):
            X,Y=(x+i,y+j) if h_ else (x+j,y+i)
            if 0<=Y<H and 0<=X<W: g[Y][X]='y' if (i+j)%2 else 'O'
def brazo(tipo,et):
    g=grid(W,H); cx=17+OX; y=OY
    if tipo=='f':      # guantelete
        sx,sy=cx+11,16+y
        if et=='atras': limb(g,sx-1,sy,sx+4,sy-9,5,4.6,AZ,9,sep='b'); ani(g,sx-1,sy-12,8,True); stamp(g,PUNO,sx-5,sy-21)
        if et=='lado':  limb(g,sx+2,sy,sx+11,sy+2,4.8,4.4,AZ,9,sep='b'); ani(g,sx+10,sy-2,8); stamp(g,PUNO,sx+12,sy-3)
        if et=='arriba': limb(g,sx,sy-2,sx-7,sy-22,5,4.2,AZ,9,sep='b'); ani(g,sx-11,sy-25,8,True); stamp(g,PUNO,sx-13,sy-35)
        if et=='abajo': limb(g,sx,sy+1,sx-7,sy+16,5,4.4,AZ,9,sep='b'); ani(g,sx-11,sy+16,8,True); stamp(g,PUNO,sx-13,sy+18)
        if et=='fin':   limb(g,sx+1,sy,sx+6,sy+5,4.8,4.4,AZ,9,sep='b'); ani(g,sx+4,sy+6,8,True); stamp(g,PUNO,sx+3,sy+8)
        d={'atras':0,'fin':1}.get(et,2)
        stamp(g,[".PPPpp.","PPPPppm","PkkpkkW","pkypkym",".pPkpm.",".kpkpk."],cx+8+d,10+y)
    else:              # brazo de carne cosido
        sx,sy=cx-9,18+y
        if et=='atras': limb(g,sx,sy,sx-5,sy-3,4.8,4.2,TAN,3); puntada(g,[(sx-7,k) for k in range(sy-7,sy+1)]); stamp(g,CARNE,sx-15,sy-9)
        if et=='lado':
            limb(g,sx+2,sy+2,sx+31,sy+3,5,4,TAN,3); puntada(g,[(k,sy+1) for k in range(sx+6,sx+27)]); puntada(g,[(sx+30,k) for k in range(sy-1,sy+7)]); stamp(g,CARNE,sx+31,sy-2)
        if et=='arriba': limb(g,sx+1,sy-1,sx+10,sy-23,5,4,TAN,3); puntada(g,[(sx+1+int(k*.4),sy-3-k) for k in range(0,17)]); stamp(g,CARNE,sx+6,sy-33)
        if et=='abajo': limb(g,sx+1,sy+1,sx+9,sy+15,5,4,TAN,3); puntada(g,[(sx+3+int(k*.55),sy+2+k) for k in range(0,12)]); stamp(g,CARNE,sx+5,sy+17)
        if et=='fin':
            limb(g,sx+2,sy+2,sx+17,sy+7,5,4,TAN,3); puntada(g,[(k,sy+2+int((k-sx-4)*.33)) for k in range(sx+6,sx+15)]); stamp(g,CARNE,sx+15,sy+4)
    return rows(g)
def recorta(R):
    ys=[i for i,r in enumerate(R) if r.strip('.')]; xs=[i for r in R for i,c in enumerate(r) if c!='.']
    a,b=min(xs),max(xs)+1; return [a,ys[0],[r[a:b] for r in R[ys[0]:ys[-1]+1]]]
def compone(cuerpo,br,inc):
    g=grid(W,H)
    for y,r in enumerate(cuerpo): stamp(g,[r],OX+(round(inc*(28-y)/28) if y<28 else 0),OY+y)
    b=grid(W,H); stamp(g,[*br],inc if inc<0 else inc,0); return rows(g)
if __name__=='__main__':
    INC={'atras':-3,'lado':4,'arriba':0,'abajo':1,'fin':1}
    sheet([compone(parts('base',0,t),brazo(t,e),INC[e]) for t in 'fb' for e in INC],'p3.png',5,5)
    j=lambda o: json.dumps(o,separators=(',',':'))
    B={t:{e:recorta(brazo(t,e)) for e in INC} for t in 'fb'}
    dif=lambda a,b:{i:x for i,(x,y) in enumerate(zip(a,b)) if x!=y}
    C={'base':parts('base'),'gordo':parts('gordo')}
    K={c+t:dif(parts(c,0,t),C[c]) for c in C for t in 'fb'}
    open('golpes.json','w').write(j([B,K])); print(len(j([B,K])))
