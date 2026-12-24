from gente7 import *
def kazaro(fr=0,pose='q',blink=False):
    """lancero errante: cabellera cafe salvaje, piel fria azulada con tatuajes que brillan, bufanda azul, pieles y pantalon de cuero"""
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'
    if gol:
        limb(g,C-2,22,C-7,27,2.7,2.2,['w','w','W'],1,tex=.2); stamp(g,["mPmW","wWWw","wwww"],C-10,28)
        limb(g,C+3,22,C+8,26,2.8,2.3,['w','W','m'],2,tex=.2); stamp(g,["mPmW.","wWWWw","wwwww"],C+7,28)
    else: pies(g,C-6,C+1,["wWWWw","wWmWw","wWWWw","PmPmw","wWWw.","wwwww"],["wWWWw","wWmWw","wWWWw","mPmPw",".wWWw","wwwww"],fr)
    stamp(g,["..3433343...",".344333c4332",".3433c3343c2",".24c33c33432","..243c33432.","..2342c3422.","..wOWyyWOw..","..wWWBcWWw..",".wWWWBBWWWw.",".wWwWBcWwWw.","..w..bB..w.."],C-6,14)
    S=['2','2','3','4']
    def mano(xx,yy): stamp(g,["WmW","433","342"],xx,yy)
    if gol: br(g,C+5,16,C+10,17,S,1,2.3,1.9); stamp(g,["W34","m43","W3."],C+11,16); br(g,C-5,16,C-10,18,S,2,2.3,1.9); mano(C-12,18)
    elif x: br(g,C+5,16,C+9,11,S,1,2.3,1.9); stamp(g,["343","433","WmW"],C+8,7); br(g,C-5,16,C-9,20,S,2,2.3,1.9); mano(C-10,20)
    else: br(g,C+5,16,C+8,20,S,1,2.3,1.9); mano(C+7,20); br(g,C-5,16,C-8,20,S,2,2.3,1.9); mano(C-9,20)
    stamp(g,["PmP.","mPmP","WmWm"],C-9,14)
    stamp(g,["..bBBBBBBBb.",".bBcBBBcBBBb","..bBBcBBBb..","....bBBb...."],C-6,13)
    stamp(g,["....W..W..W.....","..WWmWWmWWW.W...",".WWmWWmWWmWWWW..",".WmWWmWWWWWmWWW.","WWmWWWWWmWWWmWWw","WmWWWWmWWWWWWWWw","WWWW2WW42WW2WWWw",".WWw33w433w3wWWw","WWw3kk333kk32Www","WmW34cB34cB32wWw","WWw3433433432Ww.",".Wm3433223332ww.","WWw.343333322Ww.",".Ww..3k22k3..w..","..w...4333......"],C-8,0)
    if blink: stamp(g,["33"],C-3,9); stamp(g,["33"],C+2,9)
    if gol: inclina(g,2,21)
    return corta(g,(23,24))
