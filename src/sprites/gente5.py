from base import *
# Tanda 1 del overhaul (Seba 22-12, noche): Vatrius, Gaia, Zeal, Kaio y Bipper. Base oscura o media, un punto brillante
F={0:(0,0),1:(-1,0),2:(0,-1)}
def inclina(g,n,pie,desde=0):   # el cuerpo se va hacia adelante con los pies clavados
    H,W=len(g),len(g[0])
    for y in range(desde,pie):
        d=round(n*(pie-y)/(pie-desde)); r=g[y]; g[y]=(['.']*d+r)[:W] if d>0 else (r[-d:]+['.']*-d)
def vatrius(fr=0,pose='q',blink=False):
    """vampiro joven y elegante: melena blanca recogida, camisa de seda vino con chorrera, pantalón negro y botas"""
    g=grid(32,25); o=F[fr]; X=10
    if pose=='golpe':
        limb(g,X+4,17,X+0,21,1.7,1.5,['n','1','1'],1,tex=0); stamp(g,["n11.","knnn"],X-3,22)
        limb(g,X+7,17,X+11,20,1.7,1.5,['n','1','2'],2,tex=0); stamp(g,["n12.","n11.","knnn"],X+10,21)
    else:
        for x,d,c in((X+2,o[0],0),(X+6,o[1],1)): stamp(g,["1nn1" if c else "11n1","1nnn","O11n","n12n","n11n","knnk"],x,18+d)
    stamp(g,["...4qq4...",".RRr44rRr.","eRRRq4RRrr","RRRr4qrRrr","RrRR33RrRr",".rRrrrRrr.","..nyOOyn..","..1nnnn1.."],X+1,10)
    if pose=='q': 
        limb(g,X+2,12.5,X+.5,16,2.3,2,['r','r','R','e'],1,tex=0); stamp(g,["4q4","PPp"],X-1,17)
        limb(g,X+10,12.5,X+12,15,2.2,2,['r','r','R'],2,tex=0); stamp(g,["4P","qP","4p"],X+13,14)
    elif pose=='golpe':
        limb(g,X+2,12.5,X-2,10,2.2,2,['r','r','R','e'],1,tex=0); stamp(g,["PP.","4q4"],X-5,7)
        limb(g,X+10,12.5,X+14,12.5,2.2,1.9,['r','R','R'],2,tex=0); stamp(g,["4P","qP","4p"],X+16,11)
    else:
        limb(g,X+2,12.5,X-1.5,10,2.2,2,['r','r','R','e'],1,tex=0); stamp(g,["PPp","P.p","4q4"],X-4,5)
        limb(g,X+10,12.5,X+12,15,2.2,2,['r','r','R'],2,tex=0); stamp(g,["4P","qP","4p"],X+13,14)
    stamp(g,["...4qqq44...","..qqqqqqq44.",".4qqq4qqqq43","4qqq4q4qq443","4q44PPq4P443","4q4PPPPPPp43","q43PRkPRkp3.","443PPPPPPp3.",".33pPmmPpp..",".4..pPPp....","43..........","4...........",".3.........."] ,X,0)
    if blink: stamp(g,["ppPpp"],X+4,6)
    if pose=='golpe': inclina(g,2,18)
    return rows(g)
