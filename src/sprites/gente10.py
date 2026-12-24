"""Ronda de Seba (24-12, V23.4): Vario, Gaia, Pippin, Bambaa, Anya, Fatum, Henrik y Ronin, otra vez desde su modelo original.
Lo que manda en cada uno: Vario = máscara redonda sol/luna que sonríe y chaqueta magenta · Gaia = despierta, ojos violeta, vestido
con hojas · Pippin = bandido ilusionista con monedas · Bambaa = bruja vieja del bosque, morada · Fatum = mago de cementerio que
transa con almas y fuego del infierno."""
from base import *
from gente7 import nuevo,pies,br,C
from gente5 import inclina,F
import base; base.CH['t']='#fbe2cb'
def vario(fr=0,pose='q',blink=False):
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'
    pies(g,C-4,C+1,["n1n.","n1n.","n1n.","nnnn","kkkk"],["n1n.","n1n.","n1n.","nnnn","kkkk"],fr)
    stamp(g,["..NMqqqqMN..",".NMMhqqhMMN.",".NMhMqqMhMN.","NMMnMqqMnMMN","NMMnMyyMnMMN",".NMnMMMMnMN.","..NnMyyMnN..","..NMMnnMMN..","..NMN..NMN..","..NN....NN.."],C-6,17)
    S=['N','M','h']
    def mano(xx,yy): stamp(g,["yOy","qqq","q4q"],xx,yy)
    if gol: br(g,C+5,19,C+9,18,S); stamp(g,["yqq","Oqq","y4q"],C+9,17); br(g,C-6,19,C-7,22,S,2); mano(C-9,23)
    else: br(g,C+5,19,C+7,22,S); mano(C+6,23); br(g,C-6,19,C-7,22,S,2); mano(C-9,23)
    M=["........y..........","...y....y..........","....y..yyyqqq......",".....yyyyyqqqqq....","...yOyyqyyqqqqq4...","....OyyyyyqqqqqN...",
       "yyyyOykkyyqqkkq4...","....OykkyyqqkkqN...","...yOykkyyqqkkq4...","..y.OkyyyyqqqqkN...","....OykkyyqqkkqN...",".....OykkkkkkqN....","....y.OyykkqqN.....","...y...OOyq4......."]
    if x: M[10]="....OykkkkkkkkqN..."; M[11]=".....OykeeeekqN...."
    stamp(g,M,C-11,5)
    if blink: 
        for i in range(2): stamp(g,["yy","yy"],C-5,11); stamp(g,["qq","qq"],C+1,11)
    if gol: inclina(g,1,22)
    return rows(g)
def gaia(fr=0,pose='q',blink=False):
    g=grid(30,29); X=8; A=pose!='q'
    V=["...qqGvGqq4...","..qqGqqqGqq4..","...qqGqGqq4...","...GlGvGlGg...","...qqPqqPq4...","..qqPqqqqPq4..","..qqPqqqqPq44.",".qqPqqqqqqPq4.",".qqPqGqqqGPq4.","qGlqGlGqGlGqG4","..GlGvGlGvGlG.","....G..lG....."]
    if fr==1: V[-2:]=[".GlGvGlGvGlG..","..G..l.G..l..."]
    if fr==2: V[-2:]=["..GlGvGlGvGlG.","....G..l..G..."]
    for (x0,x1,c) in((1,2,'G'),(2,3,'g')):   # mechon largo que cae atras, como en el original
        limb(g,X+2,11,X+0,21,2,1,['g','G','G','l'],1,tex=.3)
    stamp(g,V,X,15)
    limb(g,X+3,17,X+2,20,1.4,1.1,['P','q','q'],1,tex=0); stamp(g,["qP"],X+1,21)
    limb(g,X+11,17,X+13,18,1.4,1.1,['4','q','q'],2,tex=0); stamp(g,["qq","qP"],X+13,17)
    H=["......l.v.l...","......GlvlG...",".....lGGGGGl..","....GGlGGGGGg.","...GGlGGGlGGGg","..GGlGGGGGGGGg","..GGGGqGGqGGGg","..GgGqqqqqqqGg","..GgqAAqqqAAqg","..GgqvIqqqvIqg","..GgqvqqqqvqqG","..gGqqqqqqqqPg","..gG.qqqeqqP..","..gG..PqqqP..."]
    if A: H[8]="..GgqhhqqqhhqG"; H[9]="..GgqqvqqqqvqG"; H[10]="..Ggqvhqqqvhqg"
    stamp(g,H,X-1,2)
    if blink and not A: stamp(g,["qq","qq","AA"],X+4,10); stamp(g,["qq","qq","AA"],X+9,10)
    return rows(g)