def ora(fr=0,pose='q',blink=False):
    """sacerdotisa del agua: cabellera azul larguisima, diadema de oro, un ojo cubierto, tunica azul con mangas blancas de ribete dorado"""
    g=nuevo(); x=pose=='x'; gol=pose=='golpe'
    for (a,b) in((-1,1),(1,2)):
        limb(g,C+a*5,9,C+a*(9 if not x else 8),23,3,2,['E','E','F','F','H'],b,tex=.45)
        stamp(g,["yO","HF",".F"],C+a*9-(1 if a<0 else 0),23)
    pies(g,C-4,C+1,["zz.","Oy.","qqO","OOO"],["zz.","Oy.","qqO","OOO"],fr)
    stamp(g,["..qOOOOq..",".qqFcHFqq.","4qOFHcFOq4",".4OFcHFO4.","..OyyyyO..","..FFcFFF..",".qFFHFcFq.",".qEFcFFFq4","qqFFHFFFqq","q4EFFcFEq4","OqOEFFEOqO"],C-5,14)
    S=['4','4','q','q']
    if gol: br(g,C+4,16,C+9,16,S,1,1.9,2.4); stamp(g,["yq.","Ozz","yq."],C+10,15); br(g,C-4,16,C-6,20,S,2,1.9,2.4); stamp(g,["OyO",".zz"],C-8,22)
    elif x: br(g,C+4,16,C+9,12,S,1,1.9,2.6); stamp(g,[".zz","zz.","yO."],C+9,8); br(g,C-4,16,C-9,12,S,2,1.9,2.6); stamp(g,["zz.",".zz",".Oy"],C-11,8)
    else: br(g,C+4,16,C+6,20,S,1,1.9,2.4); stamp(g,["OyO","zz."],C+5,22); br(g,C-4,16,C-6,20,S,2,1.9,2.4); stamp(g,["OyO",".zz"],C-8,22)
    stamp(g,["....yOccOy....","..yOOyHHyOOy..","..OEFFFFFFEO..",".EFFHHFFFFFFE.","EFFHFFFFHFFFFE","FFHFFFFFFFHFFE","FHFFzFzFHFFHFF","FFFkkzzFHHFFFF","FFzqFzzFHFFFFE","FFzHFzzzFFHFFE","FEZzzzzzZFFFEF","FF.ZzeezzZFEFF","EF..ZzzZ...EFF"],C-7,2)
    if blink: stamp(g,["zz","kk"],C-4,10)
    return corta(g,(22,25))
