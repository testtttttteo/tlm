from base import *
def poly(g,pts,f):
    H,W=len(g),len(g[0])
    for y in range(H):
        for x in range(W):
            ins=False; n=len(pts)
            for i in range(n):
                (x1,y1),(x2,y2)=pts[i],pts[i-1]
                if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: ins=not ins
            if ins: g[y][x]=f(x,y)
def line(g,x0,y0,x1,y1,c,w=1):
    n=int(max(abs(x1-x0),abs(y1-y0)))+1
    for i in range(n+1):
        x,y=x0+(x1-x0)*i/n,y0+(y1-y0)*i/n
        for a in range(w):
            for b in range(w):
                X,Y=round(x)+a,round(y)+b
                if 0<=Y<len(g) and 0<=X<len(g[0]): g[Y][X]=c
def ala(g,sx,sy,lado,ang,lejos):
    """hombro, codo, muñeca y cuatro dedos; membrana en ondas entre los dedos"""
    P=lambda x,y,a,r:(x+lado*math.cos(a)*r,y-math.sin(a)*r)
    cod=P(sx,sy,ang+0.35,7.5); mu=P(*cod,ang+0.05,8.5)
    ded=[P(*mu,ang+d,r) for d,r in((0.55,10),(-0.15,13.5),(-0.75,13.5),(-1.35,12))]
    cola=(sx-lado*(-2),sy+7)
    pts=[(sx,sy),cod,mu,ded[0]]
    seq=ded+[cola]
    for a,b in zip(seq,seq[1:]):   # borde festoneado
        mx,my=(a[0]+b[0])/2,(a[1]+b[1])/2; pts+=[(mx+(mu[0]-mx)*0.3,my+(mu[1]-my)*0.3),b]
    R=['w','r','r'] if lejos else ['r','R','e','f']
    def col(x,y):
        d=math.hypot(x-mu[0],y-mu[1])/15.5; v=0.95-d*0.75+(h(x//2,y,5)-0.5)*0.22+(-0.1 if (x+y)%2 else 0.05)
        return R[max(0,min(len(R)-1,int(v*len(R))))]
    poly(g,pts,col)
    hu='k' if lejos else 'r'
    for d in ded: line(g,*mu,*d,hu,1)
    line(g,sx,sy,*cod,hu,2); line(g,*cod,*mu,hu,2)
    if not lejos: line(g,sx,sy-1,cod[0],cod[1]-1,'e',1); line(g,cod[0],cod[1]-1,mu[0],mu[1]-1,'e',1)
    for x,y in [mu]+ded:  # garras de hueso
        X,Y=round(x),round(y)
        if 0<=Y<len(g) and 0<=X<len(g[0]): g[Y][X]='P'
    X,Y=round(mu[0]),round(mu[1]); stamp(g,["q","P"],X,Y-2)
BR=['r','r','R','R','e']
K=0.76
def dragon(f=0,fuego=False):
    W,H=62,50; g=grid(W,H); q=lambda x,y:(x*K,y*K+3.5)
    ang=[0.95,0.72,0.3,-0.1,0.15,0.6][f]
    ala(g,*q(41,31),1,ang+0.05,True)
    T=[q(*p) for p in((28,40),(21,45),(13,46),(7,42),(5,36))]
    for i,(a,b) in enumerate(zip(T,T[1:])): limb(g,*a,*b,(4.6-i)*K,(3.7-i*0.9)*K,BR,i,tex=0.25)
    stamp(g,[".eR..","eRRr.",".Rr..","..r.."],2,27)
    for x,y in((24,38),(18,41),(12,42)): a=q(x,y); stamp(g,[".O","yO"],int(a[0]),int(a[1]))
    for x,y in((31,43),(45,42)):
        a=q(x,y); limb(g,a[0],a[1]-1,a[0]-2,a[1]+4,2.6,1.9,BR[:3],9); stamp(g,["RRRr.","rRRRr","q.q.q"],round(a[0])-4,round(a[1])+4)
    fur(g,*q(36,37),12.5*K,9.4*K,BR,3,0.03,tex=0.3)
    cx,cy=q(36,37)
    for k in range(6):
        y=int(cy)-1+k; x0=int(cx)-2; w=10-k
        for x in range(x0,x0+w):
            if math.hypot((x-cx)/9.2,(y-cy)/6.9)<1: g[y][x]='o' if k%2 else ('y' if x<x0+w*0.55 else 'O')
    a=q(28,43); limb(g,a[0],a[1]-1,a[0]-1.5,a[1]+4,3.2,2.2,BR,11); stamp(g,["eRRRr","RRRRr","q.q.q"],round(a[0])-4,round(a[1])+5)
    a=q(42,43); limb(g,a[0],a[1]-1,a[0]+.5,a[1]+3,2.8,2,BR,12); stamp(g,["eRRRr","RRRRr","q.q.q"],round(a[0])-2,round(a[1])+4)
    N=[q(*p) for p in((44,33),(50,28),(53,22),(56,16))]
    for i,(a,b) in enumerate(zip(N,N[1:])): limb(g,*a,*b,(5.6-i)*K,(4.6-i*0.8)*K,BR,20+i,tex=0.25)
    for x,y in((50,35),(53.5,31),(56,26),(57.5,21.5)): a=q(x,y); stamp(g,["yy","OO"],round(a[0])-1,round(a[1])-1)
    for x,y in((41,26),(45,22.5),(48,18.5),(50,14)): a=q(x,y); stamp(g,["q.","Pq"],round(a[0])-1,round(a[1]))
    if fuego: C=["qP............","PPq...........",".pPPq.........","qPpPPrrr......","PPqeeeRRRRR...",".ppeyyrRRReRR.","..ORkyRRRRRRnR","..ORRrRRRRRRRR","..OrRrkqkqkqkq","...rRrkffyyqq.","....Rrkfyyqqqy","....RRrqkqkqf.",".....rRRRRRRq.","......rrrrrr.."]
    else: C=["qP............","PPq...........",".pPPq.........","qPpPPrrr......","PPqeeeRRRRR...",".ppeyyrRRReRR.","..ORkyRRRRRRnR","..ORRrRRRRRRRR","..OrRRrrrrrrrr","...rRRRqRRqRq.","....rRRRRRRRr.",".....rrrrrrr.."]
    stamp(g,C,40,7)
    ala(g,*q(36,32),-1,ang,False)
    return rows(g)
if __name__=='__main__':
    from gente2 import *; from armas import *
    sheet([dragon(0),dragon(1),dragon(3),dragon(1,True)],'d.png',7,4)
    sheet([monh(),biteroi(),BASTON,FAROL,HALA],'g2.png',7,7)