def pippin(fr=0,pose='q',blink=False):
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'
    # capa morada con forro de oro, abierta
    stamp(g,["...ADDDDDDDDA...","..ADIDDDDDDDDA..","..ADDDDDDDDIDA..",".ADIDDDDDDDDIDA.",".ADDDDDDDDDDDDA.",".ADDDDDDDDDDIDA.","ADIDDDDDDDDDDDDA","ADDDDDDDDDDDIDDA","yADDDDDDDDDDDDAy",".yAADDADDADDAAy.","..yOy.yOOy.yOy.."],C-8,17)
    pies(g,C-4,C+1,["wWW.","wWW.","nn1.","nnnn","kkkk"],["wWW.","wWW.","nn1.","nnnn","kkkk"],fr)
    stamp(g,["..4q44q4..",".n14qq41n.",".n1y44y1n.",".n1n44n1n.",".n1y44y1n.","OwOwyywOwO",".wyOkkOyw.",".wWWwwWWw."],C-5,17)
    S=['4','q','q']
    def mano(xx,yy): stamp(g,["yOy","sss","Sss"],xx,yy)
    if gol: br(g,C+4,19,C+8,18,S,1,1.8,1.5); stamp(g,["yss","Oss","ySs"],C+8,16)
    else: br(g,C+4,19,C+7,20,S,1,1.8,1.5); mano(C+7,19)
    # bolsa de monedas robada
    br(g,C-4,19,C-6,21,S,2,1.8,1.5); stamp(g,["..yOy.yy.",".yqOyyOqy","..wOOOOw.","...wmmw..","..wWmmWw.",".wWmyymWw",".wWyOOyWw",".wWmyymWw","..wwwwww."],C-14,20); stamp(g,["ss","sS"],C-7,22)
    # sombrero ancho, antifaz y sonrisa
    M=["......nnnn.nnn......",".....n1nnnnn1nn.....","....n12nnnnnnnnn....","....OyyyyyyyyyyO....","....oOOOyqyOOOOo....","nn...nnnyOynnn....nn","n111nnnnnnnnnnnn111n",".nnn1111111111nnnn..",
       "....DDDDDDDDDDDD....","...IDyyqDDDDyyqDI...","....DDyyDDDDyyDD....","....sDDDssssDDDs....","....sksssssssskS....","....SskqqqqqqkSS....",".....SskkkkkkSS.....",".....kSsssssSSk.....","......kkkkkkkk......"]
    if x: M[9]="...IDqqqDDDDqqqDI..."; M[10]="....DqyqDDDDqyqD...."
    stamp(g,M,C-10,3)
    if blink: stamp(g,["DDD","kkk"],C-5,12); stamp(g,["DDD","kkk"],C+2,12)
    if gol: inclina(g,1,22)
    return rows(g)
def bambaa(fr=0,pose='q',blink=False):
    g=nuevo(); x=pose=='x'
    pies(g,C-5,C+1,["mpm..","mpm..","pmpmp"],["mpm..","mpm..","pmpmp"],fr)
    stamp(g,["...ADIDDDDIDA...","..ADIDDDDDDIDA..","..ADDqoqoqoDDA..",".ADIDDoqkqoDDIA.",".ADDDDDoqoDDDDA.",".ADIDDwwwwwDDIA.","ADDDDIDDDDIDDDDA","ADIDDIDDDDIDDIDA","ADDDDIDDDDDDDDDA","ADIDADDIDADDADIA",".ADA.ADIA..ADA..","..A...DA....A..."],C-8,17)
    S=['A','D','D','I']
    br(g,C-6,19,C-8,22,S,2,2.2,1.9); stamp(g,["mpm",".m.m"],C-10,24)
    if pose=='golpe': br(g,C+5,21,C+9,20,S,1,2.2,1.8); stamp(g,["mpp","pmp"],C+10,18)
    else: br(g,C+5,21,C+8,22,S,1,2.2,1.8); stamp(g,["mpp","pmp"],C+9,21)
    stamp(g,[".ww..","wGlw.","GluG.","gGlG.",".gg.."],C-3,23)     # frasco de brebaje al cinto
    M=["AA..................","DIDA................",".ADIDAA.............","...ADIDDDDA.........","....ADIDDDDDA.......","....ADIDDDDDDA......","...AADIDDDDIDDA.....","..OqOyOqOyOqOyO.....",
       "..ADAnnnnnnnnnDA....","..ADqqppppppppDA....","..AD4qpkkpppkkpD....","..ADqqpkvpppkvpp....","...D4qmpppppmPPPk...","..qDq4mpmpppmpPPPk..","..q4qqmppppppkmPPk..","...q4q4mkkkkkppkPk..","..4q4qqqmkqkkpmk....","...q4q4q4mpppppk....","....q.q4q4mpppk....."]
    if x: M[10]="..AD4qphhppphhpD...."; M[11]="..ADqqpvqpppvqpp...."
    stamp(g,M,C-9,2)
    if blink: stamp(g,["pp","kk"],C-2,12); stamp(g,["pp","kk"],C+3,12)
    if pose=='golpe': inclina(g,1,22)
    return rows(g)
