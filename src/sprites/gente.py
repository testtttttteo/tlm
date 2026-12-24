from base import *
# ---------------------------------------------------------------- ASH: melena de fuego, torso desnudo, puños en llamas
def ash(fr=0,pose='q',fl=0,blink=False):
    g=grid(28,33)
    LEG=["rRRRR..RRRRr","rrRRR..RRRrr",".rRRR..RRRr.",".nrRr..rRrn."]
    stamp(g,["RRRRRRRRRRRR","rRRRRrrRRRRr"],8,24)
    o={0:(0,0),1:(-1,0),2:(0,-1)}[fr]
    A=["rRRRR","rRRRr",".rRr.","pPPPp","pPPPPp"]; 
    stamp(g,A,8,26+o[0]); stamp(g,A,15,26+o[1])
    # faja con cola al viento
    HAIR=[["......f.........","...f..yf....f...","...ff.yyf..f....",".f..fyyyyfff..f.","..f.fyqyyyyf.ff.","..ffyyqqyyyyff..",".fffyyyyyyyyyff.","feffyyyfyyyfyfe.",".eeffyfffffffee.",".eeeffeeffeefeR.","feeeeeeeeeeReeR."],
          ["....f......f....","..f...fy........","...f.fyyf...f...","..ff.yyyyf.ff...",".f.ffyqyyyff..f.","..ffyyqqyyyyff..",".fffyyyyyyyyyff.",".effyyyfyyyfyfef","feeffyfffffffee.",".eeeffeeffeefeR.",".eeeeeeeeeeReeR."]][fl]
    # torso
    T=["....pPPp....",".pPPPPPPPPp.","pPPPPPpPPPPp","pPqPPPpPPqPp","pPPPPppPPPPp",".pPPPppPPPp.",".ppPPPpPPpp.","..pPpPpPPp..","..pPPPpPPp..",".yyOOyyyOOy."]
    stamp(g,T,8,15)
    # tatuaje del fénix en el pecho
    stamp(g,["R.R","RfR",".R."],12,18)
    # cabeza
    HEAD=["RPPPPPPPPp.","PPPPPPPPPPp","PeeePPPeeeP" if not blink else "PeeePPPeeeP","PPqkPPPqkPP" if not blink else "PPpppPPppPP","pPPkPPPPkPP" if not blink else "pPPPPPPPPPP","pPfPPPpPPfP",".pPPkkkPPp.","..pPPPPPp.."]
    stamp(g,HEAD,9,8); stamp(g,HAIR,6,0)
    stamp(g,["eR","ee","Re","fR",".e"],7,10)   # patilla
    FIST=["RRRr","PPPp","PPPPp","pPPPp",".ppp."]
    if pose=='q':
        limb(g,8.5,18,6.5,22,1.9,1.7,['p','P','P'],1,tex=0); stamp(g,["RRR",],5,22); stamp(g,["PPPp","PPPp","ppp."],5,23)
        limb(g,19.5,18,22,20.5,2,1.7,['p','P','P'],2,tex=0); stamp(g,["RPPPp","RPPPP","RPPPp",".ppp."],21,16)
    elif pose=='golpe':
        limb(g,8.5,18,6,20,1.9,1.7,['p','P','P'],1,tex=0); stamp(g,["PPPR","PPPR","pppR"],4,17)
        limb(g,19,18,23,18,2,1.8,['p','P','P','q'],2,tex=0)
        stamp(g,["RPPP","RPPP","RPPp","RppP"],23,16)
    elif pose=='patada':
        limb(g,8.5,18,5,15,1.9,1.7,['p','P','P'],1,tex=0); stamp(g,["PPPp","PPPp","RRRR"],3,11)
        limb(g,19.5,18,17,21,2,1.7,['p','P','P'],2,tex=0); stamp(g,["RPP","PPp"],15,20)
        erase(g,15,26,6,7); limb(g,18,25,22,25,2.6,1.8,['r','R','R'],1,tex=0); stamp(g,[".PPp","PPPP","PPPP","pPPP","..pp"],24,22)
    elif pose=='alza':
        limb(g,8,18,4,13,1.9,1.7,['p','P','P'],1,tex=0); stamp(g,["PPPp","PPPp","RRRR"],2,9)
        limb(g,19.5,18,23.5,13,2,1.7,['p','P','P'],2,tex=0); stamp(g,["PPPp","PPPp","RRRR"],22,9)
    return rows(g)
