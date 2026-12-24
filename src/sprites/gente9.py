"""Tanda 4 (Seba 23-12): los 23 que faltaban, desde su sprite exacto. PX/PY = margen para que las poses puedan salir del lienzo."""
import json
from base import *
import gente7
CH['s'],CH['S'],CH['z'],CH['Z']='#f0c39c','#c98862','#fbe2cb','#dba98f'
B=json.load(open('filas.json')); PX,PY=9,6
OSC={'P':'p','p':'m','q':'4','4':'3','3':'2','2':'1','1':'n','n':'n','W':'w','m':'W','w':'w','G':'g','l':'G','g':'g','R':'r','e':'R','r':'r','B':'b','c':'B','b':'b','F':'E','H':'F','E':'E','D':'A','I':'D','A':'A','O':'o','y':'O','o':'w','f':'R','J':'j','u':'J','j':'j','M':'N','h':'M','N':'N','v':'I','s':'S','S':'W','z':'Z','Z':'S'}
CLA={'n':'1','1':'2','2':'3','3':'4','4':'q','P':'q','p':'P','m':'p','W':'m','w':'W','R':'e','r':'R','G':'l','g':'G','B':'c','b':'B','F':'H','E':'F','D':'I','A':'D','O':'y','o':'O','J':'u','j':'J','s':'z','S':'s','I':'v'}
N4=((1,0),(-1,0),(0,1),(0,-1))
def limpia(n,fr=0,cara=None,q=None,suave=True,piel=None,semilla=1):
    """quita el borde negro exterior, suaviza las lineas negras de adentro y da volumen a las zonas planas"""
    R=[list(r) for r in (q or B[n][fr])]; H,W=len(R),len(R[0]); at=lambda y,x:R[y][x] if 0<=y<H and 0<=x<W else '.'
    fuera=[(y,x) for y in range(H) for x in range(W) if R[y][x]=='k' and any(at(y+j,x+i)=='.' for i,j in N4)]
    for y,x in fuera: R[y][x]='.'
    en=lambda y,x: cara and cara[0]<=x<=cara[2] and cara[1]<=y<=cara[3]
    if piel:
        for y in range(H):
            for x in range(W):
                if R[y][x] in piel and (len(piel)<9): R[y][x]=piel[R[y][x]]
    if suave:
        C=[r[:] for r in R]
        for y in range(H):
            for x in range(W):
                if C[y][x]=='k' and not en(y,x):
                    v=[C[y+j][x+i] for i,j in N4 if 0<=y+j<H and 0<=x+i<W and C[y+j][x+i] not in '.k']
                    if v: c=max(sorted(set(v)),key=v.count); R[y][x]=OSC.get(c,'n') if OSC.get(c)!=c else 'k'
    # volumen
    C=[r[:] for r in R]; vis=set()
    for y in range(H):
        for x in range(W):
            c=C[y][x]
            if (y,x) in vis or c in '.k' : continue
            pila=[(y,x)]; reg=[]; vis.add((y,x))
            while pila:
                a,b=pila.pop(); reg.append((a,b))
                for i,j in N4:
                    yy,xx=a+j,b+i
                    if 0<=yy<H and 0<=xx<W and (yy,xx) not in vis and C[yy][xx]==c: vis.add((yy,xx)); pila.append((yy,xx))
            if len(reg)<7: continue
            S=set(reg)
            for a,b in reg:
                if en(a,b): continue
                izq=(a,b-1) not in S; arr=(a-1,b) not in S; der=(a,b+1) not in S; aba=(a+1,b) not in S
                if (arr and izq) or (arr and h(b,a,semilla)>.45): R[a][b]=CLA.get(c,c)
                elif (der and aba) or (aba and h(b,a,semilla+2)>.4) or (der and h(b,a,semilla+4)>.55): R[a][b]=OSC.get(c,c)
                elif h(b,a//2,semilla+6)>.9: R[a][b]=CLA.get(c,c)
                elif h(b,a//2,semilla+8)>.9: R[a][b]=OSC.get(c,c)
    return [''.join(r) for r in R]
def lienzo(R):
    g=grid(len(R[0])+2*PX,len(R)+PY); stamp(g,R,PX,PY); return g
class L:
    """lienzo con coordenadas del sprite base"""
    def __init__(s,R): s.g=lienzo(R); s.W=len(R[0]); s.H=len(R)
    def st(s,r,x,y): stamp(s.g,r,x+PX,y+PY); return s
    def bajo(s,r,x,y):   # estampa solo donde esta vacio (queda por detras)
        for j,q in enumerate(r):
            for i,c in enumerate(q):
                yy,xx=y+PY+j,x+PX+i
                if c!='.' and 0<=yy<len(s.g) and 0<=xx<len(s.g[0]) and s.g[yy][xx]=='.': s.g[yy][xx]=c
        return s
    def borra(s,x0,y0,x1,y1):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1): s.g[y+PY][x+PX]='.'
        return s
    def brazo(s,x0,y0,x1,y1,ramp,r=1.7,r1=1.4,seed=2): limb(s.g,x0+PX,y0+PY,x1+PX,y1+PY,r,r1,ramp,seed,tex=0); return s
    def cambia(s,m,x0=0,y0=0,x1=99,y1=99):
        for y in range(y0,min(y1,s.H-1)+1):
            for x in range(x0,min(x1,s.W-1)+1): s.g[y+PY][x+PX]=m.get(s.g[y+PY][x+PX],s.g[y+PY][x+PX])
        return s
    def abre(s,y0,k,c=None):
        """estocada: de la cintura para abajo las piernas (o la tela) se abren"""
        c=s.W//2 if c is None else c; n=s.H-1-y0
        for y in range(y0,s.H):
            d=round(k*(y-y0+1)/(n+1)); r=s.g[y+PY]; a=r[:c+PX]; b=r[c+PX:]
            if d: s.g[y+PY]=(a[d:]+['.']*d)+(['.']*d+b)[:len(b)]
            # une el hueco con lo que habia
            if d and y<y0+max(2,n//3):
                for x in range(c+PX-d,c+PX+d):
                    if s.g[y+PY][x]=='.': s.g[y+PY][x]=OSC.get(r[c+PX] if r[c+PX]!='.' else r[c+PX-1],'n') if (r[c+PX]!='.' or r[c+PX-1]!='.') else '.'
        return s
    def inclina(s,k,hasta):
        for y in range(hasta):
            d=round(k*(hasta-y)/hasta); r=s.g[y+PY]
            if d>0: s.g[y+PY]=['.']*d+r[:-d]
        return s
    def mueve(s,x0,y0,x1,y1,dx,dy):
        t=[s.g[y+PY][x0+PX:x1+PX+1] for y in range(y0,y1+1)]; s.borra(x0,y0,x1,y1); return s.st([''.join(r) for r in t],x0+dx,y0+dy)
    def linea(s,pts,c,c2=None):
        for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
            n=max(abs(x1-x0),abs(y1-y0),1)
            for i in range(n+1):
                x,y=round(x0+(x1-x0)*i/n)+PX,round(y0+(y1-y0)*i/n)+PY
                if 0<=y<len(s.g) and 0<=x<len(s.g[0]): s.g[y][x]=c
        if c2:
            for x,y in pts: s.st([c2],x,y)
        return s
    def fin(s): return rows(s.g)
CARA={'nigromante':(9,4,17,13),'aracnida':(9,6,14,12),'zinro':(7,6,16,10),'juice':(6,4,14,11),'zeek':(3,7,14,13),'nymora':(11,7,18,12),'miller':(6,8,13,12),'ton':(6,5,17,12),'arkion':(8,6,16,9),
 'ikik':(9,5,19,10),'hamsa':(7,5,15,10),'ronin':(12,6,18,10),'henrik':(11,7,18,12),'buki':(3,9,14,16),'anya':(9,5,17,11),'clare':(9,6,17,11),'maya':(4,6,15,13),'om':(9,9,15,15),'reuk':(8,5,14,10),'hazak':(5,6,11,10),'smok':(9,3,18,6)}
PALIDA={'P':'z','p':'Z'}; ROSADA={'P':'s','p':'S'}
PIEL={'reuk':PALIDA,'miller':PALIDA,'ronin':PALIDA,'maya':PALIDA,'anya':PALIDA,'clare':PALIDA,'henrik':ROSADA,'ton':ROSADA}
def base(n,fr=0,q=None):
    if n=='smok': fr=fr%2
    c,p=CARA.get(n),PIEL.get(n); a=limpia(n,0,c,q,piel=p)
    if fr:
        b=limpia(n,fr,c,piel=p); a=[b[y] if B[n][fr][y]!=B[n][0][y] else a[y] for y in range(len(a))]
    return L(a)
def nigromante(fr,p):
    s=base('nigromante',fr)
    if p=='golpe': s.abre(18,2).inclina(1,18)
    if p=='x':
        s.borra(0,9,3,17).brazo(5,11,1,4,['k','n','n','1'],2.2,2.6).st([".qq.","qPqq","4qP.",".4q."],-1,-1).st(["..u..",".uJu.","..J.."],-1,-5).abre(18,1).st(["u"],11,6).st(["kkk"],13,9)
    return s.fin()
def aracnida(fr,p):
    s=base('aracnida',fr)
    if p=='golpe':
        s.borra(18,0,23,17)
        for y,a in((9,3),(11,8),(13,13),(15,18)): s.linea([(17,y),(22,a-2),(29,a+1)],'D','I')
        s.abre(20,2)
    if p=='x':
        s.borra(18,0,23,17).borra(0,0,4,17)
        for y,a,l in((8,-4,5),(10,1,8),(12,8,9),(14,15,8)):
            s.linea([(17,y),(19+l//3,a),(18+l,a+4)],'D','I'); s.linea([(6,y),(4-l//3,a),(5-l,a+4)],'D','I')
        s.abre(20,1)
    return s.fin()
def golagore(fr,p):
    s=base('golagore',fr)
    if p=='golpe': s.abre(21,3)
    if p=='x':
        s.abre(21,2).bajo(["..f..","..y..",".fyf.",".fqf."],11,-4).bajo(["..f..","..y..",".fyf.",".fqf."],17,-4).bajo([".f.","fyf","fyf"],3,0).bajo([".f.","fyf","fyf"],25,0)
        s.st(["yyqqqyy"],12,7).st([".f.y.f.","fyqqqyf",".yqqqy.","fyqqqyf",".f.y.f."],12,10)
    return s.fin()
def smok(fr,p):
    s=base('smok',fr); R=['k','n','n','1']
    if p=='golpe': s.borra(20,9,24,20).brazo(18,11,27,10,R,2.8,2.4).brazo(27,10,28,10,R,2.8,2.8).st(["1n","n.","1n","k.","nn"],30,8).inclina(1,8)
    if p=='x':
        s.borra(20,9,24,20).borra(0,9,4,20)
        s.brazo(18,10,24,1,R,2.8,2.3).brazo(24,0,25,-1,R,2.7,2.7).st(["n.n.1","nn1nn"],23,-5).brazo(6,10,0,1,R,2.8,2.3).brazo(0,0,-1,-1,R,2.7,2.7).st(["1.n.n","nn1nn"],-3,-5)
    return s.fin()
def zinro(fr,p):
    s=base('zinro',fr)
    s.st(["R"],8,2)
    if p=='golpe': s.abre(20,2).inclina(1,11)
    if p=='x': s.abre(20,3).st(["rr"],11,10).bajo(["c.","qc","Bq",".B"],1,17).bajo([".c","cq","qB","B."],15,17)
    return s.fin()
def juice(fr,p):
    s=base('juice',fr)
    if p=='golpe': s.abre(18,2).inclina(1,17)
    if p=='x': s.borra(0,12,2,17).brazo(4,13,0,7,['w','W','p'],1.8,1.6).st(["44.","444",".34"],-2,3).st([".lG","lGl",".G."],-3,0).abre(18,2)
    return s.fin()
def zeek(fr,p):
    s=base('zeek',fr)
    if p=='golpe': s.abre(18,3).inclina(1,13)
    if p=='x': s.abre(18,2).st(["krrrrrrrk","krOyyyOrk","krOyqyOrk",".krOOOrk."],4,11).st(["qyq"],4,9).st(["qyq"],10,9)
    return s.fin()
def nymora(fr,p):
    s=base('nymora',fr); S=['Z','z','q']
    if p=='golpe': s.brazo(17,14,22,12,S,1.2,1.1).st(["qq"],23,11).st([".v.","vhv",".v."],24,9).inclina(1,12)
    if p=='x':
        ala=[r[1:8][::-1] for r in limpia('nymora')[3:17]]; s.bajo(ala,20,2)
        s.brazo(17,14,20,8,S,1.2,1.1).st([".q","qq"],20,6).brazo(12,14,9,8,S,1.2,1.1).st(["q.","qq"],8,6)
    return s.fin()
def miller(fr,p):
    s=base('miller',fr)
    if p=='golpe': s.abre(17,2).inclina(1,14).bajo(["...n","..n1",".n1n","n1nn",".n.."],-4,17)
    if p=='x': s.borra(0,13,2,19).brazo(4,14,1,9,['k','n','n','1'],1.7,1.4).st(["zz","Zz"],0,6).abre(17,2).bajo(["n...","1n..","n1n.","nn1n"],17,17)
    return s.fin()
def ton(fr,p):
    s=base('ton',fr)
    if p=='golpe': s.abre(21,2).inclina(2,20)
    if p=='x': s.borra(0,9,6,20).brazo(7,15,1,9,['g','g','G','l'],2.6,2.3).st([".mWm.","mWmWm","WmmWm","mWmmW",".WmW.","..q..",".ssS.",".sSs."],-2,0).st(["krrrrrk","kreeerk",".krrrk."],8,10).abre(21,1)
    return s.fin()
def arkion(fr,p):
    s=base('arkion',fr)
    if p=='golpe': s.abre(20,2).inclina(1,18)
    if p=='x': s.mueve(0,7,6,16,-1,-6).mueve(18,7,24,16,1,-6).brazo(8,12,4,10,['k','n','1'],2,2).brazo(16,12,20,10,['k','n','1'],2,2).abre(20,2).st(["fyf"],11,2).st([".y.","yqy",".y."],11,13)
    return s.fin()
def ikik(fr,p):
    s=base('ikik',fr)
    if p=='golpe': s.abre(20,2).inclina(1,17)
    if p=='x': s.bajo(["..RR","..eR",".eRr",".RRr","eRrR","RRrR","RrRR","RRrr","qPqP",".qPq"],-3,12).st(["rree"],15,9).abre(20,1)
    return s.fin()
def hamsa(fr,p):
    s=base('hamsa',fr)
    if p=='golpe': s.abre(19,2).inclina(1,17)
    if p=='x': s.brazo(4,12,0,6,['b','B','H'],1.8,1.5).st([".PP","PPp"],-2,3).abre(19,2)
    return s.fin()
def reuk(fr,p):
    s=base('reuk',fr)
    if p=='golpe': s.abre(18,3).inclina(1,17)
    if p=='x': s.abre(18,2).bajo(["3.","43","44",".4"],0,12)
    return s.fin()
def hazak(fr,p):
    s=base('hazak',fr)
    if p=='golpe': s.abre(18,3).inclina(1,12)
    if p=='x': s.abre(18,2).st(["krrrk"],6,9).bajo(["n..n..n","nn.nn.n"],5,-1).st(["1nn1nn1"],5,0)
    return s.fin()
def om(fr,p):
    s=base('om',fr)
    if p=='golpe': s.abre(28,2).inclina(1,27)
    if p=='x': s.mueve(0,19,5,27,-1,-11).brazo(5,20,2,17,['2','3','3','4'],2.4,2.2).st(["qyq.qyq"],9,12).abre(28,1)
    return s.fin()
def legios(fr,p):
    s=base('legios',fr); C=['w','w','W','m']
    def pata(a,b,c):
        s.brazo(*a,*b,C,1.9,1.5).brazo(*b,*c,C,1.5,1.3).st(["OO","yO"],c[0]-1,c[1])
    if p!='q':
        s.borra(8,27,30,35)
    if p=='golpe': pata((11,26),(7,29),(3,32)); pata((14,26),(12,30),(7,33)); pata((21,26),(26,28),(31,31)); pata((24,25),(29,27),(34,29))
    if p=='x': pata((11,26),(10,30),(10,33)); pata((14,26),(14,30),(15,33)); pata((21,26),(26,27),(24,32)); pata((24,24),(30,25),(29,30))
    return s.fin()
def maya(fr,p):
    s=base('maya',fr); S=['E','F','G','l']
    if p=='golpe': s.brazo(13,16,18,15,S,1.8,1.6).st(["zz"],20,15).inclina(1,14).abre(20,1)
    if p=='x': s.brazo(13,16,17,10,S,1.8,1.6).st(["zz"],17,8).brazo(4,16,0,10,S,1.8,1.6).st(["zz"],-1,8).abre(20,1)
    return s.fin()
def ronin(fr,p):
    s=base('ronin',fr); K=["....R","...Rr","..eRr","..Rrr",".eRrR",".Rr.R","eR..r","R...."]
    if p=='golpe': s.abre(21,3).inclina(1,20).bajo(K,-3,14)
    if p=='x': s.abre(21,2).bajo(K,-2,12)
    return s.fin()
def henrik(fr,p):
    s=base('henrik',fr)
    if p=='golpe': s.abre(20,3).inclina(1,19)
    if p=='x': s.abre(20,2).bajo(["..O","..n",".On",".nn","On1","Onn",".O."],5,18)
    return s.fin()
def buki(fr,p):
    s=base('buki',fr,B['buki_p'][0] if p=='p' else None); S=['w','W','m']
    if p=='golpe': s.inclina(1,16).st(["kk","ke"],10,14).abre(21,1)
    if p=='x': s.brazo(4,17,0,13,S,1.6,1.5).brazo(13,17,17,13,S,1.6,1.5).st(["krrk",".ee."],7,14).abre(21,1)
    return s.fin()
def anya(fr,p):
    s=base('anya',fr,B['anya_x'][0] if p=='x' else B['anya_p'][0] if p=='p' else None); K=["...F","..FE","..FE",".FEE",".FEF","FEEF","FEEE",".FFF"]
    if p=='golpe': s.inclina(1,18).bajo(K,-3,17)
    if p=='x': s.bajo(K,-3,15).bajo([r[::-1] for r in K],20,17)
    return s.fin()
def clare(fr,p):
    s=base('clare',fr,B['clare_p'][0] if p=='p' else None)
    if p=='golpe': s.inclina(1,17).abre(23,1)
    if p=='x': s.brazo(9,14,5,8,['4','q','q'],1.6,1.4).st(["zz",".z"],3,5).bajo(["I..","DI.","DDI",".AD"],0,19).abre(23,1)
    f=(3,14,22); c=(12,20)
    return [''.join(x for i,x in enumerate(r) if i-PX not in c) for y,r in enumerate(rows(s.g)) if y-PY not in f]
TODOS=[nigromante,aracnida,golagore,smok,zinro,juice,zeek,nymora,miller,ton,arkion,ikik,hamsa,reuk,hazak,om,legios,maya,ronin,henrik,buki,anya,clare]
if __name__=='__main__':
    import sys
    a=int(sys.argv[1]); b=int(sys.argv[2]); sheet([f(0,p) for f in TODOS[a:b] for p in('q','golpe','x')],'g9.png',6,9)