def gaia(fr=0,pose='q',blink=False):
    """la creadora: discreta, ojos bajos, melena verde y vestido blanco que se deshace en luz. Al usar su poder abre los ojos"""
    g=grid(30,29); X=9
    # melena por detrás, hasta la cintura
    for y in range(6,19):
        a=3.5+min(3,(y-6)*.35)
        for x in range(30):
            dx=x-(X+5.5)
            if abs(dx)<=a: g[y][x]='G' if dx<-a+2 else 'g'
    if fr==1: stamp(g,["g","G"],X,19)
    # vestido: se angosta abajo y termina en jirones
    V=["...4qqqq4...","..4qPqqP43..","..3qq44q43..","...4qyyq4...","...qq44q43..","..qqqq4q443.","..qqq4qq443.",".qqqq4qqq443",".4qq4qqq4q43",".4qq4qqq4433","..4qq4qq443.","..4q4qq4443.","...4q4q443..","...3q44q3...","....4q43....",".....443....","....4.3....."]
    if fr==2: V[-3:]=["....3q43....","....44......",".....3.4...."]
    stamp(g,V,X,12)
    for x,y,c in((X+1,20,'l'),(X+7,22,'v'),(X+4,24,'l'),(X+9,19,'v')): 
        if g[y][x]!='.': g[y][x]=c
    if pose=='q':
        limb(g,X+3,14,X+2.5,17,1.4,1.1,['3','4','q'],1,tex=0); stamp(g,["PP"],X+3,18)
        limb(g,X+9,14,X+11,16,1.4,1.1,['3','4','4'],2,tex=0); stamp(g,["Pp"],X+12,16)
    else:
        limb(g,X+3,14,X-1,11,1.4,1.2,['3','4','q'],1,tex=0); stamp(g,["P.P","PPp"],X-4,8)
        limb(g,X+9,14,X+13,12,1.4,1.2,['3','4','4'],2,tex=0); stamp(g,["Pp","Pp"],X+14,10)
    A=pose!='q'
    stamp(g,["....gGGGg...","..gGGlGGGGg.",".gGlGGGGlGGg",".GGGGlGGGGGg","gGlGGPPGGGgg","gGGPPPPPPGgg","gGPPPPPPPPgg","GGPvqPPvqPgg" if A else "GGPkkPPkkPgg","GGPPPPPPPpgg",".GgPPmmPpgg.",".Gg.pPPp.gg."],X,1)
    stamp(g,["l.y.v.y.l"],X+1,3) ; stamp(g,["GlGvGyGlG"],X+1,3)   # corona de brotes
    return rows(g)
def ala(g,x,y,lado,abierta):
    """ala de murciélago: huesos oscuros y membrana vino"""
    if abierta: R=["..............1.","...........1111.","........111RRR1.",".....111RrRRrR1.","...11RRrRRrRRrR1","..1RRRrRRRrRRrR1",".1RRRrRRRrRRrRR1","1RRrrRRrrRRrRR1.","1Rr.rRr.rRr1RR1.","1r...r...r..1R1.","1............11.","1..............."]
    else: R=["....11..","...1RR1.","..1RrR11",".1RRrRR1",".1RrRRr1","1RRrRRr1","1RrRRrR1","1RrRRrR1","1rRRrRr1","1rRrRRr.","1rRrRr..",".rRrRr..",".1rr.r..","..r..1..","..1....."]
    stamp(g,R,x,y,lado<0)
def zeal(fr=0,pose='q',blink=False):
    """señor de la noche: piel cenicienta, orejas en punta y entradas. Las alas lo arropan como capa y se abren al usar su magia"""
    g=grid(42,27); o=F[fr]; X=15; ab=pose=='x'
    if ab: ala(g,1,4,1,True); ala(g,25,4,-1,True)
    else: ala(g,X-3,10,1,False); ala(g,X+7,10,-1,False)
    for x,d in((X+2,o[0]),(X+6,o[1])): stamp(g,["AEEA","AEEE","nAAn","knnk"],x,22+d)
    stamp(g,["..AEqqEA..",".AEE4qEEA.","AEDE33EDEA","AEDEReEDEA","AEEEDEEEAA",".AEEDEEAA.",".yOoyyoOy.",".AEEAEEAA.","AEEDAEDEEA","AEEEAEEEAA"],X+1,12)
    if ab:
        limb(g,X+2,14.5,X-1,17,1.7,1.4,['A','E','F'],1,tex=0); stamp(g,["23","32","2."],X-3,17)
        limb(g,X+10,14.5,X+13,12,1.7,1.4,['A','E','E'],2,tex=0); stamp(g,["3.3","332",".2."],X+13,8)
    elif pose=='golpe':
        limb(g,X+3,15,X+4.5,18,1.6,1.3,['A','E','F'],1,tex=0); stamp(g,["33"],X+5,18)
        limb(g,X+10,15,X+14,14.5,1.7,1.4,['A','E','F'],2,tex=0); stamp(g,["4.4","433",".32"],X+15,13)
    else:
        limb(g,X+3,15,X+4.5,18,1.6,1.3,['A','E','F'],1,tex=0); stamp(g,["33"],X+5,18)
        limb(g,X+10,15,X+11,17.5,1.6,1.3,['A','E','E'],2,tex=0); stamp(g,["43","32"],X+11,18)
    stamp(g,["....nn1n....","...nn1nnnn..","..nnnnn1nnn.",".3nn4nn4nn3.","33n44444n433","433444444332",".43keke4k32."[:12],"..34444433..","..3444k433..","...3q44q3...","....3443...."],X,1)
    stamp(g,["n1ee1n"] ,X+3,7) if False else None
    g[7][X+4]='e'; g[7][X+7]='e'; g[7][X+3]='k'; g[7][X+5]='4'; g[7][X+6]='k'; g[7][X+8]='4'
    if blink: g[7][X+4]='3'; g[7][X+7]='3'
    return rows(g)
