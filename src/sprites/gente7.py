from base import *
import base
from gente5 import inclina
# Tanda 3 (Seba 23-12): 15 heroes. Piel clara: s/S rosada, z/Z palida. a/d = pelirrojo
base.CH.update({'s':'#f0c39c','S':'#c98862','z':'#fbe2cb','Z':'#dba98f','a':'#9c3f1c','d':'#d0662c'})
F={0:(0,0),1:(-1,0),2:(0,-1)}
W,H,C=44,31,21      # piso = ultima fila
def corta(g,ys): return [''.join(r) for i,r in enumerate(g) if i not in ys]
def nuevo(): return grid(W,H)
def pies(g,xl,xr,L,R,fr):
    o=F[fr]; y=H-len(L)
    stamp(g,L,xl,y+o[0]); stamp(g,R,xr,y+o[1])
def br(g,x0,y0,x1,y1,ramp,s=1,r=1.7,r1=1.4): limb(g,x0,y0,x1,y1,r,r1,ramp,s,tex=0)
def lire(fr=0,pose='q',blink=False):
    """elfa arquera: melena rubia larga, tiara de hojas, orejas en punta, tunica azul con esclavina verde y carcaj"""
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'
    stamp(g,["q.e.q.","ReqRe.",".mWWm.",".WmmW.",".wWmW.","..wWmW","..wWmW","...www"],C-11,12)       # carcaj
    limb(g,C-4,11,C-8,23,3,1.5,['o','O','O','y','y'],1,tex=.5)                                         # melena
    pies(g,C-4,C+1,["zzs.","GGg.","WWm.","wWWm","wwww"],["zzS.","GGg.","WWm.","wWWm","wwww"],fr)
    stamp(g,["..gGGGGg..",".gGlGGlGGg","gGlGBBBGGg","GGbBcBBbGg",".gbBcBBbg.","..wWOyWw..",".gBBcBBBb.","gbBbBcBbBg",".g.bBb.bg."],C-5,14)
    if gol: br(g,C+3,16,C+9,15,['Z','s','z']); stamp(g,["wW","zz"],C+9,14); br(g,C-3,16,C-6,14,['Z','s','z'],2); stamp(g,["zz.","Wwz"],C-5,12)
    elif x: br(g,C+4,16,C+8,11,['Z','s','z']); stamp(g,[".z","zz","wW"],C+8,8); br(g,C-4,16,C-7,19,['Z','s','z'],2); stamp(g,["wW","zz"],C-8,20)
    else: br(g,C+4,16,C+6,20,['Z','s','s']); stamp(g,["wW","zz"],C+6,20); br(g,C-4,16,C-6,20,['Z','s','z'],2); stamp(g,["wW","zz"],C-7,20)
    stamp(g,["....OyyyyO....","..OyyqqyyyyO..",".OyyqyyyyyyyO.",".yyqyyyyqyyyy.","OyGlyGyGlyGlyO","OylGOyOlGOyGOy","OyOOzzzzOzzzO.","zZOzkkzzzkkzy.",".zZzqGzzzqGzO.","OZOzzzzzzzzzy.","Oy.Zzzz1zzzO..",".yo.Zzeezz.y.."] if 0 else
      ["....OyyyyO....","..OyyqqyyyyO..",".OyyqyyyyyyyO.",".yyqyyyyqyyyy.","OyGlyGyGlyGlyO","OylGOyOlGOyGOy","OyOOzzzzOzzzO.","zZOzkkzzzkkzy.",".zZzqGzzzqGzO.","OZOzzzzzzzzzy.","Oy.ZzzeezzzO..",".yo.ZZzzZ..y.."],C-7,2)
    if blink: stamp(g,["zz","kk"],C-3,9); stamp(g,["zz","kk"],C+2,9)
    if gol: inclina(g,-1,20) if 0 else None
    return corta(g,(23,24,25))
