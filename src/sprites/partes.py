from base import *
from dragon import line
GR=['1','2','3','3','4']; TAN=['w','W','m','p','p']; AZ=['b','b','B','B','c']; VE=['g','G','G','l']
def puntada(g,pts,hilo='k'):
    """costura: puntadas cortas cruzadas sobre una línea"""
    for i,(x,y) in enumerate(pts):
        g[y][x]=hilo
        if i%2==0:
            for a,b in((0,-1),(0,1)) if abs(pts[-1][0]-pts[0][0])>abs(pts[-1][1]-pts[0][1]) else ((-1,0),(1,0)):
                if g[y+b][x+a]!='.': g[y+b][x+a]=hilo
def mano(g,x,y,ramp,flip=False):
    d,m,l=ramp[0],ramp[2],ramp[4]
    stamp(g,[f".{l}{m}{m}{m}{m}.",f"{l}{m}{m}{m}{m}{m}{d}",f"{m}{m}{m}{m}{m}{m}{d}",f"{m}{d}{m}{d}{m}{d}{m}",f"{l}{d}{m}{d}{m}{d}{d}",f".{d}.{d}.{d}."],x,y,flip)
def guante(g,x,y):   # guantelete azul: puño de placas con remaches
    stamp(g,[".cBBBBBb.","cBcBBcBBb","BBBBBBBbb","cBbBbBbBb","BBbBbBbBb","bBbBbBbbb",".b.b.b.b."],x,y)