def fatum(fr=0,pose='q',blink=False):
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'
    # tunica rota que arde en verde por abajo
    T=["...n1nnnnnnn1n...","..n11nnnnnnn11n..","..n1nnnnnnnnn1n..",".n1nnnjJJjnnnn1n.",".n1nnjJuuJjnnn1n.",".n1nnjJuuJjnnnnn.","n1nnnnjJJjnnnn1nn","n1nn1nnjjnnn1nn1n","n1nn1nnnnnnn1nn1n","nnn1nnn1nn1nn1nnn","jn1njnn1nnnjnn1nj","Jjnn.jn1nj.Jjnn.J","uJj...jnJ...uj..u"]
    if fr==1: T[-2:]=["J.jnnj.n1nj.jnnjJ","uJ.jJ..jnJ...uJju"]
    if fr==2: T[-2:]=[".Jjnj.jn1nJ.njJ.J",".uJj...jnj..uJj.u"]
    stamp(g,T,C-8,18)
    stamp(g,["4q......q4","q4kq..qk4q",".O.OyyO.O.","...yqqy...","....qkq..."],C-5,17)       # hombreras de hueso y cadena de oro con calavera
    stamp(g,["qkqk","qqqq",".kq."],C-2,20)
    S=['n','n','1']
    br(g,C-6,19,C-8,22,S,2,2.2,2); stamp(g,["4q4","q.4"],C-10,23)
    # farol con un alma atrapada
    stamp(g,["...O...","..yOy..",".OoooO.",".OuuuO.",".OqkqO.".replace('qkq','kqk'),".OuquO.",".OJuJO.","OOoooOO",".o...o."],C-12,22)
    if gol: br(g,C+5,19,C+9,18,S,1,2.2,1.8); stamp(g,["q.q","4qq",".4q"],C+9,15)
    else: br(g,C+5,19,C+7,20,S,1,2.2,1.8); stamp(g,["q.q","4qq",".4."],C+7,18)
    M=[".........nn......","......nnn11n.....",".....n11nnnnn....","....n11nnnnnnn...","....n1nkkkknnn...","...n1nk4qqq4knnn.","...n1k4qqqqq4knn.","...n1kqkkqkkqknn.","...n1kqkuqukqknn.","...n1kqkkqkkqknn.","...n1k4qqkqq4knn.","...nnnk4qqq4knnn.","....nnkqkqkqknn..","....nnkqkqkqknn..",".....nnkkkkknn...","......nn1n1nn...."]
    if x: M[7]="...n1kquuquuqknn."; M[9]=M[7]; M[8]="...n1kquqqquqknn."
    if gol or x: M[13]="....nnkkukukknn.."
    stamp(g,M,C-9,2)
    if blink: stamp(g,["qq","kk","qq"],C-2,9); stamp(g,["qq","kk","qq"],C+1,9)
    return rows(g)