def takichi(fr=0,pose='q',blink=False):
    """asesino encapuchado: rostro palido con marcas, ojos violeta, cota gris con cintas, vendas y capa rota"""
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'
    K=["..nnnnnnnn..",".nnn1nnnnnn.","nnn1nnnnnnnn","nn1nnnnnn1nn","nn1nnnnnn1nn","nn1nnnnnnn1n","nnnnnnnnnnnn","nvn.nn.nnnvn","n..n..n..n.n"] if not gol else ["....nnnnnnn","..nnnn1nnnn","nnnnn1nnnnn","nn1nn1nnnn.","n.nnnnnn...","nvn.nn.....",".n.n......."]
    stamp(g,[r.replace('n','A').replace('1','D') for r in K],C-6 if not gol else C-11,15)
    if gol:
        limb(g,C-1,22,C-6,27,1.9,1.5,['w','W','1'],1,tex=0); stamp(g,["wWn","www"],C-9,28)
        limb(g,C+2,22,C+7,25,1.9,1.5,['w','1','2'],2,tex=0); stamp(g,["n1n.","wWW.","wWWm","wwww"],C+6,26)
    else: pies(g,C-4,C+1,["n1n.","n2n.","wWm.","wWWm","wwww"],["n1n.","n2n.","wWm.","wWWm","wwww"],fr)
    stamp(g,["..vnnnnv..",".n2vnnv2n.",".12v33v21.",".122vv221.","..1v22v1..","..DvIBvD..",".n1D22D1n.",".nD1nn1Dn.","..n....n.."],C-5,14)
    S=['n','1','2']
    def mano(xx,yy): stamp(g,["qPq","zzZ"],xx,yy)
    if gol: br(g,C+4,16,C+8,17,S); mano(C+8,16); br(g,C-3,16,C+3,19,S,2); mano(C+3,19)
    elif x: br(g,C+4,16,C+7,14,S); mano(C+7,12); br(g,C-4,16,C-7,14,S,2); mano(C-9,12)
    else: br(g,C+4,16,C+6,19,S); mano(C+5,19); br(g,C-4,16,C-6,19,S,2); mano(C-8,19)
    stamp(g,["......AAA.....","....AADAAA....","...ADIAvAAA...","..ADIAAvAAAA..",".AADAAAAAAAAA.",".ADAAkkkkkkAA.",".ADAk34k43kkAA",".ADAzz4zz4zzA.",".ADAkkzezkkzA.",".AAzzvzezzvzA.",".AAZzzzzzezzA.","..AAZzZzzzzA..","...AAAZzzA....","....vAAAAv...."],C-7,1)
    if blink: stamp(g,["zz"],C-3,9); stamp(g,["zz"],C+2,9)
    if gol: inclina(g,2,20)
    return corta(g,(23,24,25))