# ---------------------------------------------------------------- DRIIAR: druida feérico viejo
def driiar(fr=0,pose='q',blink=False):
    g=grid(28,33)
    o={0:(0,0),1:(-1,0),2:(0,-1)}[fr]
    stamp(g,["WmmW","wWWw"],8,29+o[0]); stamp(g,["WmmmW","wWWWw"],15,29+o[1])
    # capa de hojas detrás
    CAP=["....gGGGGGGGg.......","..gGGlGGGGlGGGg.....",".gGlGGGgGGGGlGGg....","gGGGgGGGGgGGGGGGg...","GlGGGGlGGGGlGGgGg...","gGGgGGGGgGGGGGGGg...","GGGGGlGGGGGgGGlGg...","gGlGGGGgGGGGGGGgg...","GGGgGGGGGGlGGgGGg...","gGGGGlGGgGGGGGGg....","GgGGGGGGGGGgGGGg....",".GG.gGG.GGg.GGg.....","..g..g...g...g......"]
    stamp(g,CAP,3,14)
    # túnica clara con bordes verdes
    TU=["...PPqqqPP...","..PPPqqqPPP..",".PPPPPqPPPPp.",".PPpPPPPPpPp.",".GyGGyGGyGG..",".pPPGGlGGPPp.",".PPpGlGlGpPp.","PPpPGGlGGPpPp","PPpPPGlGPPpPp","PpPPPpGPpPPpp","pPpPPpPPpPppp","lGlGlGlGlGlGl",".gGgGgGgGgGg."]
    stamp(g,TU,8,16)
    # cabeza: piel tostada, orejas largas, cejas y barba blancas
    HEAD=["..GGGGGGGG...",".GlGGlGGlGG..","GGGgGGGGgGGG.","GgmppppppmgG.","gmpppppppppg.","mqqqppqqqqpm.","mpkqpppkqppm.","mpkppppkpppm.","mppppmmpppqm.",".qqqqqqqqqqq.","qq4qqqqqq4qq.",".4qq4qqq4qq4.",".3q4qqq4qqq3.","..4qq4qqqq3..","..3q4qqq4q3..","...4qq4qq3...","...34q4q3....","....34q3.....",".....33......"]
    if blink: HEAD[6]="mpmmpppmmppm."; HEAD[7]="mppppppppppm."
    stamp(g,HEAD,8,3)
    stamp(g,["mm....","pmmW..",".ppmmm","..ppmm"],3,8)   # oreja larga
    stamp(g,["...m","..mm","mmpm","mmp."],20,8)
    # astas de rama con brotes
    stamp(g,["l.....l.",".W..lW..",".mW.W...","..mWW...","...mW...","...mW..."],6,-1); stamp(g,[".l.....l","..Wl..W.","...W.Wm.","...WWm..","...Wm...","...Wm..."],15,-1)
    if pose=='q':
        limb(g,20,18,22,21,2.2,1.9,['p','P','q'],2,tex=0); stamp(g,["ppm","ppm"],22,20)
        limb(g,9,18,7.5,23,2.2,2,['p','P','q'],2,tex=0); stamp(g,["lGl","pmp"],6,24)
    else:
        limb(g,20,18,23,16,2.2,1.9,['p','P','q'],2,tex=0); stamp(g,["ppm","ppm"],23,14)
        limb(g,9,18,6,16,2.2,2,['p','P','q'],2,tex=0); stamp(g,["ppm","pmm"],4,14)
    return rows(g)
# ---------------------------------------------------------------- NEPHILIM: forma de la ulti de Driiar (alas aparte)
def neph(fr=0,pose='q'):
    g=grid(32,38)
    o={0:(0,0),1:(-1,0),2:(0,-1)}[fr]
    A=["nEEEn","nEEEn","yOOOy","nEEEn","nEEEEn"]
    stamp(g,A,10,32+o[0]); stamp(g,A,17,32+o[1])
    FALD=["yOyOyyOyOyOy","RRRRrRRRRRRr","eRRRrRReRRRr","RRRrRRRRrRRr","eRRrRReRRrRr","RRr.RRRR.RRr",".R..RRR..rR."]
    stamp(g,FALD,10,25)
    T=["......pPPp......",".yOOypPPPPpyOOy.","yOyyOOPPPPOOyyOy","OyyyyOOyyOOyyyyO","oOyyOoOyyOoOyyOo",".oOOoyyqqyyoOOo.","...oOyyqqyyOo...","...oOOyyyyOOo...","....oOyOOyOo....","....oOOyyOOo...."]
    stamp(g,T,8,16)
    H=["..q4qqqqq4q...",".qqqq4qqqq4qq.","qq4qqqqqqqqq4q","q4qPPPPPPPPqqq","qqPPPPPPPPPPq4","q4PoOPPPoOPPqq","4qPyqPPPyqPPq4","q4pPPPPPPPPpqq","qq.pPPmmPPp.4q","4q..pPPPPp..q4","q4...pppp...4q",".q4........4q.",".4q........q4."]
    stamp(g,H,9,5)
    stamp(g,["..yyyyyyyy..",".y........y.","..yyyyyyyy.."],10,0)
    stamp(g,["y..y..y.","OyOyOyOy"],12,5)
    S=['p','P','P','q']
    if pose=='q':
        limb(g,9,20,6,26,2.6,2.2,S,2,tex=0); stamp(g,["yOOy","PPPp","PPPp",".pp."],4,25)
        limb(g,23,20,26,25,2.6,2.2,S,3,tex=0); stamp(g,["yOOy","PPPp","PPPp",".pp."],25,24)
    else:
        limb(g,9,20,5,22,2.6,2.2,S,2,tex=0); stamp(g,["PPPy","PPPO","pppy"],2,20)
        limb(g,23,20,27,20,2.6,2.4,S,3,tex=0); stamp(g,["yPPPP","OPPPP","OPPPp","y.pp."],27,18)
    return rows(g)