def kaio(fr=0,pose='q',blink=False):
    """golpeador joven de taller y taberna: chaleco de cuero azul, bufanda, antebrazos vendados hasta los nudillos y pantalón ancho amarrado"""
    g=grid(34,25); o=F[fr]; X=11; S=['m','p','P']; ve=["4q4","P4q"]
    if pose in('der','izq'):
        limb(g,X+4,18,X+1,21,2,1.6,['w','W','m'],1,tex=0); stamp(g,["4q4.","wWWw"],X-1,22)
        limb(g,X+8,18,X+11,20.5,2,1.7,['w','W','m'],2,tex=0); stamp(g,["4q4.","wWWw"],X+10,22)
    else:
        for x,d in((X+1,o[0]),(X+6,o[1])): stamp(g,["mWWW","WmWW","WWWw","q4q4","wWWw"],x,19+d)
    # cola de la bufanda, quieta, por detrás
    stamp(g,["..cH","cHHb","HHb.","Hb..","b..."] ,X-3,11)
    stamp(g,["..FBpPpFb.",".FBBpPpBFE","FBBFmpmFBE","FBBFPpPFFE",".FBFpmpFE.",".yOyOyOyo.",".WmWWWWWw."],X+1,12)
    def puno(x,y): stamp(g,[".cc.","cq4H","q44H",".HH."],x,y)
    if pose=='q':      # guardia baja
        limb(g,X+2,14,X-.5,16.5,1.8,1.6,S,1,tex=0); stamp(g,["4q4","q4q"],X-1,16); puno(X+1,16)
        limb(g,X+10,14,X+12.5,15,1.8,1.6,['m','p','p'],2,tex=0); stamp(g,["4q","q4","4q"],X+12,12); puno(X+12,9)
    elif pose=='der':  # directo largo
        limb(g,X+2,14,X-1,14,1.8,1.6,S,1,tex=0); stamp(g,["4q4","q4q"],X-2,12); puno(X,10)
        limb(g,X+9,14,X+13,14,1.8,1.6,S,2,tex=0); stamp(g,["4q4q","q4q4","4q4q"],X+13,13); puno(X+16,12)
    elif pose=='izq':  # gancho con la otra
        limb(g,X+10,14,X+12,12,1.8,1.6,['m','p','p'],2,tex=0); stamp(g,["4q","q4"],X+11,10); puno(X+9,8) 
        limb(g,X+3,15,X+11,15.5,1.9,1.7,S,1,tex=0); stamp(g,["4q4","q4q","4q4"],X+12,14); puno(X+15,13)
    else:              # sube los dos puños: impulso, K.O.
        limb(g,X+2,14,X-1,11,1.8,1.6,S,1,tex=0); stamp(g,["4q4","q4q"],X-2,8); puno(X-2,4)
        limb(g,X+10,14,X+13,11,1.8,1.6,['m','p','p'],2,tex=0); stamp(g,["4q4","q4q"],X+12,8); puno(X+12,4)
    stamp(g,["HcHHHHHb","bHHHbHbb"],X+2,11)   # bufanda al cuello
    H=["..W..m..W.W.",".WmWWmWWmWW.","WmmWmmWmmWWw",".WmWWmmWWmWw","WWWmWWWmWWww",".WHHHHHHHHFw",".WpWWppWWpw.",".mPkPPPkPpm.",".mPkPPqkPp..","..PPPPqmpp..","...pPmmp...."]
    if blink: H[7]=".mPPPPPPPpm."; H[8]=".mPmPPqmPp.."
    stamp(g,H,X,0)
    if pose in('der','izq'): inclina(g,2,19)
    return rows(g)