def enanoPies(g,fr,L,R): pies(g,C-7,C+1,L,R,fr)
def jurgen(fr=0,pose='q',blink=False):
    """enano constructor: barba pelirroja trenzada con cuentas de oro, gafas de forja, capa roja, delantal de cuero y herramientas"""
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'
    limb(g,C,17,C,26,8.6,9.4,['r','r','R','R'],3,tex=.25)
    for i in range(W):
        if g[H-1][i]!='.': g[H-1][i]='.'
    for i in range(W):
        for y in (H-2,H-3,H-4):
            if g[y][i]!='.' and abs(i-C)<7: g[y][i]='.'
    enanoPies(g,fr,["n1n1n..","wWWWw..","wWOmWw.","wwwwww."],["n1n1n..","wWWWw..","wWOmWw.","wwwwww."])
    stamp(g,["..wWWWWWWWWw..",".wWWmWWWWmWWw.",".wWmWWWWWWmWw.",".wWWWWWWWWWWw.",".wwOwwyOOywOww","..wWmwOyyOwWm.","..n12122122n.."],C-7,20)
    stamp(g,["Om","mO"],C-7,25); stamp(g,["3.","23"],C+6,24)
    S=['w','W','m']
    def mano(xx,yy): stamp(g,["OOO","sss","Sss"],xx,yy)
    if gol: br(g,C+7,18,C+10,19,S,1,2.6,2.2); mano(C+10,18); br(g,C-7,18,C-2,22,S,2,2.6,2.1); mano(C-2,21)
    elif x: br(g,C+7,18,C+11,14,S,1,2.6,2.2); mano(C+10,10); br(g,C-7,18,C-9,22,S,2,2.6,2.1); mano(C-11,22)
    else: br(g,C+7,18,C+9,21,S,1,2.6,2.2); mano(C+8,22); br(g,C-7,18,C-9,22,S,2,2.6,2.1); mano(C-10,22)
    stamp(g,["R.","RR","rR"],C-9,15); stamp(g,[".R","RR","Rr"],C+8,15)
    stamp(g,[".....aaaaaa.....","...aaddddddaa...","..adddOddOddda..","..wwwwwwwwwwww..",".wOOOOwwOOOOww..",".wOcBOWWOcBOw...",".aOBbOddOBbOda..",".aaOOasssOOsad..","..aakkssskkSda..","..dSqBsSsqBsSd..",".adsssSeessssda.",".adddddSSdddddda","aaddaddddddaddda","aadddakkkkadddda",".addddaddadddda.",".aaddaddddaddaa.","..aadaddddadaa..","...aOyaddaOya...","...addaddadda...","....da.aa.da...."],C-8,3)
    if pose!='q': stamp(g,["kkkk","keek"],C-2,15)
    if blink: stamp(g,["ss"],C-5,12) ; stamp(g,["ss"],C+1,12)
    return corta(g,(5,18,24,25))
def vario(fr=0,pose='q',blink=False):
    """ilusionista: mascara mitad sol y mitad luna, chaqueta magenta, guantes blancos y capa de noche estrellada"""
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'; w=1 if x else 0
    for y in range(14,29):
        k=4.5+(y-14)*(.62 if x else .33)
        for i in range(W):
            dx=i-(C-1)
            if abs(dx)<=k: g[y][i]='N' if abs(dx)>k-1 else 'n' if (i+y)%7 else 'E'
    for (a,b,c) in((C-7,20,'q'),(C+5,22,'4'),(C-6,25,'h'),(C+7,26,'q'),(C-9,24,'4'),(C+9,23,'h')):
        if g[b][a]!='.': g[b][a]=c
    for i in range(W):
        if g[28][i]!='.' and (i+fr)%3==0: g[28][i]='.'
    pies(g,C-4,C+1,["n1n.","nnn.","n1n.","nnyk","kkkk"],["n1n.","nnn.","n1n.","nnyk","kkkk"],fr)
    stamp(g,["..NqqqqN..",".NMhqqhMN.","NMMNqqNMMN","NMMNyhNMMN",".NMMNNMMN.","..NMyMMN..",".NMMNNMMN.",".NMN..NMN.",".NN....NN."],C-5,14)
    S=['N','M','M']
    def mano(xx,yy): stamp(g,["yOy","qqq","4qq"],xx,yy)
    if gol: br(g,C+4,16,C+9,15,S); stamp(g,["yqq","Oqq","y.q"],C+9,14); br(g,C-4,16,C-6,19,S,2); mano(C-8,19)
    elif x: br(g,C+4,16,C+9,12,S); mano(C+9,9); br(g,C-4,16,C-9,12,S,2); mano(C-11,9)
    else: br(g,C+4,16,C+6,19,S); mano(C+6,19); br(g,C-4,16,C-6,19,S,2); mano(C-8,19)
    stamp(g,[".....y..nnn......","..y..y.nnnnnn....","...y.yynn1nnnn...","....yyyynnn1nnn..",".yy.yOyyqqqqqn1n.","...yOyyyyqqqqqnn.","..yyOyyyyqqqqq4n.","yyyOykkyyqkkqq4n.","..yOykkyyqkkqq4n.",".yyOykkyyqkkqq4n.","y..OOyyyyqqqqq4n.",".y.yOkyyyqqkq4n..","..y.OOkkkkkq44n..",".y..yOOyyqq44n...","...y.y.OO44......"],C-9,0)
    if x: stamp(g,["ykkkkkkq",".ykeekq."],C-4,11)
    return corta(g,(24,25))
