from base import *
# Mismos diseños a la escala de Fatum (22 x 24 aprox.)
F={0:(0,0),1:(-1,0),2:(0,-1)}
def ash(fr=0,pose='q',fl=0,blink=False):
    g=grid(28,24); o=F[fr]
    HAIR=[["....f...f....","..f.ff..f....",".ff.fyyff.f..","..fyyqyyfff..",".ffyyyyyyyff.",".eyyyfyyyfee.","eeefeeefeeeR."],
          [".....f...f...","...f.ff.f....",".f.ffyyf..f..",".ffyyqyyfff..","..fyyyyyyyff.","feyyyfyyyfee.","eeefeeefeeeR."]][fl]
    stamp(g,["rRRRRRRRRr","rRRRrrRRRr"],9,20)
    A=["rRRr","pPPP"]
    stamp(g,A,9,22+o[0]); stamp(g,A,15,22+o[1])
    stamp(g,[".pPPPpPPPp.","pPPPPpPPPPp","pPqPPRPPqPp",".PPPRfRPPp.",".pPPpRpPPp.","..PpPPPpP..",".yyOOyyyOy."],8,13)
    stamp(g,["ePPPPPPPp","eeePPPeeP" if not blink else "ePPPPPPPP","ePkPPPkPP" if not blink else "epppPpppP","RPkPPPkPp" if not blink else "RPPPPPPPp",".PPpkkPP.","..pPPPp.."],9,7)
    stamp(g,HAIR,7,0); stamp(g,["eR","e.","f."],8,7)
    S=['p','P','P']
    if pose=='q':
        limb(g,8.5,15.5,7,18,1.6,1.4,S,1,tex=0); stamp(g,["RRR","PPp","pp."],6,18)
        limb(g,19,15.5,21,16.5,1.6,1.4,S,2,tex=0); stamp(g,["RPP","RPP","Rpp"],21,13)
    elif pose=='golpe':
        limb(g,8.5,15.5,6.5,16.5,1.6,1.4,S,1,tex=0); stamp(g,["PPR","PPR","ppR"],4,14)
        limb(g,19,15,22,15,1.6,1.4,['P','P','q'],2,tex=0); stamp(g,["RPPp","RPPP","Rppp"],22,14)
    elif pose=='patada':
        limb(g,8.5,15.5,6,13.5,1.6,1.4,S,1,tex=0); stamp(g,["PPp","PPp","RRR"],4,10)
        limb(g,18.5,15.5,17,17,1.6,1.4,S,2,tex=0); stamp(g,["RPp"],16,17)
        erase(g,15,22,5,2); limb(g,17,20.5,21,20,2,1.5,['r','R','R'],1,tex=0); stamp(g,[".Pp","PPP","PPP",".pp"],23,18)
    else:
        limb(g,8.5,15,5.5,11.5,1.6,1.4,S,1,tex=0); stamp(g,["PPp","PPp","RRR"],4,8)
        limb(g,19,15,21.5,11.5,1.6,1.4,S,2,tex=0); stamp(g,["PPp","PPp","RRR"],20,8)
    return rows(g)
def monh(fr=0,pose='q',blink=False):
    g=grid(28,24); o=F[fr]
    stamp(g,["WmmW"],9,23+o[0]); stamp(g,["WmmW"],15,23+o[1])
    stamp(g,[".PRRRRRRRRP.","PqRRRRRRRRqP","PqRRRyyRRRqP","PqRyyyyyyRqp",".PqRRyyRRqP.",".WWWWoWWWWW.",".PqPRoRqPqP.","PqwWPoqqPqpP","PqWwqqqPqqPp","PqqPqqqqqPqP","RRRRRRRRRRRR","rRrRrRrRrRrR"],8,11)
    H=["....qqqqq...","..qqqqPqqq..",".qqqqqqqqqP.",".qqRRRRRRqP.","qqRrwwwwwrRP","qqRmPPPPPmRP","qPRwwPPPwwRP","qPRPkPPPkPRP","PPRmPPpPPmRp",".PrWmWWWmWr.","..PrWWWWWr..","...prrrrr..."]
    if blink: H[6]="qPRPPPPPPPRP"; H[7]="qPRmmPPPmmRP"
    stamp(g,H,8,0)
    C=['P','q','q']
    if pose=='q':
        limb(g,9,15,7.5,17,1.9,1.7,C,2,tex=0); stamp(g,["RRR","PPp"],6,18)
        limb(g,19,15,20.5,16,1.9,1.7,C,3,tex=0); stamp(g,["RPP","RPp"],21,15)
    else:
        limb(g,9,14.5,6.5,12,1.9,1.7,C,2,tex=0); stamp(g,["PP.","PPp","RRR"],5,8)
        limb(g,19,15,21,13,1.9,1.7,C,3,tex=0); stamp(g,["RPP","RPp"],22,11)
    return rows(g)
