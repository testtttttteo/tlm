from base import *
from gente5 import inclina
# Tanda 2 (Seba 22-12, noche): Rin de la corte (rehecha); Rasho, Kiro, Tenebris y Trelgon sobre su misma base
F={0:(0,0),1:(-1,0),2:(0,-1)}
def rin(fr=0,pose='q',blink=False):
    """esgrimista de la corte: casaca marfil con charreteras, media capa magenta al hombro, cola alta con lazo, guantes y botas altas"""
    g=grid(38,27); o=F[fr]; X=13; lun=pose=='estocada'
    B=["qPPP","NMMN","nNNn","nNNn","knnk"]
    if lun:
        limb(g,X+3,18.5,X-2,22.5,1.7,1.4,['p','P','q'],1,tex=0); stamp(g,["nNM.","knNN","kkk."],X-6,23)
        limb(g,X+7,18.5,X+11.5,20.5,1.8,1.5,['p','P','q'],2,tex=0); stamp(g,["MMN.","NNn.","nNn.","knnk"],X+10,22)
    else:
        for x,d in((X+1,o[0]),(X+6,o[1])): stamp(g,B,x,21+d)
    # media capa sobre el hombro de atrás
    C=["..NMM..",".NMhMM.",".NMMMM.","NMMMMN.","NMhMMN.","NMMMNN.","NMMMN..","nNMMN..","nNMNN..",".nNNn..","..yOy.."] if not lun else ["....NMMM","..NNMhMM",".NMMMMM.","NMhMMMN.","NMMMNN..","nNNNn...","yOyn...."]
    stamp(g,C,X-4 if not lun else X-7,11 if not lun else 10)
    # casaca: solapas, botones y faldones
    stamp(g,["...qMMq...",".yqqhMqq4.","yOqqMqqqyO",".qqyqqyq4.",".4qqqqq43.","..qyqqy4..","..NOyyON..",".qqqMNq44.","qqqPNNPq44","qqP....443",".4......3."],X,11)
    S=['4','q','q']
    if lun:
        limb(g,X+1,13,X-4,11,1.7,1.4,['3','4','q'],1,tex=0); stamp(g,["PP","qP"],X-7,9)
        limb(g,X+9,13.5,X+14,13.5,1.7,1.5,S,2,tex=0); stamp(g,["NMq","MMq","NM."],X+14,12)
    elif pose=='saluda':
        limb(g,X+1,13.5,X+1,17,1.7,1.4,['3','4','q'],1,tex=0); stamp(g,["MM","MN"],X,18)
        limb(g,X+9,13.5,X+11.5,12,1.7,1.4,S,2,tex=0); stamp(g,["NM.","MMq","NM."],X+11,9)
    else:   # en guardia: la mano de atrás a la espalda, la otra adelante
        limb(g,X+1,13.5,X-.5,16.5,1.7,1.4,['3','4','q'],1,tex=0); stamp(g,["MM","NM"],X-1,17)
        limb(g,X+9,13.5,X+11,16,1.7,1.4,S,2,tex=0); stamp(g,["NM","MM"],X+11,16)
    # cola alta con lazo
    stamp(g,[".hMh..","hMMMy.",".hNyOy",".yOyO.","yOyO..","yOyO..",".yOO..",".OyO..","..yO..","..o..."] if not lun else ["..hMh.",".hMMMy","yyyOyO","OyyOO.",".ooO.."],X-5,2 if not lun else 4)
    stamp(g,["...OyyyyO...","..yyqyyyyO..",".yyqyyyyyyO.",".yOyyyOyyyO.",".yOPyPPOPyO.","oOyPPPPPPOo.","oOPkkPPkkPo.","oOPBqPPBqPo.",".oPPPPPPpp..","..PpPeePp...","...pPPPp...."],X-1,0)
    stamp(g,["yhy"],X+4,3)   # diadema con gema
    if blink: stamp(g,["PPPPPP"],X+2,7)
    if lun: inclina(g,3,19)
    return rows(g)