CAL=["..qqqqqqq..",".qqqqqqqqq4","qqq4qqqqqq4","q4kkk4qkkk4","qqkyk4qkyk4","qqkkk4qkkk4","4qqqqkqqq43",".4qqkkqq43.",".4kqkqkqk3.","..4k4k4k3.."]
CAL2=["..qqqqqqq..",".qqqqqqqqq4","qqq4qqqqqq4","q4kkk4qkkk4","qqkyk4qkyk4","qqkkk4qkkk4","4qqqqkqqq43",".qkqkqkqk3.",".krrrrrrrk.",".krrRRRrrk.",".krReeeRrk.",".krReeeRrk.","..kqkqkqk.."]
def parts(pose='base',fr=0,sin=''):
    W,H=42,38; g=grid(W,H); s=37; cx=17   # suelo
    dy={'agacha':4}.get(pose,0); hx=cx-4+{'agacha':-1,'golpe':1}.get(pose,0); hy=3+dy-(2 if pose=='agacha' else 0)
    # capa rota detrás
    for i,x in enumerate(range(5,15)):
        L=[17,19,20,18,21,19,21,20,18,16][i]
        for y in range(13+dy,min(13+dy+L-(4 if dy else 0),s-1)): g[y][x]='R' if (x+y//5)%4 else 'r'
        if i%3==0: g[13+dy+L-(5 if dy else 1)][x]='r'
    o=[(0,0),(-1,0),(0,-1)][fr]
    # pata de palo y pierna verde con bota
    top=27+dy
    stamp(g,["wWmmw",".Wmw.",".Wmw.",".Wmw.",".wmw.","wWmWw"][-(s-top-3+0):] if False else ["wWmmW"]+[".Wmw."]*(s-top-3)+["wWWWw"],cx-9,top+1+o[0])
    g[top+3+o[0]][cx-7]='3'
    limb(g,cx+5.5,top,cx+7.5,s-5+o[1],2.8,3.2,VE,5); stamp(g,["yOoOoOy","WmWWWWw","wWWWWWww","kwwwwwwk"],cx+4,s-4+o[1])
    # brazo de atrás (carne de ogro, cosido en el hombro y la muñeca)
    if 'b' in sin: pass
    elif pose=='flex': limb(g,cx-10,17,cx-14,10,4.6,3.8,TAN,3); mano(g,cx-17,4,TAN); puntada(g,[(x,12) for x in range(cx-17,cx-10)])
    elif pose=='golpe': limb(g,cx-10,17,cx-12.5,23,4.6,3.8,TAN,3); mano(g,cx-17,23,TAN); puntada(g,[(x,22) for x in range(cx-16,cx-9)])
    else: limb(g,cx-10,17+dy,cx-13,25+dy//2,4.8,3.9,TAN,3); mano(g,cx-17,26+dy//2,TAN); puntada(g,[(x,25+dy//2) for x in range(cx-17,cx-9)])
    # torso
    gordo=pose=='gordo'
    rx,ry=(15.5,12.6) if gordo else (11.5,9.6); cy=20+dy*0.8+(-1 if gordo else 0)
    fur(g,cx+(1.5 if gordo else 0),cy,rx,ry,GR,7,0.02,tex=0.28)
    cyi=int(cy)
    # parche de otra piel, con costura; parche morado con estrella
    if not gordo:
        stamp(g,["..Pppp.",".Pppppm","PppPppm","ppPppmm",".pppmW.","..mmW.."],cx-9,cyi-5)
        for x,y in((-7,-6),(-9,-3),(-10,-1),(-8,1),(-5,1),(-3,-1),(-2,-3),(-3,-5)): g[cyi+y][cx+x]='k'
        stamp(g,[".DDDDD.","DDIyIDD","DIyyyID","DyyOyyD","DIyyyID","DDyIyDD",".DDDDD."],cx+1,cyi-2)
        for x,y in((1,-3),(4,-3),(7,-3),(0,0),(8,0),(0,3),(8,3),(2,5),(6,5)): g[cyi+y][cx+x]='k'
        puntada(g,[(cx-1,y) for y in range(cyi-6,cyi+7,1)])
    else:
        stamp(g,["DDDDDDDDD","DDIIyIIDD","DIIyyyIID","DyyyOyyyD","DIIyyyIID","DIyyIyyID","DDDDDDDDD"],cx-1,cyi-1)
        for k in range(cx-11,cx+14): 
            yy=cyi-4+(1 if (k//2)%2 else 0)
            if g[yy][k] not in '.': g[yy][k]='k'
        stamp(g,["PPp","PpP","ppm"],cx-9,cyi+1)
    # cinturón con calaverita
    b=cyi+8 if not gordo else cyi+9
    for x in range(cx-9,cx+11):
        if g[b][x]!='.' or gordo: g[b][x]='W'; g[b+1][x]='w' if x%4 else 'O'
    stamp(g,[".PPp.","PkPkp",".PpP.",".kpk."],cx-1,b-1)
    # bufanda
    stamp(g,["..RRRRRRRRRRR..",".ReRReRRRReRRr.","rRRrRRRRrRRRrrr",".rr.rRRrr.rrr.."],cx-7,11+dy)
    stamp(g,["RR.","ReR",".Rr",".r."],cx+4,14+dy)
    # cabeza: orejas de ogro y máscara de calavera con clavo
    if pose=='agacha':
        stamp(g,["34","433","32"],hx-2,hy+5); stamp(g,["43.","334",".23"],hx+10,hy+5); stamp(g,CAL2,hx,hy+1); stamp(g,["343333343"],hx+1,hy+14)
    else:
        stamp(g,["34.","4333",".322"],hx-2,hy+5); stamp(g,[".43","3334","223."],hx+9,hy+5); stamp(g,CAL,hx,hy+1)
    stamp(g,["m44m","..3.","..3.",".k3."],hx+3,hy-2); g[hy+2][hx+8]='4'; g[hy+3][hx+9]='3'
    # guantelete y hombrera de calavera
    if 'f' in sin: pass
    elif pose=='golpe':
        limb(g,cx+11,16,cx+15,18,4.4,3.8,AZ,9,sep='b'); guante(g,cx+15,14); stamp(g,["yO","Oo","yO","Oo","oo"],cx+14,15)
    elif pose=='flex':
        limb(g,cx+11,16,cx+15,11,4.6,4,AZ,9,sep='b'); guante(g,cx+12,3); stamp(g,["yOyOyOy"],cx+13,10)
    else:
        limb(g,cx+11,16+dy,cx+13.5,24+dy//2,4.8,4.2,AZ,9,sep='b'); stamp(g,["yOyOyOyO"],cx+10,24+dy//2); guante(g,cx+10,25+dy//2)
    stamp(g,[".PPPpp.","PPPPppm","PkkpkkW","pkypkym",".pPkpm.",".kpkpk."],cx+8,10+dy)
    return rows(g)
def neph(fr=0,pose='q'):
    """Driiar transformado: astas de oro, barba al viento, armadura dorada y faldón de guerra"""
    W,H=40,44; g=grid(W,H); o=[(0,0),(-1,0),(0,-1)][fr]; c=19
    # capa carmesí con borde de oro
    for y in range(20,39):
        w=8+int((y-20)*0.42)
        for x in range(c-w,c+w+1): g[y][x]=['r','r','R','R'][min(3,int((h(x,y//4,2)*1.2+(0.9 if x<c-3 else 0))*2))] if y<38 else ('y' if x%3 else 'O')
    A=["nEFEn","nEFEn","yOyOy","nEFEn","nEEEn","yOOOyy"]
    stamp(g,A,c-7,38+o[0]); stamp(g,A,c+2,38+o[1])
    stamp(g,["yOyOyOyOyOyOyO","RRRRRrRRRrRRRR","eRRRRrReRrRRRr","RRReRrRRRrRRRr","eRRRRrReRrReRr","RRRRr.RRR.rRRr","yOyO..RRR..OyO",".....yOyOy...."],c-7,31)
    T=["....OyyqqyyO....","..OyyqqyyyyqyO..",".OyqqyyyyyyyyyO.","OyqqyyyOOyyyyyyO","OyyyyyOyyOyyyyoO","OyyyyOyqqyOyyyoO",".oyyyOyqqyOyyoo.","..oyyyOyyOyyoo..","...oyyyOOyyoo...","...oOyyyyyyOo...","....oOyyyyOo...."]
    stamp(g,T,c-8,20)
    S=['W','m','p','p','P']
    if pose=='q':
        limb(g,c-10,23,c-13,30,3.4,2.8,S,2,tex=0.1); stamp(g,["yOyyO","OyyOy","pppPm","ppmpm",".m.m."],c-16,30)
        limb(g,c+10,23,c+13,30,3.4,2.8,S,3,tex=0.1); stamp(g,["yOyyO","OyyOy","pppPm","ppmpm",".m.m."],c+11,30)
    else:
        limb(g,c-10,23,c-15,25,3.4,2.8,S,2,tex=0.1); stamp(g,["PppyO","ppmOy","pppyO","mm.Oy"],c-19,23)
        limb(g,c+10,23,c+14,23,3.4,3,S,3,tex=0.1); stamp(g,["yOPppp","Oypppp","yOpmpm","Oypppm",".O.mm."],c+14,20)
    P=["..yOyOy.","yOyyyyOy","OyqyyyyO","OyyyyyoO",".OoOoOo."]
    stamp(g,P,c-14,18); stamp(g,P,c+7,18,True)
    Hh=["...qqqqq444...","..qqqqqqq444..",".qOyOyqqyOyO4.",".qqpppppppm43.","qqpqqqpp444m43","qqppyypppyym43","q4pPqyppqypm43","q4pppppmpppm43","q4qqqqmmqqq443","qqqqqqqqqqq443",".qqq4qqqq443..",".4qqq4qq4q43..","..qq4qqq443...","...4qq4q443...","....qq4q43....","....4qq443....",".....q443.....",".....443......","......43......"]
    stamp(g,Hh,c-7,7)
    AS=["y.....y..","yO..y.O..",".Oy.yO...","..OyO....","...Oyy...","....OyO..","....oOy.."]
    stamp(g,AS,c-12,1); stamp(g,AS,c+3,1,True)
    return rows(g)
if __name__=='__main__':
    sheet([parts(),parts('agacha'),parts('gordo'),parts('flex'),neph(),neph(1,'golpe')],'p1.png',7,6)