def maidas(fr=0,pose='q',blink=False):   # mago viejo: pelo, cejas y barba blancos
    g=grid(28,27); o=F[fr]
    stamp(g,["oOOo"],9,26+o[0]); stamp(g,["oOOo"],15,26+o[1])
    stamp(g,["...IDBBBBBDA..","..IDBBBBBBBDA.",".IDDBcBBBBBDA.",".IDABcByBBBDDA",".DDAoOOyOOoDDA",".DDABcByBBBADA","IDDABcByBBBADA","IDDBBcByBBBBDA","DDABBBByBBBBDA","yyOyOyyOyOyOyO"],7,16)
    H=["4PPPPPPPPP4","qqqqPPPqqqq","qPPkPPPkPPq","qPPkPPPkPPq","q4pPpppPp4q","4qqqqqqqqq4","qq4qqmqq4qq",".qqqqqqqqq.",".4q4qqq4q4.","..qqq4qqq..","..3q4qq43..","...qq4q3...","....4q3....",".....3....."]
    if blink: H[2]="qPPPPPPPPPq"; H[3]="qPmmPPPmmPq"
    stamp(g,H,9,9)
    stamp(g,["...........DI....",".........DDIDA...","........DIIDA....","........DIDyA....",".......DIDDDDA...",".......DIyDDDA...","......yOyOyyOyO..",".DIIIDDDDDDDDDDA.","DIDDDDDDDDDDDDDDA","..AAAAAAAAAAAAA.."],6,0)
    S=['D','D','I']
    if pose=='q':
        limb(g,9,19.5,7.5,21.5,1.9,1.7,S,2,tex=0); stamp(g,["yOy","PPp"],6,22)
        limb(g,19.5,19.5,21,20,1.9,1.7,S,3,tex=0); stamp(g,["yPP","yPp"],22,19)
    else:
        limb(g,9,19,6.5,16,1.9,1.7,S,2,tex=0); stamp(g,["PPp","PPp","OyO"],5,12)
        limb(g,19.5,19.5,21.5,17.5,1.9,1.7,S,3,tex=0); stamp(g,["yPP","yPp"],22,15)
    return rows(g)
def biteroi(fr=0,pose='q',blink=False):
    g=grid(28,25); o=F[fr]
    stamp(g,["1nn","wWWw"],10,23+o[0]); stamp(g,["1nn","wWWw"],15,23+o[1])
    stamp(g,[".44..","4332.","e332.","eR32.","4332.","4332.","yOyO.","3322.",".Oo.."],4,12)
    stamp(g,[".q4JuJ4qqq.","qqq4Jn4qqqq","qq4qnn4q4qq","qWqq4yqqqq4","qwWq4nqqq4q",".WWWwWWwWW.",".qq4nnqq4q.","qqqq4nqqqWq","qWqq4nqqwW4","w.qq4nqW.w4","...4.nn...."],9,12)
    H=["......w....","...PPPPPP..","..PPqqPPPp.",".PPqPPmRPPp",".PPPPReRPPp","wPPPPPmPPPp","w2222222222","22cck22cck2","22Bck22Bck2",".2222pp222.","PPkkkkkkkPp",".PkqkqkqkP.","..pPPPPPp.."]
    if blink: H[7]="22bbb22bbb2"; H[8]="22bbb22bbb2"
    stamp(g,H,9,0)
    S=['4','q','q']
    if pose=='q':
        limb(g,9.5,14.5,8,17,1.8,1.6,S,2,tex=0); stamp(g,["oOo","WWw"],7,18)
        limb(g,19.5,14.5,21,16,1.8,1.6,S,3,tex=0); stamp(g,["oWm","oWw"],22,15)
    else:
        limb(g,9.5,14.5,7.5,16.5,1.8,1.6,S,2,tex=0); stamp(g,["oOo","WWw"],6,18)
        limb(g,19.5,14.5,21.5,11,1.8,1.6,S,3,tex=0); stamp(g,["WmW","oOo"],21,7)
    return rows(g)