def eliza(fr=0,pose='q',blink=False):
    """hechicera de la noche: melena violeta oscuro con estrella de oro, piel palida, vestido noche con escote de oro y mangas anchas estrelladas"""
    g=nuevo(); x=pose=='x'; gol=pose=='golpe'
    limb(g,C-4,10,C-7,24,4,2.6,['k','A','A','D'],1,tex=.45); limb(g,C+3,10,C+5,22,3.4,2,['k','A','A','D'],2,tex=.45)
    for y in range(20,31):
        k=4+(y-20)*.48
        for i in range(W):
            dx=i-C
            if abs(dx)<=k: g[y][i]='A' if abs(dx)>k-1.1 else ('E' if (i+y//3)%4==0 else 'n')
    for a,b,c in((-3,24,'q'),(2,26,'y'),(-5,28,'v'),(4,23,'v'),(0,28,'q'),(6,28,'y')): g[b][C+a]=c
    for i in range(W):
        if g[30][i]!='.': g[30][i]='O' if (i+fr)%3 else 'y'
        if g[29][i]!='.' and (i+fr)%4==0: g[29][i]='D'
    if fr: stamp(g,["kk"],C-3 if fr==1 else C+2,30)
    stamp(g,["..zzzzzz..",".OzzzzzzO.","nyOzzzZOyn","nnyOzZOynn",".nnyOOynn.","..nnyynn..","..OyqqyO..",".nnnOOnnn.","nnnEOyEnnn"],C-5,13)
    S=['A','n','n','D']
    def mano(xx,yy): stamp(g,["zz",".z"],xx,yy)
    # la mano de adelante sostiene la luz de estrella
    if gol: br(g,C+4,16,C+9,15,S,1,1.8,2.8); stamp(g,["y..","Ozz","yz."],C+11,13)
    elif x: br(g,C+4,16,C+8,10,S,1,1.8,2.8); stamp(g,["z.z","zzz","OyO"],C+7,5)
    else: br(g,C+4,16,C+8,13,S,1,1.8,2.6); stamp(g,["z.z","zzz","OyO"],C+8,9)
    if x: br(g,C-4,16,C-9,11,S,2,1.8,2.8); stamp(g,["z.z","zzz","OyO"],C-11,6)
    else: br(g,C-4,16,C-7,21,S,2,1.8,2.8); stamp(g,["OyO",".zz"],C-9,23)
    stamp(g,["....kAAAAAk...","..kAADDAAAAk..",".kADDAAAAAAAk.",".ADDAAAAAAAAA.","kADAAAAzAyAAAk","ADAAAzzzyqyAAA","ADAAzzzzzyzAAD","AAAkkkzzkkkzAA","AAAzvIzzvIzZAD","ADAzzzzzzzzZAA","AAAZzzzzzzZAAD",".ADAZzeezZAAA.",".AA.AZzzZ.AA.."],C-7,1)
    if blink: stamp(g,["zz","kk"],C-3,8); stamp(g,["zz","kk"],C+2,8)
    return corta(g,(24,27))
def azka(fr=0,pose='q',blink=False):
    """espadachina: melena negra lisa con flequillo recto y cinta roja, piel clara, kimono blanco y hakama roja plisada"""
    g=nuevo(); x=pose=='x'; gol=pose=='golpe'
    limb(g,C-4,9,C-6,20,2.8,1.5,['k','n','n','1'],1,tex=.35)
    pies(g,C-4,C+1,["qqq.","q4q.","wwww"],["qqq.","q4q.","wwww"],fr)
    HK=["..RReRRReR..",".rRReRRRReR.",".rRRrRReRrRR","rRReRrRRerRR","rRRerRRReRrR","rRRerRRReRrR","rrRRrRRRrRRr"]
    if gol: HK=["...RReRRReR...","..rRReRRRReRR.",".rRReRrRReRrRR","rRReRrRRReRrRR","rRRerR..rReRrR","rRRrR....rRRrR","rrRr......rRrr"]
    stamp(g,HK,C-6 if not gol else C-7,21)
    stamp(g,["..qqzzqq..",".qqqqzqqq4","qqcqqqqcq4",".qqcqqcq4.","..qqcqq4..","..nnnnnn..",".nneRRenn."],C-5,14)
    S=['4','4','q','q']
    def mano(xx,yy): stamp(g,["cq.","zz.","Zz."],xx,yy)
    if gol: br(g,C+4,16,C+8,18,S,1,1.9,2.2); stamp(g,["qzz","czz"],C+9,18); br(g,C-4,16,C+2,19,S,2,1.8,1.8); stamp(g,["zz"],C+3,20)
    elif x: br(g,C+4,16,C+8,11,S,1,1.9,2.3); stamp(g,["zz","qc"],C+8,8); br(g,C-4,16,C-7,20,S,2,1.9,2.3); mano(C-8,21)
    else: br(g,C+4,16,C+5,19,S,1,1.9,2.3); mano(C+4,20); br(g,C-4,16,C-6,19,S,2,1.9,2.3); mano(C-7,20)
    stamp(g,["....nnnnnn...","..nn12nnnnnn.",".nn12nnnnnnnn",".n12nnnnnnnnn","nn1nnnnnnnnnn","nnnnnnnnnnnnn","nn1zznzznznnn","nnzkkzzzkkzn.","nnzqnzzzqnzn.","nnhzzzzzzzhn.",".nZzzzzzzzZn.",".nn.Zzeezz.n.",".nn..ZzzZ...."],C-7,1)
    if blink: stamp(g,["zz","kk"],C-4,8); stamp(g,["zz","kk"],C+1,8)
    stamp(g,["R.R","eRe","R.R"],C-7,2)
    if gol: inclina(g,2,21)
    return corta(g,(23,26))
def shai(fr=0,pose='q',blink=False):
    """asesina templaria: capucha larga, embozo, ojos violeta, cuero negro con filos violetas, cinto azul y manto partido"""
    g=nuevo(); x=pose=='x'; gol=pose=='golpe'
    K=["..nn1nnnnn..",".nn1nnnnnnn.",".n1nnnnnnnn.","nn1nnnnnn1nn","nn1nnnnnn1nn","n1nnnnnnnn1n","n1nnnn.nnn1n","vn1nn..nn1nv",".vn1....nnv.","..v......v.."] if not gol else ["....1nnnnnn","..nn1nnnnnn","nnn1nnnnnn.","n1nnnnnnn..","vn1nnn.....",".vv........"]
    stamp(g,K,C-6 if not gol else C-12,15)
    if gol:
        limb(g,C-1,22,C-7,26,1.9,1.4,['n','n','1'],1,tex=0); stamp(g,["n1n","nnk"],C-10,27)
        limb(g,C+2,22,C+7,24,1.9,1.5,['n','1','2'],2,tex=0); stamp(g,["1n..","1v..","n1n.","nnnk"],C+7,25)
    else: pies(g,C-4,C+1,["n1n.","n1n.","1v1.","n1n.","nnnk"],["n1n.","n1n.","1v1.","n1n.","nnnk"],fr)
    stamp(g,["..nvnnvn..",".n12nn21n.",".nv12221vn","..n1221n..","..1nvvn1..",".bBBcvBBb.",".nvBn1Bvn.",".n1vnnv1n.","..n....n.."],C-5,14)
    S=['n','n','1']
    def mano(xx,yy): stamp(g,["2v2","n1n"],xx,yy)
    if gol: br(g,C+3,16,C+8,17,S,1,1.6,1.3); stamp(g,["2n","v1"],C+9,16); br(g,C-3,16,C-7,14,S,2,1.6,1.3); mano(C-9,12)
    elif x: br(g,C+3,16,C+6,12,S,1,1.6,1.3); mano(C+5,10); br(g,C-3,16,C+1,14,S,2,1.6,1.3); mano(C+1,12)
    else: br(g,C+4,16,C+6,19,S,1,1.6,1.3); mano(C+5,20); br(g,C-4,16,C-6,19,S,2,1.6,1.3); mano(C-7,20)
    stamp(g,["......1n......","....12nnn.....","...12nvnnnn...","..12nnvnnnnn..",".n2nnnvnnnnnn.",".n1nnkkkkknnn.",".n1nkkssskknnn","nn1kssssssskn.","nn1ksvksskvkn.","nn1kvqssvqsnn.",".n1n1nnnnn1nn.",".nn1n1nnn1nnn.","..nn1n1n1nnn..","...nvnnnnvn..."],C-7,1)
    if blink: stamp(g,["ss"],C-3,9); stamp(g,["ss"],C+2,9)
    if gol: inclina(g,2,21)
    return corta(g,(23,24,25))
def ann(fr=0,pose='q',blink=False):
    """muneca de porcelana: cofia de volantes, pelo negro con reflejos violeta, mejillas, vestido azul con delantal y encajes"""
    g=nuevo(); x=pose=='x'; gol=pose=='golpe'
    limb(g,C-4,9,C-7,21,3,1.8,['k','n','n','D'],1,tex=.45); limb(g,C+3,9,C+5,17,2.6,1.4,['k','n','n','D'],2,tex=.4)
    pies(g,C-4,C+1,["qqq.","q4q.","nnO.","nnnk"],["qqq.","q4q.","nnO.","nnnk"],fr)
    stamp(g,["..bqDIDqb..",".bBqqDqqBb.","bBBcqyqcBBb",".bBqqqqqBb.","..4q4q4q4..","..DIDvDID..",".bBqqqqqBB.",".bBq4q4qBBb","bBBqqqqqBcBb","bBcq4q4qBBBb","bBBqqqqqqBBb","q4q4q4q4q4q4"],C-6,14)
    S=['b','b','B','c']
    def mano(xx,yy): stamp(g,["q4q",".qq"],xx,yy)
    if gol: br(g,C+4,16,C+8,18,S,1,2,1.5); stamp(g,["4q.","qqq"],C+9,18); br(g,C-4,16,C+2,19,S,2,2,1.4); stamp(g,["4qq"],C+3,20)
    elif x: br(g,C+4,16,C+8,12,S,1,2,1.5); stamp(g,["qq","4q"],C+8,9); br(g,C-4,16,C-7,20,S,2,2,1.5); mano(C-8,20)
    else: br(g,C+4,16,C+6,20,S,1,2,1.5); mano(C+5,20); br(g,C-4,16,C-6,20,S,2,2,1.5); mano(C-8,20)
    stamp(g,["...q4q4q4q....","..q4qqqqqq4...",".q4nnnnnnn4q..",".4nnDnnnnnnn4.",".nnDnnnnnDnnn.","nnDnnnnnnnnnn.","nDnnqnnqnnqnnn","nnnkkkqqkkknn.","nDnqvDqqvDqnn.","nnnqqqqqqqqnn.",".nD4eqqqqe4n..",".nn.4qRRq4.n..",".n...4qq4....."],C-7,1)
    if blink: stamp(g,["qq","kk"],C-3,8); stamp(g,["qq","kk"],C+1,8)
    return corta(g,(19,22,24))
def aldor(fr=0,pose='q',blink=False):
    """enano anciano, hermano de Jurgen: calva, barba blanca hasta el cinto con anillos de bronce, manto verde de piel y cuero con runas"""
    g=nuevo(); gol=pose=='golpe'; x=pose=='x'
    limb(g,C,17,C,26,8.8,9.6,['g','g','g','j'],3,tex=.3)
    for i in range(W):
        g[H-1][i]='.'
        for y in(H-2,H-3,H-4):
            if abs(i-C)<7: g[y][i]='.'
    enanoPies(g,fr,["323...","wWWWw..","wOoOww.","wwwwww."],["..323.","wWWWw..","wOoOww.","wwwwww."])
    stamp(g,["..wWWWWWWWWw..",".wWOWWWWWWOWw.",".wWyOWWWWOyWw.",".wWOWWWWWWOWw.",".oOOooyyyoOOoo","..wWWoyOyoWWw.","..123212321w.."],C-7,20)
    S=['w','W','m']
    def mano(xx,yy): stamp(g,["oOo","sss","Sss"],xx,yy)
    if gol: br(g,C+7,18,C+10,19,S,1,2.6,2.2); mano(C+10,19); br(g,C-7,18,C-2,22,S,2,2.6,2.1); mano(C-1,21)
    elif x: br(g,C+7,18,C+11,14,S,1,2.6,2.2); mano(C+10,10); br(g,C-7,18,C-9,22,S,2,2.6,2.1); mano(C-11,22)
    else: br(g,C+7,18,C+9,21,S,1,2.6,2.2); mano(C+7,21); br(g,C-7,18,C-9,22,S,2,2.6,2.1); mano(C-10,22)
    stamp(g,["pPp.","PpPp","pPpP",".pPp"],C-10,14); stamp(g,[".pPp","pPpP","PpPp","pPp."],C+7,14)
    stamp(g,["......ssss......","....ssssssss....","...sszzsssssS...","..ssszssssssSS..","..4ssssssssss3..",".q4s44ssss44s4q.",".q4s4k4ss4k4s4q.",".qqsskcsskcssqq.",".4qsSsSssSssSq4.","..qq4qSssSq4qq..",".qqqqqqqqqqqqqq.",".4qqq4qqqq4qqq4.","..4qqq4qq4qqq4..","...4qq4qq4qq4...","...3q4qqqq4q3...","....4qO44Oq4....",".....4q44q4.....","......4qq4......",".......44......."],C-8,3)
    if pose!='q': stamp(g,["kkkk","keek"],C-2,14)
    if blink: stamp(g,["ss"],C-3,10); stamp(g,["ss"],C+1,10)
    return corta(g,(5,18,24,25))
if __name__=='__main__':
    L=[]
    for f in(lire,takichi,jurgen,vario,lei,aethar,pippin,bambaa,kazaro,ora,eliza,azka,shai,ann,aldor): L+=[f(),f(1),f(0,'golpe'),f(0,'x')]
    sheet(L,'g8.png',5,8)