# ---------------------------------------------------------------- MONH: sacerdote vagabundo encapuchado
def monh(fr=0,pose='q',blink=False):
    g=grid(28,32)
    o={0:(0,0),1:(-1,0),2:(0,-1)}[fr]
    stamp(g,["WmW.","WmmW"],8,29+o[0]); stamp(g,["WmW.","WmmW"],15,29+o[1])   # sandalias
    ROB=["...PRRRRRRP...","..PRRRRRRRRP..",".PqRRRRRRRRqP.",".PqRRRyyRRRqP.","PqqRRRyyRRRqqP","PqqRyyyyyyRqqP","PqqRyyyyyyRqqP","pPqRRRyyRRRqPp",".PqqRRyyRRqqP.",".WWWWWoWWWWWW.",".PqqPRRoRPqpP.","PqqPqqRoqqPqpP","PqpPqqqoqqqPqP","PqPqqpqqqpqPpP","qqPqpqPqqpqqPq","RRRRRRRRRRRRRR","rRrRrrRrRrrRrR"]
    stamp(g,ROB,6,14)
    stamp(g,["pmp","mWm"],16,24); stamp(g,["wWw","WmW","wWw"],8,25)   # zurrón y parche
    HOOD=[".....qqqqqq....","...qqqqqPqqqq..","..qqqqqPqqqqqP.",".qqqqRRRRRRRqP.",".qqqRrrrrrrrRqP",".qqRrwwwwwwwwRP","qqqRwmPPPPPPmRP","qqPRmPPPPPPPPRP","qqPRmwwPPPwwPRP","qPPRmPkPPPkPPRP","PqPRmPkPPPkPPRP","PPPRmmPPPpPPmRp",".PPrWmmWWWmmWr.",".pPPrWmPPPmWrp.","..ppPrWWWWWrp..","....pprrrrpp..."]
    if blink: HOOD[9]="qPPRmPPPPPPPPRP"; HOOD[10]="PqPRmmmPPPmmPRP"
    stamp(g,HOOD,6,1)
    C=['P','q','q','q']
    if pose=='q':
        limb(g,8,18,6.5,22,2.6,2.2,C,2,tex=0); stamp(g,["RRRR","PPp."],5,24)
        limb(g,19.5,18,21.5,20.5,2.6,2.2,C,3,tex=0); stamp(g,["RPP","RPp","r.."],22,19)
    else:   # bendice: la mano al cielo
        limb(g,8,18,4.5,15,2.6,2.2,C,2,tex=0); stamp(g,["PP.","PPp","RRR"],3,11)
        limb(g,19.5,18,22,17,2.6,2.2,C,3,tex=0); stamp(g,["RPP","RPp"],23,15)
    return rows(g)