def lei(fr=0,pose='q',blink=False):
    """danzante de los abanicos: coleta alta, mascara negra, piel morena, panuelo y fajin celestes, pantalon ancho"""
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'
    # coleta alta que cae
    limb(g,C-5,3,C-10,9,2.6,2.2,['n','n','1','B'],1,tex=.35); limb(g,C-10,9,C-10,17,2.2,1,['n','n','1','B'],2,tex=.35)
    stamp(g,["cBc.","BcBc","c..B"],C-13,15) if 0 else None
    if gol: stamp(g,["...cB","cBBcc",".cb.."],C-10,16)
    else: stamp(g,["....cc","..cBBc","cBBb..",".cb..."],C-10,14)
    if gol:
        limb(g,C-2,22,C-7,26,2.6,2,['n','n','1'],1,tex=.2); stamp(g,["cBc","mm."],C-10,27)
        limb(g,C+2,22,C+7,26,2.8,2.2,['n','1','2'],2,tex=.2); stamp(g,["cBc.","mmmm"],C+6,28)
    else:
        pies(g,C-6,C,["..nnnn","nn1nnn","n1nnnn","n1nnn.",".cBc..",".mmm.."],["nnnn..","nnn1nn","nnnn1n",".nn1nn","..cBc.","..mmmm"],fr)
    stamp(g,["..mppm..",".nnmmnn.",".n1nn1n.","..nn1n..","..Wmpm..","..mWmm..",".cBcBBc.",".BbBcBb.",".nn1nnn."],C-4,14)
    stamp(g,["Bc","cB",".c"],C-5,20)
    S=['W','m','m','p']
    def mano(xx,yy): stamp(g,["n1n","nn1",".mm"],xx,yy)
    if gol: br(g,C+3,16,C+8,16,S,1,1.4,1.2); stamp(g,["n1m","nnm"],C+8,15); br(g,C-3,16,C-7,13,S,2,1.4,1.2); stamp(g,["mm.","n1n"],C-9,11)
    elif x: br(g,C+3,16,C+7,12,S,1,1.4,1.2); stamp(g,[".mm","n1n","nn."],C+7,9); br(g,C-3,16,C-7,12,S,2,1.4,1.2); stamp(g,["mm.","n1n",".nn"],C-9,9)
    else: br(g,C+3,16,C+5,19,S,1,1.4,1.2); mano(C+5,19); br(g,C-3,16,C-5,19,S,2,1.4,1.2); mano(C-6,19)
    stamp(g,["cBBBBcc","BcBBBBc",".bbBbb."],C-3,13)
    stamp(g,["...nnnnn...","cBnnn1Bnnn.","Bcnn1nnBnnn","nnn1nnnnnnn","nnnmmpmpppn","nnmmpppppp.","nnmkkppkkp.","nnmpqkmqkp.","nmmmpppppm.","cmn1nnnn1n.",".Wnnnnnnn..","...nnnnn..."],C-5,2)
    if blink: stamp(g,["mp","kk"],C-2,8); stamp(g,["mp","kk"],C+2,8)
    if gol: inclina(g,2,21)
    return corta(g,(23,24))