def driiar(fr=0,pose='q',blink=False):
    g=grid(28,26); o=F[fr]
    stamp(g,["WmmW"],10,25+o[0]); stamp(g,["WmmW"],15,25+o[1])
    stamp(g,["...gGGGG.",".gGlGGGG.","gGGGgGGG.","GlGGGGGG.","GGgGGlGG.","gGGGGGGG.","GGlGgGGG.","gGGGGGGG.","GgGGlGGG.",".GgGG.G..","..g..g..."],5,13)
    stamp(g,["...PPqqPP..","..PPPqPPPp.",".PPpPPPPpP.",".PPPPPPPPp.",".GyGGyGGyG.",".pPGGlGGPp.","PPpGlGlGPpp","PpPPGlGPPpP","pPpPPGPpPPp","lGlGlGlGlGl",".gGgGgGgGg."],8,14)
    H=[".GGlGGGGlGG.","GGgGGgGGGgGG","GmppppppppmG","mqqqpppqqqpm","mpkqpppkqppm","mpppppppppqm","mqqppmmppqqm",".qqqqqqqqqq.","qq4qqqqq4qqq",".4qq4qqq4q4.",".3q4qqqq4q3.","..4qq4qqq3..","...4qqq43...","....4q43....",".....33....."]
    if blink: H[4]="mpmmpppmmppm"
    stamp(g,H,8,4)
    stamp(g,["mm...","pmmW.",".ppmm"],4,7); stamp(g,["...mm",".mmpm",".mpp."],19,7)
    stamp(g,["l...l.","W.lW..",".mWW..","..mW.."],7,0); stamp(g,[".l...l","..Wl.W","..WWm.","..Wm.."],15,0)
    C=['p','P','q']
    if pose=='q':
        limb(g,9,17,8,19.5,1.8,1.6,C,2,tex=0); stamp(g,["lGl","pmp"],7,20)
        limb(g,19,16.5,20.5,18,1.8,1.6,C,3,tex=0); stamp(g,["ppm","ppm"],21,17)
    else:
        limb(g,9,16.5,7,15,1.8,1.6,C,2,tex=0); stamp(g,["ppm","pmm"],5,13)
        limb(g,19,16.5,21,14.5,1.8,1.6,C,3,tex=0); stamp(g,["ppm","ppm"],21,12)
    return rows(g)
def neph(fr=0,pose='q'):
    g=grid(30,31); o=F[fr]; A=["nEEn","yOOy","nEEn","EEEEn"]
    stamp(g,A,10,27+o[0]); stamp(g,A,16,27+o[1])
    stamp(g,["yOyyOyOyyO","RRRrRRRrRR","eRRrReRrRR","RRr.RRR.Rr",".R..RR..R."],10,22)
    stamp(g,["....pPPPPp....",".yOOypPPpyOOy.","yOyyOOyyOOyyOy","OyyOoyyyyoOyyO",".oOoOyqqyOoOo.","...oOyqqyOo...","....OOyyOO....","....oOOyOo...."],8,14)
    stamp(g,["..qyqyqyqy..",".qqOyOyOyqq.",".q4qqqqqqq4.","qqPPPPPPPPqq","q4PoOPPoOPq4","4qPyqPPyqP4q","q4pPPPPPPpqq","qq.pPmmPp.4q","4q..pPPp..q4",".4...pp...4."],9,5)
    stamp(g,["..yyyyyy..",".y......y.","..yyyyyy.."],10,0)
    S=['p','P','P']
    if pose=='q':
        limb(g,9,17.5,7,22,2.1,1.8,S,2,tex=0); stamp(g,["yOy","PPp","pp."],5,22)
        limb(g,21,17.5,23,22,2.1,1.8,S,3,tex=0); stamp(g,["yOy","PPp","pp."],22,22)
    else:
        limb(g,9,17.5,6,19,2.1,1.8,S,2,tex=0); stamp(g,["PPy","PPO","ppy"],3,17)
        limb(g,21,17,24,17,2.1,1.9,S,3,tex=0); stamp(g,["yPPP","OPPP","Oppp"],25,16)
    return rows(g)