# Cara nueva para los que la habian perdido: tres cuartos, piel limpia, ojos con pupila y borde negro contra el pelo
HENRIK=["........O...O.y.........",".......OyO.OyyO.O.......","......OyyyOyyyyOyO......",".....OyqyyyOyyyyyyO.....","....OyqyyOyyyqyyOyyO....","....OyyyOyyOyyyyyOyO....","....oyyOkyOskyyskOyO....",".....oykssssssssskyo....",".....ookwwwsswwwsko.....",".....oksqfksskqfsk......","......ksqfksskqfss......","......kSsssssSssssk.....",".......kSssswwwssk......","........kSSssssSk......."]
HENRIK_P=HENRIK[:9]+[".....oksssssssssk.......","......kwwwsswwwsk......."]+HENRIK[11:]
RONIN=["..........n..n.1........",".......1.nn1nnn1........","......12nnn1nnnnn.......",".....112nn12nnn1nnn.....","....n12nnn1nnnn1nnnn....","....n1nnnn1nnnnnn1nn....","...n11nn1nktnnktnn1n....","....n1nnnkttttttktnn....","....n1nnkkkkttkkkkn.....",".....nnnkteetteettk.....","......nnktekttkettk.....","......nnkZttttttZek.....",".......nkZttkkktek......","........kZZttttZk......."]
ANYA=["......EFFFFFFE..........","....EFHHHHFFFFE.........","...EFHHFFFFFFFFE........","..EFHHFFFFFFFFFFE.......","..EFHF44qqqqq4FFFE......","..EFHF4qqq4qqqq4FE......","..EFH4qq4qqq4qqq3E......","..EFF4q4ttttt4q43E......","..EFF4q4tttttt443E......","..EFF4qkkktttkkkqE......","..EFF4qtHctttHct4E......","...EF4qtbHtttbHt4E......","...EFq4stttttttsqE......","....Eq43tteett3q4.......","....q4qq33tt33qq4......."]
def anya(fr,pose):
    """invocadora del yeti: capucha celeste, melena blanca, vestido azul simple con un ribete, guantes y botas blancas"""
    g=grid(42,34); X,Y=9,6; st=lambda r,x,y: stamp(g,r,x+X,y+Y); gol=pose=='golpe'
    # capa, de una sola pieza
    K=["......EFFFFFFE......",".....EFFFFFFFFE.....","....EFHFFFFFFFFE....","....EFHFFFFFFFFE....","...EFHFFFFFFFFFFE...","...EFHFFFFFFFFFFE...","...EFHFFFFFFFFFFE...","..EFHFFFFFFFFFFFFE..","..EFHFFFFFFFFFFFFE..","..q4qq4qqq4qqq4qqq.."]
    st(K,0,14)
    o=F[fr]
    for x,d in((6,o[0]),(11,o[1])): st(["ts","qq","q4","qqq","kkk"][0:0]+["tt.","q4.","qq4","qqq"],x,24+d)
    st(["..qqqcqqq..",".qq4qqq4qq.","..FHHHHHF..","..FFHHHFF..","..EFFHFFE..","...qcycq...","..FHHHHHF..",".FHHFHFHHF.",".FHFFHFFHF.",".q4qqqqq4q."],4,14)
    S=['F','H','H']
    limb(g,X+5,17+Y,X+3,20+Y,1.7,1.4,S,2,tex=0); st(["qq","tt"],2,21)
    if gol: limb(g,X+13,17+Y,X+17,15+Y,1.7,1.4,S,1,tex=0); st(["q.","qt","qt"],18,13)
    else: limb(g,X+13,17+Y,X+16,16+Y,1.7,1.4,S,1,tex=0); st(["q.","qt","qt"],17,14)
    A=ANYA[:]
    if pose=='p': A[9]="..EFF4qttttttttt4E......"; A[10]="..EFF4qkkktttkkk4E......"; A[11]="...EF4qttttttttt4E......"
    if pose=='x': A[10]="..EFF4qtcqtttcqt4E......"; A[11]="...EF4qtHctttHct4E......"
    st(A,0,0)
    if gol: inclina(g,1,24)
    return rows(g)
if __name__=='__main__':
    import sys; L=[]
    for f in(vario,gaia,pippin,bambaa,fatum): L+=[f(),f(1),f(0,'golpe'),f(0,'x'),f(0,'q',True)]
    for p in('q','golpe','x','p'): L.append(anya(0,p))
    L.append(anya(1,'q'))
    import gente9
    for f in(gente9.henrik,gente9.ronin): L+=[f(0,'q'),f(1,'q'),f(0,'golpe'),f(0,'x'),f(0,'p')]
    import gente7
    L+=[gente7.lei(),gente7.lei(1),gente7.lei(0,'golpe'),gente7.lei(0,'x'),gente7.lei(0,'q',True)]
    sheet(L,sys.argv[1],6,10)