def placa(g,x,y,w,hh,c='1234',seed=0,rem=True):
    """plancha de piedra y hierro con bisel, óxido y remaches"""
    for j in range(hh):
        for i in range(w):
            if (i in(0,w-1)) and (j in(0,hh-1)): continue
            k=c[3] if j==0 or (i==0 and j<hh*.6) else c[0] if j==hh-1 or i==w-1 else c[2] if (i+j)<(w+hh)*.38 else c[1]
            if k in(c[1],c[2]) and h(x+i,(y+j)//2,seed+5)>.86: k='m' if h(x+i,y+j,seed)>.5 else 'W'
            if 0<=y+j<len(g) and 0<=x+i<len(g[0]): g[y+j][x+i]=k
    if rem and w>5 and hh>5:
        for a,b in((1,1),(w-2,1),(1,hh-2),(w-2,hh-2)): g[y+b][x+a]='n'
ENANO=["......R....","....RRr....","...RRRrr...","..RRReRrr..",".yOyyOyyOy.","..PPPPPPp..","..pkPPkPp..",".qqqmmqqq4.",".q4qqqq4q4.","IDqq4qq4DDA","IDDq4q4DDDA",".DDD4qDDDA.",".yODDDDOyA."]
def enano(fr=0,pose='q'):
    g=grid(18,18); o=F[fr]
    stamp(g,["WWw"],5,17+o[0]); stamp(g,["WWw"],9,17+o[1]); stamp(g,ENANO,2,4)
    stamp(g,["Pp"],1,15); b=0 if pose=='q' else -3
    stamp(g,[".f.","fqf",".f.",".W.",".W.",".W.","PmP",".W.",".W.",".W."],13,6+b); return rows(g)
def robot(fr=0,pose='q',piloto=True):
    """gólem de taller: caldera en el pecho, brazos enormes y asiento para el enano"""
    g=grid(50,42); o=F[fr]; C=20
    inc={'golpe':0}.get(pose,0)
    # piernas
    for x,d in((C-10,o[0]),(C+3,o[1])):
        placa(g,x+1,31+d,6,6,seed=x); placa(g,x-1,36+d,10,5,'n123',seed=x+3); 
    # brazo de atrás
    if pose=='alza': limb(g,C-12,21,C-15,13,3.4,3.2,['n','1','2'],1); placa(g,C-20,4,10,10,seed=2); 
    else: limb(g,C-12,21,C-14,28,3.4,3.2,['n','1','2'],1); placa(g,C-19,28,10,10,seed=2)
    ny=5 if pose=='alza' else 34
    for i in(0,3,6): g[ny][C-18+i]='k'; g[ny+1][C-18+i]='k'
    # torso
    placa(g,C-10,17,20,15,'1233',seed=7); placa(g,C-7,30,14,4,'n122',seed=9,rem=False)
    # caldera
    stamp(g,["..wWWWw..",".wOooOOw.","wOfffffOw","Wofyyyfow","WofyqyfoW","WofyyyfoW","wOfffffOw",".wOooOOw.","..wWWWw.."],C-5,19)
    for x in(C-3,C-1,C+1): 
        for y in(21,25): g[y][x]='w'
    for y in range(20,30,3): g[y][C-9]='m'; g[y][C+8]='W'
    # enano en su asiento
    if piloto:
        stamp(g,ENANO,C-6,6); stamp(g,[".f.","fqf",".f.",".W.","PmP",".W."],C+6,8)
    placa(g,C-9,17,18,3,'1234',seed=4,rem=False)
    # hombreras: tubo de escape atrás, pincho delante
    placa(g,C-17,14,10,9,seed=11); placa(g,C+7,14,10,9,seed=12)
    stamp(g,["1nn1","1221",".22.",".12."],C-14,10)
    # brazo de adelante
    if pose=='golpe': limb(g,C+13,21,C+17,22,3.4,3.4,['n','1','2','3'],2); placa(g,C+17,16,12,12,seed=5); px,py=C+27,18
    elif pose=='alza': limb(g,C+12,21,C+15,13,3.4,3.2,['n','1','2','3'],2); placa(g,C+11,4,10,10,seed=5); px,py=None,None
    else: limb(g,C+12,21,C+14,28,3.4,3.2,['n','1','2','3'],2); placa(g,C+9,28,11,11,seed=5); px,py=None,None
    if pose=='golpe':
        for i in(0,3,6): 
            for k in range(3): g[py+i][px-k]='k'
    else:
        b=5 if pose=='alza' else 35
        for i in(0,3,6): g[b][C+11+i]='k'; g[b+1][C+11+i]='k'
    return rows(g)
if __name__=='__main__':
    sheet([vatrius(),vatrius(1),vatrius(0,'golpe'),vatrius(0,'x'),gaia(),gaia(2),gaia(0,'x'),zeal(),zeal(1),zeal(0,'x'),kaio(),kaio(1),kaio(0,'der'),kaio(0,'izq'),kaio(0,'alza'),enano(),enano(1,'x'),robot(),robot(1),robot(0,'golpe'),robot(0,'alza')],'g5.png',5,7)