def kiro(fr=0,pose='q',blink=False):
    """guerrero del desierto: melena roja en puntas, chaleco oscuro con ribete de oro, faja y bombachos; torso con sombra y cicatriz"""
    g=grid(32,25); X=10
    if pose=='golpe':
        limb(g,X+3,17,X-1,20,2.6,2,['m','p','P','P'],1,tex=.2); stamp(g,["OwwO","mppk"],X-4,21)
        limb(g,X+8,17,X+12,19.5,2.6,2,['m','p','P','P'],2,tex=.2); stamp(g,["OwwO","kppm"],X+11,21)
    else:
        a=(0,0) if fr==0 else (-1,0) if fr==1 else (0,1)
        L=["..PqPPPm",".PPPpPPm","PPpPPPmm",".PPPpmm.","..yOwO..","..ppmk.."]; R=["PPPpPm..","PPPPppm.","PPpPPpmm",".PPppmm.","..OwOo..","..kmpp.."]
        for i,(l,r) in enumerate(zip(L,R)):
            d=a if i>=1 else (0,0); stamp(g,[l],X-2+d[0],17+i); stamp(g,[r],X+6+d[1],17+i)
    stamp(g,["..nnpppnn..","OnnOpPpOnnO","OnnOPmPOnnO","nnnOmpmOnnn","OnnOPepOnnO",".nnOmpmOnn.","..RReRRRr..",".rRRRrRRrr."],X,10)
    S=['m','p','P']
    if pose=='q':
        limb(g,X+.2,12,X-2,16,1.7,1.5,S,1,tex=0); stamp(g,["OyO","nwn","pp."],X-3,16)
        limb(g,X+10.8,12,X+13,16,1.7,1.5,['W','m','p'],2,tex=0); stamp(g,["OyO","nwn",".pm"],X+12,16)
    elif pose=='golpe':
        limb(g,X+1,12,X-3,10,1.7,1.5,S,1,tex=0); stamp(g,["pp.","nwn"],X-6,8)
        limb(g,X+10,12.5,X+14,14,1.7,1.5,['m','m','p'],2,tex=0); stamp(g,["On.","ywp","Onp"],X+14,13)
    else:
        limb(g,X+1,12,X-2,9,1.7,1.5,S,1,tex=0); stamp(g,["p.p","ppp","nwn"],X-5,5)
        limb(g,X+10.8,12,X+13,16,1.7,1.5,['W','m','p'],2,tex=0); stamp(g,["OyO","nwn",".pm"],X+12,16)
    stamp(g,["nRRr","..er","..Rr",".r.."],X+5,17)   # nudo de la faja
    stamp(g,["...R..e.R....","..RRR.RReR.R.",".RReRReRRRRR.","RRRRReRRRRRRr",".ReRrRRRrReRr","RRnnnnnnnnnRr","rRppPppppPprR","RrpkqppkqpmRr","rRppppppppmr.",".r.pPpwppm.r.","....pmmmm...."],X-1,0)
    stamp(g,["yOy"],X+4,5)
    g[8][X+7]='e'   # cicatriz
    if blink: stamp(g,["pmmppmmp"],X+1,7)
    if pose=='golpe': inclina(g,2,18)
    return rows(g)