def aethar(fr=0,pose='q',blink=False):
    """mago de las runas: capucha y capa cafe con inscripciones blancas, tunica azul al centro, ribetes de oro, cara de sombra"""
    g=nuevo(); x=pose!='q'
    for y in range(12,30):
        k=5+(y-12)*(.36 if pose!='x' else .5)
        for i in range(W):
            dx=i-C
            if abs(dx)<=k:
                e=k-abs(dx); g[y][i]='m' if e<1 and dx<0 else 'w' if e<1.2 else ('W' if (i*2+y//4)%7 else 'w') if dx>0 else ('W' if (i+y//5)%5 else 'm')
    # inscripciones
    for i,(a,b) in enumerate([(-6,17),(-7,20),(-7,23),(-8,26),(6,17),(7,20),(7,23),(8,26)]):
        stamp(g,[["q.","qq",".q"],["qq","q.",".q"],[".q","qq","q."],["q.",".q","qq"]][i%4],C+a-(1 if a>0 else 0),b)
    # tunica central
    stamp(g,["yBBBBy","ObBcBO","ybcBby","ObBcBO","OyOOyO","ybBBby","ObcBbO","ybBcby","ObBBbO","ybcBby","ObBcbO","ybBBby","ObbBbO","yb..by"],C-3,16)
    stamp(g,["yOy","OcO","yOy"],C-2,14)
    for i in range(W):
        for y in(28,29):
            if g[y][i]!='.' and (i+fr*2)%5==0: g[y][i]='.'
        if g[27][i]!='.' and abs(i-C)>3: g[27][i]='O' if i%3 else 'y'
    S=['w','W','m','p']
    if x:
        if pose=='golpe': br(g,C+6,17,C+12,17,S,1,2.3,3); stamp(g,["yB.","ycB","yB."],C+14,16); br(g,C-6,16,C-8,21,S,2,2.2,2.7); stamp(g,["OyO","cBc"],C-9,23)
        else: br(g,C+6,17,C+12,12,S,1,2.4,3); stamp(g,["c.c","BcB",".B."],C+12,8); br(g,C-6,17,C-12,12,S,2,2.4,3); stamp(g,["c.c","BcB",".B."],C-14,8)
    else:
        br(g,C+6,16,C+8,21,S,1,2.2,2.7); stamp(g,["OyO","cBc"],C+7,23); br(g,C-6,16,C-8,21,S,2,2.2,2.7); stamp(g,["OyO","cBc"],C-9,23)
    stamp(g,["......WW.......","....WWmpW......","...WmppmmW.....","..WmpmmmmmW....",".WmpmWWWWmmW...",".WmmkkkkkkmWw..","WmpkkkkkkkkmWw.","WmmkkkkkkkkmWw.","Wmpkccknccknmw.","WmmkcqkkcqkmWw.","WmpkkkkkkkkmWw.",".WmmkkkkkkmWww.","..WmpykkypmWw..","...WWqmmqWWw..."],C-7,2)
    if x: stamp(g,["qqkkqq"],C-3,10); stamp(g,["c....c"],C-3,12)
    return corta(g,(19,22))
def pippin(fr=0,pose='q',blink=False):
    """ladron ilusionista: fedora que tapa los ojos, sonrisa, gaban negro con ribetes de oro y forro dorado"""
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'
    K=["nn1nnnnnnnn","n1nnnnnnnnn","n1nnnnnnnnn","nn1nnnnnn1n","nn1nnnnnn1n","On1nnnnn1nO",".OnnnnnnnO.","..Ony.ynO.."]
    stamp(g,K,C-6,19)
    pies(g,C-4,C+1,["n1n.","n1n.","1nn.","nnnO","kkyy"],["n1n.","n1n.","1nn.","nnnO","kkyy"],fr)
    stamp(g,["n1nn..nn1n","n1nO44On1n","1nnOnnOnn1","nnOynnyOnn","n1OnynnO1n",".nOynnyOn.",".nyOOOOyn.",".1Onn1nO1.","n1On..nO1n","nOy....yOn"],C-5,14)
    S=['n','n','1']
    def mano(xx,yy): stamp(g,["yOy","n1n",".nn"],xx,yy)
    if gol: br(g,C+4,16,C+8,15,S); stamp(g,["On1","ynn"],C+8,14); br(g,C-4,16,C-6,20,S,2); mano(C-7,20)
    elif x: br(g,C+4,16,C+8,11,S); stamp(g,["n1n","nn.","yOy"],C+7,8); br(g,C-4,16,C-9,14,S,2); stamp(g,["n1","nn","Oy"],C-11,12)
    else: br(g,C+4,16,C+7,18,S); mano(C+7,17); br(g,C-4,16,C-6,20,S,2); mano(C-7,20)
    stamp(g,["nn","1nn","n1n"],C-6,12); stamp(g,[".nn","nn1","n1n"],C+3,12)
    stamp(g,["....nnnn.nnn....","...nn1nnnn1nn...","...n12nnnnnnn...","...n1nnnnnnnn...","...yyyOyyyyOO...","..nOOOoOOOOoOn..","nn11nnnnnnnn1nn.",".nnn111111nnnnnn","...nkkkkkkkkn...","...nSsssSsssn...","....SskssskS....","....nSqkkqSn....",".....nSSSn......"],C-8,2)
    return corta(g,(24,25))
def bambaa(fr=0,pose='q',blink=False):
    """chaman viejo: gorro morado de puntas con flecos y dientes, pelo blanco, ojo que brilla, olla de brebaje, capa y pies descalzos"""
    g=nuevo(); x=pose!='q'
    pies(g,C-5,C+1,["mpm..","mpm..","WmmW.","pmpmp"],["mpm..","mpm..","WmmW.","pmpmp"],fr)
    stamp(g,["..wWWWWWWw...",".AADDwWDDDAA.",".ADDDmWDDDDA.","AADIDDwDDIDDA","OmqOmyOmqOmqO","ADDDwDDDDwDDA","ADIDDwDDwDDDA","ADDDDwDDwDIDA","AADDDDwDDDDDA",".AAD.DDDD.AA.","..A...DA..A.."],C-7,16)
    stamp(g,["4q4..","q4q4.",".q4q.",".4q4.","..q4.","..4.."],C-7,14)
    S=['W','m','m','p']
    if pose=='golpe': br(g,C-6,18,C-9,20,S,2,2,1.6); br(g,C+5,18,C+10,14,S,1,2,1.6); stamp(g,["OyO","mpm"],C+10,12)
    elif x: br(g,C-6,18,C-10,14,S,2,2,1.6); br(g,C+5,18,C+9,14,S,1,2,1.6); stamp(g,["OyO","mpm"],C+9,12)
    else: br(g,C-6,18,C-9,20,S,2,2,1.6); br(g,C+5,18,C+9,18,S,1,2,1.6); stamp(g,["OyO","mpm"],C+9,17)
    ox,oy=(C-15,10) if pose=='x' else (C-14,18)
    stamp(g,["1GlGlG1.","12GGG21p",".12221.p",".1nnn1..","..111..."],ox,oy)
    stamp(g,["A............A.","DA..........AD.","IDA........ADI.",".DDAADDDDAADD..","..DIDDDIDDDD...","..ADDIDDDIDA...",".ADDDDDDDDDDA..",".OmOqOmOqOmOA..","..q4qmmmmmq.q..",".q4qmkkmkkmq...",".4q4mqvmqkmq4..","..qmmmmpWmmm...",".q4mWmppWWmW...",".4q4qqmkkqm4...","..q4q4qqq4q....","...4q4q4q4.....",".....q4q......."],C-8,1)
    if x: stamp(g,["kkkk","keek"],C-1,14)
    if blink: stamp(g,["mm"],C+1,11)
    return corta(g,(22,23,25))
if __name__=='__main__':
    L=[]
    for f in(lire,takichi,jurgen,vario,lei,aethar,pippin,bambaa): L+=[f(),f(1),f(0,'golpe'),f(0,'x')]
    sheet(L,'g7.png',5,8)