# ---------------------------------------------------------------- MAIDAS: mago de la corte
def maidas(fr=0,pose='q',blink=False):
    g=grid(30,36)
    o={0:(0,0),1:(-1,0),2:(0,-1)}[fr]
    stamp(g,["ooOo","wWWWw"],9,33+o[0]); stamp(g,["ooOo","wWWWw"],16,33+o[1])
    # capa morada
    stamp(g,["....DDDDDD......","..DDIIDDDDDD....",".DIIDDDDDDDDD...","DIIDDDADDDDDDA..","DIDDDADDDDDDDA..","DDDDADDDDDDDDA..","DDDADDDDDDDADA..","DIDADDDDDDDADDA.","DDDADDDDDDADDDA.","DDADDDDDDDADDDA.","DDADDDDDDDADDDA.","DDADDDDDDADDDDA.","yADDyDDDyADDDyA.",".yyy.yyy.yyyy..."],6,19)
    TU=["..qPPPPPq...",".bBqPPPqBb..",".BcBqPqBBBb.","bBcBByBBBBb.","bBBBByBBBBb.",".oOOOyOOOo..",".bBcByBBBb..","bBBcByBBBBb.","bBcBByBBBBb.","bBcBByBBBBBb","BBcBByBBBBBb","BcBBByBBBBBB","yOyOyyOyOyOy"]
    stamp(g,TU,9,20)
    HEAD=["PyyPPPPPyyP.","yyyPPPPPPyyP","yyPPPPPPPPyP","yyPwwPPwwPPy","yPPkqPPkqPPy","OPPkPPPkPPPy","ypPPPPpPPPpy","OypPmmmmPpyO","yOyPPPPPPyOy","yy.yOyyOy.yy","Oy..yyyy..Oy",".O...yy...O."]
    if blink: HEAD[4]="yPPPPPPPPPPy"; HEAD[5]="OPPmmPPmmPPy"
    stamp(g,HEAD,9,11)
    HAT=["..............DI....","............DDIDA...","..........yDIIDA....",".........DDIDDA.....","........DIIDDDA.....","........DIDyDDA.....",".......DIIDDDDDA....",".......DIDDDDyDA....","......DIIDyDDDDDA...","......yOyOyyOyOyO...","..DIIDDIDDDDDDDDDDA.","DIIIDDDDDDDDDDDDDDDA",".AADDDDDDDDDDDDDAAA.","....AAAAAAAAAAAA...."]
    stamp(g,HAT,5,0)
    S=['F','D','D','I']
    if pose=='q':
        limb(g,9.5,23,7.5,26,2.4,2.2,S,2,tex=0); stamp(g,["yOyO","PPp."],6,28)
        limb(g,20,23,22.5,24.5,2.4,2.2,S,3,tex=0); stamp(g,["yPP","OPp","y.."],23,23)
    else:
        limb(g,9.5,23,5.5,20,2.4,2.2,S,2,tex=0); stamp(g,["PPP","PPp","OyO"],3,16)
        limb(g,20,23,23,21,2.4,2.2,S,3,tex=0); stamp(g,["yPP","OPp"],24,19)
    return rows(g)
# ---------------------------------------------------------------- BITEROI: científico calvo y quemado, mochila cohete
def biteroi(fr=0,pose='q',blink=False):
    g=grid(28,32)
    o={0:(0,0),1:(-1,0),2:(0,-1)}[fr]
    stamp(g,["nnnn","1nnn","wWWWw","kkkkk"],9,28+o[0]); stamp(g,["nnnn","1nnn","wWWWw","kkkkk"],15,28+o[1])
    # mochila cohete
    stamp(g,["..44..",".4332.",".4332.","433322","e33322","e33R22","433322","433322","yOyOyO","333221",".oOOo.","..ww.."],2,14)
    # bata con quemaduras
    B=["..q4qJuJ4q..",".qqq4JJJqqq.","qqqq4nJnqqq4","qq4q4n1nq4q4","qqqqq4n4qqq4","qqWqq4yqqqq4","qwwWq4nqqq44","qqWqq4yq3q34",".wwWWWwwWWw.",".qqqq4nqqq4.",".qq4q4nq4q4.","qqqqq4nqqqq4","qq4qqnnqqwq4","qWqq4nnqwwq3","ww.q4nn4W.w.",".....nn....."]
    stamp(g,B,8,15)
    H=["...PPPPPP...","..PPqqPPPPp.",".PPqPPPPPPPp",".PqPPPmRPPPP",".PPPPRemPPPP","wPPPmeRPPPPP","w2222222222w","24cck22ckc42","2Bcck22BkBc2",".2222pp2222.","PPPPPppPPPmP",".pPPqkqkqkP.",".ppPkqkqkpp.","..ppPPPPpp.."]
    if blink: H[7]="22bbb22bbb22"; H[8]="2bbbb22bbbb2"
    stamp(g,H,8,2)
    stamp(g,["m","mm","w"],7,8); stamp(g,["..w","w1W"],10,1)
    S=['4','q','q','q']
    if pose=='q':
        limb(g,9,18,7.5,22,2.3,2.1,S,2,tex=0); stamp(g,["oOo","WWw","Wmw"],6,24)
        limb(g,19.5,18,22,20.5,2.3,2.1,S,3,tex=0); stamp(g,["oWm","OWW","o.."],22,19)
    else:
        limb(g,9,18,6.5,21,2.3,2.1,S,2,tex=0); stamp(g,["oOo","WWw"],5,23)
        limb(g,19.5,18,22,13,2.3,2.1,S,3,tex=0); stamp(g,["WmW","WWW","oOo"],21,8)
    return rows(g)
if __name__=='__main__':
    sheet([ash(),ash(1,'golpe',1),ash(0,'patada'),driiar(),driiar(1,'x'),neph(),neph(0,'golpe'),monh(),monh(1,'x',True),maidas(),maidas(2,'x'),biteroi(),biteroi(1,'x')],'g.png',8,7)