def tenebris(fr=0,pose='q'):
    """la parca: la misma capucha y los mismos ojos, con pliegues, cara de hueso apenas visible, broche y manto en jirones"""
    g=grid(34,26); X=7   # columna 0 del modelo antiguo = X-0 ; fila = +4
    ab=pose=='x'
    # manto de atrás
    for y in range(13,24):
        w=8+(y-13)*(.42 if ab else .16)
        for x in range(34):
            dx=x-(X+9.5)
            if abs(dx)<=w: g[y][x]='A' if abs(dx)>w-1.2 and dx>0 else 'n' if (x+y//3)%5 else 'E'
    J={0:"1.11.1.11.1.1",1:"11.1.11.1.11.",2:".11.11.1.1.11"}[fr]
    for i in range(34):
        for k in range(2):
            y=24+k
            if g[23][i]!='.' and J[(i+k*2)%13]!='.' and (k==0 or (i+fr)%3): g[y][i]='n'
    # túnica con pliegues
    T=["......1nnnn1......","....n1nnnnnnn1....","...n12nn4nnnnn1...","...n1nn434nnnnn...","..n12nnn4nnnnnnn..","..n1nnnnnnnn1nnn..","..nkwOwOywOwOwkn..","..n1nknnn1nnknnn..",".n12nknn12nnkn1nn.","n12nnk.n1n.nkn1nnn","n1nn.k.nn..n.kn.nn"]
    stamp(g,T,X+1,14)
    # mangas: mano de hueso
    if ab:
        limb(g,X+4,16,X-2,12,2.4,2.8,['A','n','1'],1,tex=.2); stamp(g,["P.P.","PPPP","4PP4"],X-6,7)
        limb(g,X+15,16,X+21,12,2.4,2.8,['A','n','n'],2,tex=.2); stamp(g,[".P.P","PPPP","4PP4"],X+20,7)
    else:
        limb(g,X+4,16,X+2.5,20,2.3,2.7,['A','n','1','2'],1,tex=.2)
        limb(g,X+14,16,X+15.5,19,2.3,2.7,['A','n','n'],2,tex=.2); stamp(g,["4PP","P4P"],X+15,20)
    # capucha: mismas filas, con más volumen
    C=["..........n.........",".........12.........","........12n1........",".......12nnn1.......","......12nnnnnn......",".....12nnnnnnnA.....",".....1nnkkkkknnA....","....12nkkkkkkkknA...","....1nnkAAkkAAknA...","....1nnkkkkkkkknA...","....1nnkA3kk3AknA...","....12nnk2k2kknnA...",".....12nnkkkknnA....","......11nnnnnAA....."]
    stamp(g,C,X-0,1+(0))
    return rows(g)
def trelgon(fr=0,pose='q',gig=False):
    """troll del bosque: capucha de musgo, ojos de ámbar, colmillos de abajo, panza, correa y taparrabos"""
    W,H=46,42; g=grid(W,H); o=F[fr]; C=20; s=41; V=['g','G','G','l','l']; Vb=['g','g','G','G']; MU=['g','g','G','G','l']
    b=1.15 if gig else 1
    for x,d,i in((C-6.5,o[0],1),(C+5.5,o[1],2)):
        limb(g,x,31,x-(1 if i==1 else -1),36+d,4*b,3.6*b,Vb if i==1 else V,i,tex=.35); stamp(g,[".GGGGGG.","GGlGGlGG","gqggqggq"],round(x)-(5 if i==1 else 3),38+d)
    def brazo(l):
        if l=='a':
            if pose=='alza': limb(g,C-12,20,C-15,11,4.4*b,4*b,V,3,tex=.35); stamp(g,[".lG.lG.","lGGlGGG","GGGGGGg","gGGGGgg"],C-19,5)
            else: limb(g,C-12,20,C-15,29,4.4*b,4*b,V,3,tex=.35); stamp(g,["lGGGGG.","GGGGGGg","GgGgGgg","g.g.g.."],C-19,30)
        else:
            if pose=='alza': limb(g,C+11,20,C+15,11,4.4*b,4*b,Vb,4,tex=.35); stamp(g,[".GG.GG.","GGGGGGg","gGGGGgg",".ggggg."],C+12,5)
            elif pose=='golpe': limb(g,C+11,20,C+17,23,4.4*b,4*b,Vb,4,tex=.35); stamp(g,["GlGG.","GGGGg","GgGgg",".ggg."],C+18,21)
            else: limb(g,C+11,20,C+14,27,4.4*b,4*b,Vb,4,tex=.35); stamp(g,["GlGG.","GGGGg","GgGgg",".g.g."],C+12,28)
    brazo('a')
    fur(g,C,25,12.4*b,9.6,V,7,.02,tex=.3)
    # panza clara, ombligo y pelos
    fur(g,C+1,27.5,7.4,5.6,['G','l','l','l'],8,0,tex=.25); g[29][C+2]='g'; g[24][C-3]='g'; g[24][C+4]='g'
    # correa cruzada con hebilla de hueso
    for i in range(20):
        x,y=C-9+i,16+round(i*.78)
        for k in range(3):
            if 0<=y+k<H and g[y+k][x]!='.': g[y+k][x]=['m','W','w'][k]
    stamp(g,["qPq","PkP","qPq"],C-1,21)
    # taparrabos de piel
    for x in range(C-10,C+11): 
        if g[32][x]!='.': g[31][x]='W' if x%4 else 'O'; g[32][x]='w'
    stamp(g,["mpmWmpmW","mmWmmpWm","WmpmWmmW",".mWm.Wm.","..m...W."],C-4,33)
    brazo('b')
    # hombreras de musgo con flores/setas
    for x,sd in((C-11,1),(C+11,2)): fur(g,x,17,5.6*b,4*b,MU,20+sd,.3,tex=.6)
    stamp(g,[".ee.","eqee",".P..",".P.."],C-13,11); stamp(g,["ff",".P"],C+12,12)
    if gig:
        for x,y in((C-15,24),(C+15,25),(C-7,17),(C+8,16)): stamp(g,["l.l",".m.",".W."],x,y-2)
        stamp(g,["l..l.","m.lm.",".mW..",".W..."],C-9,2); stamp(g,[".l..l",".ml.m","..Wm.","...W."],C+5,2)
    # cabeza
    hy=5
    fur(g,C,hy+7,9.2,7.6,MU,31,.12,tex=.5)     # capucha de musgo
    fur(g,C+1,hy+8.4,7.3,6,['G','l','l','l'],9,0,tex=.2)
    stamp(g,["gg..","Glg.","lGGg",".Gg."],C-12,hy+6); stamp(g,["..gg",".gGG","gGGg",".gg."],C+9,hy+6)   # orejas
    stamp(g,[".gGggggGgg.","gkkkgggkkkg","gkykGlGkykg",".gggGGGggg.","...GgGgG..."],C-4,hy+6)     # ceño, ojos y nariz
    if pose in('alza',) or gig: stamp(g,["kkkkkkkkk","kqkrrrkqk","kqeeeeekq","kqkeeekqk",".kkkkkkk."],C-3,hy+11)
    else: stamp(g,["q.......q","qgkkkkkgq","PggggGggP"],C-3,hy+11)
    return rows(g)
def rasho(fr=0,pose='q',blink=False):
    """dios del trueno: pelo de rayo, ojos sin pupila que brillan, torso de bronce con manto azul y brazales; de la cintura abajo, tormenta"""
    g=grid(38,30); X=13
    # torso: manto azul cruzado sobre el pecho
    stamp(g,["...ppPp...",".cPpppPpm.","cBpPppPppm","BBBpmmpPpm","bBBBppmpm.",".bBcBBpmm.",".yOyyOyOy.","..bBBcBb..","..bBbBBb.."],X+1,12)
    S=['m','p','P']; M=['W','m','p']; f=lambda x,y: stamp(g,["yOy","OyO"],x,y)
    if pose=='q':
        limb(g,X+2,14,X-1,18,1.9,1.6,S,1,tex=0); f(X-3,18); stamp(g,["pp"],X-2,20)
        limb(g,X+10,14,X+13,17,1.9,1.6,M,2,tex=0); f(X+12,17); stamp(g,["pm"],X+13,19)
    elif pose=='golpe':
        limb(g,X+2,14,X-2,16,1.9,1.6,S,1,tex=0); f(X-5,15); stamp(g,["pp"],X-6,17)
        limb(g,X+10,14,X+14,14,1.9,1.6,['m','p','p'],2,tex=0); stamp(g,["yOp","Oyp","yOm"],X+15,13)
    else:
        limb(g,X+2,14,X-2,9,1.9,1.6,S,1,tex=0); f(X-4,6); stamp(g,["p.p","ppm"],X-4,4)
        limb(g,X+10,14,X+14,9,1.9,1.6,M,2,tex=0); f(X+13,6); stamp(g,["p.p","ppm"],X+13,4)
    stamp(g,["bBc","bBB",".bB"],X,13)   # hombro del manto
    H=[["....y.....y...","..y.yy...yy...","..yyqy.y.yqy.y",".yyqqyyyyqyyyy","..yyyqyyqyyyO.",".yOyyyyyyyOyO.","yyOpyppypyOO..",".yOppppppppO..","..OWWppWWppO..","..OcqppcqpmO..","...ppppppmm...","...ppPmppm....","....pmmmm....."],
       ["...y......y...","..yy.y...yyy..",".y.yqyy.yyqy..","..yyqqyyyqyyy.",".yyyyqyyqyyyyO",".yOyyyyyyyOyO.",".yOpyppypyOOy.",".yOppppppppO..","..OWWppWWppO..","..OcqppcqpmO..","...ppppppmm...","...ppPmppm....","....pmmmm....."]][1 if fr==1 else 0]
    if pose!='q': H[11]="...ppkkkpm...."
    stamp(g,H,X-1,0)
    if blink: stamp(g,["mmppmmp"],X+2,9)
    return rows(g)
def nube(k=0,fr=0):
    """nube de tormenta: k 0 = lomo de atrás, 1 = delante con rayo"""
    g=grid(44,18); R=['n','1','2','2','3','3','4']; j=[0,1,0,-1][fr]; z=[0,0,1,1][fr]
    if k==0:
        for x,y,r,s in((11,8+z,6,1),(20,6,6.6,2),(31,7+(1-z),6.2,3),(37,10,4,4)): fur(g,22+(x-22)*.8,y+1.5,(r+j*.2)*.84,r*.62,R[:5],s,.06,tex=.35)
    else:
        for x,y,r,s in((6,10,5,5),(37,10,5.4,6),(13,10+z,6.4,7),(30,10+(1-z),6.8,8),(21.5,11,7,9)): fur(g,22+(x-22)*.84,y,(r+j*.15)*.86,r*.64,R,s,.06,tex=.35)
        stamp(g,["..yy.","..qy.",".yy..",".yqy.","..yy.",".yy..",".y..."] if fr%2 else ["...yy","..yy.",".qyy.","..qy.",".yy..",".y..."],[16,26,20,24][fr],[8,7,8,8][fr])
    return rows(g)
if __name__=='__main__':
    sheet([rin(),rin(1),rin(0,'estocada'),rin(0,'saluda'),kiro(),kiro(1),kiro(0,'golpe'),kiro(0,'x'),tenebris(),tenebris(1),tenebris(0,'x'),rasho(),rasho(1,'golpe'),rasho(0,'alza'),nube(0),nube(1),nube(1,1),trelgon(),trelgon(1),trelgon(0,'golpe'),trelgon(0,'alza'),trelgon(0,'q',True)],'g6.png',5,8)
